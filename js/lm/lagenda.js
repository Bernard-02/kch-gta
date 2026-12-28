// Lagenda 公寓（Jalan Bukit Mata 西段的小丘上，The Hills 的西邊）：紫褐色的 ㄇ 字大框架，每一格框住一戶「挑高兩層」的陽台，一疊一疊前後錯開、左右差半層；
// 框裡是白牆、綠玻璃落地窗、玻璃欄杆；屋頂上兩個全黑的方盒，東面一整條黑色直牆，西面一座挑空的樓梯間夾在兩根紫褐色的高牆中間。
// 底下是三層停車裙樓：紫褐素牆＋整片黑色直條格柵（上面 LAGENDA）、白牆＋橫條開口、西端車道口上面一個露台和紫褐色的木格棚架。
// 參考：/home/claude/refs/landmarks/lagenda_sv1.jpg（遠）、lagenda_sv3.jpg（近，驗收角度）、lagenda_sv2.jpg、lagenda_sat.jpg。
// 高度是三張街景交會量的：陽台一格 6.8 公尺（兩層樓）、主屋頂 56、最高 61.6 公尺。南面沒有照片，是素牆。
//
// 平面直接用遊戲座標 [東, 北] 寫。高度 0 = 登記時 at: [61, -378.4] 那一點的地面（地勢 6.0）；北緣的地面從東端 +1 降到西端 -2，牆腳做到 -3.2。
import { C, paint, panel, fan, rod } from '../lmkit.js';
import { planTools, rnd } from './the_hills.js';

export default function build(site, kit) {
  const P = site.K('lwall'), CU = site.K('curtain'), GL = site.K('glass'), Q = site.K('prop'), A = site.K('awn'), CN = site.K('canopy');
  const np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完把灰泥貼圖放得很大 = 素面的油漆牆
  const { F, edge, plain, fin, slab, flat, inset, word } = planTools(P);
  const white = paint('#eff0ee', 1.62), soff = paint('#d3d8d6', 1.5), plum = paint('#4b3649', 1.0), conc = paint('#b5b4ae', 1.25), glassG = C('#8fc0b4'), shadeG = C('#4d6b67'), black = C('#1a1f27'), dark = C('#13171b'), rail = C('#a9d2cc'), steel = C('#9aa1a3'), roofC = C('#a3a29d');
  const H1 = [15.2, 22, 28.8, 35.6, 42.4, 49.2, 56], H2 = [11.8, 18.6, 25.4, 32.2, 39, 45.8, 52.6], BASE = -3.2, PT = 10, DECK = 9.7;
  const col = (c) => (c === 'p' ? plum : white);

  // 一疊陽台。e：正面的牆（z = 0 是框架的正面）；a..b；d：陽台多深；levels：樓板的高度；kinds：每片樓板 'w' 白、'p' 紫褐框
  // L、R：左、右兩根框柱，每一格一個字（'p' 紫褐、'w' 白、'-' 沒有）；y0：最底下從哪裡開始
  const stack = (e, a, b, d, y0, levels, kinds, L, R, o = {}) => {
    const G = e.G, top = levels[levels.length - 1], pw = o.pw || 0.7, seed = o.seed || 0;
    plain(P, G, a, b, y0, top, white, -d, 0.92);
    if (!o.side || o.side === 'l') fin(P, G, a, y0, top, -d, 0, 1, white, 0.85); if (!o.side || o.side === 'r') fin(P, G, b, y0, top, -d, 0, -1, white, 0.85); // 隔壁那一疊的側牆已經蓋住的那一邊不畫
    levels.forEach((y, i) => {
      const p = kinds[i] === 'p', t = p ? 0.95 : 0.55, z = p ? 0.12 : 0, c = col(kinds[i]);
      plain(P, G, a, b, y - t, y, c, z); if (p) { slab(P, G, a, b, y - t, -0.6, z, -1, plum, 0.8); slab(P, G, a, b, y, -0.2, z, 1, c); const q = [G.p(b, y - t, -0.6), G.p(a, y - t, -0.6), G.p(a, y - 0.5, -0.6), G.p(b, y - 0.5, -0.6)]; fan(P, q, plum, 0.7); slab(P, G, a, b, y - 0.5, -d, -0.6, -1, soff, 0.92); } else slab(P, G, a, b, y - t, -d, 0, -1, soff, 0.92);
      const yb = i ? levels[i - 1] : y0, yt = y - t - 0.75; // 這一格的落地窗：一窄一寬，中間白柱
      const w = b - a - 0.8, m = a + 0.4 + w * (o.flip ? 0.72 : 0.28), g = (x0, x1, k) => panel(CU, G, x0, x1, yb + 0.05, yt, -d + 0.04, [0, 0.3, k, yt - yb > 4 ? 2 : 1], glassG, 0.55 + 0.5 * rnd(i + seed, k));
      if (yt - yb > 1) { g(a + 0.4, m - 0.14, o.flip ? 4 : 2); g(m + 0.14, b - 0.4, o.flip ? 2 : 4); }
      if (i < levels.length - 1 || o.topRail) { panel(CN, G, a, b, y, y + 1.05, -0.12, null, rail, 0.9); panel(Q, G, a, b, y + 1.03, y + 1.1, -0.1, null, steel); }
      for (const [s, x0, x1, f] of [[L, a, a + pw, 'fr'], [R, b - pw, b, 'fl']]) { const k = s[i]; if (!k || k === '-') continue; const q = k === 'p'; G.box(P, q ? x0 : x0 + (f === 'fr' ? 0 : pw * 0.5), q ? x1 : x1 - (f === 'fr' ? pw * 0.5 : 0), yb, y - t, q ? -0.9 : -0.3, q ? 0.12 : 0, q ? plum : white, f); }
    });
  };
  // 陽台凸出來的側牆（看得到的外側面）：一格一格白、紫褐相間；louv：黑色百葉
  const flank = (p, q, y0, levels, kinds, louv) => { const e = edge(p, q); levels.forEach((y, i) => { plain(P, e.G, 0, e.w, i ? levels[i - 1] : y0, y, col(kinds[i])); if (louv) { const yb = i ? levels[i - 1] : y0; for (const [u, v] of [[0.7, 3.3], [3.9, 6.4]]) if (yb + v < y) panel(Q, e.G, louv[0], louv[1], yb + u, yb + v, 0.07, null, black); } }); return e; };

  // ================================================================ 北面：五疊
  const NW = [37.7, -385.5], SW = [37.7, -421], SE = [74.6, -421], NE = [74.6, -390.4];
  const nf = (x1, x0, y) => edge([x1, y], [x0, y]);
  stack(nf(46.3, 37.7, -385.5), 0, 8.6, 2.6, DECK, H1, 'wwppwpw', '-wpwp-p', '--ppwpw', { pw: 0.95, seed: 1, topRail: true });
  stack(nf(51.8, 46.3, -388.6), 0, 5.5, 2.6, DECK, H1, 'wwwwpwp', '-pppwpp', '-------', { pw: 0.95, seed: 2, side: 'l' });
  stack(nf(60.8, 51.8, -392), 0, 9, 2.6, DECK, H1, 'wwwwpww'.replace('wwwwp', 'wwwpw'), '-------', '-------', { seed: 3, flip: true, topRail: true, side: '-' });
  stack(nf(66, 60.8, -389), 0, 5.2, 2.6, DECK, H2, 'wwwwwpw', '--w-w--', '--wwppw', { pw: 0.8, seed: 4, topRail: true });
  stack(nf(74.6, 66, -390.4), 0, 8.6, 2.6, DECK, [...H2.slice(0, 6), 56], 'wpwppwp', 'wpwpppp', '-pwpwpp', { pw: 0.8, seed: 5, side: 'l' });
  flank([46.3, -391.2], [46.3, -385.5], DECK, H1, 'wwpwpwp'); flank([51.8, -394.6], [51.8, -388.6], DECK, H1, 'wpppwpp');
  flank([60.8, -389], [60.8, -394.6], DECK, H2, 'wwwwppw', [1.2, 4.6]); flank([66, -393], [66, -389], DECK, H2, 'wwwwwpw');
  { const e = nf(66, 60.8, -394.6); plain(P, e.G, 0, 5.2, 52.6, 56, white); flat(A, [[60.8, -389.1], [60.8, -394.6], [66, -394.6], [66, -389.1]], 52.5, roofC); }

  // ================================================================ 西面：玻璃陽台、白牆細縫窗、小陽台、紫褐高牆＋挑空的樓梯間＋紫褐高牆
  {
    const e = edge(NW, SW), G = e.G;
    { // 轉角的玻璃面（裡面就是北面那一疊的陽台，所以不往裡凹）：一戶一片白或紫褐的樓板、玻璃欄杆，左緣一根紫褐框柱
      plain(P, G, 0, 5, DECK, 56, white); G.box(P, 0, 0.75, DECK, 56, 0, 0.35, plum, 'flr'); G.box(P, 0, 5, 52.8, 56, 0, 0.35, plum, 'fd');
      [...H2.slice(0, 6), 52.8].forEach((y, i) => { const y0 = i ? H2[i - 1] : DECK, p = i === 2 || i === 3; if (i < 6) G.box(P, 0.75, 5, y - 1.1, y, 0, 0.5, p ? plum : white, 'ftdr'); for (const [x0, x1, m] of [[1, 2.4, 1], [2.6, 4.8, 2]]) panel(CU, G, x0, x1, y0 + 0.02, (i < 6 ? y - 1.1 : y) - 0.05, 0.06, [0, 0.3, m, 2], shadeG, 0.8 + 0.4 * rnd(i, m)); if (i < 6) panel(CN, G, 0.75, 5, y, y + 1.05, 0.44, null, rail, 0.9); });
    }
    { // 白牆：紫褐色的橫樑和半塊紫褐色的牆，一條一條的細縫窗
      const a = 5, b = 12.1, m = 8.9, ys = [DECK, 18.9, 20.2, 32.5, 33.8, 46.1, 47.4, 53, 56];
      for (let i = 0; i < ys.length - 1; i++) { const p = i % 2 === 1 || i === 7; if (i === 4 || i === 0) { plain(P, G, a, m, ys[i], ys[i + 1], white); plain(P, G, m, b, ys[i], ys[i + 1], plum); } else plain(P, G, a, b, ys[i], ys[i + 1], p ? plum : white); }
      for (let i = 0; i < 12; i++) { const y = 11 + 3.4 * i; G.box(Q, 6.3, 6.85, y, y + 2.3, 0, 0.09, black, 'f', 0); if (i % 4 === 2) G.box(Q, 10.6, 11.5, y + 0.3, y + 2, 0, 0.09, black, 'f', 0); }
    }
    { // 小陽台：凹進去、每層一片白樓板
      const a = 12.1, b = 14.7; panel(CU, G, a, b, DECK, 54, -1.4, [0, 0.3, 2, 13], shadeG, 0.7); fin(P, G, a, DECK, 54, -1.4, 0, 1, white, 0.8); plain(P, G, a, b, 54, 56, plum);
      for (let i = 0; i < 13; i++) { const y = 11.8 + 3.4 * i; G.box(P, a, b, y - 0.75, y, -1.4, 0, white, 'fd'); }
    }
    const tower = (a, b, y1, z) => { G.box(P, a, b, DECK, y1, -3.1, z, plum, 'flrt'); G.box(P, a, b, 55, y1, -3.1, z, plum, 'b'); };
    tower(14.7, 18.9, 61.4, 0.5); tower(28, 35.6, 61.6, 0.5);
    for (const y of [12, 25.6, 39.2]) G.box(P, 28.6, 33.4, y, y + 6.2, 0.5, 0.58, white, 'flrtd'); // 高牆下半部的白板
    { // 挑空的樓梯間：深色玻璃、樓板、一段一段斜上去的樓梯
      const a = 18.9, b = 28, d = 3; panel(CU, G, a, b, DECK, 58, -d, [0, 0.3, 5, 14], shadeG, 0.55); slab(P, G, a, b, 58, -d, 0.2, -1, soff); G.box(P, a, b, 58, 59.4, -d, 0.2, white, 'fbt');
      for (let i = 0; i < 7; i++) { const y = 11.8 + 6.8 * i; G.box(P, a, b, y - 0.45, y, -d, 0, conc, 'fd'); panel(CN, G, a, b, y, y + 1.05, -0.05, null, C('#a8c4dc'), 0.95);
        if (i < 6) for (const [s0, s1, y0] of [[a + 1, b - 2.6, y], [b - 2.6, a + 1, y + 3.4]]) { const p = [s0, y0], q = [s1, y0 + 3.4], t = 0.42, v = [G.p(p[0], p[1], -1.2), G.p(q[0], q[1], -1.2), G.p(q[0], q[1] + t, -1.2), G.p(p[0], p[1] + t, -1.2)]; fan(A, v, conc, 0.95); } }
    }
  }
  // ================================================================ 東面：紫褐＋白的牆、黑色的直牆、最南邊一條玻璃凸窗；南面素牆
  {
    const e = edge(SE, NE), G = e.G, L = e.w, S = (t) => L - t; // t 從北端量
    const ys = [DECK, 18.6, 25.4, 39, 45.8, 56], ks = 'wpwwp';
    for (let i = 0; i < 5; i++) plain(P, G, S(10.4), L, ys[i], ys[i + 1], col(ks[i]));
    for (let i = 0; i < 12; i++) { const y = 11.6 + 3.4 * i; G.box(CU, S(4.2), S(1.6), y, y + 2.3, 0, 0.09, glassG, 'f', 0, 0.6); G.box(Q, S(8.6), S(7.9), y, y + 2.3, 0, 0.09, black, 'f', 0); }
    G.box(P, S(5.6), S(1), 47.6, 53.4, 0, 0.16, white, 'flrtd'); G.box(Q, S(4.6), S(4.1), 48.2, 52.8, 0.16, 0.24, black, 'f', 0); G.box(CU, S(2.6), S(1.4), 48.2, 52.8, 0.16, 0.24, glassG, 'f', 0, 0.5);
    G.box(Q, S(22.9), S(10.4), 4.2, 59, -3, 0.35, black, 'flrtb', 0); for (let i = 0; i < 14; i++) G.box(n, S(22.5) + 0.88 * i, S(22.5) + 0.88 * i + 0.12, 4.2, 59, 0.35, 0.45, C('#34383d'), 'flr', 0);
    plain(P, G, 0, S(22.9), DECK, 45.8, white); plain(P, G, 0, S(22.9), 45.8, 56, plum); for (let i = 0; i < 6; i++) G.box(P, S(24.4), S(19.4), H2[i] - 0.9, H2[i], 0, 0.62, plum, 'flrtd');
    for (let i = 0; i < 6; i++) { const y = H2[i]; panel(CU, G, 0.3, 5.2, y + 0.1, y + 6.2, 1.1, [0, 0.3, 3, 2], glassG, 0.9); for (const [x, s] of [[0.3, -1], [5.2, 1]]) { const q = [G.p(x, y + 0.1, 1.1), G.p(x, y + 0.1, 0), G.p(x, y + 6.2, 0), G.p(x, y + 6.2, 1.1)]; if (s < 0) q.reverse(); fan(GL, q, glassG, 0.7); } G.box(P, 0.2, 5.3, y - 0.5, y + 0.1, 0, 1.2, white, 'flrtd'); }
    const s = edge(SW, SE); plain(P, s.G, 0, s.w, DECK, 56, white);
    plain(P, G, S(10.4), L, 4.2, DECK, white); plain(P, G, 0, S(22.9), 4.2, DECK, white); plain(P, s.G, 31.8, s.w, 4.2, DECK, white); { const q = edge(NE, [69.4, -390.4]); plain(P, q.G, 0, q.w, 4.2, DECK, white); } // 塔樓比裙樓寬出去的那五公尺，一路落到東段的矮屋頂上
  }
  // ================================================================ 屋頂：平台、兩個黑色方盒、白的水箱間
  {
    flat(A, [[37.8, -385.7], [37.8, -420.9], [74.5, -420.9], [74.5, -390.6], [66, -390.6], [66, -394.6], [60.8, -394.6], [60.8, -392.1], [51.8, -392.1], [51.8, -388.7], [46.3, -388.7], [46.3, -385.7]], 55.9, roofC);
    const bx = (x0, x1, y0, y1, h0, h1, c, B, f = 'fblrt') => F.box(B, x0, x1, h0, h1, -y1, -y0, c, f, B === P ? 3 : 0);
    bx(38.6, 50.5, -399.6, -387.4, 55.9, 59.4, black, Q); bx(38.2, 51.2, -400, -386.9, 59.4, 59.9, plum, P, 'fblrtd'); bx(45, 48.4, -387.4, -386.6, 55.9, 58.8, white, P);
    bx(55.5, 67.5, -404, -395.4, 55.9, 60.2, black, Q); bx(55, 68.2, -404.4, -394.8, 60.2, 60.7, plum, P, 'fblrtd'); bx(66.2, 73.8, -400.5, -393.4, 55.9, 57.6, white, P);
    bx(62, 71.4, -414, -404, 55.9, 61.3, white, P); bx(71.4, 74.4, -404.6, -400.4, 55.9, 61.2, plum, P);
  }

  // ================================================================ 停車裙樓。N0：北面臨路的牆，用「東」座標 x 指位置（S(x) 換成沿牆的距離）
  const N0 = edge([86.3, -380.25], [19.3, -377.2]), G = N0.G, S = (x) => (86.3 - x) * N0.w / 67, at = (x, z = 0) => N0.at(S(x), z);
  const w = (xa, xb, y0, y1, c, z = 0, k = 1) => plain(P, G, S(xa), S(xb), y0, y1, c, z, k); // xa 在東、xb 在西
  const open = (xa, xb, y0, y1, d, o = {}) => { // 凹進去的開口：四邊側壁、深色的裡面、橫條百葉
    const a = S(xa), b = S(xb); panel(Q, G, a, b, y0, y1, -d, null, dark); fin(P, G, a, y0, y1, -d, 0, 1, white, 0.75); fin(P, G, b, y0, y1, -d, 0, -1, white, 0.75); slab(P, G, a, b, y1, -d, 0, -1, white); slab(P, G, a, b, y0, -d, 0, 1, white, 0.9);
    if (o.bars) { for (let y = y0 + 0.25; y < y1 - 0.05; y += 0.3) G.box(n, a, b, y, y + 0.05, -0.12, -0.06, black, 'fd', 0); for (let x = a + 0.4; x < b; x += 0.8) G.box(n, x, x + 0.05, y0, y1, -0.12, -0.05, black, 'flr', 0); }
  };
  { // 東段：矮的白牆（鐵門、橫窗），上面玻璃欄杆
    const T0 = 4.4; w(86.3, 82.3, BASE, T0, white); w(82.3, 80.9, 3.1, T0, white); open(82.3, 80.9, 0.6, 3.1, 0.25); w(82.3, 80.9, BASE, 0.6, conc); w(80.9, 76.6, BASE, T0, white); w(76.6, 70.6, BASE, 1.3, white); w(76.6, 70.6, 2.95, T0, white); open(76.6, 70.6, 1.3, 2.95, 0.6, { bars: true }); w(70.6, 69.5, BASE, T0, white);
    G.box(P, 0, S(69.5), T0, T0 + 0.18, -0.35, 0.12, white, 'fltd'); panel(CN, G, 0, S(69.5), T0 + 0.18, T0 + 1.2, -0.1, null, rail, 0.9); G.box(n, 0, S(69.5), T0 + 1.2, T0 + 1.26, -0.13, -0.07, steel, 'fbtd', 0);
    for (let i = 0; i < 9; i++) G.box(n, S(86) + i * 2, S(86) + i * 2 + 0.05, T0 + 0.18, T0 + 1.2, -0.13, -0.07, steel, 'flrb', 0);
    for (const x of [85, 83.7, 79.6, 78.2]) plain(np, G, S(x), S(x) + 0.04, 0.4, T0 - 0.2, soff, 0.013, 0.7);
  }
  { // 中段：紫褐素牆，夾著一大片黑色直條格柵；上面是名字
    const g0 = 59.5, g1 = 49.3, y0 = 0.4, y1 = 5.4, a = S(g0), b = S(g1);
    w(69.5, g0, BASE, PT, plum); w(g1, 42.2, BASE, PT, plum); w(g0, g1, y1, PT, plum); panel(Q, G, a, b, y0, y1, -0.9, null, dark); fin(P, G, a, y0, y1, -0.9, 0, 1, white); fin(P, G, b, y0, y1, -0.9, 0, -1, white); slab(P, G, a, b, y1, -0.9, 0, -1, plum);
    G.box(P, a - 0.01, b - 0.3, BASE, y0, -0.9, 0.45, conc, 'flrt'); G.box(P, b - 0.16, b + 0.02, y0, y1 + 0.05, 0, 0.07, white, 'flr'); G.box(P, a - 0.02, b + 0.02, y1, y1 + 0.16, 0, 0.07, white, 'ftd');
    for (const y of [2.1, 3.8]) G.box(Q, a, b, y, y + 0.22, -0.85, -0.45, C('#8a9093'), 'fd', 0); // 後面的樓板和橫樑
    const m = 26, p = (b - a) / m; for (let i = 0; i < m; i++) G.box(Q, a + p * (i + 0.5) - 0.09, a + p * (i + 0.5) + 0.09, y0, y1, -0.3, -0.02, black, 'flr', 0, 1.2);
    word(GL, n, G, 'LAGENDA', S(54.4), 6.55, 1.45, 0, 0.1, C('#eef0ee'), 1.2);
    for (const [xa, xb, z] of [[69.5, 42.2, 0], [42.2, 35.6, -1.5]]) { panel(CN, G, S(xa), S(xb), PT, PT + 1.05, z - 0.12, null, rail, 0.9); G.box(P, S(xa), S(xb), PT - 0.35, PT + 0.02, z, z + 0.06, z ? white : plum, 'ftd'); panel(Q, G, S(xa), S(xb), PT + 1.03, PT + 1.1, z - 0.1, null, steel); }
  }
  { // 白牆：兩層橫開口（停車場），上半退後
    w(42.2, 35.6, BASE, 1.3, white); open(42.2, 36.4, 1.3, 3.05, 1.6, { bars: true }); w(36.4, 35.6, 1.3, 3.05, white); w(42.2, 35.6, 3.05, 4.2, white); open(42.2, 36.4, 4.2, 6.2, 1.6); w(36.4, 35.6, 4.2, 6.2, white); w(42.2, 35.6, 6.2, 7.1, white);
    for (const x of [40.4, 38.3]) G.box(P, S(x) - 0.3, S(x) + 0.3, 1.3, 6.2, -1.6, -1.0, white, 'flr', 3, 0.7); // 停車場裡的柱子
    { // 牆前面的消防水管：鏽色的彎管、藍色的閥
      const ru = C('#6b4a3a'), bl = C('#2467b0'), v = (x, y) => G.p(S(x), y, 0.3), gy = -1.05; rod(n, v(41.5, gy - 0.4), v(41.5, 0), 0.09, 0.09, ru, { seg: 6 }); rod(n, v(41.5, 0), v(39.4, 0), 0.09, 0.09, bl, { seg: 6 }); rod(n, v(39.4, 0), v(39.4, gy - 0.4), 0.09, 0.09, ru, { seg: 6 });
      for (const x of [41, 39.9]) { rod(n, v(x, 0), v(x, 0.3), 0.13, 0.07, bl, { seg: 6 }); rod(n, v(x, 0.3), v(x, 0.6), 0.035, 0.035, bl, { seg: 4 }); }
    }
    slab(P, G, S(42.2), S(35.6), 7.1, -1.5, 0, 1, white); w(42.2, 35.6, 7.1, PT, white, -1.5, 0.95); fin(P, G, S(42.2), 7.1, PT, -1.5, 0, 1, plum); G.box(P, S(36.5), S(35.5), BASE, 6.2, 0, 0.3, white, 'flr');
  }
  { // 西端：車道口、露台、棚架
    const T1 = 7.2, xE = 35.5, xM = 31.2, xW = 21.5, D = 11.5, a = S(xM), b = S(xW);
    w(xE, xM, BASE, 1.3, white); open(xE, xM, 1.3, 2.6, 0.5); for (let y = 1.45; y < 2.5; y += 0.2) G.box(n, S(xE), S(xM), y, y + 0.09, -0.3, -0.1, C('#3a3f45'), 'fd', 0); w(xE, xM, 2.6, 3.5, white); open(xE, xM, 3.5, 5.6, 2.5); // 停車場的百葉和開口
    G.box(P, 0 + S(xE), S(19.3), 5.6, 6.2, -0.5, 0.05, white, 'fd'); G.box(P, S(xE), S(19.3), 6.2, T1, -0.35, 0.14, plum, 'ftbd');
    w(xW, 19.3, BASE, 5.6, plum); G.box(P, S(31.7), a - 0.02, BASE, 5.6, 0, 0.12, white, 'fr');
    // 車道口裡面：兩邊的牆、頂、盡頭的暗牆
    fin(P, G, a, BASE, 5.6, -D, 0, 1, conc, 0.75); fin(P, G, b, BASE, 5.6, -D, 0, -1, conc, 0.75); slab(P, G, a, b, 5.6, -D, -0.5, -1, conc, 0.5); panel(Q, G, a, b, BASE, 5.6, -D, null, C('#2a2d30'));
    G.box(n, a + 0.3, b - 0.3, 4.55, 4.75, -1.2, -1.05, C('#d9b23a'), 'fbd', 0); // 限高桿
    // 露台：地板、玻璃欄杆、西側的牆
    const wq = edge([19.35, -377.25], [20.55, -392]); plain(P, wq.G, 0, wq.w, BASE, 6.2, white); plain(P, wq.G, 0, wq.w, 6.2, T1, plum); const sq = edge([20.55, -392], [35.5, -392]); plain(P, sq.G, 0, sq.w, BASE, T1, white);
    flat(A, [at(19.6, -0.35), [20.8, -391.8], [35.5, -391.8], at(35.5, -0.35)], T1 - 0.3, roofC);
    panel(CN, G, S(29.2), S(19.4), T1, T1 + 1.05, -0.1, null, rail, 0.9); panel(CN, wq.G, 0, wq.w, T1, T1 + 1.05, -0.1, null, rail, 0.9); for (let i = 0; i < 6; i++) G.box(n, S(29) + i * 1.9, S(29) + i * 1.9 + 0.05, T1, T1 + 1.1, -0.13, -0.07, steel, 'flrb', 0); G.box(n, S(29.2), S(19.4), T1 + 1.05, T1 + 1.11, -0.14, -0.06, steel, 'fbtd', 0);
    // 棚架：一圈紫褐色的厚框，中間一條一條的木格
    const p0 = S(37.2), p1 = S(28.6), y0 = 11.3, y1 = 12, zf = 0.25, zb = -8, fr = (u0q, u1, z0, z1) => G.box(P, u0q, u1, y0, y1, z0, z1, plum, 'fblrtd');
    fr(p0, p1, zf - 1.5, zf); fr(p0, p1, zb, zb + 0.6); fr(p0, p0 + 1.8, zb + 0.6, zf - 1.5); fr(p1 - 1.2, p1, zb + 0.6, zf - 1.5);
    for (let i = 0; i < 11; i++) { const x = p0 + 2.05 + i * 0.5; G.box(Q, x, x + 0.2, y0 + 0.1, y0 + 0.5, zb + 0.6, zf - 1.5, C('#6a4a52'), 'dlr', 0); }
    for (const [x, z] of [[p1 - 0.7, -0.75], [p1 - 0.7, zb + 0.5], [p0 + 5, zb + 0.5]]) G.box(P, x - 0.2, x + 0.2, T1 - 0.3, y0, z - 0.2, z + 0.2, white, 'fblr'); G.box(P, p0 + 0.2, p0 + 1.4, T1 - 0.4, y0, -2.6, -0.6, plum, 'fblr');
  }
  { // 裙樓的東、南、西側和屋頂（只有遠遠看得到）
    const eh = edge([69.5, -434], [69.5, -379.45]), es = edge([83.4, -433.4], [86.3, -380.25]), sw = edge([35.5, -434], [69.5, -434]), ss = edge([69.5, -433.4], [83.4, -433.4]), wh = edge([35.5, -379.4], [35.5, -434]);
    plain(P, eh.G, 0, eh.w - 6, 4.2, PT, white); plain(P, es.G, 0, es.w, BASE, 4.58, white); plain(P, sw.G, 0, sw.w, -4, PT, white); plain(P, ss.G, 0, ss.w, BASE, 4.58, white); plain(P, wh.G, 0, wh.w, BASE, PT, white); plain(P, eh.G, eh.w - 6, eh.w, 4.2, PT, plum);
    for (let i = 0; i < 6; i++) { panel(Q, es.G, 4 + 8 * i, 9.5 + 8 * i, 2.2, 3.5, 0.06, null, black); panel(Q, wh.G, 16 + 6 * i, 20 + 6 * i, 4.2, 6.2, 0.06, null, black); }
    panel(CN, es.G, 0, es.w, 4.58, 5.6, -0.1, null, rail, 0.9);
    flat(A, [[35.6, -433.9], [69.4, -433.9], at(69.6, -0.2), at(42.2, -0.2), at(42.2, -1.6), at(35.6, -1.6)], DECK, roofC); flat(A, inset([[69.5, -433.4], [83.4, -433.4], [86.3, -380.25], at(69.5)], 0.15), 4.3, roofC);
    // 屋頂花園的矮樹籬
    for (const [xa, xb] of [[68.5, 61], [58.5, 50.5], [48.5, 43.2]]) G.box(Q, S(xa), S(xb), DECK, PT + 0.75, -1.7, -0.7, C('#4a6f38'), 'ftlr', 0);
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });

  // ================================================================ 碰撞（世界座標）：裙樓一圈；車道口走得進去
  const sg = (p, q) => site.seg(p[0], -p[1], q[0], -q[1], undefined, undefined, F);
  const loop = [at(86.3), at(31.2), at(31.2, -11.5), at(21.5, -11.5), at(21.5), at(19.3), [20.55, -392], [35.5, -392], [35.5, -434], [69.5, -434], [83.4, -433.4]];
  loop.forEach((p, i) => sg(p, loop[(i + 1) % loop.length]));
}
