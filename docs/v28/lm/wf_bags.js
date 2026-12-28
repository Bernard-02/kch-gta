// 河濱檔口 N1（照 2024 年 2 月的夜景 wf_stall_bags_2024）：深藍色折疊帳篷 3.6 × 3.6 公尺（頂 3.4、簷 2.2），四周掛滿包包、項鍊、圍巾、小吊飾，
// 兩張桌子擺飾品、帽子，裡面一塊掛滿東西的背板。正面中間留一個 1.1 公尺寬的缺口，人走得進去。
// 場地是一個點：原點在帳篷正中間的地面，+z 是正面。
import { shade, fan, cyl, rod, lathe, box, WHITE } from '../lmkit.js';
import { begin, H, rnd, LAMP, INK, canvasRoof, hem, line, card, tub, crate, foldTable, stool, turn, hat, bag, bulb, plate } from './wf_parts.js';

export default function build(site, kit) {
  const T = begin(site, kit), { F, A, a, s, art } = T, navy = H('#1e2450', 1.25), R = 1.8, EY = 2.32, blk = H('#26272b', 1.2), steel = H('#b4babd'), white = H('#f1f2ee');
  const put = (G, x0, x1, y0, y1, z, uv, k = 1.3) => card(s, G, x0, x1, y0, y1, z, uv, k);
  // 帳篷
  canvasRoof(A, F, { x0: -R, x1: R, z0: -R, z1: R, y: EY, top: 3.38, cols: 4, rows: 4, col: navy, inn: H('#151a3c', 1.4), prof: (t) => 0.55 * t + 0.45 * t * t, sag: 0.05, seam: 0.07 }); cyl(A, F, 0, 0, 0.05, 0.02, 3.36, 3.46, navy, { seg: 6, m: 0 });
  for (const [ax, az, bx, bz] of [[-R, R, R, R], [R, R, R, -R], [R, -R, -R, -R], [-R, -R, -R, R]]) hem(A, line(F, [ax, EY, az], [bx, EY, bz], 6), 0.16, navy, { wave: 0.03, k: 0.95 });
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const X = x * (R - 0.06), Z = z * (R - 0.06); box(A, F, X - 0.024, X + 0.024, 0, EY, Z - 0.024, Z + 0.024, blk, 'fblr', 0); box(a, F, X - 0.08, X + 0.08, 0, 0.03, Z - 0.08, Z + 0.08, blk, 'fblrt', 0); site.post(X, Z, 0.1); }
  const RL = 2.2, E = R - 0.06; for (const [ax, az, bx, bz] of [[-E, E, E, E], [E, E, E, -E], [E, -E, -E, -E], [-E, -E, -E, E]]) rod(a, F.p(ax, RL, az), F.p(bx, RL, bz), 0.016, 0.016, blk, { seg: 4 });
  for (const [x, z] of [[-0.75, 0.9], [0.75, 0.9], [0, -0.6]]) { rod(a, F.p(x, 2.6, z), F.p(x, 2.14, z), 0.006, 0.006, INK, { seg: 3 }); cyl(a, F, x, z, 0.12, 0.05, 2.08, 2.14, white, { seg: 7, m: 0 }); cyl(a, F, x, z, 0.05, 0.11, 2.0, 2.08, LAMP, { seg: 7, m: 0, bottom: true }); }

  // 四面各自的座標（x 往右、z 朝外）：0 正面、1 右、2 後、3 左
  const side = [0, 1, 2, 3].map((k) => turn(F, [0, E, 0, -E][k], [E, 0, -E, 0][k], k * Math.PI / 2)), C = (c, k = 1.45) => H(c, k);
  // 右邊：一大排黑色、咖啡色的包，兩層
  const dark = ['#1f1f23', '#3a2a22', '#26272b', '#5a3a26', '#1f1f23', '#2c3a2c', '#4a2430'];
  for (let i = 0; i < 9; i++) bag(i % 3 ? a : A, s, side[1], -1.45 + i * 0.36, RL, 0.02 + 0.05 * (i % 2), 0.32, 0.34 + 0.05 * (i % 3), 0.16, C(dark[i % 7], 1.35), { st: 0.16 + 0.08 * (i % 2), flap: i % 2 ? C(['#6a4a30', '#2f3338', '#7a2a2a'][i % 3], 1.3) : null, uv: i % 4 === 2 ? art.beads : null });
  for (let i = 0; i < 6; i++) bag(a, s, side[1], -1.2 + i * 0.46, 1.62, -0.05, 0.3, 0.3, 0.13, C(['#c98a3c', '#7a1f2a', '#2f6f6a', '#d9b469', '#3a3f7a', '#b5482c'][i]), { st: 0.12, uv: i % 2 ? art.batik : art.weave }); rod(a, side[1].p(-1.55, 1.62, -0.05), side[1].p(1.55, 1.62, -0.05), 0.01, 0.01, blk, { seg: 3 });
  // 左邊：項鍊、珠串、圍巾
  for (let i = 0; i < 17; i++) { const G = side[3], x = -1.48 + i * 0.185, h = 0.4 + 0.24 * rnd(i, 3); if (i % 4 === 3) { hem(a, [G.p(x - 0.09, RL, 0), G.p(x + 0.1, RL, 0)], 0.85, C(['#e2487f', '#2f9b9b', '#f2b81d', '#7b3fa0'][(i >> 2) % 4])); } else { const u = art.beads, q = (i % 5) * 0.2, w = u[2] - u[0]; put(G, x - 0.028, x + 0.028, RL - h, RL, 0.01, [u[0] + w * q, u[1], u[0] + w * (q + 0.19), u[3]], 1.4); lathe(a, G, x, 0, [[0.012, RL - h - 0.07], [0.036, RL - h - 0.035], [0.01, RL - h]], C(['#2f9b9b', '#d8362a', '#f2b81d', '#e9e4d4'][i % 4]), { seg: 5 }); } }
  for (let i = 0; i < 6; i++) bag(a, s, side[3], -1.2 + i * 0.48, 1.5, -0.12, 0.3, 0.32, 0.13, C(['#2f74c8', '#e6c987', '#c8322a', '#2e7d55', '#f0a02c', '#5a3a7a'][i]), { st: 0.12, uv: [art.weave, art.beads, art.batik][i % 3] }); rod(a, side[3].p(-1.55, 1.5, -0.12), side[3].p(1.55, 1.5, -0.12), 0.01, 0.01, blk, { seg: 3 });
  // 後面：背板掛滿包包、帽子（兩面都有東西）
  box(A, side[2], -1.62, 1.62, 0.55, 2.12, -0.1, -0.07, C('#3a3f66', 1.2), 'fblrt', 0); for (let i = 0; i < 8; i++) bag(a, s, side[2], -1.4 + i * 0.4, 2.02 - 0.03 * (i % 2), 0.0, 0.34, 0.36, 0.12, C(['#d9b469', '#7a1f2a', '#2f74c8', '#e2487f', '#2e7d55', '#f0a02c', '#5a3a7a', '#c9702b'][i]), { st: 0.13, uv: [art.weave, art.batik, art.tee[0], art.beads][i % 4] }); for (let i = 0; i < 7; i++) bag(a, s, side[2], -1.25 + i * 0.42, 1.32, 0.0, 0.32, 0.32, 0.12, C(['#2c3a2c', '#c8322a', '#e6c987', '#1f1f23', '#d98a34', '#2f9b9b', '#8a5a34'][i]), { st: 0.12, flap: i % 2 ? C('#d9b469') : null, uv: i % 2 ? null : art.batik });
  { const G = turn(F, 0, -E + 0.1, 0); for (let i = 0; i < 7; i++) bag(a, s, G, -1.3 + i * 0.43, 2.02, 0.07, 0.34, 0.34, 0.13, C(['#e6c987', '#c8322a', '#2f6f6a', '#f2b81d', '#3a3f7a', '#e2487f', '#8a5a34'][i]), { st: 0.12, uv: [art.weave, art.tee[1], art.batik, null][i % 4], flap: i % 4 === 3 ? C('#7a1f2a') : null }); put(G, -1.5, -0.55, 0.78, 1.42, 0.02, art.board); put(G, 0.55, 1.5, 0.78, 1.42, 0.02, art.board); for (let i = 0; i < 4; i++) put(G, -0.42 + i * 0.22, -0.24 + i * 0.22, 0.95, 1.4, 0.02, art.beads); }
  // 正面：簷下兩側的包包和小吊飾，中間留空讓人進去
  for (const q of [-1, 1]) { for (let i = 0; i < 3; i++) bag(q > 0 && !i ? A : a, s, side[0], q * (1.45 - i * 0.33), RL, 0.02, 0.29, 0.32, 0.13, C([['#e2487f', '#2f9b9b', '#d9b469'], ['#f2b81d', '#7a1f2a', '#2f74c8']][q > 0 ? 1 : 0][i]), { st: 0.14 + 0.06 * (i % 2), uv: [art.batik, art.weave, art.tee[q > 0 ? 0 : 1]][i] }); }
  for (let i = 0; i < 9; i++) { const x = -0.56 + i * 0.14, h = 0.08 + 0.04 * (i % 3), y = RL - h, c = C(['#d8362a', '#f2b81d', '#2e9b48', '#2f74c8', '#e2487f', '#7b3fa0'][i % 6], 1.6); rod(a, side[0].p(x, RL, 0), side[0].p(x, y, 0), 0.004, 0.004, steel, { seg: 3 }); if (i % 3 === 0) bulb(a, side[0], x, y - 0.035, 0, 0.035, c); else if (i % 3 === 1) box(a, side[0], x - 0.028, x + 0.028, y - 0.06, y, -0.01, 0.01, c, 'fblr', 0); else fan(a, [side[0].p(x, y - 0.07, 0.004), side[0].p(x + 0.035, y - 0.02, 0.004), side[0].p(x, y, 0.004), side[0].p(x - 0.035, y - 0.02, 0.004)], c); }

  // 前面兩張桌子：一盤一盤的飾品、帽子、小錢包
  for (const q of [-1, 1]) {
    const x0 = q < 0 ? -1.72 : 0.58, x1 = x0 + 1.14, y = 0.76; foldTable(A, F, x0, x1, 0.95, 1.62, y, q < 0 ? C('#c8322a') : C('#2f3f7a')); hem(a, line(F, [x0, y, 1.63], [x1, y, 1.63], 6), 0.28, q < 0 ? C('#c8322a') : C('#2f3f7a'), { wave: 0.02 });
    for (let i = 0; i < 6; i++) { const cx = x0 + 0.2 + (i % 3) * 0.37, cz = 1.45 - ((i / 3) | 0) * 0.33; box(a, F, cx - 0.16, cx + 0.16, y, y + 0.03, cz - 0.14, cz + 0.14, white, 'fblrt', 0); if ((i + (q > 0 ? 1 : 0)) % 2) for (let j = 0; j < 8; j++) { const u = cx - 0.115 + (j % 4) * 0.076, v = cz - 0.06 + ((j / 4) | 0) * 0.12; box(a, F, u - 0.026, u + 0.026, y + 0.03, y + 0.055, v - 0.035, v + 0.035, C(['#e2487f', '#2f9b9b', '#f2b81d', '#7b3fa0', '#d8362a', '#2e9b48'][(i * 3 + j) % 6], 1.6), 'flrt', 0); } else { const u = [art.board, art.beads][(i >> 1) % 2]; fan(s, [F.p(cx - 0.14, y + 0.036, cz + 0.12), F.p(cx + 0.14, y + 0.036, cz + 0.12), F.p(cx + 0.14, y + 0.036, cz - 0.12), F.p(cx - 0.14, y + 0.036, cz - 0.12)], WHITE, 1.3, [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]]); } }
    site.solid(x0, x1, 0.95, 1.66);
  }
  for (let i = 0; i < 4; i++) hat(a, F, 1.2, 0.79 + i * 0.05, 1.1, 0.19, C(['#e6c987', '#d9b469', '#efd9a4'][i % 3]), C(['#d8362a', '#1f1f24', '#2f74c8'][i % 3]));
  // 右後方的長桌、桌下的箱子、凳子
  foldTable(A, F, -1.45, 1.45, -1.5, -0.98, 0.72, C('#6a4a7a')); for (let i = 0; i < 9; i++) { const x = -1.3 + i * 0.32; if (i % 3 === 0) hat(a, F, x, 0.72, -1.24, 0.17, C(['#e6c987', '#c8322a', '#2f3f7a'][i / 3]), C('#f2b81d')); else if (i % 3 === 1) box(a, F, x - 0.12, x + 0.12, 0.72, 0.86, -1.4, -1.1, C(['#e2487f', '#2f9b9b', '#f0a02c'][(i / 3) | 0]), 'fblrt', 0); else for (let j = 0; j < 4; j++) box(a, F, x - 0.13, x + 0.13, 0.72 + j * 0.04, 0.755 + j * 0.04, -1.38, -1.1, C(['#7a1f2a', '#d9b469', '#2f6f6a', '#c9702b'][j]), 'fblrt', 0); }
  crate(a, F, -1.6, -1.05, 0, 0.34, 1.05, 1.5, C('#2f6fb0')); crate(a, F, 0.75, 1.25, 0, 0.34, 1.05, 1.5, C('#7cb342')); box(a, F, -1.3, -0.75, 0, 0.42, -1.42, -1.05, C('#b98c5c'), 'fblrt', 0); box(a, F, 0.7, 1.3, 0, 0.38, -1.42, -1.05, C('#a87a4a'), 'fblrt', 0); stool(a, F, -1.15, -0.4, 0.16, 0.45, C('#d23a2c'), steel);
  site.solid(-1.45, 1.45, -1.72, -0.98); site.seg(-E, -E, -E, E); site.seg(E, -E, E, E); site.post(-1.15, -0.4, 0.18);
  T.end();
}
