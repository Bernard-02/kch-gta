// 壽山亭停車場的大門（使用者 2026-12-28 23:26 附 2026-02 街景：「停車場長這樣啦，可以再幫我檢查一下」）：
//   拱形的浪板棚子（四根柱子、兩道彎管桁架、3.6M 限高牌）、中間水泥島上的收費亭（藍色浪板四坡頂）、橘色機台和舉起來的升降桿、白色塑膠護欄、三角錐，
//   左右兩邊的收費表、地上的 IN／OUT 和箭頭、左邊草坡上白底藍字的牌子（原本牌子上的圖案不畫）、兩根電線桿和電線、綠色鐵絲網。
// 位置：兩張街景（相機 (-30.8,-350.6) 方位 50、(-24.3,-358.4) 方位 20）交叉量出來。門的座標：u 往右（站在馬路上往停車場看）、w 往裡，原點在前排柱子中間。
import { C, Frame, rod, fan, shade, WHITE, cyl, panel, hipRoof, paint } from '../lmkit.js';

const O = [-23.5, -349.3], U = [0.766, -0.643], W = [0.643, 0.766];
const LETTER = { I: [[0.5, 0, 0.5, 1]], N: [[0, 0, 0, 1], [0, 1, 1, 0], [1, 0, 1, 1]], O: [[0, 0, 0, 1], [0, 1, 1, 1], [1, 1, 1, 0], [1, 0, 0, 0]], U: [[0, 1, 0, 0], [0, 0, 1, 0], [1, 0, 1, 1]], T: [[0.5, 0, 0.5, 1], [0, 1, 1, 1]] };

export function gate(kit, { V, K, N, lv, block, bush, path, R, sOf, w }) {
  const E = (u, z) => [O[0] + U[0] * u + W[0] * z, O[1] + U[1] * u + W[1] * z], y0 = lv(...E(0, 1.5)), base = kit.baseY || 0;
  const F = new Frame(O[0], -O[1], U[0], -U[1], -W[0], W[1]);                              // 局部座標：x = u、z = −w（往外朝馬路）
  const Q = K(...O, 'prop'), n = N(...O, 'prop'), P = K(...O, 'lwall'), S = K(...O, 'lsign'), A = K(...O, 'awn'), GLS = K(...O, 'glass');
  const bx = (B, u0, u1, a, b, w0, w1, c, f = 'fblrt', m = 0, k = 1) => F.box(B, u0, u1, a, b, -w1, -w0, c, f, m, k), g = (u, z) => lv(...E(u, z));
  const steel = C('#c9ccca'), teal = C('#2f8a78'), tealD = C('#256a5d'), orange = C('#d9803f'), white = paint('#e9e9e4', 1.2), dark = C('#2b2f33');

  // ================================================================ 拱形棚子
  const HU = 5.95, W0 = -1.05, W1 = 4.15, ye = 3.72, rise = 1.55, arch = (u) => y0 + ye + rise * (1 - (u / HU) ** 2);
  {
    const m = 22, top = C('#7f8d95'), under = C('#4b5054'), blue = C('#7fb0cf');
    for (let i = 0; i < m; i++) { const a = -HU + 2 * HU * i / m, b = a + 2 * HU / m, ya = arch(a), yb = arch(b), q = (u, y, z) => F.p(u, y, -z);
      fan(Q, [q(a, ya, W0), q(b, yb, W0), q(b, yb, W1), q(a, ya, W1)], top, i % 2 ? 1 : 0.88); fan(Q, [q(a, ya - 0.05, W1), q(b, yb - 0.05, W1), q(b, yb - 0.05, W0), q(a, ya - 0.05, W0)], under, i % 2 ? 0.92 : 0.74);
      for (const [z, s] of [[W0, 1], [W1, -1]]) { const e = [q(a, ya - 0.075, z - 0.012 * s), q(b, yb - 0.075, z - 0.012 * s), q(b, yb + 0.02, z - 0.012 * s), q(a, ya + 0.02, z - 0.012 * s)]; fan(Q, s > 0 ? e : e.reverse(), blue); } }
    for (const s of [-1, 1]) bx(Q, s * HU - 0.03, s * HU + 0.03, arch(HU) - 0.12, arch(HU) + 0.02, W0, W1, blue, 'lrd');
    for (let i = 1; i < 12; i++) { const u = -HU + 2 * HU * i / 12, y = arch(u) - 0.1; bx(i % 2 ? n : Q, u - 0.035, u + 0.035, y - 0.05, y + 0.03, W0 + 0.05, W1 - 0.05, C('#5d6367'), 'lrd'); }   // 檁條
    for (const z of [0, 3.1]) {                                                             // 兩道桁架：上弦跟著屋頂、下弦平一點、中間斜撐
      const lo = (u) => y0 + 3.5 + 0.92 * (1 - (u / 5.3) ** 2), hi = (u) => arch(u) - 0.17, m2 = 12, p = (u, f) => F.p(u, f(u), -z);
      for (let i = 0; i < m2; i++) { const a = -5.3 + 10.6 * i / m2, b = a + 10.6 / m2; rod(Q, p(a, lo), p(b, lo), 0.04, 0.04, steel, { seg: 5 }); rod(Q, p(a, hi), p(b, hi), 0.032, 0.032, steel, { seg: 4 }); rod(n, i % 2 ? p(a, hi) : p(a, lo), i % 2 ? p(b, lo) : p(b, hi), 0.018, 0.018, steel, { seg: 3 }); }
      for (const s of [-1, 1]) { const q = F.p(s * 5.3, 0, -z), gy = g(s * 5.3, z); rod(Q, [q[0], gy - 0.3, q[2]], [q[0], hi(5.3) + 0.05, q[2]], 0.075, 0.075, steel, { seg: 8 }); w.addCircle(q[0], q[2], 0.12); }
    }
    // 限高 3.6M：白底紅圈
    const uv = kit.art(96, 96, (c, a, b) => { c.fillStyle = '#c8ccce'; c.fillRect(0, 0, a, b); c.fillStyle = '#c62f33'; c.beginPath(); c.arc(a / 2, b / 2, a * 0.5, 0, 7); c.fill(); c.fillStyle = '#eef0ee'; c.beginPath(); c.arc(a / 2, b / 2, a * 0.375, 0, 7); c.fill(); c.fillStyle = '#23262a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${b * 0.36}px "Barlow Condensed","Arial Narrow",sans-serif`; c.fillText('3.6', a * 0.44, b * 0.52); c.font = `700 ${b * 0.17}px "Barlow Condensed","Arial Narrow",sans-serif`; c.fillText('M', a * 0.71, b * 0.57); });
    { const cu = -2.6, cy = y0 + 4.3, r = 0.4, seg = 18, z = W0 - 0.06, pt = [], tv = []; for (let i = 0; i < seg; i++) { const t = i / seg * Math.PI * 2; pt.push(F.p(cu + Math.cos(t) * r, cy + Math.sin(t) * r, -z)); tv.push([uv[0] + (uv[2] - uv[0]) * (0.5 + Math.cos(t) * 0.5), uv[1] + (uv[3] - uv[1]) * (0.5 + Math.sin(t) * 0.5)]); } fan(S, pt, WHITE, 1, tv); fan(Q, pt.map((_, i) => { const t = -i / seg * Math.PI * 2; return F.p(cu + Math.cos(t) * r, cy + Math.sin(t) * r, -z - 0.02); }), C('#7e8588')); rod(n, F.p(cu, cy, -z - 0.03), F.p(cu, arch(cu) - 0.05, -z - 0.03), 0.02, 0.02, steel, { seg: 4 }); }
    // 兩側掛的收費表：白板、紅色標題、幾行表格（小字畫成線條）
    const bv = kit.art(300, 168, (c, a, b) => { c.fillStyle = '#dfe1dc'; c.fillRect(0, 0, a, b); c.strokeStyle = '#9ca09c'; c.lineWidth = 3; c.strokeRect(2, 2, a - 4, b - 4); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#b0393a'; c.font = `700 ${b * 0.13}px "Noto Serif TC","Songti TC","PMingLiU",serif`; c.fillText('古晉壽山亭停車場收費表', a / 2, b * 0.13, a * 0.86); c.font = `700 ${b * 0.075}px "Barlow Condensed","Arial Narrow",sans-serif`; c.fillText('SIEW SAN TENG PUBLIC CAR PARK · PARKING TIME AND FEE', a / 2, b * 0.25, a * 0.9);
      c.fillStyle = '#4c5257'; for (let i = 0; i < 7; i++) { const y = b * (0.36 + i * 0.077); for (const [x, l] of [[0.07, 0.16 + (i * 7 % 5) * 0.022], [0.38, 0.1 + (i * 5 % 4) * 0.02], [0.66, 0.24 - (i * 3 % 4) * 0.03]]) c.fillRect(a * x, y, a * l, b * 0.022); } c.fillRect(a * 0.34, b * 0.33, 1.5, b * 0.56); c.fillRect(a * 0.62, b * 0.33, 1.5, b * 0.56); });
    for (const s of [-1, 1]) { const p = F.p(s * 5.17, 0, -1.55), t = [-W[0] * s, W[1] * s], G = new Frame(p[0], p[2], t[0], t[1], -t[1], t[0]); G.box(Q, -1.22, 1.22, y0 + 2.42, y0 + 3.74, -0.05, 0, C('#8f9492'), 'fblrtd', 0); panel(S, G, -1.2, 1.2, y0 + 2.44, y0 + 3.72, 0.012, bv); panel(Q, G, -1.2, 1.2, y0 + 2.44, y0 + 3.72, -0.062, null, C('#8f9492')); }
  }

  // ================================================================ 中間的水泥島、收費亭
  {
    const cc = paint('#b9b5aa', 1.1), yi = y0 + 0.16; bx(P, -0.98, 0.98, y0 - 0.4, yi, -2.1, 3.9, cc, 'fblrt', 3); w.addSeg(...[E(-0.98, -2.1), E(0.98, -2.1)].flatMap((p) => [p[0], -p[1]]), false, base + y0 - 1, base + yi);
    const a = -0.86, b = 0.86, w0 = 0.75, w1 = 2.95, H = 2.3, body = C('#a9b6bd'), bodyD = C('#8b99a1'), G = C('#1d2529');
    // 牆：下半是一條一條的浪板，上半是推拉窗
    bx(Q, a, b, yi, yi + 1.02, w0, w1, body); for (let y = 0.12; y < 0.98; y += 0.13) bx(n, a - 0.012, b + 0.012, yi + y, yi + y + 0.03, w0 - 0.012, w1 + 0.012, bodyD, 'fblrt');
    bx(Q, a + 0.05, b - 0.05, yi + 1.02, yi + 1.92, w0 + 0.05, w1 - 0.05, G, 'fblr'); bx(Q, a, b, yi + 1.92, yi + H, w0, w1, body, 'fblr'); bx(Q, a - 0.04, b + 0.04, yi + 1.0, yi + 1.06, w0 - 0.04, w1 + 0.04, white, 'fblrtd');
    for (const u of [a, -0.03, b - 0.06]) for (const z of [w0, w1 - 0.06]) bx(Q, u, u + 0.06, yi + 1.02, yi + 1.95, z, z + 0.06, white, 'fblr'); for (const z of [w0 + 0.72, w0 + 1.45]) for (const u of [a, b - 0.06]) bx(Q, u, u + 0.06, yi + 1.02, yi + 1.95, z, z + 0.06, white, 'fblr');
    for (const z of [w0 - 0.0, w1 - 0.05]) bx(n, a, b, yi + 1.62, yi + 1.66, z, z + 0.05, white, 'fbtd');
    // 藍色浪板四坡頂：一條一條的浪
    const c = E(0, (w0 + w1) / 2), RF = new Frame(c[0], -c[1], U[0], -U[1], -W[0], W[1]), hw = (b - a) / 2, hd = (w1 - w0) / 2, ov = 0.5, blue = C('#6a98b8');
    hipRoof(Q, RF, -hw, hw, -hd, hd, yi + H, 0.72, ov, blue, { soffit: C('#8d9496'), SB: Q, fascia: C('#4d7c9c') });
    for (const s of [-1, 1]) for (let i = -8; i <= 8; i++) { const x = i * 0.17, z = s * (hd + ov), kx = 1 - Math.abs(x) / (hw + ov), top = Math.min(kx, 1); if (kx < 0.08) continue; const yb = yi + H - 0.72 * ov / (hd + ov) * 0.62; rod(n, RF.p(x, yb + 0.03, z), RF.p(x, yb + 0.03 + (yi + H + 0.72 - yb) * top * 0.98, z * (1 - top * 0.985)), 0.016, 0.016, shade(blue, 0.78), { seg: 3 }); }
    // 屋簷下掛的小紅燈籠（過年佈置）
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const p = RF.p(-hw - 0.3 + i * (hw + 0.3) * 0.4, yi + H - 0.34, s * (hd + 0.36)); cyl(n, new Frame(p[0], p[2], 1, 0, 0, 1), 0, 0, 0.05, 0.05, p[1] - 0.12, p[1], C('#b3232a'), { seg: 6, m: 0, top: true, bottom: true }); }
    // 貼在牆上的收費單、後面的深綠帆布和橘色工具箱
    panel(S, new Frame(...((p) => [p[0], p[2]])(F.p(a - 0.016, 0, -(w0 + 0.75))), -W[0], W[1], -U[0], U[1]), -0.42, 0.42, yi + 0.25, yi + 0.95, 0.01, kit.art(84, 70, (g2, x, y) => { g2.fillStyle = '#e4e7e4'; g2.fillRect(0, 0, x, y); g2.fillStyle = '#b0393a'; g2.fillRect(x * 0.12, y * 0.08, x * 0.76, y * 0.07); g2.fillStyle = '#7b8287'; for (let i = 0; i < 9; i++) g2.fillRect(x * 0.1, y * (0.24 + i * 0.078), x * (0.5 + (i * 7 % 5) * 0.07), y * 0.03); }));
    fan(A, [F.p(a - 0.02, yi + 1.95, -w1), F.p(b, yi + 1.95, -w1), F.p(b, yi + 0.05, -(w1 + 0.75)), F.p(a - 0.02, yi + 0.05, -(w1 + 0.75))].reverse(), C('#4a5450')); fan(A, [F.p(a - 0.02, yi + 1.95, -w1), F.p(a - 0.02, yi + 0.05, -(w1 + 0.75)), F.p(a - 0.02, yi + 0.05, -w1)], C('#5a6460'));
    bx(Q, a - 0.02, a + 0.42, yi, yi + 0.72, w1 + 0.78, w1 + 1.1 - 0.2, orange); bx(Q, a + 0.02, a + 0.4, yi + 0.72, yi + 0.98, w1 + 0.78, w1 + 0.88, C('#2d5f9a'));
    kitSolid(a, b, w0, w1 + 0.75, 2.4);
    // 取票機（米黃色）、出口的橘色機台＋舉起來的升降桿
    bx(Q, -0.86, -0.42, yi, yi + 1.22, -0.05, 0.42, C('#d8b98a')); bx(n, -0.875, -0.86, yi + 0.75, yi + 1.05, 0.05, 0.32, dark, 'l'); bx(n, -0.8, -0.48, yi + 0.86, yi + 1.06, -0.065, -0.05, C('#4a5054'), 'f'); bx(n, -0.72, -0.56, yi + 0.6, yi + 0.68, -0.065, -0.05, white, 'f');
    bx(Q, 0.42, 0.84, yi, yi + 1.12, -1.62, -1.2, orange); bx(n, 0.4, 0.86, yi + 1.12, yi + 1.16, -1.64, -1.18, shade(orange, 0.8), 'fblrtd'); kitSolid(-0.86, 0.86, -1.62, 0.42, 1.2);
    { const p0 = F.p(0.94, yi + 0.85, 1.4), p1 = F.p(1.02, yi + 4.1, 1.35); for (let i = 0; i < 8; i++) { const t = (k) => p0.map((v, j) => v + (p1[j] - v) * k); rod(Q, t(i / 8), t((i + 1) / 8), 0.055, 0.055, i % 2 ? C('#c23a34') : white, { seg: 4 }); } }
    // 綠色的小門（折在島上）、白色塑膠護欄、三角錐
    for (const [u, z] of [[-0.78, -0.55], [0.32, -0.75], [0.95, -1.95]]) { const p = F.p(u, 0, -z); rod(Q, [p[0], yi - 0.1, p[2]], [p[0], yi + 1.75, p[2]], 0.045, 0.045, teal, { seg: 6 }); }
    mesh(F.p(-0.78, yi, 0.55), F.p(0.32, yi, 0.75), 0.12, 1.68);
    { const u0 = -0.35, u1 = 0.95, z0 = -2.75, z1 = -2.35, y = lv(...E(0.3, -2.5)), pr = [[0, 0.24], [0.12, 0.24], [0.4, 0.13], [0.82, 0.1]], ang = 0.28; const J = (u, h, d) => F.p(u, y + h, -((z0 + z1) / 2 + (u - 0.3) * ang + d));
      for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { const q = [J(u0, pr[i][0], s * -pr[i][1]), J(u1, pr[i][0], s * -pr[i][1]), J(u1, pr[i + 1][0], s * -pr[i + 1][1]), J(u0, pr[i + 1][0], s * -pr[i + 1][1])]; fan(Q, s > 0 ? q : q.reverse(), white, s > 0 ? 1 : 0.85); }
      fan(Q, [J(u0, 0.82, -0.1), J(u1, 0.82, -0.1), J(u1, 0.82, 0.1), J(u0, 0.82, 0.1)], white); for (const [u, s] of [[u0, 1], [u1, -1]]) { const q = [J(u, 0, 0.24), J(u, 0, -0.24), J(u, 0.12, -0.24), J(u, 0.4, -0.13), J(u, 0.82, -0.1), J(u, 0.82, 0.1), J(u, 0.4, 0.13), J(u, 0.12, 0.24)]; fan(Q, s > 0 ? q : q.reverse(), white, 0.8); }
      const p = E(u0, z1), r = E(u1, z0 + 0.3); block({ x: p[0], y: p[1] }, { x: r[0], y: r[1] }, 0.8); }
    { const p = E(-0.72, -2.3), y = lv(...p), CF = new Frame(p[0], -p[1], 1, 0, 0, 1); CF.box(Q, -0.19, 0.19, y, y + 0.04, -0.19, 0.19, C('#c8492f'), 'fblrt', 0); for (const [a0, b0, r0, r1, c0] of [[0.04, 0.3, 0.14, 0.1, '#e2552f'], [0.3, 0.46, 0.1, 0.07, '#eceae4'], [0.46, 0.72, 0.07, 0.03, '#e2552f']]) cyl(Q, CF, 0, 0, r0, r1, y + a0, y + b0, C(c0), { seg: 8, m: 0, top: true }); }
  }
  function kitSolid(u0, u1, z0, z1, up) { const c = [E(u0, z0), E(u1, z0), E(u1, z1), E(u0, z1)]; for (let i = 0; i < 4; i++) { const p = c[i], q = c[(i + 1) % 4]; w.addSeg(p[0], -p[1], q[0], -q[1], true, base + y0 - 1, base + y0 + up); } }
  // 菱形鐵絲網：a、b 是兩根柱子腳（世界座標）
  function mesh(a, b, h0, h1, col = tealD, r = 0.0045, step = 0.26) {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), H = h1 - h0, q = (t, h) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + h, a[2] + (b[2] - a[2]) * t]; for (const h of [h0, h1]) rod(Q, q(0, h), q(1, h), 0.02, 0.02, teal, { seg: 4 });
    for (let x = -H; x < L; x += step) for (const s of [0, 1]) { const x0 = Math.max(0, x), x1 = Math.min(L, x + H); if (x1 - x0 < 0.05) continue; const t0 = x0 / L, t1 = x1 / L, ha = h0 + (x0 - x), hb = h0 + (x1 - x); rod(n, q(s ? 1 - t0 : t0, ha), q(s ? 1 - t1 : t1, hb), r, r, col, { seg: 3 }); }
  }

  // ================================================================ 兩邊折開的鐵絲網大門、垃圾桶
  for (const s of [-1, 1]) { const u = s * 5.62, zs = s < 0 ? [-0.2, 2.9] : [-0.9, 2.2], p = zs.map((z) => { const q = F.p(u, 0, -z); q[1] = g(u, z); return q; }); for (const q of p) rod(Q, [q[0], q[1] - 0.2, q[2]], [q[0], q[1] + 1.8, q[2]], 0.045, 0.045, teal, { seg: 6 }); mesh(p[0], p[1], 0.1, 1.72, tealD, 0.0045, 0.28); block({ x: p[0][0], y: -p[0][2] }, { x: p[1][0], y: -p[1][2] }, 1.8); }
  { const p = E(-6.3, 3.5), y = lv(...p); for (const [c, r, y1, y2] of [[C('#2d5347'), 0.3, 0.12, 1.0], [C('#24443a'), 0.34, 1.0, 1.08]]) { const Fb = new Frame(p[0], -p[1], U[0], -U[1], -W[0], W[1]); Fb.box(Q, -r, r, y + y1, y + y2, -r, r, c, 'fblrt', 0); } w.addCircle(p[0], -p[1], 0.35); }

  // ================================================================ 地上的字：IN、OUT、箭頭、停車線
  {
    const wt = C('#cfcfc8'), th = 0.085, flat = (pts, k = 1) => fan(K(...O, 'prop'), pts.map(([u, z]) => { const p = E(u, z); return V(p[0], p[1], 0.022); }), wt, k);
    const seg = (a, b, c, d, t = th) => { const l = Math.hypot(c - a, d - b), x = -(d - b) / l * t, z = (c - a) / l * t, ex = (c - a) / l * t, ez = (d - b) / l * t; flat([[a - x - ex, b - z - ez], [c - x + ex, d - z + ez], [c + x + ex, d + z + ez], [a + x - ex, b + z - ez]], 0.95); };
    const text = (s, u, z, cw, ch, gap) => { const tot = s.length * cw + (s.length - 1) * gap; [...s].forEach((c, i) => { const x = u - tot / 2 + i * (cw + gap); for (const [a, b, d, e] of LETTER[c]) seg(x + a * cw, z + b * ch, x + d * cw, z + e * ch); }); };
    text('IN', -3.1, -2.5, 0.62, 1.35, 0.42); text('OUT', 3.2, -3.2, 0.6, 1.3, 0.34); seg(1.5, -1.45, 4.9, -1.45, 0.06); seg(1.5, -1.2, 4.9, -1.2, 0.06);
    for (const [u, z, d] of [[-3.2, 5.6, 1], [3.2, 0.6, -1]]) { seg(u, z - 0.9 * d, u, z + 0.45 * d, 0.06); flat(d > 0 ? [[u + 0.28, z + 0.4], [u, z + 1.05], [u - 0.28, z + 0.4]] : [[u - 0.28, z - 0.4], [u, z - 1.05], [u + 0.28, z - 0.4]]); }
  }

  // ================================================================ 白底藍字的牌子（立在左邊草坡上，朝馬路）
  {
    const [x, y] = [-30.0, -343.5], p = V(x, y, 0), T = new Frame(p[0], p[2], 0.62, 0.785, -0.785, 0.62), L = 1.55, h0 = p[1] + 0.62, h1 = p[1] + 1.9, uv = kit.art(L * 2 * 130, 1.28 * 130, (c, a, b) => {
      c.fillStyle = '#e4e6e3'; c.fillRect(0, 0, a, b); const gr = c.createLinearGradient(0, b * 0.72, 0, b); gr.addColorStop(0, 'rgba(120,112,80,0)'); gr.addColorStop(1, 'rgba(120,112,80,0.42)'); c.fillStyle = gr; c.fillRect(0, b * 0.72, a, b * 0.28); c.strokeStyle = '#a7aaa4'; c.lineWidth = 3; c.strokeRect(1.5, 1.5, a - 3, b - 3);
      c.fillStyle = '#27407f'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${b * 0.33}px "DFKai-SB","BiauKai","Noto Serif TC","Songti TC","PMingLiU",serif`; c.fillText('古晉壽山亭停車場', a / 2, b * 0.36, a * 0.86); c.font = `700 ${b * 0.245}px "Barlow Condensed","Arial Narrow",sans-serif`; c.fillText('SIEW SAN TENG CAR PARK', a / 2, b * 0.71, a * 0.86); });
    for (const s of [-1, 1]) T.box(Q, s * 1.35 - 0.035, s * 1.35 + 0.035, p[1] - 0.6, h1 - 0.05, -0.09, -0.02, C('#858a8a'), 'fblr', 0);
    T.box(Q, -L, L, h0, h1, -0.02, 0.03, C('#b7bab5'), 'blrtd', 0); panel(S, T, -L, L, h0, h1, 0.032, uv); const a = T.p(-L, 0, 0), b = T.p(L, 0, 0); block({ x: a[0], y: -a[2] }, { x: b[0], y: -b[2] }, 1.9);
  }

  // ================================================================ 電線桿：水泥的、木頭的（有點歪），木桿一路往坡上拉四條電線；一支路燈
  {
    const conc = C('#8f8b80'), wood = C('#6d5f4e'), wire = C('#2a2c2e');
    if (w.addKeepOut) w.addKeepOut((x, z, r = 0) => Math.hypot(x - O[0], z + O[1]) < 11 + r);   // 門口不要長花盆、路燈
    const post = (x, y, H, r0, r1, c, lean = [0, 0]) => { const p = V(x, y, 0), t = [p[0] + lean[0], p[1] + H, p[2] - lean[1]]; rod(K(x, y, 'prop'), [p[0], p[1] - 0.4, p[2]], t, r0, r1, c, { seg: 8 }); w.addCircle(x, -y, r0 + 0.04); return t; };
    const a = post(-29.25, -346.7, 8.2, 0.14, 0.1, conc), q = R.at(sOf(2, -369.2), 5.1), r = R.at(sOf(31, -366.5), 5.1), b = post(-28.55, -347.6, 9.6, 0.15, 0.1, wood, [-0.35, 0.1]), c1 = post(q.x, q.y, 9.4, 0.15, 0.1, wood, [0.1, 0.1]), c2 = post(r.x, r.y, 9.2, 0.15, 0.1, wood);
    for (const [t, x, y] of [[b, -28.55, -347.6], [c1, q.x, q.y], [c2, r.x, r.y]]) for (const h of [0.35, 0.8]) rod(N(x, y, 'prop'), [t[0] - 0.55, t[1] - h, t[2] + 0.2], [t[0] + 0.55, t[1] - h, t[2] - 0.2], 0.03, 0.03, C('#5a5148'), { seg: 4 });
    const line = (p0, p1, sag, ox) => { const m = 7; let v = null; for (let i = 0; i <= m; i++) { const t = i / m, pt = [p0[0] + (p1[0] - p0[0]) * t + ox * 0.36, p0[1] + (p1[1] - p0[1]) * t - sag * 4 * t * (1 - t), p0[2] + (p1[2] - p0[2]) * t - ox * 0.13]; if (v) rod(K(v[0], -v[2], 'prop'), v, pt, 0.012, 0.012, wire, { seg: 3 }); v = pt; } };
    for (const [h, o] of [[0.33, -1.4], [0.33, 1.4], [0.78, -1.2], [0.78, 1.2]]) { const d = (t) => [t[0], t[1] - h, t[2]]; line(d(b), d(c1), 0.55 + 0.1 * o, o); line(d(c1), d(c2), 0.5 + 0.1 * o, o); }
    { const g0 = [a[0] - 0.02, a[1] - 0.25, a[2]], e = [a[0] - 1.35, a[1] + 0.3, a[2] - 0.75]; rod(Q, g0, e, 0.035, 0.03, C('#8a9094'), { seg: 5 }); const L = Math.hypot(e[0] - g0[0], e[2] - g0[2]), T = new Frame(e[0], e[2], (e[0] - g0[0]) / L, (e[2] - g0[2]) / L, -(e[2] - g0[2]) / L, (e[0] - g0[0]) / L); T.box(Q, -0.1, 0.55, e[1] - 0.03, e[1] + 0.08, -0.14, 0.14, C('#6d7478'), 'fblrtd', 0); T.box(n, 0.05, 0.5, e[1] - 0.045, e[1] - 0.03, -0.1, 0.1, C('#f3efdc'), 'd', 0); }
  }

  // ================================================================ 綠色鐵絲網：左邊沿著草坡下去、右邊沿著人行道往坡上（爬滿藤）
  {
    const gr = C('#3f8f66'), run = (pts, len) => { const L = path(pts), m = Math.round(L.len / (len || 2.9)); let p0 = null; for (let j = 0; j <= m; j++) { const p = L.at(L.len * j / m), y = lv(p.x, p.y); rod(K(p.x, p.y, 'prop'), [p.x, y - 0.3, -p.y], [p.x, y + 1.75, -p.y], 0.035, 0.035, gr, { seg: 5 });
      if (p0) { mesh([p0.x, lv(p0.x, p0.y), -p0.y], [p.x, y, -p.y], 0.06, 1.7, shade(gr, 0.9), 0.0045, 0.3); block(p0, p, 1.8); } p0 = p; } return L; };
    const e = E(-5.62, 2.9); run([e, [-28.3, -341.6], [-31.0, -338.4], [-33.8, -333.6], [-35.2, -325.8], [-31.8, -316.0], [-28.6, -308.2]]);
    const s = E(5.62, -0.9), pts = [s]; for (let q = sOf(-15.5, -364.0); q > sOf(14, -368.9); q -= 3) { const p = R.at(q, 6.15); pts.push([p.x, p.y]); } const L = run(pts, 2.6);
    for (let i = 0, d = 0.7; d < L.len; d += 0.62, i++) { const p = L.at(d, i % 2 ? 0.35 : -0.3); bush(p.x, p.y, 0.62 + 0.25 * ((i * 7) % 5) / 5, 0.75 + 0.75 * ((i * 3) % 7) / 7, i * 3 + 1, i % 3 !== 0); }
  }
}
