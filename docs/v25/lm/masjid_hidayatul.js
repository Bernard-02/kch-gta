// Masjid Hidayatul Rahman（北岸 Kampung Gersik 的清真寺，Jalan Gersik 轉角）：兩層方形、淺綠色的牆，二樓四面一排深色尖拱開口，綠色四坡金屬屋頂，
// 屋頂中央一座小方樓（外挑的薄簷）、上面一顆灰褐色條紋的扁圓頂；東面中間凸出一座平頂門樓，大尖拱＋一圈白色放射線像太陽，拱裡是直上二樓的樓梯。
// 門樓前面白色平頂雨棚、白鐵拉門、橘色矮牆和黑底招牌。
// 參考：/home/claude/refs/landmarks/kpg_mosque_sv3.jpg（驗收：正門）、sv1（驗收：西南邊遠看屋頂和圓頂）、sv2（東北邊）、sat。尺寸是用這三張的相機位置反算的。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 東面那道牆的中點，x 往右（從馬路看，右 = 北）、z 往外（東，朝馬路）。主屋 x ±9.15、z −22.2～0。
import { C, paint, shade, panel, fan, rod, lathe, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), A = site.K('awn'), S = site.K('lsign');
  const np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完把灰泥貼圖放大：素面的油漆牆
  const wallC = paint('#b9cba6', 1.3), wallD = paint('#94b78c', 1.2), trim = paint('#cddcbd', 1.3), white = paint('#f0f1ec', 1.5), roofC = C('#2a6355'), roofD = C('#24564a'), fascia = C('#205546'), taupe = C('#8b8984'), taupeD = C('#6d6c69'), dark = C('#22282a'), glass = C('#3b474a'), step = paint('#8a8580', 1.05), orange = paint('#c2632b', 1.15), steel = C('#dfe3e4');
  const F = new Frame(467, -122.95, 0.3827, -0.9239, 0.9239, 0.3827), LO = -1.2;

  // ---- 小工具
  const p3 = (x, y, z) => F.p(x, y, z);
  const E = (a, b) => { // 兩點 [x, z] 之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const poly = (B, G, pts, col, k = 1, z = 0) => fan(B, pts.map(([x, y]) => G.p(x, y, z)), col, k, pts.map(([x, y]) => [x / 3, y / 3]));
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const slope = (a, b, c, d, col, w = 0.7) => { const m = Math.max(2, Math.round(Math.hypot(...a.map((v, i) => v - b[i])) / w)); for (let i = 0; i < m; i++) fan(A, [lerp(a, b, i / m), lerp(a, b, (i + 1) / m), lerp(d, c, (i + 1) / m), lerp(d, c, i / m)].map((p) => p3(...p)), col, i % 2 ? 0.84 : 1.08); }; // 浪板：一條一條深淺相間
  // 開了尖拱洞的牆。holes：{ x 中心, w 半寬, y0, sy 起拱, y1 拱尖 }
  const SG = 4, og = (h) => Array.from({ length: SG + 1 }, (_, i) => { const s = i / SG; return [h.w * (1 - s ** 1.7), h.sy + (h.y1 - h.sy) * s]; });
  const ogive = (B, G, x0, x1, y0, y1, holes, col, dp = 0.35, k = 1) => {
    let x = x0; const rect = (a, b, c, d) => { if (b - a > 1e-3 && d - c > 1e-3) face(B, G, a, b, c, d, col, 0, k); };
    for (const h of holes) {
      const a = h.x - h.w, b = h.x + h.w, q = og(h); rect(x, a, y0, y1); rect(a, b, y0, h.y0); rect(a, b, h.y1, y1); x = b;
      for (let i = 0; i < SG; i++) { const [u, s] = q[i], [v, t] = q[i + 1]; poly(B, G, i ? [[a, s], [h.x - u, s], [h.x - v, t], [a, t]] : [[a, s], [h.x - v, t], [a, t]], col, k); poly(B, G, i ? [[h.x + u, s], [b, s], [b, t], [h.x + v, t]] : [[b, s], [b, t], [h.x + v, t]], col, k); fan(B, [G.p(h.x - u, s, 0), G.p(h.x - u, s, -dp), G.p(h.x - v, t, -dp), G.p(h.x - v, t, 0)], col, 0.55); fan(B, [G.p(h.x + u, s, -dp), G.p(h.x + u, s, 0), G.p(h.x + v, t, 0), G.p(h.x + v, t, -dp)], col, 0.55); }
      fan(B, [G.p(a, h.y0, 0), G.p(a, h.y0, -dp), G.p(a, h.sy, -dp), G.p(a, h.sy, 0)], col, 0.7); fan(B, [G.p(b, h.y0, -dp), G.p(b, h.y0, 0), G.p(b, h.sy, 0), G.p(b, h.sy, -dp)], col, 0.7); fan(B, [G.p(a, h.y0, 0), G.p(b, h.y0, 0), G.p(b, h.y0, -dp), G.p(a, h.y0, -dp)], h.sill || col, 1.05);
      if (h.back !== false) { panel(Q, G, a - 0.05, b + 0.05, h.y0, h.y1, -dp, null, dark); panel(na, G, a, b, h.y0 + 0.85, h.y0 + 0.92, -0.12, null, steel); for (let i = 0, m = Math.round(h.w * 2 / 0.22); i < m; i++) { const c = a + (b - a) * (i + 0.5) / m; panel(na, G, c - 0.018, c + 0.018, h.y0, h.y0 + 0.85, -0.12, null, steel); } }
    }
    rect(x, x1, y0, y1);
  };
  const seg = (a, b) => site.seg(a[0], a[1], b[0], b[1], undefined, undefined, F);

  // ================================================================ 主屋
  const HW = 9.15, ZB = -22.2, EV = 7.75, F2 = 4.5, GW = 3.93, GP = 4.1, OV = 1.1;
  const win = (x, w = 0.8, y1 = 7.0) => ({ x, w, y0: F2, sy: 5.35, y1 });
  const lower = (G, xs) => { for (const x of xs) { panel(Q, G, x - 0.75, x + 0.75, 1.5, 2.9, 0.03, null, dark); for (const s of [0, 1]) panel(n, G, x - 0.68 + s * 0.7, x - 0.02 + s * 0.7, 1.57, 2.83, 0.05, null, glass); } };
  const course = (G, a, b) => { G.box(P, a, b, F2 - 0.45, F2 - 0.2, 0, 0.1, trim, 'ftd', 3); G.box(P, a, b, 7.3, 7.5, 0, 0.12, trim, 'fd', 3); }; // 樓板線、簷下線腳
  // 南、北兩面（長邊）：左右各三個尖拱，中間一個寬的、兩旁深綠壁柱
  for (const e of [E([-HW, ZB], [-HW, 0]), E([HW, 0], [HW, ZB])]) {
    const G = e.G, c = e.w / 2, xs = [2.2, 5, 7.8].flatMap((d) => [c - 1.4 - d, c + 1.4 + d]).sort((a, b) => a - b), hs = [...xs.map((x) => win(x)), win(c, 1.0, 7.1)].sort((a, b) => a.x - b.x);
    ogive(P, G, 0, e.w, LO, EV, hs, wallC); course(G, 0, e.w); for (const x of [c - 1.6, c + 1.6]) G.box(P, x - 0.2, x + 0.2, LO, 7.3, 0, 0.18, wallD, 'flr', 3); lower(G, [...xs.filter((_, i) => i !== 2), c]);
  }
  { // 西面（背面）
    const e = E([HW, ZB], [-HW, ZB]), G = e.G, xs = Array.from({ length: 6 }, (_, i) => 1.75 + i * (e.w - 3.5) / 5); ogive(P, G, 0, e.w, LO, EV, xs.map((x) => win(x)), wallC, 0.35, 0.95); course(G, 0, e.w); lower(G, xs.slice(1, 5));
  }
  // 東面：門樓兩旁各兩個尖拱、中間一道細縫
  for (const [a, b, o] of [[-HW, -GW, [1.1, 3.45]], [GW, HW, [1.77, 4.12]]]) { const e = E([a, 0], [b, 0]), G = e.G; const hs = [win(o[0], 0.55, 7.05), win(o[1], 0.85, 6.7)]; if (a > 0) hs.reverse().forEach((h, i) => { h.x = o[i]; }); ogive(P, G, 0, e.w, LO, EV, hs, wallC); course(G, 0, e.w); const m = (o[0] + o[1]) / 2 + (a > 0 ? 0.15 : -0.15); panel(Q, G, m - 0.13, m + 0.13, F2 + 0.1, 6.85, 0.03, null, dark); lower(G, [e.w / 2]); }

  // ---- 屋頂：四坡，中間被小方樓蓋住
  const CX = 0, CZ = ZB / 2, DH = 2.8, YE = 7.95, YD = 10.75, X = HW + OV, Z0 = ZB - OV, Z1 = OV;
  {
    const c = [[-X, YE, Z1], [X, YE, Z1], [X, YE, Z0], [-X, YE, Z0]], d = [[CX - DH, YD, CZ + DH], [CX + DH, YD, CZ + DH], [CX + DH, YD, CZ - DH], [CX - DH, YD, CZ - DH]];
    c.forEach((p, i) => { const j = (i + 1) % 4; slope(p, c[j], d[j], d[i], i % 2 ? roofD : roofC); fan(A, [p3(p[0], YE - 0.34, p[2]), p3(c[j][0], YE - 0.34, c[j][2]), p3(...c[j]), p3(...p)], fascia, i === 0 || i === 3 ? 1 : 0.85); rod(A, p3(p[0], p[1] + 0.03, p[2]), p3(d[i][0], d[i][1] + 0.03, d[i][2]), 0.1, 0.1, shade(roofC, 1.25), { seg: 4 }); });
    const inn = [[-HW, 0], [HW, 0], [HW, ZB], [-HW, ZB]]; c.forEach((p, i) => { const j = (i + 1) % 4; fan(P, [p3(inn[i][0], EV - 0.14, inn[i][1]), p3(inn[j][0], EV - 0.14, inn[j][1]), p3(c[j][0], EV - 0.14, c[j][2]), p3(p[0], EV - 0.14, p[2])].reverse(), trim, 0.6); }); // 簷下
  }
  // ---- 小方樓、外挑的薄簷、條紋圓頂、星月
  {
    const ye = 12.35, a = [[-DH, CZ + DH], [DH, CZ + DH], [DH, CZ - DH], [-DH, CZ - DH]], o = 0.95;
    a.forEach((p, i) => {
      const q = a[(i + 1) % 4], e = E(p, q), G = e.G; panel(A, G, 0, e.w, YD - 0.9, ye - 0.3, 0, null, taupe, 0.95); panel(A, G, 0, e.w, YD + 0.05, YD + 0.3, 0.04, null, taupeD); for (let k = 0; k < 6; k++) { const x = e.w * (k + 0.5) / 6; panel(Q, G, x - 0.16, x + 0.16, YD + 0.55, YD + 1.05, 0.03, null, dark); panel(n, G, x + 0.36, x + 0.46, YD + 0.3, ye - 0.3, 0.04, null, taupeD); }
      const out = (v) => [v[0] + Math.sign(v[0]) * o, v[1] + Math.sign(v[1] - CZ) * o], [r, s] = [out(p), out(q)], h = E(r, s); panel(A, h.G, 0, h.w, ye - 0.02, ye + 0.16, 0, null, taupeD, 1.05); fan(A, [p3(r[0], ye - 0.02, r[1]), p3(p[0], ye - 0.32, p[1]), p3(q[0], ye - 0.32, q[1]), p3(s[0], ye - 0.02, s[1])], taupe, 0.7); // 斜的簷底
      const t = (v) => [v[0] * 0.85, CZ + (v[1] - CZ) * 0.85]; fan(A, [p3(r[0], ye + 0.16, r[1]), p3(s[0], ye + 0.16, s[1]), p3(t(q)[0], ye + 0.28, t(q)[1]), p3(t(p)[0], ye + 0.28, t(p)[1])], taupe, 1.0);
    });
    fan(A, a.map((v) => p3(v[0] * 0.85, ye + 0.28, CZ + (v[1] - CZ) * 0.85)), taupe, 1.0);
    const yb = ye + 0.24, R = 2.55, prof = [[1, 0], [1.05, 0.13], [1.03, 0.3], [0.9, 0.5], [0.68, 0.66], [0.4, 0.8], [0.16, 0.89], [0, 1]], H = 2.55, K = 26; // 圓頂：瓜棱一條深一條淺
    for (let i = 0; i < K; i++) for (let j = 0; j < prof.length - 1; j++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], g = (k, r, y) => { const t = -k / K * 6.2832; return p3(CX + Math.cos(t) * r * R, yb + y * H, CZ + Math.sin(t) * r * R); }; const q = r1 ? [g(i, r0, y0), g(i + 1, r0, y0), g(i + 1, r1, y1), g(i, r1, y1)] : [g(i, r0, y0), g(i + 1, r0, y0), g(i, 0, y1)]; fan(A, q, taupe, i % 2 ? 0.82 : 1.12); }
    const top = yb + H; rod(A, p3(CX, top - 0.05, CZ), p3(CX, top + 0.75, CZ), 0.05, 0.03, steel, { seg: 5 }); lathe(n, F, CX, CZ, [[0.001, top + 0.12], [0.12, top + 0.24], [0.001, top + 0.36]], steel, { seg: 6 });
    for (let i = 0; i < 8; i++) { const g = (k, r, y) => p3(CX + Math.cos(k) * r, top + 1.0 + y + Math.sin(k) * r, CZ), a0 = 2.2 + i / 8 * 5, a1 = 2.2 + (i + 1) / 8 * 5, w = (k) => 0.24 - 0.09 * Math.sin((k - 2.2) / 5 * Math.PI); fan(A, [g(a0, w(a0), 0), g(a1, w(a1), 0), g(a1, 0.25, 0), g(a0, 0.25, 0)], steel); } // 新月
  }

  // ================================================================ 門樓
  {
    const T = 9.2, a = E([-GW, GP], [GW, GP]), G = a.G, m = GW, FL = 1.5, H = { x: m, w: 2.2, y0: FL, sy: 4.0, y1: 6.7, back: false, sill: step };
    ogive(P, G, 0, a.w, LO, T, [H], wallC, 0.5);
    for (const [e, k, h0, h1] of [[E([-GW, 0], [-GW, GP]), 0.95, 0, 0.3], [E([GW, GP], [GW, 0]), 0.95, 0.3, 0]]) { ogive(P, e.G, 0, e.w, LO, T, [{ x: e.w / 2, w: 0.7, y0: F2, sy: 5.5, y1: 7.1 }], wallC, 0.35, k); e.G.box(P, 0, e.w, 8.35, 8.55, 0, 0.12, white, 'ftd', 3, 0.85); e.G.box(P, h0, e.w - h1, T, T + 0.12, -0.3, 0.08, white, 'fbtd', 3, 0.85); }
    face(P, E([GW, 0], [-GW, 0]).G, 0, a.w, YE - 0.3, T, wallC, 0, 0.85); // 屋頂上面露出來的背面
    fan(P, [[-GW, GP], [GW, GP], [GW, 0], [-GW, 0]].map(([x, z]) => p3(x, T - 0.05, z)), step); G.box(P, -0.12, a.w + 0.12, 8.35, 8.55, 0, 0.12, white, 'ftdlr', 3, 0.9); G.box(P, -0.08, a.w + 0.08, T, T + 0.12, -0.3, 0.08, white, 'fbtdlr', 3, 0.95);
    // 拱外面一圈淺綠邊，再往外的白色放射線
    const q = og(H), side = (s) => q.map(([w, y], i) => { const t = q[Math.min(SG, i + 1)], r = q[Math.max(0, i - 1)], dx = r[0] - t[0], dy = t[1] - r[1], l = Math.hypot(dx, dy); return [[m + s * w, y], [m + s * (w + 0.2 * dy / l), y + 0.2 * dx / l]]; });
    for (const s of [-1, 1]) { const b = side(s); b[SG][1] = [m, H.y1 + 0.26]; for (let i = 0; i < SG; i++) { const r = [b[i][0], b[i][1], b[i + 1][1], b[i + 1][0]]; poly(P, G, s > 0 ? r : r.reverse(), wallD, 1.05, 0.05); } G.box(P, s > 0 ? m + 2.2 : m - 2.4, s > 0 ? m + 2.4 : m - 2.2, FL, H.sy, 0, 0.05, wallD, 'flr', 3); }
    const oy = 4.6, half = GW - 0.05, YT = 8.33; // 放射線的中心
    for (const deg of [9, 23, 38, 53, 67, 81]) for (const s of [-1, 1]) {
      const c = Math.cos(deg * Math.PI / 180), d = Math.sin(deg * Math.PI / 180), end = Math.min(half / c, (YT - oy) / d); let st = 0; for (let r = 0.3; r < 4; r += 0.05) { const y = oy + r * d, sy = Math.max(0, (y - H.sy) / (H.y1 - H.sy)), w = sy >= 1 ? 0 : H.w * (1 - sy ** 1.7); if (r * c < w) st = r; } st += 0.42;
      const p = [m + s * c * st, oy + d * st], e = [m + s * c * end, oy + d * end], o = [-d * 0.04, s * c * 0.04], r = [[p[0] - o[0], p[1] - o[1]], [e[0] - o[0], e[1] - o[1]], [e[0] + o[0], e[1] + o[1]], [p[0] + o[0], p[1] + o[1]]]; poly(P, G, r, white, 1.1, 0.03);
    }
    for (const y of [2.3, 3.1, 3.9]) for (const [x0, x1] of [[0, m - 2.45], [m + 2.45, a.w]]) panel(np, G, x0, x1, y, y + 0.04, 0.02, [0, 0, 1, 0.1], white);
    // 拱裡面：兩側牆、天花、直上二樓的樓梯、二樓的欄杆
    for (const s of [-1, 1]) { const e = s < 0 ? E([-2.7, GP - 0.5], [-2.7, -0.6]) : E([2.7, -0.6], [2.7, GP - 0.5]); face(P, e.G, 0, e.w, FL, 7.4, wallD, 0, 0.62); }
    face(P, E([-2.7, -0.6], [2.7, -0.6]).G, 0, 5.4, F2 - 0.4, 7.4, wallD, 0, 0.42); fan(P, [p3(-2.7, FL, GP - 0.5), p3(2.7, FL, GP - 0.5), p3(2.7, FL, -0.6), p3(-2.7, FL, -0.6)], step, 0.8); panel(Q, E([-2.7, -0.6], [2.7, -0.6]).G, 0, 5.4, FL, F2 - 0.4, 0.02, null, dark);
    fan(P, [p3(-2.7, 7.4, -0.6), p3(2.7, 7.4, -0.6), p3(2.7, 7.4, GP - 0.5), p3(-2.7, 7.4, GP - 0.5)], wallD, 0.35);
    const N = 9, ry = (F2 - 0.4 - FL) / N; for (let i = 0; i < N; i++) F.box(P, -1.5, 1.5, FL, FL + ry * (i + 1), 3.1 - 0.38 * (i + 1), 3.1 - 0.38 * i, step, 'ftlr', 3, i % 2 ? 0.75 : 0.88); F.box(P, -2.7, 2.7, F2 - 0.7, F2 - 0.4, -0.6, 0, wallD, 'fd', 3, 0.7);
    for (const x of [-1.5, 1.5]) rod(n, p3(x, FL + 1, 3.1), p3(x, F2 + 0.55, -0.3), 0.04, 0.04, dark, { seg: 4 }); for (const x of [-2.1, 2.1]) for (let i = 0; i < 3; i++) F.box(n, x - 0.5 + i * 0.45, x - 0.44 + i * 0.45, F2 - 0.4, F2 + 0.5, 0, 0.05, dark, 'flr', 0);
    // 前面的寬台階
    F.box(P, -GW - 0.4, GW + 0.4, LO, FL, GP, GP + 0.6, step, 'flrt', 3); for (let i = 0; i < 7; i++) F.box(P, -GW - 0.4, GW + 0.4, LO, FL - (i + 1) * 0.187, GP + 0.6 + 0.28 * i, GP + 0.6 + 0.28 * (i + 1), step, 'flrt', 3, i % 2 ? 0.88 : 0.98);
    for (const x of [-GW - 0.1, GW + 0.1]) { rod(n, p3(x, FL + 0.9, GP + 0.5), p3(x, 1.0, GP + 2.5), 0.035, 0.035, steel, { seg: 4 }); for (const [z, y0] of [[GP + 0.5, FL], [GP + 2.5, 0]]) rod(n, p3(x, y0, z), p3(x, y0 + (y0 ? 0.9 : 1), z), 0.035, 0.035, steel, { seg: 4 }); }
  }

  // ================================================================ 前面：兩片白色平頂雨棚、招牌、拉門、橘色矮牆
  {
    const posts = []; const roof = (x0, x1, z0, z1, y) => { F.box(P, x0, x1, y, y + 0.32, z0, z1, white, 'fblr', 3, 0.92); fan(P, [p3(x0, y + 0.3, z1), p3(x1, y + 0.3, z1), p3(x1, y + 0.3, z0), p3(x0, y + 0.3, z0)], paint('#cfd2d0', 1.3)); fan(P, [p3(x0, y, z0), p3(x1, y, z0), p3(x1, y, z1), p3(x0, y, z1)], C('#7d8486'), 0.8); F.box(P, x0 - 0.04, x1 + 0.04, y + 0.3, y + 0.4, z1 - 0.1, z1 + 0.06, white, 'fbtd', 3); };
    roof(-3.0, 6.4, GP + 0.12, 8.2, 4.28); roof(-9.4, -3.05, 5.65, 7.4, 3.72);
    for (const [x, z, y] of [[-2.85, 8.05, 4.28], [1.9, 8.05, 4.28], [6.25, 8.05, 4.28], [6.25, 5, 4.28], [-9.25, 7.25, 3.72], [-3.2, 7.25, 3.72], [-9.25, 5.8, 3.72]]) { F.box(Q, x - 0.055, x + 0.055, LO, y, z - 0.055, z + 0.055, steel, 'fblr', 0); posts.push([x, z]); }
    fan(A, [p3(-5, 4.1, GP + 0.05), p3(-3.02, 4.85, GP + 0.05), p3(-3.02, 4.85, 6.6), p3(-5, 4.1, 6.6)].reverse(), roofC, 1.1); // 兩片之間一片綠色的斜雨披
    // 招牌（黑底，只寫清真寺的名字）
    const uv = kit.label('MASJID HIDAYATUL RAHMAN', { w: 4, h: 1.36, bg: '#17191b', fg: '#efe6c8', px: 100, border: '#b99a4a' }), e = E([-9.0, 7.12], [-5.0, 7.12]); e.G.box(Q, -0.06, e.w + 0.06, 2.2, 3.68, -0.1, 0, C('#8a9092'), 'fblrtd', 0); panel(S, e.G, 0, e.w, 2.26, 3.62, 0.03, uv);
    // 橘色矮牆＋白鐵拉門
    const g = E([-9.6, 7], [5.7, 7]), G = g.G; G.box(P, 0, 5.4, LO, 0.28, -0.22, 0, orange, 'fblrt', 3); G.box(P, 0, 0.75, 0.28, 2.0, -0.4, 0, orange, 'fblrt', 3); G.box(P, 3.6, 3.95, 0.28, 2.0, -0.24, 0, orange, 'fblrt', 3); G.box(P, 0.75, 3.6, 1.85, 2.0, -0.22, 0, orange, 'fbtd', 3);
    for (const [x0, x1, z, y0, y1] of [[0.75, 3.6, -0.12, 0.28, 1.85], [3.0, 9.2, 0.14, 0.12, 1.82]]) { for (const y of [y0, y1 - 0.08]) panel(A, G, x0, x1, y, y + 0.09, z, null, steel); for (let i = 0, k = Math.round((x1 - x0) / 0.2); i <= k; i++) { const x = x0 + (x1 - x0) * i / k; panel(A, G, x - 0.03, x + 0.03, y0, y1, z + 0.012, null, steel, i % 2 ? 0.92 : 1.05); } }
    seg([-9.6, 7], [-0.4, 7]); for (const [x, z] of posts) if (z > 7.5 || z < 6) site.post(x, z, 0.12, F);
  }

  // ---- 碰撞：主屋、門樓、台階
  { const q = [[-HW, 0], [-GW - 0.4, 0], [-GW - 0.4, GP + 2.56], [GW + 0.4, GP + 2.56], [GW + 0.4, 0], [HW, 0], [HW, ZB], [-HW, ZB]]; q.forEach((a, i) => seg(a, q[(i + 1) % q.length])); }
  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
