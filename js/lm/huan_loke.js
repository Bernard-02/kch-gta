// 歡樂茶室 Huan Loke Cafe（浮羅岸這一排最西邊的兩間，建築 #3040；使用者 2026-12-29 附的 2026-02 街景右邊那一面紅山牆）：
// 兩層樓、紅色斜屋頂，正面兩個半圓拱窗（黃色木百葉＋格子窗）、白底招牌（歡樂茶室紅字、HUAN LOKE CAFE 藍字；飲料商標不畫）、紅色鋅板雨遮、鐵柵門、窄騎樓；
// 朝 Tun Jugah 車道的山牆：褪色的紅、裂縫、掉漆、黃框小窗和紅色小雨遮、後段矮一截的紅牆。
// 真的牆上有一幅大壁畫，是別人的作品，不照畫：換成自己設計的——一杯冒著煙的咖啡和幾塊顏色。
// 座標：H = 站在浮羅岸看，原點是正面左邊牆角，x 往右、z 往外；屋子往後面偏左（牆不是跟街垂直的，衛星圖和街景都是這樣）。
import { C, Frame, shade, WHITE, PARTS, partUV, wall, panel, fan, box, rod, disc, hood, cyl } from '../lmkit.js';
import { TJ, face, rnd, wallSeg } from './tj_lane.js';

export default function build(site, kit) {
  const o = TJ.p(-44, 0, -59.6), H = new Frame(o[0], o[2], -TJ.tx, -TJ.tz, -TJ.nx, -TJ.nz);
  const P = site.K('plaster'), Q = site.K('prop'), n = site.N('prop'), TL = site.K('tile'), A = site.K('awn'), S = site.K('lsign'), LW = site.K('lwall');
  const red = shade(C('#8f4a43'), 1.32), redD = shade(red, 0.72), redP = C('#9c3a32'), yel = C('#d9a640'), yelD = C('#b98a30'), white = C('#d6d1c7'), dark = C('#1f1c1a'), zinc = C('#a33b34'), zinc2 = C('#b06a5e');
  const xl = (z) => 0.2513 * z, xr = (z) => 11 + 0.25 * z, xm = (z) => (xl(z) + xr(z)) / 2, ZB = -19.9, ZC = -22.4, RZ = -7.0, RY = 9.85, EY = 6.75, NY = 5.85;
  const edge = (a, b) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / w, uz = (b[1] - a[1]) / w, p = H.p(a[0], 0, a[1]); return { w, G: new Frame(p[0], p[2], H.tx * ux + H.nx * uz, H.tz * ux + H.nz * uz, -H.tx * uz + H.nx * ux, -H.tz * uz + H.nz * ux) }; };
  const roofY = (z, zb, yb) => (z > RZ ? RY + (EY - RY) * (z - RZ) / -RZ : RY + (yb - RY) * (z - RZ) / (zb - RZ));
  const poly = (B, G, pts, z, col, k = 1, uv = false) => { let ar = 0; pts.forEach((p, i) => { const e = pts[(i + 1) % pts.length]; ar += p[0] * e[1] - e[0] * p[1]; }); const q = ar < 0 ? pts.slice().reverse() : pts; fan(B, q.map(([x, y]) => G.p(x, y, z)), col, k, uv ? q.map(([x, y]) => [x / 3, y / 3]) : null); };

  // 一塊碎片：從中心切成三角形，邊緣不規則、有大有小的缺口（掉漆、黴斑都用它；一尖一凹排得太整齊會像星星）
  const chip = (B, G2, x, y, r, seed, z, col, k, sx = 1.2) => { const m = 11, q = [], ph = rnd(seed, 5) * 6.3, el = 0.6 + 0.5 * rnd(seed, 6); for (let i = 0; i < m; i++) { const t = i * 2 * Math.PI / m + rnd(i, seed + 9) * 0.35, e = r * (0.72 + 0.2 * Math.sin(t * 2 + ph) + 0.16 * Math.sin(t * 3 + ph * 2) + 0.3 * (rnd(i, seed) - 0.5)) * (Math.abs(Math.cos(t - ph)) * (1 - el) + el); q.push([x + Math.cos(t) * e * sx, Math.max(0.02, y + Math.sin(t) * e)]); } for (let i = 0; i < m; i++) { const a = q[i], b = q[(i + 1) % m]; fan(B, [G2.p(x, y, z), G2.p(a[0], a[1], z), G2.p(b[0], b[1], z)], col, k); } };
  // ================================================================ 朝車道的山牆：s = 沿著牆從後面（北）往前面（南）
  const W = edge([xl(ZB), ZB], [0, 0]), G = W.G, L = W.w, sz = (z) => (z - ZB) / -ZB * L, ridge = sz(RZ);
  const WINS = [ // s 範圍、窗台、窗頂、框的顏色、雨遮離窗多高、百葉往外開
    [18.0, 19.6, 3.35, 5.0, yel, 0.18, 0], [13.0, 13.85, 3.5, 4.9, C('#e6e3da'), 0.2, 0], [7.0, 7.95, 3.35, 5.0, yel, 0.2, 0],
    [13.7, 15.1, 0.55, 1.6, yel, 0.25, 1], [9.5, 10.5, 0.6, 1.75, yel, 0.25, 1], [4.0, 4.8, 3.6, 4.7, C('#8c5a40'), 0.2, 0],
  ];
  const low = WINS.filter((q) => q[2] < 2), up = WINS.filter((q) => q[2] > 2), hole = (q) => ({ x0: q[0], x1: q[1], y0: q[2], y1: q[3] });
  wall(P, G, 0, L, -0.4, 2.5, low.map(hole), red, { depth: 0.14 }); wall(P, G, 0, L, 2.5, 5.35, up.map(hole), red, { depth: 0.14 });
  poly(P, G, [[0, 5.35], [L, 5.35], [L, EY], [ridge, RY], [0, NY]], 0, red, 1, true);
  G.box(P, 0, L, 5.3, 5.46, 0, 0.14, redD, 'ftd'); G.box(P, 0, L, -0.4, 0.35, 0, 0.03, shade(red, 0.55), 'ft');   // 牆上一道水平的磚線（以前隔壁屋頂留下來的）、發黑的牆腳
  { // ---- 自己設計的壁畫：色塊、太陽、咖啡杯、三道蒸氣
    const M = site.K('prop'), cr = C('#c4b49c'), oc = C('#b08552'), te = C('#6b7f7a'), rs = C('#a8665a'), dk = C('#53302b'), z1 = 0.014, z2 = 0.028, z3 = 0.042, z4 = 0.056;
    const roof = (s) => (s < ridge ? NY + (RY - NY) * s / ridge : RY + (EY - RY) * (s - ridge) / (L - ridge)) - 0.12;
    const clip = (pts) => pts.map(([x, y]) => [x, Math.min(y, roof(x))]);
    for (const [a, b, sk, col, k] of [[5.9, 7.0, 1.6, rs, 0.95], [8.6, 9.5, 1.6, oc, 0.85], [16.6, 17.6, -1.2, rs, 1.0], [19.75, 20.6, -0.5, te, 0.9]]) { poly(M, G, [[a, 0.38], [b, 0.38], [b + sk * 0.55, 5.28], [a + sk * 0.55, 5.28]], z1, col, k); poly(M, G, clip([[a + sk * 0.57, 5.48], [b + sk * 0.57, 5.48], [b + sk, 9], [a + sk, 9]]), z1, col, k * 0.95); }
    const arc = (cx, cy, r, t0, t1, m) => Array.from({ length: m + 1 }, (_, i) => { const t = (t0 + (t1 - t0) * i / m) * Math.PI / 180; return [cx + Math.cos(t) * r, cy + Math.sin(t) * r]; });
    poly(M, G, arc(14.9, 7.0, 1.25, 0, 330, 11), z2, oc, 1.05); poly(M, G, arc(14.9, 7.0, 0.85, 0, 330, 11), z3, cr, 0.95);
    for (const [r, c, z] of [[2.1, te, z2], [1.5, cr, z3], [0.9, rs, z4]]) poly(M, G, [[L - 0.1, 0.4], ...arc(L - 0.1, 0.4, r, 90, 180, 8)], z, c, 0.92);
    // 杯子：盤子、杯身（下面窄）、把手、杯口的咖啡、一圈菱形
    const cx = 11.75, by = 2.05; const ell = (x, y, a, b, m = 18) => Array.from({ length: m }, (_, i) => [x + Math.cos(i * 2 * Math.PI / m) * a, y + Math.sin(i * 2 * Math.PI / m) * b]);
    poly(M, G, ell(cx, by + 0.05, 1.85, 0.26), z2, dk, 1); poly(M, G, ell(cx, by + 0.12, 1.75, 0.22), z3, cr, 1.05);
    for (let i = 0; i < 8; i++) { const f = (t, r) => [cx + 1.12 + Math.cos(t) * r * 0.95, by + 1.25 + Math.sin(t) * r], a0 = -1.7 + i * 0.42, a1 = a0 + 0.42; poly(M, G, [f(a0, 0.34), f(a0, 0.58), f(a1, 0.58), f(a1, 0.34)], z3 - 0.004, cr, 0.9); }
    poly(M, G, [[cx - 0.72, by + 0.2], [cx + 0.72, by + 0.2], [cx + 1.08, by + 0.75], [cx + 1.22, by + 2.05], [cx - 1.22, by + 2.05], [cx - 1.08, by + 0.75]], z4, cr, 1.12);
    poly(M, G, ell(cx, by + 2.05, 1.22, 0.26), 0.07, shade(cr, 1.1), 1.1); poly(M, G, ell(cx, by + 2.04, 1.06, 0.19), 0.084, C('#4a241a'), 1);
    for (let i = 0; i < 5; i++) { const x = cx - 0.84 + i * 0.42; poly(M, G, [[x, by + 0.95], [x + 0.16, by + 1.25], [x, by + 1.55], [x - 0.16, by + 1.25]], 0.07, i % 2 ? te : zinc, 1.05); }
    [[-0.55, 0.25], [0.05, 0.32], [0.6, 0.24]].forEach(([dx, w0], j) => { const f = (t) => { const y = by + 2.45 + t * (3.5 + 0.35 * j), x = cx + dx + Math.sin(t * 6.2 + j * 1.3) * 0.32 * (0.4 + t); return [x, y, w0 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) + 0.02]; }; for (let i = 0; i < 14; i++) { const p = f(i / 14), q = f((i + 1) / 14); if (p[1] < 5.5 && q[1] > 5.28) continue; if (q[1] > roof(q[0])) break; poly(M, G, [[p[0] - p[2], p[1]], [p[0] + p[2], p[1]], [q[0] + q[2], q[1]], [q[0] - q[2], q[1]]], z3, cr, 0.82 + 0.02 * i); } });
  }
  { // ---- 掉漆、黴斑、裂縫
    const blob = (B, x, y, r, seed, z, col, k, sx = 1) => { chip(B, G, x, y, r, seed, z, col, k, sx); };
    for (let c = 0; c < 26; c++) { const s0 = 9.2 * Math.pow(rnd(c, 1), 0.85), y0 = 0.5 + 2.1 * Math.pow(rnd(c, 2), 1.4), m = 16 + Math.floor(14 * rnd(c, 5)); for (let i = 0; i < m; i++) { const a = i * 2.4, d = 0.085 * Math.sqrt(i) * (1 + rnd(i, c)), s = s0 + Math.cos(a) * d * 1.5, y = y0 + Math.sin(a) * d; if (s < 0.1 || s > L - 0.2 || y < 0.36 || WINS.some((q) => s > q[0] - 0.3 && s < q[1] + 0.3 && y > q[2] - 0.3 && y < q[3] + 0.3)) continue; blob(n, s, y, 0.03 + 0.14 * Math.pow(rnd(i, c + 3), 3), i + c * 31, 0.012, white, 0.72 + 0.3 * rnd(i, c + 4), 1.25); } }
    for (let i = 0; i < 16; i++) blob(n, 0.6 + 19.6 * rnd(i, 21), 5.7 + 2.2 * rnd(i, 22) * (1 - Math.abs(rnd(i, 21) - 0.66)), 0.07 + 0.12 * rnd(i, 23), i + 120, 0.095, i % 3 ? C('#3b2a26') : white, 0.9);
    for (const [s0, y0, m] of [[3.1, 5.25, 9], [5.2, 2.9, 7], [16.2, 4.9, 8]]) { let a = [s0, y0]; for (let i = 0; i < m; i++) { const b = [a[0] + (rnd(i, s0 * 10) - 0.4) * 0.35, a[1] - 0.12 - 0.22 * rnd(i, s0 * 7)]; rod(n, G.p(a[0], a[1], 0.012), G.p(b[0], b[1], 0.012), 0.009, 0.007, C('#4a1f1b'), { seg: 3 }); a = b; } }
    const lf = site.N('leaf'), su = partUV(PARTS.SHRUB); for (const [s, y, r] of [[16.6, 5.46, 0.3], [14.2, 5.46, 0.22], [18.2, 5.46, 0.34], [9.0, 5.46, 0.2], [15.5, 2.2, 0.32], [12.9, 0.1, 0.3], [17.3, 0.05, 0.26], [6.5, 0.05, 0.3], [2.2, 0.05, 0.24]]) for (const d of [-0.12, 0.12]) lf.quad(G.p(s - r, y - 0.04, 0.08 + d * 0.3), G.p(s + r, y - 0.04, 0.12 - d * 0.3), G.p(s + r, y + r * 1.3, 0.22 - d), G.p(s - r, y + r * 1.3, 0.2 + d), su, WHITE, [0.7, 0.7, 1, 1], [G.nx, 0.4, G.nz]); // 牆縫裡長出來的草
  }
  // ---- 窗：黃木框、玻璃百葉、紅色鋅板小雨遮；底下兩個是往外開的黃木窗扇
  const sheet = (F, x0, x1, y0, z0, y1, z1, col, st = 0.17) => { const m = Math.max(2, Math.round((x1 - x0) / st)); for (let i = 0; i < m; i++) { const a = x0 + (x1 - x0) * i / m, b = x0 + (x1 - x0) * (i + 1) / m, c = (a + b) / 2; fan(A, [F.p(a, y1, z1), F.p(c, y1 + 0.03, z1), F.p(c, y0 + 0.03, z0), F.p(a, y0, z0)], col, 1.08); fan(A, [F.p(c, y1 + 0.03, z1), F.p(b, y1, z1), F.p(b, y0, z0), F.p(c, y0 + 0.03, z0)], col, 0.82); } };
  for (const [a, b, y0, y1, col, dh, open] of WINS) {
    panel(Q, G, a, b, y0, y1, -0.13, null, C('#33393a')); for (const y of (() => { const r = []; for (let v = y0 + 0.12; v < y1 - 0.06; v += 0.125) r.push(v); return r; })()) G.box(n, a + 0.06, b - 0.06, y, y + 0.016, -0.12, -0.05, C('#8e9a9a'), 'ftd', 0);
    for (const x of b - a > 1 ? [a, (a + b) / 2, b] : [a, b]) G.box(Q, x - 0.05, x + 0.05, y0 - 0.05, y1 + 0.05, -0.13, 0.115, col, 'flr', 0); for (const y of [y0, y1]) G.box(Q, a - 0.05, b + 0.05, y - 0.05, y + 0.05, -0.13, 0.12, col, 'ftd', 0);
    sheet(G, a - 0.22, b + 0.22, y1 + dh + 0.2, 0.02, y1 + dh - 0.12, 0.62, zinc); for (const x of [a - 0.15, b + 0.15]) rod(n, G.p(x, y1 - 0.1, 0.02), G.p(x, y1 + dh - 0.1, 0.55), 0.014, 0.014, C('#6d3a34'), { seg: 3 });
    if (open) for (const [x, d] of [[a - 0.05, -1], [b + 0.05, 1]]) { const t = 1.25, w = (b - a) / 2, F = new Frame(G.p(x, 0, 0.12)[0], G.p(x, 0, 0.12)[2], (G.tx * d * Math.cos(t) + G.nx * Math.sin(t)), (G.tz * d * Math.cos(t) + G.nz * Math.sin(t)), -(G.tz * d * Math.cos(t) + G.nz * Math.sin(t)), G.tx * d * Math.cos(t) + G.nx * Math.sin(t)); F.box(Q, 0, w, y0, y1, -0.02, 0.02, yel, 'fblrtd', 0); for (const z of [0.021, -0.034]) for (const q of [0, 1]) F.box(n, 0.06, w - 0.06, y0 + 0.08 + q * (y1 - y0) / 2, y0 - 0.06 + (q + 1) * (y1 - y0) / 2, z, z + 0.013, yelD, 'fb', 0); }
  }
  // 冷氣、電箱、碟形天線、水管
  G.box(Q, 11.0, 11.75, 0.35 + 1.0, 1.85, 0.05, 0.33, C('#cfccc2'), 'flrtd', 0); disc(n, G, 11.3, 1.6, 0.2, 0.345, C('#3a3b3a'), { seg: 12 }); disc(n, G, 11.3, 1.6, 0.05, 0.36, C('#9a9a92'), { seg: 6 });
  G.box(Q, 19.5, 20.0, 1.15, 1.95, 0, 0.24, C('#8d918e'), 'flrtd', 0); G.box(n, 19.56, 19.94, 1.22, 1.88, 0.24, 0.255, C('#a5a9a5'), 'f', 0); G.box(n, 19.63, 19.87, 1.5, 1.78, 0.255, 0.27, C('#2f3331'), 'f', 0); rod(n, G.p(19.75, 1.95, 0.05), G.p(19.75, 5.3, 0.05), 0.025, 0.025, C('#7e7b74'), { seg: 4 });
  { const c = G.p(1.5, 4.55, 0.55), u = [G.tx, 0, G.tz], q = []; rod(n, G.p(1.5, 3.7, 0.02), G.p(1.5, 4.4, 0.45), 0.03, 0.03, C('#5c5f60'), { seg: 5 }); for (let i = 0; i < 14; i++) { const t = i * Math.PI / 7, a = Math.cos(t) * 0.33, b = Math.sin(t) * 0.33; q.push([c[0] + u[0] * a - G.nx * b * 0.75, c[1] + b * 0.66, c[2] + u[2] * a - G.nz * b * 0.75]); } fan(A, q, C('#a9adae')); }
  rod(Q, G.p(0.18, 0, 0.07), G.p(0.18, NY - 0.1, 0.07), 0.05, 0.05, shade(redP, 0.9), { seg: 6 });

  // ================================================================ 正面（朝浮羅岸）
  const PL = [[0, 0.85], [5.2, 5.8], [10.35, 11]], arcs = [[0.95, 4.85], [6.15, 10.05]], FD = 1.75;
  wall(P, H, 0, 11, 2.6, EY + 0.1, arcs.map(([a, b]) => ({ x0: a, x1: b, y0: 4.1, y1: 6.15, arch: true })), red, { depth: 0.2, seg: 14 });
  for (const [a, b] of PL) { H.box(P, a, b, -0.4, 2.6, -0.5, 0, red, 'fblr'); H.box(P, a - 0.02, b + 0.02, -0.4, 0.55, -0.52, 0.03, shade(red, 0.6), 'fblrt'); const c = H.p((a + b) / 2, 0, -0.25); kit.world.addCircle(c[0], c[2], (b - a) / 2 + 0.05); }
  H.box(P, 0, 11, 2.55, 2.6, -FD, -0.0, shade(red, 0.6), 'd');
  for (let i = 0; i < 70; i++) { const c = i % 7, a = i * 2.4, x = 0.2 + 0.5 * rnd(c, 71) + Math.cos(a) * 0.05 * Math.sqrt(i / 7), y = 0.7 + 5.2 * rnd(c, 72) + Math.sin(a) * 0.14 * Math.sqrt(i / 7), rr = 0.04 + 0.09 * rnd(i, 73); if (x < 0.13 || x > 0.72) continue; chip(n, H, x, y, Math.min(rr, x - 0.02, 0.84 - x), i + 80, 0.034, white, 0.85 + 0.2 * rnd(i, 74), 0.7); }
  for (const [a, b] of arcs) {
    const cx = (a + b) / 2, r = (b - a) / 2, sy = 6.15 - r, z = -0.19, hw = (y) => (y <= sy ? r : Math.sqrt(Math.max(0, r * r - (y - sy) ** 2)));
    hood(P, H, cx, sy, r, 0.22, 0.07, redD, { seg: 14 }); H.box(P, a - 0.22, a, 4.1, sy, 0, 0.07, redD, 'flrd'); H.box(P, b, b + 0.22, 4.1, sy, 0, 0.07, redD, 'flrd');
    const back = [[a, 4.1], [b, 4.1]]; for (let i = 0; i <= 14; i++) back.push([cx + Math.cos(Math.PI * i / 14) * r, sy + Math.sin(Math.PI * i / 14) * r]); poly(Q, H, back, z, dark);
    hood(Q, H, cx, sy, r - 0.12, 0.119, -0.06, yel, { seg: 14 }); H.box(Q, a, b, 4.1, 4.22, z, -0.05, yel, 'ft', 0);
    for (let y = 4.28; y < 6.0; y += 0.115) { const h = hw(y + 0.09) - 0.1; if (h < 0.8) break; for (const [p, q] of [[cx - h, cx - 0.72], [cx + 0.72, cx + h]]) fan(n, [H.p(p, y, -0.08), H.p(q, y, -0.08), H.p(q, y + 0.095, -0.14), H.p(p, y + 0.095, -0.14)], C('#cda348'), 0.95 + 0.15 * rnd(y * 10, a)); }
    for (const d of [-1, 1]) { const p = d < 0 ? cx - 0.66 : cx + 0.02, q = p + 0.64, t = Math.min(5.92, sy + Math.sqrt(r * r - 0.68 * 0.68) - 0.1); panel(Q, H, p, q, 4.22, t, -0.1, null, C('#47535a')); for (const x of [p, q - 0.08]) H.box(Q, x, x + 0.08, 4.2, t, -0.1, -0.02, yel, 'flr', 0); H.box(n, (p + q) / 2 - 0.018, (p + q) / 2 + 0.018, 4.2, t - 0.45, -0.1, -0.05, yel, 'flr', 0); for (const y of [4.2, 4.55, 4.9, 5.25, t - 0.45, t - 0.08]) H.box(n, p, q, y, y + (y === 4.2 || y > t - 0.1 ? 0.08 : 0.035), -0.1, -0.04, yel, 'ftd', 0); rod(n, H.p(p + 0.08, t - 0.42, -0.06), H.p(q - 0.08, t - 0.08, -0.06), 0.016, 0.016, yel, { seg: 3 }); rod(n, H.p(q - 0.08, t - 0.42, -0.06), H.p(p + 0.08, t - 0.08, -0.06), 0.016, 0.016, yel, { seg: 3 }); }
  }
  // 招牌：中間是店名，兩邊原本是飲料廣告，留素面
  H.box(Q, 0.3, 10.8, 2.82, 3.95, 0.02, 0.2, C('#dfe1df'), 'flrtd', 0); H.box(n, 0.3, 10.8, 3.9, 3.95, 0.2, 0.22, C('#a9adab'), 'ftd', 0); H.box(n, 0.3, 10.8, 2.82, 2.86, 0.2, 0.22, C('#a9adab'), 'ftd', 0);
  { const uv = kit.art(430, 124, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#e4e6e4'); g.addColorStop(0.5, '#c9cbcb'); g.addColorStop(1, '#e4e6e4'); c.fillStyle = g; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillStyle = '#d2564e'; c.font = '700 60px "Noto Serif TC","Songti TC","PMingLiU","Noto Serif CJK TC","Noto Sans TC","PingFang TC",serif'; [...'歡樂茶室'].forEach((t, i) => c.fillText(t, w * (0.17 + 0.22 * i), h * 0.31)); c.fillStyle = '#2c4aa0'; c.font = '700 46px "Barlow Condensed","Arial Narrow",Arial,sans-serif'; const m = c.measureText('HUAN LOKE CAFE').width; c.save(); c.translate(w / 2, h * 0.79); c.scale(w * 0.9 / m, 1); c.fillText('HUAN LOKE CAFE', 0, 0); c.restore(); });
    panel(S, H, 1.75, 5.5, 2.87, 3.9, 0.215, uv, WHITE, 1.12); }
  sheet(H, -0.15, 11.05, 2.83, 0.03, 2.32, 1.3, zinc, 0.2); H.box(Q, -0.15, 11.05, 2.27, 2.33, 1.26, 1.3, shade(zinc, 0.7), 'fbd', 0); for (const x of [0.4, 5.5, 10.6]) rod(n, H.p(x, 2.05, 0.02), H.p(x, 2.34, 1.15), 0.02, 0.02, C('#5a2f2a'), { seg: 4 });
  // 騎樓：地板、後面的鐵柵門和鐵捲門
  { const fl = [[0.02, 0], [10.98, 0], [xr(-FD) - 0.02, -FD], [xl(-FD) + 0.02, -FD]]; face(site.K('floor'), fl.map((p) => H.p(p[0], 0.14, p[1])), [0, 1, 0], C('#b3b1aa'), 1, fl.map((p) => [p[0] / 2.4, p[1] / 2.4])); H.box(LW, 0, 11, -0.3, 0.14, -0.2, 0.0, shade(C('#8d8a82'), 1.3), 'f'); if (kit.world.addArcade) kit.world.addArcade(fl.map((p) => { const q = H.p(p[0], 0, p[1]); return [q[0], q[2]]; }), (kit.baseY || 0) + 0.14);
    const x0 = xl(-FD), x1 = xr(-FD), F = edge([x0, -FD], [x1, -FD]).G, w = x1 - x0; panel(Q, F, 0, w, 0.14, 2.6, -0.25, null, dark); panel(site.K('shutter'), F, 6.2, 10.4, 0.14, 2.45, 0.02, [0.02, 0.05, 0.48, 0.95]); F.box(P, 5.5, 6.2, 0, 2.6, -0.2, 0.08, red, 'flr'); F.box(P, 10.4, w, 0, 2.6, -0.2, 0.06, red, 'fl'); F.box(P, 0, 0.75, 0, 2.6, -0.2, 0.06, red, 'fr');
    const gt = partUV(PARTS.GATE), PA = site.K('partsA'); for (let i = 0; i < 4; i++) panel(PA, F, 0.75 + i * 1.1875, 0.75 + (i + 1) * 1.1875, 0.14, 2.6, 0.02, gt, C('#8f8f8c')); F.box(Q, 0.75, 5.5, 2.45, 2.6, -0.02, 0.06, C('#4a4a48'), 'fd', 0);
    for (const [x, f] of [[(z) => xl(z) + 0.02, 1], [(z) => xr(z) - 0.02, -1]]) face(P, [H.p(x(0), 0, 0), H.p(x(-FD), 0, -FD), H.p(x(-FD), 2.6, -FD), H.p(x(0), 2.6, 0)], [H.tx * f, 0, H.tz * f], red, 0.7, [[0, 0], [0.6, 0], [0.6, 0.9], [0, 0.9]]);
    const p = (x, z) => H.p(x, 0, z), s = (a, b) => kit.world.addSeg(a[0], a[2], b[0], b[2], true); s(p(x0, -FD), p(x1, -FD)); }
  // 紅磚盆、門口的磚
  { const c = [-0.75, 0.55]; cyl(n, H, ...c, 0.26, 0.36, 0, 0.42, C('#a8503c'), { seg: 12, m: 0 }); cyl(n, H, ...c, 0.38, 0.38, 0.38, 0.46, C('#b55a44'), { seg: 12, m: 0 }); cyl(n, H, ...c, 0.3, 0.3, 0.3, 0.36, C('#3b3027'), { seg: 10, m: 0, top: true }); const q = H.p(c[0], 0, c[1]); kit.world.addCircle(q[0], q[2], 0.36); }

  // ================================================================ 屋頂：兩間各一片（紅鋅板、褪成粉紅的），後面、後段矮一截的紅牆
  const slope = (a, b, zf, yf, zk, yk, col, k) => { // a、b：左右兩條邊線 x(z)
    const m = 8; for (let i = 0; i < m; i++) { const q = (u, z, y) => H.p(a(z) + (b(z) - a(z)) * u, y, z), u0 = i / m, u1 = (i + 1) / m, d = Math.hypot(zf - zk, yf - yk); face(TL, [q(u0, zf, yf), q(u1, zf, yf), q(u1, zk, yk), q(u0, zk, yk)], [0, 1, 0], col, k * (0.94 + 0.1 * (i % 2)), [[u0 * 2, 0], [u1 * 2, 0], [u1 * 2, d / 2.4], [u0 * 2, d / 2.4]]); }
  };
  const xlo = (z) => xl(z) - 0.22, xro = (z) => xr(z) - 0.02, sl = (EY - RY) / -RZ, r1 = shade(C('#8d4038'), 1.25), r2 = shade(C('#b5776c'), 1.2);
  for (const [a, b, zb, col] of [[xlo, xm, ZB, r1], [xm, xro, ZC, r2]]) {
    slope(a, b, 0.75, EY + 0.13 + sl * 0.75, RZ, RY + 0.13, col, 1); slope(a, b, zb - 0.45, NY + 0.13 - 0.45 * (RY - NY) / (RZ - ZB), RZ, RY + 0.13, col, 0.86);
    const q = (x, y, z) => H.p(x(z), y, z), ye = EY + 0.13 + sl * 0.75; face(A, [q(a, ye - 0.16, 0.75), q(b, ye - 0.16, 0.75), q(b, ye, 0.75), q(a, ye, 0.75)], [H.nx, 0, H.nz], shade(redP, 0.7)); face(A, [q(a, ye - 0.1, 0.72), q(b, ye - 0.1, 0.72), q(b, EY - 0.02, 0), q(a, EY - 0.02, 0)], [0, -1, 0], shade(redP, 0.55));
    { const zz = zb - 0.45, y2 = NY + 0.13 - 0.45 * (RY - NY) / (RZ - ZB); face(A, [q(a, y2 - 0.16, zz), q(b, y2 - 0.16, zz), q(b, y2, zz), q(a, y2, zz)], [-H.nx, 0, -H.nz], shade(redP, 0.7)); }
  }
  for (const [z0, y0, z1, y1] of [[0.75, EY + 0.13 + sl * 0.75, RZ, RY + 0.13], [RZ, RY + 0.13, ZB - 0.45, NY + 0.13 - 0.45 * (RY - NY) / (RZ - ZB)]]) face(A, [H.p(xlo(z0), y0 - 0.2, z0), H.p(xlo(z0), y0 + 0.01, z0), H.p(xlo(z1), y1 + 0.01, z1), H.p(xlo(z1), y1 - 0.2, z1)], [-H.tx, 0, -H.tz], shade(redP, 0.75)); // 山牆邊的封簷板
  rod(Q, H.p(xlo(RZ), RY + 0.17, RZ), H.p(xro(RZ), RY + 0.17, RZ), 0.09, 0.09, shade(redP, 0.8), { seg: 5 });
  // 東邊的山牆（高出隔壁屋頂的那一截看得到）、後牆
  { const e = edge([11, 0], [xr(ZC), ZC]), f = (z) => -z / -ZC * e.w; poly(P, e.G, [[0, 0], [e.w, 0], [e.w, NY], [f(RZ), RY], [0, EY]], 0, red, 0.9, true); }
  { const e = edge([xm(ZB), ZB], [xl(ZB), ZB]); wall(P, e.G, 0, e.w, -0.3, NY + 0.05, [], red, { k: 0.85 }); const g = edge([xr(ZC), ZC], [xm(ZC), ZC]); wall(P, g.G, 0, g.w, -0.3, NY + 0.05, [{ x0: 1.0, x1: 2.0, y0: 3.4, y1: 4.6 }, { x0: 3.0, x1: 4.0, y0: 3.4, y1: 4.6 }], red, { depth: 0.15, k: 0.85 }); for (const x of [1, 3]) { panel(site.K('parts'), g.G, x, x + 1, 3.4, 4.6, -0.14, partUV(PARTS.LOUVRE), C('#7a5a48')); } g.G.box(Q, 1.6, 2.55, 0, 2.1, 0, 0.04, C('#5a6468'), 'flrt', 0); const k = edge([xm(ZC), ZC], [xm(ZB), ZB]); wall(P, k.G, 0, k.w, -0.3, NY, [], red, { k: 0.8 }); }
  {
    const p = [[-5, ZB], [-6.05, -23.3], [-1.4, -23.3], [-1.1, ZC]], a = edge(p[1], p[0]), b = edge(p[2], p[1]), Y1 = 4.5, Y0 = 3.45, y = (z) => Y1 + (Y0 - Y1) * (z - ZB) / (-23.3 - ZB), ew = shade(red, 0.96);
    poly(P, a.G, [[0, -0.3], [a.w, -0.3], [a.w, Y1], [0, Y0]], 0, ew, 1, true); poly(P, b.G, [[0, -0.3], [b.w, -0.3], [b.w, Y0], [0, Y0]], 0, ew, 0.95, true); { const c = edge([-1.1, ZC], p[2]); poly(P, c.G, [[0, -0.3], [c.w, -0.3], [c.w, Y0], [0, Y0 + 0.2]], 0, ew, 0.8, true); }
    for (const [G2, w] of [[a.G, a.w], [b.G, b.w]]) { G2.box(P, 0, w, Y0 - 0.42, Y0 - 0.32, 0, 0.06, redD, 'ftd'); for (let i = 0; i < 330; i++) { const c = Math.floor(i / 22), a = i * 2.4, d = 0.1 * Math.sqrt(i % 22) * (1 + rnd(i, 3)), x = 0.15 + (w - 0.3) * rnd(c, w * 9) + Math.cos(a) * d * 1.5, yy = 0.45 + 2.1 * rnd(c, w * 5) + Math.sin(a) * d, r = 0.03 + 0.15 * Math.pow(rnd(i, 7), 3); if (x < 0.2 || x > w - 0.2 || yy < 0.1 || yy > 2.8) continue; chip(n, G2, x, yy, Math.min(r, x - 0.02, w - 0.02 - x), i + Math.round(w * 7), 0.012, white, 0.72 + 0.3 * rnd(i, 8), 1.0); } }
    panel(site.N('parts'), a.G, 0.9, 1.45, 1.75, 2.3, 0.02, partUV(PARTS.VENT), C('#7a4a42')); a.G.box(n, 2.2, 2.6, 2.75, 3.0, -0.01, 0.02, dark, 'f', 0); b.G.box(Q, 0.6, 1.5, 0, 2.05, 0, 0.04, C('#4f5a5e'), 'flrt', 0);
    const over = 0.35; face(TL, [H.p(-6.45, Y0 + 0.06, -23.3 - over), H.p(-1.3, Y0 + 0.06, -23.3 - over), H.p(0.0, Y1 + 0.12, ZB), H.p(-5.25, Y1 + 0.12, ZB)], [0, 1, 0], r1, 0.95, [[0, 0], [2, 0], [2, 1.5], [0, 1.5]]); face(A, [H.p(-6.45, Y0 - 0.06, -23.65), H.p(-1.3, Y0 - 0.06, -23.65), H.p(-1.3, Y0 + 0.055, -23.65), H.p(-6.45, Y0 + 0.055, -23.65)], [-H.nx, 0, -H.nz], shade(redP, 0.6)); face(A, [H.p(-6.45, Y0 - 0.06, -23.65), H.p(-5.25, Y1, ZB), H.p(-5.25, Y1 + 0.11, ZB), H.p(-6.45, Y0 + 0.05, -23.65)], [-H.tx, 0, -H.tz], shade(redP, 0.6)); void y;
  }
  // 碰撞：一圈牆
  { const q = [[0, 0], [-5, ZB], [-6.05, -23.3], [-1.4, -23.3], [-1.1, ZC], [xr(ZC), ZC], [11, 0]]; wallSeg(kit, H, q, true); }
}
