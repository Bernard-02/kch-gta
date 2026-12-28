// 河邊白塔（河濱公園西段、方塔前面石階的東頭）：米白的方塔，下層四面扁拱門走得過去、裡面一道往上的樓梯；
// 腰上一圈黑色圓釘的飾帶，上層是一圈粉紅圓柱、中間一間小房間（臨河留一塊露台），深灰金屬板四坡頂，頂上一座灰藍色的小塔（圓形百葉、尖頂、圓球）。
// 參考：/home/claude/refs/waterfront/wf_tower_gangway_2024.jpg（近看下層）、wf_steps_croc_2025.jpg、wf_rail_lamp_far_2018.jpg（整座）、wf_sat_z20_A.jpg。
// 尺寸（從 2024 環景的相機位置反算）：塔身 6 × 6 公尺、飾帶頂 5.2、簷口 7.5、小塔頂 11.8（尖端 12.6）；屋簷每邊凸出 1 公尺。
// 原點 = 塔中心、步道的高度；+z 朝河。底座往下做到 y = −3。
import { C, shade, fan, cyl, lathe, rod, wall, glazing, disc, rectWalls, Frame } from '../lmkit.js';
import { metalHip, pinkColumn, PAL } from './wf_jetty.js';

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop'), PT = site.K('parts'), n = site.N('prop'), np = site.N('lwall'), used = [P, np].map((B) => [B, B.u.length]);
  const cream = shade(C('#f1ebd8'), 1.46), white = shade(C('#f4eedd'), 1.45), cap = shade(C('#a8a79f'), 1.25), slab = shade(C('#93a0a8'), 1.25), stain = shade(C('#77766a'), 1.1), roof = C('#4b4c4f'), blue = shade(C('#5b7899'), 1.15), dark = C('#202426'), wood = C('#6e4630');
  const H = 3, TH = 0.5, SIDES = [[0, 1, 1], [1, 0, 0.97], [0, -1, 0.95], [-1, 0, 0.97]];
  // 方的「旋轉體」：一串 [半寬, 高]，四面各一片
  const square = (B, prof, col, k = 1, f = fan) => { for (const [dx, dz, ks] of SIDES) { const ex = dz, ez = -dx, p = (s, [r, y]) => F.p(dx * r + ex * s * r, y, dz * r + ez * s * r);
    for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1], dy = b[1] - a[1], dr = b[0] - a[0], m = Math.abs(dy) > 0.02 ? 1 : dr > 0 ? 0.6 : 1.02; f(B, [p(-1, a), p(1, a), p(1, b), p(-1, b)], col, k * ks * m); } } };

  // ---- 底座：步道高的一圈灰藍石板，底下是伸進水裡的牆（水線以下髒髒的）
  square(P, [[3.0, -0.42], [3.4, -0.42], [3.4, 0.02], [2.4, 0.02]], slab); square(P, [[3.02, -1.0], [3.02, -0.42]], slab, 0.82); square(P, [[3.06, -3], [3.02, -1.0]], stain, 0.85);
  { const g = 1; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x = -2.5 + g * i, z = -2.5 + g * j; fan(P, [F.p(x, 0.024, z + g), F.p(x + g, 0.024, z + g), F.p(x + g, 0.024, z), F.p(x, 0.024, z)], C('#a3917f'), (i + j) % 2 ? 1 : 1.14); } } // 塔裡的地磚

  // ---- 下層：四個角的粗柱、退進去一層的框、再退一層的扁拱門
  // 開了一個扁拱的牆：牆面座標 x0..x1、y0..y1，洞 a..b，起拱高 sp、拱頂 tp。洞的側壁往裡深 dp
  const arched = (G, x0, x1, y1, a, b, sp, tp, z, dp, col, k) => {
    const q = (xa, xb, ya, yb) => fan(P, [G.p(xa, ya, z), G.p(xb, ya, z), G.p(xb, yb, z), G.p(xa, yb, z)], col, k), N = 10, c = (a + b) / 2, r = (b - a) / 2, A = [];
    q(x0, a, 0, y1); q(b, x1, 0, y1);
    for (let i = 0; i <= N; i++) { const t = Math.PI * (1 - i / N), e = Math.sin(t); A.push([c + Math.cos(t) * r, sp + (tp - sp) * Math.pow(e, 0.85)]); }
    for (let i = 0; i < N; i++) { const [xa, ya] = A[i], [xb, yb] = A[i + 1]; fan(P, [G.p(xa, ya, z), G.p(xb, yb, z), G.p(xb, y1, z), G.p(xa, y1, z)], col, k); if (dp) fan(P, [G.p(xa, ya, z - dp), G.p(xb, yb, z - dp), G.p(xb, yb, z), G.p(xa, ya, z)], col, 0.72); }
    if (dp) { fan(P, [G.p(a, 0, z), G.p(a, 0, z - dp), G.p(a, sp, z - dp), G.p(a, sp, z)], col, 0.86); fan(P, [G.p(b, 0, z - dp), G.p(b, 0, z), G.p(b, sp, z), G.p(b, sp, z - dp)], col, 0.86); }
  };
  const O0 = 1.5, O1 = 4.5, W = 6;
  rectWalls(F, -H, H, -H, H).forEach(({ G }, s) => {
    const k = SIDES[s][2];
    for (const [a, b] of [[0, 0.95], [5.05, W]]) G.box(P, a, b, 0, 3.75, -0.12, 0, cream, a ? 'fl' : 'fr', 0, k);           // 角柱
    for (const [a, b] of [[0.95, 1.28], [4.72, 5.05]]) G.box(P, a, b, 0, 3.12, -0.24, -0.12, cream, a < 3 ? 'fr' : 'fl', 0, k * 0.97); // 內框
    fan(P, [G.p(0.95, 3.12, -0.12), G.p(5.05, 3.12, -0.12), G.p(5.05, 3.75, -0.12), G.p(0.95, 3.75, -0.12)], cream, k * 0.98); fan(P, [G.p(1.28, 3.12, -0.24), G.p(4.72, 3.12, -0.24), G.p(4.72, 3.12, -0.12), G.p(1.28, 3.12, -0.12)], cream, 0.6);
    G.box(P, 0.95, 5.05, 3.18, 3.3, -0.12, -0.03, white, 'ftd', 0, k); G.box(np, 0.95, 5.05, 3.3, 3.36, -0.12, -0.07, white, 'ftd', 0, k * 0.96);  // 門楣上的線腳
    for (const [a, b] of [[-0.05, 1.0], [5.0, W + 0.05]]) G.box(np, a, b, 0, 0.16, -0.04, 0.05, cap, 'ft' + (a > 3 ? 'l' : 'r'), 0, k);              // 柱腳
    arched(G, 1.28, 4.72, 3.12, O0, O1, 2.2, 2.68, -0.24, TH - 0.24, cream, k * 0.95);
    const p = G.p(W, 0, -TH), I = new Frame(p[0], p[2], -G.tx, -G.tz, -G.nx, -G.nz); arched(I, TH, W - TH, 3.72, W - O1, W - O0, 2.2, 2.68, 0, 0, cream, 0.92); // 裡面那一面
    // 飾帶上的黑色圓釘
    for (const x of [0.55, 1.78, 3, 4.22, 5.45]) { disc(Q, G, x, 4.48, 0.145, 0.135, dark, { seg: 10 }); const M = 10; for (let i = 0; i < M; i++) { const a = i * 2 * Math.PI / M, b = (i + 1) * 2 * Math.PI / M, e = (t, r, z) => G.p(x + Math.cos(t) * r, 4.48 + Math.sin(t) * r, z); fan(n, [e(a, 0.145, 0.135), e(a, 0.19, 0.06), e(b, 0.19, 0.06), e(b, 0.145, 0.135)], C('#55595b'), 0.8 + 0.4 * Math.sin((a + b) / 2)); } disc(n, G, x - 0.03, 4.52, 0.05, 0.15, C('#5c6468'), { seg: 6 }); }
  });
  square(P, [[2.98, 3.62], [3.1, 3.68], [3.15, 3.75], [3.15, 3.9], [3.04, 3.96], [3.07, 4.95]], cream); square(P, [[3.07, 4.95], [3.18, 5.0], [3.26, 5.02], [3.26, 5.2], [1.5, 5.2]], cap);
  fan(P, [F.p(-2.5, 3.72, -2.5), F.p(2.5, 3.72, -2.5), F.p(2.5, 3.72, 2.5), F.p(-2.5, 3.72, 2.5)], white, 0.72); // 下層的天花板

  // ---- 樓梯：從塔中間往河那一頭上去，轉一個彎再上樓；底下實心，樓梯平台下面一扇紅褐色的小門
  { const X0 = 0.45, X1 = 1.65, z0 = -0.3, tr = 0.22, ri = 0.21, N = 10, zl = z0 + tr * N, yl = ri * N, col = white, st = shade(C('#b7b3a8'), 1.2);
    for (let i = 0; i < N; i++) { const y = ri * (i + 1), z = z0 + tr * i; F.box(P, X0, X1, y - ri, y, z, z + tr, st, 'bt', 0, 1.05); fan(P, [F.p(X0, 0, z), F.p(X0, 0, z + tr), F.p(X0, y, z + tr), F.p(X0, y, z)], col, 0.95); fan(P, [F.p(X1, 0, z + tr), F.p(X1, 0, z), F.p(X1, y, z), F.p(X1, y, z + tr)], col, 0.95); }
    F.box(P, X0, 2.5, 0, yl, zl, 2.5, col, 'blt', 0, 0.97);
    for (let i = 0; i < 8; i++) { const y = yl + 0.2 * (i + 1), z = zl - 0.2 * i; F.box(P, X1 + 0.06, 2.5, y - 0.2, y, z - 0.2, z, st, 'ft', 0, 0.95); fan(P, [F.p(X1 + 0.06, y - 0.5, z), F.p(X1 + 0.06, y, z), F.p(X1 + 0.06, y, z - 0.2), F.p(X1 + 0.06, y - 0.3, z - 0.2)], st, 0.72); }
    fan(P, [F.p(X1 + 0.06, yl - 0.3, zl), F.p(2.5, yl - 0.3, zl), F.p(2.5, yl + 1.3, zl - 1.6), F.p(X1 + 0.06, yl + 1.3, zl - 1.6)].reverse(), st, 0.5); // 第二段樓梯的斜底
    F.box(np, X1 + 0.02, 2.49, 3.69, 3.72, zl - 1.62, zl - 0.35, C('#2a2622'), 'fblrd', 0, 1.6);                                            // 天花板上的樓梯口
    const D = site.sub(X0, 2.18, 3); D.box(n, -0.29, 0.29, 0.02, 1.82, 0.012, 0.05, C('#7d2f27'), 'flrt', 0); D.box(n, -0.34, 0.34, 0.02, 1.88, 0.004, 0.026, C('#d8cfb8'), 'flrt', 0); cyl(n, D, 0.2, 0.07, 0.025, 0.025, 0.95, 1.0, C('#c9a24a'), { seg: 6, m: 0, top: true });
    const r = (y0, z0a, y1, z1, rr = 0.02) => rod(n, F.p(X0 + 0.05, y0, z0a), F.p(X0 + 0.05, y1, z1), rr, rr, PAL.iron, { seg: 4 }); // 樓梯扶手
    for (const h of [0.34, 0.62, 0.92]) { r(ri + h, z0 + 0.1, yl + h, zl + 0.05, h > 0.9 ? 0.03 : 0.016); r(yl + h, zl + 0.05, yl + h, 2.48, h > 0.9 ? 0.03 : 0.016); } for (const i of [0, 3, 6, 9]) r(ri * (i + 1), z0 + tr * i + 0.1, ri * (i + 1) + 0.92, z0 + tr * i + 0.1);
    site.solid(X0, X1, z0, 2.5); site.solid(X0, 2.5, zl, 2.5); }
  cyl(n, F, -0.6, -0.6, 0.18, 0.14, 3.6, 3.72, shade(C('#fff6dc'), 1.5), { seg: 8, m: 0, bottom: true });

  // ---- 朝河那個拱門：鑄鐵欄杆（走不出去）
  { const z = H - 0.38, x0 = -1.5, x1 = 1.5, R = (a, b, r) => rod(n, F.p(a[0], a[1], z), F.p(b[0], b[1], z), r, r, PAL.iron, { seg: 4 });
    for (const [y, r] of [[1.0, 0.04], [0.86, 0.016], [0.18, 0.016]]) R([x0, y], [x1, y], r);
    for (const x of [x0 + 0.06, 0, x1 - 0.06]) { cyl(n, F, x, z, 0.09, 0.05, 0.02, 0.16, PAL.iron, { seg: 6, m: 0 }); cyl(n, F, x, z, 0.05, 0.05, 0.16, 1.08, PAL.iron, { seg: 6, m: 0 }); lathe(n, F, x, z, [[0.03, 1.08], [0.07, 1.14], [0.05, 1.21], [0.002, 1.24]], PAL.iron, { seg: 6 }); }
    for (const c of [-1.1, -0.4, 0.4, 1.1]) { R([c, 0.18], [c, 0.86], 0.012); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, b = a + Math.PI / 4; R([c + Math.cos(a) * 0.2, 0.52 + Math.sin(a) * 0.2], [c + Math.cos(b) * 0.2, 0.52 + Math.sin(b) * 0.2], 0.012); } R([c - 0.35, 0.52], [c + 0.35, 0.52], 0.012); }
    site.seg(x0, z, x1, z); }

  // ---- 上層：一圈粉紅圓柱（每個角三根），中間一間有木窗的小房間
  const Y2 = 5.2, EY = 7.5;
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (const [x, z] of [[2.78, 2.78], [2.18, 2.78], [2.78, 2.18]]) pinkColumn(P, F, a * x, b * z, Y2, EY - 0.05, PAL, { r: 0.13, seg: 8, foot: 0.3 });
  // （房間偏向岸邊那一側，臨河留一塊露台——兩張側面的照片都是這樣）。窗洞：[x0, x1, y0, y1, 分幾扇（0 = 門）]
  const HO = { front: [[0.35, 1.3, Y2, 7.15, 0], [1.75, 3.15, 5.95, 7.2, 2]], right: [[0.55, 2.55, 5.8, 7.2, 3]], back: [[0.5, 3.0, 5.95, 7.2, 3]], left: [[0.22, 1.12, 5.45, 7.2, 1], [1.85, 2.88, 5.85, 7.2, 2]] };
  rectWalls(F, -1.75, 1.75, -2.2, 0.9).forEach(({ G, w, side }, s) => {
    const k = SIDES[s][2] * 0.98, hs = HO[side].map(([x0, x1, y0, y1, m]) => ({ x0, x1, y0, y1, m }));
    wall(P, G, 0, w, Y2, EY, hs, white, { depth: 0.14, m: 0, k });
    hs.forEach((h) => {
      const isDoor = !h.m, N = h.m || 1, d = (h.x1 - h.x0) / N; if (isDoor) G.box(Q, h.x0, h.x1, h.y0, h.y1, -0.14, -0.11, wood, 'f', 0); else for (let j = 0; j < N; j++) glazing(PT, G, h.x0 + d * j, h.x0 + d * (j + 1), h.y0, h.y1, -0.11, C('#8f9ba0'), 0.8);
      for (let j = 0; j <= N; j++) { const x = h.x0 + d * j; G.box(n, Math.max(h.x0, x - 0.035), Math.min(h.x1, x + 0.035), h.y0, h.y1, -0.11, -0.05, wood, 'flr', 0); } if (!isDoor) for (const y of [h.y0, 6.72, h.y1 - 0.06]) G.box(n, h.x0, h.x1, y, y + 0.06, -0.11, -0.045, wood, 'ftd', 0);
      G.box(Q, h.x0 - 0.09, h.x0, h.y0, h.y1 + 0.09, 0, 0.035, blue, 'flrt', 0, k); G.box(Q, h.x1, h.x1 + 0.09, h.y0, h.y1 + 0.09, 0, 0.035, blue, 'flrt', 0, k); G.box(Q, h.x0, h.x1, h.y1, h.y1 + 0.09, 0, 0.035, blue, 'ftd', 0, k); if (!isDoor) G.box(Q, h.x0 - 0.14, h.x1 + 0.14, h.y0 - 0.1, h.y0, 0, 0.09, blue, 'flrtd', 0, k); // 灰藍色的窗框
    });
  });

  // ---- 大屋頂、小塔
  const RH = 4.02, top = 0.74, RISE = 1.78 * RH / (RH - top);
  metalHip(T, F, RH, EY + 0.02, RISE, roof, { ribs: 14, w: 0.02, t: 0.035, rk: 0.8, SB: P, fascia: shade(C('#5a5b5c'), 1), fh: 0.16, soffit: shade(C('#d9d4c4'), 1.25), sy: 0.1, top });
  for (const s of [-1, 1]) { F.box(np, -3.1, 3.1, EY - 0.24, EY - 0.08, s * 2.78 - 0.09, s * 2.78 + 0.09, cream, 'fblrd', 0, 0.9); F.box(np, s * 2.78 - 0.09, s * 2.78 + 0.09, EY - 0.23, EY - 0.08, -3.1, 3.1, cream, 'fblrd', 0, 0.9); }
  const L0 = EY + 1.78, L1 = L0 + 1.2;
  square(P, [[top + 0.16, L0 - 0.12], [top + 0.05, L0 + 0.1], [top, L0 + 0.12], [top, L1 - 0.12], [top + 0.08, L1 - 0.06], [top + 0.08, L1]], blue);
  rectWalls(F, -top, top, -top, top).forEach(({ G, w }) => { // 圓形的百葉
    const c = w / 2, y = (L0 + L1) / 2 + 0.03, r = 0.38; disc(P, G, c, y, r, 0.014, shade(blue, 0.45), { seg: 14 });
    for (let i = 0; i < 6; i++) { const yy = y - r + (2 * r) * (i + 0.5) / 6, hw = Math.sqrt(r * r - (yy - y) ** 2) - 0.01; fan(np, [G.p(c - hw, yy - 0.05, 0.065), G.p(c + hw, yy - 0.05, 0.065), G.p(c + hw, yy + 0.045, 0.02), G.p(c - hw, yy + 0.045, 0.02)], shade(C('#b9c4cf'), 1.3), 1); }
    for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, b = a + Math.PI / 7, e = (t, q, z) => G.p(c + Math.cos(t) * q, y + Math.sin(t) * q, z); fan(np, [e(a, r, 0.07), e(a, r + 0.07, 0.07), e(b, r + 0.07, 0.07), e(b, r, 0.07)], blue, 1.15); fan(np, [e(a, r + 0.07, 0.07), e(a, r + 0.07, 0), e(b, r + 0.07, 0), e(b, r + 0.07, 0.07)], blue, 0.9); }
  });
  metalHip(T, F, top + 0.26, L1, 1.42, roof, { ribs: 5, w: 0.018, t: 0.03, rk: 0.8, SB: P, fascia: blue, fh: 0.1, soffit: blue, sy: 0.08 });
  lathe(n, F, 0, 0, [[0.09, L1 + 1.32], [0.05, L1 + 1.46], [0.13, L1 + 1.54], [0.14, L1 + 1.62], [0.05, L1 + 1.72], [0.02, L1 + 1.8], [0.006, L1 + 2.35]], C('#5b6064'), { seg: 8 });

  // ---- 碰撞：四個角的粗柱（中間的拱門走得過去）
  for (const a of [-1, 1]) for (const b of [-1, 1]) { const s = (x0, x1, z0, z1) => site.solid(Math.min(a * x0, a * x1), Math.max(a * x0, a * x1), Math.min(b * z0, b * z1), Math.max(b * z0, b * z1)); s(1.5, 3, 2.5, 3); s(2.5, 3, 1.5, 3); }
  if (kit.world.addGround) { const y = (kit.baseY || 0) + 0.02; kit.world.addGround((x, z, py) => { const dx = x - F.ax, dz = z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz; return Math.abs(u) < 3.4 && Math.abs(v) < 3.4 && y <= py + 1.3 ? y : -1e9; }); }
  for (const [B, k0] of used) for (let k = k0; k < B.u.length; k++) B.u[k] *= 0.0008;
}
