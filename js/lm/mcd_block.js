// 浮羅岸路口的四層樓店屋（Jalan Tunku Abdul Rahman，OSM #39823）：一棟 1970 年代的平頂水泥樓，照 2026-02 的街景四面都做：
// 北（靠大路）＋西北角：張和興（Teo Hoe Hin），沒整修過、發黑的水泥，樓下拱形騎樓、紅地磚；西面中段：麥當勞（深灰店面、白色大框）；
// 西南角＋整個南面：樓下兩層漆成紅色的 MIXUE（紅色圓拱騎樓），上面兩層是白色大格窗的 Solarvest；東（後巷）：深灰牆、冷氣室外機、排水管、鐵窗。
// 騎樓從北面繞到西面再到南面都走得過去。商標、吉祥物一律不畫，只寫店名（麥當勞那個立體標誌的位置放一塊素黃色的板子）。
// 尺寸：u 從西面往東、v 從南面往北（公尺），跟 tools/build_map.py 的 _teo(u, v) 是同一套；周圍的地面、樹籬、牌子在 mcd_yard.js。
// 參考：/home/claude/refs/v36/teo/（檔名 bank_h240／north_h180、west_h165／west_h220、tj_h30／south_h220 的內容各自是互換的）
import { C, LIME, paint, shade, wall, panel, cyl, disc, fan, rod, shutters, PARTS, partUV, Frame } from '../lmkit.js';
import yard from './mcd_yard.js';

// 女兒牆上的三個字：每一筆 [x0, y0, x1, y1]，10 × 10 的格子、y 向上
const ZHANG = [[.6, 9, 3.7, 9], [3.5, 9, 3.5, 6.7], [.8, 6.7, 3.7, 6.7], [.9, 6.7, .7, 4.4], [.5, 4.4, 3.9, 4.4], [3.7, 4.4, 3.2, .8], [3.2, .8, 2, 1.4],
  [5.2, 9.6, 5.2, 5], [5.2, 9.2, 9, 9.2], [5.2, 7.8, 8.6, 7.8], [5.2, 6.4, 8.6, 6.4], [4.3, 4.9, 9.8, 4.9], [5.6, 4.9, 5.6, .7], [5.6, .7, 7.1, 1.7], [9, 3.9, 7.3, 2.8], [6.5, 4.7, 9.8, .5]];
const HE = [[4.1, 9.5, 1.1, 8.4], [.3, 6.8, 5, 6.8], [2.7, 8.9, 2.7, .3], [2.6, 6.5, .4, 3.1], [2.8, 6.4, 4.9, 4.1], [6, 7.8, 6, 1.4], [9.3, 7.8, 9.3, 1.4], [6, 7.4, 9.3, 7.4], [6, 2.1, 9.3, 2.1]];
const XING = [[2.9, 9.4, 1.2, 8.7], [1.2, 8.9, 1.2, 3.2], [1.2, 7.1, 2.9, 7.1], [1.2, 5.2, 2.9, 5.2], [3.9, 9.4, 3.9, 3.8], [3.9, 9.1, 6.3, 9.1], [6.3, 9.4, 6.3, 3.8], [4.6, 7.7, 5.6, 7.7], [4.6, 6.4, 4.6, 4.6], [5.6, 6.4, 5.6, 4.6], [4.6, 6.3, 5.6, 6.3], [4.6, 4.8, 5.6, 4.8],
  [7.2, 8.9, 8.9, 8.9], [8.9, 8.9, 8.9, 3.2], [7.2, 7.1, 8.9, 7.1], [7.2, 5.2, 8.9, 5.2], [.2, 3.1, 9.8, 3.1], [3.4, 2.5, 1.3, .3], [6.6, 2.5, 8.8, .3]];
// 北面女兒牆的立體字：字寬、筆畫（10 格高，筆畫粗 2.2 格，中心線往裡縮 1.1）
const ABC = { T: [7.6, [[0, 8.9, 7.6, 8.9], [3.8, 8.9, 3.8, 0]]], E: [6.6, [[1.1, 0, 1.1, 10], [1.1, 8.9, 6.6, 8.9], [1.1, 5.1, 6, 5.1], [1.1, 1.1, 6.6, 1.1]]],
  O: [8.4, [[1.1, 2.4, 1.1, 7.6], [1.1, 7.6, 2.9, 8.9], [2.9, 8.9, 5.5, 8.9], [5.5, 8.9, 7.3, 7.6], [7.3, 7.6, 7.3, 2.4], [7.3, 2.4, 5.5, 1.1], [5.5, 1.1, 2.9, 1.1], [2.9, 1.1, 1.1, 2.4]]],
  H: [7.8, [[1.1, 0, 1.1, 10], [6.7, 0, 6.7, 10], [1.1, 5, 6.7, 5]]], I: [2.2, [[1.1, 0, 1.1, 10]]], N: [7.8, [[1.1, 0, 1.1, 10], [6.7, 0, 6.7, 10], [1.3, 9, 6.5, 1]]], ' ': [4, []] };

export default function build(site, kit) {
  const F = site.F;
  const W = site.K('lwall'), O = site.K('plaster'), Q = site.K('prop'), GL = site.K('glass'), L = site.K('parts'), S = site.K('lsign'), A = site.K('awn'), FT = site.K('floor');
  const nq = site.N('prop'), nw = site.N('lwall'), nl = site.N('parts'), na = site.N('awn');
  const old = paint('#d6d8dc', 1.42), tileC = paint('#d8d6cf', 1.3), grey = C('#9aa1ab'), greyL = C('#b3b9c1'), white = LIME, off = paint('#e9e9ea', 1.5);
  const char = C('#3a414c'), glassD = C('#2b3136'), brown = C('#7b4c38'), alu = C('#dfe2e1'), red = shade(C('#c9584f'), 1.12), dark = paint('#8b867c', 1.5), lite = paint('#c9ccd1', 1.42), pvc = C('#dcdedd'), steel = C('#8f9496'), black = C('#1d1f21');
  const LL = 29, DD = 20.8, X1 = 7.4, X2 = 21.1, DA = 2.3;    // 長、深；西面的分界（從北端量）：張和興｜麥當勞｜MIXUE；騎樓深
  const FL = 0.14, HC = 3.3, RF = 14.2, TOP = 15, YB = 2.95;  // 騎樓地板、天花板、屋頂、女兒牆頂、拱頂
  const u0 = [W, nw].map((B) => [B, B.u.length]);      // 粉刷的紅牆、白牆：灰泥貼圖放大看像大理石，最後把這一棟的貼圖座標縮成一點
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; // 固定的亂數：每次蓋出來都一樣
  // (u, v) → 場地座標；edge：從外面看左 → 右的一道牆，x 從 0 到 w
  const P = (u, v, y = 0) => F.p(LL / 2 - v, y, DD / 2 - u);
  const edge = (u0, v0, u1, v1) => {
    const ax = LL / 2 - v0, az = DD / 2 - u0, dx = v0 - v1, dz = u0 - u1, w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w, p = F.p(ax, 0, az), nx = -tz, nz = tx;
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const GW = edge(0, LL, 0, 0).G, GS = edge(0, 0, 18.2, 0).G, { G: GC, w: wc } = edge(18.2, 0, DD, 1.8), { G: GE, w: we } = edge(DD, 1.8, DD, 26.8), { G: GD, w: wd } = edge(DD, 26.8, 18.9, LL), GN = edge(18.9, LL, 0, LL).G;
  const bare = (B, G, x0, x1, y0, y1, z0, z1, col, f = 'flrt', k = 1) => G.box(B, x0, x1, y0, y1, z0, z1, col, f, 0, k), bx = (B, G, x0, x1, y0, y1, z0, z1, col, f = 'flrtd', k = 1) => G.box(B, x0, x1, y0, y1, z0, z1, col, f, 3, k);

  // ================================================================ 共用零件
  // 發黑的水漬：一片水泥面切成小段，每段上下緣各給一個深淺
  const stained = (G, x0, x1, y0, y1, z, col, top, bot, amp) => {
    const n = Math.max(2, Math.round((x1 - x0) / 0.34)), g = (x1 - x0) / n, ks = Array.from({ length: n + 1 }, () => [top - amp * rnd(), bot - amp * rnd()]);
    for (let i = 0; i < n; i++) { const a = x0 + g * i, b = a + g; fan(O, [G.p(a, y0, z), G.p(b, y0, z), G.p(b, y1, z), G.p(a, y1, z)], col, [ks[i][1], ks[i + 1][1], ks[i + 1][0], ks[i][0]], [[a / 3, y0 / 3], [b / 3, y0 / 3], [b / 3, y1 / 3], [a / 3, y1 / 3]]); }
  };
  // 柱子和橫樑之間的圓角。(cx, cy) 是內角；s = 1 柱子在左邊、−1 在右邊；z0..z1 厚度
  const fillet = (B, G, cx, cy, r, s, z0, z1, col) => {
    const n = 6, at = (i, z) => { const a = Math.PI / 2 * i / n; return G.p(cx + s * r * (1 - Math.cos(a)), cy - r * (1 - Math.sin(a)), z); };
    for (let i = 0; i < n; i++) {
      const f = [G.p(cx, cy, z1), at(i, z1), at(i + 1, z1)], b = [G.p(cx, cy, z0), at(i + 1, z0), at(i, z0)], u = [at(i, z0), at(i + 1, z0), at(i + 1, z1), at(i, z1)];
      fan(B, s > 0 ? f : f.reverse(), col); fan(B, s > 0 ? b : b.reverse(), col, 0.7); fan(B, s > 0 ? u : u.reverse(), col, 0.65);
    }
  };
  // 一排拱形騎樓：piers = 柱子 [左, 右]；樑 y YB～y1、厚 t。cut：'l'／'r' 那一頭接著另一面的柱子，不畫側面（不然兩片疊在同一個平面）
  const arcade = (B, G, piers, y1, t, r, col, { cut = '', yb = YB, solid = true } = {}) => {
    const n = piers.length, xa = piers[0][0], xb = piers[n - 1][1], ends = (cut.includes('l') ? '' : 'l') + (cut.includes('r') ? '' : 'r');
    G.box(B, xa, xb, yb, y1, -t, 0, col, 'fbd' + ends, 3);
    piers.forEach(([a, b], i) => {
      G.box(B, a, b, 0, yb, -t, 0, col, 'fb' + (i || ends.includes('l') ? 'l' : '') + (i < n - 1 || ends.includes('r') ? 'r' : ''), 3);
      if (i < n - 1) { const R = Math.min(r, (piers[i + 1][0] - b) / 2 - 0.02); fillet(B, G, b, yb, R, 1, -t, 0, col); fillet(B, G, piers[i + 1][0], yb, R, -1, -t, 0, col); }
      if (solid) site.solid(a, b, -t, 0, undefined, undefined, G);
    });
  };
  // 一扇白框窗：上面一條氣窗、下面兩扇
  const win = (G, x0, x1, y0, y1, z, col, fr = alu, B = Q) => {
    panel(GL, G, x0, x1, y0, y1, z, null, col);
    const t = 0.055, c = (x0 + x1) / 2, m = y0 + (y1 - y0) * 0.68, b = (a, e, p, q) => G.box(B, a, e, p, q, z, z + 0.05, fr, 'f', 0);
    b(x0, x1, y0, y0 + t); b(x0, x1, y1 - t, y1); b(x0, x0 + t, y0 + t, y1 - t); b(x1 - t, x1, y0 + t, y1 - t); b(x0 + t, x1 - t, m, m + t); b(c - t / 2, c + t / 2, y0 + t, m);
  };
  // 舊水泥格子（張和興兩面、麥當勞樓上）：lv 每層 [窗台板底, 窗台板頂, 窗底, 窗頂]；zw 窗戶的平面、zf 最前面；直片畫第 i0～i1 根；兩頭的側面 l／r：'full' 整片、否則只畫凸出牆面的那一截（裡面那一截跟轉角另一面牆在同一個平面）
  const grid = (G, x0, x1, n, col, sp, lv, y0, aged, w, zw, zf, { i0 = 0, i1 = n, blind = 0, l, r, yt = 13.6 } = {}) => {
    const g = (x1 - x0) / n, fh = w / 2;
    for (const [b0, b1, w0, w1] of lv) {
      if (aged) { stained(G, x0, x1, b0, b1, zf, col, 0.6, 0.98, 0.52); G.box(O, x0, x1, b0, b1, zw, zf, col, 'td', 3); } else G.box(O, x0, x1, b0, b1, zw, zf, col, 'ftd', 3);
      for (let i = 0; i < n; i++) {
        const a = x0 + g * i + (i ? fh : 0), b = x0 + g * (i + 1) - (i < n - 1 ? fh : 0), zb = zf - 0.1, zt = zw + 0.1;
        if (w0 > b1) { // 往外斜的窗下牆
          fan(O, [G.p(a, b1, zb), G.p(b, b1, zb), G.p(b, w0, zt), G.p(a, w0, zt)], sp, aged ? [0.52 + 0.4 * rnd(), 0.52 + 0.4 * rnd(), 1, 1] : 1, [[a / 3, 0], [b / 3, 0], [b / 3, 0.3], [a / 3, 0.3]]);
          G.box(O, a, b, w0 - 0.02, w0, zw, zt, sp, 't', 3);
        }
        win(G, a, b, w0, w1, zw + 0.02, w0 > 10 && i < blind ? C('#8d949a') : glassD);
      }
    }
    for (let i = i0; i <= i1; i++) { const c = x0 + g * i, a = i === 0 ? c : i === n ? c - w : c - fh, b = i === 0 ? c + w : i === n ? c : c + fh; G.box(O, a, b, y0, yt, zw, zf + 0.07, shade(col, aged ? 0.95 : 1), 'f' + (i > 0 || l ? 'l' : '') + (i < n || r ? 'r' : ''), 3); }
    if (!l && i0 === 0) G.box(O, x0, x0 + w, y0, yt, 0, zf + 0.07, col, 'l', 3); if (!r && i1 === n) G.box(O, x1 - w, x1, y0, yt, 0, zf + 0.07, col, 'r', 3);
  };
  // 大格窗（紅色的二樓、白色的三四樓）：cuts 直柱的位置、w 柱寬、beams 橫樑 [y0, y1]、pane(a, b, y0, y1, 第幾格, 第幾層)。側面只畫凸出牆面的那一截
  const lattice = (B, G, cuts, w, beams, zw, zf, col, pane) => {
    const n = cuts.length - 1, x0 = cuts[0], x1 = cuts[n], m = beams.length - 1;
    beams.forEach(([a, b]) => G.box(B, x0, x1, a, b, zw, zf, col, 'ftd', 3));
    G.box(B, x0, x1, beams[0][0], beams[m][1], 0, zf, col, 'lr', 3);
    for (let j = 0; j < m; j++) {
      const y0 = beams[j][1], y1 = beams[j + 1][0], pa = (i) => (i === 0 ? x0 : i === n ? x1 - w : cuts[i] - w / 2);
      for (let i = 0; i <= n; i++) G.box(B, pa(i), pa(i) + w, y0, y1, zw, zf, col, 'f' + (i ? 'l' : '') + (i < n ? 'r' : ''), 3);
      for (let i = 0; i < n; i++) pane(pa(i) + w, pa(i + 1), y0, y1, i, j);
    }
  };
  // 整片玻璃＋幾根直的窗框
  const pane = (G, x0, x1, y0, y1, z, n, col, fr = alu, t = 0.05) => {
    panel(GL, G, x0, x1, y0, y1, z, null, col); const b = (a, e, p, q) => G.box(Q, a, e, p, q, z, z + 0.05, fr, 'flr', 0);
    b(x0, x1, y0, y0 + t); b(x0, x1, y1 - t, y1); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0 - t) * i / n; b(x, x + t, y0 + t, y1 - t); }
  };
  // 冷氣室外機：x 左、y 底。hang = 掛在牆上（有托架）
  const ac = (G, x, y, z = 0, w = 0.84, h = 0.6, col = '#dcdbd3') => {
    const c = C(col), B = nq; G.box(B, x, x + w, y, y + h, z + 0.1, z + 0.44, c, 'flrtd', 0); const r = Math.min(h * 0.4, w * 0.36);
    disc(B, G, x + w * 0.42, y + h / 2, r, z + 0.452, C('#5b5f61'), { seg: 10 }); disc(B, G, x + w * 0.42, y + h / 2, r * 0.32, z + 0.464, C('#b9bab4'), { seg: 6 });
    for (const q of [x + 0.1, x + w - 0.14]) G.box(B, q, q + 0.04, y - 0.05, y, z, z + 0.46, C('#74736d'), 'flrd', 0);
  };
  // 排水管：折線 [x, y]
  const pipe = (G, pts, z = 0.12, r = 0.055, col = pvc, B = nq) => { for (let i = 0; i < pts.length - 1; i++) rod(B, G.p(pts[i][0], pts[i][1], z), G.p(pts[i + 1][0], pts[i + 1][1], z), r, r, col, { seg: 6, k: 0.94 }); };
  const small = (G, cx, cy, col, w = 0.72, h = 1.0) => { // 凸出來的小方窗框，裡面是百葉
    const x0 = cx - w / 2, x1 = cx + w / 2, y0 = cy - h / 2, y1 = cy + h / 2, t = 0.1, d = 0.36;
    G.box(O, x0, x1, y1 - t, y1, 0, d, col, 'flrtd', 3); G.box(O, x0, x1, y0, y0 + t, 0, d, col, 'flrtd', 3); G.box(O, x0, x0 + t, y0 + t, y1 - t, 0, d, col, 'flr', 3); G.box(O, x1 - t, x1, y0 + t, y1 - t, 0, d, col, 'flr', 3);
    panel(Q, G, x0 + t, x1 - t, y0 + t, y1 - t, 0.02, null, C('#2a2d2f')); panel(nl, G, x0 + t, x1 - t, y0 + t, y1 - t, 0.04, partUV(PARTS.LOUVRE), C('#8f9698'));
    stained(G, x0 + 0.02, x1 - 0.02, y0 - 0.5, y0 - 0.02, 0.014, col, 0.62, 0.97, 0.12);
  };
  // 玻璃後面一層一層的架子和貨（畫在玻璃上，近處才看得到）
  const shelves = (G, x0, x1, y0, y1, z, rows, cs) => { const g = (y1 - y0) / rows; for (let j = 0; j < rows; j++) { bare(nq, G, x0, x1, y0 + g * j, y0 + g * j + 0.03, z, z + 0.012, C('#8b8d89'), 'f'); let x = x0 + 0.05; while (x < x1 - 0.2) { const w = 0.05 + 0.09 * rnd(), h = g * (0.25 + 0.42 * rnd()); if (rnd() > 0.12) panel(nq, G, x, Math.min(x1, x + w), y0 + g * j + 0.03, y0 + g * j + 0.03 + h, z + 0.006, null, C(cs[Math.floor(rnd() * cs.length)]), 0.75 + 0.35 * rnd()); x += w + 0.012 + 0.03 * rnd(); } } };
  const stroke = (B, G, [xa, ya, xb, yb], ox, oy, s, t, z0, z1, col, dk = 0.55, e = 0.4) => {
    const l = Math.hypot(xb - xa, yb - ya), ux = (xb - xa) / l, uy = (yb - ya) / l, h = t / 2, at = (x, y, sx, sy, z) => G.p(ox + x * s + (ux * sx - uy * sy) * h, oy + y * s + (uy * sx + ux * sy) * h, z);
    const q = [[xa, ya, -e, -1], [xb, yb, e, -1], [xb, yb, e, 1], [xa, ya, -e, 1]];
    fan(B, q.map((c) => at(...c, z1)), col);
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; fan(B, [at(...a, z0), at(...b, z0), at(...b, z1), at(...a, z1)], col, dk); }
  };
  const TEO = '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif', SANS = '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif';

  // ================================================================ 樓上：張和興兩面、麥當勞的水泥格子
  const top2 = [9.6, 10.4, 11.2, 12.85], g1 = [6.35, 7.1, 7.95, 9.6];
  grid(GW, 0, X1, 4, old, old, [[4.45, 4.7, 4.7, 6.35], g1, top2], 4.45, true, 0.28, -0.55, 0, { r: 'full' });
  grid(GW, X1, X2, 8, grey, greyL, [[7.6, 7.75, 7.75, 9.6], top2], 7.6, false, 0.34, -0.55, 0, { i0: 1, blind: 2 });
  stained(GW, 0, X1, 12.85, 13.6, 0, old, 0.4, 0.85, 0.36);
  bx(O, GW, 0, X1, 12.85, 13.6, -0.55, 0, old, 'd'); bx(O, GW, X1, X2, 12.85, 13.6, -0.55, 0, grey, 'fd');
  stained(GW, 0, X2, 13.6, TOP, 0.12, tileC, 0.95, 1.02, 0.14); bx(O, GW, 0, X2, 13.6, TOP, -0.22, 0.12, tileC, 'td'); bx(O, GW, 0, X2, 13.6, TOP, 0, 0.12, tileC, 'l');
  [[ZHANG, 1.7, 0.105], [HE, 3.65, 0.12], [XING, 5.55, 0.092]].forEach(([ch, x, t]) => ch.forEach((q) => stroke(Q, GW, q, x, 13.72, 0.115, t, 0.12, 0.2, C('#4a5450'))));
  // 北面：兩頭是平的牆，中間六格窗整塊凸出來 45 公分
  const NA = 2.8, NB = 15, NZ = 0.45; // 從東端量
  grid(GN, NA, NB, 6, old, old, [[3.42, 4.35, 4.7, 6.35], g1, top2], 3.42, true, 0.3, -0.1, NZ, { yt: 13.35 });
  stained(GN, NA, NB, 12.85, 13.35, NZ, old, 0.34, 0.75, 0.32); bx(O, GN, NA, NB, 12.85, 13.35, -0.1, NZ, old, 'td');
  for (const [a, b] of [[0, NA], [NB, 18.9]]) wall(O, GN, a, b, 3.42, TOP, [], old); bx(O, GN, NA, NB, 13.35, TOP, -0.22, 0, old, 'f');
  stained(GN, 0, 18.9, 14.2, TOP, 0.014, old, 0.42, 1, 0.36); stained(GN, NB, 18.88, 3.45, 4.75, 0.014, old, 0.85, 0.62, 0.58); stained(GN, 18.5, 18.88, 5.2, 14.2, 0.014, old, 0.5, 0.5, 0.42); stained(GN, NA, 13.8, 13.36, 13.62, 0.016, old, 0.95, 0.4, 0.3);
  for (const y of [5.85, 9.05, 12.2]) small(GN, 1.35, y, old);
  { // 綠色立體字
    const s = 0.098, word = 'TEO HOE HIN', gap = 1.7, tw = [...word].reduce((l, c) => l + ABC[c][0] + gap, -gap) * s, gr = shade(C('#1f7a50'), 0.78); let x = 4.75 + (8.7 - tw) / 2;
    for (const ch of word) { for (const q of ABC[ch][1]) stroke(Q, GN, q, x, 13.62, s, 2.2 * s, 0.02, 0.17, gr, 0.42, 0.15); x += (ABC[ch][0] + gap) * s; }
  }
  // 冷氣（位置照街景）、管線、女兒牆上長出來的小樹
  for (const [x, y, w = 0.84, h = 0.6] of [[3.0, 10.5], [5.0, 10.45], [5.02, 11.1, 0.8, 0.56], [6.7, 10.5], [5.6, 3.65, 1.1, 0.95], [8.9, 4.55, 0.95, 0.6], [12.6, 3.8, 0.95, 0.75], [13.5, 4.7, 1.05, 0.8]]) ac(GN, x, y, NZ, w, h);
  ac(GN, 15.1, 4.85); ac(GN, 14.75, 2.75, 0.02, 0.9, 0.62); pipe(GN, [[16.0, 5.2], [16.05, 6.1], [15.95, 6.9]], 0.05, 0.016, black); pipe(GN, [[9.7, 9.4], [10.3, 10.0], [11.2, 10.45], [11.25, 10.9]], NZ + 0.03, 0.022, black);
  pipe(GN, [[14.98, 13.3], [14.98, 3.5]], NZ + 0.03, 0.03, shade(steel, 0.8)); pipe(GN, [[0.22, 3.9], [0.22, FL]], 0.1, 0.075, pvc, Q); pipe(GN, [[0.22, 3.85], [1.5, 3.8]], 0.1, 0.03);
  const sprig = (G, x, y, z, h) => { for (let i = 0; i < 4; i++) {
    const a = -0.7 + 0.45 * i + 0.3 * rnd(), r = h * (0.6 + 0.4 * rnd()), tx = x + Math.sin(a) * r, ty = y + Math.cos(a) * r;
    rod(nq, G.p(x, y, z), G.p(tx, ty, z + 0.07), 0.015, 0.008, C('#5b4a36'), { seg: 3 });
    for (let j = 0; j < 4; j++) { const f = 0.4 + 0.2 * j, lx = x + (tx - x) * f, ly = y + (ty - y) * f, e = 0.11 + 0.05 * rnd(), d = j % 2 ? 1 : -1, zz = z + 0.07; na.quad(G.p(lx - e, ly, zz - 0.03), G.p(lx + d * 0.03, ly - e * 0.6, zz), G.p(lx + e, ly + 0.04, zz - 0.02), G.p(lx, ly + e * 0.8, zz + 0.02), null, shade(C('#4a6532'), 0.6 + 0.5 * rnd())); }
  } };
  for (const [x, y, h] of [[0.7, 14.5, 0.8], [7.15, 13.7, 0.8]]) sprig(GW, x, y, 0.13, h); for (const [x, y, h] of [[14.6, 14.1, 0.8], [1.7, 9.6, 0.5], [16.4, 13.9, 0.5]]) sprig(GN, x, y, 0.03, h);
  ac(GW, 6.35, 11.9, 0.1);

  // ================================================================ 東北切角：小方窗、樓下凹進去的素牆、白色排水管
  wall(O, GD, 0, wd, 3.4, TOP, [], old); stained(GD, 0, wd, 14.3, TOP, 0.014, old, 0.5, 0.98, 0.3); for (const y of [5.85, 9.05, 12.2]) small(GD, wd / 2 + 0.1, y, old);
  wall(O, GD, 0, wd, 0, 3.4, [{ x0: 0.25, x1: wd - 0.4, y0: 0.02, y1: 3.0 }], old, { depth: 0.28 }); panel(O, GD, 0.25, wd - 0.4, 0, 3.0, -0.28, [0, 0, 0.8, 1], old, 0.96); stained(GD, 0.25, wd - 0.4, 2.5, 2.98, -0.262, old, 0.6, 0.98, 0.3);
  bx(O, GD, 0, wd, 3.36, 3.46, 0, 0.07, old, 'ftd', 0.9); pipe(GD, [[0.1, FL], [0.1, 2.75], [1.4, 2.8], [1.9, 2.92], [2.5, 2.92]], 0.1, 0.07, pvc, Q);

  // ================================================================ 張和興樓下：拱形騎樓
  const NP = [[0, 0.5], [2.75, 3.25], [6.82, 7.32], [10.9, 11.4], [14.95, 15.45], [18.4, 18.9]];
  arcade(O, GN, NP, 3.42, 0.42, 0.95, old, { cut: 'r' }); arcade(O, GW, [[0, 0.5], [6.9, X1]], 3.15, 0.45, 0.95, old, { cut: 'lr' });
  stained(GN, 0.5, 18.4, 3.0, 3.41, 0.014, old, 0.72, 1, 0.34); // 樑上的水漬
  for (const [a, b] of NP) stained(GN, a + 0.01, b - 0.01, 0.02, 0.55, 0.014, old, 1, 0.55, 0.2);
  bx(W, GW, 0, X1 - 0.02, 3.15, 4.5, -0.55, 0.16, white, 'td'); bx(W, GW, 0, X1 - 0.02, 3.15, 4.5, 0, 0.16, white, 'lr'); // 招牌：紅色中文、綠色英文
  panel(S, GW, 0, X1 - 0.02, 3.15, 4.5, 0.16, kit.art(700, 128, (g, w, h) => {
    g.fillStyle = '#eef0ee'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#b52f2a'; g.font = `700 ${h * 0.5}px ${TEO}`;
    [...'張和興企業公司'].forEach((c, i) => g.fillText(c, w * (0.12 + 0.128 * i), h * 0.31));
    g.fillStyle = '#13703f'; g.save(); g.translate(w * 0.5, h * 0.77); const t = (s, e) => { g.font = `800 ${h * e}px ${SANS}`; return g.measureText(s).width; }, a = t('TEO HOE HIN', 0.42), b = t('ENTERPRISE CO.', 0.31), k = w * 0.88 / (a + b + h * 0.16); g.scale(k, 1); g.textAlign = 'left'; t('TEO HOE HIN', 0.42); g.fillText('TEO HOE HIN', -w * 0.44 / k, 0); t('ENTERPRISE CO.', 0.31); g.fillText('ENTERPRISE CO.', w * 0.44 / k - b, h * 0.03); g.restore();
  }));
  bare(nq, GW, 1.2, 6.4, 2.78, 2.93, -0.42, -0.3, C('#dcd8cc'), 'fblrd'); // 捲起來的帆布遮陽簾

  // ================================================================ 麥當勞：樓下兩層的深灰色店面
  const m0 = X1 + 0.15;
  bx(W, GW, X1, X2, 3.27, 7.6, -0.55, 0, char, 'fd');
  bx(Q, GW, m0, 16.05, 6.75, 7.72, 0, 0.3, brown, 'flrtd'); for (let i = 1; i < 7; i++) bare(nq, GW, m0, 16.05, 6.75 + i * 0.139, 6.775 + i * 0.139, 0.3, 0.315, shade(brown, 0.55), 'f');
  bx(Q, GW, 16.05, X2, 6.62, 7.82, 0, 0.36, C('#45423c'), 'lrtd');
  panel(S, GW, 16.05, X2, 6.62, 7.82, 0.36, kit.art(454, 108, (g, w, h) => { g.fillStyle = '#4a473f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbf8f0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${h * 0.7}px "Arial Rounded MT Bold", "Barlow Condensed", Arial, sans-serif`; const m = g.measureText("McDonald's").width; g.save(); g.translate(w * 0.52, h * 0.58); g.scale(Math.min(1.3, w * 0.9 / m), 1); g.fillText("McDonald's", 0, 0); g.restore(); g.font = `700 ${h * 0.13}px ${SANS}`; g.fillText('RESTORAN', w * 0.12, h * 0.16); }));
  bx(Q, GW, X1, 8.0, 0, 6.75, -0.45, 0.02, C('#a9603f'), 'flr'); for (let i = 0; i < 22; i++) bare(nq, GW, X1, 8.0, 0.3 * i + 0.27, 0.3 * i + 0.29, 0.02, 0.034, shade(brown, 0.8), 'f'); site.solid(X1, 8.4, -0.45, 0, undefined, undefined, GW); // 跟張和興交界的一條紅磚柱
  { // 白色大框：上緣、下緣、右邊一整圈，左下角一根白柱落地
    const a = 8.05, b = 20.5, y0 = 3.2, y1 = 6.35, t = 0.42, z1 = 0.4;
    bx(W, GW, a, b, y0, y0 + t, 0, z1, white, 'flrtd'); bx(W, GW, a, b, y1 - t, y1, 0, z1, white, 'flrtd'); bx(W, GW, b - t, b, y0 + t, y1 - t, 0, z1, white, 'flr'); bx(W, GW, a, a + 0.36, 0, y0, -0.45, z1, white, 'fblr');
    panel(GL, GW, 8.4, b - t, 4.3, y1 - t, 0.04, null, glassD); bx(W, GW, a + 0.05, b - t, y0 + t, 4.3, 0, 0.14, char, 'flt');
    for (const x of [9.4, 10.4, 11.4, 12.4, 16.4, 18.2]) bare(Q, GW, x - 0.035, x + 0.035, 4.3, y1 - t, 0.04, 0.1, black, 'flr'); bare(Q, GW, 8.4, 12.4, 5.35, 5.41, 0.04, 0.1, black, 'ftd');
    // 立體標誌的位置：一塊素黃色的板子，不畫商標
    bx(Q, GW, 13.0, 15.7, 3.75, 6.6, z1 - 0.02, z1 + 0.22, shade(C('#e2a92c'), 1.05), 'flrtd'); bare(nq, GW, 13.12, 15.58, 3.87, 6.48, z1 + 0.22, z1 + 0.235, shade(C('#eebb44'), 1.08), 'f'); for (const x of [13.4, 15.2]) bare(nq, GW, x, x + 0.08, 4.4, 5.6, 0.05, z1, steel, 'lrtd');
  }
  const poster = (G, x0, x1, y0, y1, z, cs) => { // 橫布條、海報：抽象色塊。後面的一塊比前面的多凸 6 公釐，不然同一個平面兩塊顏色會閃
    bare(Q, G, x0, x1, y0, y1, z, z + 0.025, C(cs[0]), 'fblrtd'); const w = x1 - x0, h = y1 - y0;
    cs.slice(1).forEach(([c, l, r, d, u], k) => bare(nq, G, x0 + w * l, x0 + w * r, y0 + h * d, y0 + h * u, z + 0.025, z + 0.04 + k * 0.006, C(c), 'f'));
  };
  poster(GW, 8.6, 13.8, 2.5, 3.14, -0.12, ['#efeae0', ['#d5532f', 0.03, 0.25, 0.2, 0.8], ['#4a5f8f', 0.45, 0.53, 0.1, 0.8], ['#a8433a', 0.57, 0.65, 0.1, 0.72], ['#e9a23a', 0.72, 0.97, 0.08, 0.35]]);
  poster(GW, 15.1, 20.3, 2.4, 3.14, -0.12, ['#2f7fc4', ['#f0c02e', 0.55, 1, 0, 1], ['#d23f33', 0.05, 0.2, 0.2, 0.85], ['#ffffff', 0.25, 0.53, 0.55, 0.75], ['#c23a63', 0.78, 0.94, 0.25, 0.85], ['#ffffff', 0.3, 0.52, 0.2, 0.38]]);
  { const g = (X2 - X1) / 8, cs = ['#e06a4f', '#4fa3c7', '#e8bf45', '#6fb26a', '#c765a0']; for (let i = 2; i < 8; i++) { const c = X1 + g * (i + 0.5); for (let j = 0; j < 4; j++) bare(nq, GW, c - 0.45 + j * 0.23, c - 0.25 + j * 0.23, 9.05 + (j % 2) * 0.07, 9.23 + (j % 2) * 0.07, -0.5, -0.45, C(cs[(i + j) % 5]), 'f'); } }
  for (const [a, b] of [[14.2, 14.9], [20.45, X2 - 0.002]]) { bx(W, GW, a, b, 0, 3.3, -0.5, -0.01, char, 'fblr'); site.solid(a, b, -0.5, -0.01, undefined, undefined, GW); }

  // ================================================================ MIXUE：樓下兩層紅色，從西面轉到整個南面
  const beamR = [[3.1, 3.92], [6.1, 7.0]], RZ = 0.38;
  arcade(W, GW, [[X2, X2 + 0.5], [28.5, LL]], 3.15, 0.45, 0.9, red, { cut: 'lr' });
  lattice(W, GW, [X2, LL], 0.42, beamR, -0.5, RZ, red, (a, b, y0, y1) => pane(GW, a, b, y0, y1, -0.5, 2, C('#5d7175'), C('#e9e7e4')));
  const SP = [[0, 0.5], [2.72, 3.2], [6.77, 7.25], [10.82, 11.3], [14.87, 15.35], [17.72, 18.2]];
  arcade(W, GS, SP, 3.15, 0.45, 0.85, red, { cut: 'l' });
  wall(W, GS, 0, 2.75, 3.15, 7.0, [], red); lattice(W, GS, [2.75, 6.99, 11.05, 15.3], 0.44, beamR, -0.35, 0.45, red, (a, b, y0, y1) => { pane(GS, a, b, y0, y1, -0.35, 3, C('#46555a'), C('#cfd2d2')); bare(W, GS, a + 0.15, (a + b) / 2 - 0.12, y1 - 0.02, y1, 0.0, 0.3, off, 'd', 1.6); bare(W, GS, (a + b) / 2 + 0.12, b - 0.15, y1 - 0.02, y1, 0.0, 0.3, off, 'd', 1.6); });
  wall(W, GS, 15.3, 18.2, 3.15, 7.0, [{ x0: 15.62, x1: 17.95, y0: 3.85, y1: 6.25 }], red, { depth: 0.14 }); pane(GS, 15.62, 17.95, 3.85, 6.25, -0.13, 1, C('#596b70'), C('#c9cfd1'), 0.09);
  // 轉角的大招牌（吉祥物不畫，只寫店名）
  bx(Q, GS, -0.1, 5.1, 3.2, 4.72, 0.45, 1.02, shade(red, 0.96), 'lrtbd'); for (const y of [3.17, 4.72]) bare(Q, GS, -0.13, 5.13, y, y + 0.05, 0.43, 1.05, alu, 'flrtd');
  panel(S, GS, -0.1, 5.1, 3.22, 4.72, 1.02, kit.art(468, 135, (g, w, h) => { g.fillStyle = '#d9372f'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.font = `800 ${h * 0.56}px "Arial Rounded MT Bold", "Barlow Condensed", Arial, sans-serif`; const m = g.measureText('MIXUE').width; g.save(); g.translate(w * 0.56, h * 0.4); g.scale(Math.min(1.5, w * 0.62 / m), 1); g.fillText('MIXUE', 0, 0); g.restore(); g.font = `700 ${h * 0.17}px ${SANS}`; g.fillText('ICE CREAM & TEA', w * 0.56, h * 0.82, w * 0.62); }));
  for (const x of [22.4, 24.6, 26.8]) { rod(nq, GW.p(x, 3.35, RZ), GW.p(x, 3.3, RZ + 0.55), 0.025, 0.025, black, { seg: 4 }); rod(nq, GW.p(x, 3.3, RZ + 0.55), GW.p(x, 4.7, RZ + 0.5), 0.025, 0.025, black, { seg: 4 }); } // 西面留下來的舊招牌架
  // 東南切角：二樓一扇大窗、樓下往裡退、牆上一條高窗
  wall(W, GC, 0, wc, 3.12, 7.0, [{ x0: 0.14, x1: wc - 0.16, y0: 3.85, y1: 6.35 }], red, { depth: 0.12 }); pane(GC, 0.14, wc - 0.16, 3.85, 6.35, -0.11, 1, C('#7d8b8c'), C('#cfd4d4'), 0.12);
  bx(W, GC, 0, wc, 3.12, 3.13, -0.6, 0, red, 'd'); wall(W, GC, 0, wc, 0, 3.3, [{ x0: 0.35, x1: 2.3, y0: 2.2, y1: 2.95 }], red, { z: -0.55, depth: 0.1 }); pane(GC, 0.35, 2.3, 2.2, 2.95, -0.64, 1, C('#5a4a48'), C('#b9b4b0')); bx(O, GC, wc - 0.1, wc, 0, 3.12, -0.6, 0.02, off, 'fblr');
  site.seg(...((p, q) => [p[0], p[1], q[0], q[1]])([LL / 2 - 0, DD / 2 - 18.2], [LL / 2 - 1.8, DD / 2 - DD]));

  // ================================================================ Solarvest：三、四樓白色大格窗
  const beamW = [[7.0, 7.45], [9.75, 10.35], [12.75, 13.35]], blinds = (G, a, b, y0, y1, z, col) => { panel(GL, G, a, b, y0, y1, z, null, col); const n = Math.round((b - a) / 0.16); for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; panel(nq, G, x - 0.02, x + 0.02, y0, y1, z + 0.014, null, shade(col, 1.9)); } };
  lattice(W, GS, [2.75, 6.99, 11.05, 15.3], 0.44, beamW, -0.35, 0.32, off, (a, b, y0, y1, i, j) => {
    blinds(GS, a, b, y0, y1, -0.35, C('#5f5b50')); const c = (a + b) / 2 - 0.1 + 0.2 * i, w = 0.62, sh = y0 + 1.25, arch = (x0, x1, col, z) => { const pts = [GS.p(x0, y0, z), GS.p(x1, y0, z)]; for (let k = 0; k <= 8; k++) { const t = Math.PI * k / 8, x = c + Math.cos(t) * w; if (x <= x1 + 1e-3 && x >= x0 - 1e-3) pts.push(GS.p(x, sh + Math.sin(t) * w, z)); } fan(Q, pts, col); };
    arch(c - w, c + w, C(j && i < 3 ? '#a8c9d2' : '#30383d'), -0.325); if (!j && i < 2) arch(c, c + w, C('#a8c9d2'), -0.31); // 窗簾上透光的拱形隔間
    for (const x of [a, b - 0.05]) bare(Q, GS, x, x + 0.05, y0, y1, -0.35, -0.28, alu, 'flr');
  });
  wall(W, GS, 0, 2.75, 7.0, TOP, [], off); wall(W, GS, 15.3, 18.2, 7.0, TOP, [], off); bx(W, GS, 2.75, 15.3, 13.35, TOP, -0.22, 0, off, 'f'); wall(W, GC, 0, wc, 7.0, TOP, [], off);
  for (const y of [9.0, 12.1]) { for (const [G, x] of [[GS, 16.85], [GC, wc / 2]]) { const c = 0.42; bx(W, G, x - c, x + c, y - 0.45, y + 0.45, 0, 0.14, off, 'flrtd'); panel(Q, G, x - c + 0.12, x + c - 0.12, y - 0.33, y + 0.33, 0.155, null, C('#40474a')); panel(nl, G, x - c + 0.12, x + c - 0.12, y - 0.33, y + 0.33, 0.168, partUV(PARTS.LOUVRE), C('#aab0b0')); } }
  const solar = (g, w, h) => { g.fillStyle = '#f0f0f1'; g.fillRect(0, 0, w, h); g.fillStyle = '#262d40'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${h * 0.66}px ${SANS}`; const m = g.measureText('SOLARVEST').width; g.save(); g.translate(w / 2, h * 0.54); g.scale(w * 0.9 / m, 1); g.fillText('SOLARVEST', 0, 0); g.restore(); }, su = kit.art(330, 80, solar);
  for (const [G, x] of [[GS, 1.3], [GW, 22.6]]) { const z = G === GS ? 0.02 : 0.40; bx(Q, G, x, x + 5.2, 13.62, 14.75, z - 0.02, z, off, 'lrtd'); panel(S, G, x, x + 5.2, 13.62, 14.75, z, su, shade({ r: 1, g: 1, b: 1 }, 1.32)); }
  lattice(W, GW, [X2, LL], 0.42, beamW, -0.5, RZ, off, (a, b, y0, y1, i, j) => { // 西面：左半邊淺灰直條板，右半邊深色玻璃
    const xm = a + (b - a) * 0.47, n = Math.round((xm - a) / 0.17); panel(Q, GW, a, xm, y0, y1, -0.5, null, C('#8c9291')); for (let k = 0; k < n; k++) { const x = a + (xm - a) / n * k; bare(Q, GW, x + 0.02, x + 0.1, y0, y1, -0.5, -0.4, C('#c9cecb'), 'fl'); }
    panel(GL, GW, xm, b, y0, y1, -0.5, null, j ? glassD : C('#4d5a5c')); for (const x of [xm, xm + 1.3, xm + 2.6]) bare(Q, GW, x, x + 0.06, y0, y1, -0.5, -0.42, C('#5b6063'), 'flr');
  });
  bx(W, GW, X2, LL, 13.35, TOP, -0.22, RZ, off, 'flt'); bx(W, GW, X2, LL, 13.35, TOP, 0, RZ, off, 'r');

  // ================================================================ 騎樓：地板、天花板
  const redT = C('#a8492f'), slab = (u0, u1, v0, v1, col, B = FT) => { const m = 2.4; B.quad(P(u0, v0, FL), P(u1, v0, FL), P(u1, v1, FL), P(u0, v1, FL), [u0 / m, v0 / m, u1 / m, v1 / m], col, null, [0, 1, 0]); };
  const V1 = LL - X1, V2 = LL - X2; // 三家的分界（v）
  slab(0, DA, V1, LL, redT); slab(DA, 15.9, LL - DA, LL, redT); slab(15.9, 18.9, 27.7, LL, redT); slab(0, DA, V2, V1, shade(C('#a2a5a8'), 1.25)); slab(0, DA, 0, V2, shade(C('#d2cec6'), 1.45)); slab(DA, 18.2, 0, DA, shade(C('#d2cec6'), 1.45));
  fan(FT, [P(18.2, 0, FL), P(DD, 1.8, FL), P(DD, DA, FL), P(18.2, DA, FL)], shade(C('#d2cec6'), 1.45), 1, [[0, 0], [1, .7], [1, .9], [0, .9]]);
  for (const [G, a, b, col] of [[GW, 0, X1, C('#8f3f2b')], [GW, X1, X2, C('#8b8d8e')], [GW, X2, LL, C('#a9a69d')], [GN, 0, 18.9, C('#8f3f2b')], [GS, 0, 18.2, C('#a9a69d')], [GC, 0, wc, C('#a9a69d')]]) bx(W, G, a, b, -0.3, FL, -0.2, 0.004, col, 'f');
  const xz = (u, v) => [LL / 2 - v, DD / 2 - u], flo = (u0, u1, v0, v1) => site.floor(LL / 2 - v1, LL / 2 - v0, DD / 2 - u1, DD / 2 - u0);
  flo(0, DA, 0, LL); flo(DA, 15.9, LL - DA, LL); flo(15.9, 18.9, 27.7, LL); flo(DA, 18.2, 0, DA); flo(18.2, 19.6, 1.0, DA);
  const ceil = (u0, u1, v0, v1, col, k = 0.72) => fan(W, [P(u0, v0, HC), P(u0, v1, HC), P(u1, v1, HC), P(u1, v0, HC)], col, k);
  ceil(0.04, DA, V2, LL - 0.04, white); ceil(DA, 18.86, LL - DA, LL - 0.04, white); ceil(0.04, DA, 0.04, V2, red, 0.6); ceil(DA, 18.2, 0.04, DA, red, 0.6); fan(W, [P(18.2, 0.02, HC), P(18.2, DA, HC), P(DD - 0.02, DA, HC), P(DD - 0.02, 1.82, HC)], red, 0.6);
  for (let v = 1.6; v < LL - 3; v += 2.7) bare(nq, GW, LL - v - 0.6, LL - v + 0.6, HC - 0.09, HC - 0.03, -1.2, -1.12, C('#f4f3ec'), 'fblrd', 1.3); for (const x of [5.1, 9.1, 13.2]) bare(nq, GN, x - 0.6, x + 0.6, HC - 0.09, HC - 0.03, -1.2, -1.12, C('#f4f3ec'), 'fblrd', 1.3); // 日光燈

  // ================================================================ 店面（騎樓裡面那道牆）
  const IW = edge(DA, LL - DA, DA, DA).G, IN = edge(15.9, LL - DA, DA, LL - DA).G, IS = edge(DA, DA, DD, DA).G, cream = paint('#e2dccd', 1.25), maroon = C('#754038'), goods = ['#a88a58', '#8f4a3c', '#d6cdb4', '#66775a', '#c9bd9c', '#6f4f36', '#a03a32', '#c9a452', '#b9b6ac', '#4f5a5e'];
  { // 北面：東邊兩個拱後面是空牆，往西兩間玻璃櫥窗（黑框、紅色矮牆），轉角是門
    const h = [{ x0: 2.7, x1: 3.9, y0: 0.8, y1: 2.7 }, { x0: 4.4, x1: 7.7, y0: 0.8, y1: 2.7 }, { x0: 8.4, x1: 11.4, y0: 0.8, y1: 2.7 }];
    wall(O, IN, 0, 13.6, 0, HC, h, cream, { depth: 0.12, k: 0.95 });
    h.forEach((q, i) => { pane(IN, q.x0, q.x1, q.y0, q.y1, -0.11, i ? 3 : 1, C('#3b3a36'), C('#2b2724'), 0.06); shelves(IN, q.x0 + 0.08, q.x1 - 0.08, q.y0 + 0.08, q.y1 - 0.12, -0.092, 4, goods); bare(Q, IN, q.x0 - 0.08, q.x1 + 0.08, FL, q.y0, 0, 0.03, C('#9c5a4c'), 'flrt'); bare(Q, IN, q.x0 - 0.08, q.x1 + 0.08, q.y1, q.y1 + 0.1, 0, 0.05, maroon, 'flrtd'); for (const x of [q.x0 - 0.08, q.x1]) bare(Q, IN, x, x + 0.08, q.y0, q.y1, 0, 0.05, maroon, 'flr'); });
    bare(Q, IN, 11.6, 13.6, FL, HC, 0, 0.04, maroon, 'fl'); shutters(L, IN, 11.9, 12.7, FL, 2.35, 0.055, C('#8a4a3a'), 1);
    ac(IN, 0.7, 2.35, 0, 0.9, 0.6); ac(IN, 2.9, 2.75, 0, 0.8, 0.5);
    // 最東邊那個拱：後面緊貼著一道空牆，走不過去
    wall(O, edge(18.9, 27.7, 15.9, 27.7).G, 0, 3, 0, HC, [], old, { k: 0.95 }); wall(O, edge(15.9, 27.7, 15.9, LL - DA).G, 0, 1, 0, HC, [], old, { k: 0.85 }); ac(edge(18.9, 27.7, 15.9, 27.7).G, 0.9, 2.3, 0, 0.95, 0.65);
    wall(O, edge(18.9, LL - 0.42, 18.9, 27.7).G, 0, 0.9, 0, HC, [], old, { k: 0.8 });
  }
  { // 西面：張和興的門（紅色門楣寫著店名、玻璃櫃、拉門）和右邊暗暗的櫃台
    const x1 = X1 - DA; bx(Q, IW, 0, 3.1, 2.62, HC - 0.02, 0, 0.12, C('#8e2f2c'), 'flrd'); panel(S, IW, 0, 3.1, 2.66, 3.22, 0.135, kit.label('TEO HOE HIN ENTERPRISE', { w: 3.1, h: 0.56, bg: '#93312d', fg: '#f3ead6', px: 80 }));
    wall(O, IW, 0, x1, 0, HC, [{ x0: 0.1, x1: 0.95, y0: FL, y1: 2.6 }, { x0: 1.0, x1: 2.2, y0: FL, y1: 2.6 }, { x0: 2.25, x1: 3.05, y0: FL, y1: 2.6 }, { x0: 3.5, x1: x1 - 0.05, y0: FL, y1: 2.7 }], cream, { depth: 0.5, k: 0.95 });
    for (const [a, b] of [[0.1, 0.95], [2.25, 3.05]]) { bare(Q, IW, a, b, FL, 0.8, -0.3, -0.05, C('#9c5a4c'), 'flrt'); pane(IW, a, b, 0.8, 2.6, -0.08, 1, C('#3a312b'), C('#6e3a30')); shelves(IW, a + 0.06, b - 0.06, 0.9, 2.45, -0.06, 4, goods); }
    panel(Q, IW, 1.0, 2.2, FL, 2.6, -0.49, null, C('#3a2c26')); for (const x of [1.0, 2.12]) { bare(Q, IW, x, x + 0.08, FL, 2.6, -0.12, -0.04, C('#7a2a24'), 'flr'); panel(nq, IW, x - 0.04, x + 0.12, 1.0, 2.3, 0.02, null, C('#c23128')); } shelves(IW, 1.1, 2.1, 0.5, 2.4, -0.47, 5, goods); // 門兩邊的紅紙
    panel(Q, IW, 3.5, x1 - 0.05, FL, 2.7, -0.49, null, C('#26211d')); bare(Q, IW, 3.55, x1 - 0.1, FL, 1.05, -0.45, -0.05, C('#4a3a2e'), 'flrt'); panel(GL, IW, 3.6, x1 - 0.15, 1.05, 1.5, -0.1, null, C('#5b5750')); shelves(IW, 3.6, x1 - 0.15, 1.6, 2.6, -0.47, 2, goods); bare(nq, IW, 3.5, x1 - 0.05, 2.42, 2.7, -0.1, -0.04, C('#3a3a22'), 'fd');
    for (const x of [3.15]) bare(Q, IW, x, x + 0.3, FL, HC, 0, 0.05, off, 'flr');
  }
  { // 麥當勞：整片深色玻璃、正中偏右是入口，玻璃上一排小海報
    const o = -DA, a = X1 + o, b = X2 + o, h = [{ x0: a + 0.4, x1: a + 6.4, y0: 0.45, y1: 2.85 }, { x0: a + 7.1, x1: a + 9.5, y0: FL, y1: 2.85 }, { x0: a + 9.9, x1: b - 0.4, y0: 0.45, y1: 2.85 }];
    wall(W, IW, a, b, 0, HC, h, char, { depth: 0.2, k: 0.95 }); for (const q of h) panel(GL, IW, q.x0, q.x1, q.y0, q.y1, -0.18, null, glassD);
    for (const x of [2.0, 3.5, 5.0, 11.3]) bare(Q, IW, a + x - 0.03, a + x + 0.03, 0.45, 2.85, -0.18, -0.08, black, 'flr');
    for (const x of [7.1, 8.27, 9.44]) bare(Q, IW, a + x, a + x + 0.06, FL, 2.85, -0.18, -0.05, alu, 'flr'); bare(Q, IW, a + 7.16, a + 9.44, 2.3, 2.37, -0.18, -0.05, alu, 'ftd'); for (const x of [8.12, 8.42]) bare(nq, IW, a + x, a + x + 0.04, 0.95, 1.55, -0.14, -0.07, alu);
    const R = [['#d8432f', ['#f2c230', 0.15, 0.85, 0.5, 0.88], ['#ffffff', 0.15, 0.6, 0.15, 0.3]], ['#f0b92d', ['#7a3d22', 0.2, 0.8, 0.4, 0.7], ['#d8432f', 0.15, 0.85, 0.78, 0.92]], ['#3f8f5a', ['#f4efe2', 0.15, 0.85, 0.45, 0.85], ['#f2c230', 0.3, 0.7, 0.12, 0.3]], ['#f4efe2', ['#2f7fc4', 0.12, 0.88, 0.5, 0.9], ['#d8432f', 0.12, 0.55, 0.15, 0.35]]];
    [0.9, 2.4, 3.9, 5.4, 10.3, 11.7, 12.5].forEach((x, i) => poster(IW, a + x, a + x + 0.62, 1.15, 2.05, -0.17, R[i % 4]));
  }
  // MIXUE 櫥窗上的貼紙：自己畫的雲、冰淇淋、飲料杯、檸檬（吉祥物不畫）
  const cloud = (g, x, y, s) => { g.fillStyle = '#ffffff'; for (const [a, b, r] of [[-0.9, 0, 0.55], [0, -0.25, 0.8], [0.9, 0, 0.6], [0.3, 0.2, 0.6], [-0.4, 0.2, 0.6]]) { g.beginPath(); g.arc(x + a * s, y + b * s, r * s, 0, 7); g.fill(); } };
  const cone = (g, x, y, s) => { g.fillStyle = '#d79a4a'; g.beginPath(); g.moveTo(x - s * 0.55, y); g.lineTo(x + s * 0.55, y); g.lineTo(x, y + s * 1.7); g.fill(); g.fillStyle = '#fffdf6'; for (const [r, d] of [[0.72, 0], [0.56, 0.5], [0.36, 0.95], [0.16, 1.3]]) { g.beginPath(); g.ellipse(x, y - d * s, r * s, 0.36 * s, 0, 0, 7); g.fill(); } g.strokeStyle = 'rgba(150,170,190,0.5)'; g.lineWidth = s * 0.05; for (const d of [0.25, 0.72]) { g.beginPath(); g.ellipse(x, y - d * s, s * (0.62 - d * 0.35), 0.2 * s, 0, 0.3, 2.8); g.stroke(); } };
  const cup = (g, x, y, s, c, top) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - s * 0.55, y - s); g.lineTo(x + s * 0.55, y - s); g.lineTo(x + s * 0.42, y + s); g.lineTo(x - s * 0.42, y + s); g.fill(); g.fillStyle = top; g.fillRect(x - s * 0.6, y - s * 1.12, s * 1.2, s * 0.16); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x - s * 0.4, y - s * 0.9, s * 0.14, s * 1.7); g.fillStyle = 'rgba(40,20,12,0.7)'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(x - s * 0.34 + (i % 5) * s * 0.17, y + s * (0.86 - (i > 4 ? 0.17 : 0)), s * 0.07, 0, 7); g.fill(); } };
  const lemon = (g, x, y, s) => { g.fillStyle = '#f2c81e'; g.beginPath(); g.ellipse(x, y, s, s * 0.8, 0.3, 0, 7); g.fill(); g.fillStyle = '#fbe98a'; g.beginPath(); g.ellipse(x + s * 0.2, y, s * 0.62, s * 0.55, 0.3, 0, 7); g.fill(); };
  const artA = kit.art(270, 170, (g, w, h) => { g.fillStyle = '#5fb4dd'; g.fillRect(0, 0, w, h); cloud(g, w * 0.16, h * 0.16, h * 0.13); cloud(g, w * 0.8, h * 0.2, h * 0.15); cloud(g, w * 0.5, h * 0.95, h * 0.2); cloud(g, w * 0.12, h * 0.92, h * 0.16); g.fillStyle = '#2f3f4a'; g.fillRect(w * 0.3, h * 0.3, w * 0.4, h * 0.45); const c = ['#e8453b', '#f4c13a', '#4aa36a', '#f3ede0', '#d86aa0']; for (let i = 0; i < 18; i++) { g.fillStyle = c[(i * 3) % 5]; g.fillRect(w * (0.32 + (i % 6) * 0.063), h * (0.34 + Math.floor(i / 6) * 0.14), w * 0.045, h * 0.1); } cone(g, w * 0.86, h * 0.56, h * 0.17); lemon(g, w * 0.13, h * 0.55, h * 0.11); });
  const artB = kit.art(270, 170, (g, w, h) => { g.fillStyle = '#23272b'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e4dc'; g.fillRect(0, h * 0.86, w, h * 0.14); cone(g, w * 0.17, h * 0.5, h * 0.2); cup(g, w * 0.47, h * 0.53, h * 0.3, '#8a5232', '#f3ead8'); cup(g, w * 0.75, h * 0.48, h * 0.34, '#eed34a', '#f7f3e2'); lemon(g, w * 0.93, h * 0.8, h * 0.13); });
  { // 西面：一大片貼滿貼紙的玻璃，左邊一扇門
    const a = X2 - DA, h = [{ x0: a + 0.35, x1: a + 1.5, y0: FL, y1: 2.6 }, { x0: a + 1.85, x1: a + 5.35, y0: 0.4, y1: 2.8 }]; wall(W, IW, a, 24.4, 0, HC, h, red, { depth: 0.16, k: 0.92 });
    pane(IW, h[0].x0, h[0].x1, FL, 2.6, -0.14, 1, C('#5a5552'), alu); const q = h[1]; pane(IW, q.x0, q.x1, q.y0, q.y1, -0.14, 2, C('#4a4340'), alu); panel(S, IW, q.x0 + 0.08, (q.x0 + q.x1) / 2 - 0.05, q.y0 + 0.06, 2.45, -0.115, artA); panel(S, IW, (q.x0 + q.x1) / 2 + 0.08, q.x1 - 0.08, q.y0 + 0.06, 2.45, -0.115, artB);
  }
  { // 南面：三間櫥窗、門；最東邊一間是上樓的樓梯
    const h = [{ x0: 0.55, x1: 4.35, y0: 0.35, y1: 2.8 }, { x0: 4.95, x1: 8.6, y0: 0.35, y1: 2.8 }, { x0: 9.3, x1: 12.6, y0: FL, y1: 2.8 }]; wall(W, IS, 0, 13.1, 0, HC, h, red, { depth: 0.16, k: 0.92 }); wall(W, IS, 13.1, 18.5, 0, HC, [{ x0: 13.3, x1: 18.2, y0: 0.9, y1: 2.95 }], red, { depth: 0.12, k: 0.85 }); pane(IS, 13.3, 18.2, 0.9, 2.95, -0.11, 4, C('#5b4a44'), C('#8d8480'));
    h.forEach((q, i) => { pane(IS, q.x0, q.x1, q.y0, q.y1, -0.14, i === 1 ? 3 : 2, C('#403c3a'), alu); if (i < 2) panel(S, IS, q.x0 + 0.08, q.x0 + (q.x1 - q.x0) * 0.62, q.y0 + 0.06, 2.55, -0.115, i ? artB : artA); });
    panel(S, IS, 3.3, 4.27, 0.41, 2.55, -0.115, kit.art(80, 170, (g, w, H) => { g.fillStyle = '#7cc3e4'; g.fillRect(0, 0, w, H); cloud(g, w * 0.3, H * 0.9, w * 0.28); cone(g, w * 0.5, H * 0.45, w * 0.3); g.fillStyle = '#e8453b'; g.fillRect(0, 0, w, H * 0.12); }));
    shelves(IS, 7.4, 8.5, 0.5, 2.6, -0.125, 5, ['#e8453b', '#f4c13a', '#f3ede0', '#d86aa0', '#7cc3e4']); bare(Q, IS, 11.0, 11.1, FL, 2.75, -0.13, -0.02, C('#c22f28'), 'flr'); // 門把那根紅柱
    const G2 = edge(15.6, 1.2, 18.65, 1.2).G, w = 3.05, s = [[0, FL], [w, FL], [w, 2.6], [0.5, 0.75], [0, 0.75]]; fan(W, s.map(([x, y]) => G2.p(x, y, 0)), red, 0.95, s.map(([x, y]) => [x / 3, y / 3])); fan(W, [G2.p(0.5, 0.75, 0), G2.p(w, 2.6, 0), G2.p(w, 2.6, -0.14), G2.p(0.5, 0.75, -0.14)], red, 0.8); fan(W, [G2.p(0, 0.75, 0), G2.p(0.5, 0.75, 0), G2.p(0.5, 0.75, -0.14), G2.p(0, 0.75, -0.14)], red, 0.8);
    G2.box(W, 0, 0.14, FL, 0.75, -1.1, 0, red, 'l', 3, 0.85); for (let i = 0; i < 9; i++) G2.box(nw, 0.3 + i * 0.29, 0.59 + i * 0.29, FL, 0.3 + i * 0.21, -1.1, -0.14, C('#a9a69d'), 'lt', 0, 0.8);
  }
  pipe(IS, [[1.0 - 0.7, 2.95], [0.3, FL]], 0.03, 0.02, off);

  // ================================================================ 東面（後巷）：南端奶油色（Solarvest 背面）、中間深灰、北端淺灰
  const XA = 6.4, XB = 22.1, bay = (x, w) => ({ x0: x, x1: x + w });
  { const sec = (a, b, col, hs, k = 1) => { wall(O, GE, a, b, 0, TOP, hs, col, { k, depth: 0.14 }); for (const h of hs) if (h.y1 - h.y0 > 1.6) shutters(L, GE, h.x0, h.x1, h.y0, h.y1, -0.13, h.c || C('#6d7a80'), h.n || 2); else win(GE, h.x0, h.x1, h.y0, h.y1, -0.13, h.g || glassD, h.f || alu); };
    const row = (y0, y1, list) => list.map(([x, w]) => ({ ...bay(x, w), y0, y1 }));
    // 一道牆上下同一格的窗要分開開洞：wall() 的洞在 x 方向不能重疊，所以一層一層蓋
    const floors = (a, b, col, L3, k) => { const ys = [0, 3.4, 7, 10.3, TOP]; L3.forEach((hs, i) => { wall(O, GE, a, b, ys[i], ys[i + 1], hs, col, { k, depth: 0.14 }); for (const h of hs) if (h.sh) shutters(L, GE, h.x0, h.x1, h.y0, h.y1, -0.13, C(h.sh), 2); else win(GE, h.x0, h.x1, h.y0, h.y1, -0.13, h.g || glassD, alu); }); }; void sec;
    floors(0, XA, paint('#dad6ca', 1.4), [[{ ...bay(4.3, 1.1), y0: 0, y1: 2.3, sh: '#8a8d8c' }], row(4.7, 6.2, [[1.0, 1.5], [3.6, 1.5]]), row(8.0, 9.5, [[1.0, 1.5], [3.6, 1.5]]), row(11.3, 12.8, [[1.0, 1.5], [3.6, 1.5]])], 0.95);
    floors(XA, XB, dark, [[{ ...bay(8.2, 1.2), y0: 0, y1: 2.35, sh: '#59605f' }], row(5.1, 5.95, [[9.3, 0.7], [11.2, 0.7], [16.5, 0.65], [17.7, 0.55]]), row(8.1, 9.4, [[7.6, 1.4], [10.8, 1.4], [14.0, 1.4], [17.2, 1.4]]), row(11.4, 12.7, [[7.6, 1.4], [10.8, 1.4], [14.0, 1.4], [17.2, 1.4]])], 0.92);
    floors(XB, we, lite, [[{ ...bay(23.4, 1.0), y0: 0, y1: 2.35, sh: '#8f9290' }], row(4.75, 6.5, [[22.55, 0.95], [23.7, 1.05]]), row(8.0, 9.7, [[22.55, 0.95], [23.7, 1.05]]), row(11.2, 12.9, [[22.55, 0.95], [23.7, 1.05]])], 0.95);
    // 女兒牆和各層樓板線的黑漬、從窗台流下來的髒水
    stained(GE, 0, we, 14.2, TOP, 0.014, lite, 0.45, 0.85, 0.3); stained(GE, XA, XB, 0.05, 1.0, 0.014, dark, 0.9, 0.45, 0.3); stained(GE, XA + 0.1, XB - 0.1, 6.5, 7.6, 0.014, dark, 0.98, 0.7, 0.35); stained(GE, XB, we, 0.05, 0.7, 0.014, lite, 0.95, 0.5, 0.3);
    for (let i = 0; i < 9; i++) { const x = 7 + 14.6 * rnd(), y = 8.2 + 5 * rnd(), h = 1.2 + 2.6 * rnd(); fan(nw, [GE.p(x, y - h, 0.016), GE.p(x + 0.12, y - h, 0.016), GE.p(x + 0.16, y, 0.016), GE.p(x - 0.05, y, 0.016)], dark, [0.75, 0.75, 1.5, 1.5]); }
    bx(O, GE, XA, we, 2.98, 3.1, 0, 0.42, shade(dark, 0.95), 'flrtd'); for (const x of [XA, XB]) bx(O, GE, x - 0.12, x + 0.12, 3.4, TOP, 0, 0.16, x === XA ? lite : shade(dark, 0.9), 'flr'); // 二樓的窄雨遮、分戶的凸牆
    // 鏤空磚（跨在深灰和淺灰交界）
    for (const [y0, y1] of [[3.9, 6.6], [7.2, 9.9], [10.5, 13.2]]) for (const [a, b, c] of [[21.0, 21.98, shade(dark, 0.8)], [22.0 + 0.24, 22.5, lite]]) { const n = 4, g = (y1 - y0) / n, m = b - a > 0.5 ? 2 : 1; panel(Q, GE, a, b, y0, y1, 0.02, null, C('#24221f')); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) panel(L, GE, a + (b - a) / m * j, a + (b - a) / m * (j + 1), y0 + g * i, y0 + g * (i + 1), 0.036, partUV(PARTS.VENT), c); }
  }
  // 樓下：配電箱門、摺疊鐵門、鐵皮小雨棚、紅色那一段接著 MIXUE
  bare(Q, GE, 20.2, 20.9, 0.9, 2.2, 0, 0.12, C('#a3a7a6'), 'flrtd'); panel(Q, GE, 21.0, 22.1, FL, 2.8, 0.02, null, black); panel(L, GE, 21.0, 21.55, FL, 2.8, 0.05, partUV(PARTS.GATE), C('#a9adad')); panel(L, GE, 21.55, 22.1, FL, 2.8, 0.05, partUV(PARTS.GATE), C('#a9adad'));
  panel(L, GE, 23.4, 24.4, FL, 2.35, 0.05, partUV(PARTS.GATE), C('#d9d9d4')); fan(A, [GE.p(23.2, 2.45, 0.75), GE.p(24.7, 2.45, 0.75), GE.p(24.7, 2.85, 0.02), GE.p(23.2, 2.85, 0.02)], C('#8f8f89')); bare(nq, GE, 23.2, 24.7, 2.3, 2.45, 0.7, 0.75, C('#8f8f89'), 'fblr');
  bx(W, GE, 0, 1.4, 0, 3.12, 0, 0.05, red, 'frt'); bx(W, GE, 0, 0.7, 3.12, 7.0, 0, 0.05, red, 'frt'); pipe(GE, [[1.1, 0], [1.1, 1.1], [1.0, 1.35], [1.0, 3.6]], 0.16, 0.085, red, Q); bare(nq, GE, 0.7, 1.9, 2.75, 2.85, 0, 0.7, shade(red, 0.8), 'flrtd'); pipe(GE, [[0.35, 7.1], [0.35, 13.9]], 0.1, 0.05, pvc, Q);
  // 鐵皮遮陽棚：從牆上往外斜，底下有鐵架
  const awning = (x0, x1, y, d, col = C('#5b5a56')) => { const n = Math.round((x1 - x0) / 0.3), g = (x1 - x0) / n; for (let i = 0; i < n; i++) fan(A, [GE.p(x0 + g * i, y - 0.32, d), GE.p(x0 + g * (i + 1), y - 0.32, d), GE.p(x0 + g * (i + 1), y, 0.02), GE.p(x0 + g * i, y, 0.02)], col, i % 2 ? 1.1 : 0.85); bare(Q, GE, x0, x1, y - 0.4, y - 0.32, d - 0.03, d, shade(col, 0.8), 'fblrd'); for (const x of [x0 + 0.1, (x0 + x1) / 2, x1 - 0.1]) rod(nq, GE.p(x, y - 0.34, d - 0.05), GE.p(x, y - 0.9, 0.02), 0.02, 0.02, black, { seg: 4 }); };
  awning(0.7, 5.6, 6.75, 1.5); awning(0.7, 5.6, 10.1, 1.5); awning(0.7, 5.6, 13.4, 1.35); awning(7.4, 9.2, 9.9, 0.9); awning(10.6, 12.4, 9.9, 0.9);
  // 冷氣室外機：一大群，托架一排排（照街景那一段排，南半段少一點）
  for (const [x, y, w = 0.85, h = 0.72] of [[18.2, 4.35, 0.9, 0.82], [19.25, 4.3], [18.2, 3.4, 0.9, 0.82], [19.25, 3.45], [18.7, 5.35, 0.86, 0.95], [19.7, 5.75], [20.2, 3.3, 1.0, 0.82], [18.0, 7.3], [19.0, 7.3], [18.0, 8.15], [19.6, 6.65], [19.6, 8.2, 0.8, 0.6], [20.0, 9.2], [15.6, 6.5, 0.9, 0.9], [14.2, 7.0], [12.6, 6.6], [13.6, 10.4], [16.6, 10.5], [10.0, 7.1], [8.4, 6.4], [9.0, 10.4], [2.6, 7.4], [5.3, 7.5], [2.6, 10.8], [5.2, 3.7], [2.7, 3.75], [24.2, 7.2]]) ac(GE, x, y, 0, w, h);
  { // 大型室外機、壓縮機架子、排煙管
    const bk = C('#26282a'); bare(Q, GE, 12.9, 15.0, 4.5, 6.4, 0.1, 1.0, C('#cfd0cb'), 'flrtd'); disc(nq, GE, 13.95, 5.5, 0.72, 1.012, C('#4a4d4e'), { seg: 14 }); disc(nq, GE, 13.95, 5.5, 0.2, 1.026, C('#b9bab4'), { seg: 8 }); bare(nq, GE, 12.8, 15.1, 4.38, 4.5, 0, 1.08, bk, 'flrtd'); for (const x of [12.9, 14.95]) rod(nq, GE.p(x, 4.4, 1.0), GE.p(x, 3.4, 0.02), 0.035, 0.035, bk, { seg: 4 });
    bare(Q, GE, 20.95, 22.3, 3.75, 4.6, 0.1, 0.75, C('#cfd0cb'), 'flrtd'); disc(nq, GE, 21.95, 4.2, 0.32, 0.762, C('#4a4d4e'), { seg: 12 }); bare(nq, GE, 20.9, 22.4, 3.66, 3.74, 0, 0.8, bk, 'flrtd');
    bare(nq, GE, 15.8, 18.0, 4.05, 4.14, 0, 0.8, bk, 'fblrtd'); for (const x of [15.84, 17.96]) for (const z of [0.06, 0.76]) rod(nq, GE.p(x, 4.14, z), GE.p(x, 4.9, z), 0.018, 0.018, bk, { seg: 3 }); for (const [a, b, c, h] of [[16.0, 16.35, '#3b6f9a', 0.4], [16.45, 16.65, '#1f2224', 0.55], [16.8, 16.98, '#5f9ac4', 0.6], [17.15, 17.85, '#2f6a55', 0.42]]) bare(nq, GE, a, b, 4.14, 4.14 + h, 0.2, 0.55, C(c), 'flrt'); ac(GE, 16.75, 3.25, 0.05, 0.85, 0.75);
    bare(Q, GE, 20.0, 20.6, 7.9, 13.8, 0.12, 0.72, bk, 'flrt'); for (let i = 0; i < 5; i++) { const a = Math.PI / 2 * i / 5, b = Math.PI / 2 * (i + 1) / 5, p = (t, r) => [20.0 - 0.9 * 0 + (1 - Math.cos(t)) * r, 7.9 - Math.sin(t) * r]; const [xa, ya] = p(a, 1.2), [xb, yb] = p(b, 1.2), [xc, yc] = [20.6 + (1 - Math.cos(a)) * 0.6, 7.9 - Math.sin(a) * 0.6], [xd, yd] = [20.6 + (1 - Math.cos(b)) * 0.6, 7.9 - Math.sin(b) * 0.6]; fan(Q, [GE.p(xa, ya, 0.72), GE.p(xb, yb, 0.72), GE.p(xd, yd, 0.72), GE.p(xc, yc, 0.72)], bk); fan(Q, [GE.p(xa, ya, 0.12), GE.p(xb, yb, 0.12), GE.p(xb, yb, 0.72), GE.p(xa, ya, 0.72)], bk, 0.6); fan(Q, [GE.p(xc, yc, 0.72), GE.p(xd, yd, 0.72), GE.p(xd, yd, 0.12), GE.p(xc, yc, 0.12)], bk, 0.8); }
  }
  // 白色排水管（有折）、黑色電線
  for (const q of [[[13.9, 4.3], [13.9, 0.75], [14.3, 0.7]], [[14.35, 0], [14.35, 1.85], [15.9, 3.0], [16.0, 3.0]], [[16.0, 3.05], [16.0, 0.35], [16.6, 0.42], [16.6, 2.9]], [[18.3, 2.9], [18.3, 1.6], [18.05, 1.3], [18.05, 0]], [[18.43, 2.9], [18.43, 1.25], [18.1, 1.1]], [[18.56, 2.9], [18.56, 0.95], [18.3, 0.65], [18.3, 0]], [[11.9, 2.9], [11.9, 0]], [[7.0, 6.9], [7.0, 0]], [[10.4, 3.0], [10.4, 0.1]]]) pipe(GE, q, 0.12, 0.06);
  pipe(GE, [[24.75, 13.6], [24.75, 2.75], [24.55, 2.6], [24.55, 0]], 0.12, 0.08, pvc, Q); pipe(GE, [[12.3, 13.8], [12.3, 3.1]], 0.1, 0.045, shade(steel, 0.7)); pipe(GE, [[6.8, 3.25], [9, 3.15], [12, 3.28], [15, 3.18], [18, 3.26], [21.5, 3.2], [24.6, 3.3]], 0.03, 0.02, black); pipe(GE, [[17.0, 4.0], [17.1, 3.3], [18.4, 3.2]], 0.1, 0.03, black);
  for (const [x, y, h] of [[13.2, 3.1, 0.9], [20.2, 3.1, 0.6], [21.7, 3.1, 0.8], [23.3, 3.4, 0.7], [23.4, 6.5, 0.5], [11.0, 3.1, 0.7]]) sprig(GE, x, y, 0.25, h);

  // ================================================================ 屋頂：女兒牆背面、天井、水塔、樓梯間、冷氣
  const roof = C('#8f8e87'), roofN = C('#a5a49b'), roofW = C('#c9cbc8'), ring = [[0, LL], [0, 0], [18.2, 0], [DD, 1.8], [DD, 26.8], [18.9, LL]];
  const flat = (pts, y, col, k = 1) => fan(A, pts.map(([u, v]) => P(u, v, y)), col, k), WU = [10, 16.5], WV = [12.6, 18.4], RW = RF - 3.4; // 天井
  flat([[0, V2], [0, 0], [18.2, 0], [DD, 1.8], [DD, V2]], RF + 0.12, roofW); flat([[0, WV[0]], [0, V2], [DD, V2], [DD, WV[0]]], RF, roof); flat([[0, WV[1]], [0, WV[0]], [WU[0], WV[0]], [WU[0], WV[1]]], RF, roof, 0.95); flat([[WU[1], WV[1]], [WU[1], WV[0]], [DD, WV[0]], [DD, WV[1]]], RF, roof, 0.95); flat([[0, V1], [0, WV[1]], [DD, WV[1]], [DD, V1]], RF, roof); flat([[0, LL], [0, V1], [DD, V1], [DD, 26.8], [18.9, LL]], RF, roofN);
  flat([[WU[0], WV[1]], [WU[0], WV[0]], [WU[1], WV[0]], [WU[1], WV[1]]], RW, shade(roof, 0.7));
  for (const [a, b, c, d] of [[WU[0], WV[0], WU[0], WV[1]], [WU[0], WV[1], WU[1], WV[1]], [WU[1], WV[1], WU[1], WV[0]], [WU[1], WV[0], WU[0], WV[0]]]) { const { G: H, w } = edge(a, b, c, d); wall(O, H, 0, w, RW, RF + 0.4, [], lite, { k: 0.7 }); bx(O, H, -0.15, w + 0.15, RF, RF + 0.4, -0.15, 0, lite, 'bt'); for (let i = 0; i < 2; i++) win(H, w * (0.2 + 0.42 * i), w * (0.2 + 0.42 * i) + 1.1, RW + 1.1, RW + 2.4, 0.02, glassD); }
  for (const [u0, v0, u1, v1, col] of [[0, LL, 0, 0, old], [0, 0, 18.2, 0, off], [18.2, 0, DD, 1.8, off], [DD, 1.8, DD, 26.8, lite], [DD, 26.8, 18.9, LL, old], [18.9, LL, 0, LL, old]]) { const { G: H, w } = edge(u0, v0, u1, v1); H.box(O, 0, w, RF, TOP, -0.22, 0, col, u0 === 0 && u1 === 0 ? 'b' : 'bt', 3, 0.85); }
  for (const v of [V2, V1]) { const { G: H, w } = edge(0.2, v - 0.1, DD - 0.2, v - 0.1); H.box(O, 0, w, RF, RF + 0.55, -0.2, 0, lite, 'fbt', 3, 0.85); }
  const at = (u, v) => [LL / 2 - v, DD / 2 - u], rb = (B, u0, u1, v0, v1, y0, y1, col, f = 'fblrt', k = 1) => { const [xa, za] = at(u0, v1), [xb, zb] = at(u1, v0); F.box(B, xa, xb, y0, y1, zb, za, col, f, 3, k); };
  rb(O, 14.6, 18.6, 20.2, 24.0, RF, 16.7, lite); rb(O, 14.4, 18.8, 20.0, 24.2, 16.7, 16.9, old, 'fblrtd'); shutters(L, edge(14.6, 23.0, 14.6, 21.6).G, 0.2, 1.1, RF, 16.3, 0.02, C('#6d7a80'), 1); // 樓梯間
  rb(O, 16.6, 20.2, 8.2, 12.0, RF, 15.7, lite); rb(A, 16.4, 20.4, 8.0, 12.2, 15.7, 15.8, C('#7f8a8c'), 'fblrtd');
  for (const [u, v, r] of [[12.6, 22.4, 0.72], [12.6, 24.4, 0.72], [7.0, 10.2, 0.72], [7.0, 12.0, 0.72], [17.2, 25.6, 0.6]]) { const [x, z] = at(u, v); rb(W, u - 0.85, u + 0.85, v - 0.85, v + 0.85, RF, RF + 0.35, C('#9a9a95')); cyl(Q, F, x, z, r, r, RF + 0.35, RF + 1.75, C('#6d8796'), { seg: 12, m: 0 }); cyl(Q, F, x, z, r + 0.04, 0.2, RF + 1.75, RF + 2.0, C('#7f98a5'), { seg: 12, m: 0, top: true }); }
  for (const [u, v] of [[3.0, 9.4], [3.0, 10.8], [3.0, 12.2], [4.6, 9.4], [4.6, 10.8], [9.0, 20.0], [10.6, 20.0], [6.0, 5.0], [8.0, 5.0], [10.0, 5.0], [13.5, 5.4], [6.5, 26.4], [18.8, 14.4], [18.8, 16.2]]) { rb(site.N('prop'), u - 0.45, u + 0.45, v - 0.4, v + 0.4, RF + 0.15, RF + 1.0, C('#d3d3cc')); const [x, z] = at(u, v), H = new Frame(F.p(x, 0, z)[0], F.p(x, 0, z)[2], F.tx, F.tz, F.nx, F.nz); cyl(nq, H, 0, 0, 0.3, 0.3, RF + 1.0, RF + 1.03, C('#4a4d4e'), { seg: 10, m: 0, top: true }); }
  for (const [u0, v0, u1, v1] of [[1.2, 14, 1.2, 27], [1.2, 27, 14.4, 27], [3.8, 8.4, 3.8, 13.2], [19.6, 13, 19.6, 26], [8.4, 11, 8.4, 20]]) rod(nq, P(u0, v0, RF + 0.18), P(u1, v1, RF + 0.18), 0.05, 0.05, shade(steel, 0.9), { seg: 5 });
  for (const [u, v, h] of [[16.8, 1.2, 3.4], [18.6, 3.0, 3.8], [2, 1.2, 2.6]]) rod(Q, P(u, v, RF), P(u, v, RF + h), 0.025, 0.015, alu, { seg: 4 });

  // ================================================================ 碰撞：店面線後面全部實心
  const c = [[DA, DA], [DA, LL - DA], [15.9, LL - DA], [15.9, 27.7], [18.9, 27.7], [18.9, LL], [DD, 26.8], [DD, 1.8], [20.0, 1.2], [15.6, 1.2], [15.6, DA]].map(([u, v]) => xz(u, v));
  c.forEach((p, i) => { const q = c[(i + 1) % c.length]; site.seg(p[0], p[1], q[0], q[1]); });

  for (const [B, i0] of u0) for (let i = i0; i < B.u.length; i++) B.u[i] *= 0.0008;
  yard(site, kit);
}
