// Harbour View Hotel（Lorong Temple／Jalan Tunku Abdul Rahman 路口，大伯公廟後面）：全白的 14 層飯店。
// L 形的塔：西北面一條條白護牆＋黑帶窗；東北面四個開間一階一階往裡退（鋸齒）；北角、東角各一根 45° 斜切的素白大柱面，兩側夾著黑色細直玻璃縫；
// 底下四層裙樓比塔寬，白簷板從西北面繞過北角（入口）。屋頂有機房白盒子、白鋼架尖塔、北角的 HV 立體字（純字母，沒有做成標誌）。
// 參考：/home/claude/refs/landmarks/harbour_view_sv1.jpg（驗收角度）、sv2、sv3、sv4、sat，pelita_carpark_sv3.jpg（機房那一面）
//
// 平面座標 (u, v)：原點 = 塔的西角，u 往東南、v 往東北（公尺）。尺寸是用五張照片一起解出來的（誤差 0.5 公尺左右），整棟往西南挪了 1.9 公尺才放得進外框。
import { C, paint, shade, panel, fan, rod, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), CU = site.K('curtain'), GL = site.K('glass'), A = site.K('awn'), S = site.K('lsign'), Q = site.K('prop');
  const np = site.N('lwall'), n = site.N('prop'), ng = site.N('glass'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大 = 素面的油漆牆
  const white = paint('#e9eef7', 1.62), shaft = paint('#dfe6f0', 1.6), pale = paint('#cdd3dc', 1.5), stain = paint('#c3c7cc', 1.45);
  const glassC = C('#59616b'), glassL = C('#a8a293'), slotC = C('#38424f'), slotY = C('#8d8567'), void0 = C('#1d2125'), mull = C('#4b5158'), roofC = C('#85888a'), steel = C('#e6e9ea'), letter = C('#27344f'), rail = C('#9aa1a5'), louv = C('#5f666b');
  const under = C('#565b62'), rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度（離外框最低點）
  const TOP = 50.2, DECK = 48.9, CROWN = 51.5, HEAD = 45.5, FH = 2.98, RH = 1.52, R0 = 43.8, NR = 11; // 女兒牆頂、屋頂、北角柱面頂、帶窗上緣、層高、護牆高、最上面那道護牆的頂、幾道
  const YB = -1.6, CB = 4.5, CT = 5.8, TER = 1.8;                                                      // 牆腳、簷板的底和頂、台座
  const BANDS = [[4.4, 7.4], [8.5, 11.3], [12.2, 14.3]], PT = 14.3, PU = 17.6;                          // 裙樓一圈圈的白護牆、裙樓頂、東南那一塊再高一層

  // ---- 座標和小工具
  const W0 = [-106.6, -322.8], ca = Math.cos(35.2 * Math.PI / 180), sa = Math.sin(35.2 * Math.PI / 180);
  const L = (u, v) => { const dx = W0[0] + u * ca + v * sa - F.ax, dz = -(W0[1] - u * sa + v * ca) - F.az; return [dx * F.tx + dz * F.tz, dx * F.nx + dz * F.nz]; }; // (u, v) → 場地的局部座標
  const Y = (p, y) => { const l = L(p[0], p[1]); return F.p(l[0], y, l[1]); };
  const E = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const p = L(...a), r = L(...b), w = Math.hypot(r[0] - p[0], r[1] - p[1]), tx = (r[0] - p[0]) / w, tz = (r[1] - p[1]) / w, nx = -tz, nz = tx, o = F.p(p[0], 0, p[1]);
    return { w, G: new Frame(o[0], o[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const wallAt = (B, a, b, y0, y1, col, k = 1) => { const e = E(a, b); face(B, e.G, 0, e.w, y0, y1, col, 0, k); return e; };
  const flat = (B, poly, y, col, k = 1, down = false) => { // 任意多邊形的水平面
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const [a, b, c] = t.map((i) => poly[i]), ccw = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0; // (u, v) 跟（東, 北）一樣是右手的
      fan(B, (ccw !== down ? [a, b, c] : [a, c, b]).map((p) => Y(p, y)), col, k);
    }
  };
  const inset = (ps, d, closed = true) => ps.map((p, i) => { // 折線往裡縮（外面在 E() 的法線那一側）
    const m = ps.length, a = closed ? ps[(i + m - 1) % m] : ps[i - 1], b = closed ? ps[(i + 1) % m] : ps[i + 1], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; };
    const n0 = a ? nr(a, p) : nr(p, b), n1 = b ? nr(p, b) : n0, k = 1 + n0[0] * n1[0] + n0[1] * n1[1]; return [p[0] + (n0[0] + n1[0]) / k * d, p[1] + (n0[1] + n1[1]) / k * d];
  });
  const lid = (a, b, c, d, y, col, k = 1, B = P) => fan(B, [Y(a, y), Y(b, y), Y(c, y), Y(d, y)], col, k); // 水平的四邊形（從上面看逆時針）
  const cope = (ps, t, y0, y1, col, closed = false) => { const r = inset(ps, t, closed), m = ps.length; for (let i = 0; i < (closed ? m : m - 1); i++) { const j = (i + 1) % m; lid(ps[i], ps[j], r[j], r[i], y1, col); wallAt(P, r[j], r[i], y0, y1, col, 0.8); } return r; }; // 女兒牆的壓頂和裡側
  const glz = (G, x0, x1, y0, y1, z, col, m, k = 1, B = CU) => panel(B, G, x0, x1, y0, y1, z, [0, 0.28, m, 1], col, k);

  // ================================================================ 帶窗：玻璃退進去，每層一道白護牆
  // o：{ head 開口上緣, n 幾道護牆, z 護牆比牆面凸多少, dp 玻璃退多深, gap 護牆兩端的縫, piers 玻璃前的白牆墩, bot 最下面那段窗的窗台 }
  const strip = (G, x0, x1, o) => {
    const dp = o.dp ?? 1, zf = o.z ?? 0, g = o.gap ?? 0.12, q = (x, y, z) => G.p(x, y, z), n0 = o.n ?? NR, bot = o.bot, w = x1 - x0;
    fan(P, [q(x0, bot, 0), q(x0, bot, -dp), q(x0, HEAD, -dp), q(x0, HEAD, 0)], white, 0.62); fan(P, [q(x1, bot, -dp), q(x1, bot, 0), q(x1, HEAD, 0), q(x1, HEAD, -dp)], white, 0.62);
    fan(P, [q(x0, HEAD, -dp), q(x1, HEAD, -dp), q(x1, HEAD, 0), q(x0, HEAD, 0)], under);
    for (let j = 0; j <= n0; j++) {
      const yt = j ? R0 - FH * (j - 1) - RH : HEAD, yb = j < n0 ? R0 - FH * j : bot; if (yt - yb < 0.1) continue;
      const m = Math.max(1, Math.round(w / 1.45)), cut = 0.3 + 0.4 * rnd(j, w), xm = x0 + w * Math.round(m * cut) / m, t = [glassC, glassC, glassL][Math.floor(rnd(j + 3, x0 + w) * 3)];
      glz(G, x0, xm, yb, yt, -dp, t, Math.round(m * cut) || 1, 0.85 + 0.3 * rnd(j, 7)); glz(G, xm, x1, yb, yt, -dp, glassC, m - Math.round(m * cut) || 1, 0.85 + 0.35 * rnd(j, 11));
    }
    for (const [a, b] of o.piers || []) G.box(P, a, b, bot, HEAD, -dp, -dp + 0.35, white, 'flr', 3, 0.92);
    for (let j = 0; j < n0; j++) { const y1 = R0 - FH * j; G.box(P, x0 + g, x1 - g, y1 - RH, y1, -dp, zf, white, zf > 0.05 || g ? 'flrt' : 'ft'); fan(P, [q(x0 + g, y1 - RH, -dp), q(x1 - g, y1 - RH, -dp), q(x1 - g, y1 - RH, zf), q(x0 + g, y1 - RH, zf)], under, 1.1); } // 護牆底下暗一點，一條條黑帶才分得開
  };

  // ================================================================ 塔
  const TN = [[8, 16.2, 27.3], [16.2, 23.8, 25.45], [23.8, 31.4, 23.6], [31.4, 38.6, 21.8]]; // 東北面四個開間 [u 起, u 迄, v]
  const LOW = PT - 0.4;
  { // 西北面
    const e = E([0, 22.4], [0, 0]), G = e.G, a = 1.25, b = e.w - 0.75;
    face(P, G, 0, a, YB, TOP, white); face(P, G, a, a + 0.35, CT, LOW, white); face(P, G, b, e.w, LOW, TOP, white); face(P, G, a, b, HEAD, TOP, white); strip(G, a, b, { bot: LOW, n: 10 });
  }
  wallAt(P, [0, 0], [17, 0], LOW, TOP, white);                                              // 西南的素牆
  { // 往裡折的那一段（朝東南）和長條的西南面
    const e = E([17, 0], [17, 6.3]), G = e.G; face(P, G, 0, 0.5, LOW, TOP, white); face(P, G, 0.5, e.w, HEAD, TOP, white); strip(G, 0.5, e.w, { bot: LOW, n: 10, dp: 0.9, gap: 0 });
    const f = E([17, 6.3], [42.4, 6.3]), w = f.w, x1 = w - 1.95; face(P, f.G, 0, w, HEAD, TOP, white); face(P, f.G, w - 0.7, w, PU - 0.4, TOP, white);
    strip(f.G, 0, x1, { bot: LOW, n: 10, dp: 0.9, gap: 0, piers: [[4, 4.5], [9.9, 10.5], [13.2, 13.6], [18, 18.7], [20.6, 21.1]] });
    glz(f.G, x1, w - 0.7, PU - 0.4, HEAD, -0.35, slotY, 1, 0.9, GL); for (let j = 0; j < NR - 1; j++) f.G.box(ng, x1, w - 0.7, R0 - FH * j - 0.07, R0 - FH * j, -0.35, -0.3, mull, 'f', 0); // 轉角那條細長的玻璃縫
    const q = (x, y, z) => f.G.p(x, y, z); fan(P, [q(w - 0.7, PU - 0.4, -0.9), q(w - 0.7, PU - 0.4, 0), q(w - 0.7, HEAD, 0), q(w - 0.7, HEAD, -0.9)], white, 0.74);
  }
  // 兩根大柱面：[[折線], [左縫, 右縫]]。縫 = 退進去的黑玻璃
  const slot = (a, b, y0, y1, dp = 0.28) => {
    const e = E(a, b), G = e.G, q = (x, y, z) => G.p(x, y, z), w = e.w, c = slotC;
    face(P, G, 0, w, y1, TOP, white); fan(P, [q(0, y1, -dp), q(w, y1, -dp), q(w, y1, 0), q(0, y1, 0)], white, 0.5);
    panel(CU, G, 0, w, y0, y1, -dp, [0, 0.1, 1, 0.1 + (y1 - y0) / 1.5], c, 1);
    fan(P, [q(0, y0, 0), q(0, y0, -dp), q(0, y1, -dp), q(0, y1, 0)], white, 0.72); fan(P, [q(w, y0, -dp), q(w, y0, 0), q(w, y1, 0), q(w, y1, -dp)], white, 0.72);
  };
  const N = [[0.6, 23.5], [0.6, 26.2], [2.5, 28.2], [6.3, 28.2]], S4 = [[42.4, 11.4], [42.4, 12.4], [42.4, 14.8], [40.9, 16.9], [38.9, 16.9]];
  { // 北角：西北面 → 縫 → 柱面三折 → 縫 → 第一個開間
    wallAt(P, [0.6, 22.4], [0, 22.4], YB, TOP, white, 0.85); slot([0.6, 23.5], [0.6, 22.4], CT, HEAD + 1.2);
    for (let i = 3; i > 0; i--) wallAt(P, N[i], N[i - 1], YB, CROWN, shaft, i === 2 ? 1 : 0.98);
    for (let i = 3; i > 0; i--) { const e = E(N[i], N[i - 1]); for (let j = 0; j < 14; j++) face(np, e.G, 0, e.w, 7.6 + 2.98 * j, 7.64 + 2.98 * j, stain, 0.012); }
    slot([7.45, 27.3], [6.3, 27.3], CT, HEAD + 1.2); wallAt(P, [6.3, 27.3], [6.3, 28.2], YB, CROWN, white, 0.8);
    // 柱面比旁邊高出來的那一截，連縫的上面一起
    wallAt(P, [7.45, 27.3], [6.3, 27.3], TOP, CROWN, white); wallAt(P, [0.6, 23.5], [0.6, 22.4], TOP, CROWN, white);
    cope([[7.45, 27.3], [6.3, 27.3], [6.3, 28.2], [2.5, 28.2], [0.6, 26.2], [0.6, 22.4]], 0.4, DECK, CROWN, white); wallAt(P, [7.45, 26.9], [7.45, 27.3], TOP, CROWN, white, 0.9); wallAt(P, [0.6, 22.4], [1, 22.4], TOP, CROWN, white, 0.9);
  }
  { // 東角：東南面 → 縫 → 柱面三折 → 縫 → 最後一個開間的素牆
    wallAt(P, [42.4, 6.3], [42.4, 11.3], LOW, TOP, white, 0.97); wallAt(P, [42.4, 11.05], [42.4, 11.3], YB, LOW, white, 0.9); slot([42.4, 11.3], [42.4, 12.3], YB, HEAD + 1.2, 0.3);
    for (const [a, b] of [[[42.4, 12.3], [42.4, 14.8]], [[42.4, 14.8], [40.9, 16.9]], [[40.9, 16.9], [38.6, 16.9]]]) { const e = wallAt(P, a, b, YB, TOP, shaft); for (let j = 0; j < 15; j++) face(np, e.G, 0, e.w, 4.62 + 2.98 * j, 4.66 + 2.98 * j, stain, 0.012); }
    slot([38.6, 16.9], [38.6, 18.05], TER, HEAD + 1.2, 0.4);
  }
  TN.forEach(([a, b, v], i) => { // 東北面：每個開間 = 朝東南的素牆 ＋ 帶窗；最下面多一道護牆和一片白簷板
    const back = i < 3 ? TN[i + 1][2] : 18.05; wallAt(P, [b, back], [b, v], YB, TOP, white, 0.95);
    const e = E([b, v], [a, v]), G = e.G, x0 = 0.45, x1 = e.w - (i ? 0 : 0.35), w = x1 - x0, q = (x, y, z) => G.p(x, y, z); // 左（東南）是開間的邊，右邊頂著前一個開間的素牆
    face(P, G, 0, x0, YB, TOP, white); if (!i) { face(P, G, x1, e.w, YB, TOP, white); wallAt(P, [8, 27.3], [7.45, 27.3], YB, TOP, white); } face(P, G, x0, x1, HEAD, TOP, white);
    strip(G, x0, x1, { bot: 9.8, dp: 1.15, z: i ? 0.3 : 0.1, gap: i ? 0.05 : 0.12 });
    G.box(P, x0, x1, 7.9, 9.8, -1.15, i ? 0.3 : 0.1, white, 'flrd'); glz(G, x0, x1, CT, 7.9, -1.15, glassC, Math.round(w / 1.2), 0.9);
    fan(P, [q(x0, CB, 0), q(x0, CB, -1.15), q(x0, 7.9, -1.15), q(x0, 7.9, 0)], white, 0.74); fan(P, [q(x1, CB, -1.15), q(x1, CB, 0), q(x1, 7.9, 0), q(x1, 7.9, -1.15)], white, 0.74);
    G.box(P, x0, x1, CB, CT, -1.6, i ? 0.55 : 0.3, white, 'flrtd');                                       // 白簷板
    if (i === 3) face(P, G, x0, x1, YB, CB, white, -1.6, 0.92); else { glz(G, x0, x1, TER, CB, -1.6, glassC, Math.round(w / 0.9), 0.95); face(P, G, x0, x1, YB, TER, white, -1.6); for (let k = 1; k < 7; k++) G.box(n, x0 + w * k / 7 - 0.05, x0 + w * k / 7 + 0.05, TER, CB, -1.6, -1.45, void0, 'flr', 0); }
    fan(P, [q(x0, YB, 0), q(x0, YB, -1.6), q(x0, CB, -1.6), q(x0, CB, 0)], white, 0.74); fan(P, [q(x1, YB, -1.6), q(x1, YB, 0), q(x1, CB, 0), q(x1, CB, -1.6)], white, 0.74);
  });
  // ---- 屋頂
  const RIM = [[0, 22.4], [0, 0], [17, 0], [17, 6.3], [42.4, 6.3], [42.4, 14.8], [40.9, 16.9], [38.6, 16.9], [38.6, 21.8], [31.4, 21.8], [31.4, 23.6], [23.8, 23.6], [23.8, 25.45], [16.2, 25.45], [16.2, 27.3], [7.45, 27.3]];
  { const r = cope(RIM, 0.35, DECK, TOP, white); flat(A, [...r, [6.3, 27.6], [2.7, 27.6], [1, 25.9], [1, 22.4]], DECK, roofC); }
  { // 機房白盒子（西南面有 HV）＋白鋼架尖塔
    const a = 11.2, b = 19.2, c = 8.6, d = 16.9, H = 58.1, box = [[a, d], [a, c], [b, c], [b, d]]; box.forEach((p, i) => wallAt(P, p, box[(i + 1) % 4], DECK, H, white, [1, 1, 0.95, 0.97][i])); flat(P, box, H, pale);
    const e = E([b, c], [b, d]); e.G.box(n, 1, 2, DECK, DECK + 2.1, 0, 0.04, louv, 'f', 0);
    const f = 0.55, M = 4, cu = (a + b) / 2, cv = (c + d) / 2, ht = 6.3, hu = (b - a) / 2 - f, hv = (d - c) / 2 - f, V = (s, t, j) => { const k = 1 - j / M; return Y([cu + s * hu * k, cv + t * hv * k], H + 0.25 + ht * j / M); }; // s、t = −1～1
    const bar = (p, q, w) => { // 貼在斜面上的細鋼條（雙面薄板）：寬度方向取水平
      const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], h = Math.hypot(dx, dz) || 1, ox = -dz / h * w, oz = dx / h * w; if (h < 0.05 || Math.abs(dy) < 0.01) fan(A, [[p[0], p[1] - w, p[2]], [q[0], q[1] - w, q[2]], [q[0], q[1] + w, q[2]], [p[0], p[1] + w, p[2]]], steel); else fan(A, [[p[0] - ox, p[1], p[2] - oz], [q[0] - ox, q[1], q[2] - oz], [q[0] + ox, q[1], q[2] + oz], [p[0] + ox, p[1], p[2] + oz]], steel);
    };
    for (let s = 0; s < 4; s++) {
      const on = (x, j) => { const k = [[x, 1], [1, -x], [-x, -1], [-1, x]][s]; return V(k[0], k[1], j); };
      for (let j = 0; j < M; j++) { const m = M - j, at = (i, jj, mm) => on(mm ? -1 + 2 * i / mm : 0, jj); bar(at(0, j, m), at(m, j, m), 0.07); for (let i = 0; i < m; i++) { bar(at(i, j, m), at(i, j + 1, m - 1), 0.07); bar(at(i + 1, j, m), at(i, j + 1, m - 1), 0.07); } }
    }
    rod(Q, Y([cu, cv], H + ht), Y([cu, cv], H + ht + 2.6), 0.09, 0.04, steel, { seg: 4 }); for (const t of [0.9, 1.7]) rod(n, Y([cu - 0.5, cv], H + ht + t), Y([cu + 0.5, cv], H + ht + t), 0.03, 0.03, steel, { seg: 3 });
    // 其他機房、水箱
    for (const [x0, x1, y0, y1, h, k] of [[2.6, 5.2, 3, 16, 1.3, 0.9], [21, 30, 8.6, 12.5, 1.7, 0.95], [32, 38, 8.2, 11, 1.4, 1], [24, 30, 17, 21.5, 2.2, 1]]) { const bx = [[x0, y1], [x0, y0], [x1, y0], [x1, y1]]; bx.forEach((p, i) => wallAt(P, p, bx[(i + 1) % 4], DECK, DECK + h, pale, k)); flat(P, bx, DECK + h, pale, k); }
  }
  // HV：兩個粗體大寫字母，一筆一塊（不是商標）
  const hv = (G, cx, y, h, z0, z1) => {
    const t = h * 0.24, w = h * 0.86, V = (x, yy, z) => G.p(cx + x, y + yy, z);
    const bar = (a, b, c, d) => { const q = [a, b, c, d]; fan(GL, q.map((p) => V(p[0], p[1], z1)), letter); q.forEach((p, i) => { const r = q[(i + 1) % 4]; fan(GL, [V(p[0], p[1], z0), V(r[0], r[1], z0), V(r[0], r[1], z1), V(p[0], p[1], z1)], letter, 0.7); }); fan(GL, q.slice().reverse().map((p) => V(p[0], p[1], z0)), letter, 0.6); };
    const x = -w - h * 0.1; bar([x, 0], [x + t, 0], [x + t, h], [x, h]); bar([x + w - t, 0], [x + w, 0], [x + w, h], [x + w - t, h]); bar([x + t, h * 0.39], [x + w - t, h * 0.39], [x + w - t, h * 0.61], [x + t, h * 0.61]);
    const s = h * 0.1, m = s + w / 2; bar([m - t * 0.55, 0], [m, 0], [m, h * 0.36], [s + t, h]); bar([m, 0], [m + t * 0.55, 0], [s + w, h], [m, h * 0.36]); fan(GL, [V(m - t * 0.55, 0, z1 + 0.004), V(m, h * 0.36, z1 + 0.004), V(s + t, h, z1 + 0.004), V(s, h, z1 + 0.004)], letter); fan(GL, [V(m, h * 0.36, z1 + 0.004), V(m + t * 0.55, 0, z1 + 0.004), V(s + w, h, z1 + 0.004), V(s + w - t, h, z1 + 0.004)], letter);
  };
  { // 北角屋頂上的字和後面的鐵架
    const e = E([7.6, 27.6], [1.6, 27.6]), y = CROWN + 0.35; hv(e.G, 3, y, 2.3, 0, 0.3);
    for (const yy of [CROWN + 0.2, CROWN + 1.4, CROWN + 2.75]) e.G.box(Q, 0.4, 5.6, yy, yy + 0.08, -0.35, -0.27, rail, 'fbtd', 0); for (const x of [0.4, 2.1, 3.8, 5.5]) { e.G.box(Q, x, x + 0.08, DECK, CROWN + 2.8, -0.35, -0.27, rail, 'fblr', 0); rod(n, e.G.p(x + 0.04, CROWN + 2.4, -0.35), e.G.p(x + 0.04, DECK, -2.4), 0.04, 0.04, rail, { seg: 3 }); }
    const f = E([11.2, 8.6], [19.2, 8.6]); hv(f.G, 4, 54.3, 2.2, 0.02, 0.25);
  }

  // ================================================================ 裙樓：西北面、西南面、東南面，一圈白護牆夾一條窗
  const PN = [-2.1, 20.9], PW = [-2.1, -2], PS = [42.9, -1.7], PE = [42.9, 11.1];
  const belt = (a, b, o = {}) => { // 一面：護牆凸出來，窗退 0.35。wins：窗的起訖比例
    const e = E(a, b), G = e.G, w = e.w, zi = -0.35, rows = [[BANDS[0][1], BANDS[1][0]], [BANDS[1][1], BANDS[2][0]]];
    BANDS.forEach(([y0, y1], i) => { if (i === 0 && o.canopy) return; G.box(P, 0, w, y0, y1, zi, 0, white, 'ftd'); });
    rows.forEach(([y0, y1], r) => { const lo = r === 0 && o.canopy ? CT : y0, W = o.wins || [[0.04, 0.96]]; let x = 0; for (const [s, t] of W) { const x0 = w * s, x1 = w * t; face(P, G, x, x0, lo, y1, white, zi, 0.85); glz(G, x0, x1, lo, y1, zi, glassC, Math.round((x1 - x0) / 1.5), 0.9 + 0.2 * rnd(r, w)); x = x1; } face(P, G, x, w, lo, y1, white, zi, 0.85); });
    return e;
  };
  {
    const a = belt(PN, PW, { canopy: true }); // 西北面（朝大馬路）
    for (let k = 1; k < 15; k++) { const x = a.w * k / 15; a.G.box(n, x - 0.04, x + 0.04, BANDS[1][1], BANDS[2][0], -0.35, -0.28, mull, 'f', 0); }
    const s = belt(PW, PS, { wins: [[0.05, 0.2], [0.24, 0.47], [0.52, 0.7], [0.75, 0.95]] }), t = belt(PS, PE, { wins: [[0.05, 0.6], [0.66, 0.97]] });
    face(P, s.G, 0, s.w, YB, BANDS[0][0], white, -0.35, 0.97); for (const [p, q] of [[8, 12], [19, 23], [35, 39.5]]) { glz(s.G, p, q, 3.1, 4.2, -0.33, glassC, 3); }
    wallAt(P, PE, [42.4, 11.1], YB, PT, white, 0.85); wallAt(P, [0, 20.9], PN, CT, PT, white, 0.95);
    // 東南面一樓：停車場的坡道口（深色）、旁邊的小門
    const G = t.G; face(P, G, 8.6, t.w, YB, BANDS[0][0], white, -0.35); face(P, G, 0, 0.8, YB, BANDS[0][0], white, -0.35); G.box(P, 0.8, 8.6, 3.75, BANDS[0][0], -3, -0.35, pale, 'fd'); face(P, G, 0.8, 8.6, YB, 3.75, void0, -2.6); for (const [x, d] of [[0.8, 1], [8.6, -1]]) { const p = [G.p(x, YB, -0.35), G.p(x, YB, -2.6), G.p(x, 3.75, -2.6), G.p(x, 3.75, -0.35)]; fan(P, d > 0 ? p : p.reverse(), pale, 0.7); }
    G.box(n, 0.9, 8.5, 3.45, 3.6, -0.6, -0.5, C('#c9a23a'), 'f', 0); face(Q, G, 9.6, 10.5, YB, 3.4, louv, -0.33);
    // 裙樓屋頂、西南邊高一層的那一塊
    const U = [[20, 6.3], [20, 1.2], [42.6, 1.2], [42.6, 11.1]], poly = [PN, PW, PS, PE, [42.4, 11.1], [42.4, 6.3], [17, 6.3], [17, 0], [0, 0], [0, 20.9]];
    flat(A, poly, PT - 0.35, roofC, 0.95); { const c = [PN, PW, PS, PE], r = inset(c, 0.35, false); for (let i = 0; i < 3; i++) { lid(c[i], c[i + 1], r[i + 1], r[i], PT + 0.001, white); wallAt(P, r[i + 1], r[i], PT - 0.35, PT, white, 0.8); } }
    wallAt(P, U[0], U[1], PT - 0.35, PU, white, 0.97); const g = E(U[1], U[2]), h = E(U[2], U[3]); for (const [q, m] of [[g, 13], [h, 5]]) { face(P, q.G, 0, q.w, PT - 0.35, PT + 0.05, white); face(P, q.G, 0, q.w, PT + 1.25, PU, white); glz(q.G, 0.5, q.w - 0.5, PT + 0.05, PT + 1.25, 0, glassC, m); face(P, q.G, 0, 0.5, PT + 0.05, PT + 1.25, white); face(P, q.G, q.w - 0.5, q.w, PT + 0.05, PT + 1.25, white); }
    flat(P, [U[0], U[1], U[2], U[3], [42.4, 11.1], [42.4, 6.3]], PU, pale); wallAt(P, U[3], [42.4, 11.1], PT, PU, white, 0.85);
  }
  // ---- 白簷板：沿西北面繞過北角（入口的雨庇），底下是玻璃店面、白柱、台座
  {
    const o = [[7.6, 28.35], [-2.35, 28.7], [-2.55, -2.2], [0.5, -2.2]], r = [[7.6, 27.3], [0.6, 27.3], [0, -2], [0.5, -2]];
    for (let i = 0; i < 3; i++) wallAt(P, o[i], o[i + 1], CB, CT, white, i === 1 ? 1 : 0.97);
    flat(P, [...o.slice(0, 3), [0, -2.2], [0, 20.9], [0, 22.4], [0.6, 22.4], [0.6, 26.2], [2.5, 28.2], [6.3, 28.2], [6.3, 27.3], [7.6, 27.3]], CT, white, 0.97);
    flat(P, [...o.slice(0, 3), [0, -2.2], [0, 22.4], [0.6, 22.4], [0.6, 26.2], [2.5, 28.2], [6.3, 28.2], [6.3, 27.3], [7.6, 27.3]], CB, pale, 0.62, true);
    // 名字：簷板北角兩面、柱面底下的入口牆
    const lb = kit.label('HARBOUR VIEW HOTEL', { w: 8.4, h: 0.86, px: 62, bg: '#eef0f3', fg: '#27344f' }), sg = { r: 1.32, g: 1.33, b: 1.36 };
    const e = E(o[0], o[1]), f = E(o[1], o[2]), g = E([6.3, 28.2], [2.5, 28.2]);
    panel(S, e.G, e.w - 9, e.w - 0.6, CB + 0.22, CB + 1.08, 0.015, lb, sg); panel(S, f.G, 0.6, 9, CB + 0.22, CB + 1.08, 0.015, lb, sg); 
    for (const [x0, x1] of [[0.35, 1.55], [2.25, 3.45]]) glz(g.G, x0, x1, TER, 4.1, 0.03, glassC, 1); // 入口兩邊的長窗
    { const d = E([2.5, 28.2], [0.6, 26.2]), m = d.w / 2; d.G.box(n, m - 1.2, m + 1.2, TER, 4.25, 0, 0.12, steel, 'flrt', 0); for (const s of [-1, 1]) { const x = m + s * 0.56; glz(d.G, x - 0.5, x + 0.5, TER, 4.12, 0.135, glassC, 1, 1.2); d.G.box(n, m + s * 0.12 - 0.03, m + s * 0.12 + 0.03, TER + 0.8, TER + 1.5, 0.14, 0.2, rail, 'flr', 0); } }
    // 西北面的店面
    const G = E([0, 22.4], [0, -2]).G, w = 24.4, m = 6, a = 1.25, bw = (w - a - 0.5) / m;
    face(P, G, a, w, YB, 2.35, white, 0, 0.96); for (let i = 0; i < m; i++) { const x = a + bw * i; glz(G, x + 0.35, x + bw, 2.35, CB, -0.01, glassC, 4, 0.9 + 0.3 * rnd(i, 5)); G.box(P, x, x + 0.35, 2.35, CB, -0.01, 0.12, white, 'flr'); } G.box(P, w - 0.5, w, 2.35, CB, -0.01, 0.12, white, 'flr');
    glz(E([0.6, 23.5], [0.6, 22.4]).G, 0, 1.1, TER, CB, -0.2, slotC, 1); wallAt(P, [0.6, 23.5], [0.6, 22.4], YB, TER, white); glz(E([7.45, 27.3], [6.3, 27.3]).G, 0, 1.15, YB, CB, -0.2, slotC, 1);
    // 台座＋欄杆
    const t = [[7.4, 28.3], [-2.1, 28.4], [-2.3, -2.2]]; for (let i = 0; i < 2; i++) wallAt(P, t[i], t[i + 1], YB, TER, white, 0.95); flat(P, [...t, [0, -2.2], [0, 22.4], [0.6, 22.4], [0.6, 26.2], [2.5, 28.2], [6.3, 28.2], [6.3, 27.3], [7.4, 27.3]], TER, pale); wallAt(P, [-2.3, -2.2], [0, -2.2], YB, CB, white, 0.95); wallAt(P, [0, -2.1], [-2.3, -2.1], TER, CB, white, 0.72); wallAt(P, [0, -2.2], [0, -1.65], YB, CB, white);
    const h = E(t[1], t[2]); for (const y of [0.45, 0.9]) h.G.box(n, 5, h.w - 0.4, TER + y, TER + y + 0.05, -0.2, -0.15, rail, 'ftd', 0); for (let x = 5; x < h.w; x += 1.8) h.G.box(n, x, x + 0.05, TER, TER + 0.9, -0.2, -0.15, rail, 'flr', 0);
    for (const [u, v] of [[-1.95, 26.9], [-1.95, 14], [-1.95, 6.5], [-1.95, -0.4]]) { const c = L(u, v); F.box(P, c[0] - 0.2, c[0] + 0.2, TER, CB, c[1] - 0.2, c[1] + 0.2, white, 'fblr'); }
  }
  // ---- 東北邊：白色矮牆圍的花台、樹籬、幾叢棕櫚
  {
    const w = [[40.9, 17], [41.2, 24.2], [38.8, 26.1], [7.5, 28.15]], top = 2.2, leaf = ['#4e7d38', '#5d8c3f', '#3f6d33', '#6f9a48'].map(C), soil = C('#5d6b3a');
    const pl = [...w, [7.5, 27.3], ...TN.flatMap(([a, b, v]) => [[a, v], [b, v]]), [38.6, 16.9]]; for (let i = 0; i < 3; i++) wallAt(P, w[i], w[i + 1], YB, top, white, 0.95); cope(w, 0.22, top - 0.3, top, white); flat(A, pl, top - 0.3, soil);
    const h = inset(w, 0.75, false); for (let i = 0; i < 3; i++) { const e = E(h[i], h[i + 1]); e.G.box(na, i ? 0.2 : 0.3, e.w - 0.2, top - 0.3, top + 0.55 - 0.02 * i, -0.35, 0.35, leaf[i], 'fblrt', 0); }
    const palm = (u, v, y, H, i) => { for (let s = 0; s < 2; s++) { const a = i * 2.1 + s * 2.6, hh = H * (1 - 0.25 * s), c = L(u, v), px = c[0] + Math.cos(a) * 0.3 * s, pz = c[1] + Math.sin(a) * 0.3 * s, tx = px + Math.cos(a) * hh * 0.1, tz = pz + Math.sin(a) * hh * 0.1, r = 0.8 + hh * 0.2; rod(Q, F.p(px, y, pz), F.p(tx, y + hh * 0.78, tz), 0.09, 0.06, C('#8f8a5f'), { seg: 4 });
      for (let q = 0; q < 7; q++) { const b = a + q * 0.8976 + 0.4 * rnd(i, q), up = 0.3 + 0.3 * rnd(q, i + s), cb = Math.cos(b), sb = Math.sin(b), wd = 0.1 * r, K = (d, yy, e) => F.p(tx + cb * d * r - sb * e * wd, y + hh * 0.78 + yy * r, tz + sb * d * r + cb * e * wd), cl = leaf[(i + q) % 4]; fan(A, [K(0, 0, -0.4), K(0.5, up, -1), K(0.5, up, 1), K(0, 0, 0.4)], cl, 1.15); fan(A, [K(0.5, up, -1), K(1.05, up - 0.5, -0.2), K(1.05, up - 0.5, 0.2), K(0.5, up, 1)], cl, 0.95); } } };
    palm(28.6, 25.3, top - 0.3, 6, 1); palm(21, 26.6, top - 0.3, 6.8, 2);
    const pine = (u, v, H, R, i) => { // 南洋杉：直直一根，一輪一輪平伸、尖端微翹的枝
      const c = L(u, v), y0 = top - 0.3, M = 12; rod(Q, F.p(c[0], y0, c[1]), F.p(c[0], y0 + H, c[1]), 0.24, 0.03, C('#6e6353'), { seg: 5 });
      for (let j = 0; j < M; j++) { const t = j / M, y = y0 + H * (0.14 + 0.84 * t), r = R * (1 - t * 0.9) * (0.9 + 0.2 * rnd(i, j)), cl = [C('#3c5b35'), C('#466a3c'), C('#365230')][(i + j) % 3]; for (let q = 0; q < 6; q++) { const b = q * 1.0472 + j * 0.55 + i, cb = Math.cos(b), sb = Math.sin(b), wd = 0.2 * r + 0.08, K = (d, yy, e) => F.p(c[0] + cb * d * r - sb * e * wd, y + yy * r, c[1] + sb * d * r + cb * e * wd); fan(A, [K(0, 0, 0), K(0.6, 0.02, -1), K(1, 0.16, 0), K(0.6, 0.02, 1)], cl, 0.85 + 0.3 * t); } }
    };
    pine(37.4, 24.3, 21, 2.5, 0); pine(33, 25.4, 17, 2.1, 1); pine(39.9, 21.4, 14.5, 2, 2);
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });

  // ---- 碰撞：裙樓＋台座＋花台的外緣
  const C0 = [[7.5, 28.35], [-2.15, 28.4], [-2.3, -2.2], [42.9, -1.7], [42.9, 11.1], [42.4, 12.3], [42.4, 14.8], [41, 17], [41.2, 24.2], [38.8, 26.1]];
  C0.forEach((p, i) => { const a = L(...p), b = L(...C0[(i + 1) % C0.length]); site.seg(a[0], a[1], b[0], b[1]); });
}
