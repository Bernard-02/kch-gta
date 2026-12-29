// Jalan Abell 南側、Jalan Chan Chin Ann 轉角的一整排店屋（OSM #97917），從西往東三段：
// 西：Wisma Yew Pheng（幼蘋樓，BusAsia 在樓下；三層、平頂）。北面和西端面是一根根直的白色鰭片，每扇窗下面一台冷氣外機，西端面南段一片磚紅色面磚；
//     轉角是圓的、也貼面磚，掛一塊紅色大看板，樓下一整圈黑色長招牌掛在雨庇上；屋頂上有一間紅瓦深出簷的小屋。
// 中：四間沒整修過、發黑的水泥框架，每格凸出一個深色玻璃箱、底下白色花台（最西邊那間二樓是開放的陽台、黑鐵欄杆）；樓下是 RJ Cafe：黑色圓拱遮雨棚、白底黑字的長招牌、門口盆栽（2026-02 街景，第 36 版重對過）。
// 東：Wisma Ho Ho Lim，紅屋頂的白色殖民風拱廊：四間、每間一個扁拱，樓上黑百葉配紅色圓頂遮陽棚、花磚孔的白欄板陽台；正中間窄拱、招牌、三角山牆。
// 後面（南）是停車場那一側：後牆、冷氣、水管、後門。
// 參考：/home/claude/refs/abell/user1、user3（使用者）、ab_97917_*.jpg（西 2024、北 2018、東段 2024、西南 2026）、sat_junction.jpg（屋頂）。招牌照 2026-02 的樣子。看板的圖案是自己畫的，商標一律不畫，只寫字。
import { C, LIME, paint, shade, wall, panel, cyl, disc, fan, rod, hipRoof, PARTS, partUV, Frame } from '../lmkit.js';
import { fig } from './bazaar_median.js';

// ---------------------------------------------------------------- 立體字：每一筆 [x0, y0, x1, y1]，格子高 10、y 向上。w 是字寬
export const STROKES = {
  W: { w: 8.4, s: [[0, 10, 2, 0], [2, 0, 4.2, 7.5], [4.2, 7.5, 6.4, 0], [6.4, 0, 8.4, 10]] },
  O: { w: 6.4, s: [[0, 2.2, 0, 7.8], [0, 7.8, 1.8, 10], [1.8, 10, 4.6, 10], [4.6, 10, 6.4, 7.8], [6.4, 7.8, 6.4, 2.2], [6.4, 2.2, 4.6, 0], [4.6, 0, 1.8, 0], [1.8, 0, 0, 2.2]] },
  N: { w: 6, s: [[0, 0, 0, 10], [0, 10, 6, 0], [6, 0, 6, 10]] },
  G: { w: 6.2, s: [[6.2, 8, 4.6, 10], [4.6, 10, 1.8, 10], [1.8, 10, 0, 7.8], [0, 7.8, 0, 2.2], [0, 2.2, 1.8, 0], [1.8, 0, 6.2, 0], [6.2, 0, 6.2, 4.6], [6.2, 4.6, 3.6, 4.6]] },
  Y: { w: 7, s: [[0, 10, 3.5, 5], [7, 10, 3.5, 5], [3.5, 5, 3.5, 0]] },
  E: { w: 5, s: [[0, 0, 0, 10], [0, 10, 5, 10], [0, 5, 4.4, 5], [0, 0, 5, 0]] },
  P: { w: 5.6, s: [[0, 0, 0, 10], [0, 10, 4.2, 10], [4.2, 10, 5.6, 8.7], [5.6, 8.7, 5.6, 6.1], [5.6, 6.1, 4.2, 4.8], [4.2, 4.8, 0, 4.8]] },
  H: { w: 6, s: [[0, 0, 0, 10], [6, 0, 6, 10], [0, 5, 6, 5]] },
  K: { w: 6, s: [[0, 0, 0, 10], [6, 10, 0.3, 4.4], [1.9, 5.8, 6.2, 0]] },
  A: { w: 7, s: [[0, 0, 3.5, 10], [3.5, 10, 7, 0], [1.2, 3.4, 5.8, 3.4]] },
  I: { w: 0.6, s: [[0.3, 0, 0.3, 10]] },
  T: { w: 6.4, s: [[0, 10, 6.4, 10], [3.2, 10, 3.2, 0]] },
  L: { w: 5, s: [[0, 10, 0, 0], [0, 0, 5, 0]] },
  M: { w: 7.4, s: [[0, 0, 0, 10], [0, 10, 3.7, 3], [3.7, 3, 7.4, 10], [7.4, 10, 7.4, 0]] },
  S: { w: 5.6, s: [[5.6, 8.4, 4.2, 10], [4.2, 10, 1.4, 10], [1.4, 10, 0, 8.6], [0, 8.6, 0, 6.6], [0, 6.6, 1.4, 5.3], [1.4, 5.3, 4.2, 4.8], [4.2, 4.8, 5.6, 3.5], [5.6, 3.5, 5.6, 1.4], [5.6, 1.4, 4.2, 0], [4.2, 0, 1.4, 0], [1.4, 0, 0, 1.6]] },
  幼: { w: 10, s: [[2.9, 9.6, 1, 6.9], [1, 6.9, 3.4, 6.6], [4.2, 8, .8, 3.2], [.8, 3.2, 4.3, 3.6], [3.6, 4.9, 4.8, 2.4], [5, 6.9, 9.4, 6.9], [9.4, 6.9, 8.8, 1.2], [8.8, 1.2, 7.5, 1.9], [7, 9.6, 6.7, 4.6], [6.7, 4.6, 4.9, .7]] },
  蘋: { w: 10, s: [[.8, 9, 9.2, 9], [3, 10, 3, 8.1], [7, 10, 7, 8.1], [2.6, 7.7, 2.6, 5.2], [2.6, 6.5, 4.6, 6.5], [1.1, 7.2, 1.1, 5.2], [.3, 5.2, 4.9, 5.2], [2.6, 5.1, 2.6, 3], [1.2, 4.6, .4, 3.2], [4.3, 4.6, .8, .1], [5.4, 7.6, 9.8, 7.6], [7.5, 7.6, 7.1, 6.5], [5.9, 6.5, 5.9, 2], [5.9, 6.5, 9.3, 6.5], [9.3, 6.5, 9.3, 2], [5.9, 5, 9.3, 5], [5.9, 3.5, 9.3, 3.5], [5.9, 2, 9.3, 2], [6.9, 2, 5.3, .1], [8.2, 2, 9.8, .2]] },
  樓: { w: 10, s: [[.3, 7.3, 3.7, 7.3], [2, 9.7, 2, .2], [1.9, 7, .3, 3.4], [2.2, 6.6, 3.6, 4.8], [4.6, 8.8, 9.1, 8.8], [4.6, 8.8, 4.6, 6.8], [9.1, 8.8, 9.1, 6.8], [3.9, 7.8, 9.9, 7.8], [4.6, 6.8, 9.1, 6.8], [6.85, 9.8, 6.85, 4.4], [4.9, 5.7, 8.9, 5.7], [4.9, 5.7, 4.9, 4.4], [8.9, 5.7, 8.9, 4.4], [4.9, 4.4, 8.9, 4.4], [6.4, 4.2, 4.9, 1.9], [4.9, 1.9, 9.3, .2], [8.6, 3.2, 4.4, .1], [4, 3.2, 9.9, 3.2]] },
};
// 一排店屋共用的零件（kapit_row.js 也用）。一定要在 build() 裡面呼叫（容器要那時候才拿）
export function rowKit(site, kit) {
  const F = site.F, k = (n) => site.K(n), n = (m) => site.N(m);
  const T = { P: k('lwall'), O: k('plaster'), Q: k('prop'), GL: k('glass'), PT: k('parts'), S: k('lsign'), A: k('awn'), R: k('tile'), FL: k('floor'), nP: n('lwall'), nO: n('plaster'), nQ: n('prop'), nA: n('awn'), nT: n('parts'), nGL: n('glass') };
  const clean = [T.P, T.nP], from = clean.map((B) => B.u.length);
  T.done = () => clean.forEach((B, i) => { for (let j = from[i]; j < B.u.length; j++) B.u[j] *= 0.0008; }); // 大片的乾淨白牆：不要灰泥貼圖的大理石紋
  let seed = 11; const rnd = (T.rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; });
  // 平面上兩點之間的牆（從外面看由左到右）
  T.edge = (a, b) => {
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, p = F.p(a[0], 0, a[1]), nx = -tz, nz = tx;
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  T.ring = (p) => p.slice(0, -1).map((a, i) => T.edge(a, p[i + 1])); // 一串點 → 每一段牆
  T.offs = (p, d) => { // 一串點往外（牆的正面那一側）推 d 公尺，轉角接齊
    const n = p.slice(0, -1).map((a, i) => { const b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    return p.map((a, i) => { const u = n[Math.max(0, i - 1)], v = n[Math.min(n.length - 1, i)], k = d / (1 + u[0] * v[0] + u[1] * v[1]); return [a[0] + (u[0] + v[0]) * k, a[1] + (u[1] + v[1]) * k]; });
  };
  const bx = (T.bx = (B, G, x0, x1, y0, y1, z0, z1, col, f = 'flrtd', kk = 1) => G.box(B, x0, x1, y0, y1, z0, z1, col, f, B === T.O || B === T.nO ? 3 : 0, kk));
  // 發黑的水雨漬：一條橫的面切成小段，每段上下緣各給一個深淺
  T.stain = (G, x0, x1, y0, y1, z, col, top, bot, amp, step = 0.4) => {
    const m = Math.max(2, Math.round((x1 - x0) / step)), g = (x1 - x0) / m, ks = Array.from({ length: m + 1 }, () => [top - amp * rnd(), bot - amp * rnd()]);
    for (let i = 0; i < m; i++) { const a = x0 + g * i, b = a + g; fan(T.O, [G.p(a, y0, z), G.p(b, y0, z), G.p(b, y1, z), G.p(a, y1, z)], col, [ks[i][1], ks[i + 1][1], ks[i + 1][0], ks[i][0]], [[a / 3, y0 / 3], [b / 3, y0 / 3], [b / 3, y1 / 3], [a / 3, y1 / 3]]); }
  };
  // 一扇窗：玻璃 + 框。o：{ gl 玻璃色, fr 框色, n 直的分幾格, tr 氣窗橫框的高度比例, t 框粗, fine 框只在近處畫 }
  T.win = (G, x0, x1, y0, y1, z, o = {}) => {
    const t = o.t ?? 0.06, fr = o.fr || C('#dfe2e1'), m = o.n ?? 2, B = o.fine ? T.nQ : T.Q, b = (a, c, d, e, BB = B) => bx(BB, G, a, c, d, e, z, z + 0.05, fr, 'f');
    panel(T.GL, G, x0, x1, y0, y1, z, null, o.gl || C('#2b3136'));
    b(x0, x1, y0, y0 + t); b(x0, x1, y1 - t, y1); b(x0, x0 + t, y0 + t, y1 - t); b(x1 - t, x1, y0 + t, y1 - t);
    const h = o.tr ? y0 + (y1 - y0) * o.tr : y1 - t; if (o.tr) b(x0 + t, x1 - t, h - t / 2, h + t / 2, T.nQ);
    for (let i = 1; i < m; i++) { const c = x0 + (x1 - x0) * i / m; b(c - t / 2, c + t / 2, y0 + t, o.trOnly ? h : y1 - t, T.nQ); }
  };
  // 分離式冷氣的室外機（x 中心、y 底、z 牆面）：機身、風扇網、側面的黑色格柵、托架
  T.ac = (G, x, y, z = 0, s = 1, col = C('#d9d8d0')) => {
    const w = 0.4 * s, h = 0.58 * s, z0 = z + 0.1, z1 = z + 0.1 + 0.34 * s;
    bx(T.nQ, G, x - w, x + w, y, y + h, z0, z1, col, 'flrtd'); disc(T.nQ, G, x - 0.08 * s, y + h / 2, 0.225 * s, z1 + 0.012, C('#4a4d4c'), { seg: 8 });
    panel(T.nQ, G, x + 0.2 * s, x + 0.35 * s, y + 0.08, y + h - 0.08, z1 + 0.012, null, shade(col, 0.72));
    bx(T.nQ, G, x - w, x + w, y - 0.07, y, z + 0.01, z1, C('#8d908f'), 'fd');
  };
  T.pipe = (G, x, y0, y1, z = 0.05, col = C('#c9cac6')) => bx(T.nQ, G, x - 0.055, x + 0.055, y0, y1, z, z + 0.11, col, 'flr');
  // 鐵捲門：一條一條的橫紋
  T.roller = (G, x0, x1, y0, y1, z, col) => { panel(T.Q, G, x0, x1, y0, y1, z, null, shade(col, 0.72)); const m = Math.round((y1 - y0) / 0.24), g = (y1 - y0) / m; for (let i = 0; i < m; i++) bx(T.nQ, G, x0 + 0.03, x1 - 0.03, y0 + g * i + 0.02, y0 + g * (i + 1) - 0.035, z, z + 0.035, col, 'ft'); };
  // 摺疊鐵門：一排細直條、三道橫桿
  T.gate = (G, x0, x1, y0, y1, z, col = C('#6d6660')) => { panel(T.Q, G, x0, x1, y0, y1, z, null, C('#2a2624')); const m = Math.round((x1 - x0) / 0.2); for (let i = 0; i <= m; i++) panel(T.nQ, G, x0 + (x1 - x0) * i / m - 0.02, x0 + (x1 - x0) * i / m + 0.02, y0, y1, z + 0.04, null, col); for (const y of [0.6, 1.4, 2.3]) panel(T.nQ, G, x0, x1, y, y + 0.05, z + 0.055, null, shade(col, 1.15)); };
  // 開著門的暗店面：最裡面是深色、兩三排架子
  T.open = (G, x0, x1, y0, y1, z, cs = ['#6b5a44', '#7f8a86', '#a08a5a']) => {
    panel(T.Q, G, x0, x1, y0, y1, z, null, C('#241f1c')); const m = Math.max(2, Math.round((x1 - x0) / 0.8)), g = (x1 - x0) / m;
    for (let i = 0; i < m; i++) { const h = 0.8 + 0.9 * rnd(); bx(T.nQ, G, x0 + g * i + 0.06, x0 + g * (i + 1) - 0.06, y0, y0 + h, z, z + 0.09, C(cs[i % cs.length]), 'flrt'); for (let j = 0; j < 3; j++) panel(T.nQ, G, x0 + g * (i + 0.18 + j * 0.24), x0 + g * (i + 0.34 + j * 0.24), y0 + h * 0.55, y0 + h * 0.8, z + 0.102, null, C(cs[(i + j + 1) % cs.length]), 0.75); }
  };
  // 圓拱遮雨棚（四分之一圓桶）：掛在牆上 y 的高度，往外 r、往下 h
  T.awning = (G, x0, x1, y, r, h, z, col, o = {}) => {
    const m = o.seg || 5, B = o.B || T.A, at = (i, x) => { const t = Math.PI / 2 * i / m; return G.p(x, y - h + Math.sin(t) * h, z + Math.cos(t) * r); }, q = o.ribs || 1;
    for (let i = 0; i < m; i++) for (let j = 0; j < q; j++) { const a = x0 + (x1 - x0) * j / q, b = x0 + (x1 - x0) * (j + 1) / q; fan(B, [at(i, a), at(i, b), at(i + 1, b), at(i + 1, a)], col, (0.82 + 0.24 * i / m) * (j % 2 ? 0.93 : 1)); }
    for (const [x, s] of [[x0, 0], [x1, 1]]) { const l = [G.p(x, y - h, z)]; for (let i = 0; i <= m; i++) l.push(at(i, x)); fan(B, s ? l : l.reverse(), col, 0.7); }
    if (o.skirt) fan(B, [G.p(x0, y - h - o.skirt, z + r), G.p(x1, y - h - o.skirt, z + r), G.p(x1, y - h, z + r), G.p(x0, y - h, z + r)], col, 0.78);
  };
  // 招牌：一塊板子 + 自己畫的貼圖。draw(g, w, h, t)：t(字, 中心 x, 中心 y, 大小, 顏色, { cjk, serif, wt, max }) 都用 0..1 的比例
  const FONT = { cjk: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif', serif: '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", Georgia, serif', sans: '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif' };
  T.art = (w, h, bg, draw, px = 60) => kit.art(w * px, h * px, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle';
    draw(g, W, H, (s, x, y, sz, col, o = {}) => { let q = sz * H; do { g.font = `${o.wt || 700} ${q}px ${FONT[o.f || 'sans']}`; q -= 1; } while (q > 5 && g.measureText(s).width > (o.max || 0.94) * W); g.fillStyle = col; g.fillText(s, x * W, y * H); });
  });
  T.sign = (G, x0, x1, y0, y1, z, bg, draw, o = {}) => { const d = o.d ?? 0.1; bx(o.B || T.Q, G, x0, x1, y0, y1, z, z + d, C(o.side || bg), 'b' + (o.f || 'lrtd').replace('b', '')); panel(T.S, G, x0, x1, y0, y1, z + d, T.art(x1 - x0, y1 - y0, bg, draw, o.px)); };
  // 立體字。list：[[字, 筆劃資料]]；s 字高、t 筆劃粗、gap 字距。回傳寬度
  T.stroke = (B, G, q, ox, oy, s, t, z0, z1, col, dark = 0.5) => {
    const [xa, ya, xb, yb] = q, l = Math.hypot(xb - xa, yb - ya) || 1, ux = (xb - xa) / l, uy = (yb - ya) / l, h = t / 2, u = s / 10;
    const P = (x, y, sx, sy, z) => G.p(ox + x * u + (ux * sx - uy * sy) * h, oy + y * u + (uy * sx + ux * sy) * h, z), c = [[xa, ya, -0.5, -1], [xb, yb, 0.5, -1], [xb, yb, 0.5, 1], [xa, ya, -0.5, 1]];
    fan(B, c.map((e) => P(...e, z1)), col); if (dark) for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; fan(T.nQ, [P(...a, z0), P(...b, z0), P(...b, z1), P(...a, z1)], col, dark); }
  };
  T.word = (G, text, x, y, s, t, z0, z1, col, o = {}) => { const set = o.set || STROKES, gap = o.gap ?? 2.6; for (const ch of text) { if (ch === ' ') { x += s * 0.5; continue; } for (const q of set[ch].s) T.stroke(o.B || T.Q, G, q, x, y, s, t, z0, z1, col, o.dark); x += (set[ch].w + gap) * s / 10; } return x; };
  // 斜屋面（貼圖沿第一條邊），F 的座標 [x, y, z]
  T.slope = (pts, col, kk = 1, B = T.R) => {
    const a = pts[0], b = pts[1], e = b.map((v, i) => v - a[i]), L = Math.hypot(...e) || 1;
    fan(B, pts.map((p) => F.p(...p)), col, kk, pts.map((p) => { const d = p.map((v, i) => v - a[i]), s = (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / L; return [s / 2.4, Math.sqrt(Math.max(0, d[0] * d[0] + d[1] * d[1] + d[2] * d[2] - s * s)) / 2.4]; }));
  };
  T.hip = (x0, x1, z0, z1, y, rise, over, col, soffit) => hipRoof(T.R, F, x0, x1, z0, z1, y, rise, over, col, { SB: T.P, soffit });
  // 屋頂上隔開兩間的防火牆：沿著屋面 (z, y) 的折線走，寬 w、高 h
  T.parti = (x, w, h, line, col, B = T.Q) => { for (let i = 0; i < line.length - 1; i++) { const [z0, y0] = line[i], [z1, y1] = line[i + 1], a = x - w / 2, b = x + w / 2, P = (...p) => F.p(...p);
    fan(B, [P(a, y0 + h, z0), P(b, y0 + h, z0), P(b, y1 + h, z1), P(a, y1 + h, z1)], col); fan(B, [P(b, y0 - 0.2, z0), P(b, y1 - 0.2, z1), P(b, y1 + h, z1), P(b, y0 + h, z0)], col, 0.8); fan(B, [P(a, y1 - 0.2, z1), P(a, y0 - 0.2, z0), P(a, y0 + h, z0), P(a, y1 + h, z1)], col, 0.8); }
    const [z, y] = line[0]; fan(B, [F.p(x - w / 2, y - 0.2, z), F.p(x + w / 2, y - 0.2, z), F.p(x + w / 2, y + h, z), F.p(x - w / 2, y + h, z)], col, 0.9); };
  T.tank = (x, z, y, r = 0.7, h = 1.4, col = C('#6d8796')) => { bx(T.nP, F, x - r, x + r, y, y + 0.3, z - r, z + r, C('#9a9a95'), 'fblrt'); cyl(T.Q, F, x, z, r, r, y + 0.3, y + 0.3 + h, col, { seg: 10, m: 0 }); cyl(T.Q, F, x, z, r * 1.05, r * 0.25, y + 0.3 + h, y + 0.55 + h, shade(col, 1.15), { seg: 10, m: 0, top: true }); };
  T.dish = (x, y, z, r = 0.45) => { rod(T.nQ, F.p(x, y, z), F.p(x, y + 0.8, z), 0.03, 0.03, C('#7c7f80'), { seg: 4 }); cyl(T.nQ, F, x, z, 0.06, r, y + 0.75, y + 0.95, C('#c9cbca'), { seg: 9, m: 0, bottom: true }); fan(T.nQ, Array.from({ length: 9 }, (_, i) => { const a = -Math.PI * 2 * i / 9; return F.p(x + Math.cos(a) * r, y + 0.95, z + Math.sin(a) * r); }), C('#b9bcbb')); };
  T.floorQuad = (q) => { if (kit.world.addArcade) kit.world.addArcade(q.map(([x, z]) => { const p = F.p(x, 0, z); return [p[0], p[2]]; }), (kit.baseY || 0) + 0.14); }; // 斜的騎樓地板（site.floor 只能放正的長方形）
  // 樸素的後牆：一間一間，樓上小窗、冷氣、水管，樓下後門。floors：[[牆底, 牆頂, 窗底, 窗頂]]
  T.rear = (a, b, unit, col, floors, o = {}) => {
    const { G, w } = T.edge(a, b), B = o.B || T.O, m = Math.max(1, Math.round(w / unit)), g = w / m, kk = o.k ?? 0.92;
    floors.forEach(([y0, y1, v0, v1], fl) => {
      const hs = []; for (let i = 0; i < m; i++) { const x = g * i;
        if (y0 < 0.1) { hs.push({ x0: x + 0.7, x1: x + 1.65, y0: 0, y1: 2.2, d: 1 }); if (g > 3.4) hs.push({ x0: x + g - 1.9, x1: x + g - 0.8, y0: v0, y1: v1 }); }
        else { hs.push({ x0: x + g * 0.2 - 0.05, x1: x + g * 0.2 + 1.05, y0: v0, y1: v1 }); if (g > 3.4) hs.push({ x0: x + g * 0.78 - 0.45, x1: x + g * 0.78 + 0.35, y0: v0 + 0.35, y1: v1 }); } }
      wall(B, G, 0, w, y0 < 0.1 ? -1 : y0, y1, hs.map((h) => ({ ...h })), col, { depth: 0.14, k: kk });
      hs.forEach((h, i) => { if (h.d) { panel(T.PT, G, h.x0, h.x1, 0, h.y1, -0.13, partUV(PARTS.PANEL), C(['#7c8a86', '#8a6a50', '#6f7f8c', '#94938a'][(i + fl) % 4]), kk); bx(T.nQ, G, h.x0 - 0.15, h.x1 + 0.15, h.y1 + 0.12, h.y1 + 0.18, 0, 0.7, C('#8b8e8c'), 'flrtd', kk); } else { T.win(G, h.x0, h.x1, h.y0, h.y1, -0.13, { fr: C('#c9ccca'), fine: true }); bx(T.nP, G, h.x0 - 0.08, h.x1 + 0.08, h.y1 + 0.05, h.y1 + 0.13, 0, 0.32, col, 'flrtd', kk); } });
      for (let i = 0; i < m; i++) if ((i * 2 + fl) % 3 !== 1) T.ac(G, g * i + g * 0.52, (y0 < 0.1 ? 2.45 : v0 - 0.15), 0, 0.95);
      if (fl) { if (o.clean) bx(B, G, 0, w, y0 - 0.12, y0 + 0.1, 0, 0.05, col, 'ftd', kk * 0.9); else { T.stain(G, 0, w, y0 - 0.12, y0 + 0.1, 0.05, col, kk * 0.8, kk * 0.9, 0.4, 0.7); bx(T.O, G, 0, w, y0 - 0.12, y0 + 0.1, 0, 0.05, col, 'td', kk); } }
    });
    const top = floors[floors.length - 1][1]; if (!o.clean) T.stain(G, 0, w, top - 0.9, top, 0.014, col, kk * 0.5, kk * 1.0, 0.3, 0.7);
    for (let i = 0; i <= m; i++) T.pipe(G, Math.min(w - 0.12, Math.max(0.12, g * i)), 0, top - 0.2, 0.03, C(i % 2 ? '#8f918c' : '#b5b3aa'));
    return { G, w };
  };
  return T;
}

export default function build(site, kit) {
  const F = site.F, T = rowKit(site, kit), { P, O, Q, GL, PT, S, A, nP, nQ, bx, edge, win, ac } = T;
  const white = LIME, whiteS = shade(LIME, 0.93), conc = paint('#d9d6cc', 1.4), concD = paint('#c4c1b6', 1.25), rear = paint('#e2dfd6', 1.35), black = C('#26282b'), alu = C('#d5d9d8');
  const redRoof = shade(C('#c4543f'), 1.25), zinc = shade(C('#9aa0a2'), 1.2), brick = C('#b05a40'), brownG = paint('#b99a8a', 1.2);
  const FLO = 0.14, ZF = 10.5, ZB = -10.15, XE = -33.72, XC = -3.0, XB = 20.6;      // 地板、正面、後牆、東端、拱廊和水泥段的分界、水泥段和白樓的分界

  // ================================================================ 西：Wisma Yew Pheng（BusAsia）。外圈從北面開始，繞過圓角、西端面、到南面
  const V = [[XB, ZF], [29.5, ZF], [31.4, 9.72], [33.1, 7.65], [33.8, 5.6], [33.62, -10.0], [XB, ZB]], E = T.ring(V);
  const GW = E[4].G, wW = E[4].w;                                                       // E[0] 北面、E[1..3] 圓角、E[4] 西端面（x 從北到南）、E[5] 南面（x 從西到東）
  const S0 = 3.2, S1 = 4.35, B0 = 7.35, B1 = 8.15, PA = 11.05, PT1 = 12.35, RF = 11.75, DZ = 0.92;   // 招牌底、雨庇頂、樓板帶、女兒牆底／頂、屋頂、鰭片深度
  const around = (d, y0, y1, th, col, f = 'ftd', B = P, only) => T.ring(T.offs(V, d)).forEach((e, i) => { if (!only || only.includes(i)) bx(B, e.G, 0, e.w, y0, y1, -th, 0, col, f); });

  // 一排直鰭片：每格一扇兩格的窗、窗台、窗下一台冷氣。up：三樓的窗高、上面多一條橫框；二樓的窗只到一半高，上面是素牆
  const fins = (G, x0, x1, n, y0, y1, up, o = {}) => {
    const g = (x1 - x0) / n, hw = Math.min(0.62, g * 0.36), f = 0.075, hs = [];
    for (let i = 0; i < n; i++) { const c = x0 + g * (i + 0.5); hs.push({ x0: c - hw, x1: c + hw, y0: y0 + 0.86, y1: up ? y1 - 0.16 : y0 + 1.95, c }); }
    wall(P, G, x0, x1, y0, y1, hs, whiteS, { z: -DZ, depth: 0.12 });
    hs.forEach((h, i) => { win(G, h.x0, h.x1, h.y0, h.y1, -DZ - 0.11, { fr: C('#8b9194'), n: 2, tr: up ? 0.76 : 0, t: 0.05 }); bx(P, G, h.x0 - 0.12, h.x1 + 0.12, h.y0 - 0.13, h.y0 - 0.02, -DZ, -DZ + 0.28, white, 'flrtd'); if (!(o.skip || []).includes(i)) ac(G, h.c - 0.1, y0 + 0.1, -DZ + 0.1, 1); });
    for (let i = 0; i <= n; i++) bx(P, G, x0 + g * i - (i ? f : 0), x0 + g * i + (i < n ? f : 0), y0, y1, -DZ, 0, white, 'flr');
    fan(P, [G.p(x0, y1, -DZ), G.p(x1, y1, -DZ), G.p(x1, y1, 0), G.p(x0, y1, 0)], white, 0.6);
  };
  // 磚紅色面磚：橫縫、一塊隔一塊錯開的直縫
  const bricks = (G, x0, x1, y0, y1, z) => {
    panel(Q, G, x0, x1, y0, y1, z, null, brick); const m = Math.round((y1 - y0) / 0.26), h = (y1 - y0) / m, k = Math.max(1, Math.round((x1 - x0) / 0.85)), g = (x1 - x0) / k, d = shade(brick, 0.5);
    for (let i = 1; i < m; i++) panel(nQ, G, x0, x1, y0 + h * i - 0.011, y0 + h * i + 0.011, z + 0.012, null, d);
    for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) { const x = x0 + g * (j + (i % 2 ? 0.5 : 0)); if (x > x0 + 0.05) panel(nQ, G, x - 0.01, x + 0.01, y0 + h * i, y0 + h * (i + 1), z + 0.012, null, d); }
  };
  for (const [y0, y1, up] of [[S1, B0, false], [B1, PA, true]]) {
    // 北面五格、西端面九格＋面磚＋一格＋端柱、南面兩格＋素牆
    fins(E[0].G, 0.12, E[0].w - 0.3, 5, y0, y1, up, { skip: up ? [0, 2, 3, 4] : [1, 3] }); bx(P, E[0].G, 0, 0.12, y0, y1, -DZ, 0, white, 'fr'); bx(P, E[0].G, E[0].w - 0.3, E[0].w, y0, y1, -DZ, 0, white, 'fl');
    bx(P, GW, 0, 0.22, y0, y1, -DZ, 0, white, 'fr'); fins(GW, 0.22, 11.5, 8, y0, y1, up); bricks(GW, 11.575, 13.75, y0, y1, -0.25); bx(P, GW, 13.75, 13.9, y0, y1, -DZ, 0, white, 'flr');
    fins(GW, 13.9, 15.2, 1, y0, y1, up); bx(P, GW, 15.2, wW, y0, y1, -DZ, 0, white, 'fl');
    const G = E[5].G, w = E[5].w; bx(P, G, 0, 0.36, y0, y1, -DZ, 0, white, 'fr'); fins(G, 0.36, 3.1, 2, y0, y1, up, { skip: up ? [0, 1] : [] });
    const hs = [[5.5, 6.35], [8.7, 9.4], [11.3, 11.95]].map(([a, b]) => ({ x0: a, x1: b, y0: y0 + 0.8, y1: up ? y1 - 0.2 : y0 + 2.1 })); wall(P, G, 3.1, w, y0, y1, hs, whiteS, { depth: 0.14, k: 0.95 });
    hs.forEach((h) => { win(G, h.x0, h.x1, h.y0, h.y1, -0.13, { fr: C('#8b9194'), n: 1, tr: 0.75 }); ac(G, (h.x0 + h.x1) / 2, y0 + 0.12, 0, 0.95); }); for (const x of [4.9, 8.2]) T.pipe(G, x, 0.2, y1, 0.02, C('#d9dad6'));
    // 圓角：三片面磚
    for (const i of [1, 2, 3]) { const e = E[i]; bricks(e.G, 0, e.w, y0, y1, -0.14); }
  }
  T.pipe(GW, 1.05, S1, B0, -DZ + 0.02, C('#d9dad6')); T.pipe(GW, 7.6, S1, B0, -DZ + 0.02, C('#d9dad6'));
  // ---- 樓板帶、女兒牆（下面一條寬的、上面一道細欄板、小柱子）、雨庇：一整圈
  around(0.05, B0, B1, 0.95, white); around(0.09, PA, PT1, 0.3, white, 'fbtd'); around(-0.02, PT1, PT1 + 0.12, 0.1, whiteS, 'fb'); around(0.03, PT1 + 0.12, PT1 + 0.42, 0.2, white, 'fbtd');
  E.forEach((e, i) => { const m = Math.max(1, Math.round(e.w / 2.6)); for (let j = 0; j < m + (i === 5 ? 1 : 0); j++) { const x = Math.min(e.w - 0.14, Math.max(0.14, e.w * j / m)); bx(P, e.G, x - 0.12, x + 0.12, PT1, PT1 + 0.46, -0.2, 0.12, white, 'fblrt'); } });
  { const o = T.offs(V, 0.78); for (let i = 0; i < V.length - 1; i++) { const q = [o[i], o[i + 1], V[i + 1], V[i]]; fan(O, q.map(([x, z]) => F.p(x, S1, z)), concD, 0.95, q.map(([x, z]) => [x / 3, z / 3])); fan(P, q.map(([x, z]) => F.p(x, S1 - 0.28, z)).reverse(), whiteS, 0.6); } around(0.78, S1 - 0.28, S1 + 0.04, 0.1, whiteS, 'fbt'); }
  // ---- 女兒牆上的立體字：WISMA YEW PHENG、WYP、（右起）幼蘋樓
  { const ink = C('#878c93'), o = { dark: 0.35 }, z = 0.09, y = PA + 0.33; T.word(GW, 'WISMA YEW PHENG', 0.45, y, 0.49, 0.082, z, z + 0.1, ink, o); T.word(GW, 'WYP', 7.45, y + 0.04, 0.4, 0.07, z, z + 0.08, C('#8e3a34'), o);
    [['樓', 9.2], ['蘋', 10.6], ['幼', 12.0]].forEach(([c, x]) => T.word(GW, c, x, y - 0.06, 0.66, 0.06, z, z + 0.1, ink, { dark: 0.4 })); }
  // ---- 旅館的招牌：夾在兩段面磚中間
  T.sign(GW, 11.6, 14.05, B0 - 0.1, B1 + 0.15, 0.06, '#e9e9e6', (g, W, H, t) => { g.fillStyle = '#c9cac8'; for (let i = 1; i < 7; i++) g.fillRect(0, H * i / 7, W, 1.5); t('HOTEL', 0.17, 0.17, 0.3, '#2b2c2f'); t('Place', 0.26, 0.63, 0.52, '#c43c3f', { wt: 800 }); t('2', 0.515, 0.63, 0.52, '#2b2c2f', { wt: 800 }); t('Stay', 0.74, 0.63, 0.52, '#cf8f1c', { wt: 800 }); }, { d: 0.12, px: 62 });
  { // ---- 轉角的紅色大看板：自己畫的（夕陽、山、往遠處去的路），只寫網址和中文名
    const { G, w } = E[2], c = w / 2, x0 = c - 2.2, x1 = c + 2.2, y0 = 4.65, y1 = 10.75, z = 0.42;
    bx(Q, G, x0 - 0.06, x1 + 0.06, y0 - 0.06, y1 + 0.06, z, z + 0.12, C('#7c1f28'), 'fblrtd');
    panel(S, G, x0, x1, y0, y1, z + 0.132, T.art(x1 - x0, y1 - y0, '#d5263c', (g, W, H, t) => {
      const l = g.createLinearGradient(0, 0, 0, H); l.addColorStop(0, '#b81632'); l.addColorStop(1, '#ee4a50'); g.fillStyle = l; g.fillRect(0, 0, W, H);
      g.fillStyle = '#ffd9a0'; g.beginPath(); g.arc(W * 0.5, H * 0.52, W * 0.2, 0, 7); g.fill();
      const hill = (col, y, k) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); g.lineTo(0, H * y); g.lineTo(W * 0.22, H * (y - 0.1 * k)); g.lineTo(W * 0.45, H * (y + 0.02)); g.lineTo(W * 0.72, H * (y - 0.13 * k)); g.lineTo(W, H * (y + 0.01)); g.lineTo(W, H); g.fill(); };
      hill('#9c1630', 0.58, 1); hill('#7c1029', 0.64, 0.6);
      g.fillStyle = '#4a0d1c'; g.beginPath(); g.moveTo(W * 0.12, H); g.lineTo(W * 0.48, H * 0.62); g.lineTo(W * 0.53, H * 0.62); g.lineTo(W * 0.92, H); g.fill();
      g.fillStyle = '#ffe9d0'; for (const [p, q] of [[0.65, 0.67], [0.7, 0.735], [0.78, 0.835]]) { const f = (v) => (v - 0.62) * W * 0.05; g.beginPath(); g.moveTo(W * 0.505 - f(p), H * p); g.lineTo(W * 0.505 + f(p), H * p); g.lineTo(W * 0.51 + f(q), H * q); g.lineTo(W * 0.51 - f(q), H * q); g.fill(); }
      t('東馬快車', 0.5, 0.17, 0.14, '#ffffff', { f: 'cjk', wt: 900 }); g.fillStyle = '#2a1116'; g.fillRect(W * 0.08, H * 0.875, W * 0.84, H * 0.09); t('BUSASIA.MY', 0.5, 0.923, 0.082, '#ffffff', { max: 0.7 });
    }, 52));
    for (const x of [x0 + 0.5, x1 - 0.5]) for (const y of [5.2, 10]) bx(nQ, G, x - 0.04, x + 0.04, y, y + 0.08, -0.4, z, C('#777b7c'), 'lrtd');
    // 屋頂上的大螢幕（背對著看是一塊深灰的箱子）
    bx(Q, G, c - 1.5, c + 1.5, 13.0, 15.0, -0.85, -0.45, C('#4c5558'), 'fblrtd'); for (let i = 1; i < 4; i++) panel(nQ, G, c - 1.5 + i * 0.75 - 0.015, c - 1.5 + i * 0.75 + 0.015, 13.0, 15.0, -0.438, null, C('#3a4245')); for (const x of [c - 1.1, c + 1.1]) bx(Q, G, x - 0.07, x + 0.07, RF, 13.0, -0.72, -0.58, C('#6b7072'), 'fblr');
  }
  { // ---- 黑色長招牌：掛在雨庇前緣，北面、圓角、西端面前半
    const board = '#36383b', R2 = T.ring(T.offs(V, 0.8)), y1 = S1 + 0.02, D = 0.14; const [N0, c1, c2, c3, W0] = R2, sx = W0.w - (wW - 0);
    T.sign(N0.G, 0.1, N0.w + 0.04, S0, y1, 0, board, (g, W, H, t) => { t('BUSASIA', 0.3, 0.53, 0.62, '#f2f2f0'); t('東馬快車', 0.72, 0.52, 0.52, '#f2f2f0', { f: 'cjk' }); }, { d: D, px: 48, f: 'blrtd' });
    bx(Q, c1.G, -0.03, c1.w + 0.03, S0, y1, 0, D, C(board), 'fbtd'); T.sign(c2.G, -0.03, c2.w + 0.03, S0, y1, 0, board, (g, W, H, t) => t('東馬快車', 0.5, 0.52, 0.56, '#f2f2f0', { f: 'cjk' }), { d: D, px: 52, f: 'btd' }); bx(Q, c3.G, -0.03, c3.w + 0.02, S0, y1, 0, D, C(board), 'fbtd');
    void sx; bx(Q, W0.G, -0.03, 0.06, S0, y1, 0, D, C(board), 'fbtd'); T.sign(W0.G, 0.05, 6.6, S0 - 0.08, y1 + 0.05, 0, board, (g, W, H, t) => { g.strokeStyle = '#a8433a'; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4); t('東馬一條龍物流', 0.36, 0.52, 0.62, '#f2f2f0', { f: 'cjk', max: 0.62 }); t('CARGO', 0.84, 0.38, 0.46, '#f2f2f0', { max: 0.26 }); t('DOOR TO DOOR DELIVERY', 0.84, 0.76, 0.2, '#e2e2e0', { max: 0.26, wt: 600 }); }, { d: 0.18, px: 74, f: 'blrtd' });
    // 兩塊黃招牌、AmLife；下面還掛一塊畫了印章的（自己排的色塊）
    const G = W0.G; T.sign(G, 8.0, 11.0, S0 + 0.12, y1 + 0.14, 0.02, '#eab043', (g, W, H, t) => { t('永佳塑膠印公司', 0.56, 0.32, 0.42, '#c8582c', { f: 'cjk', max: 0.8 }); t('WINGKAI PRINTING & RUBBER STAMP CO.', 0.56, 0.78, 0.26, '#2a2f55', { max: 0.84 }); g.fillStyle = '#23211f'; g.fillRect(W * 0.03, H * 0.55, W * 0.1, H * 0.2); g.fillRect(W * 0.06, H * 0.2, W * 0.04, H * 0.35); }, { d: 0.12, px: 62, f: 'blrtd' });
    T.sign(G, 11.04, 13.4, S0 + 0.12, y1 + 0.14, 0.02, '#e6c88e', (g, W, H, t) => t('AmLife', 0.5, 0.53, 0.56, '#a8385e', { f: 'serif' }), { d: 0.12, px: 48, f: 'blrtd' });
    bx(Q, G, 8.0, 10.6, 2.62, S0 + 0.1, 0.06, 0.12, C('#e2a63c'), 'fblrtd'); [['#8c3b2a', 0.2], ['#3b3f46', 0.62], ['#c9c3b0', 1.1], ['#8c3b2a', 1.55], ['#55606b', 2.05]].forEach(([c, x], i) => { bx(nQ, G, 8.0 + x, 8.26 + x, 2.76, 2.98 + (i % 2) * 0.1, 0.12, 0.14, C(c), 'f'); });
    for (const x of [7.0, 10, 13.6]) rod(nQ, G.p(x, S1 + 0.5, -0.75), G.p(x, S1 + 0.02, 0.05), 0.022, 0.022, C('#5a5d5e'), { seg: 3 });
  }

  // ---- 一樓：退進去的店面、柱子、地板
  const inn = [[XB, 8.25], [28.9, 8.25], [32.35, 4.4], [32.25, -10.0]], IW = edge(inn[2], inn[3]), IC = edge(inn[1], inn[2]), IN = edge(inn[0], inn[1]), HC = 3.35;
  const poly = (pts, y, col, B, up, kk = 1) => { const q = up ? pts.slice().reverse() : pts; fan(B, q.map(([x, z]) => F.p(x, y, z)), col, kk, B === T.FL ? q.map(([x, z]) => [x / 2.4, z / 2.4]) : null); };
  { // 地板、天花板：北面一塊、轉角一塊、西面一塊。V、inn 都是「從外面看由左到右」，外緣順著走、裡面倒著走 = 從上面看逆時針
    for (const q of [[V[0], V[1], inn[1], inn[0]], [V[1], V[2], V[3], V[4], inn[2], inn[1]], [V[4], V[5], inn[3], inn[2]]]) { poly(q, FLO, shade(C('#d8cbbb'), 1.35), T.FL, false); poly(q, HC, whiteS, P, true, 0.7); }
    for (let i = 0; i < 5; i++) { bx(P, E[i].G, 0, E[i].w, -0.8, FLO, -0.1, 0, conc, 'f'); bx(P, E[i].G, 0, E[i].w, HC, S1 - 0.28, -0.35, -0.02, whiteS, 'fbd'); }
    site.floor(XB, 29.4, 8.25, ZF); site.floor(32.3, 33.66, -10, 5.2);
    T.floorQuad([inn[1], V[1], V[2], V[3]]); T.floorQuad([inn[1], V[3], V[4], inn[2]]);
  }
  const pier = (e, x, w = 0.4, d = 0.42, col = white) => { bx(P, e.G, x - w / 2, x + w / 2, -0.8, HC, -d, -0.02, col, 'fblr'); const p = e.G.p(x, 0, -d / 2); site.kit.world.addCircle(p[0], p[2], w * 0.62); };
  pier(E[0], 0.22, 0.44); pier(E[0], 4.4); pier(E[1], 0.02, 0.5, 0.5); pier(E[2], 0.0, 0.5, 0.5); pier(E[3], 0.0, 0.5, 0.5); pier(E[4], 0.06, 0.5, 0.5); for (const x of [3.9, 7.0, 10.6, 13.7]) pier(E[4], x, 0.36, 0.42, conc); pier(E[4], wW - 0.25, 0.5, 0.6);
  { // 北面和轉角：BusAsia 售票處——紅白的玻璃店面
    const red = C('#c8283a'), h = [{ x0: 0.5, x1: 1.7, y0: FLO, y1: 2.7 }, { x0: 4.9, x1: 7.3, y0: FLO, y1: 2.8 }];
    wall(P, IN.G, 0, IN.w, -0.8, HC, h, white, { depth: 0.16 }); T.roller(IN.G, 0.5, 1.7, FLO, 2.7, -0.15, C('#a98a4a')); win(IN.G, 4.9, 7.3, FLO, 2.8, -0.15, { n: 2, fr: alu, tr: 0.82 });
    bx(Q, IN.G, 2.0, 4.6, 1.75, 2.85, 0, 0.05, red, 'flrtd'); bx(Q, IN.G, 2.4, 4.6, 0.35, 1.6, 0, 0.05, red, 'flrtd'); bx(nQ, IN.G, 3.3, 4.2, 2.1, 2.6, 0.05, 0.07, C('#3a2024'), 'f'); for (const y of [0.6, 0.85, 1.1]) bx(nQ, IN.G, 2.6, 3.7, y, y + 0.07, 0.05, 0.062, C('#f0dcd6'), 'f'); bx(Q, IN.G, 7.5, 8.2, 0.4, 2.6, 0, 0.05, red, 'flrtd');
    wall(P, IC.G, 0, IC.w, -0.8, HC, [{ x0: 1.4, x1: 3.1, y0: FLO, y1: 2.8 }], white, { depth: 0.16 }); win(IC.G, 1.4, 3.1, FLO, 2.8, -0.15, { n: 2, fr: alu, tr: 0.8 });
    T.sign(IC.G, 0.25, 1.2, 0.7, 2.7, 0, '#c8283a', (g, W, H, t) => { t('BUSASIA', 0.5, 0.3, 0.16, '#fff'); t('TICKETS', 0.5, 0.5, 0.16, '#fff'); t('售票處', 0.5, 0.72, 0.14, '#ffe3b0', { f: 'cjk' }); }, { d: 0.05, px: 52 });
    T.sign(IC.G, 3.3, 5.05, 0.7, 2.75, 0, '#23263f', (g, W, H, t) => { t('TICKETS', 0.5, 0.2, 0.17, '#e8c83c'); t('SOLD HERE', 0.5, 0.36, 0.09, '#e6e8ee'); g.fillStyle = '#5f8f6a'; g.beginPath(); g.moveTo(W * 0.15, H * 0.9); g.lineTo(W * 0.4, H * 0.66); g.lineTo(W * 0.62, H * 0.6); g.lineTo(W * 0.86, H * 0.45); g.lineTo(W * 0.78, H * 0.68); g.lineTo(W * 0.5, H * 0.86); g.fill(); }, { d: 0.05, px: 52 });
    T.sign(E[1].G, 1.35, 1.85, 0.25, 3.05, 0.02, '#1d1e20', (g, W, H) => { g.save(); g.translate(W / 2, H * 0.55); g.rotate(-Math.PI / 2); g.fillStyle = '#f2f2f0'; g.font = '700 26px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('CARGO', 0, 1); g.restore(); g.fillStyle = '#d5263c'; g.fillRect(0, H * 0.88, W, H * 0.12); }, { d: 0.08, px: 62, f: 'blrtd' }); // 門口直立的黑色 CARGO 牌
  }
  { // 西端面：紅捲門、印章店、理髮店、紅板、灰布、小店
    const G = IW.G, h = [{ x0: 0.35, x1: 3.3, y0: FLO, y1: 2.85 }, { x0: 3.75, x1: 6.5, y0: FLO, y1: 2.85 }, { x0: 6.75, x1: 9.7, y0: FLO, y1: 2.85 }, { x0: 10.6, x1: 13.9, y0: FLO, y1: 2.75 }];
    wall(P, G, 0, IW.w, -0.8, HC, h, conc, { depth: 0.16 });
    T.roller(G, 0.35, 3.3, FLO, 2.85, -0.15, C('#a52a26')); T.sign(G, 0.95, 2.75, 1.1, 2.1, -0.1, '#a52a26', (g, W, H, t) => { t('BUS ASIA', 0.5, 0.36, 0.5, '#e8d9c8'); t('東馬快車', 0.5, 0.78, 0.28, '#e8d9c8', { f: 'cjk' }); }, { d: 0.02, px: 44 });
    T.open(G, 3.75, 6.5, FLO, 2.85, -0.15); bx(Q, G, 5.35, 6.3, 0.75, 2.5, -0.06, 0.02, C('#ddd3bf'), 'flrt'); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) panel(nQ, G, 5.45 + j * 0.28, 5.65 + j * 0.28, 1.0 + i * 0.36, 1.24 + i * 0.36, 0.032, null, C(i > 1 ? '#4a4d52' : '#2f3236')); // 印章樣品板
    bx(nQ, G, 4.5, 4.85, FLO, 0.62, 0.15, 0.5, C('#c9cdd0'), 'fblrt'); bx(nQ, G, 3.0, 3.35, FLO, 0.7, 0.3, 0.62, C('#4a3428'), 'fblrt');
    bx(Q, G, 6.75, 9.7, FLO, 2.85, -0.15, -0.1, C('#1f1f22'), 'f'); win(G, 6.95, 7.95, FLO + 0.02, 2.7, -0.095, { n: 1, fr: C('#3a3b3e'), gl: C('#33383c') }); for (let i = 0; i < 12; i++) bx(nQ, G, 8.35, 9.6, 0.4 + i * 0.2, 0.52 + i * 0.2, -0.1, -0.04, C('#35363a'), 'ft');
    cyl(nQ, G, 8.15, 0.06, 0.085, 0.085, 1.55, 2.15, C('#e9e9e6'), { seg: 8, m: 0, top: true, bottom: true }); for (let i = 0; i < 4; i++) cyl(nQ, G, 8.15, 0.06, 0.09, 0.09, 1.6 + i * 0.14, 1.66 + i * 0.14, C(i % 2 ? '#2f56a6' : '#c02f36'), { seg: 8, m: 0 });
    T.sign(G, 7.0, 7.9, 2.12, 2.52, -0.05, '#1f1f22', (g, W, H, t) => { t('GBN', 0.5, 0.32, 0.5, '#d8b06a'); t('BARBERSHOP', 0.5, 0.76, 0.34, '#d8b06a'); }, { d: 0.02, px: 62 });
    bx(Q, G, 9.75, 10.5, FLO, 2.85, 0, 0.06, C('#b0232b'), 'flrt'); win(G, 10.6, 13.9, FLO, 2.75, -0.15, { n: 3, fr: alu, gl: C('#4d5c58') }); T.sign(G, 11.9, 12.8, 1.35, 2.05, -0.09, '#eceae4', (g, W, H, t) => { t('Hotel', 0.5, 0.26, 0.24, '#2b2c2f'); t('Place2Stay', 0.5, 0.6, 0.32, '#c43c3f'); }, { d: 0.02, px: 50 });
    bx(P, G, 0, IW.w, FLO, 0.3, 0, 0.12, white, 'ftlr'); // 店門口那一道白台階
  }
  { // 南面一樓：米白色的捲門、後門
    const G = E[5].G, w = E[5].w, h = [{ x0: 1.6, x1: 4.6, y0: FLO, y1: 3.2 }, { x0: 5.0, x1: 7.6, y0: FLO, y1: 3.2 }, { x0: 9.2, x1: 10.2, y0: 0, y1: 2.2 }, { x0: 11.2, x1: 12.4, y0: 1.5, y1: 2.6 }];
    wall(O, G, 0, w, -0.8, S1 - 0.28, h, conc, { depth: 0.14, k: 0.92 }); T.roller(G, 1.6, 4.6, FLO, 3.2, -0.13, paint('#d8cfba', 1.05)); T.roller(G, 5.0, 7.6, FLO, 3.2, -0.13, paint('#d8cfba', 1.0)); panel(PT, G, 9.2, 10.2, 0, 2.2, -0.13, partUV(PARTS.PANEL), C('#7c8a86')); win(G, 11.2, 12.4, 1.5, 2.6, -0.13, { fine: true }); ac(G, 8.4, 2.4, 0, 0.95);
  }
  // ---- 白樓朝東露出來的牆、屋頂
  { const e = edge([XB, ZB], [XB, ZF]); wall(P, e.G, 0, e.w, 11.2, PT1 + 0.42, [], whiteS, { k: 0.88 }); bx(P, e.G, 0, e.w, RF, PT1 + 0.42, -0.2, 0, whiteS, 'bt'); }
  poly(V, RF, C('#8d8c86'), A, false);
  { // 屋頂上的房子：磚紅色浪板牆、四坡紅瓦、出簷很深
    const x0 = 27.2, x1 = 31.8, z0 = -7.6, z1 = 0.9, y1 = 15.0, ov = 1.25, red2 = C('#8f3d2e'), W4 = T.ring([[x0, z1], [x1, z1], [x1, z0], [x0, z0], [x0, z1]]);
    W4.forEach((e, i) => { bx(Q, e.G, 0, e.w, RF, y1, -0.1, 0, red2, 'f', [1, 1, 0.8, 0.85][i]); for (let x = 0.4; x < e.w; x += 0.8) panel(nQ, e.G, x, x + 0.05, RF, y1, 0.012, null, shade(red2, 0.6)); win(e.G, 1.4, 2.5, 13.2, 14.1, 0.02, { fine: true, n: 2 }); });
    T.hip(x0, x1, z0, z1, y1, 1.45, ov, redRoof, C('#8d8780')); const X = [x0 - ov, x1 + ov], Z = [z0 - ov, z1 + ov], ye = y1 - ov * 1.45 / ((x1 - x0) / 2);
    T.ring([[X[0], Z[1]], [X[1], Z[1]], [X[1], Z[0]], [X[0], Z[0]], [X[0], Z[1]]]).forEach((e, i) => { const n = Math.round(e.w / 0.36), k = i === 2 ? 0.8 : 1; bx(Q, e.G, 0, e.w, ye - 0.3, ye + 0.06, -0.04, 0, C('#ab4632'), 'ft', k); for (let j = 0; j < n; j++) panel(nQ, e.G, e.w * (j + 0.3) / n, e.w * (j + 0.7) / n, ye - 0.3, ye + 0.05, 0.012, null, C('#84301f'), k); }); // 浪板的簷口
    for (const x of [2.6, 5.6]) { rod(nQ, GW.p(x, PT1 + 0.3, -0.1), GW.p(x, PT1 + 0.75, 1.35), 0.03, 0.03, C('#5a5d5e'), { seg: 4 }); bx(nQ, GW, x - 0.3, x + 0.3, PT1 + 0.55, PT1 + 0.85, 1.25, 1.5, C('#4a4d4e'), 'fblrtd'); }
    T.tank(23.0, -6.4, RF); T.tank(23.0, -8.4, RF); rod(nQ, F.p(24, RF, -9), F.p(24, 16, -9), 0.03, 0.02, C('#8b8e8f'), { seg: 4 }); for (const y of [14.4, 15.2]) rod(nQ, F.p(23.3, y, -9), F.p(24.7, y, -9), 0.015, 0.015, C('#8b8e8f'), { seg: 3 });
  }

  // ================================================================ 中：四間發黑的水泥框架。每格深深凹進去、中間凸出一個深色玻璃箱、底下一個白色花台
  { const n4 = 4, g = (XB - XC) / n4, zc = 9.1, top = 11.8, bm = [[3.75, 4.4], [7.2, 7.9], [10.95, top]], cr = C('#3d4448'), dark = C('#283037'), box = paint('#e6e4dc', 1.4);
    for (const [y0, y1] of bm) { T.stain(F, XC, XB, y0, y1, ZF, conc, 0.55, 1.0, 0.4); bx(O, F, XC, XB, y0, y1, zc, ZF, conc, 'td'); }
    bx(O, F, XC, XB, top - 0.16, top, ZF, ZF + 0.14, concD, 'fdtlr', 0.75);
    for (let i = 0; i <= n4; i++) { const x = XC + g * i, a = i === 0 ? x : x - 0.34, b = i === n4 ? x : x + 0.34; bx(O, F, a, b, 3.75, top - 0.16, zc, ZF + 0.1, conc, 'flr', 0.97); for (let y = 4.75; y < 11.3; y += 0.8) { panel(T.nO, F, a, b, y, y + 0.035, ZF + 0.112, null, conc, 0.55); if (i < n4) bx(T.nO, F, b, b + 0.012, y, y + 0.035, zc, ZF + 0.1, conc, 'r', 0.6); } }
    for (let i = 0; i < n4; i++) for (const [y0, y1] of [[4.4, 7.2], [7.9, 10.95]]) {
      const a = XC + g * i + 0.34, b = XC + g * (i + 1) - 0.34, x0 = a + 0.75, x1 = a + 3.75, z1 = 10.05, up = y0 > 5 ? 1 : 0, ys = y0 + 0.72, yt = y1 - 0.12;
      if (i === 3 && !up) {   // 開放的陽台：深色的裡面、兩支吊扇、黑鐵欄杆（一格一格的方框花樣）
        const zb2 = 7.4, iron = C('#24272a'); wall(O, F, a - 0.34, b + 0.34, y0, y1, [{ x0: a + 0.3, x1: a + 1.5, y0: y0 + 0.02, y1: y0 + 2.2 }, { x0: a + 2.1, x1: b - 0.3, y0: y0 + 0.75, y1: y0 + 2.2 }], C('#6d6459'), { z: zb2, depth: 0.1, k: 0.7 }); win(F, a + 0.3, a + 1.5, y0 + 0.02, y0 + 2.2, zb2 - 0.09, { n: 2, fr: cr, gl: dark }); win(F, a + 2.1, b - 0.3, y0 + 0.75, y0 + 2.2, zb2 - 0.09, { n: 3, fr: cr, gl: dark });
        fan(O, [F.p(a - 0.34, y0, ZF), F.p(b + 0.34, y0, ZF), F.p(b + 0.34, y0, zb2), F.p(a - 0.34, y0, zb2)], conc, 0.6); fan(O, [F.p(a - 0.34, y1, zb2), F.p(b + 0.34, y1, zb2), F.p(b + 0.34, y1, ZF), F.p(a - 0.34, y1, ZF)], conc, 0.45); for (const [x, q] of [[a - 0.34, [ZF, zb2]], [b + 0.34, [zb2, ZF]]]) fan(O, [F.p(x, y0, q[0]), F.p(x, y0, q[1]), F.p(x, y1, q[1]), F.p(x, y1, q[0])], C('#8a8074'), 0.6, [[0, 0], [1, 0], [1, 1], [0, 1]]);   // 兩側的牆，面朝陽台裡面
        for (const x of [a + 1.3, a + 3.6]) { rod(nQ, F.p(x, y1, 9), F.p(x, y1 - 0.45, 9), 0.02, 0.02, iron, { seg: 4 }); for (let k = 0; k < 3; k++) { const t = k * 2.094 + x, c = Math.cos(t), s = Math.sin(t); fan(T.nA, [F.p(x + c * 0.1 - s * 0.06, y1 - 0.45, 9 + s * 0.1 + c * 0.06), F.p(x + c * 0.62 - s * 0.06, y1 - 0.45, 9 + s * 0.62 + c * 0.06), F.p(x + c * 0.62 + s * 0.06, y1 - 0.45, 9 + s * 0.62 - c * 0.06), F.p(x + c * 0.1 + s * 0.06, y1 - 0.45, 9 + s * 0.1 - c * 0.06)], C('#5a4a3c')); } }
        const zr2 = ZF - 0.12, m = 16, w1 = (b - a) / m; for (const y of [y0 + 0.08, y0 + 0.98]) bx(Q, F, a, b, y, y + 0.05, zr2 - 0.025, zr2 + 0.025, iron, 'fbtd'); for (let k = 0; k <= m; k++) bx(Q, F, a + w1 * k - 0.014, a + w1 * k + 0.014, y0, y0 + 1.0, zr2 - 0.014, zr2 + 0.014, iron, 'fblr'); for (let k = 0; k < m; k++) { const v = k % 2 ? 0.3 : 0.5; for (const y of [y0 + v, y0 + v + 0.24]) bx(nQ, F, a + w1 * k + 0.014, a + w1 * (k + 1) - 0.014, y, y + 0.025, zr2 - 0.01, zr2 + 0.01, iron, 'fbtd'); }
        continue;
      }
      wall(O, F, a, b, y0, y1, [{ x0: a + 0.08, x1: b - 0.08, y0: ys, y1: yt }], conc, { z: zc, depth: 0.1, k: 0.8 }); win(F, a + 0.08, b - 0.08, ys, yt, zc - 0.08, { n: 3, fr: cr, gl: dark, t: 0.07 });
      { const e = edge([x1, z1], [x1, zc]); win(F, x0, x1, ys, yt, z1, { n: 4, fr: cr, gl: dark, tr: 0.62, t: 0.07 }); win(e.G, 0, e.w, ys, yt, 0, { n: 1, fr: cr, gl: dark, tr: 0.62, t: 0.06 }); const l = edge([x0, zc], [x0, z1]); win(l.G, 0, l.w, ys, yt, 0, { n: 1, fr: cr, gl: dark, tr: 0.62, t: 0.06 }); bx(Q, F, x0, x1, yt, yt + 0.06, zc, z1 + 0.04, cr, 'ftlr'); }
      const j = (i * 3 + up) % 4, u = x0 + (x1 - x0) * j / 4, v = u + (x1 - x0) / 4; fan(T.nA, [F.p(u, ys + 0.55, z1 + 0.42), F.p(v, ys + 0.55, z1 + 0.42), F.p(v, ys + 1.15, z1 + 0.05), F.p(u, ys + 1.15, z1 + 0.05)], C('#4a5a64')); // 推開的一扇
      T.stain(F, x0 - 0.1, x1 + 0.15, y0, ys, ZF - 0.2, box, 0.95, 0.85, 0.28, 0.7); bx(O, F, x0 - 0.1, x1 + 0.15, y0, ys, zc, ZF - 0.2, box, 'lrt', 0.92);
      if ((i + up) % 2) ac(F, a + 0.4, y0 + 0.12, zc + 0.3, 0.9);
    }
    for (const [i, y] of [[1, 7.55], [2, 11.3], [3, 7.55], [3, 11.3]]) rod(nQ, F.p(XC + g * i, y - 0.5, ZF + 0.1), F.p(XC + g * i - 0.5, y, ZF + 1.35), 0.035, 0.035, C('#4a4d4e'), { seg: 4 }); // 以前掛招牌的鐵臂
    // 樓下：四間都是黑色圓拱遮雨棚（東邊三間棚子上印白色的 RJ），中間兩間上面一塊白底黑框的長招牌
    const AY = 3.62, AH = 0.95, AR = 1.0, AZ = ZF + 0.11, RJ = [[6, [[0, 0, 0, 10], [0, 10, 4.4, 10], [4.4, 10, 5.8, 8.6], [5.8, 8.6, 5.8, 6.4], [5.8, 6.4, 4.4, 5], [4.4, 5, 0, 5], [2.8, 5, 6, 0]]], [4.6, [[4.6, 10, 4.6, 2], [4.6, 2, 3.2, 0], [3.2, 0, 1.2, 0], [1.2, 0, 0, 1.6]]]];
    const onAwn = (x, v) => { const t = Math.PI / 2 * v; return F.p(x, AY - AH + Math.sin(t) * (AH + 0.014), AZ + Math.cos(t) * (AR + 0.014)); };   // 棚面上的點：v 0 = 前緣、1 = 靠牆
    for (let i = 0; i < n4; i++) { const a = XC + g * i + 0.1, b = XC + g * (i + 1) - 0.1; T.awning(F, a, b, AY, AR, AH, AZ, black, { ribs: 5, seg: 6, skirt: 0.12 });
      if (i < 3) { let x = (a + b) / 2 - 0.32; for (const [w, st] of RJ) { for (const [p, q, r, s2] of st) { const cut = Math.max(1, Math.round(Math.abs(s2 - q) / 3.4)); for (let k = 0; k < cut; k++) { const X = (u, v) => x + (u + v * 0.22) * 0.052, V = (v) => 0.3 + v * 0.04, u0 = p + (r - p) * k / cut, v0 = q + (s2 - q) * k / cut, u1 = p + (r - p) * (k + 1) / cut, v1 = q + (s2 - q) * (k + 1) / cut, l = Math.hypot(u1 - u0, v1 - v0) || 1, nx = -(v1 - v0) / l * 0.75, ny = (u1 - u0) / l * 0.6, P4 = [[u0 - nx, v0 - ny], [u1 - nx, v1 - ny], [u1 + nx, v1 + ny], [u0 + nx, v0 + ny]].map(([u, v]) => onAwn(X(u, v), V(v))); fan(T.nA, P4, C('#e9e9e6'), 1.1); } } x += (w + 1.4) * 0.052; } } }
    { const x0 = XC + g + 0.02, x1 = XC + g * 3 - 0.02, y0 = 3.68, y1 = 4.96, z = ZF + 0.12, xm = x0 + 4.2, frame = (q, W, H, l, r) => { q.fillStyle = '#24272b'; const t = H * 0.032, m = H * 0.045; q.fillRect(l ? m : 0, m, W - (l ? m : 0) - (r ? m : 0), t); q.fillRect(l ? m : 0, H - m - t, W - (l ? m : 0) - (r ? m : 0), t); if (l) q.fillRect(m, m, t, H - 2 * m); if (r) q.fillRect(W - m - t, m, t, H - 2 * m); };
      T.sign(F, x0, xm, y0, y1, z, '#eef0f2', (q, W, H) => frame(q, W, H, 1, 0), { d: 0.14, px: 40, f: 'ltd' });
      T.sign(F, xm, x1, y0, y1, z, '#eef0f2', (q, W, H, t) => { frame(q, W, H, 0, 1); q.fillStyle = '#eef0f2'; q.fillRect(0, 0, W * 0.47, H); q.textBaseline = 'middle'; q.textAlign = 'left'; q.fillStyle = '#1c1e21'; q.font = `900 ${H * 1.4}px Georgia, "Noto Serif", serif`; q.fillText('RJ', W * 0.012, H * 0.56); const cx = W * 0.022 + q.measureText('RJ').width; q.font = `italic 700 ${H * 0.72}px "Segoe Script", "Brush Script MT", "Comic Sans MS", cursive`; let s = H * 0.86; q.font = `italic 800 ${s}px "Segoe Script", "Brush Script MT", "Comic Sans MS", cursive`; while (q.measureText('Cafe').width > W * 0.24) { s -= 1; q.font = `italic 800 ${s}px "Segoe Script", "Brush Script MT", "Comic Sans MS", cursive`; } q.lineWidth = H * 0.02; q.strokeStyle = '#1c1e21'; q.strokeText('Cafe', cx, H * 0.45); q.fillText('Cafe', cx, H * 0.45);
        const c = (x, y, w, h) => q.fillRect(W * x, H * y, W * w, H * h); c(0.755, 0.36, 0.12, 0.05); c(0.77, 0.36, 0.012, 0.42); c(0.85, 0.36, 0.012, 0.42); for (const [x, m] of [[0.7, 1], [0.93, -1]]) { c(x - 0.006, 0.2, 0.012, 0.6); c(m > 0 ? x : x - 0.036, 0.5, 0.036, 0.05); c(m > 0 ? x + 0.028 : x - 0.036, 0.5, 0.01, 0.3); c(m > 0 ? x + 0.004 : x - 0.012, 0.22, 0.01, 0.2); } void t; }, { d: 0.14, px: 88, f: 'rtd' }); }
    // 門口：柱子旁邊的大盆栽、騎樓裡的白色小櫃檯
    let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    const potC = C('#8a4a32'), lf = [C('#3d5a2c'), C('#4a6b33'), C('#33502a')];
    [[XC - 0.05, 0.42, 3.5], [XC + 0.75, 0.5, 1.7], [XC + g - 0.42, 0.45, 2.1], [XC + g + 0.3, 0.55, 1.7], [XC + g * 3 - 0.45, 0.5, 2.2], [XC + g * 3 + 0.55, 0.5, 1.9]].forEach(([x, dz, hh], i) => {
      const z = ZF + dz, r = 0.24; cyl(Q, F, x, z, 0.2, 0.29, 0.02, 0.46, potC, { seg: 10, m: 0 }); cyl(Q, F, x, z, 0.31, 0.31, 0.42, 0.5, shade(potC, 1.15), { seg: 10, m: 0, top: true }); site.post(x, z, 0.3);
      const m = Math.round(20 + hh * 17); for (let k = 0; k < 4; k++) { const t = k * 1.7 + i, o = 0.1 + 0.16 * rnd(); rod(nQ, F.p(x + Math.cos(t) * 0.06, 0.46, z + Math.sin(t) * 0.06), F.p(x + Math.cos(t) * o, hh * (0.75 + 0.2 * rnd()), z + Math.sin(t) * o * 0.8), 0.02, 0.01, C('#5d5040'), { seg: 4 }); }
      for (let k = 0; k < m; k++) { const t = k * 2.4 + i, y = 0.62 + (hh - 0.7) * (k + 0.5) / m, q = (hh > 3 ? 0.3 : 0.5) * Math.sin(Math.PI * Math.min(0.9, 0.25 + 0.7 * (k + 0.5) / m)) * (0.35 + 0.65 * rnd()); fig(T.nA, F.p(x + Math.cos(t) * q, y, z + Math.sin(t) * q * (Math.sin(t) < 0 ? 0.35 : 1)), t, 0.1 + 0.8 * rnd(), 0.32 + 0.14 * rnd(), 0.11, lf[k % 3], 0.75 + 0.5 * rnd()); } });
    { const x = XC + g * 2 - 0.75, z = ZF - 0.95; bx(Q, F, x, x + 1.45, FLO, 1.08, z - 0.45, z, C('#eceeec'), 'fblrt'); bx(Q, F, x - 0.03, x + 1.48, 1.08, 1.13, z - 0.48, z + 0.03, C('#2a2c2f'), 'fblrtd'); panel(S, F, x + 0.2, x + 1.25, 0.45, 0.85, z + 0.013, T.art(1.05, 0.4, '#eceeec', (q, W, H, t) => t('RJ Cafe', 0.5, 0.52, 0.72, '#2a2c2f', { f: 'serif' }), 60)); site.solid(x, x + 1.45, z - 0.45, z); }
    const zi = 8.2; for (let i = 0; i < n4; i++) {
      const a = XC + g * i, h = [{ x0: a + 0.5, x1: a + 3.2, y0: FLO, y1: 2.75 }, { x0: a + 3.6, x1: a + g - 0.45, y0: i % 2 ? FLO : 0.8, y1: 2.75 }], z = zi - 0.15;
      wall(P, F, a, a + g, -0.8, 3.4, h, C('#4a4540'), { z: zi, depth: 0.16 });
      if (i === 3) { win(F, h[0].x0, h[0].x1, FLO, 2.75, z, { n: 2, fr: C('#2a2c2e'), gl: C('#3a3532') }); T.roller(F, h[1].x0, h[1].x1, FLO, 2.75, z, C('#5a5d5e')); }
      else { win(F, h[0].x0, h[0].x1, FLO, 2.75, z, { n: 3, fr: C('#2a2c2e'), gl: C('#3a3532') }); if (h[1].y0 > 0.5) win(F, h[1].x0, h[1].x1, h[1].y0, 2.75, z, { n: 2, fr: C('#2a2c2e'), gl: C('#4a3f34') }); else T.open(F, h[1].x0, h[1].x1, FLO, 2.75, z, ['#7a5434', '#3f4a44', '#b08a4a']); }
    }
    for (let i = 0; i <= n4; i++) { const x = XC + g * i, a = i === 0 ? x + 0.02 : x - 0.28, b = i === n4 ? x - 0.02 : x + 0.28; bx(P, F, a, b, -0.8, 3.75, ZF - 0.55, ZF - 0.006, C('#3b3e42'), 'fblr'); site.solid(a, b, ZF - 0.55, ZF - 0.02); }
    fan(P, [F.p(XC, 3.4, zi), F.p(XB, 3.4, zi), F.p(XB, 3.4, ZF - 0.5), F.p(XC, 3.4, ZF - 0.5)], whiteS, 0.7); bx(P, F, XC, XB, 3.4, 3.75, ZF - 0.5, ZF - 0.03, C('#3b3e42'), 'fbd');
    // 屋頂：鋅板兩坡、後坡短，接到後棟的平頂
    const zr = -0.8, yr = 13.9, ye = 11.7, zb = -6.0, yb = 12.0, line = [[ZF - 0.3, ye], [zr, yr], [zb, yb]];
    for (let i = 0; i < n4; i++) { const a = XC + g * i, b = a + g; T.slope([[a, ye, ZF - 0.3], [b, ye, ZF - 0.3], [b, yr, zr], [a, yr, zr]], zinc, i % 2 ? 0.95 : 1); T.slope([[b, yb, zb], [a, yb, zb], [a, yr, zr], [b, yr, zr]], zinc, i % 2 ? 0.82 : 0.87); if (i) T.parti(a, 0.22, 0.2, line, shade(zinc, 1.12)); }
    { const e = edge([XB, ZF - 0.3], [XB, zb]), pts = [[0, 11.4], [e.w, 11.4], [e.w, yb], [ZF - 0.3 - zr, yr + 0.12], [0, ye + 0.12]]; fan(O, pts.map(([x, y]) => e.G.p(x, y, 0.01)), brownG, 0.95, pts.map(([x, y]) => [x / 3, y / 3])); }
    { const e = edge([XB, zb], [XC, zb]); bx(O, e.G, 0, e.w, 11.2, yb - 0.05, -0.1, 0, conc, 'f', 0.8); }
    fan(A, [F.p(XC, 11.3, ZB), F.p(XC, 11.3, zb), F.p(XB, 11.3, zb), F.p(XB, 11.3, ZB)], C('#8d8c86')); bx(O, F, XC, XC + 0.1, 10.3, top - 0.16, 7.5, ZF, conc, 'l'); bx(O, F, XC, XC + 0.12, 10.4, 11.9, ZB, zb, rear, 'lrt'); bx(O, edge([XB, ZB], [XC, ZB - 0.1]).G, 0, XB - XC, 11.3, 11.9, -0.18, 0, rear, 'bt');
    const { G } = T.rear([XB, ZB], [XC, ZB - 0.1], g, shade(LIME, 0.86), [[0, 4.0, 1.5, 2.6], [4.0, 7.6, 5.1, 6.4], [7.6, 11.9, 8.8, 10.1]], { B: P });
    for (const [x, y] of [[2.2, 4.7], [8.1, 8.1], [14.0, 4.7], [19.9, 8.1]]) { bx(Q, G, x, x + 1.5, y, y + 2.0, 0.005, 0.03, C('#2a2f33'), 'flrtd', 0.9); for (let i = 0; i < 5; i++) bx(nQ, G, x + 0.06 + i * 0.29, x + 0.28 + i * 0.29, y + 0.05, y + 1.95, 0.03, 0.06, C('#3f4a4f'), 'fr'); } // 深色鐵窗
    for (const [x, z] of [[17.5, -8], [8.6, -7.8], [5.9, -8.4]]) T.tank(x, z, 11.3); T.dish(12.2, 11.3, -8.4, 0.8); T.dish(1.2, 11.3, -8.8, 0.5);
    { bx(Q, G, 0.4, XB - XC - 0.4, 3.3, 3.4, 0, 0.95, C('#6d6257'), 'fdt'); for (let x = 1.4; x < 23; x += 3) rod(nQ, G.p(x, 3.3, 0.9), G.p(x, 2.6, 0.03), 0.025, 0.025, C('#55504a'), { seg: 3 }); }
  }

  // ================================================================ 東：紅屋頂的白色拱廊（Wisma Ho Ho Lim）：四間，正中間一道窄拱、招牌和三角山牆
  { const xc = (XE + XC) / 2, top = 10.95, y2 = 4.35, y3 = 7.55, wr = paint('#f1f1ee', 1.5), wd = shade(wr, 0.94), gr = shade(wr, 0.8), blk = C('#2c2e33'), awnR = C('#a32a34'), YA = 2.75;
    const op = [[1.27, 6.76], [8.03, 13.52], [17.18, 22.67], [23.94, 29.43]].map(([a, b]) => [XE + a, XE + b]), cen = [op[1][1], op[2][0]];                  // 四間的開口、中間那一段
    const holes = [...op.slice(0, 2), [xc - 0.95, xc + 0.95], ...op.slice(2)].map(([a, b]) => ({ x0: a, x1: b, y0: YA, y1: 3.72, arch: true }));
    wall(P, F, XE, XC, YA, y2, holes, wr, { z: ZF, depth: 0.5, seg: 10, back: 0.66 });
    const ed = [XE, ...holes.flatMap((h) => [h.x0, h.x1]), XC]; for (let i = 0; i < ed.length; i += 2) { const a = ed[i], b = ed[i + 1]; bx(P, F, a, b, -0.8, YA, ZF - 0.5, ZF, wr, 'fblr'); bx(P, F, a - 0.07, b + 0.07, YA - 0.12, YA + 0.06, ZF - 0.55, ZF + 0.07, wr, 'fblrtd'); bx(P, F, a - 0.05, b + 0.05, FLO, 0.34, ZF - 0.52, ZF + 0.05, wd, 'flrt'); site.solid(a, b, ZF - 0.5, ZF); }
    // 壁柱：從地上一路到屋簷，上面有凹框、二樓頂上一疊方塊的柱頭
    const pil = (a, b) => { const z = ZF + 0.14; bx(P, F, a, b, -0.8, top, ZF - 0.02, z, wr, 'flr'); const m = 0.16; for (const [y0, y1] of [[0.6, 3.6], [4.5, 6.0]]) { for (const [p, q, u, v] of [[a + m, b - m, y0, y0 + 0.04], [a + m, b - m, y1, y1 + 0.04], [a + m, a + m + 0.04, y0, y1], [b - m - 0.04, b - m, y0, y1]]) panel(nP, F, p, q, u, v, z + 0.012, null, gr); }
      for (const [y0, y1, d] of [[6.25, 6.36, 0.09], [6.44, 6.56, 0.06], [6.64, 6.76, 0.06], [6.84, 6.96, 0.06], [7.06, 7.28, 0.14]]) bx(P, F, a - d, b + d, y0, y1, ZF, z + d, wr, 'flrtd'); };
    for (const [a, b] of [[XE + 0.16, op[0][0] - 0.16], [op[0][1] + 0.18, op[1][0] - 0.18], [op[2][1] + 0.18, op[3][0] - 0.18], [op[3][1] + 0.16, XC - 0.16], [cen[0] + 0.02, cen[0] + 0.76], [cen[1] - 0.76, cen[1] - 0.02]]) pil(a, b);
    // 二樓：每間三扇又高又窄的黑百葉，左右兩扇上面有紅色的圓頂遮陽棚
    const wins = op.flatMap(([a, b]) => { const g = (b - a) / 3; return [0, 1, 2].map((i) => ({ x0: a + g * (i + 0.5) - 0.42, x1: a + g * (i + 0.5) + 0.42, y0: 4.72, y1: 6.75, i, c: a + g * (i + 0.5) })); });
    wall(P, F, XE, XC, y2, y3, wins, wr, { z: ZF, depth: 0.3 });
    const shell = (c, y, w, r, h) => { const M = 6, N = 2, at = (i, j) => { const t = Math.PI * (i / M), u = Math.PI / 2 * (j / N); return F.p(c - Math.cos(t) * w / 2 * (1 - 0.25 * (1 - Math.cos(u))), y + h * Math.sin(u), ZF + 0.02 + (0.35 + 0.65 * Math.sin(t)) * r * Math.cos(u) * (i === 0 || i === M ? 0 : 1)); }; for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) fan(A, [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)], awnR, (0.8 + 0.12 * j) * (i % 2 ? 0.9 : 1.05)); for (let i = 0; i < M; i++) { const a = at(i, 0), b = at(i + 1, 0), d = i % 2 ? 0.1 : 0.15; fan(A, [[a[0], a[1] - d, a[2]], [b[0], b[1] - d, b[2]], b, a], awnR, 0.72); } };
    wins.forEach((h, k) => { panel(GL, F, h.x0, h.x1, h.y0, h.y1, ZF - 0.29, null, C('#30383d')); bx(nQ, F, h.c - 0.025, h.c + 0.025, h.y0, h.y1, ZF - 0.29, ZF - 0.25, C('#c9ccca'), 'f'); bx(P, F, h.x0 - 0.1, h.x1 + 0.1, h.y0 - 0.1, h.y0, ZF, ZF + 0.12, wr, 'flrtd');
      const ang = [0.25, 0.75, 0.55, 0.1][k % 4], w = 0.42, dx = Math.cos(ang) * w, dz = Math.sin(ang) * w; for (const s of [1, -1]) { const xh = s > 0 ? h.x0 : h.x1, xe = xh + s * dx, z0 = ZF + 0.02, z1 = ZF + 0.02 + dz, l = s > 0 ? [xh, z0, xe, z1] : [xe, z1, xh, z0]; const u = partUV(PARTS.LOUVRE), q = [F.p(l[0], h.y0 + 0.03, l[1]), F.p(l[2], h.y0 + 0.03, l[3]), F.p(l[2], h.y1, l[3]), F.p(l[0], h.y1, l[1])]; PT.quad(q[0], q[1], q[2], q[3], u, blk); if (ang > 0.2) PT.quad(q[1], q[0], q[3], q[2], u, blk, [0.7, 0.7, 0.7, 0.7]); }
      if (h.i !== 1) shell(h.c, 6.72, 1.5, 0.95, 0.72); else bx(P, F, h.x0 - 0.14, h.x1 + 0.14, h.y1 + 0.08, h.y1 + 0.17, ZF, ZF + 0.14, wr, 'flrtd'); });
    // 三樓：白欄板陽台（三組花磚孔）、退進去的牆、屋簷下的橫樑
    bx(P, F, XE, XC, y3 - 0.04, y3 + 0.1, ZF - 0.2, ZF + 0.12, wr, 'fltd'); const bal = 8.72, lin = 10.05, zz = 8.9;
    for (const [a, b] of [...op, [cen[0] + 0.76, cen[1] - 0.76]]) { const mid = b - a < 3, y0 = mid ? 6.55 : y3 + 0.1; bx(P, F, a, b, y0, mid ? 9.0 : bal, ZF - 0.22, ZF, wr, 'fbt'); bx(P, F, a - 0.02, b + 0.02, mid ? 9.0 : bal, mid ? 9.1 : bal + 0.1, ZF - 0.27, ZF + 0.08, wr, 'fbtd');
      if (!mid) for (let j = 0; j < 3; j++) for (const u of [-0.55, 0.05]) { const x = a + (b - a) * (j + 0.5) / 3 + u, y = 7.98; panel(Q, F, x, x + 0.5, y, y + 0.5, ZF + 0.012, null, C('#7d878f')); disc(nQ, F, x + 0.25, y + 0.25, 0.24, ZF + 0.02, C('#c3c8cc'), { seg: 4 }); disc(nQ, F, x + 0.25, y + 0.25, 0.11, ZF + 0.028, C('#6a747c'), { seg: 8 }); }
      const hs = mid ? [{ x0: a + 0.3, x1: b - 0.3, y0: 9.15, y1: 9.95 }] : [{ x0: a + 0.5, x1: a + 1.5, y0: 8.9, y1: 9.9 }, { x0: a + 2.1, x1: a + 3.4, y0: y3 + 0.1, y1: 9.9 }, { x0: a + 3.9, x1: b - 0.4, y0: 8.9, y1: 9.9 }]; wall(P, F, a - 0.7, b + 0.7, y3, top, hs, wd, { z: zz, depth: 0.12, k: 0.86 }); for (const h of hs) win(F, h.x0, h.x1, h.y0, h.y1, zz - 0.11, { n: 2, fr: C('#5d6468'), t: 0.06 }); }
    bx(P, F, XE, XC, lin, top, ZF - 0.3, ZF, wr, 'fbd'); bx(P, F, XE, XC, lin + 0.28, lin + 0.36, ZF, ZF + 0.05, wr, 'ftd'); for (const [a, b] of [[XE, op[0][0]], [op[0][1], op[1][0]], [op[1][1], cen[0] + 0.76], [cen[1] - 0.76, op[2][0]], [op[2][1], op[3][0]], [op[3][1], XC]]) bx(P, F, a, b, y3, lin, ZF - 0.5, ZF, wr, 'fblr');
    fan(P, [F.p(XE, y3 + 0.09, ZF - 0.2), F.p(XC, y3 + 0.09, ZF - 0.2), F.p(XC, y3 + 0.09, zz), F.p(XE, y3 + 0.09, zz)], wr, 0.9); fan(P, [F.p(XE, top - 0.6, zz), F.p(XC, top - 0.6, zz), F.p(XC, top - 0.6, ZF), F.p(XE, top - 0.6, ZF)], wr, 0.62);
    for (const [a, b] of [[XE - 0.05, cen[0]], [cen[1], XC]]) bx(Q, F, a, b, top - 0.02, top + 0.16, ZF, ZF + 0.32, C('#4d5256'), 'fblrtd'); for (const x of [op[0][1] + 0.64, op[2][1] + 0.64, XE + 0.6]) T.pipe(F, x + 0.5, 7.4, 10.8, ZF + 0.14, C('#e6e6e2'));
    // 中間：招牌、三角山牆（凸字 WISMA HO HO LIM）、後面的紅瓦小屋頂
    const a = cen[0], b = cen[1], zt = ZF + 0.14, yg = 11.15, pk = 13.35; T.sign(F, a + 0.84, b - 0.84, 6.7, 8.85, ZF, '#f1f1ee', (g, W, H, t) => { t('KUCHING', 0.5, 0.2, 0.15, '#26282b', { wt: 800 }); t('CSSC', 0.5, 0.44, 0.32, '#8e2440', { wt: 900, max: 0.9 }); ['COMMUNITY', 'SOCIAL SUPPORT', 'CENTRE'].forEach((s, i) => t(s, 0.5, 0.69 + i * 0.095, 0.085, '#26282b')); }, { d: 0.03, px: 62 });
    bx(P, F, a, b, lin, yg, ZF - 0.4, zt, wr, 'fblr'); bx(P, F, a - 0.12, b + 0.12, yg - 0.1, yg + 0.08, ZF - 0.4, zt + 0.1, wr, 'flrtd');
    fan(P, [F.p(a - 0.12, yg + 0.05, zt), F.p(b + 0.12, yg + 0.05, zt), F.p(xc, pk, zt)], wr); fan(P, [F.p(b + 0.12, yg + 0.05, ZF - 0.3), F.p(a - 0.12, yg + 0.05, ZF - 0.3), F.p(xc, pk, ZF - 0.3)], wr, 0.7);
    fan(P, [F.p(xc, pk, zt), F.p(b + 0.12, yg + 0.05, zt), F.p(b + 0.12, yg + 0.05, ZF - 0.3), F.p(xc, pk, ZF - 0.3)], wr, 0.95); fan(P, [F.p(a - 0.12, yg + 0.05, zt), F.p(xc, pk, zt), F.p(xc, pk, ZF - 0.3), F.p(a - 0.12, yg + 0.05, ZF - 0.3)], wr, 0.95);
    { const s = 0.24, wd2 = (tx) => [...tx].reduce((l, c) => l + (c === ' ' ? s * 0.5 : (STROKES[c].w + 2.6) * s / 10), 0) - 0.26 * s; for (const [tx, y] of [['WISMA', 11.95], ['HO HO LIM', 11.58]]) T.word(F, tx, xc - wd2(tx) / 2, y, s, 0.05, zt, zt + 0.015, C('#a3a7a9'), { B: nQ, dark: 0 }); }
    // 屋頂
    const zr = -0.4, yr = 15.5, ye = 11.05, zf = ZF + 0.3, zb = -10.55, line = [[zf, ye], [zr, yr], [zb, ye]], cut = [XE - 0.05, (op[0][1] + op[1][0]) / 2, xc, (op[2][1] + op[3][0]) / 2, XC];
    for (let i = 0; i < 4; i++) { const p = cut[i], q = cut[i + 1]; T.slope([[p, ye, zf], [q, ye, zf], [q, yr, zr], [p, yr, zr]], redRoof, i % 2 ? 0.95 : 1); T.slope([[q, ye, zb], [p, ye, zb], [p, yr, zr], [q, yr, zr]], redRoof, i % 2 ? 0.84 : 0.88); if (i) T.parti(p, 0.26, 0.24, i === 2 ? [[8.6, ye + (zf - 8.6) * (yr - ye) / (zf - zr)], [zr, yr], [zb, ye]] : line, C('#c65a46')); }
    T.parti(XC - 0.13, 0.26, 0.24, line, C('#b8513f')); for (const x of [cut[1], cut[3]]) bx(P, F, x - 0.12, x + 0.12, ye + 0.3, ye + 1.3, zf - 0.9, zf - 0.65, wr, 'fblrt');
    const zq = (y, s = 1) => (s > 0 ? zf - (y - ye) / (yr - ye) * (zf - zr) : zb + (y - ye) / (yr - ye) * (zr - zb));
    { const t0 = pk - 0.08, t1 = yg - 0.1, h2 = (b - a) / 2 + 0.2; for (const s of [1, -1]) { const e = xc + s * h2, pts = [[e, t1, ZF - 0.28], [e, t1, zq(t1)], [xc, t0, zq(t0)], [xc, t0, ZF - 0.28]]; T.slope(s > 0 ? pts : [pts[1], pts[0], pts[3], pts[2]], redRoof, 0.93); } }
    for (let i = 0; i < 4; i++) { const c = (cut[i] + cut[i + 1]) / 2, h = 1.0, y0 = ye + 0.55, y1 = y0 + 1.0, yk = y1 + 0.75, z0 = zq(y0, -1), G = edge([c + h, z0], [c - h, z0]).G; // 後坡的小老虎窗
      fan(P, [G.p(0, y0, 0), G.p(2 * h, y0, 0), G.p(2 * h, y1, 0), G.p(h, yk, 0), G.p(0, y1, 0)], wd, 0.9); win(G, 0.35, 1.65, y0 + 0.15, y1, 0.015, { n: 2, fine: true });
      for (const s of [1, -1]) { const x = c + s * h; fan(P, s > 0 ? [F.p(x, y0, z0), F.p(x, y1, z0), F.p(x, y1, zq(y1, -1))].reverse() : [F.p(x, y0, z0), F.p(x, y1, z0), F.p(x, y1, zq(y1, -1))], wd, 0.85); const e = c + s * (h + 0.18), ya = y1 - 0.135, pts = [[e, ya, z0 - 0.2], [e, ya, zq(ya, -1)], [c, yk + 0.02, zq(yk, -1)], [c, yk + 0.02, z0 - 0.2]]; T.slope(s < 0 ? pts : [pts[1], pts[0], pts[3], pts[2]], redRoof, 0.92); } }
    // 騎樓裡面
    const zi = 8.1, hs = op.flatMap(([p, q], i) => (i % 2 ? [{ x0: p + 0.2, x1: p + 2.4, y0: FLO, y1: 2.9, t: 0 }, { x0: p + 2.8, x1: q - 0.2, y0: FLO, y1: 2.9, t: 1 }] : [{ x0: p + 0.3, x1: q - 1.6, y0: FLO, y1: 2.9, t: 1 }, { x0: q - 1.2, x1: q - 0.2, y0: FLO, y1: 2.7, t: 2 }])); hs.push({ x0: xc - 0.7, x1: xc + 0.7, y0: FLO, y1: 2.7, t: 2 }); hs.sort((p, q) => p.x0 - q.x0);
    wall(P, F, XE, XC, -0.8, 3.95, hs, wr, { z: zi, depth: 0.16, k: 0.92 }); hs.forEach((h) => { if (h.t === 0) T.roller(F, h.x0, h.x1, h.y0, h.y1, zi - 0.15, paint('#d9dad8', 1.0)); else win(F, h.x0, h.x1, h.y0, h.y1, zi - 0.15, { n: h.t === 1 ? 3 : 1, fr: h.t === 1 ? alu : C('#2f3234'), gl: C('#39444a'), tr: 0.8 }); });
    fan(P, [F.p(XE, 3.95, zi), F.p(XC, 3.95, zi), F.p(XC, 3.95, ZF - 0.5), F.p(XE, 3.95, ZF - 0.5)], wr, 0.7); bx(P, F, XE, XE + 0.12, -0.8, 3.95, zi, ZF - 0.5, wr, 'lr', 0.9);
    for (const x of [op[0][0] + 0.2, op[2][0] + 0.2, op[3][0] + 0.2]) { for (const y of [0.55, 0.98]) bx(nQ, F, x, x + 1.7, y, y + 0.05, ZF - 0.32, ZF - 0.27, C('#2a2c2e'), 'fbtd'); for (const u of [0, 1.65]) bx(nQ, F, x + u, x + u + 0.05, FLO, 1.03, ZF - 0.32, ZF - 0.27, C('#2a2c2e'), 'fblr'); site.seg(x, ZF - 0.3, x + 1.7, ZF - 0.3, 0, 1.0); } // 坡道的黑欄杆
    // 後牆、東端山牆、朝西露出來的山牆
    T.rear([XC, ZB - 0.1], [XE, -10.4], 5.1, wd, [[0, 4.1, 1.5, 2.6], [4.1, 7.5, 5.1, 6.5], [7.5, 11.05, 8.5, 9.9]], { k: 0.95, B: P, clean: 1 }); { const e = edge([XC, zb - 0.02], [XE - 0.05, zb - 0.02]); bx(Q, e.G, 0, e.w, ye - 0.2, ye + 0.02, 0, 0.12, C('#6d7274'), 'fbtdlr'); }
    { const e = edge([XE, -10.4], [XE, ZF]), c = paint('#dfd9cb', 1.3), zx = (z) => z + 10.4, ws = [4, 9, 14.5].flatMap((x) => [{ x0: x, x1: x + 1.2, y0: 5, y1: 6.4 }, { x0: x, x1: x + 1.2, y0: 8.4, y1: 9.8 }]); for (const [y0, y1] of [[-0.8, 4.1], [4.1, 7.5], [7.5, 11]]) wall(O, e.G, 0, e.w, y0, y1, ws.filter((q) => q.y0 > y0 && q.y0 < y1), c, { depth: 0.14, k: 0.9 }); for (const q of ws) win(e.G, q.x0, q.x1, q.y0, q.y1, -0.13, { fine: true, fr: C('#c9ccca') });
      const pts = [[0, 11], [e.w, 11], [zx(zr), yr]]; fan(O, pts.map(([x, y]) => e.G.p(x, y, 0)), c, 0.9, pts.map(([x, y]) => [x / 3, y / 3])); T.stain(e.G, 0, e.w, 7.4, 7.6, 0.03, c, 0.7, 0.85, 0.3, 0.8); for (const x of [7.4, 12.6]) T.pipe(e.G, x, 0, 10.8, 0.02, C('#b5b3aa')); }
    { const e = edge([XC, ZF - 0.3], [XC, ZB - 0.1]), zx = (z) => ZF - 0.3 - z, pts = [[0, 10.4], [e.w, 10.4], [e.w, ye], [zx(zr), yr + 0.05], [0, ye]]; fan(O, pts.map(([x, y]) => e.G.p(x, y, 0.01)), brownG, 1, pts.map(([x, y]) => [x / 3, y / 3])); }
  }

  // ---- 中、東兩段的騎樓地板和台階邊
  for (const [p, q, z] of [[XE, XC, 8.1], [XC, XB, 8.2]]) { const u = (x) => (x - XE) / (XB - XE) * 22.6; T.FL.quad(F.p(p, FLO, ZF - 0.02), F.p(q, FLO, ZF - 0.02), F.p(q, FLO, z), F.p(p, FLO, z), [u(p), 0, u(q), (ZF - 0.02 - z) / 2.38], shade(C('#eae2d6'), 1.5)); }   // 地板只鋪到各段店面的牆，不要跟門檻疊在同一平面 bx(P, F, XE, XB, -0.8, FLO, ZF - 0.2, ZF - 0.02, conc, 'f');
  site.floor(XE, XB, 8.1, ZF - 0.02);

  // ================================================================ 碰撞：店面線後面全部實心
  const sol = [[XE, 8.1], [XC, 8.1], [XC, 8.2], ...inn, [33.62, -10.0], [XB, ZB], [XE, -10.4]];
  sol.forEach((p, i) => { const q = sol[(i + 1) % sol.length]; site.seg(p[0], p[1], q[0], q[1]); });
  T.done();
}
