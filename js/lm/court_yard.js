// 舊法庭前庭和東側草地（使用者 2026-12-28 附兩張街景：「靠近舊法庭這邊，也不對喔…舊法庭是這樣喔…那個紀念碑的四周應該是空的才對」）：
// 人行道邊一根根麻石矮墩、修平的樹籬、綠色金箍高燈柱、「SARAWAK MAJU MAKMUR」立體字（旁邊的州徽不做）、蒲公英裝飾燈、「i」遊客中心牌、
// 草地裡的石板小路和矮燈、前庭轉角的大陶甕、右翼前面的白色矮花台和解說牌。前庭的石板、馬路上的波浪石磚、草地、大樹在 tools/build_map.py、build_paving.py。
// 位置、尺寸照 Google 街景 2026-01 量的（/home/claude/refs/v35/NOTES_MB.md 的 C1～C3）。座標是資料座標 [東, 北]。紀念碑四周 6 公尺內什麼都不放。
import { C, Frame, rod, fan, shade, WHITE, PARTS, partUV, cyl, box, lathe, disc, panel } from '../lmkit.js';
import { ball } from './cat_column.js';
import { ground, leaf } from './bazaar_median.js';

const TAU = Math.PI * 2, rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 2.9) * 43758.5453; return v - Math.floor(v); };
// 人行道的路緣石線（跟 build_roads.py 算出來的一樣；墩子從這裡往裡面縮 0.5 公尺）
const KERB = [[-466.9, 36.8], [-461.9, 33.07], [-456.46, 29.07], [-447.75, 22.4], [-446.8, 20.9], [-446.55, 19.83], [-445.1, 16.9], [-445.0, 12.46], [-475.24, -46.94]];
// 樹籬的中線、寬、高
const HEDGES = [
  [[[-470.0, 34.5], [-468.0, 33.0]], 1.2, 0.8], [[[-467.4, 32.5], [-455.0, 23.3]], 1.2, 0.8], [[[-454.0, 22.6], [-450.4, 19.9]], 1.2, 0.8], [[[-450.0, 19.3], [-448.8, 14.8]], 1.1, 0.8],
  [[[-449.4, 11.4], [-453.6, 3.1]], 1.2, 0.8], [[[-454.6, 1.1], [-463.6, -16.7]], 1.2, 0.8], [[[-464.6, -18.6], [-475.2, -39.6]], 1.2, 0.8], [[[-471.6, 34.9], [-474.6, 31.0]], 1.1, 0.7],
];
const GREENS = [[-454.45, 22.95], [-469.1, 34.0], [-449.0, 9.0], [-488.4, 45.6]];
const BLOWS = [[-453.2, 20.5, 0.1], [-455.6, 18.9, -0.12], [-462.8, 24.1, 0.2]];
const PATH = [[-474.2, 29.0], [-470.4, 24.4], [-464.6, 21.4], [-458.8, 18.6], [-455.4, 14.4], [-456.6, 9.2], [-461.0, 3.6], [-464.4, -4.0], [-466.6, -12.2], [-470.8, -20.0], [-477.2, -26.4], [-483.0, -31.2]];

// 有襯線的古典大寫字母，字高 1。粗細不一的筆畫拆成一塊塊多邊形 [[x, y]…]，兩端加襯線
const st = (x0, x1, a = 1, b = 1) => [[[x0, 0], [x1, 0], [x1, 1], [x0, 1]], ...(b ? [[[x0 - 0.075, 0], [x1 + 0.075, 0], [x1 + 0.075, 0.05], [x0 - 0.075, 0.05]]] : []), ...(a ? [[[x0 - 0.075, 0.95], [x1 + 0.075, 0.95], [x1 + 0.075, 1], [x0 - 0.075, 1]]] : [])];
const band = (pts, ws) => { const L = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), w = ws[i] / 2; return [[p[0] + dy / l * w, p[1] - dx / l * w], [p[0] - dy / l * w, p[1] + dx / l * w]]; }); return pts.slice(1).map((_, i) => [L[i][0], L[i + 1][0], L[i + 1][1], L[i][1]]); };
const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const sf = (x0, x1, y) => [[x0, y], [x1, y], [x1, y + 0.05], [x0, y + 0.05]];
const SERIF = {
  A: [0.98, [[[0.09, 0], [0.16, 0], [0.5, 1], [0.41, 1]], [[0.71, 0], [0.9, 0], [0.55, 1], [0.38, 1]], [[0.23, 0.32], [0.72, 0.32], [0.7, 0.385], [0.25, 0.385]], sf(0, 0.27, 0), sf(0.62, 0.98, 0)]],
  R: [0.93, [...st(0.12, 0.29), ...band([[0.27, 0.965], ...arc(0.42, 0.73, 0.2, 0.235, 90, -90, 9), [0.27, 0.495]], [0.07, 0.07, 0.09, 0.12, 0.15, 0.165, 0.165, 0.15, 0.12, 0.09, 0.07, 0.07]), [[0.36, 0.5], [0.52, 0.5], [0.95, 0], [0.72, 0]], sf(0.68, 0.97, 0)]],
  K: [0.95, [...st(0.12, 0.29), [[0.27, 0.41], [0.36, 0.41], [0.82, 1], [0.72, 1]], [[0.36, 0.5], [0.5, 0.62], [0.95, 0], [0.72, 0]], sf(0.64, 0.92, 0.95), sf(0.66, 0.99, 0)]],
  W: [1.36, [[[0.42, 0], [0.5, 0], [0.24, 1], [0.05, 1]], [[0.42, 0], [0.49, 0], [0.76, 1], [0.68, 1]], [[0.95, 0], [1.03, 0], [0.8, 1], [0.61, 1]], [[0.95, 0], [1.02, 0], [1.31, 1], [1.23, 1]], sf(0, 0.32, 0.95), sf(0.54, 0.86, 0.95), sf(1.14, 1.38, 0.95)]],
  M: [1.2, [[[0.1, 0], [0.165, 0], [0.24, 1], [0.15, 1]], [[0.55, 0], [0.63, 0], [0.34, 1], [0.15, 1]], [[0.55, 0], [0.62, 0], [1.0, 1], [0.92, 1]], [[0.91, 0], [1.09, 0], [1.03, 1], [0.86, 1]], sf(0.01, 0.26, 0), sf(0.83, 1.18, 0), sf(0.06, 0.26, 0.95), sf(0.92, 1.12, 0.95)]],
  J: [0.42, [[[0.17, 0.08], [0.34, 0.08], [0.34, 1], [0.17, 1]], sf(0.09, 0.42, 0.95), ...band([[0.255, 0.1], [0.23, -0.06], [0.14, -0.17], [0.02, -0.2]], [0.17, 0.14, 0.09, 0.05])]],
  U: [0.98, [[[0.12, 0.3], [0.29, 0.3], [0.29, 1], [0.12, 1]], [[0.79, 0.3], [0.86, 0.3], [0.86, 1], [0.79, 1]], ...band(arc(0.515, 0.3, 0.31, 0.26, 180, 360, 10), [0.17, 0.165, 0.15, 0.13, 0.11, 0.1, 0.09, 0.08, 0.07, 0.07, 0.07]), sf(0.04, 0.37, 0.95), sf(0.71, 0.94, 0.95)]],
  S: [0.62, [...band([[0.53, 0.8], [0.44, 0.92], [0.32, 0.965], [0.2, 0.92], [0.13, 0.8], [0.15, 0.68], [0.27, 0.57], [0.41, 0.47], [0.5, 0.35], [0.49, 0.18], [0.39, 0.07], [0.25, 0.035], [0.13, 0.09], [0.06, 0.22]], [0.05, 0.06, 0.07, 0.09, 0.13, 0.15, 0.17, 0.17, 0.15, 0.13, 0.09, 0.07, 0.06, 0.05]), [[0.5, 0.74], [0.56, 0.74], [0.56, 0.98], [0.52, 0.98]], [[0.03, 0.02], [0.07, 0.02], [0.09, 0.28], [0.03, 0.28]]]],
};
const BLOCK = {   // 「i ♥ KCH」的粗方體
  K: [0.82, [[[0, 0], [0.24, 0], [0.24, 1], [0, 1]], [[0.2, 0.4], [0.32, 0.36], [0.8, 1], [0.52, 1]], [[0.28, 0.52], [0.44, 0.66], [0.84, 0], [0.55, 0]]]],
  C: [0.8, [...band(arc(0.42, 0.5, 0.3, 0.38, 45, 315, 14), Array(15).fill(0.24))]],
  H: [0.8, [[[0, 0], [0.24, 0], [0.24, 1], [0, 1]], [[0.56, 0], [0.8, 0], [0.8, 1], [0.56, 1]], [[0.2, 0.39], [0.6, 0.39], [0.6, 0.61], [0.2, 0.61]]]],
  i: [0.26, [[[0, 0], [0.26, 0], [0.26, 0.68], [0, 0.68]], [[0, 0.77], [0.26, 0.77], [0.26, 1], [0, 1]]]],
};
const HEART = (() => { const P = []; for (let i = 0; i < 28; i++) { const t = -TAU * i / 28; P.push([0.5 + Math.sin(t) ** 3 * 0.5, 0.52 + (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 33]); } return P; })();

// 修平的樹籬：小葉子貼圖鋪滿的方塊，表面再貼一層小葉片，看近的時候不是一塊平板。hedge([[起點, 終點], 寬, 高], 編號, soft)（海唇街河邊那一排也用，在 bazaar_median.js）
export function hedger(kit) {
  const { w, V, K, N } = ground(kit), hg = C('#5b8a2c'), hgT = C('#79a83a');
  return ([[a, b], W, H], id, soft) => {   // soft：圓圓的、偏黃的矮樹（沒有修成方的）
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, P = (s, o, h) => V(a[0] + ux * s - uy * o, a[1] + uy * s + ux * o, h), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    const m = Math.max(2, Math.round(L / 0.3)), prof = soft ? [[-0.46, 0], [-0.5, 0.4], [-0.48, 0.68], [-0.36, 0.9], [-0.13, 1], [0.13, 1], [0.36, 0.9], [0.48, 0.68], [0.5, 0.4], [0.46, 0]] : [[-0.5, 0], [-0.5, 0.33], [-0.5, 0.66], [-0.47, 0.97], [-0.16, 1], [0.16, 1], [0.47, 0.97], [0.5, 0.66], [0.5, 0.33], [0.5, 0]], amp = soft ? 0.11 : 0.035, TN = soft ? { r: 1.35, g: 1.22, b: 0.9 } : WHITE;
    const G = []; for (let i = 0; i <= m; i++) G.push(prof.map(([o, h], j) => { const n = amp * (rnd(id * 31 + i, j) - 0.5) * 2; return P(L * i / m, o * W + (Math.abs(o) > 0.4 ? n : 0), h * H + (h > 0.9 ? n * 0.8 : 0)); }));
    const Q = K(mx, my, 'hedge'), LF = N(mx, my, 'awn'), run = [0]; prof.forEach(([o, h], j) => { if (j) run.push(run[j - 1] + Math.hypot((o - prof[j - 1][0]) * W, (h - prof[j - 1][1]) * H)); });
    const uv = (i, j) => [(L * i / m) / 0.8, run[j] / 0.8];
    for (let i = 0; i < m; i++) for (let j = 0; j < 9; j++) { const top = j > 2 && j < 6, k = top ? 1.12 : j === 0 || j === 8 ? 0.62 : j === 1 || j === 7 ? 0.8 : 0.95, k0 = j === 0 ? 0.42 : k, k1 = j === 8 ? 0.42 : k; fan(Q, [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], TN, [k0, k0, k1, k1], [uv(i, j), uv(i + 1, j), uv(i + 1, j + 1), uv(i, j + 1)]); }
    const cap = (r) => r.map((_, j) => [prof[j][0] * W / 0.8, prof[j][1] * H / 0.8]); fan(Q, G[0], WHITE, 0.8, cap(G[0])); fan(Q, G[m].slice().reverse(), WHITE, 0.8, cap(G[m]).reverse());
    // 葉片：貼著表面的小葉子，看近的時候不是一塊平板
    const cnt = Math.round(L * (W + 2 * H) * 22);
    for (let i = 0; i < cnt; i++) {
      const s = L * rnd(i, id), q = rnd(i, id + 40) * (W + 2 * H), sd = q < H ? -1 : q > H + W ? 1 : 0, o = sd ? sd * W * 0.5 : q - H - W / 2, h = sd ? H * (0.08 + 0.9 * rnd(i, id + 41)) : H, r = 0.055 + 0.03 * rnd(i, id + 42), t = rnd(i, id + 43) * TAU, c = Math.cos(t) * r, d = Math.sin(t) * r, e = 0.03 + 0.03 * rnd(i, id + 44), k = (sd ? 0.72 + 0.4 * h / H : 1.02) * (0.75 + 0.5 * rnd(i, id + 45)), col = sd ? hg : hgT;
      const q4 = sd ? [P(s - c, o + sd * 0.005, h - d), P(s + d * 0.5, o + sd * e, h - c * 0.5), P(s + c, o + sd * e, h + d), P(s - d * 0.5, o + sd * 0.01, h + c * 0.5)] : [P(s - c, o - d, h + 0.005), P(s + d * 0.5, o - c * 0.5, h + e), P(s + c, o + d, h + e), P(s - d * 0.5, o + c * 0.5, h + 0.01)];
      fan(LF, sd > 0 ? q4.slice().reverse() : q4, col, k);
    }
    const pa = P(0, 0, 0), pb = P(L, 0, 0); for (const o of [-W / 2, W / 2]) { const u = P(0, o, 0), v = P(L, o, 0); w.addSeg(u[0], u[2], v[0], v[2], false, pa[1] - 1, pa[1] + 1.2); } void pb;
  };
}

export default function build(site, kit) {
  const { w, lv, V, K, N, at } = ground(kit), su = partUV(PARTS.SHRUB);

  // ================================================================ 麻石矮墩（每 1.6 公尺一根）
  {
    const gr = C('#a9a69c'), grD = shade(gr, 0.72), S = [0]; for (let i = 1; i < KERB.length; i++) S.push(S[i - 1] + Math.hypot(KERB[i][0] - KERB[i - 1][0], KERB[i][1] - KERB[i - 1][1]));
    const L = S[S.length - 1], m = Math.round(L / 1.6), pt = (s) => { let i = 0; while (i < KERB.length - 2 && S[i + 1] < s) i++; const t = (s - S[i]) / (S[i + 1] - S[i]); return [KERB[i][0] + (KERB[i + 1][0] - KERB[i][0]) * t, KERB[i][1] + (KERB[i + 1][1] - KERB[i][1]) * t]; };
    for (let j = 0; j <= m; j++) {
      const s = L * j / m, a = pt(Math.max(0, s - 1)), b = pt(Math.min(L, s + 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = pt(s), x = c[0] + (b[1] - a[1]) / l * 0.5, y = c[1] - (b[0] - a[0]) / l * 0.5, g = lv(x, y);
      if (Math.hypot(x + 449, y - 9) < 0.5) continue;
      lathe(N(x, y, 'prop'), at(x, y), 0, 0, [[0.16, g - 0.1], [0.16, g + 0.2], [0.145, g + 0.215], [0.145, g + 0.235], [0.16, g + 0.25], [0.16, g + 0.54], [0.145, g + 0.555], [0.145, g + 0.575], [0.16, g + 0.59], [0.155, g + 0.68], [0.11, g + 0.74], [0.001, g + 0.765]], gr, { seg: 10, k: (i) => (i === 2 || i === 3 || i === 6 || i === 7 ? 0.62 : i === 0 ? 0.75 : 0.92 + 0.12 * rnd(j, i)) });
      box(K(x, y, 'prop'), new Frame(x, -y, 1, 0, 0, 1), -0.1, 0.1, g, g + 0.6, -0.1, 0.1, grD, 'fblr', 0);
      w.addCircle(x, -y, 0.18);
    }
  }

  const grass = [C('#6f9a3c'), C('#86ad4b'), C('#5d8733')], hedge = hedger(kit);
  HEDGES.forEach(hedge);
  // 樹籬後面矮矮的條葉草（靠馬路那一段）、Openg 街那段是一叢叢大葉子
  const strappy = (a, b, off, r, up, n, seed) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; for (let i = 0; i < L / r; i++) { const s = r * (i + 0.5), o = off + 0.25 * (rnd(i, seed) - 0.5), x = a[0] + ux * s - uy * o, y = a[1] + uy * s + ux * o, B = N(x, y, 'awn'), p = V(x, y, 0.02), F = K(x, y, 'partsA'); for (let j = 0; j < n; j++) leaf(B, [p[0] + 0.12 * (rnd(j, i) - 0.5), p[1], p[2] + 0.12 * (rnd(j, i + 9) - 0.5)], j * 2.4 + i, 0.5 + 0.9 * rnd(i * 7 + j, seed + 1), up * (0.7 + 0.5 * rnd(i + j, seed + 2)), 0.022 + up * 0.012, grass[(i + j) % 3], 0.7 + 0.5 * rnd(i, j + 3)); const t = rnd(i, seed + 5) * 3, c = Math.cos(t) * r * 0.7, d = Math.sin(t) * r * 0.7; F.quad([p[0] - c, p[1] - 0.05, p[2] - d], [p[0] + c, p[1] - 0.05, p[2] + d], [p[0] + c, p[1] + up * 0.7, p[2] + d], [p[0] - c, p[1] + up * 0.7, p[2] - d], su, WHITE, [0.6, 0.6, 1.05, 1.05], [0, 1, 0]); } };
  strappy([-469.6, 34.2], [-450.4, 19.9], -1.15, 0.7, 0.5, 14, 5); strappy([-450.0, 19.3], [-448.8, 14.8], -1.05, 0.7, 0.5, 14, 6); strappy([-454.6, 1.1], [-475.2, -39.6], -1.3, 1.1, 1.5, 11, 7);

  // ================================================================ 綠色金箍高燈柱
  const green = C('#1f6b46'), gold = C('#c9a441'), grey = C('#8f9498');
  GREENS.forEach(([x, y], i) => {
    const F = at(x, y), g = lv(x, y), Q = K(x, y, 'prop'), n = N(x, y, 'prop'), to = i === 3 ? [-480, 56] : i === 2 ? [-444, 6] : [x + 6, y + 8], a = Math.atan2(-(to[1] - y), to[0] - x);
    lathe(Q, F, 0, 0, [[0.24, g - 0.1], [0.24, g + 0.06], [0.19, g + 0.1], [0.175, g + 0.18], [0.175, g + 1.02], [0.16, g + 1.12], [0.1, g + 1.24], [0.075, g + 1.3], [0.05, g + 10.4]], green, { seg: 10, k: (j) => (j < 2 ? 0.7 : 1) });
    for (const [h, r, t] of [[0.2, 0.195, 0.05], [0.94, 0.195, 0.05], [1.04, 0.19, 0.04], [1.14, 0.165, 0.04], [5, 0.085, 0.09], [8, 0.075, 0.09]]) cyl(n, F, 0, 0, r, r, g + h, g + h + t, gold, { seg: 10, m: 0, top: true, bottom: true });
    for (let j = 0; j < 12; j++) { const t0 = TAU * j / 12, t1 = TAU * (j + 1) / 12, q = (t) => F.p(Math.cos(t) * Math.cos(a) * 0.24, g + 8.45 + Math.sin(t) * 0.24, Math.cos(t) * Math.sin(a) * 0.24); rod(Q, q(t0), q(t1), 0.018, 0.018, gold, { seg: 3 }); }
    const tip = (o, h) => F.p(Math.cos(a) * o, g + h, Math.sin(a) * o); rod(Q, tip(0, 10.35), tip(0.55, 10.55), 0.035, 0.03, grey, { seg: 5 });
    const H = new Frame(x, -y, Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)); H.box(Q, 0.5, 1.2, g + 10.5, g + 10.6, -0.15, 0.15, grey, 'fblrt', 0); H.box(Q, 0.62, 1.12, g + 10.48, g + 10.502, -0.11, 0.11, C('#fff1c2'), 'fblrd', 0);
    w.addCircle(x, -y, 0.25);
  });

  // ================================================================ 立體字
  const poly = (B, G, P, x, y, s, z0, z1, col, k = 1) => { const q = P.map(([u, v]) => [x + u * s, y + v * s]); let ar = 0; q.forEach((p, i) => { const e = q[(i + 1) % q.length]; ar += p[0] * e[1] - e[0] * p[1]; }); if (ar < 0) q.reverse(); fan(B, q.map(([u, v]) => G.p(u, v, z1)), col, k); if (z0 !== null) q.forEach((p, i) => { const e = q[(i + 1) % q.length]; fan(B, [G.p(p[0], p[1], z0), G.p(e[0], e[1], z0), G.p(e[0], e[1], z1), G.p(p[0], p[1], z1)], col, 0.7 + 0.12 * (i % 3)); }); };
  const grow = (P, d) => { let ar = 0; P.forEach((p, i) => { const e = P[(i + 1) % P.length]; ar += p[0] * e[1] - e[0] * p[1]; }); const Q = ar < 0 ? P.slice().reverse() : P, m = Q.length; return Q.map((p, i) => { const a = Q[(i + m - 1) % m], b = Q[(i + 1) % m], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u) || 1, lv2 = Math.hypot(...v) || 1, n0 = [u[1] / lu, -u[0] / lu], n1 = [v[1] / lv2, -v[0] / lv2], k = d / Math.max(0.45, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [p[0] + (n0[0] + n1[0]) * k, p[1] + (n0[1] + n1[1]) * k]; }); };
  {
    const A = [-456.4, 20.7], Z = [-461.9, 25.5], L = Math.hypot(Z[0] - A[0], Z[1] - A[1]), tx = (Z[0] - A[0]) / L, ty = (Z[1] - A[1]) / L, G = new Frame(A[0], -A[1], tx, -ty, ty, tx), g = lv(-459.2, 23.1), Q = K(-459, 23, 'prop'), dark = C('#1f2123');
    const line = (word, x0, x1, y, h, col, big) => {   // 一行字撐滿 x0..x1；第一個字母大一點
      const GAP = 0.05, wd = [...word].map((c, i) => SERIF[c][0] * (i === 0 ? big : 1)), sum = wd.reduce((s, v) => s + v, 0) + GAP * (word.length - 1), kx = (x1 - x0) / (sum * h); let x = x0;
      [...word].forEach((c, i) => { const s = h * (i === 0 ? big : 1), sc = (P) => P.map(([u, v]) => [u * kx, v]); for (const P of SERIF[c][1]) { poly(Q, G, sc(grow(P, 0.045)), x, y, s, -0.04, 0.03, WHITE, 1); poly(Q, G, sc(P), x, y, s, null, 0.045, col, 1.06); } x += (wd[i] + GAP) * h * kx; });
    };
    line('SARAWAK', 0.35, 4.5, g + 2.62, 0.65, C('#d23b3f'), 1.2); line('MAJU', 0, 2.35, g + 1.6, 0.65, C('#2f3340'), 1.2); line('MAKMUR', 2.75, 7.25, g + 1.6, 0.65, C('#e8b13c'), 1.2);
    for (const [x0, x1, h] of [[0.2, 4.7, 2.78], [0.2, 4.7, 3.08], [0, 7.3, 1.76], [0, 7.3, 2.06]]) box(Q, G, x0, x1, g + h, g + h + 0.045, -0.1, -0.05, dark, 'fblrtd', 0);
    for (const [x, h] of [[0.55, 3.15], [1.7, 3.15], [2.95, 3.15], [4.2, 3.15], [5.4, 2.15], [6.4, 2.15], [7.1, 2.15]]) { box(Q, G, x - 0.03, x + 0.03, g - 0.2, g + h, -0.15, -0.09, dark, 'fblrt', 0); rod(Q, G.p(x + 0.14, g - 0.1, -0.12), G.p(x + 0.05, g + Math.min(h, 2.1) - 0.1, -0.12), 0.026, 0.026, dark, { seg: 4 }); rod(Q, G.p(x, g + 1.5, -0.12), G.p(x, g - 0.05, -0.95), 0.024, 0.024, dark, { seg: 4 }); }
    const p = G.p(0, 0, -0.12), q = G.p(7.3, 0, -0.12); w.addSeg(p[0], p[2], q[0], q[2], false, g - 1, g + 3.4);
  }
  {   // 「i ♥ KCH」：立在東翼前面的草地上，朝 Openg 街
    const x = -462.6, y = 7.2, tx = 0.45, ty = 0.893, G = new Frame(x, -y, tx, -ty, ty, tx), g = lv(x, y), Q = K(x, y, 'prop'), red = C('#cf2f2c'), blue = C('#2f58a8'), put = (P, u, v, s, col) => { poly(Q, G, P, u, v, s, -0.14, 0.14, col, 1.04); };
    box(Q, G, -1.2, 1.2, g - 0.2, g + 0.12, -0.3, 0.3, C('#b9b6ae'), 'fblrt', 0); let u = -1.06; for (const c of 'KCH') { for (const P of BLOCK[c][1]) put(P, u, g + 0.12, 0.9, red); u += (BLOCK[c][0] + 0.05) * 0.88; }
    for (const P of BLOCK.i[1]) put(P, -0.82, g + 1.1, 0.88, blue); const hh = HEART.map(([a, b]) => [a, b]); fan(Q, hh.map(([a, b]) => G.p(-0.4 + a * 1.1, g + 1.06 + b * 0.95, 0.14)).reverse(), red, 1.05); hh.forEach((p0, i) => { const p1 = hh[(i + 1) % hh.length], f = (p, z) => G.p(-0.4 + p[0] * 1.1, g + 1.06 + p[1] * 0.95, z); fan(Q, [f(p1, -0.14), f(p0, -0.14), f(p0, 0.14), f(p1, 0.14)], red, 0.78); }); fan(Q, hh.map(([a, b]) => G.p(-0.4 + a * 1.1, g + 1.06 + b * 0.95, -0.14)), red, 0.9);
    const p = G.p(-1.2, 0, 0), q = G.p(1.2, 0, 0); w.addSeg(p[0], p[2], q[0], q[2], false, g - 1, g + 2);
  }

  // ================================================================ 蒲公英裝飾燈
  BLOWS.forEach(([x, y, lean], id) => {
    const p0 = V(x, y, -0.1), p1 = [p0[0] + lean, p0[1] + 4.5, p0[2] + lean * 0.4], Q = K(x, y, 'prop'), n = N(x, y, 'prop'); rod(Q, p0, p1, 0.045, 0.028, C('#e9eae8'), { seg: 6 }); ball(Q, new Frame(p1[0], p1[2], 1, 0, 0, 1), 0, p1[1], 0, 0.07, 0.07, 0.07, C('#d5d7d6'), 6, 4);
    for (let i = 0; i < 44; i++) { const t = (i + 0.5) / 44, v = Math.acos(1 - 1.25 * t), a = i * 2.39996 + id, r = 0.95, e = [p1[0] + Math.sin(v) * Math.cos(a) * r, p1[1] + Math.cos(v) * r, p1[2] + Math.sin(v) * Math.sin(a) * r]; rod(i % 3 ? n : Q, p1, e, 0.007, 0.0045, i % 4 ? C('#cfd2d3') : C('#b0605a'), { seg: 3 }); if (i % 2) ball(n, new Frame(e[0], e[2], 1, 0, 0, 1), 0, e[1], 0, 0.018, 0.018, 0.018, C('#f2efe6'), 4, 2); }
    w.addCircle(x, -y, 0.12);
  });

  // ================================================================ 「i」遊客中心牌
  {
    const x = -451.3, y = 18.9, G = new Frame(x, -y, -0.8, -0.6, 0.6, -0.8), g = lv(x, y), Q = K(x, y, 'prop'), S = N(x, y, 'lsign'), red = C('#c9382e'), blue = C('#2f317a');
    box(Q, G, -0.4, 0.4, g + 0.85, g + 2.55, -0.2, 0.2, WHITE, 'lrtdb', 0); box(Q, G, -0.3, 0.3, g - 0.1, g + 0.85, -0.12, 0.12, C('#8c8f92'), 'fblr', 0);
    const uv = kit.art(0.8 * 110, 1.7 * 110, (c, W, H) => { c.fillStyle = '#c9382e'; c.fillRect(0, 0, W, H); c.fillStyle = '#fff'; c.beginPath(); HEART.forEach(([a, b], i) => { const px = W * (0.22 + a * 0.56), py = H * (0.44 - (b - 0.5) * 0.3); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.fill(); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${W * 0.4}px "Barlow Condensed", "Arial Narrow", sans-serif`; c.fillText('KCH', W / 2, H * 0.76); });
    panel(S, G, -0.4, 0.4, g + 0.85, g + 2.55, 0.2, uv); void red;
    const rim = [], R = 0.52, cy = g + 3.12; for (let i = 0; i <= 24; i++) rim.push([Math.cos(TAU * i / 24) * R, cy + Math.sin(TAU * i / 24) * R]);
    for (let i = 0; i < 24; i++) fan(Q, [G.p(...rim[i], -0.12), G.p(...rim[i + 1], -0.12), G.p(...rim[i + 1], 0.12), G.p(...rim[i], 0.12)], WHITE, 0.95);
    disc(Q, G, 0, cy, R, 0.12, WHITE, { seg: 24 }); disc(Q, G, 0, cy, R * 0.9, 0.125, blue, { seg: 24 }); fan(Q, rim.slice(0, 24).reverse().map(([a, b]) => G.p(a, b, -0.12)), blue, 0.9);
    const it = (P) => P.map(([a, b]) => [a + (b - 0.5) * 0.22, b]); for (const P of [[[0.36, 0], [0.62, 0], [0.62, 0.62], [0.36, 0.62]], [[0.26, 0.55], [0.5, 0.55], [0.5, 0.63], [0.26, 0.63]], [[0.28, 0], [0.76, 0], [0.76, 0.08], [0.28, 0.08]], [[0.38, 0.76], [0.6, 0.76], [0.6, 0.98], [0.38, 0.98]]]) poly(Q, G, it(P), -0.32, cy - 0.32, 0.64, null, 0.13, WHITE, 1);
    w.addCircle(x, -y, 0.45);
  }

  // ================================================================ 草地裡的亂拼石板小路、兩邊矮矮的水泥邊、黑色矮燈、粉橘色石碑、電箱
  {
    const sts = [C('#8e8c84'), C('#a09c92'), C('#7c7a74'), C('#95897c'), C('#86888a')], W = 1.4, conc = C('#a8a59c');
    // 折線先切細、轉角磨圓
    let P = PATH; for (let r = 0; r < 2; r++) { const Z = [P[0]]; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1]; Z.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } Z.push(P[P.length - 1]); P = Z; }
    const nrm = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; }), pt = (i, o, h) => V(P[i][0] + nrm[i][0] * o, P[i][1] + nrm[i][1] * o, h);
    let run = 0;
    for (let i = 0; i < P.length - 1; i++) {
      const F = K(P[i][0], P[i][1], 'prop'); fan(F, [pt(i, -W / 2, 0.045), pt(i + 1, -W / 2, 0.045), pt(i + 1, W / 2, 0.045), pt(i, W / 2, 0.045)], C('#6b6962'), 1);
      const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), m = Math.max(1, Math.round(L / 0.5)), lerp = (t, o, h) => { const a = pt(i, o, h), b = pt(i + 1, o, h); return [0, 1, 2].map((e) => a[e] + (b[e] - a[e]) * t); }, fN = N(P[i][0], P[i][1], 'prop');
      for (let j = 0; j < m; j++) { const c = [-W / 2 + 0.03, -W * (0.12 + 0.12 * rnd(i, j)), W * (0.12 + 0.12 * rnd(i, j + 5)), W / 2 - 0.03]; for (let e = 0; e < 3; e++) { const t0 = (j + 0.05 + 0.12 * rnd(i + e, j)) / m, t1 = (j + 0.95 - 0.12 * rnd(i, j + e)) / m; fan(fN, [lerp(t0, c[e] + 0.02, 0.055), lerp(t1, c[e] + 0.02, 0.055), lerp(t1, c[e + 1] - 0.02, 0.055), lerp(t0, c[e + 1] - 0.02, 0.055)], sts[Math.floor(rnd(i * 3 + e, j) * 5)], 0.95 + 0.25 * rnd(j, i + e)); } }
      for (const s of [-1, 1]) { const o0 = s * W / 2, o1 = s * (W / 2 + 0.12), q = s > 0 ? [o0, o1] : [o1, o0]; fan(F, [pt(i, q[0], 0.13), pt(i + 1, q[0], 0.13), pt(i + 1, q[1], 0.13), pt(i, q[1], 0.13)], conc, 1.05); fan(F, [pt(i + 1, q[0], 0), pt(i, q[0], 0), pt(i, q[0], 0.13), pt(i + 1, q[0], 0.13)].reverse(), conc, 0.8); fan(F, [pt(i, q[1], 0), pt(i + 1, q[1], 0), pt(i + 1, q[1], 0.13), pt(i, q[1], 0.13)].reverse(), conc, 0.8); }
      run += L; if (run > 5) { run = 0; const s = i % 2 ? 1 : -1, x = P[i][0] + nrm[i][0] * 1.05 * s, y = P[i][1] + nrm[i][1] * 1.05 * s, g = lv(x, y), B = at(x, y), Qn = N(x, y, 'prop'); B.box(Qn, -0.075, 0.075, g, g + 0.8, -0.075, 0.075, C('#2a2b2d'), 'fblrt', 0); B.box(Qn, -0.08, 0.08, g + 0.6, g + 0.72, -0.08, 0.08, C('#e9e0bd'), 'fblr', 0); w.addCircle(x, -y, 0.1); }
    }
    const sx = -460, sy = 14.2, g = lv(sx, sy), G = new Frame(sx, -sy, 0.8, -0.6, 0.6, 0.8), Q = N(sx, sy, 'prop'), pk = C('#c9927c'); box(Q, G, -0.25, 0.25, g, g + 1.1, -0.12, 0.12, pk, 'fblr', 0); { const c = []; for (let i = 0; i <= 8; i++) { const t = Math.PI * i / 8; c.push([Math.cos(t) * 0.25, g + 1.1 + Math.sin(t) * 0.22]); } fan(Q, c.map(([a, b]) => G.p(a, b, 0.12)), pk, 1); fan(Q, c.slice().reverse().map(([a, b]) => G.p(a, b, -0.12)), pk, 0.85); for (let i = 0; i < 8; i++) fan(Q, [G.p(...c[i], 0.12), G.p(...c[i], -0.12), G.p(...c[i + 1], -0.12), G.p(...c[i + 1], 0.12)], pk, 1.05); } box(Q, G, -0.33, 0.33, g - 0.05, g + 0.12, -0.2, 0.2, shade(pk, 0.8), 'fblrt', 0); w.addCircle(sx, -sy, 0.3);
    const cab = (x, y, a, W2, D2, H, col) => { const g2 = lv(x, y), B = new Frame(x, -y, Math.cos(a), Math.sin(a), -Math.sin(a), Math.cos(a)), q = K(x, y, 'prop'), n = N(x, y, 'prop'); box(q, B, -W2 / 2, W2 / 2, g2, g2 + H, -D2 / 2, D2 / 2, col, 'fblr', 0); box(q, B, -W2 / 2 - 0.04, W2 / 2 + 0.04, g2 + H, g2 + H + 0.07, -D2 / 2 - 0.04, D2 / 2 + 0.04, shade(col, 0.9), 'fblrtd', 0); box(q, B, -W2 / 2 - 0.05, W2 / 2 + 0.05, g2 - 0.1, g2 + 0.1, -D2 / 2 - 0.05, D2 / 2 + 0.05, C('#9c9990'), 'fblrt', 0); for (const s of [-1, 1]) for (let j = 0; j < 6; j++) box(n, B, s < 0 ? -W2 / 2 + 0.08 : 0.05, s < 0 ? -0.05 : W2 / 2 - 0.08, g2 + 0.25 + j * 0.055, g2 + 0.28 + j * 0.055, D2 / 2, D2 / 2 + 0.018, shade(col, 0.72), 'ftd', 0); w.addCircle(x, -y, Math.max(W2, D2) / 2); };
    cab(-449.2, 13.0, 1.1, 1.2, 0.7, 1.4, C('#c3c5c2')); cab(-454.2, 2.0, 1.1, 0.7, 0.5, 1.6, C('#cfd1ce'));
  }

  // ================================================================ 前庭：樹籬外緣的白矮牆、轉角的大陶甕、右翼前面的白色花台、觀光解說牌、停車票機
  {
    const wall = C('#dedcd4'), low = (pts, H, W, cap = 1) => { for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), G = new Frame(a[0], -a[1], (b[0] - a[0]) / L, -(b[1] - a[1]) / L, (b[1] - a[1]) / L, (b[0] - a[0]) / L), g = Math.min(lv(...a), lv(...b)), g1 = Math.max(lv(...a), lv(...b)), Q = K((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 'lwall'); box(Q, G, -W / 2, L + W / 2, g - 0.4, g1 + H, -W / 2, W / 2, wall, 'fblrt', 3); if (cap) box(Q, G, -W / 2 - 0.03, L + W / 2 + 0.03, g1 + H - 0.07, g1 + H, -W / 2 - 0.03, W / 2 + 0.03, shade(wall, 1.06), 'fblrtd', 3); w.addSeg(a[0], -a[1], b[0], -b[1], false, g - 1, g1 + H + 0.6); } };
    low([[-471.1, 36.0], [-475.6, 30.6]], 0.3, 0.2);
    const NW = [[-493.0, 43.6], [-488.0, 47.2], [-487.8, 50.5], [-490.9, 54.6], [-496.6, 57.9], [-503.6, 58.1]]; low(NW, 0.45, 0.24);
    // 花台裡：靠邊一排黃綠色條紋的吊蘭
    for (let i = 0; i < NW.length - 1; i++) { const a = NW[i], b = NW[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; for (let s = 0.4; s < L; s += 0.6) { const x = a[0] + ux * s - uy * 0.55, y = a[1] + uy * s + ux * 0.55, p = V(x, y, 0.05), B = N(x, y, 'awn'); for (let j = 0; j < 14; j++) leaf(B, [p[0], p[1], p[2]], j * 2.4 + s, 0.45 + 0.85 * rnd(j, s * 9 + i), 0.75 + 0.25 * rnd(j, s + i), 0.03, j % 3 ? C('#b9c25a') : C('#e0dc94'), 0.75 + 0.4 * rnd(j + 3, s)); const c = 0.4 * Math.cos(s * 3), d = 0.4 * Math.sin(s * 3); K(x, y, 'partsA').quad([p[0] - c, p[1], p[2] - d], [p[0] + c, p[1], p[2] + d], [p[0] + c, p[1] + 0.6, p[2] + d], [p[0] - c, p[1] + 0.6, p[2] - d], su, { r: 1.6, g: 1.4, b: 0.8 }, [0.6, 0.6, 1.05, 1.05], [0, 1, 0]); } }
    const jar = (x, y, s, col) => { const g = lv(x, y), prof = [[0.2, 0], [0.22, 0.04], [0.27, 0.12], [0.41, 0.42], [0.45, 0.62], [0.41, 0.8], [0.27, 0.92], [0.25, 0.98], [0.33, 1.04], [0.33, 1.08], [0.24, 1.08], [0.2, 0.95]].map(([r, h]) => [r * s, g + h * s]); lathe(K(x, y, 'prop'), at(x, y), 0, 0, prof, col, { seg: 16, k: (j) => (j === 5 || j === 8 ? 1.1 : 0.96) }); w.addCircle(x, -y, 0.45 * s); };
    jar(-476.9, 31.7, 1.0, C('#d9c48e')); jar(-463.3, 20.9, 0.95, C('#a9693f'));
    {   // 解說牌：綠白色、直立，字是自己寫的
      const x = -486.5, y = 49.9, G = new Frame(x, -y, 0.77, 0.64, -0.64, 0.77), g = lv(x, y), Q = K(x, y, 'prop'), S = N(x, y, 'lsign'), uv = kit.art(0.6 * 130, 1.7 * 130, (c, W, H) => { c.fillStyle = '#f2f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = '#1c7a4a'; c.fillRect(0, 0, W, H * 0.24); c.fillRect(0, H * 0.94, W, H * 0.06); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `700 ${W * 0.17}px "Barlow Condensed", "Arial Narrow", sans-serif`; c.fillText('THE OLD', W / 2, H * 0.08); c.fillText('COURT HOUSE', W / 2, H * 0.16); c.fillStyle = '#6a6f6c'; for (let i = 0; i < 16; i++) c.fillRect(W * 0.12, H * (0.3 + i * 0.037), W * (0.62 + 0.14 * ((i * 7) % 3 / 2)), H * 0.011); });
      const G2 = new Frame(x, -y, -0.64, -0.77, 0.77, -0.64); void G; box(Q, G2, -0.32, 0.32, g + 0.05, g + 1.95, -0.05, 0.05, C('#2f6b4c'), 'fblrt', 0); panel(S, G2, -0.3, 0.3, g + 0.2, g + 1.9, 0.055, uv); w.addCircle(x, -y, 0.3);
    }
    {   // 往印度街那條車道旁邊的亂石牆花台：牆是一塊塊薄石片，上面黃綠色的圓樹籬，兩頭是條紋吊蘭
      const R = [[-507.2, 68.0], [-501.0, 66.75], [-496.0, 64.4], [-492.3, 61.8], [-490.3, 59.6], [-491.1, 59.3], [-495.5, 61.75], [-501.0, 63.6], [-507.2, 64.0]], H = (x) => 0.55 + 0.4 * Math.max(0, Math.min(1, (-489.5 - x) / 12)), ston = [C('#8a8070'), C('#a39883'), C('#6f675b'), C('#b3a58a'), C('#7f7a70'), C('#94866c')];
      for (let i = 0; i < R.length; i++) { const a = R[(i + 1) % R.length], b = R[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, g = Math.min(lv(...a), lv(...b)), ha = H(a[0]), hb = H(b[0]), G = new Frame(a[0], -a[1], tx, -ty, ty, tx), Q = K((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 'prop'), nq = N((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 'prop');
        if (i === R.length - 1) continue;   // 跟後面的草島接在一起的那一段
        fan(Q, [G.p(0, g - 0.3, 0), G.p(L, g - 0.3, 0), G.p(L, g + hb, 0), G.p(0, g + ha, 0)], C('#5d574c'), 1); fan(Q, [G.p(L, g - 0.3, -0.28), G.p(0, g - 0.3, -0.28), G.p(0, g + ha, -0.28), G.p(L, g + hb, -0.28)], C('#5d574c'), 0.8);
        fan(Q, [G.p(-0.05, g + ha + 0.05, 0.04), G.p(L + 0.05, g + hb + 0.05, 0.04), G.p(L + 0.05, g + hb + 0.05, -0.32), G.p(-0.05, g + ha + 0.05, -0.32)], C('#77756e'), 1); fan(Q, [G.p(-0.05, g + ha - 0.02, 0.04), G.p(L + 0.05, g + hb - 0.02, 0.04), G.p(L + 0.05, g + hb + 0.05, 0.04), G.p(-0.05, g + ha + 0.05, 0.04)], C('#77756e'), 0.85);
        for (let y = -0.12, r = 0; y < 1; r++) { const rh = 0.07 + 0.05 * rnd(r, i); let x = -0.1 * rnd(r, i + 3); while (x < L) { const l = 0.16 + 0.3 * rnd(x * 7 + r, i), x0 = Math.max(0, x), x1 = Math.min(L, x + l - 0.012), top = ha + (hb - ha) * ((x0 + x1) / 2 / L) - 0.03; if (x1 - x0 > 0.04 && y + rh < top + 0.03) panel(nq, G, x0, x1, g + y, g + Math.min(top, y + rh - 0.012), 0.012 + 0.012 * rnd(x * 3, r), null, ston[Math.floor(rnd(x * 5 + i, r + 9) * 6)], 0.85 + 0.35 * rnd(x, r + 5)); x += l; } y += rh; }
        w.addSeg(a[0], -a[1], b[0], -b[1], false, g - 1, g + 1.3); }
      hedge([[[-506.5, 66.0], [-498.6, 64.2]], 1.9, 1.35], 60, 1); hedge([[[-498.4, 64.1], [-493.6, 61.9]], 1.1, 1.05], 61, 1);
      for (const [x, y] of [[-492.7, 61.1], [-492.0, 60.5], [-491.4, 60.0], [-506.8, 67.2], [-506.6, 65.0]]) { const p = V(x, y, 0.45), B = N(x, y, 'awn'); for (let j = 0; j < 22; j++) leaf(B, p, j * 2.4 + x, 0.4 + 0.9 * rnd(j, x), 0.7 + 0.25 * rnd(j, y), 0.03, j % 3 ? C('#b9c25a') : C('#e0dc94'), 0.75 + 0.4 * rnd(j + 3, x)); }
    }
    for (const [x, y] of [[-468.6, 36.6]]) { const g = lv(x, y), G = new Frame(x, -y, -0.8, -0.6, 0.6, -0.8), Q = N(x, y, 'prop'); box(Q, G, -0.16, 0.16, g, g + 1.3, -0.12, 0.12, C('#dcdedc'), 'fblr', 0); box(Q, G, -0.18, 0.18, g + 1.3, g + 1.38, -0.15, 0.15, C('#2c5f96'), 'fblrtd', 0); box(Q, G, -0.1, 0.1, g + 0.95, g + 1.18, 0.12, 0.13, C('#26282b'), 'flrtd', 0); w.addCircle(x, -y, 0.2); }
  }
  // 之後才放的護柱、花槽、街道小物不要長在這一帶（石墩、燈柱這裡都擺好了；紀念碑四周要空）
  const Z = [[-495, 60], [-480, 49], [-470, 41.5], [-455, 30], [-444, 29], [-443, 12], [-476.5, -49], [-484, -46], [-456, 12], [-476, 30], [-490, 14], [-503, 24], [-492, 42]];
  w.addKeepOut((x, z) => { let c = false; const y = -z; for (let i = 0, j = Z.length - 1; i < Z.length; j = i++) { const a = Z[i], b = Z[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; });
}
