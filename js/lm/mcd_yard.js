// 張和興／麥當勞／MIXUE 那一棟（#39823）四周地上的東西，照 2026-02 街景：騎樓外的瓷磚地、水溝蓋、破水泥和雜草，停車場外圈的樹籬和圓灌木、
// 綠色停車牌、不准進入牌、綠燈桿、變電箱，後巷的垃圾子車、垃圾堆、人孔蓋。柏油、停車格、草地、紅磚在 tools/build_map.py（TEO_YARD）、build_paving.py。
// 座標：at(u, v) 跟 build_map.py 的 _teo 一樣（u 從房子西面往東、v 從南面往北）；其他直接寫資料座標 [東, 北]。
import { C, WHITE, shade, fan, panel, cyl, disc, rod, PARTS, partUV, Frame } from '../lmkit.js';
import { ball } from './cat_column.js';
import { ground, leaf } from './bazaar_median.js';
import { hedger } from './court_yard.js';

const at = (u, v) => [382.79 + 0.9534 * u + 0.3016 * v, -249.89 - 0.3016 * u + 0.9534 * v];
const rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 4.3) * 43758.5453; return v - Math.floor(v); };

export default function yard(site, kit) {
  const { w, lv, V, K, N, at: fr } = ground(kit), su = partUV(PARTS.SHRUB);
  const conc = C('#a7a398'), concD = C('#8b867a'), black = C('#1f2122'), grate = C('#5e5a50'), steel = C('#8f9496');
  const uv = (u, v, h) => { const p = at(u, v); return V(p[0], p[1], h); };
  // 貼在地上的一塊（離地 h）；朝上
  const flat = (B, u0, u1, v0, v1, h, col, k = 1, t = null) => fan(B, [uv(u0, v0, h), uv(u1, v0, h), uv(u1, v1, h), uv(u0, v1, h)], col, k, t && [[u0 / t, v0 / t], [u1 / t, v0 / t], [u1 / t, v1 / t], [u0 / t, v1 / t]]);
  const near = (u, v, n) => { const p = at(u, v); return N(p[0], p[1], n); }, far = (u, v, n) => { const p = at(u, v); return K(p[0], p[1], n); };
  // 沿著一個方向的方塊：中心 [東, 北]、朝向（正面往哪，資料座標）
  const face = (x, y, dx, dy) => { const l = Math.hypot(dx, dy), nx = dx / l, nz = -dy / l; return new Frame(x, -y, nz, -nx, nx, nz); };

  // ================================================================ 騎樓外面的地
  flat(far(-1, 25, 'floor'), -1.72, -0.02, 21.7, 28.95, 0.03, C('#d8b795'), 1, 2.4);                    // 張和興門口：米色瓷磚
  for (const v of [21.62, 28.95]) flat(far(-1, v, 'plaster'), -1.74, -0.02, v, v + 0.1, 0.034, conc, 0.95, 3);
  for (const [v0, v1] of [[8.1, 12.6], [16.2, 20.6]]) { const F = site.F; F.box(far(-1, v0, 'lwall'), 14.5 - v1, 14.5 - v0, -0.1, 0.075, 10.41, 11.5, C('#d5d6d4'), 'flrt', 3, 1); }     // 麥當勞門口的白瓷磚踏階
  flat(far(-1, 4, 'plaster'), -1.72, -0.02, 0.0, 7.9, 0.026, C('#8f8566'), 0.95, 3);                      // MIXUE 門口：長了青苔的水泥
  // 水溝蓋：深色的溝＋一條條鐵條，隔幾塊換成水泥蓋板
  const drain = (u0, v0, u1, v1, wd, id, plain = 4) => {
    const L = Math.hypot(u1 - u0, v1 - v0), a = (u1 - u0) / L, b = (v1 - v0) / L, n = Math.round(L / 0.95), g = L / n, P = (s, o, h) => uv(u0 + a * s - b * o, v0 + b * s + a * o, h);
    for (let i = 0; i < n; i++) {
      const s0 = g * i + 0.02, s1 = g * (i + 1) - 0.02, um = u0 + a * s0, vm = v0 + b * s0, q = near(um, vm, 'prop');
      if ((i * 7 + id) % plain === 0 || rnd(i, id) > 0.82) { fan(near(um, vm, 'plaster'), [P(s0, -wd / 2, 0.036), P(s1, -wd / 2, 0.036), P(s1, wd / 2, 0.036), P(s0, wd / 2, 0.036)], concD, 0.8 + 0.3 * rnd(i, id + 1), [[0, 0], [0.3, 0], [0.3, 0.2], [0, 0.2]]); continue; }
      fan(q, [P(s0, -wd / 2, 0.03), P(s1, -wd / 2, 0.03), P(s1, wd / 2, 0.03), P(s0, wd / 2, 0.03)], black);
      const m = 7; for (let j = 0; j <= m; j++) { const s = s0 + (s1 - s0 - 0.045) * j / m; fan(q, [P(s, -wd / 2, 0.045), P(s + 0.045, -wd / 2, 0.045), P(s + 0.045, wd / 2, 0.045), P(s, wd / 2, 0.045)], grate, 0.85 + 0.35 * rnd(i, j)); }
      for (const o of [-wd / 2, wd / 2 - 0.04]) fan(q, [P(s0, o, 0.047), P(s1, o, 0.047), P(s1, o + 0.04, 0.047), P(s0, o + 0.04, 0.047)], shade(grate, 1.25));
    }
  };
  drain(-1.98, 0.8, -1.98, 21.4, 0.42, 1, 5); drain(-1.98, 21.8, -1.98, 29.6, 0.42, 2, 2); drain(0.2, -0.62, 18.2, -0.62, 0.5, 3, 6); drain(18.6, 29.62, 0.2, 29.62, 0.5, 5, 2);
  // 北邊那一條破破的水泥塊
  for (let i = 0; i < 15; i++) { const u = 0.3 + i * 1.23, h = 0.05 + 0.05 * rnd(i, 7), d = 0.05 * (rnd(i, 8) - 0.5); if (rnd(i, 9) < 0.2) continue; const F = site.F; F.box(near(u, 30, 'plaster'), 14.5 - 30.3 + d, 14.5 - 29.95 + d, -0.1, h, 10.4 - u - 1.12, 10.4 - u, conc, 'fblrt', 2, 0.72 + 0.3 * rnd(i, 10)); }
  // 溝邊的雜草
  const weed = (u, v, s, id) => { const p = at(u, v), B = near(u, v, 'awn'), y = lv(p[0], p[1]); for (let i = 0; i < 9; i++) { const a = i * 2.4 + id, r = 0.06 * rnd(i, id); leaf(B, [p[0] + Math.cos(a) * r, y + 0.02, -p[1] + Math.sin(a) * r], a, 0.5 + 0.8 * rnd(i, id + 3), s * (0.7 + 0.6 * rnd(i, id + 5)), s * 0.13, i % 3 ? C('#5f8a38') : C('#7da24a'), 0.7 + 0.5 * rnd(i, id + 6)); } };
  for (let i = 0; i < 16; i++) { weed(1 + i * 1.12 + rnd(i, 21), -0.95 + 0.12 * rnd(i, 22), 0.07 + 0.2 * rnd(i, 23) * rnd(i, 27), i); if (i % 2) weed(0.6 + i * 1.15, 30.28, 0.12 + 0.14 * rnd(i, 24), i + 30); if (i % 2 === 0) weed(-2.2 + 0.5 * rnd(i, 25), 0.4 + i * 1.2, 0.14 + 0.2 * rnd(i, 26), i + 60); }
  for (const [u, v] of [[-1.75, 28.9], [-0.25, 29.6], [6.9, -0.9], [10.95, -0.92]]) weed(u, v, 0.42, u * 7);

  // ================================================================ 後巷：人孔蓋、垃圾子車、垃圾堆
  const cover = (u, v, a, b, h = 0.016) => { const q = near(u, v, 'plaster'), p = at(u, v), y = (w.lvl ? w.lvl(p[0], -p[1]) : 0) - lv(p[0], p[1]); flat(q, u - a, u + a, v - b, v + b, y + h, C('#b0aca0'), 1, 2); flat(near(u, v, 'prop'), u - a + 0.16, u + a - 0.16, v - b + 0.16, v + b - 0.16, y + h + 0.014, C('#5d5346'), 0.9); };
  cover(21.7, 15.4, 0.5, 0.42); cover(21.6, 16.7, 0.42, 0.36); cover(22.3, 2.3, 0.6, 0.5); cover(21.9, 1.1, 0.45, 0.35); cover(22.0, 9.6, 0.45, 0.4);
  const bag = (x, y, h, s, col, id) => { const F = fr(x, y); ball(N(x, y, 'prop'), F, 0, h + s * 0.62, 0, s, s * 0.72, s * 0.85, col, 7, 4, 0.8 + 0.3 * rnd(id, 2)); rod(N(x, y, 'prop'), F.p(0, h + s * 1.2, 0), F.p(0.05, h + s * 1.5, 0.03), s * 0.16, s * 0.28, col, { seg: 5 }); };
  { // 綠色垃圾子車（停在東北角牆邊，蓋子打開、垃圾滿出來）
    const [x, y] = at(21.75, 25.9), g = lv(x, y), H = face(x, y, 0.55, 0.84), Q = K(x, y, 'prop'), q = N(x, y, 'prop'), gr = C('#1f5a3c');
    const pt = (sx, sz, h, k) => H.p(sx * 0.62 * k, g + h, sz * 0.42 * k), b = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
    for (let i = 0; i < 4; i++) { const [a, c] = [b[i], b[(i + 1) % 4]]; fan(Q, [pt(...a, 0.22, 0.86), pt(...c, 0.22, 0.86), pt(...c, 1.12, 1.04), pt(...a, 1.12, 1.04)], gr, [1, 0.85, 1, 0.8][i]); fan(q, [pt(...c, 1.12, 0.96), pt(...a, 1.12, 0.96), pt(...a, 0.9, 0.95), pt(...c, 0.9, 0.95)], shade(gr, 0.4)); }
    H.box(Q, -0.7, 0.7, g + 1.1, g + 1.17, 0.4, 0.5, shade(gr, 1.2), 'fblrtd', 0); H.box(Q, -0.7, 0.7, g + 1.1, g + 1.17, -0.5, -0.4, shade(gr, 1.2), 'fblrtd', 0); H.box(q, -0.2, 0.3, g + 0.62, g + 0.95, 0.42, 0.435, C('#dfe3e6'), 'fblrt', 0); fan(q, [pt(-1, 1, 0.9, 0.95), pt(1, 1, 0.9, 0.95), pt(1, -1, 0.9, 0.95), pt(-1, -1, 0.9, 0.95)], C('#4a453c'));
    for (const [a, c] of [[-0.48, 0.3], [0.48, 0.3], [0.48, -0.3], [-0.48, -0.3]]) { const p = H.p(a, 0, c); cyl(q, new Frame(p[0], p[2], 1, 0, 0, 1), 0, 0, 0.09, 0.09, g, g + 0.2, black, { seg: 6, m: 0, top: true }); }
    const o = (a, c) => { const p = H.p(a, 0, c); return [p[0], -p[2]]; }; bag(...o(-0.3, 0.05), g + 0.95, 0.34, C('#d8d6d2'), 1); bag(...o(0.12, -0.05), g + 1.0, 0.36, C('#c9ccd0'), 2); bag(...o(-0.05, 0.2), g + 1.1, 0.22, C('#c45a4a'), 3); H.box(q, 0.25, 0.68, g + 1.15, g + 1.2, -0.3, 0.25, C('#b08a5a'), 'fblrtd', 0);
    w.addCircle(x, -y, 0.62); const s = H.p(0.35, 0, 0), t = H.p(-0.35, 0, 0); w.addCircle(s[0], s[2], 0.5); w.addCircle(t[0], t[2], 0.5);
  }
  for (const [u, v, s, c] of [[21.35, 3.0, 0.42, '#1b1c1e'], [21.4, 3.9, 0.38, '#232427'], [21.85, 3.4, 0.3, '#1b1c1e'], [21.3, 4.7, 0.3, '#2a2b2e'], [21.95, 2.75, 0.2, '#c86a3a'], [22.1, 4.0, 0.2, '#d9d4cc']]) { const p = at(u, v); bag(p[0], p[1], lv(p[0], p[1]) - 0.02, s, C(c), Math.round(u * 10)); }
  { const p = at(21.6, 3.5); w.addCircle(p[0], -p[1], 0.7); }
  { // MIXUE 門口的綠色帶輪垃圾桶
    const [x, y] = at(-0.5, 7.4), g = lv(x, y) + 0.03, H = face(x, y, -0.95, 0.3), q = N(x, y, 'prop'), gr = C('#4c5f3a'); H.box(K(x, y, 'prop'), -0.27, 0.27, g + 0.08, g + 0.9, -0.3, 0.28, gr, 'fblrt', 0); H.box(q, -0.31, 0.31, g + 0.88, g + 0.96, -0.34, 0.33, shade(gr, 1.2), 'fblrtd', 0); H.box(q, -0.27, 0.27, g, g + 0.16, -0.3, -0.14, black, 'fblr', 0); bag(x, y, g + 0.92, 0.26, C('#b79ad0'), 9); w.addCircle(x, -y, 0.34);
  }

  // ================================================================ 停車場外圈：樹籬、圓灌木（離路緣石 2.3 公尺，紅磚人行道的裡側）
  const hedge = hedger(kit), line = (P, W, H, id) => { for (let i = 0; i < P.length - 1; i++) hedge([[P[i], P[i + 1]], W, H], id + i, true); };
  line([[370.6, -219.4], [368.2, -227.0], [366.0, -234.4]], 0.6, 0.6, 61); line([[366.6, -237.8], [369.4, -243.0], [372.1, -247.9], [374.8, -252.1]], 0.6, 0.65, 71); line([[375.6, -253.2], [378.5, -257.2], [382.4, -262.0], [385.6, -265.7]], 0.6, 0.65, 81);
  const bush = (x, y, r, h, id, c1 = '#4f7a30', c2 = '#6a9340') => { // 修成圓球的灌木：貼圖的一團＋外面一層小葉片
    const g = lv(x, y), B = N(x, y, 'awn'), Q = K(x, y, 'partsA'), a1 = C(c1), a2 = C(c2); ball(K(x, y, 'awn'), fr(x, y), 0, g + h * 0.5, 0, r * 0.86, h * 0.5, r * 0.86, a1, 10, 6, 0.8);
    for (let i = 0; i < 3; i++) { const a = rnd(i, id) + i * Math.PI / 3, c = Math.cos(a) * r, s = Math.sin(a) * r; Q.quad([x - c, g - 0.02, -y - s], [x + c, g - 0.02, -y + s], [x + c, g + h * 1.06, -y + s], [x - c, g + h * 1.06, -y - s], su, WHITE, [0.55, 0.55, 1, 1], [0, 1, 0]); }
    for (let i = 0; i < 190; i++) { const a = i * 2.4, t = Math.acos(1 - 1.75 * (i + 0.5) / 190), q = Math.sin(t) * r * 0.88; leaf(B, [x + Math.cos(a) * q, g + h * 0.5 + Math.cos(t) * h * 0.5, -y + Math.sin(a) * q], a + rnd(i, id) - 0.5, 0.1 + 0.8 * rnd(i, id + 1), 0.2, 0.075, i % 3 ? a1 : a2, 0.7 + 0.45 * (Math.cos(t) + 1) / 2); }
    w.addCircle(x, -y, r * 0.8);
  };
  bush(366.3, -221.6, 0.85, 1.35, 1); bush(364.9, -231.6, 0.75, 1.2, 2); bush(388.0, -267.9, 0.7, 1.1, 3, '#6a8f3a', '#9ab94a'); bush(371.6, -215.6, 0.7, 1.05, 4, '#7a3f3a', '#a8584a');

  // ================================================================ 牌子、燈桿、變電箱
  { // 綠色停車牌：上面一個藍底的 P，下面幾行小字（看不清楚的不寫，畫成白條）
    const [x, y] = [365.4, -225.2], g = lv(x, y), Q = K(x, y, 'prop'), S = N(x, y, 'lsign'), pic = kit.art(90, 150, (c, W, H) => { c.fillStyle = '#1d6e50'; c.fillRect(0, 0, W, H); c.strokeStyle = '#e8efe8'; c.lineWidth = 2; c.strokeRect(4, 4, W - 8, H - 8); c.fillStyle = '#e8efe8'; c.fillRect(W * 0.3, H * 0.07, W * 0.4, W * 0.4); c.fillStyle = '#1f4fa8'; c.fillRect(W * 0.33, H * 0.088, W * 0.34, W * 0.34); c.fillStyle = '#fff'; c.font = `800 ${W * 0.32}px "Barlow Condensed", Arial, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', W / 2, H * 0.205); c.fillStyle = '#dfe9e2'; for (let i = 0; i < 6; i++) c.fillRect(W * (i % 3 === 0 ? 0.24 : 0.16), H * (0.42 + i * 0.085), W * (i % 3 === 0 ? 0.52 : 0.68), H * 0.022); });
    for (const o of [-0.62, 0.62]) { const p = face(x, y, 1, 0.12).p(o, 0, 0); cyl(Q, new Frame(p[0], p[2], 1, 0, 0, 1), 0, 0, 0.05, 0.05, g, g + 3.6, C('#3f7a5c'), { seg: 6, m: 0, top: true }); w.addCircle(p[0], p[2], 0.12); }
    const H = face(x, y, 1, 0.12); H.box(Q, -0.85, 0.85, g + 1.35, g + 4.1, -0.03, 0.03, C('#1d6e50'), 'lrtd', 0); panel(S, H, -0.85, 0.85, g + 1.35, g + 4.1, 0.062, pic); H.box(Q, -0.85, 0.85, g + 1.35, g + 4.1, 0.03, 0.05, C('#1d6e50'), 'flrtd', 0); H.box(Q, -0.85, 0.85, g + 1.35, g + 4.1, -0.05, -0.03, C('#1d6e50'), 'blrtd', 0); panel(S, face(x, y, -1, -0.12), -0.85, 0.85, g + 1.35, g + 4.1, 0.062, pic);
  }
  { // 不准進入：紅圓牌白橫條，站在小路東口的草地尖上，朝著大馬路上想轉進來的車
    const [x, y] = [412.6, -220.0], g = lv(x, y), Q = K(x, y, 'prop'), H = face(x, y, 0.35, 0.94); cyl(Q, fr(x, y), 0, 0, 0.035, 0.035, g, g + 2.75, steel, { seg: 6, m: 0, top: true });
    disc(Q, H, 0, g + 2.45, 0.38, 0.06, C('#e9e7de'), { seg: 20 }); disc(Q, H, 0, g + 2.45, 0.35, 0.074, C('#b3261e'), { seg: 20 }); H.box(Q, -0.24, 0.24, g + 2.38, g + 2.52, 0.07, 0.088, C('#f2f0e8'), 'flrtd', 0); disc(Q, face(x, y, -0.35, -0.94), 0, g + 2.45, 0.38, -0.045, C('#8b8f90'), { seg: 20 }); w.addCircle(x, -y, 0.1);
  }
  const lamp = (x, y, dx, dy) => { // 綠色雙臂燈桿：高的一支往馬路、低的一支往停車場
    const g = lv(x, y), F = fr(x, y), Q = K(x, y, 'prop'), gr = C('#23603f'), H = face(x, y, dx, dy); cyl(Q, F, 0, 0, 0.19, 0.17, g, g + 1.1, gr, { seg: 8, m: 0 }); cyl(Q, F, 0, 0, 0.17, 0.08, g + 1.1, g + 1.3, gr, { seg: 8, m: 0 }); cyl(Q, F, 0, 0, 0.08, 0.055, g + 1.3, g + 8.4, gr, { seg: 8, m: 0, top: true });
    for (const [s, y0, y1, o] of [[1, 7.4, 9.0, 1.7], [-1, 6.2, 7.3, 1.25]]) { let p = H.p(0, g + y0, 0); for (let i = 1; i <= 5; i++) { const t = i / 5, q = H.p(0, g + y0 + (y1 - y0) * Math.sin(t * Math.PI / 2), s * o * (1 - Math.cos(t * Math.PI / 2))); rod(Q, p, q, 0.04, 0.035, gr, { seg: 5 }); p = q; } const z0 = s > 0 ? o - 0.05 : -o - 0.6, z1 = z0 + 0.65; H.box(Q, -0.16, 0.16, g + y1 - 0.02, g + y1 + 0.1, z0, z1, C('#3a3f42'), 'fblrt', 0); H.box(Q, -0.12, 0.12, g + y1 - 0.035, g + y1 - 0.02, z0 + 0.06, z1 - 0.06, C('#fff1c2'), 'fblrd', 0); }
    w.addCircle(x, -y, 0.24);
  };
  lamp(391.0, -213.6, 0.25, 0.97); lamp(366.9, -216.6, -0.8, 0.6);
  { // 變電箱：灰綠色大鐵箱＋旁邊一台小的，站在黑色基座上
    const [x, y] = [388.6, -270.6], g = lv(x, y), H = face(x, y, 0.75, 0.66), Q = K(x, y, 'prop'), q = N(x, y, 'prop'), c = C('#7f8a86'); H.box(Q, -1.15, 1.05, g - 0.1, g + 0.55, -0.55, 0.55, C('#2f3231'), 'fblrt', 0); H.box(Q, -1.0, 0.25, g + 0.55, g + 1.95, -0.45, 0.45, c, 'fblr', 0); H.box(Q, -1.06, 0.31, g + 1.95, g + 2.02, -0.51, 0.51, shade(c, 1.1), 'fblrtd', 0);
    H.box(Q, 0.4, 0.95, g + 0.55, g + 1.55, -0.4, 0.35, shade(c, 1.25), 'fblrt', 0); H.box(q, -0.38, -0.36, g + 0.62, g + 1.9, 0.45, 0.463, black, 'f', 0); H.box(q, -0.32, -0.26, g + 1.15, g + 1.35, 0.45, 0.48, black, 'flrt', 0); H.box(q, -0.86, -0.6, g + 1.4, g + 1.62, 0.45, 0.463, C('#d9b13a'), 'f', 0); for (let i = 0; i < 4; i++) H.box(q, 0.48, 0.87, g + 0.8 + i * 0.12, g + 0.84 + i * 0.12, 0.35, 0.363, black, 'f', 0);
    for (const o of [-0.7, 0, 0.6]) { const p = H.p(o, 0, 0); w.addCircle(p[0], p[2], 0.62); }
  }
}
