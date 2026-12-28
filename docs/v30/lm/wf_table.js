// 河濱的小攤 D1：一張白色折疊桌、兩張紫色摺椅，賣泡泡水玩具和發光風車（一束插在架子上的彩色風車），旁邊一個小燈箱（只有圖案）。
// 場地是一個點：原點在桌子正中間的地面，+z 朝河（顧客那一面）。參考：2024 年 2 月夜景裡的折疊桌攤（白桌、紫色摺椅）。
import { shade, fan, cyl, rod, box, WHITE } from '../lmkit.js';
import { begin, H, rnd, LAMP, INK, hem, line, card, bottle, can, crate, tub, bulb, wire, foldTable, turn } from './wf_parts.js';
const TAU = Math.PI * 2, NEON = [['#ff2348', 1.75], ['#ffc60f', 1.8], ['#22c464', 1.7], ['#1f94ff', 1.75], ['#b02fff', 1.75], ['#ff7a0f', 1.8]].map(([c, k]) => H(c, k));

export default function build(site, kit) {
  const T = begin(site, kit), { F, A, a, s, art } = T, white = H('#f4f4f2', 1.55), purple = H('#6b3fa8'), purpleL = H('#8455c4'), steel = H('#a9afb3'), TY = 0.74;
  // 桌子＋桌布前緣的小燈串
  foldTable(A, F, -0.95, 0.95, -0.4, 0.4, TY, white); hem(a, line(F, [-0.95, TY - 0.045, 0.405], [0.95, TY - 0.045, 0.405], 14), 0.1, white, { wave: 0.05, cols: [purpleL, H('#f2b81d'), H('#e2487f')] });
  { const p = wire(a, F, [-0.93, TY - 0.02, 0.43], [0.93, TY - 0.02, 0.43], 12, 0.03, 0.006); for (let i = 1; i < 12; i++) bulb(a, F, p[i][0], p[i][1] - 0.03, p[i][2], 0.024, i % 2 ? NEON[i % 6] : LAMP); }

  // 一支風車：g 風車朝的座標系、(x, y, z) 輪心、r 大小、foot 桿子插在哪（世界座標）
  const pin = (B, g, x, y, z, r, foot, k) => {
    const c = g.p(x, y, z), n = 4; rod(a, foot, g.p(x, y, z - 0.012), 0.006, 0.006, white, { seg: 3 });
    for (let i = 0; i < n; i++) { const t = (i / n) * TAU + k * 0.7, P = (d, rr, zz) => g.p(x + Math.cos(t + d) * rr, y + Math.sin(t + d) * rr, z + zz), col = NEON[(i * (k % 2 ? 1 : 2) + k) % 6], q = [c, P(0, r, 0), P(0.62, r * 0.98, 0.035)]; fan(B, q, col, 1.05); fan(B, q.slice().reverse(), col, 0.7); fan(B, [c, P(0.62, r * 0.98, 0.035), P(1.0, r * 0.62, 0.05)], shade(col, 0.72), 1); }
    bulb(a, g, x, y, z + 0.045, 0.018, LAMP);
  };
  // 立在桌子左邊的風車架：一根桿子、上面一截草束，風車插滿一圈
  { const x = -1.38, z = 0.12; can(a, F, x, 0, z, 0.22, 0.05, INK, INK, 8); cyl(A, F, x, z, 0.022, 0.022, 0.05, 1.3, H('#c9a15c'), { seg: 5, m: 0 }); cyl(A, F, x, z, 0.1, 0.12, 1.22, 1.88, H('#d9b469'), { seg: 9, m: 0, k0: 0.8, top: true }); for (const y of [1.34, 1.74]) cyl(a, F, x, z, 0.124, 0.124, y, y + 0.03, H('#d8362a'), { seg: 9, m: 0 });
    for (let i = 0; i < 17; i++) { const lv = i % 3, g0 = i * 2.4, up = [0.16, 0.24, 0.3][lv], d = [0.34, 0.3, 0.24][lv], y = 1.3 + lv * 0.24, G = turn(F, x, z, g0); pin(A, G, 0, y + up, d, 0.135, G.p(0, y, 0.08), i); }
    pin(A, turn(F, x, z, 0.1), 0, 2.14, 0.05, 0.17, F.p(x, 1.85, z), 3); }
  // 桌上右後方：鐵網架插著一排風車
  { for (const x of [0.12, 0.9]) rod(a, F.p(x, TY, -0.3), F.p(x, TY + 0.5, -0.32), 0.009, 0.009, steel, { seg: 3 }); for (const y of [0.12, 0.3, 0.48]) rod(a, F.p(0.12, TY + y, -0.31), F.p(0.9, TY + y, -0.31), 0.008, 0.008, steel, { seg: 3 }); for (let i = 0; i < 7; i++) { const x = 0.16 + i * 0.118, y = TY + 0.36 + 0.2 * (i % 2); pin(a, F, x, y, -0.26, 0.095, F.p(x, TY + 0.02, -0.3), i + 2); } }
  // 泡泡水：一整盤彩色小瓶（白蓋子）、泡泡棒、泡泡槍、發光棒、發光球、兔耳髮箍
  box(a, F, -0.9, -0.24, TY, TY + 0.045, -0.02, 0.34, H('#2f74c8'), 'fblrt', 0); for (let i = 0; i < 15; i++) { const x = -0.84 + (i % 5) * 0.135, z = 0.28 - ((i / 5) | 0) * 0.12; cyl(a, F, x, z, 0.036, 0.036, TY + 0.045, TY + 0.17, NEON[(i * 2 + ((i / 5) | 0)) % 6], { seg: 6, m: 0, k0: 0.75 }); can(a, F, x, TY + 0.17, z, 0.03, 0.035, white, white, 5); }
  for (let i = 0; i < 7; i++) { const x = -0.86 + i * 0.1; cyl(a, F, x, -0.24, 0.024, 0.024, TY, TY + 0.36, NEON[(i + 1) % 6], { seg: 5, m: 0, k0: 0.7 }); cyl(a, F, x, -0.24, 0.032, 0.02, TY + 0.36, TY + 0.43, NEON[(i + 4) % 6], { seg: 5, m: 0, top: true }); } // 長條泡泡棒
  for (let i = 0; i < 4; i++) { const g = turn(F, -0.1 + i * 0.2, 0.2 + 0.05 * (i % 2), 0.5), c = NEON[(i * 2 + 1) % 6], y = TY + 0.05; g.box(a, -0.045, 0.045, y, y + 0.09, -0.1, 0.1, c, 'fblrt', 0); g.box(a, -0.03, 0.03, TY, y, -0.08, -0.03, shade(c, 0.7), 'fblr', 0); rod(a, g.p(0, y + 0.05, 0.1), g.p(0, y + 0.05, 0.15), 0.04, 0.05, white, { seg: 6 }); can(a, g, 0, y + 0.09, -0.02, 0.026, 0.07, NEON[(i + 3) % 6], white, 5); }
  can(a, F, 0.8, TY, 0.2, 0.06, 0.12, INK, INK, 7); for (let i = 0; i < 8; i++) { const t = i * 0.785; rod(a, F.p(0.8 + Math.cos(t) * 0.03, TY + 0.08, 0.2 + Math.sin(t) * 0.03), F.p(0.8 + Math.cos(t) * 0.1, TY + 0.36, 0.2 + Math.sin(t) * 0.1), 0.009, 0.009, NEON[i % 6], { seg: 3 }); }
  for (let i = 0; i < 6; i++) bulb(a, F, 0.02 + (i % 3) * 0.105, TY + 0.055, -0.02 - (i > 2 ? 0.1 : 0), 0.05, NEON[(i * 5 + 1) % 6]);

  // 兩張紫色摺椅
  for (const [x, z, g0] of [[-0.45, -0.85, 0.15], [0.42, -0.9, -0.25]]) {
    const G = turn(F, x, z, g0), w = 0.2; G.box(A, -w, w, 0.43, 0.465, -0.18, 0.2, purple, 'fblrtd', 0); const P = (u, y, d) => G.p(u, y, d), B0 = [P(-w, 0.6, -0.24), P(w, 0.6, -0.24), P(w, 0.86, -0.3), P(-w, 0.86, -0.3)]; fan(A, B0, purpleL); fan(A, B0.map((p) => [p[0] - G.nx * 0.025, p[1], p[2] - G.nz * 0.025]).reverse(), purple, 0.8);
    for (const q of [-1, 1]) { rod(a, P(q * w, 0, 0.24), P(q * w, 0.88, -0.31), 0.013, 0.013, steel, { seg: 4 }); rod(a, P(q * (w - 0.02), 0, -0.26), P(q * (w - 0.02), 0.45, 0.16), 0.013, 0.013, steel, { seg: 4 }); } rod(a, P(-w, 0.12, 0.165), P(w, 0.12, 0.165), 0.01, 0.01, steel, { seg: 3 });
    site.post(x, z, 0.26);
  }
  // 小燈箱（圖案：泡泡）、後面的紙箱和籃子
  { const g = turn(F, 1.4, 0.1, -0.12); for (const q of [-0.2, 0.2]) for (const z of [-0.08, 0.08]) g.box(a, q - 0.015, q + 0.015, 0, 0.42, z - 0.015, z + 0.015, INK, 'fblr', 0); g.box(A, -0.29, 0.29, 0.4, 1.2, -0.12, 0.12, INK, 'fblrtd', 0); card(s, g, -0.26, 0.26, 0.43, 0.95, 0.132, art.bubble, 1.9, false); g.box(a, -0.26, 0.26, 0.98, 1.17, 0.12, 0.13, NEON[1], 'f', 0); const h = turn(F, 1.4, 0.1, Math.PI - 0.12); card(s, h, -0.26, 0.26, 0.43, 0.95, 0.132, art.bubble, 1.7, false); h.box(a, -0.26, 0.26, 0.98, 1.17, 0.12, 0.13, NEON[4], 'f', 0); pin(a, g, -0.14, 1.36, 0.02, 0.13, g.p(-0.14, 1.18, 0), 1); pin(a, g, 0.14, 1.4, 0.02, 0.13, g.p(0.14, 1.18, 0), 4); }
  box(a, F, 0.95, 1.4, 0, 0.34, -1.0, -0.62, H('#b98c5c'), 'fblrt', 0); crate(a, F, -1.35, -0.85, 0, 0.32, -0.75, -0.4, H('#e2487f'), H('#ffd21f', 1.6)); tub(a, F, -0.55, 0, 0.0, 0.14, 0.26, H('#2f9b9b'), white); tub(a, F, 0.4, 0, 0.02, 0.15, 0.3, H('#f2b81d'), white);
  site.solid(-0.97, 0.97, -0.42, 0.44); site.post(-1.38, 0.12, 0.25); site.solid(1.1, 1.7, -0.05, 0.25); site.solid(0.95, 1.4, -1.0, -0.62); site.solid(-1.35, -0.85, -0.75, -0.4);
  T.end();
}
