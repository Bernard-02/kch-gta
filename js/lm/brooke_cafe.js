// James Brooke Bistro & Cafe（河濱公園裡、華族歷史文物館和大伯公廟之間）：一層樓的木造開放餐廳。
// 中間是深色木柱撐著的大屋頂（藍灰鐵皮的方錐、頂上再疊一個小方錐），三面圍著矮矮的棚架（白柱、鑽了一排圓孔的白橫樑）；右前角用灰色捲簾圍起來。
// 參考：Google 街景 2019-04，相機在 (-39.5, -245.7)、朝 45 度。地圖檔原本把它當成三層樓的店屋。
import { C, LIME, fan, cyl, rod, panel, shade, paint } from '../lmkit.js';
export default function build(site, kit) {
  const F = site.F, W = site.W, D = site.D, P = site.K('lwall'), Q = site.K('prop'), A = site.K('awn'), fl = site.K('floor'), n = site.N('prop'), nl = site.N('lsign');
  const wood = C('#5a3d2b'), dark = shade(wood, 0.62), white = LIME, roof = C('#48667a'), rib = shade(roof, 0.86), cream = paint('#e9e2cf', 1.3);
  const x0 = -W / 2, x1 = W / 2, z1 = D / 2, z0 = -D / 2, H = 3.35;                     // 棚架：正面 z1
  const r = 5.6, cz = z1 - 4.2 - r, EY = 4.5;                                          // 主屋頂的半寬、中心、簷高
  // 地板（跟騎樓一樣高，走得上去）
  F.box(fl, x0, x1, -0.6, 0.14, z0, z1, C('#a8664d'), 'fblrt', 1.6);
  site.floor(x0, x1, z0, z1);
  // 棚架：白柱＋橫樑（正面、左面、右面）
  const beam = (a, b, c, d) => { F.box(P, Math.min(a, c), Math.max(a, c), H, H + 0.36, Math.min(b, d), Math.max(b, d), white, 'fblrtd'); };
  const zi = cz - r + 0.4;                                                              // 棚架往後到哪裡
  beam(x0, z1 - 0.18, x1, z1); beam(x0, zi, x0 + 0.18, z1 - 0.18); beam(x1 - 0.18, zi, x1, z1 - 0.18);
  for (let i = 0, m = Math.round(W / 0.62); i < m; i++) { const x = x0 + W * (i + 0.5) / m, q = []; for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2; q.push(F.p(x + Math.cos(a) * 0.085, H + 0.18 + Math.sin(a) * 0.085, z1 + 0.014)); } fan(n, q, C('#4a4a46')); }   // 一排圓孔
  const posts = [[x0 + 0.12, z1 - 0.12], [x0 + W * 0.27, z1 - 0.12], [x0 + W * 0.5, z1 - 0.12], [x0 + W * 0.73, z1 - 0.12], [x1 - 0.12, z1 - 0.12]];
  for (let z = z1 - 4.6; z > zi; z -= 4.4) posts.push([x0 + 0.12, z], [x1 - 0.12, z]);
  for (const [x, z] of posts) { cyl(P, F, x, z, 0.1, 0.1, 0.14, H, white, { seg: 8 }); cyl(P, F, x, z, 0.19, 0.13, 0.14, 0.62, white, { seg: 8 }); cyl(P, F, x, z, 0.12, 0.19, H - 0.22, H, white, { seg: 8 }); site.post(x, z, 0.2); }
  // 棚架頂：半透明浪板用淺灰薄板，底下露出木椽
  const slab = (a, b, c, d) => F.box(Q, a, b, H + 0.4, H + 0.46, c, d, C('#8f9896'), 'fblrtd', 0);
  slab(x0 - 0.35, x1 + 0.35, cz + r - 0.5, z1 + 0.35); slab(x0 - 0.35, -r + 0.5, zi, cz + r - 0.5); slab(r - 0.5, x1 + 0.35, zi, cz + r - 0.5);
  for (let i = 0; i <= 9; i++) { const x = x0 + 0.3 + (W - 0.6) * i / 9; F.box(n, x - 0.05, x + 0.05, H + 0.24, H + 0.4, cz + r - 0.4, z1 - 0.2, wood, 'lrd', 0); }
  // 主屋頂底下：木柱、樑、上面一圈百葉板（屋頂比棚架高出來的那一段）
  for (const sx of [-1, 1]) for (const sz of [-1, 0, 1]) { const x = sx * (r - 0.55), z = cz + sz * (r - 0.55); F.box(Q, x - 0.15, x + 0.15, 0.14, EY, z - 0.15, z + 0.15, wood, 'fblr', 0); if (sz > -1) site.post(x, z, 0.26); }
  { const a = r - 0.4, G = [[-a, a, cz + a - 0.1, cz + a, 'f'], [-a, a, cz - a, cz - a + 0.1, 'b']]; for (const [xa, xb, za, zb] of G) for (let i = 0; i < 4; i++) F.box(Q, xa, xb, H + 0.46 + i * 0.17, H + 0.58 + i * 0.17, za, zb, i % 2 ? wood : dark, 'fbd', 0);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) F.box(Q, s > 0 ? a - 0.1 : -a, s > 0 ? a : -a + 0.1, H + 0.46 + i * 0.17, H + 0.58 + i * 0.17, cz - a, cz + a, i % 2 ? wood : dark, 'lrd', 0); }
  const cone = (rr, y0, rise, tip) => {                                                 // 微微內凹的方錐：兩段折線＋一條一條的鐵皮接縫
    const S = [[rr, y0], [rr * 0.52, y0 + rise * 0.4], [tip, y0 + rise]];
    for (let k = 0; k < 4; k++) {
      const c = [1, 0, -1, 0][k], s = [0, 1, 0, -1][k], at = (u, i) => { const [q, y] = S[i], a = u * q; return F.p(c * a + s * q, y, cz - s * a + c * q); };
      for (let i = 0; i < 2; i++) fan(A, [at(-1, i), at(1, i), at(1, i + 1), at(-1, i + 1)], roof, [1, 0.96, 1, 0.95][k] - i * 0.04);
      const m = Math.max(3, Math.round(rr * 1.6));
      for (let j = 1; j < m; j++) { const w = -rr + 2 * rr * j / m, end = Math.min(1, (rr - Math.abs(w)) / (rr - tip)); const pt = (q, y) => F.p(c * w + s * q, y + 0.03, cz - s * w + c * q), qe = rr + (tip - rr) * end; if (qe > rr * 0.52) rod(n, pt(rr, y0), pt(qe, y0 + rise * 0.4 * (rr - qe) / (rr * 0.48)), 0.025, 0.025, rib, { seg: 3 }); else { rod(n, pt(rr, y0), pt(rr * 0.52, y0 + rise * 0.4), 0.025, 0.025, rib, { seg: 3 }); rod(n, pt(rr * 0.52, y0 + rise * 0.4), pt(qe, y0 + rise * (0.4 + 0.6 * (rr * 0.52 - qe) / (rr * 0.52 - tip))), 0.025, 0.025, rib, { seg: 3 }); } }
      rod(Q, at(1, 0), at(1, 1), 0.07, 0.07, rib, { seg: 4 }); rod(Q, at(1, 1), at(1, 2), 0.07, 0.07, rib, { seg: 4 });
    }
    F.box(Q, -rr, rr, y0 - 0.16, y0 - 0.01, cz - rr, cz + rr, wood, 'fblrd', 0);
  };
  cone(r + 0.55, EY, 2.9, 0.95);
  F.box(P, -1.15, 1.15, EY + 2.7, EY + 3.15, cz - 1.15, cz + 1.15, cream, 'fblr'); F.box(P, -1.4, 1.4, EY + 3.0, EY + 3.12, cz - 1.4, cz + 1.4, cream, 'fblrtd');
  cone(1.55, EY + 3.28, 1.75, 0.06);
  // 右前角：灰色捲簾圍起來的一段；後面是廚房（深色木板牆）
  const s0 = x0 + W * 0.73 + 0.14, shut = C('#7f858a');
  F.box(Q, s0, x1 - 0.24, 0.14, H, z1 - 0.27, z1 - 0.25, shade(shut, 0.6), 'fb', 0);
  for (let i = 0, m = 14; i < m; i++) { const y = 0.14 + (H - 0.14) * i / m; F.box(Q, s0, x1 - 0.24, y + 0.015, y + (H - 0.14) / m, z1 - 0.3, z1 - 0.22, i % 2 ? shut : shade(shut, 0.93), 'fb', 0); }
  site.seg(s0 - 0.1, z1 - 0.26, x1, z1 - 0.26);
  const kb = zi + 0.2; F.box(P, x0 + 0.6, x1 - 0.6, -0.5, H + 0.3, z0, kb, C('#6a5140'), 'fblrt'); for (let i = 1; i < 16; i++) { const x = x0 + 0.6 + (W - 1.2) * i / 16; F.box(n, x - 0.025, x + 0.025, 0.14, H, kb, kb + 0.03, dark, 'flr', 0); }
  F.box(Q, x0 + 0.3, x1 - 0.3, H + 0.3, H + 0.42, z0 - 0.3, kb + 0.2, C('#7b8588'), 'fblrtd', 0);
  F.box(Q, -3, 3, 0.14, 1.2, kb + 0.6, kb + 1.2, wood, 'fblrt', 0); F.box(Q, -3.1, 3.1, 1.2, 1.27, kb + 0.5, kb + 1.3, C('#c9a06a'), 'fblrtd', 0); site.solid(-3.1, 3.1, kb + 0.5, kb + 1.3);   // 吧台
  site.solid(x0 + 0.6, x1 - 0.6, z0, kb);
  // 招牌：屋簷左邊
  F.box(Q, x0 + 2.1, x0 + 5.6, H + 0.55, H + 1.35, z1 - 0.32, z1 - 0.22, C('#2c1d18'), 'fblrtd', 0);
  panel(nl, F, x0 + 2.16, x0 + 5.54, H + 0.6, H + 1.3, z1 - 0.2, kit.label('James Brooke', { w: 3.4, h: 0.7, bg: '#2c1d18', fg: '#d8574c', sub: 'BISTRO & CAFE', font: 'serif', px: 60 }));
  // 桌椅（近看才有；桌子擋人）、盆栽、矮樹籬
  const table = (x, z) => { cyl(n, F, x, z, 0.42, 0.42, 0.84, 0.88, C('#b98a58'), { seg: 8, top: true }); cyl(n, F, x, z, 0.04, 0.04, 0.14, 0.84, dark, { seg: 5 });
    for (const [dx, dz] of [[0.72, 0], [-0.72, 0], [0, 0.72], [0, -0.72]]) { F.box(n, x + dx - 0.2, x + dx + 0.2, 0.56, 0.61, z + dz - 0.2, z + dz + 0.2, wood, 'fblrt', 0); for (const [a, b] of [[-1, -1], [1, 1], [1, -1], [-1, 1]]) F.box(n, x + dx + a * 0.17 - 0.02, x + dx + a * 0.17 + 0.02, 0.14, 0.56, z + dz + b * 0.17 - 0.02, z + dz + b * 0.17 + 0.02, dark, 'fblr', 0); const h = dx ? [dx + Math.sign(dx) * 0.18, 0, 0.02, 0.2] : [0, dz + Math.sign(dz) * 0.18, 0.2, 0.02]; F.box(n, x + h[0] - h[2], x + h[0] + h[2], 0.61, 1.05, z + h[1] - h[3], z + h[1] + h[3], wood, 'fblrt', 0); }
    site.post(x, z, 0.5); };
  for (const [x, z] of [[x0 + 2.2, z1 - 2.2], [x0 + 2.2, z1 - 5.6], [-3.1, cz + 2.6], [0.2, cz + 3.0], [3.3, cz + 2.4], [-3.1, cz - 1.2], [0.4, cz - 0.6], [3.4, cz - 1.4], [x1 - 2.1, z1 - 6.2], [x0 + 2.2, z1 - 9]]) table(x, z);
  const leaf = [C('#3f7a35'), C('#558f3c'), C('#356b33')];
  const pot = (x, z, h) => { cyl(n, F, x, z, 0.2, 0.28, 0, 0.42, C('#a4553a'), { seg: 8, top: true }); for (let k = 0; k < 9; k++) { const a = k * 2.4, b = 0.5 + (k % 3) * 0.16, m = F.p(x + Math.cos(a) * b * 0.55, h * (0.75 + (k % 2) * 0.2), z + Math.sin(a) * b * 0.55), e = F.p(x + Math.cos(a) * b, h * (0.55 + (k % 3) * 0.12), z + Math.sin(a) * b), c = F.p(x, 0.42, z), s = F.p(x + Math.cos(a + 0.9) * b * 0.6, h * 0.72, z + Math.sin(a + 0.9) * b * 0.6), B = site.N('awn'); fan(B, [c, m, s], leaf[k % 3]); fan(B, [m, e, s], leaf[(k + 1) % 3]); } site.post(x, z, 0.3); };
  pot(x0 + W * 0.27 + 0.7, z1 + 0.5, 1.7); pot(x0 + W * 0.73 - 0.6, z1 + 0.5, 1.9); pot(x0 - 0.5, z1 - 0.3, 1.5);
  { // 修剪過的矮樹籬：一長條凹凸不平的面
    const B = site.K('awn'), m = 13, xa = s0 - 0.05, xb = s0 + 4.15, za = z1 + 0.35, zb = z1 + 1.15, rnd = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v) - 0.5; };
    const prof = [[zb, -0.2], [zb + 0.05, 0.42], [zb - 0.1, 0.84], [(za + zb) / 2, 0.98], [za + 0.1, 0.84], [za, 0.3]];
    const pt = (i, k) => F.p(xa + (xb - xa) * i / m + (i && i < m ? rnd(i, k) * 0.14 : 0), prof[k][1] + (k ? rnd(i, k + 9) * 0.16 : 0), prof[k][0] + rnd(i, k + 20) * 0.13);
    for (let i = 0; i < m; i++) for (let k = 0; k < prof.length - 1; k++) { const c = leaf[Math.floor((rnd(i, k + 40) + 0.5) * 2.99)], d = shade(c, 0.88 + (rnd(k, i + 50) + 0.5) * 0.24), a = pt(i, k), b = pt(i + 1, k), e = pt(i + 1, k + 1), f = pt(i, k + 1); if ((i + k) & 1) { fan(B, [a, b, e], d); fan(B, [a, e, f], shade(d, 1.12)); } else { fan(B, [a, b, f], shade(d, 1.1)); fan(B, [b, e, f], d); } }
    for (const i of [0, m]) { const q = prof.map((_, k) => pt(i, k)); fan(B, i ? q : q.reverse(), leaf[2]); }
  }
  site.solid(s0 - 0.1, s0 + 4.2, z1 + 0.35, z1 + 1.15);
}
