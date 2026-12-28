// SEGi College Sarawak（華商大廈東邊緊貼的那一棟，UTC 停車場後面）：六層，粉紅底白橫條、每層一圈白色線腳，
// 中間一條通到頂的大圓拱玻璃、兩邊白色大壁柱，再過去各一排窗、最上面一扇圓拱窗；一樓上面一條藍色字帶。
// 參考：/home/claude/refs/landmarks/china_roof_building_sv1.jpg、sv2.jpg（只看得到南面和西南角；北面沒有照片，照南面的樣子做）。
//
// 平面直接用資料座標 [東, 北]（不吃場地的方向）；y 從場地地面算起。
import { C, WHITE, paint, panel, wall, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), S = site.K('lsign'), K = site.K('curtain'), GL = site.K('glass'), nq = site.N('prop');
  const u0 = P.u.length; // 蓋完再把灰泥貼圖放大（素面才不會像大理石）
  const white = paint('#efeeea', 1.5), roofC = paint('#b9bbb9', 1.2), glassC = C('#5f7f90'), dark = C('#262c33'), blue = C('#27408c');
  const X0 = 279.5, X1 = 317.5, S0 = -457.4, N0 = -438.6, F1 = 4.9, FH = 3.3, NF = 5, TW = F1 + FH * NF, PT = TW + 1.9, LO = -1.2; // 一樓高、層高、樓上幾層、牆頂、女兒牆頂、牆腳
  const F = new Frame(0, 0, 1, 0, 0, 1);                                                      // x = 東、z = 南
  const E = (a, b) => { const dx = b[0] - a[0], dz = a[1] - b[1], w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w; return { w, G: new Frame(a[0], -a[1], tx, tz, -tz, tx) }; };
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const face = (G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(P, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  // 粉紅底白橫條：一層樓一格
  const stripes = kit.art(24, 132, (g, w, h) => { g.fillStyle = '#d59f97'; g.fillRect(0, 0, w, h); for (let i = 0; i < 7; i++) { g.fillStyle = '#f3e4de'; g.fillRect(0, h * (i + 0.5) / 7 - 2.5, w, 5); g.fillStyle = 'rgba(90,40,40,0.25)'; g.fillRect(0, h * (i + 0.5) / 7 + 2.5, w, 2); } });
  const name = kit.label('SEGi COLLEGE', { w: 7.4, h: 1.04, bg: '#27408c', fg: '#f3f5f7', px: 52 });
  const pink = (G, a, b, k) => { for (let j = 0; j < NF; j++) panel(S, G, a, b, F1 + j * FH, F1 + (j + 1) * FH, 0, stripes, WHITE, k); panel(S, G, a, b, TW, PT, 0, [stripes[0], stripes[1], stripes[2], stripes[1] + (stripes[3] - stripes[1]) * 0.575], WHITE, k); panel(S, G, a, b, LO, F1 - 1.3, 0, stripes, WHITE, k * 0.95); };

  const sides = [[[X0, S0], [X1, S0]], [[X1, S0], [X1, N0]], [[X1, N0], [X0, N0]], [[X0, N0], [X0, S0]]].map(([a, b]) => E(a, b));
  sides.forEach((e, d) => {
    const { G, w } = e, k = [1.15, 1.1, 0.86, 0.92][d];
    if (d % 2) { // 東、西兩側：整面粉紅，一排細長的窗
      pink(G, 0, w, k); for (let j = 0; j < NF; j++) for (const x of [w * 0.32, w * 0.68]) panel(GL, G, x - 0.7, x + 0.7, F1 + j * FH + 0.8, F1 + j * FH + 2.5, 0.16, null, dark);
      face(G, 0, w, F1 - 1.3, F1, white);
    } else {
      const c = w / 2, A = 9, B = 14.2, D = 16.2;                                                // 左右對稱：0～A 粉紅、A～B 窗、B～D 壁柱、中間大圓拱
      for (const s of [0, 1]) {
        const X = (a, b) => (s ? [w - b, w - a] : [a, b]), [p0, p1] = X(0, A), [b0, b1] = X(A, B), [c0, c1] = X(B, D);
        pink(G, p0, p1, k);
        for (let j = 0; j < NF; j++) for (const x of [5.6, 7.3]) { const [a, b] = X(x, x + 0.55); panel(GL, G, a, b, F1 + j * FH + 0.8, F1 + j * FH + 2.6, 0.16, null, dark); }
        G.box(P, s ? b1 : b0, s ? b1 : b0, F1, F1 + (NF - 1) * FH, -0.3, 0, white, s ? 'l' : 'r', 3, 0.85); // 窗凹進去的側壁
        const y4 = F1 + (NF - 1) * FH; // 樓上四層方窗，最上面一扇圓拱窗
        for (let j = 0; j < NF - 1; j++) panel(K, G, b0, b1, F1 + j * FH, F1 + (j + 1) * FH, -0.3, [0, 0.285, 4, 1], glassC, 0.8 + 0.4 * rnd(j, s + d));
        wall(P, G, b0, b1, y4, PT, [{ x0: b0 + 0.35, x1: b1 - 0.35, y0: y4 + 0.35, y1: y4 + 0.35 + 3.1, arch: true }], white, { depth: 0.3 }); panel(K, G, b0 + 0.35, b1 - 0.35, y4 + 0.35, y4 + 3.5, -0.3, [0, 0.285, 4, 1], glassC, 1);
        G.box(P, c0, c1, LO, PT + 0.6, 0, 0.55, white, 'flrt'); G.box(P, c0 - 0.2, c1 + 0.2, PT - 0.6, PT + 0.9, 0, 0.8, white, 'flrtd'); // 大壁柱和柱頭
      }
      // 中間：通到頂的大圓拱玻璃，上面一塊高起來的山牆
      const r = c - D, q0 = D, q1 = w - D, gt = PT + 0.2;
      wall(P, G, q0, q1, F1, PT + 2.2, [{ x0: q0 + 0.25, x1: q1 - 0.25, y0: F1, y1: gt, arch: true }], white, { depth: 0.35, seg: 10 });
      for (let j = 0; j < 6; j++) { const y = F1 + j * 3.1, y1 = Math.min(gt, y + 3.1); if (y1 > y) panel(K, G, q0 + 0.25, q1 - 0.25, y, y1, -0.35, [0, 0.285, 4, 1], glassC, 0.85 + 0.3 * rnd(j, d + 7)); }
      G.box(P, q0 - 0.3, q1 + 0.3, PT + 2.2, PT + 2.75, -0.5, 0.45, white, 'fblrtd'); G.box(P, q0, q1, PT, PT + 2.2, -0.5, -0.45, white, 'b'); for (const x of [q0, q1]) G.box(P, x, x, PT, PT + 2.2, -0.5, 0, white, x === q0 ? 'l' : 'r');
      // 一樓：深色店面、藍色字帶
      panel(GL, G, A, w - A, LO, F1 - 1.3, 0, null, dark); face(G, A, w - A, F1 - 1.3, F1, white); face(G, 0, A, F1 - 1.3, F1, white); face(G, w - A, w, F1 - 1.3, F1, white);
      G.box(GL, 0.6, w - 0.6, F1 - 1.3, F1 - 0.1, 0, 0.5, blue, 'flrtd', 0); panel(S, G, 1, 8.4, F1 - 1.22, F1 - 0.18, 0.64, name);
    }
    // 每層一圈白色線腳、牆頂兩道厚簷
    for (let j = 1; j < NF; j++) { const y = F1 + j * FH; if (d % 2) G.box(P, -0.25, w + 0.25, y - 0.22, y + 0.22, 0, 0.25, white, 'ftd'); else for (const [a, b] of [[-0.25, B2(w)[0]], [B2(w)[1], w + 0.25]]) G.box(P, a, b, y - 0.22, y + 0.22, -0.3, 0.25, white, 'ftd'); }
    const top = d % 2 ? [[0, w]] : [[0, 9], [w - 9, w]];
    G.box(P, d % 2 ? -0.35 : -0.35, w + 0.35, F1 - 0.1, F1 + 0.25, 0, 0.6, white, 'ftd');
    for (const [a, b] of d % 2 ? top : [[0, B2(w)[0]], [B2(w)[1], w]]) { const l = a === 0 ? 0.4 : 0, m = b === w ? 0.4 : 0; G.box(P, a - l, b + m, TW - 0.3, TW + 0.35, 0, 0.4, white, 'ftd'); G.box(P, a - l - (l ? 0.15 : 0), b + m + (m ? 0.15 : 0), PT, PT + 0.75, -0.4, 0.55, white, 'fbtd'); }
  });
  function B2(w) { return [14.2, w - 14.2]; }
  F.box(P, X0, X1, TW + 0.8, TW + 0.8, -N0, -S0, roofC, 't');
  F.box(P, 292, 305, TW + 0.8, PT + 2, 444, 452, white, 'fblrt');                                // 屋頂機房

  for (let k = u0; k < P.u.length; k++) P.u[k] *= 0.0008;
  site.solidPoly();
}
