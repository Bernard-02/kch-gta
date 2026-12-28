// Jalan Bukit Mata 從希爾頓後面往下坡、繞過壽山亭停車場，到坡底大伯公廟旁邊（使用者 2026-12-28 晚上附三張街景：
// 「hilton那邊往下坡，右手邊應該是一個壽山亭停車場，跟一些比較高大的樹」「往下的view也不對」）：
//   下坡右手邊：路緣石裡面一排灰藍色鐵欄杆、紅磚人行道、坡頂的矮牆和鐵絲網＋棕竹、長滿灌木的陡坡；坡下停車場的小屋、燈桿、水泥島（大門在 siew_san_teng_gate.js）。
//   下坡左手邊：彎道的黑白鋼板護欄、黃黑箭頭牌、Lagenda 草地上的小路燈。
//   坡底：兩條車道中間的黑白細路墩、草地上的松樹和紅柄椰子、白色矮牆＋欄杆（第 34 版起以 2024-09 的街景為準）。
// 大樹、草地、停車格在 tools/build_map.py，地形（停車場是平的、馬路比它高六公尺）在 tools/build_terrain.py 的 siew_san_teng()。
// 座標直接用資料座標 [東, 北]；高度照那一點的地面（world.lvl）。
import { C, Frame, rod, fan, shade, WHITE, PARTS, partUV, cyl, box, wall, panel, hipRoof, gableRoof, paint } from '../lmkit.js';
import { ball } from './cat_column.js';
import { gate } from './siew_san_teng_gate.js';

const TAU = Math.PI * 2, rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 5.9) * 43758.5453; return v - Math.floor(v); };
// 下坡路的中線（跟 build_map.py 的 REAL_PATH 129257599 一樣）
const ROAD = [[122, -371], [108, -371.0], [93.5, -370.1], [78, -368.1], [62.5, -366.6], [45, -365.9], [33, -366.5], [22, -367.9], [12, -369.0], [2, -369.2], [-7, -367.7], [-14, -364.8], [-21, -360.2], [-27.5, -354.2], [-32.5, -347.2], [-36.8, -341.0], [-43.6, -327], [-68.7, -286.3]];
const ISLES = [[[-12.6, -319.5], [-16.6, -332.4]], [[4.6, -325.6], [-0.6, -342.6]], [[22.6, -332.0], [19.6, -341.8]]];
const DIVIDER = [[-88.6, -277.7], [-85.6, -276.7], [-82.2, -276.3], [-79.2, -277.3], [-76.8, -279.6], [-74.8, -282.3], [-73.3, -285.0]];
const WALL = [[-88.0, -290.4], [-84.6, -289.4], [-81.4, -290.0], [-78.4, -292.2], [-71.2, -302.8], [-62.6, -315.2]];
const PINES = [[-79.6, -288.0, 14.5], [-85.4, -286.9, 13], [-75.2, -293.4, 16], [-70.8, -299.8, 14.2], [-66.4, -306.6, 15.2]];
const PALMS = [[-82.6, -288.9, 13], [-86.6, -289.2, 11], [-77.6, -290.6, 9], [-72.9, -296.6, 8]];     // 一叢叢瘦高的紅柄椰子（第 33 版照 2015 年的照片看成竹子；2024-09 的街景看得很清楚是椰子）

export default function build(site, kit) {
  const w = kit.world, base = kit.baseY || 0, lv = (x, y) => (w.lvl ? w.lvl(x, -y) : 0) - base, V = (x, y, h) => [x, lv(x, y) + h, -y];
  const K = (x, y, n) => kit.core.get(x, -y, n), N = (x, y, n) => kit.fine.get(x, -y, n), G0 = new Frame(0, 0, 1, 0, 0, 1);
  const su = partUV(PARTS.SHRUB), pu = partUV(PARTS.PINE), pf = partUV(PARTS.FROND), fu = partUV(PARTS.FAN);
  // 折線：總長、沿線 s 公尺、往右（行進方向）偏 off 的點
  const path = (P) => { const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const len = S[S.length - 1];
    const dir = (i) => { const l = S[i + 1] - S[i]; return [(P[i + 1][0] - P[i][0]) / l, (P[i + 1][1] - P[i][1]) / l]; };
    const at = (s, off = 0) => { s = Math.max(0, Math.min(len, s)); let i = 0; while (i < P.length - 2 && S[i + 1] < s) i++; const t = (s - S[i]) / (S[i + 1] - S[i]), d = dir(i), a = t < 0.5 && i > 0 ? dir(i - 1) : t >= 0.5 && i < P.length - 2 ? dir(i + 1) : d, m = Math.abs(t - 0.5); let ux = d[0] * (1 - m) + a[0] * m, uy = d[1] * (1 - m) + a[1] * m; const l = Math.hypot(ux, uy); ux /= l; uy /= l; // 轉折的地方方向慢慢轉
      return { x: P[i][0] + (P[i + 1][0] - P[i][0]) * t + uy * off, y: P[i][1] + (P[i + 1][1] - P[i][1]) * t - ux * off, ux, uy }; };
    return { len, at, S }; };
  const R = path(ROAD);
  const block = (a, b, up = 1.6) => w.addSeg(a.x, -a.y, b.x, -b.y, false, Math.min(lv(a.x, a.y), lv(b.x, b.y)) + base - 1, Math.max(lv(a.x, a.y), lv(b.x, b.y)) + base + up);

  // ================================================================ 灰藍色鐵欄杆（下坡右手邊，路緣石裡面）
  const st = C('#9dabb5'), stD = shade(st, 0.82);
  const railing = (s0, s1, off) => {
    const m = Math.max(1, Math.round((s1 - s0) / 2.05)); let prev = null;
    for (let j = 0; j <= m; j++) {
      const p = R.at(s0 + (s1 - s0) * j / m, off), Q = K(p.x, p.y, 'prop'), n = N(p.x, p.y, 'prop'), q = (a, b, t, h) => V(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, 0).map((v, i) => (i === 1 ? (lv(a.x, a.y) * (1 - t) + lv(b.x, b.y) * t) + h : v)), g = V(p.x, p.y, 0);
      box(Q, G0, g[0] - 0.045, g[0] + 0.045, g[1] - 0.25, g[1] + 1.08, g[2] - 0.045, g[2] + 0.045, stD, 'fblr', 0);
      ball(n, new Frame(g[0], g[2], 1, 0, 0, 1), 0, g[1] + 1.15, 0, 0.065, 0.075, 0.065, st, 6, 4);
      if (prev) {
        for (const [h, r] of [[0.14, 0.022], [0.84, 0.02], [1.02, 0.032]]) rod(Q, q(prev, p, 0, h), q(prev, p, 1, h), r, r, st, { seg: 4 });
        const nb = 13; for (let k = 1; k < nb; k++) rod(n, q(prev, p, k / nb, 0.14), q(prev, p, k / nb, 0.84), 0.0105, 0.0105, st, { seg: 3 });
        block(prev, p);
      }
      prev = p;
    }
  };
  const sOf = (x, y) => { let best = 1e9, bs = 0; for (let s = 0; s <= R.len; s += 0.5) { const p = R.at(s), d = Math.hypot(p.x - x, p.y - y); if (d < best) { best = d; bs = s; } } return bs; };
  const sIn = sOf(-16.6, -363.0), sOut = sOf(-33.6, -345.6); // 停車場的出入口留空
  railing(9, sIn, 3.86); railing(sOut, sOut + 9, 3.86);

  // ================================================================ 陡坡上的灌木、蕨、爬藤：一叢三、四片交叉的葉子
  const leaf = [0.72, 0.84, 0.95, 1.1], tint = [[1, 1, 1], [1.35, 1.2, 0.95], [1.1, 1.05, 1.3], [1.6, 1.32, 0.8], [0.9, 1, 1]].map(([r, g, b]) => ({ r, g, b }));
  const bush = (x, y, r, h, k, near = true) => {
    const B = (near ? N : K)(x, y, 'leaf'), a0 = rnd(k, 1) * TAU;
    for (let i = 0; i < 3; i++) { const a = a0 + i * Math.PI / 3, c = Math.cos(a) * r, s = Math.sin(a) * r, t = leaf[(k + i) % 4], cl = tint[Math.floor(rnd(k, 6) * 5)]; B.quad(V(x - c, y - s, -0.12), V(x + c, y + s, -0.12), V(x + c * 1.05, y + s * 1.05, h), V(x - c * 1.05, y - s * 1.05, h), su, cl, [t * 0.55, t * 0.55, t, t], [0, 1, 0]); }
  };
  {
    let k = 0;
    const ok = (x, y) => !w.onRoad(x, -y) && !w.sunk(x, -y);
    for (let s = 60; s < sIn - 1; s += 1.05) for (let j = 0; j < 4; j++) { // 右手邊：人行道外面到停車場
      const o = 6.3 + j * 2.3 + rnd(k, 2) * 1.9, p = R.at(s + rnd(k, 3), o); k++;
      if (!ok(p.x, p.y) || rnd(k, 4) < 0.16) continue;
      const big = rnd(k, 5); bush(p.x, p.y, 0.75 + 0.75 * big, 0.7 + 1.15 * big * big, k, k % 3 !== 0);
    }
    for (let i = 0; i < 150; i++) { // 停車場北邊、東邊的土丘
      const t = rnd(i, 11), x = t < 0.72 ? -24 + 62 * rnd(i, 12) : 41.5 + 9 * rnd(i, 12), y = t < 0.72 ? -306.6 - (x + 24) * 0.342 + 1 + 9 * rnd(i, 13) ** 1.6 : -350 + 22 * rnd(i, 13);
      if (!ok(x, y)) continue;
      const big = rnd(i, 14); bush(x, y, 0.9 + 0.8 * big, 0.8 + 1.3 * big, i + 7, i % 3 !== 0);
    }
    for (let i = 0; i < 16; i++) { const p = R.at(sOut + 1 + i * 1.6, 5.9 + rnd(i, 21)); if (ok(p.x, p.y)) bush(p.x, p.y, 0.55, 0.55 + 0.3 * rnd(i, 22), i); }
  }

  // ================================================================ 坡頂：白色矮牆、灰色鐵絲網、一叢一叢的棕竹
  {
    const white = paint('#dcdcd6', 1.3), wire = C('#7d868a'), s0 = 14, s1 = 56, cap = (s) => 0.55;
    for (let s = s0; s < s1; s += 3) { const a = R.at(s, 6.0), b = R.at(Math.min(s1, s + 3), 6.0), P = K(a.x, a.y, 'lwall'), L = Math.hypot(b.x - a.x, b.y - a.y), y0 = Math.min(lv(a.x, a.y), lv(b.x, b.y)) - 0.5, H = (p, z) => lv(p.x, p.y) + cap() + z;
      if (s < s0 + 27) { const n = [-(b.y - a.y) / L, (b.x - a.x) / L], q = (p, o, y) => [p.x + n[0] * o, y, -(p.y + n[1] * o)]; for (const o of [-0.1, 0.1]) { const u = o < 0 ? [a, b] : [b, a]; fan(P, [q(u[0], o, y0), q(u[1], o, y0), q(u[1], o, H(u[1], 0)), q(u[0], o, H(u[0], 0))], white, 1, [[0, 0], [1, 0], [1, 0.3], [0, 0.3]]); } fan(P, [q(a, -0.1, H(a, 0)), q(b, -0.1, H(b, 0)), q(b, 0.1, H(b, 0)), q(a, 0.1, H(a, 0))], white, 1, [[0, 0], [1, 0], [1, 0.1], [0, 0.1]]); block(a, b, 1.0); }
      const c = R.at(s, 7.4), d = R.at(Math.min(s1, s + 3), 7.4), Q = K(c.x, c.y, 'prop'), n = N(c.x, c.y, 'prop'), g = V(c.x, c.y, 0), at = (t, h) => { const x = c.x + (d.x - c.x) * t, y = c.y + (d.y - c.y) * t; return [x, lv(c.x, c.y) * (1 - t) + lv(d.x, d.y) * t + h, -y]; };
      rod(Q, [g[0], g[1] - 0.3, g[2]], [g[0], g[1] + 1.9, g[2]], 0.035, 0.035, wire, { seg: 5 }); for (const h of [0.05, 0.5, 0.95, 1.4, 1.85]) rod(h > 1.8 ? Q : n, at(0, h), at(1, h), 0.012, 0.012, wire, { seg: 3 }); for (let j = 1; j < 20; j++) rod(n, at(j / 20, 0.05), at(j / 20, 1.85), 0.005, 0.005, wire, { seg: 3 });
      block(c, d, 1.9);
    }
    for (let i = 0; i < 34; i++) { const p = R.at(s0 + 1 + i * 1.25, 8.3 + 0.7 * rnd(i, 31)), n = N(p.x, p.y, 'leaf'), B = i % 2 ? n : K(p.x, p.y, 'leaf'); // 棕竹
      for (let j = 0; j < 15; j++) { const a = j * 2.4 + i, r = 0.15 + 0.6 * rnd(j, i), h = 0.35 + 1.45 * rnd(i, j + 3), s = 0.42 + 0.16 * rnd(j, i + 5), c = Math.cos(a), e = Math.sin(a), x = p.x + c * r, y = p.y + e * r, t = 0.62 + 0.4 * rnd(i, j + 9), o = s * 0.8;
        B.quad(V(x + e * s, y - c * s, h - 0.1), V(x - e * s, y + c * s, h - 0.1), V(x - e * s + c * o, y + c * s + e * o, h + s * 1.25), V(x + e * s + c * o, y - c * s + e * o, h + s * 1.25), fu, WHITE, [t * 0.7, t * 0.7, t * 1.15, t * 1.15], [0, 1, 0]); } }
  }

  // ================================================================ 停車場：小屋、水泥島、燈桿、綠色鐵絲網、牌子
  { // 兩層的小屋：樓下水泥、樓上木板，灰色鐵皮四坡頂
    const c = [9.0, -345.2], u = [0.93, 0.368], F = new Frame(c[0], -c[1], u[0], -u[1], u[1], u[0]), P = K(...c, 'lwall'), Q = K(...c, 'prop'), T = K(...c, 'parts'), n = N(...c, 'prop'), y0 = lv(...c), W = 5.4, D = 4.1, H1 = 2.75, H2 = 5.45, low = paint('#c9c6bb', 1.3), up = paint('#a7a799', 1.2), dark = C('#3a4144');
    F.y = 0; const Y = (y) => y0 + y;
    const sides = [[[-W, D], [W, D]], [[W, D], [W, -D]], [[W, -D], [-W, -D]], [[-W, -D], [-W, D]]];
    sides.forEach(([a, b], i) => {
      const A = F.p(a[0], 0, a[1]), B = F.p(b[0], 0, b[1]), L = Math.hypot(B[0] - A[0], B[2] - A[2]), tx = (B[0] - A[0]) / L, tz = (B[2] - A[2]) / L, G = new Frame(A[0], A[2], tx, tz, -tz, tx), m = i % 2 ? 2 : 3, g = L / m, h1 = [], h2 = [];
      for (let j = 0; j < m; j++) { const x = g * (j + 0.5); h1.push(j === 1 && i === 2 ? { x0: x - 0.5, x1: x + 0.5, y0: Y(0.05), y1: Y(2.15), d: 1 } : { x0: x - 0.75, x1: x + 0.75, y0: Y(0.95), y1: Y(1.95) }); h2.push({ x0: x - 0.95, x1: x + 0.95, y0: Y(H1 + 0.85), y1: Y(H1 + 1.95) }); }
      wall(P, G, 0, L, Y(-1), Y(H1), h1, low, { depth: 0.12 }); wall(P, G, 0, L, Y(H1), Y(H2), h2, up, { z: 0.12, depth: 0.12 }); G.box(Q, 0, L, Y(H1 - 0.08), Y(H1 + 0.08), 0, 0.16, C('#8a5a44'), 'ftd', 0);
      for (let y = H1 + 0.3; y < H2; y += 0.3) G.box(n, 0, L, Y(y), Y(y + 0.03), 0.12, 0.135, shade(up, 0.55), 'ft', 0);
      for (const h of h1) { panel(T, G, h.x0, h.x1, h.y0, h.y1, -0.11, partUV(h.d ? PARTS.PANEL : PARTS.LOUVRE), h.d ? C('#8d6a4a') : C('#7f8a86')); } for (const h of h2) panel(T, G, h.x0, h.x1, h.y0, h.y1, 0.01, partUV(PARTS.GLASS), WHITE, 0.9);
    });
    hipRoof(K(...c, 'prop'), F, -W, W, -D, D, Y(H2), 1.75, 0.85, C('#8f9498'), { soffit: C('#8d8a80'), SB: Q, fascia: C('#6f7376') });
    for (const s of [-1, 1]) for (let j = -9; j <= 9; j++) { const x = j * 0.62, k = Math.max(0, 1 - Math.max(0, Math.abs(x) - (W - D)) / (D + 0.85)); if (k > 0.05) rod(n, F.p(x, Y(H2 - 0.36) + 0.03, s * (D + 0.85)), F.p(x, Y(H2 - 0.36 + 2.1 * k) + 0.03, s * (D + 0.85) * (1 - k)), 0.018, 0.018, C('#a5aaad'), { seg: 3 }); }
    site.solid(-W, W, -D, D, y0 - 1, y0 + 7, F);
  }
  { // 北角的米色平房：綠色鐵皮頂
    const c = [-31.6, -301.8], u = [0.8, 0.6], F = new Frame(c[0], -c[1], u[0], -u[1], u[1], u[0]), P = K(...c, 'lwall'), Q = K(...c, 'prop'), T = K(...c, 'parts'), y0 = lv(...c), W = 5, D = 2.4, col = paint('#d9cfae', 1.3);
    for (const [a, b] of [[[-W, D], [W, D]], [[W, D], [W, -D]], [[W, -D], [-W, -D]], [[-W, -D], [-W, D]]]) { const A = F.p(a[0], 0, a[1]), B = F.p(b[0], 0, b[1]), L = Math.hypot(B[0] - A[0], B[2] - A[2]), tx = (B[0] - A[0]) / L, tz = (B[2] - A[2]) / L, G = new Frame(A[0], A[2], tx, tz, -tz, tx), hs = L > 6 ? [{ x0: 1.2, x1: 2.1, y0: y0 + 0.05, y1: y0 + 2.1 }, { x0: 3.6, x1: 5.2, y0: y0 + 1, y1: y0 + 2 }, { x0: 6.6, x1: 8.2, y0: y0 + 1, y1: y0 + 2 }] : [];
      wall(P, G, 0, L, y0 - 1, y0 + 2.8, hs, col, { depth: 0.12 }); hs.forEach((h, i) => panel(T, G, h.x0, h.x1, h.y0, h.y1, -0.11, partUV(i ? PARTS.LOUVRE : PARTS.PANEL), i ? C('#8a9490') : C('#7a4a38'))); }
    gableRoof(Q, F, -W, W, -D, D, y0 + 2.8, 0.7, 0.6, C('#6f9a82'), { gable: { B: P, col } }); site.solid(-W, W, -D, D, y0 - 1, y0 + 4, F);
  }
  { // 水泥島：細長一條，兩頭一叢圓圓的灌木；燈桿
    const cc = paint('#b9b5aa', 1.15);
    ISLES.forEach(([a, b], i) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, F = new Frame(a[0], -a[1], ux, -uy, uy, ux), m = Math.round(L / 4);
      for (let j = 0; j < m; j++) { const p = [a[0] + ux * L * (j + 0.5) / m, a[1] + uy * L * (j + 0.5) / m], y = lv(...p); F.box(K(...p, 'lwall'), L * j / m, L * (j + 1) / m, y - 0.2, y + 0.16, -0.28, 0.28, cc, j === 0 ? 'fblt' : j === m - 1 ? 'fbrt' : 'fbt', 3); }
      for (const [t, s] of [[0.03, 1], [0.97, 0.8]]) { const x = a[0] + ux * L * t, y = a[1] + uy * L * t; for (let j = 0; j < 4; j++) bush(x + (rnd(i, j) - 0.5) * 0.5, y + (rnd(j, i) - 0.5) * 0.5, 0.62 * s, 1.25 * s, i * 5 + j, false); w.addCircle(x, -y, 0.45 * s); }
      w.addSeg(a[0], -a[1], b[0], -b[1], false, base - 1, base + lv(...a) + 0.25);
    });
    for (const [x, y, a] of [[-16, -330.4, 0], [2, -334, 0], [21.2, -336.6, 0], [36.6, -347, 2.6]]) { const g = V(x, y, 0), Q = K(x, y, 'prop'), c = C('#8a9094'); rod(Q, [g[0], g[1] - 0.3, g[2]], [g[0], g[1] + 7.4, g[2]], 0.085, 0.055, c, { seg: 6 });
      for (const s of a ? [1] : [1, -1]) { const dx = Math.cos(a) * s, dz = -Math.sin(a) * s; rod(Q, [g[0], g[1] + 7.3, g[2]], [g[0] + dx * 1.3, g[1] + 7.65, g[2] + dz * 1.3], 0.035, 0.03, c, { seg: 4 }); const F = new Frame(g[0], g[2], dx, dz, -dz, dx); F.box(Q, 1.15, 1.75, g[1] + 7.6, g[1] + 7.7, -0.13, 0.13, c, 'fblrtd', 0); }
      w.addCircle(x, -y, 0.12); }
  }
  gate(kit, { V, K, N, lv, block, bush, path, R, sOf, w });   // 大門、收費亭、牌子、電線桿、鐵絲網：siew_san_teng_gate.js
  { // 大門進去正對面的橢圓形草島：水泥邊、一叢開花的灌木
    const c = [-14.8, -336.4], ax = [0.68, -0.73], cc = paint('#b9b5aa', 1.1), gr = C('#6f9a3e'), P = K(...c, 'lwall'), Q = K(...c, 'leaf'), m = 20, y = lv(...c), pt = (i, k, h) => { const t = i / m * TAU, u = Math.cos(t) * 2.8 * k, v = Math.sin(t) * 1.05 * k; return [c[0] + ax[0] * u - ax[1] * v, y + h, -(c[1] + ax[1] * u + ax[0] * v)]; };
    for (let i = 0; i < m; i++) { fan(P, [pt(i, 1, -0.3), pt(i + 1, 1, -0.3), pt(i + 1, 1, 0.15), pt(i, 1, 0.15)], cc); const k = 0.9; fan(P, [pt(i, 1, 0.15), pt(i + 1, 1, 0.15), pt(i + 1, k, 0.15), pt(i, k, 0.15)], cc); }
    fan(K(...c, 'prop'), Array.from({ length: m }, (_, i) => pt(i, 0.91, 0.13)), shade(gr, 0.62)); for (let i = 0; i < 9; i++) { const t = (i / 8 - 0.5) * 3.4; bush(c[0] + ax[0] * t, c[1] + ax[1] * t + (rnd(i, 61) - 0.5) * 0.5, 0.5 + 0.35 * rnd(i, 62), i > 2 && i < 6 ? 1.7 : 0.7, i * 3 + 2, i % 2 === 0); }
    w.addCircle(c[0], -c[1], 1.1); w.addCircle(c[0] + ax[0] * 1.7, -(c[1] + ax[1] * 1.7), 0.8); w.addCircle(c[0] - ax[0] * 1.7, -(c[1] - ax[1] * 1.7), 0.8);
  }

  // ================================================================ 左手邊：彎道的黃黑箭頭牌、草地上的小燈柱
  {
    const uv = kit.art(64, 64, (c, a, b) => { c.fillStyle = '#f2b21c'; c.fillRect(0, 0, a, b); c.fillStyle = '#16181a'; c.beginPath(); c.moveTo(a * 0.12, b * 0.1); c.lineTo(a * 0.5, b * 0.1); c.lineTo(a * 0.88, b * 0.5); c.lineTo(a * 0.5, b * 0.9); c.lineTo(a * 0.12, b * 0.9); c.lineTo(a * 0.5, b * 0.5); c.fill(); });
    for (const s of [sOf(-0.5, -368.9), sOf(-7.6, -367.5), sOf(-12, -365.9), sOf(-15, -364.3)]) { const p = R.at(s, -4.75), g = V(p.x, p.y, 0), F = new Frame(g[0], g[2], p.uy * 0.8 + p.ux * 0.6, p.ux * 0.8 - p.uy * 0.6, -p.ux * 0.8 + p.uy * 0.6, p.uy * 0.8 + p.ux * 0.6), Q = K(p.x, p.y, 'prop');
      F.box(Q, -0.035, 0.035, g[1] - 0.3, g[1] + 1.85, -0.05, 0, C('#8f9598'), 'fblrt', 0); F.box(Q, -0.33, 0.33, g[1] + 1.2, g[1] + 1.86, 0, 0.025, C('#77797a'), 'blrtd', 0); panel(K(p.x, p.y, 'lsign'), F, -0.33, 0.33, g[1] + 1.2, g[1] + 1.86, 0.027, uv); w.addCircle(p.x, -p.y, 0.1); }
    // 鋼板護欄：黑白相間、兩道折的浪形板，斷開的地方是走下去 Mr. Clean 的斜板
    const prof = [[0.0, 0.42], [0.075, 0.47], [0.075, 0.54], [0.01, 0.585], [0.075, 0.63], [0.075, 0.7], [0.0, 0.75]], bk = C('#26282b'), wh = paint('#dedcd2', 1.15), sG = sOf(-17.2, -362.7);
    for (const [s0, s1] of [[sOf(9, -369.1), sG - 1.05], [sG + 1.05, sOf(-26.3, -355.4)]]) { const m = Math.round((s1 - s0) / 1.05); for (let j = 0; j < m; j++) { const a = R.at(s0 + (s1 - s0) * j / m, -3.98), b = R.at(s0 + (s1 - s0) * (j + 1) / m, -3.98), Q = K(a.x, a.y, 'prop'), c = j % 2 ? wh : bk, q = (p, [o, h], back = 0) => V(p.x + p.uy * (o - back), p.y - p.ux * (o - back), h);
        for (let i = 0; i < prof.length - 1; i++) { fan(Q, [q(a, prof[i]), q(b, prof[i]), q(b, prof[i + 1]), q(a, prof[i + 1])], c, i % 2 ? 0.8 : 1); fan(Q, [q(b, prof[i], 0.012), q(a, prof[i], 0.012), q(a, prof[i + 1], 0.012), q(b, prof[i + 1], 0.012)], C('#5b5f60'), 0.8); }
        if (j % 2 === 0 || j === m - 1) { const p = j === m - 1 ? b : a, g = V(p.x - p.uy * 0.09, p.y + p.ux * 0.09, 0); G0.box(Q, g[0] - 0.06, g[0] + 0.06, g[1] - 0.4, g[1] + 0.72, g[2] - 0.06, g[2] + 0.06, bk, 'fblrt', 0); }
        block(a, b, 0.85); }
      for (const [s, d] of [[s0, -1], [s1, 1]]) { const p = R.at(s, -3.98), g = V(p.x, p.y, 0); cyl(K(p.x, p.y, 'prop'), new Frame(g[0], g[2], 1, 0, 0, 1), 0, 0, 0.13, 0.13, g[1] + 0.4, g[1] + 0.77, d > 0 ? bk : C('#8b9092'), { seg: 8, m: 0, top: true, bottom: true }); } }
    for (const [x, y] of [[43.5, -372.6], [28.5, -373.4], [15.6, -374.9]]) { const g = V(x, y, 0), Q = K(x, y, 'prop'); G0.box(Q, g[0] - 0.09, g[0] + 0.09, g[1] - 0.2, g[1] + 3.0, g[2] - 0.05, g[2] + 0.05, C('#3e474d'), 'fblrt', 0); G0.box(Q, g[0] - 0.095, g[0] + 0.095, g[1] + 1.9, g[1] + 2.95, g[2] - 0.055, g[2] + 0.055, C('#c9d6ea'), 'fblr', 0); w.addCircle(x, -y, 0.12); }
  }

  // ================================================================ 坡底：兩條車道中間的黑白細路墩，兩邊各一條黃線
  {
    const D = path(DIVIDER), m = Math.round(D.len / 0.78), bl = C('#2a2b2b'), wh = paint('#e6e3d8', 1.1), prof = [[-0.3, 0], [-0.27, 0.13], [-0.17, 0.2], [0.17, 0.2], [0.27, 0.13], [0.3, 0]];
    for (let j = 0; j < m; j++) { const a = D.at(D.len * j / m), b = D.at(D.len * (j + 1) / m), P = K(a.x, a.y, 'lwall'), q = (p, i) => V(p.x + p.uy * prof[i][0], p.y - p.ux * prof[i][0], prof[i][1] - (prof[i][1] ? 0 : 0.05)), c = j % 2 ? wh : bl;
      for (let i = 0; i < 5; i++) fan(P, [q(a, i + 1), q(b, i + 1), q(b, i), q(a, i)], c, i === 2 ? 1 : 0.88, [[0, 0], [0.26, 0], [0.26, 0.1], [0, 0.1]]);
      if (j === 0) fan(P, [5, 4, 3, 2, 1, 0].map((i) => q(a, i)), c, 0.85); if (j === m - 1) fan(P, [0, 1, 2, 3, 4, 5].map((i) => q(b, i)), c, 0.85);
      w.addSeg(a.x, -a.y, b.x, -b.y, false, base + lv(a.x, a.y) - 1, base + lv(a.x, a.y) + 0.24); }
    const ye = C('#e3b32c'), line = []; for (let i = 0; i <= 26; i++) { const p = D.at(D.len * i / 26); line.push([p.x + p.uy * 0.7, p.y - p.ux * 0.7]); } { const e = D.at(D.len), a0 = Math.atan2(-e.ux, e.uy); for (let i = 1; i < 8; i++) { const t = a0 + Math.PI * i / 8; line.push([e.x + e.ux * 0.35 + Math.cos(t) * 0.62, e.y + e.uy * 0.35 + Math.sin(t) * 0.62]); } } for (let i = 26; i >= 0; i--) { const p = D.at(D.len * i / 26); line.push([p.x - p.uy * 0.7, p.y + p.ux * 0.7]); }
    for (let i = 0; i < line.length - 1; i++) { const a = line[i], b = line[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * 0.06, ny = (b[0] - a[0]) / l * 0.06, o = [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]].map((p) => V(p[0], p[1], 0.022)); fan(K(a[0], a[1], 'prop'), o, ye); }
  }

  // ================================================================ 白色矮牆＋鐵欄杆，牆後面一排綠籬
  {
    const L = path(WALL), m = Math.round(L.len / 2), white = paint('#f2f1ec', 1.85), c = C('#aab1b5');
    for (let j = 0; j < m; j++) { const a = L.at(L.len * j / m), b = L.at(L.len * (j + 1) / m), l = Math.hypot(b.x - a.x, b.y - a.y), F = new Frame(a.x, -a.y, (b.x - a.x) / l, -(b.y - a.y) / l, (b.y - a.y) / l, (b.x - a.x) / l), y0 = Math.min(lv(a.x, a.y), lv(b.x, b.y)), P = K(a.x, a.y, 'lwall'), Q = K(a.x, a.y, 'prop'), n = N(a.x, a.y, 'prop');
      F.box(P, 0, l, y0 - 0.3, y0 + 0.78, -0.09, 0.09, white, 'fb' + (j === 0 ? 'l' : '') + (j === m - 1 ? 'r' : ''), 3); F.box(P, -0.01, l + 0.01, y0 + 0.78, y0 + 0.86, -0.12, 0.12, white, 'fbtd', 3);
      F.box(Q, -0.03, 0.03, y0 + 0.86, y0 + 1.72, -0.03, 0.03, c, 'fblr', 0); for (const [h, r] of [[1.28, 0.018], [1.7, 0.028]]) rod(Q, F.p(0, y0 + h, 0), F.p(l, y0 + h, 0), r, r, c, { seg: 4 });
      for (let i = 0; i < 3; i++) bush(a.x + (b.x - a.x) * (i + 0.5) / 3 + F.nx * 0.75, a.y + (b.y - a.y) * (i + 0.5) / 3 - F.nz * 0.75, 0.6, 1.15 + 0.15 * rnd(j, i), j * 3 + i, i === 1);
      block(a, b, 1.7); }
  }

  // ================================================================ 松樹：直直一根黑褐色的樹幹，一輪一輪往上翹的枝，枝的外半截長著一團一團的長針葉
  const puff = (B, p, r, a, k) => { // 一團針葉：兩片交叉的立著、一片斜的
    for (let i = 0; i < 2; i++) { const b = a + i * 1.57, c = Math.cos(b) * r, s = Math.sin(b) * r; B.quad([p[0] - c, p[1] - r * 0.8, p[2] - s], [p[0] + c, p[1] - r * 0.8, p[2] + s], [p[0] + c, p[1] + r * 1.05, p[2] + s], [p[0] - c, p[1] + r * 1.05, p[2] - s], pu, WHITE, [k * 0.7, k * 0.7, k * 1.1, k * 1.1], [0, 1, 0]); }
    const c = Math.cos(a + 0.8) * r, s = Math.sin(a + 0.8) * r; B.quad([p[0] - c + s * 0.8, p[1] - r * 0.25, p[2] - s - c * 0.8], [p[0] + c + s * 0.8, p[1] - r * 0.25, p[2] + s - c * 0.8], [p[0] + c - s * 0.8, p[1] + r * 0.3, p[2] + s + c * 0.8], [p[0] - c - s * 0.8, p[1] + r * 0.3, p[2] - s + c * 0.8], pu, WHITE, [k * 0.9, k * 0.9, k, k], [0, 1, 0]); };
  PINES.forEach(([x, y, H], ti) => {
    const g = V(x, y, 0), Q = K(x, y, 'prop'), B = K(x, y, 'leaf'), n = N(x, y, 'prop'), bark = C('#4a3d33'), lean = [(rnd(ti, 1) - 0.5) * 0.6, (rnd(ti, 2) - 0.5) * 0.6], at = (h) => [g[0] + lean[0] * h / H, g[1] + h, g[2] + lean[1] * h / H];
    rod(Q, [g[0], g[1] - 0.4, g[2]], at(H * 0.5), 0.27, 0.17, bark, { seg: 7 }); rod(Q, at(H * 0.5), at(H), 0.17, 0.03, bark, { seg: 6 });
    const M = Math.round(H * 1.15);
    for (let j = 0; j < M; j++) {
      const t = j / (M - 1), h = H * (0.2 + 0.79 * t), r = (2.7 * (1 - t) ** 0.7 + 0.3) * (0.75 + 0.5 * rnd(ti, j)), nb = t > 0.85 ? 3 : 5;
      for (let i = 0; i < nb; i++) {
        if (rnd(i + ti * 5, j) < 0.2 && t < 0.8) continue;
        const a = i * TAU / nb + j * 1.9 + rnd(j, i + ti) * 0.8, l = r * (0.65 + 0.6 * rnd(i, j + ti * 7)), up = 0.05 + 0.5 * t + 0.3 * rnd(i + 3, j), c = Math.cos(a), s = Math.sin(a), o = at(h), P = (q) => [o[0] + c * l * q * Math.cos(up), o[1] + l * q * Math.sin(up) + 0.12 * l * q * q, o[2] + s * l * q * Math.cos(up)], z = 0.36 + 0.13 * l, k = (0.72 + 0.45 * rnd(i, j)) * (0.8 + 0.3 * t);
        rod(n, o, P(0.95), 0.035, 0.015, bark, { seg: 3 });
        for (const q of l > 1.6 ? [0.45, 0.74, 1] : l > 0.8 ? [0.6, 1] : [0.9]) puff(B, P(q), z * (0.85 + 0.3 * rnd(i, q * 9 + j)), a + q * 3, k * (0.75 + 0.35 * q));
      }
    }
    puff(B, at(H + 0.1), 0.6, ti, 0.95); w.addCircle(x, -y, 0.34);
  });
  // ================================================================ 紅柄椰子：一叢十來根瘦瘦的灰白樹幹，頂上一截橘紅色的葉鞘、五六片羽狀的葉子
  PALMS.forEach(([x, y, m], bi) => {
    const Q = K(x, y, 'prop'), n = N(x, y, 'prop'), B = K(x, y, 'leaf'), bark = ['#a59f91', '#8f897b', '#b4aea0'].map(C), red = ['#c9502e', '#d9733a', '#b8452c'].map(C);
    for (let i = 0; i < m; i++) {
      const a = i * 2.4 + bi * 1.3, r = 0.14 + 0.62 * Math.sqrt((i + 0.4) / m), g = V(x + Math.cos(a) * r, y + Math.sin(a) * r, 0), H = 4.6 + 5.2 * rnd(i, bi + 4) * (1 - 0.25 * (i / m)), o = 0.35 + 0.9 * rnd(i, bi + 8), c = Math.cos(a), s = -Math.sin(a), at = (t) => [g[0] + c * o * t * t, g[1] + H * t, g[2] + s * o * t * t];
      rod(Q, [g[0], g[1] - 0.25, g[2]], at(0.5), 0.05, 0.042, bark[(i + bi) % 3], { seg: 5 }); rod(Q, at(0.5), at(1), 0.042, 0.034, bark[(i + bi) % 3], { seg: 5 });
      for (let j = 1; j < 9; j++) { const p = at(j / 9); rod(n, p, [p[0], p[1] + 0.035, p[2]], 0.052, 0.052, C('#6f6a5f'), { seg: 5 }); }
      const t = at(1), up = [t[0] + c * 0.05, t[1] + 0.85, t[2] + s * 0.05]; rod(Q, t, up, 0.055, 0.034, red[(i + bi) % 3], { seg: 5 });
      const nf = 6; for (let j = 0; j < nf; j++) { // 羽狀葉：三節，先往上再彎下來
        const b = a + j * TAU / nf + rnd(i, j) * 0.7, cb = Math.cos(b), sb = Math.sin(b), l = 1.35 + 0.5 * rnd(j, i), e0 = 0.95 - 0.35 * rnd(i + 2, j), k = 0.72 + 0.42 * rnd(i + 9, j), wd = 0.34 + 0.08 * rnd(j, bi); let p = up, el = e0;
        const v = [0, 0.34, 0.67, 1]; for (let q = 0; q < 3; q++) { const d = l / 3, e = [p[0] + cb * Math.cos(el) * d, p[1] + Math.sin(el) * d, p[2] + sb * Math.cos(el) * d], u0 = pf[1] + (pf[3] - pf[1]) * v[q], u1 = pf[1] + (pf[3] - pf[1]) * v[q + 1], dr = 0.16;
          B.quad([p[0] - sb * wd, p[1] - dr, p[2] + cb * wd], [p[0] + sb * wd, p[1] - dr, p[2] - cb * wd], [e[0] + sb * wd, e[1] - dr, e[2] - cb * wd], [e[0] - sb * wd, e[1] - dr, e[2] + cb * wd], [pf[0], u0, pf[2], u1], WHITE, [k * 0.85, k * 0.85, k * 1.1, k * 1.1], [0, 1, 0]); p = e; el -= 0.62; } }
    }
    w.addCircle(x, -y, 0.7);
  });
}
