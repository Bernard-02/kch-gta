// Jalan Padungan 的 Meritin Hotel 和它東邊那一排三層店屋（地圖上沒有名字，#42039）：
//   西邊 13.7 公尺是七層的旅館：深灰的底、白色的直鰭片一條一條從二樓到頂，鰭片中間是落地窗，正面中間一道淺灰實牆掛著字牌，一樓退在柱子後面；
//   東邊是米黃色的三層老店屋：磚紅的框和柱子、兩排深綠的百葉玻璃窗、出挑的薄屋簷，最西邊一座高一點的樓梯間；再過去兩間淺色的。
// 參考（只當參考）：/home/claude/refs/abell/ab_42039_sw_2024.jpg（驗收）、ab_road_padungan_e.jpg 左邊、ab_road_padungan_n_e.jpg（西面）、衛星圖（寬度、屋頂）。
// 推測的：旅館的東面和北面、店屋的背面、最東邊兩間。樓梯間頂上的字已經褪色看不清楚，留空。旅館的標誌圖形不畫。
import { C, paint, shade, wall, panel, cyl, disc, fan, rod, inside, Frame } from '../lmkit.js';
import { tools } from './atmosferah.js';

export default function build(site, kit) {
  const t = tools(site, 31), { W, O, Q, GL, L, S, A, FT, nq, nw, rnd, ed, cross, flat, drips, win, acu, shutter, gate, awning, board, bush, table } = t;
  const V = [[611.9, -342.4], [607.7, -370.3], [652.7, -376.4], [656, -348.3]], s0 = ed(V[1], V[2]), e0 = ed(V[2], V[3]), n0 = ed(V[3], V[0]), w0 = ed(V[0], V[1]);
  const TW = 13.7, ZT = -0.4, FL = 0.14, HC = 4.1, CP = 4.45, FH = 3.35, Y0 = 4.7, WH = 2.35, RF = 25, TOP = 25.6;        // 旅館：寬、牆往內退、樓高、第一排窗底、窗高、屋頂
  const white = paint('#eef0f5', 1.55), grey = paint('#a9abad', 1.4), char = paint('#55585d', 1.15), slab = paint('#96979a', 1.25), post = paint('#a59f96', 1.25), side = paint('#dcdde0', 1.45);
  const cream = paint('#ebdcb4', 1.45), rust = paint('#a9665b', 1.2), pale = paint('#e6e0d2', 1.42), rear = paint('#d6d0c4', 1.3), ledge = paint('#c9c6be', 1.3);
  const frame = C('#30363a'), dark = C('#1c1f22'), zinc = C('#9aa3a6'), glass = ['#a8b4b6', '#93a1a4', '#5b686d', '#b4bdbd', '#47535a'].map(C), leaf = C('#2c4a3c');

  // ================================================================ 旅館
  const T1 = cross(w0, ZT, s0, ZT), S1 = ed(T1, s0.at(TW, ZT)), T2 = S1.b, up = [T2[0] - w0.t[0], T2[1] - w0.t[1]], T3 = cross(ed(T2, up), 0, n0, ZT), T4 = cross(n0, ZT, w0, ZT), E1 = ed(T2, T3), N1 = ed(T3, T4), W1 = ed(T4, T1);
  const row = (k) => [Y0 + FH * k, Y0 + FH * k + WH];
  // 一面牆：wins 是一欄一欄的窗 [左, 右, 幾片]；其餘的地方是直鰭片（白），special：[左, 右, 顏色, 凸出多少]
  const tower = (e, wins, special = [], from = 0) => {
    const w = e.w, G = e.G, ys = from ? RF - FH * (6 - from) - 0.6 : CP;
    for (let k = from; k <= 6; k++) { const a = k === from ? ys : row(k - 1)[1], b = k === 6 ? TOP - 0.1 : row(k)[0]; if (b > a) G.box(W, 0, w, a, b, -0.16, 0, char, 'ftd', 300); }                       // 窗間牆
    for (let k = from; k < 6; k++) for (const [a, b, n] of wins) win(G, a, b, ...row(k), -0.14, glass[Math.floor(rnd() * 5)], n, 0.34, frame, 0.07);
    let x = 0; for (const [a, b] of [...wins, [w, w]]) { const sp = special.find((q) => q[0] >= x - 0.01 && q[1] <= a + 0.01); if (a - x > 0.02) G.box(W, x, a, ys, TOP - 0.1, -0.16, sp ? sp[2] : 0.26, sp ? sp[3] : white, 'flr', 300); x = b; }
  };
  tower(S1, [[1.55, 2.5, 2], [6.45, 7.55, 2], [8.95, 10.05, 2], [11.35, 12.45, 2]], [[2.5, 6.45, 0.1, grey]]);
  { const n = 8, g = (W1.w - 1.0) / n; tower(W1, Array.from({ length: n }, (_, i) => [0.75 + g * i, 0.75 + g * i + g - 1.15, 3])); }
  // 東面、北面（推測）：淺灰實牆、兩欄小窗；北面同樣的鰭片
  const back = (e, xs, y0, col) => { for (let k = 0; k < 6; k++) { const [a, b] = row(k); if (b < y0) continue; const hs = xs.map((x) => ({ x0: x - 0.6, x1: x + 0.6, y0: a + 0.7, y1: b - 0.1 })), lo = Math.max(y0, a - 0.5), hi = k === 5 ? TOP - 0.1 : a - 0.5 + FH; wall(W, e.G, 0, e.w, lo, hi, hs, col, { depth: 0.16, m: 60 }); for (const h of hs) win(e.G, h.x0, h.x1, h.y0, h.y1, -0.15, glass[(k * 3 + Math.round(h.x0)) % 5], 2, 0, frame); } };
  wall(W, E1.G, 0, E1.w, 8, 11.9, [], side, { m: 60 }); back(E1, [5, 11.5, 18, 24], 11.9, side); tower(N1, [[1.4, 3.6, 3], [5.1, 7.3, 3], [8.8, 11, 3]]); wall(W, N1.G, 0, N1.w, -1, CP, [{ x0: 1.2, x1: 3.4, y0: 0, y1: 2.6 }, { x0: 6, x1: 7.2, y0: 0, y1: 2.4 }], post, { depth: 0.2 }); shutter(N1.G, 1.2, 3.4, 0, 2.6, -0.19, C('#8d9294')); panel(Q, N1.G, 6, 7.2, 0, 2.4, -0.19, null, C('#4a4f52'));
  // 頂上一圈薄薄的壓頂
  const ring = [T1, T2, T3, T4], EE = [S1, E1, N1, W1]; ring.forEach((p, i) => { const e = EE[i]; e.G.box(Q, -0.36, e.w + 0.36, TOP - 0.1, TOP + 0.1, -0.3, 0.36, C('#8a8f92'), 'fbtd', 0); e.G.box(W, 0, e.w, RF - 0.6, TOP - 0.1, -0.4, -0.38, grey, 'b'); }); flat(Q, ring, RF - 0.5, C('#a09c90'));
  for (const [x, z, h, c] of [[3, -7, 1.1, '#a5664f'], [2.4, -20, 1.1, '#a5664f']]) S1.G.box(Q, x, x + 2.6, RF - 0.5, RF - 0.5 + h, z - 2, z, C(c), 'fblrt', 0); for (const z of [-15, -23]) { cyl(Q, S1.G, 11, z, 0.95, 0.95, RF - 0.5, RF + 0.45, C('#cfd3d2'), { seg: 10, m: 0, top: true }); }
  S1.G.box(W, 8.2, 12.6, RF - 0.5, RF + 0.9, -10.5, -4, side, 'fblrt', 60);
  // 字牌（不畫標誌，只有字）
  board(S1.G, 3.35, 5.7, 21.9, 24.4, 0.1, 0.24, null, '#3b4044'); panel(S, S1.G, 3.4, 5.65, 22.35, 23.3, 0.25, t.art(kit, 160, 66, '#3b4044', [['MERITIN', 0.5, 0.36, 0.58, '#eef0f0', 0.86], ['HOTEL', 0.5, 0.8, 0.32, '#cfd3d4', 0.5]]));
  // ---- 一樓：薄薄的水泥板、柱子、退在後面的深色玻璃
  { const o = [cross(w0, -0.05, s0, -0.05), s0.at(TW + 0.05, -0.05), s0.at(TW + 0.05, -1.5), T1], G = S1.G, zi = -3.3, xi = 0.35, w = S1.w; ed(o[0], o[1]).G.box(W, 0, ed(o[0], o[1]).w, HC, CP, -0.4, 0, slab, 'ftd', 300); const ow = ed(cross(n0, -0.05, w0, -0.05), o[0]); ow.G.box(W, 0, ow.w, HC, CP, -0.4, 0, slab, 'ftd', 300);
    flat(W, [W1.at(W1.w + zi, 0), T1, T2, S1.at(w, zi), S1.at(0, zi)].filter((_, i) => i !== 4), HC, slab, 0.7, false);
    for (const x of [0.3, 4.55, 8.95, w - 0.3]) { G.box(W, x - 0.3, x + 0.3, 0, HC, -0.6, 0.0, post, 'fblr', 300); site.solid(x - 0.3, x + 0.3, -0.6, 0, undefined, undefined, G); }
    wall(W, G, xi, w, 0, HC, [{ x0: xi + 0.3, x1: 5.0, y0: 0.4, y1: 3.4 }, { x0: 5.4, x1: 9.2, y0: FL, y1: 3.4 }, { x0: 9.6, x1: w - 0.4, y0: 0.4, y1: 3.4 }], post, { z: zi, depth: 0.2, m: 300 });
    win(G, xi + 0.3, 5.0, 0.4, 3.4, zi - 0.19, C('#4a4148'), 4, 0, frame); win(G, 5.4, 9.2, FL, 3.4, zi - 0.19, C('#5d6e72'), 4, 0.76, frame); win(G, 9.6, w - 0.4, 0.4, 3.4, zi - 0.19, C('#4a4148'), 3, 0, frame);
    G.box(nq, 7.2, 7.26, 0.9, 1.7, zi - 0.1, zi - 0.04, zinc, 'flr', 0); G.box(nq, 7.36, 7.42, 0.9, 1.7, zi - 0.1, zi - 0.04, zinc, 'flr', 0);
    const fl = [S1.at(0.0, zi), S1.at(0.0, 0.25), S1.at(w, 0.25), S1.at(w, zi)]; flat(W, fl, FL, paint('#8f9194', 1.2)); for (const [p, q] of [[fl[0], fl[1]], [fl[1], fl[2]]]) { const e = ed(p, q); e.G.box(W, 0, e.w, -1, FL, -0.1, 0, slab, 'f'); } site.floor(0, w, zi, 0.25, G);
    // 門口的玻璃雨庇、旗子
    G.box(Q, 5.0, 9.0, 3.55, 3.68, -0.4, 0.38, dark, 'flrtd', 0); board(G, 0.75, 3.1, 3.3, 3.95, -0.1, 0.05, t.art(kit, 180, 50, '#ecebe6', [['THE MERCHANT', 0.5, 0.54, 0.62, '#2b2b2b', 0.86]]), '#8a8a86');
    for (const [x, cs] of [[5.9, ['#e8c62e']], [7.4, ['#c8322a', '#f2efe8', '#c8322a', '#f2efe8', '#c8322a']]]) { rod(nq, G.p(x, CP, 0.1), G.p(x + 0.5, CP + 1.9, 0.36), 0.02, 0.015, zinc, { seg: 3 }); cs.forEach((c, i) => { const h = 0.75 / cs.length, y = CP + 1.75 - h * i; fan(site.N('awn'), [G.p(x + 0.42 - 0.02 * i, y - h, 0.34), G.p(x + 0.95, y - h - 0.35, 0.36), G.p(x + 1.0, y - 0.32, 0.36), G.p(x + 0.44 - 0.02 * i, y, 0.34)], C(c)); }); if (cs.length > 1) fan(site.N('awn'), [G.p(x + 0.4, CP + 1.38, 0.352), G.p(x + 0.64, CP + 1.22, 0.362), G.p(x + 0.66, CP + 1.63, 0.362), G.p(x + 0.43, CP + 1.76, 0.352)], C('#2b3f8c')); }
    for (const x of [3.9, 9.9]) { bush(G, x, 0, 1.75); site.post(x, 0, 0.32, G); }
    // 西面一樓：柱子中間深色玻璃，南端 3 公尺是騎樓的開口
    const xe = W1.w + zi; wall(W, W1.G, 0, xe, 0.7, HC, Array.from({ length: 5 }, (_, i) => ({ x0: 0.8 + i * 4.75, x1: 0.8 + i * 4.75 + 4.1, y0: 0.7, y1: 3.45 })), post, { depth: 0.2, m: 300 }); for (let i = 0; i < 5; i++) win(W1.G, 0.8 + i * 4.75, 4.9 + i * 4.75, 0.7, 3.45, -0.19, i < 3 ? C('#4a4148') : C('#5b686d'), 3, 0, frame); wall(W, W1.G, 0, xe, -1, 0.7, [], shade(post, 0.85)); { const e = ed(W1.at(xe, 0), S1.at(xi + 0.02, zi)); wall(W, e.G, 0, e.w, 0, HC, [], post, { m: 300 }); const f = ed(S1.at(w, zi), S1.at(w + 0.4, zi)); wall(W, f.G, 0, f.w, 0, HC, [], post, { m: 300 }); } }

  // ================================================================ 店屋
  const ZS = -1.1, F = ed(s0.at(0, ZS), s0.at(1, ZS)), G = F.G, XB = 17, XC = 33.4, XD = s0.w - 0.1, SB = 4.1, zi = -3.4, EV = 10.7, H2 = [5.1, 6.75], H3 = [8.15, 9.85];
  const bay = (a, b, c, fr, n) => { // 一間：兩排深綠的百葉玻璃窗
    for (const [q, y0, y1] of [[H2, HC, 7.3], [H3, 7.3, EV]]) { const h = { x0: a + 0.22, x1: b - 0.22, y0: q[0], y1: q[1] }; wall(W, G, a, b, y0, y1, [h], c, { depth: 0.2 }); win(G, h.x0, h.x1, ...q, -0.19, rnd() < 0.3 ? C('#3f6a58') : leaf, n, 0.5, C('#6a6f68'), 0.05); G.box(nw, a, b, q[1] + 0.02, q[1] + 0.16, 0, 0.22, c, 'ftd', 3, 0.92); drips(G, a, b, q[0] - 0.9, q[0] - 0.02, 0.013, c, 0.55, 0.9); }
    G.box(W, a - 0.14, a + 0.14, 0, EV, -0.3, 0.16, fr, 'flr', 3); G.box(W, a - 0.14, a + 0.14, 0, HC, -0.3, 0.16, fr, 'b', 3, 1.2); };   // 柱子朝騎樓裡的那一面
  for (let i = 0; i < 4; i++) bay(XB + SB * i, XB + SB * (i + 1), cream, rust, 6); for (let i = 0; i < 2; i++) bay(XC + 6 * i, i ? XD : XC + 6, i ? paint('#e3e5e4', 1.45) : pale, i ? pale : rust, 7); G.box(W, XD - 0.28, XD, 0, EV, -0.3, 0.16, pale, 'flr'); G.box(W, XD - 0.28, XD, 0, HC, -0.3, 0.16, pale, 'b', 3, 1.2);
  { // 薄屋簷、燈、樓梯間
    G.box(W, XB, XC, EV, EV + 0.18, -0.4, 1.0, cream, 'flrtd', 3, 0.95); G.box(W, XC, XD, EV, EV + 0.7, -0.3, 0.12, pale, 'fblrt'); drips(G, XC, XD, EV, EV + 0.7, 0.133, pale, 0.3, 0.8); drips(G, XB, XC, EV, EV + 0.18, 1.012, cream, 0.4, 1.2);
    const a = TW + 0.05, b = XB, yt = 13, z = 0.3, c = (a + b) / 2; wall(W, G, a, b, 0, yt, [{ x0: c - 0.35, x1: c + 0.35, y0: 7.8, y1: 11 }, { x0: c - 0.35, x1: c + 0.35, y0: 4.6, y1: 6.2 }], cream, { z, depth: 0.2 }); win(G, c - 0.35, c + 0.35, 7.8, 11, z - 0.19, leaf, 2, 0.5, C('#6a6f68'), 0.05); win(G, c - 0.35, c + 0.35, 4.6, 6.2, z - 0.19, leaf, 2, 0.5, C('#6a6f68'), 0.05);
    for (const [p, q] of [[a, a + 0.24], [b - 0.24, b]]) G.box(W, p, q, 0, yt + 0.15, -0.2, z + 0.12, rust, 'flr'); G.box(W, a, b, yt, yt + 0.22, -4, z + 0.12, rust, 'fblrt'); G.box(W, a + 0.015, b - 0.015, 0, yt, -4, z, cream, 'lr', 3, 0.92); G.box(W, a, b, EV - 0.5, yt, -4, -3.8, cream, 'b', 3, 0.92); G.box(W, a + 0.24, b - 0.24, 11.35, 11.5, z, z + 0.08, rust, 'ftd'); drips(G, a + 0.24, b - 0.24, 11.9, yt, z + 0.013, cream, 0.5, 0.7);
    acu(G, b - 1.15, 3.35, z, Q); acu(G, a + 0.35, 3.3, z, Q); G.box(Q, c - 0.55, c + 0.55, FL, 2.6, z, z + 0.02, C('#6a3a30'), 'f', 0); site.solid(a, b, zi, z, undefined, undefined, G); }
  // 招牌
  { const x = XB + SB * 2 - 0.6; board(G, x, x + 4.6, 3.95, 5.0, 0.16, 0.42, t.art(kit, 330, 76, '#e9bf3c', [['香港麵粥家', 0.5, 0.36, 0.56, '#b3302a', 0.7, 'cjk', 1], ['HONG KONG NOODLE HOUSE', 0.5, 0.83, 0.26, '#8f2a24', 0.8]]), '#c99a2a'); G.box(W, XB, XC, 3.75, HC + 0.15, -0.1, 0.1, cream, 'fbtd');
    board(G, XC + 0.5, XC + 5.5, 3.85, 4.85, 0.1, 0.36, t.art(kit, 260, 56, '#4a2a20', [['台湾小粥', 0.5, 0.53, 0.72, '#e8c880', 0.8, 'cjk', 1]]), '#4a2a20'); board(G, XC + 6.4, XD - 0.4, 3.85, 4.75, 0.1, 0.3, null, '#8f9a98'); }
  // 騎樓
  FT.quad(G.p(XB, FL, 0.9), G.p(XD, FL, 0.9), G.p(XD, FL, zi), G.p(XB, FL, zi), [XB / 2.4, 0, XD / 2.4, 1.8], C('#b98a74')); G.box(W, XB, XD, -1, FL, zi, 0.9, ledge, 'flr'); site.floor(XB, XD, zi, 0.9, G); fan(W, [G.p(XB, HC, zi), G.p(XD, HC, zi), G.p(XD, HC, 0), G.p(XB, HC, 0)], pale, 0.68);
  [...[0, 1, 2, 3].map((i) => [XB + SB * i, XB + SB * (i + 1), i]), [XC, XC + 6, 4], [XC + 6, XD, 5]].forEach(([a, b, i]) => {
    const h = { x0: a + 0.3, x1: b - 0.3, y0: FL, y1: 3.2 }, zz = zi - 0.19; wall(W, G, a, b, 0, HC, [h], i < 4 ? cream : pale, { z: zi, depth: 0.2, k: 0.88 });
    if (i === 1 || i === 2 || i === 4) { panel(Q, G, h.x0, h.x1, FL, 3.2, zz, null, C('#3a302a')); G.box(Q, h.x0 + 0.3, h.x0 + 1.9, FL, 1.15, zz, zi + 0.2, C('#8a4a34'), 'flrt', 0); G.box(nq, h.x0 + 0.2, h.x1 - 0.2, 2.4, 2.95, zz, zz + 0.05, C(i === 4 ? '#c99a4a' : '#d8b04a'), 'f', 0); table(G, b - 1.3, zi + 1.3, C('#b0382c')); site.post(b - 1.3, zi + 1.3, 0.7, G); }
    else if (i === 0) win(G, h.x0, h.x1, FL, 3.2, zz, C('#5d6a6a'), 3, 0.75, C('#7a3a30')); else { gate(G, h.x0, h.x0 + 1.4, FL, 3.2, zz); shutter(G, h.x0 + 1.4, h.x1, FL, 3.2, zz, C('#a3a7a5')); }
    if (i < 4) for (const x of [a + 1.3, a + 2.7]) cyl(nq, G, x, -0.4, 0.2, 0.2, 3.1, 3.42, C('#c8281f'), { seg: 6, m: 0, bottom: true, top: true });
    site.solid(a - 0.14, a + 0.14, -0.3, 0.16, undefined, undefined, G); });
  // 屋頂：灰鐵皮雙坡，屋脊跟馬路平行（衛星圖）；東面、背面
  { const nb = ed(V[3], cross(n0, 0, ed(s0.at(TW, 0), [s0.at(TW, 0)[0] - w0.t[0], s0.at(TW, 0)[1] - w0.t[1]]), 0)), NG = ed(nb.at(0, -0.4), nb.at(nb.w, -0.4)), yr = EV + 0.2, col = C('#8f9796');
    const p = [s0.at(TW + 0.2, ZS - 0.2), s0.at(XD, ZS - 0.2), e0.at(e0.w - 0.4, -0.1), NG.at(NG.w - 0.2, 0)], mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], m0 = mid(p[0], p[3]), m1 = mid(p[1], p[2]), lp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], v = (q, y) => [q[0], y, -q[1]];
    for (let i = 0; i < 10; i++) { const a = i / 10, b = a + 0.1, k = 0.92 + 0.14 * rnd(); fan(A, [v(lp(p[0], p[1], a), yr), v(lp(p[0], p[1], b), yr), v(lp(m0, m1, b), yr + 1.7), v(lp(m0, m1, a), yr + 1.7)], col, k); fan(A, [v(lp(p[3], p[2], b), yr), v(lp(p[3], p[2], a), yr), v(lp(m0, m1, a), yr + 1.7), v(lp(m0, m1, b), yr + 1.7)], col, k * 0.9); }
    const EG = ed(s0.at(XD, ZS), e0.at(e0.w, -0.1)); { const hs = [6, 14, 21].map((x) => ({ x0: x, x1: x + 1.5 })); for (const [y0, y1, a, b] of [[-1, HC, 1.6, 2.7], [HC, 7.3, 5.2, 6.5], [7.3, yr, 8.3, 9.5]]) { const q = hs.map((h) => ({ ...h, y0: a, y1: b })); wall(W, EG.G, 0, EG.w, y0, y1, q, pale, { k: 0.93, depth: 0.16 }); for (const h of q) win(EG.G, h.x0, h.x1, a, b, -0.15, glass[4], 2, 0); } fan(W, [v(EG.a, yr), v(EG.b, yr), v(m1, yr + 1.7)], pale, 0.92); drips(EG.G, 0.1, EG.w - 0.1, 9.7, yr, 0.013, pale, 0.4, 1.3); inside(W, EG.G, 0, ZS - zi, FL, HC, 0.16, pale, 0.72); }
    const nn = 6, bw = NG.w / nn; for (let i = 0; i < nn; i++) { const a = bw * i, b = a + bw, c = i < 2 ? pale : i < 5 ? rear : cream, lo = [{ x0: a + 0.6, x1: a + 1.6, y0: 0, y1: 2.3 }, { x0: a + 2.4, x1: a + 4, y0: 1.5, y1: 2.6 }]; wall(W, NG.G, a, b, -1, HC, lo, c, { depth: 0.16, k: 0.92 }); gate(NG.G, lo[0].x0, lo[0].x1, 0, 2.3, -0.14); win(NG.G, lo[1].x0, lo[1].x1, 1.5, 2.6, -0.15, glass[4], 2);
      for (const [y0, y1, p0, p1] of [[HC, 7.3, 5.2, 6.4], [7.3, yr, 8.3, 9.5]]) { const q = [0.28, 0.72].map((f) => ({ x0: a + bw * f - 0.7, x1: a + bw * f + 0.7, y0: p0, y1: p1 })); wall(W, NG.G, a, b, y0, y1, q, c, { depth: 0.16, k: 0.94 }); for (const h of q) win(NG.G, h.x0, h.x1, p0, p1, -0.15, i % 2 ? leaf : glass[4], 2); }
      drips(NG.G, a + 0.05, b - 0.05, 9.75, yr, 0.013, c, 0.4, 1.2); acu(NG.G, a + 1.9, i % 2 ? 4.3 : 7.4, 0); rod(nq, NG.G.p(b - 0.12, 0, 0.09), NG.G.p(b - 0.12, yr, 0.09), 0.055, 0.055, C('#a7a59d'), { seg: 4 }); }
  }

  // ================================================================ 碰撞：一圈牆
  { const I = new Frame(0, 0, 1, 0, 0, 1), xe = W1.w - 3.3, c = [W1.at(xe, 0), S1.at(0.35, -3.3), S1.at(S1.w, -3.3), F.at(XB, zi), F.at(XD, zi), e0.at(e0.w, -0.1), T4]; c.forEach((p, i) => { const q = c[(i + 1) % c.length]; site.seg(p[0], -p[1], q[0], -q[1], undefined, undefined, I); }); }
}
