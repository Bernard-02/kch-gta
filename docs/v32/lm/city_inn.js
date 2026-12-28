// City Inn 古城大酒店（Jalan Abell／Jalan Chan Chin Ann）：亮紫色的四層小旅館，單純的長方盒，正面（南）窄、側面長。
// 側面一層紫、一層白輪流，中間夾深紫的樓板線腳；正面三層各有一塊凸出來的橫條板——四樓藍玻璃、三樓暗紅、二樓木色；
// 女兒牆前整條白底招牌（綠字＋紅字），西南角一塊直掛的綠底黃字招牌，一樓暗紅遮陽棚；屋頂後半加蓋一間小屋。
// 參考：/home/claude/refs/landmarks/city_inn_sv1.jpg（驗收角度）、sv2、sv3。尺寸是用 sv1、sv2 的相機位置反算的。
//
// 平面直接用資料座標 [東, 北]（不吃場地的方向）；y 從場地地面算起。牆面座標：西牆從北端往南量、南牆從西端往東量、東牆從南端往北量（都是從外面看由左到右）。
import { C, paint, shade, wall, panel, fan, rod, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), GL = site.K('glass'), A = site.K('awn'), S = site.K('lsign'), np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完再把灰泥貼圖放大（素面的油漆牆才不會像大理石）
  const vio = paint('#9670a9', 1.2), vioS = paint('#a07ab3', 1.62), deep = paint('#7f589a', 1.12), white = paint('#efeaf4', 1.5), side = paint('#ebe6f0', 1.5); // vioS：南面、東面整天在陰影裡，調亮一點
  const glass = C('#39434d'), frame = C('#d9d9dc'), dark = C('#1f2023'), ac = C('#dcdad4'), acD = C('#55585b'), roofC = C('#8d8a8c'), zinc = C('#6d6a70');
  const blue = C('#3f86c4'), red = C('#a8606f'), wood = C('#e0b47c'), awnC = C('#d15a6c'), hoodW = C('#cfcbd6');

  // ---- 平面、高度
  const LO = -1.2, G1 = 3.1, G2 = 6.05, G3 = 8.95, G4 = 11.6, TP = 13.35, TB = 14.7, DK = 12.2;  // 牆腳、三道樓板線、女兒牆底、前段女兒牆頂、後段牆頂、屋頂平台
  const poly = [[644.4, -253.1], [642.6, -275.4], [653.7, -276.7], [656, -254]];                 // 遊戲外框：西北、西南、東南、東北
  const inset = (p, d) => p.map((q, i) => { // 每一邊往裡縮 d[i]
    const m = p.length, a = p[(i + m - 1) % m], b = p[(i + 1) % m], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; };
    const n0 = nr(a, q), n1 = nr(q, b), d0 = d[(i + m - 1) % m], d1 = d[i], k = n0[0] * n1[1] - n0[1] * n1[0];
    return [q[0] + (d0 * n1[1] - d1 * n0[1]) / k, q[1] + (d1 * n0[0] - d0 * n1[0]) / k];
  });
  const B = inset(poly, [0.3, 1.1, 0.3, 0.3]); // 南面多縮一點：遮陽棚、直招牌要留在外框裡面

  // ---- 小工具
  const F = new Frame(0, 0, 1, 0, 0, 1);
  const E = (a, b) => { const dx = b[0] - a[0], dz = a[1] - b[1], w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w; return { w, G: new Frame(a[0], -a[1], tx, tz, -tz, tx), at: (x) => [a[0] + dx * x / w, a[1] - dz * x / w] }; };
  const face = (Bf, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(Bf, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (Bf, pts, y, col, k = 1) => fan(Bf, pts.map((p) => F.p(p[0], y, -p[1])), col, k, pts.map((p) => [p[0] / 3, p[1] / 3]));
  const [W, SO, EA, NO] = B.map((p, i) => E(p, B[(i + 1) % 4]));

  // 窗：牆上開洞、洞裡玻璃；中間的窗框只在近處畫
  const pane = (G, h, z, i = 0) => {
    panel(GL, G, h.x0, h.x1, h.y0, h.y1, z, null, glass, [0.75, 0.75, 1.15, 1.15].map((v) => v * (0.9 + 0.12 * (i % 3))));
    const m = Math.max(2, Math.round((h.x1 - h.x0) / 0.62)); for (let q = 1; q < m; q++) { const x = h.x0 + (h.x1 - h.x0) * q / m; panel(n, G, x - 0.03, x + 0.03, h.y0, h.y1, z + 0.03, null, frame); }
    if (h.y1 - h.y0 > 1.3) panel(n, G, h.x0, h.x1, h.y1 - 0.4, h.y1 - 0.34, z + 0.035, null, frame);
  };
  const story = (e, y0, y1, col, wins, y, h) => { // 一層側牆
    const hs = wh(wins, y, h); wall(P, e.G, 0, e.w, y0, y1, hs, col, { depth: 0.14, kr: 0.75 }); hs.forEach((q, i) => pane(e.G, q, -0.12, i));
    for (const q of hs) if (q.x1 - q.x0 > 0.8) e.G.box(np, q.x0 - 0.08, q.x1 + 0.08, y - 0.1, y, 0, 0.08, col, 'ft');
  };
  const wh = (wins, y, h) => wins.map(([a, b, s]) => ({ x0: a, x1: b, y0: s ? y + h * 0.4 : y, y1: y + h }));
  const unit = (e, x, y, hood) => { // 冷氣室外機（有的上面一片小遮棚）
    e.G.box(n, x - 0.4, x + 0.4, y, y + 0.55, 0.02, 0.27, ac, 'flrtd', 0); panel(n, e.G, x - 0.32, x + 0.12, y + 0.06, y + 0.49, 0.284, null, acD);
    if (hood) fan(A, [e.G.p(x - 0.6, y + 0.8, 0.29), e.G.p(x + 0.6, y + 0.8, 0.29), e.G.p(x + 0.6, y + 1.05, 0.02), e.G.p(x - 0.6, y + 1.05, 0.02)], hood);
  };
  const ledge = (e, y, a = 0, b = e.w) => e.G.box(P, a, b, y - 0.1, y + 0.08, 0, 0.16, deep, 'ftdlr');

  // ================================================================ 西側（停車場那一面）
  const LG = 9.1; // 後段加蓋多長
  story(W, G3, G4, side, [[0.8, 2.7], [6.0, 8.2], [10.95, 11.35, 1], [12.9, 13.25, 1], [15.6, 16.9], [19.05, 20.25]], 9.7, 1.6);
  story(W, G2, G3, vio, [[1.4, 2.6], [5.7, 6.9], [7.9, 8.25, 1], [12.7, 13.9], [15, 16.1], [17.8, 18.15, 1], [19.3, 20.3]], 6.95, 1.12);
  story(W, G1, G2, side, [[1.4, 2.6], [5.6, 6.8], [7.9, 8.25, 1], [12.7, 13.9], [15, 16.1], [18, 18.35, 1], [19.3, 20.3]], 4.0, 1.12);
  story(W, LO, G1, vio, [[1.0, 1.35], [4.4, 4.75], [7.2, 8.2], [10.6, 10.95], [14.4, 15.6]], 1.3, 0.95);
  for (const [x, y, h] of [[3.5, 9.75, 0], [4.6, 9.8, 0], [14.2, 10.1, hoodW], [17.9, 9.8, 0], [3.1, 6.9, deep], [9.7, 6.9, deep], [17.0, 7.0, hoodW], [18.9, 7.1, deep], [3.1, 4.0, hoodW], [9.6, 4.1, hoodW], [17.0, 4.2, hoodW], [18.9, 4.2, hoodW], [6.2, 1.5, 0], [12.9, 1.5, deep], [16.6, 1.5, 0]]) unit(W, x, y, h);
  for (const x of [4.35, 9.1, 18.45]) W.G.box(n, x - 0.05, x + 0.05, LO, G3, 0, 0.1, deep, 'flr', 0); // 落水管

  // ================================================================ 東側：一樓是開放的騎樓（深色退進去），紫色柱子
  story(EA, G3, G4, side, [[0.8, 1.9], [4.4, 5.4], [9.4, 9.75, 1], [12.9, 14.6], [17.8, 19.6]], 9.7, 1.5);
  story(EA, G2, G3, vioS, [[0.35, 0.95], [6, 7.2], [9.4, 9.75, 1], [13, 14.1], [17.6, 18.8]], 6.95, 1.12);
  story(EA, G1, G2, side, [[0.35, 0.95], [4.3, 5.5], [7.5, 8.4], [11.2, 12.3], [14, 14.7], [17.4, 18.6]], 4.0, 1.12);
  for (const [x, y, h] of [[6.6, 9.9, hoodW], [15.6, 9.9, 0], [3.3, 7.1, deep], [8.3, 6.8, 0], [11.8, 7, hoodW], [16, 6.9, deep], [2.6, 4.1, hoodW], [10.1, 4.1, hoodW], [15.8, 4.1, 0], [19.8, 4.1, hoodW]]) unit(EA, x, y, h);
  {
    const ps = [0, 3.1, 7.4, 11.7, 16, 21.6], hs = ps.slice(0, 5).map((a, i) => ({ x0: a + (i ? 0.5 : 0.65), x1: ps[i + 1] + (i === 4 ? -0.5 : 0), y0: 0.12, y1: 2.6 }));
    wall(P, EA.G, 0, EA.w, LO, G1, hs, vioS, { depth: 0.45, kr: 0.6 }); hs.forEach((q, i) => { panel(GL, EA.G, q.x0, q.x1, q.y0, q.y1, -0.43, null, i % 2 ? C('#3a3338') : dark); if (i > 1) for (let y = 0.55; y < 2.5; y += 0.42) panel(n, EA.G, q.x0, q.x1, y, y + 0.05, -0.4, null, zinc); });
  }

  // ================================================================ 正面（南）
  {
    const G = SO.G, w = SO.w, PW = 0.45, L = 2.3, R = w - 1.75;
    const rows = [[G1, G2, 4.0, 5.4, wood, 9], [G2, G3, 6.9, 8.35, red, 9], [G3, G4, 9.75, 11.2, blue, 0]];
    for (const [y0, y1, a, b, col, sl] of rows) {
      wall(P, G, 0, w, y0, y1, [{ x0: PW, x1: w - PW, y0: a, y1: b }], vioS, { depth: 0.16, kr: 0.7 }); face(P, G, PW, w - PW, a, b, white, -0.15);
      for (const [p, q] of [[0.9, 1.95], [R + 0.08, R + 0.93]]) { panel(GL, G, p, q, a + 0.1, b - 0.1, -0.12, null, glass, [0.8, 0.8, 1.2, 1.2]); for (const [c, d, e, f] of [[p, q, a + 0.1, a + 0.16], [p, q, b - 0.16, b - 0.1], [p, p + 0.06, a + 0.1, b - 0.1], [q - 0.06, q, a + 0.1, b - 0.1], [(p + q) / 2 - 0.03, (p + q) / 2 + 0.03, a + 0.1, b - 0.1]]) panel(n, G, c, d, e, f, -0.1, null, frame); }
      G.box(sl ? Q : GL, L, R, a - 0.06, b + 0.06, -0.14, 0.28, col, 'flrtd', 0, sl ? 1 : 1.1);
      if (sl) for (let i = 1; i < sl; i++) { const y = a - 0.06 + (b - a + 0.12) * i / sl; panel(n, G, L, R, y - 0.025, y + 0.025, 0.292, null, shade(col, 0.68)); } // 橫條板的縫
      else { for (let i = 1; i < 6; i++) { const x = L + (R - L) * i / 6; panel(n, G, x - 0.025, x + 0.025, a - 0.06, b + 0.06, 0.292, null, shade(col, 0.6)); } panel(n, G, L, R, b + 0.0, b + 0.06, 0.294, null, C('#cfe0ee')); }
    }
    // 一樓：兩端紫柱，中間退進去的深色店面
    const h = { x0: 0.75, x1: w - 0.8, y0: 0.12, y1: 2.75 }; wall(P, G, 0, w, LO, G1, [h], vioS, { depth: 0.8, kr: 0.6 }); panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.78, null, dark);
    for (let i = 0; i < 4; i++) { const a = h.x0 + 0.15 + i * 2.38, b = a + 2.1; panel(GL, G, a, b, i === 2 ? 0.14 : 0.8, 2.45, -0.74, null, C('#4b4238'), 1.1); panel(n, G, a, b, 2.46, 2.54, -0.72, null, C('#8d7a5c')); if (i !== 2) G.box(np, a - 0.05, b + 0.05, 0.12, 0.8, -0.78, -0.68, deep, 'ft'); }
    // 遮陽棚：暗紅帆布，前緣一道垂邊
    const q = (x, y, z) => G.p(x, y, z), y1 = 3.42, y0 = 2.98, zf = 1.0;
    fan(A, [q(-0.1, y0, zf), q(w + 0.1, y0, zf), q(w + 0.1, y1, 0.03), q(-0.1, y1, 0.03)], awnC, 1.05); fan(A, [q(-0.1, y0 - 0.24, zf), q(w + 0.1, y0 - 0.24, zf), q(w + 0.1, y0, zf), q(-0.1, y0, zf)], awnC, 0.85);
    for (const x of [-0.1, w + 0.1]) fan(A, [q(x, y0 - 0.24, zf), q(x, y0, zf), q(x, y1, 0.03), q(x, y0 - 0.24, 0.03)], awnC, 0.8);
    G.box(GL, w - 3.6, w - 0.4, 3.45, 3.92, 0, 0.12, C('#2b2a2c'), 'flrtd', 0); // 素面黑招牌
    // 女兒牆＋整條招牌
    face(P, G, 0, w, G4, TP, vio);
    const sg = kit.art(690, 78, (g, gw, gh) => {
      g.fillStyle = '#f3f2ee'; g.fillRect(0, 0, gw, gh); g.textBaseline = 'middle'; g.textAlign = 'center';
      g.fillStyle = '#16704a'; g.font = 'italic 700 66px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('CITY INN', gw * 0.2, gh * 0.55, gw * 0.33);
      g.fillStyle = '#c8322d'; g.font = '900 60px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif'; [...'古城大酒店'].forEach((c, i) => g.fillText(c, gw * (0.45 + 0.118 * i), gh * 0.53));
    });
    G.box(Q, 0.25, w - 0.1, 12.33, 13.6, 0.02, 0.3, C('#e4e3df'), 'flrtdb', 0); panel(S, G, 0.31, w - 0.16, 12.38, 13.55, 0.315, sg);
    for (const x of [1.8, 4.6, 7.3, 9.9]) { rod(n, q(x, 13.55, 0.1), q(x + 0.2, 14.0, 0.75), 0.025, 0.025, dark, { seg: 3 }); G.box(n, x + 0.02, x + 0.38, 13.94, 14.04, 0.65, 0.85, dark, 'flrtd', 0); }
    // 西南角直掛的招牌：跟正面垂直，兩面都有字
    const vs = kit.art(300, 84, (g, W0, H0) => { const gw = H0, gh = W0; g.translate(0, H0); g.rotate(-Math.PI / 2); /* 躺著畫，省圖集 */ g.fillStyle = '#17603c'; g.fillRect(0, 0, gw, gh); g.strokeStyle = '#e8c93c'; g.lineWidth = 4; g.strokeRect(5, 5, gw - 10, gh - 10); g.fillStyle = '#f2d443'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 44px "Barlow Condensed", "Arial Narrow", sans-serif'; g.translate(gw / 2, 0); g.scale(1.75, 1); [...'CITY INN'].forEach((c, i) => g.fillText(c, 0, 29 + i * 36.5 - (i > 4 ? 16 : 0))); });
    const x0 = 0.12, x1 = 0.4, za = 0.12, zb = 1.08;
    G.box(Q, x0, x1, 5.7, 9.25, za, zb, C('#e9e8e3'), 'flrtdb', 0);
    const [ua, va, ub, vb] = vs, m = 0.05, sgn = (x, l) => fan(S, l ? [q(x, 5.76, za + m), q(x, 5.76, zb - m), q(x, 9.19, zb - m), q(x, 9.19, za + m)] : [q(x, 5.76, zb - m), q(x, 5.76, za + m), q(x, 9.19, za + m), q(x, 9.19, zb - m)], { r: 1, g: 1, b: 1 }, 1, [[ub, va], [ub, vb], [ua, vb], [ua, va]]);
    sgn(x0 - 0.015, true); sgn(x1 + 0.015, false);
  }

  // ================================================================ 背面（北）
  const NB = [[1.2, 2.2], [3.5, 3.9, 1], [4.9, 6.2, 1], [6.8, 7.2, 1], [NO.w - 2, NO.w - 1]];
  story(NO, G3, G4, side, NB, 9.7, 1.35); story(NO, G2, G3, vio, NB, 6.9, 1.2); story(NO, G1, G2, side, NB, 4.0, 1.2);
  wall(P, NO.G, 0, NO.w, LO, G1, [{ x0: 1.6, x1: 3.8, y0: 0.05, y1: 2.4 }, { x0: 6.3, x1: 7.2, y0: 0.05, y1: 2.2 }], vio, { depth: 0.2 }); panel(Q, NO.G, 1.6, 3.8, 0.05, 2.4, -0.18, null, zinc); panel(Q, NO.G, 6.3, 7.2, 0.05, 2.2, -0.18, null, dark);
  for (const x of [4.4, 6.5]) NO.G.box(n, x - 0.05, x + 0.05, LO, TB - 0.4, 0, 0.1, deep, 'flr', 0);

  // ================================================================ 線腳、女兒牆、屋頂
  for (const y of [G1, G2, G3, G4]) { ledge(W, y, 0, W.w - 0.5); ledge(EA, y, 0.5); ledge(NO, y); }
  W.G.box(P, W.w - 0.55, W.w, LO, TP, 0, 0.1, vio, 'flrt'); EA.G.box(P, 0, 0.55, G1 + 0.1, TP, 0, 0.1, vioS, 'flrt');                               // 兩個前角的紫色扁柱
  face(P, W.G, LG, W.w, G4, TP, vio); face(P, W.G, 0, LG, G4, TB, vio); face(P, EA.G, 0, EA.w - LG, G4, TP, vioS); face(P, EA.G, EA.w - LG, EA.w, G4, TB, vioS); face(P, NO.G, 0, NO.w, G4, TB, vio);
  const T = 0.2, I = inset(B, [T, T, T, T]), cut = (e, x) => e.at(x), wl = cut(W, LG), er = cut(EA, EA.w - LG);                                    // 後段加蓋的前緣
  const cap = (a, b, c, d, y) => flat(P, [a, b, c, d], y, vio);
  cap(wl, B[1], I[1], E(I[0], I[1]).at(LG), TP); cap(B[1], B[2], I[2], I[1], TP); cap(B[2], er, E(I[2], I[3]).at(EA.w - LG), I[2], TP);
  { const a = E(I[1], E(I[0], I[1]).at(LG)), b = E(I[2], I[1]), c = E(E(I[2], I[3]).at(EA.w - LG), I[2]); for (const e of [a, b, c]) face(P, e.G, 0, e.w, DK, TP, vio, 0, 0.75); }
  flat(A, [wl, B[1], B[2], er], DK, roofC);
  { // 後段：矮牆圍起來，上面一片出簷的薄屋頂；朝前那一面深色的開口
    const f = E(wl, er), over = inset([B[0], wl, er, B[3]], [-0.12, -0.5, -0.12, -0.12]); wall(P, f.G, 0, f.w, DK, TB, [{ x0: 1.2, x1: 2.4, y0: DK + 0.05, y1: 14.3 }, { x0: 6.2, x1: f.w - 0.5, y0: 13.1, y1: 14.55 }], vioS, { depth: 0.3 });
    panel(Q, f.G, 1.2, 2.4, DK + 0.05, 14.3, -0.28, null, dark); panel(Q, f.G, 6.2, f.w - 0.5, 13.1, 14.55, -0.28, null, dark);
    flat(A, over, TB + 0.2, zinc); over.forEach((p, i) => { const e = E(p, over[(i + 1) % 4]); face(Q, e.G, 0, e.w, TB, TB + 0.2, C('#58505e')); }); fan(Q, [...over].reverse().map((p) => F.p(p[0], TB, -p[1])), C('#58505e'), 0.6);
    EA.G.box(Q, EA.w - 8.6, EA.w - 5.4, 13.35, 14.5, 0, 0.03, dark, 'f', 0); W.G.box(Q, 0.5, 1.5, 13.0, 14.2, 0, 0.03, glass, 'f', 0); NO.G.box(Q, 7.4, 9.4, 13.4, 14.0, 0, 0.03, glass, 'f', 0);
    const c = W.at(13.5), h = F.p(c[0] + 2, 13, -c[1]); rod(n, [h[0], DK, h[2]], [h[0], 16.6, h[2]], 0.03, 0.02, dark, { seg: 3 });
  }
  [P, np].forEach((Bf, i) => { for (let k = u0[i]; k < Bf.u.length; k++) Bf.u[k] *= 0.0008; });
  site.solidPoly(B);
}
