// Sarawak Steamship 倉庫（Main Bazaar 靠河那一側，1930）：三座並排的雙坡倉庫，山牆朝西南的馬路。
// 由西到東：矮的（左坡拖得很長，門口一片弧形雨篷）、中間高的（兩層樓，山牆上圓圈 A.D 1930 和立體字 SARAWAK STEAMSHIP CO., LTD.）、矮的（右坡拖得很長，鐵花門、扁三角門楣）。
// 白灰泥牆、灰色扶壁柱和線腳、深褐灰瓦、深色方格鐵窗。店家的招牌和旗子都不做。
// 參考：/home/claude/refs/landmarks/steamship_sv5.jpg（驗收角度）、sv3（夜景，字最清楚）、sv2（西邊那座近看）、sv4（從廣場）、sat
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 外框的西角（資料座標 [-417.9, 21.1]），x 沿馬路往東南、z 朝馬路（所以房子在 z < 0）。
// 尺寸是用 sv2、sv3、sv5 三台相機一起解出來、再用衛星圖上三條屋脊的位置定比例的。
import { C, LIME, paint, shade, panel, fan, cyl, rod, Frame } from '../lmkit.js';

// 山牆上的立體字：一筆一筆畫（筆畫中心線，字高 = 1）
const GL = {
  A: [0.66, [[0, 0], [0.33, 1], [0.66, 0]], [[0.13, 0.3], [0.53, 0.3]]], C: [0.56, [[0.56, 0.74], [0.56, 0.86], [0.42, 1], [0.14, 1], [0, 0.86], [0, 0.14], [0.14, 0], [0.42, 0], [0.56, 0.14], [0.56, 0.26]]],
  D: [0.58, [[0, 0], [0, 1], [0.4, 1], [0.58, 0.82], [0.58, 0.18], [0.4, 0], [0, 0]]], E: [0.5, [[0.5, 1], [0, 1], [0, 0], [0.5, 0]], [[0, 0.52], [0.4, 0.52]]], H: [0.58, [[0, 0], [0, 1]], [[0.58, 0], [0.58, 1]], [[0, 0.5], [0.58, 0.5]]],
  I: [0, [[0, 0], [0, 1]]], K: [0.58, [[0, 0], [0, 1]], [[0.56, 1], [0.02, 0.42]], [[0.2, 0.6], [0.58, 0]]], L: [0.48, [[0, 1], [0, 0], [0.48, 0]]], M: [0.76, [[0, 0], [0, 1], [0.38, 0.3], [0.76, 1], [0.76, 0]]],
  O: [0.56, [[0.14, 0], [0, 0.14], [0, 0.86], [0.14, 1], [0.42, 1], [0.56, 0.86], [0.56, 0.14], [0.42, 0], [0.14, 0]]], P: [0.54, [[0, 0], [0, 1], [0.4, 1], [0.54, 0.86], [0.54, 0.6], [0.4, 0.46], [0, 0.46]]],
  R: [0.56, [[0, 0], [0, 1], [0.42, 1], [0.56, 0.86], [0.56, 0.6], [0.42, 0.46], [0, 0.46]], [[0.3, 0.46], [0.56, 0]]], S: [0.54, [[0.54, 0.76], [0.54, 0.87], [0.41, 1], [0.13, 1], [0, 0.87], [0, 0.65], [0.13, 0.52], [0.41, 0.5], [0.54, 0.37], [0.54, 0.13], [0.41, 0], [0.13, 0], [0, 0.13], [0, 0.24]]],
  T: [0.56, [[0, 1], [0.56, 1]], [[0.28, 1], [0.28, 0]]], W: [0.86, [[0, 1], [0.2, 0], [0.43, 0.8], [0.66, 0], [0.86, 1]]], '.': [0, [[0, 0], [0, 0.02]]], ',': [0, [[0.02, 0.02], [-0.06, -0.16]]], ' ': [0.12],
  1: [0.12, [[0, 0.8], [0.12, 1], [0.12, 0]]], 9: [0.5, [[0.5, 0.5], [0.12, 0.5], [0, 0.62], [0, 0.88], [0.12, 1], [0.38, 1], [0.5, 0.88], [0.5, 0.12], [0.38, 0], [0.06, 0]]], 3: [0.5, [[0, 1], [0.38, 1], [0.5, 0.88], [0.5, 0.64], [0.38, 0.52], [0.16, 0.52]], [[0.38, 0.52], [0.5, 0.4], [0.5, 0.12], [0.38, 0], [0, 0]]],
  0: [0.5, [[0.12, 0], [0, 0.12], [0, 0.88], [0.12, 1], [0.38, 1], [0.5, 0.88], [0.5, 0.12], [0.38, 0], [0.12, 0]]],
};

export default function build(site) {
  const P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop'), n = site.N('prop'), np = site.N('lwall'), A = site.K('awn');
  const white = LIME, side = shade(LIME, 0.97), grey = paint('#a3a7a9', 1.4), greyD = paint('#83888b', 1.3), roofC = shade(C('#675b54'), 0.92), ridge = C('#8d867d'), wood = paint('#85847f', 1.2), dark = C('#1d2125'), frame = C('#3d444b'), bar = C('#6a737b');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大：定期粉刷的白牆，大片的才不會像大理石
  const tin = paint('#8b949c', 1.2), slate = C('#434b56'), pipeD = C('#6a7073'), pipeW = C('#c9c9c2'), iron = C('#22282b');

  // ---- 座標
  const L0 = Math.hypot(32.6, 22.2), ux = 32.6 / L0, uy = -22.2 / L0, F = new Frame(-417.9, -21.1, ux, -uy, uy, ux); // 往外 = 西南
  const Z0 = -0.55, ZB = -20.1, LO = -1.2, BAND = 3.95, GB = 7.55;
  const at = (x0, z0, tx, tz) => { const p = F.p(x0, 0, z0), nx = -tz, nz = tx; return new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz); };
  const front = at(0, Z0, 1, 0), BW = 40, back = at(BW, ZB, -1, 0);               // back 的 x = 40 − x
  // 三座倉庫：x0、x1 牆，ax 屋脊，ay 屋脊高，sl / sr 左右坡度，ol / or 左右出簷
  const H = [
    { x0: 1.15, x1: 15.72, ax: 11.1, ay: 6.95, sl: 0.42, sr: 0.47, ol: 0.5, or: 0 },
    { x0: 15.72, x1: 26.08, ax: 20.9, ay: 11.2, sl: 0.64, sr: 0.64, ol: 0.42, or: 0.42 },
    { x0: 26.08, x1: 39.05, ax: 30.5, ay: 7.05, sl: 0.47, sr: 0.46, ol: 0, or: 0.5 },
  ];
  const top = (h, x) => h.ay - (x < h.ax ? (h.ax - x) * h.sl : (x - h.ax) * h.sr);

  // ---- 小工具
  const quad = (B, G, a, b, c, d, col, k = 1) => fan(B, [a, b, c, d].map((p) => G.p(...p)), col, k, [a, b, c, d].map((p) => [p[0] / 3, p[1] / 3]));
  const flat = (B, G, x0, x1, y0, y1, z, col, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  // 上緣是斜的一道牆（top(x)），可以開洞。直的一條一條切
  const gable = (G, x0, x1, tp, holes, col, dep, brk = []) => {
    const xs = [...new Set([x0, x1, ...brk, ...holes.flatMap((h) => [h.x0, h.x1])])].filter((x) => x >= x0 && x <= x1).sort((a, b) => a - b);
    for (let i = 0; i < xs.length - 1; i++) {
      const a = xs[i], b = xs[i + 1], m = (a + b) / 2, hs = holes.filter((h) => h.x0 < m && h.x1 > m).sort((p, q) => p.y0 - q.y0); let y = LO;
      for (const h of hs) { flat(P, G, a, b, y, h.y0, 0, col); y = h.y1; }
      quad(P, G, [a, y, 0], [b, y, 0], [b, tp(b), 0], [a, tp(a), 0], col);
    }
    for (const h of holes) { // 洞口側壁
      const c = shade(col, 0.72), d = -(h.d || dep);
      quad(P, G, [h.x0, h.y0, 0], [h.x0, h.y0, d], [h.x0, h.y1, d], [h.x0, h.y1, 0], c); quad(P, G, [h.x1, h.y0, d], [h.x1, h.y0, 0], [h.x1, h.y1, 0], [h.x1, h.y1, d], c);
      quad(P, G, [h.x0, h.y1, d], [h.x1, h.y1, d], [h.x1, h.y1, 0], [h.x0, h.y1, 0], shade(col, 0.55)); if (h.y0 > 0) quad(P, G, [h.x0, h.y0, 0], [h.x1, h.y0, 0], [h.x1, h.y0, d], [h.x0, h.y0, d], col, 0.95);
    }
  };
  // 深色方格鐵窗：外框、中梃、細格
  const grid = (G, x0, x1, y0, y1, z, nx, ny, B = Q) => {
    panel(B, G, x0, x1, y0, y1, z, null, dark); const t = 0.06, c = (x0 + x1) / 2;
    for (const [a, b, e, f] of [[x0, x1, y0, y0 + t], [x0, x1, y1 - t, y1], [x0, x0 + t, y0, y1], [x1 - t, x1, y0, y1], [c - 0.05, c + 0.05, y0, y1]]) G.box(B, a, b, e, f, z, z + 0.07, frame, b - a > f - e ? 'ft' : 'flr', 0);
    for (let i = 1; i < nx; i++) if (i * 2 !== nx) panel(n, G, x0 + (x1 - x0) * i / nx - 0.016, x0 + (x1 - x0) * i / nx + 0.016, y0, y1, z + 0.035, null, bar);
    for (let i = 1; i < ny; i++) panel(n, G, x0, x1, y0 + (y1 - y0) * i / ny - 0.016, y0 + (y1 - y0) * i / ny + 0.016, z + 0.045, null, bar);
  };
  const lintel = (G, cx, w, y) => { G.box(P, cx - w / 2, cx + w / 2, y, y + 0.09, 0, 0.12, grey, 'flrtd'); G.box(np, cx - w / 2 - 0.08, cx + w / 2 + 0.08, y + 0.09, y + 0.15, 0, 0.18, grey, 'flrtd'); };
  // 扁三角門楣：兩片斜的線腳（ends：下面再一道平的）
  const pediment = (G, cx, w, y, rise, flatY) => {
    const x0 = cx - w / 2, x1 = cx + w / 2;
    for (const [d, h, z] of [[0, 0.12, 0.13], [0.12, 0.06, 0.2]]) for (const s of [0, 1]) {
      const a = s ? cx : x0, b = s ? x1 : cx, ya = y + d + (s ? rise : 0), yb = y + d + (s ? 0 : rise);
      quad(P, G, [a, ya, z], [b, yb, z], [b, yb + h, z], [a, ya + h, z], grey); quad(P, G, [a, ya + h, z], [b, yb + h, z], [b, yb + h, 0], [a, ya + h, 0], grey, 1); quad(P, G, [a, ya, 0], [b, yb, 0], [b, yb, z], [a, ya, z], grey, 0.55);
      if (s) quad(np, G, [b, yb, z], [b, yb, 0], [b, yb + h, 0], [b, yb + h, z], grey, 0.9); else quad(np, G, [a, ya, 0], [a, ya, z], [a, ya + h, z], [a, ya + h, 0], grey, 0.9);
    }
    if (flatY) { G.box(P, x0, x1, flatY, flatY + 0.1, 0, 0.12, grey, 'flrtd'); G.box(np, x0 - 0.05, x1 + 0.05, flatY + 0.1, flatY + 0.15, 0, 0.17, grey, 'flrtd'); G.box(n, cx - 0.62, cx + 0.62, flatY + 0.17, flatY + 0.36, 0, 0.05, C('#54585a'), 'flrt', 0); }
  };
  // 扶壁柱：灰色、下面接牆腳
  const pil = (G, cx, y1, w = 0.54) => { G.box(P, cx - w / 2, cx + w / 2, 0.5, y1, 0, 0.13, grey, 'flr'); };
  const cornice = (G, x0, x1, y, pils) => { // 橫線腳（遇到扶壁柱往外凸一塊）
    G.box(P, x0, x1, y, y + 0.2, 0, 0.17, greyD, 'flrd'); G.box(P, x0 - 0.02, x1 + 0.02, y + 0.2, y + 0.28, 0, 0.26, grey, 'flrtd');
    for (const c of pils) G.box(np, c - 0.33, c + 0.33, y - 0.05, y + 0.17, 0.05, 0.215, greyD, 'flrd');
  };
  const plinth = (G, x0, x1, skip = []) => { let a = x0; for (const [s, e] of [...skip, [x1, x1]]) { if (s - a > 0.05) { G.box(P, a, s, LO, 0.5, 0, 0.17, grey, 'flrt'); } a = e; } };

  // ================================================================ 正面
  const G = front, wW = { x0: 10.03, x1: 12.17, y0: 4.42, y1: 5.52 }, wM = { x0: 20.18, x1: 21.62, y0: 5.35, y1: 6.9 }, wE = { x0: 29.44, x1: 31.56, y0: 4.45, y1: 5.65 };
  const dW = { x0: 9.72, x1: 12.48, y0: LO, y1: 2.72, d: 0.4 }, dM = { x0: 19.2, x1: 22.6, y0: LO, y1: 2.95, d: 0.3 }, dE = { x0: 29.05, x1: 31.95, y0: LO, y1: 2.95, d: 0.35 };
  const holes = [[wW, dW], [wM, dM], [wE, dE]];
  H.forEach((h, i) => gable(G, h.x0, h.x1, (x) => top(h, x) - 0.12, holes[i], white, 0.18, [h.ax]));
  // 線腳、扶壁柱、牆腳
  const pW = [6.8, 9.0, 13.2, 15.42], pM = [16.02, 18.9, 22.9, 25.78], pE = [26.42, 28.2, 32.75, 35.15];
  cornice(G, 6.5, 15.72, BAND, pW.slice(0, 3)); cornice(G, 15.72, 26.08, BAND, [pM[1], pM[2]]); cornice(G, 26.08, 35.45, BAND, pE.slice(1));
  pW.forEach((x) => pil(G, x, BAND)); pE.forEach((x) => pil(G, x, BAND)); pM.forEach((x) => { G.box(P, x - 0.27, x + 0.27, 0.5, BAND, 0, 0.13, grey, 'flr'); G.box(P, x - 0.27, x + 0.27, BAND + 0.28, GB, 0, 0.13, grey, 'flr'); });
  cornice(G, 15.74, 26.06, GB, pM);
  plinth(G, 6.5, 15.72, [[dW.x0 - 0.12, dW.x1 + 0.12]]); plinth(G, 15.72, 26.08, [[dM.x0 - 0.1, dM.x1 + 0.1]]); plinth(G, 26.08, 35.45, [[dE.x0 - 0.2, dE.x1 + 0.2]]);
  // 窗
  grid(G, wW.x0, wW.x1, wW.y0, wW.y1, -0.17, 8, 4); lintel(G, 11.1, 2.5, 5.78);
  grid(G, wM.x0, wM.x1, wM.y0, wM.y1, -0.17, 6, 6); lintel(G, 20.9, 1.9, 7.02);
  grid(G, wE.x0, wE.x1, wE.y0, wE.y1, -0.17, 10, 6); lintel(G, 30.5, 2.6, 5.92);
  // 中間：鐵捲門
  panel(Q, G, dM.x0, dM.x1, LO, dM.y1, -0.28, null, C('#8b9092')); for (let i = 0; i < 17; i++) panel(n, G, dM.x0, dM.x1, 0.08 + i * 0.165, 0.12 + i * 0.165, -0.262, null, C('#5b6062')); G.box(n, dM.x0, dM.x1, 0, 0.07, -0.28, -0.2, C('#54585a'), 'ft', 0);
  for (const s of [dM.x0, dM.x1 - 0.09]) G.box(n, s, s + 0.09, 0, dM.y1, -0.28, -0.12, C('#6a6f71'), 'flr', 0);

  // ---- 西邊：門面和弧形雨篷
  {
    const z = -0.4, a = dW.x0, b = dW.x1, c1 = a + 0.95, c2 = b - 0.95; pediment(G, 11.1, 3.3, 3.46, 0.2);
    G.box(P, a, b, LO, 0.06, z, 0.02, shade(white, 0.8), 'ft');
    for (const [p, q] of [[a, c1], [c2, b]]) { G.box(P, p, q, 0.06, 0.92, z, z + 0.12, white, 'ft'); grid(G, p + 0.055, q - 0.055, 0.95, 2.5, z + 0.03, 4, 5); G.box(Q, p, q, 0.92, 0.98, z, z + 0.16, slate, 'ft', 0); }
    panel(Q, G, c1, c2, 0.06, 0.95, z + 0.05, null, slate); panel(Q, G, c1 + 0.1, c2 - 0.1, 1.0, 2.1, z + 0.055, null, dark); panel(Q, G, c1, c2, 0.95, 2.5, z + 0.035, null, slate);
    for (const [y0, y1] of [[0.2, 0.5], [0.58, 0.88]]) panel(n, G, c1 + 0.12, c2 - 0.12, y0, y1, z + 0.065, null, shade(slate, 0.78)); panel(n, G, c2 - 0.17, c2 - 0.13, 1.02, 1.2, z + 0.08, null, C('#b9b3a4'));
    for (const x of [a, c1 - 0.05, c2 - 0.05, b - 0.1]) G.box(Q, x, x + 0.1, 0.06, 2.5, z, z + 0.16, slate, 'flr', 0); G.box(Q, a, b, 2.42, 2.72, z, z + 0.16, slate, 'fd', 0);
    const N = 7, x0 = 9.28, x1 = 12.98, pt = (i) => { const t = i / N * Math.PI / 2; return [0.03 + 1.2 * Math.sin(t), 2.72 + 0.78 * Math.cos(t)]; }; // [z, y]
    for (let i = 0; i < N; i++) { const [za, ya] = pt(i), [zb, yb] = pt(i + 1); quad(P, G, [x0, yb, zb], [x1, yb, zb], [x1, ya, za], [x0, ya, za], tin, 1.08 - 0.05 * i); quad(P, G, [x1, yb - 0.02, zb - 0.02], [x0, yb - 0.02, zb - 0.02], [x0, ya - 0.02, za - 0.02], [x1, ya - 0.02, za - 0.02], tin, 0.5); }
    for (const x of [x0, x1]) { const q = [[x, 2.72, 0.03], ...Array.from({ length: N + 1 }, (_, i) => { const [z1, y1] = pt(N - i); return [x, y1, z1]; })]; fan(A, (x === x0 ? q : q.slice().reverse()).map((p) => G.p(...p)), C('#a9b2b8'), 0.95); G.box(n, x - 0.03, x + 0.03, 2.66, 2.72, 0, 1.22, bar, 'flrd', 0); }
    for (let j = 1; j < 6; j++) { const x = x0 + (x1 - x0) * j / 6; for (let i = 0; i < N; i++) { const [za, ya] = pt(i), [zb, yb] = pt(i + 1); quad(np, G, [x - 0.02, yb + 0.012, zb + 0.012], [x + 0.02, yb + 0.012, zb + 0.012], [x + 0.02, ya + 0.012, za + 0.012], [x - 0.02, ya + 0.012, za + 0.012], tin, 0.72); } } // 一條一條的摺縫
    const m = 18; for (let i = 0; i < m; i++) { const s = (x1 - x0) / m, u = x0 + s * i, z1 = 1.235; fan(A, [[u, 2.64], [u + s * 0.5, 2.58], [u + s, 2.64], [u + s, 2.74], [u, 2.74]].map(([p, q]) => G.p(p, q, z1)), C('#8b949c'), 0.95); } // 下緣一圈荷葉邊
  }
  // ---- 東邊：鐵花門、灰門框、三角門楣
  {
    const a = dE.x0, b = dE.x1, h = dE.y1, z = -0.35, c = (a + b) / 2; pediment(G, c, 3.5, 3.46, 0.2, 3.1);
    for (const x of [a - 0.17, b]) G.box(P, x, x + 0.17, LO, h, 0, 0.07, grey, 'flr'); G.box(P, a - 0.17, b + 0.17, h, h + 0.13, 0, 0.09, grey, 'flrtd');
    panel(Q, G, a, b, LO, h, z, null, C('#15181a')); G.box(P, a, b, LO, 0.08, z, 0, shade(white, 0.72), 'ft');
    for (const [p, q] of [[a, a + 0.86], [b - 0.86, b]]) panel(Q, G, p, q, 0.08, 1.0, z + 0.03, null, C('#a9adab'));      // 兩邊下半截的白鐵板
    const zb = -0.13; for (const x of [a, a + 0.9, c, b - 0.9, b]) G.box(Q, x - 0.035, x + 0.035, 0.08, h, zb, zb + 0.06, iron, 'flr', 0); for (const y of [0.12, 1.04, 1.16, 2.3, h - 0.06]) G.box(Q, a, b, y, y + 0.045, zb, zb + 0.05, iron, 'ft', 0);
    for (let i = 1; i < 24; i++) { const x = a + (b - a) * i / 24; panel(n, G, x - 0.012, x + 0.012, 0.1, h, zb + 0.02, null, iron); }
    for (const x of [a + 0.45, a + 1.18, b - 1.18, b - 0.45]) for (const y of [0.62, 1.75]) { const r = 0.085; fan(n, [[r, 0], [0, r], [-r, 0], [0, -r]].map(([u, v]) => G.p(x + u, y + v, zb + 0.035)), C('#9a5f38')); } // 小菱形花
  }

  // ---- 中間山牆：圓圈、年份、立體字
  const word = (t, cx, y, h, z, w, col, sx = 1, gap = 0.2, both = true) => {
    const W = [...t].reduce((s, c) => s + GL[c][0] + gap, -gap) * h * sx; let x = cx - W / 2;
    for (const ch of t) {
      const [gw, ...st] = GL[ch];
      for (const s of st) {
        const q = s.map(([a, b]) => [x + a * h * sx, y + b * h]), m = q.length, cl = Math.hypot(q[0][0] - q[m - 1][0], q[0][1] - q[m - 1][1]) < 1e-3 && m > 2, d = (i, j) => { const l = Math.hypot(q[j][0] - q[i][0], q[j][1] - q[i][1]) || 1; return [(q[j][0] - q[i][0]) / l, (q[j][1] - q[i][1]) / l]; };
        const V = q.map((p, i) => { const a = i ? d(i - 1, i) : cl ? d(m - 2, m - 1) : d(0, 1), b = i < m - 1 ? d(i, i + 1) : cl ? d(0, 1) : a, k = Math.max(0.35, 1 + a[0] * b[0] + a[1] * b[1]), nx = (a[1] + b[1]) / k * w / 2, ny = -(a[0] + b[0]) / k * w / 2, e = cl ? 0 : i === 0 ? -w / 2 : i === m - 1 ? w / 2 : 0; return [[p[0] + nx + a[0] * e, p[1] + ny + a[1] * e], [p[0] - nx + a[0] * e, p[1] - ny + a[1] * e]]; });
        for (let i = 0; i < m - 1; i++) {
          const [a, b] = V[i], [c, e] = V[i + 1], f = (p, zz) => G.p(p[0], p[1], zz); fan(P, [f(a, z), f(c, z), f(e, z), f(b, z)], col);
          if (both) { fan(np, [f(a, 0), f(c, 0), f(c, z), f(a, z)], col, 0.6); fan(np, [f(e, 0), f(b, 0), f(b, z), f(e, z)], col, 0.75); }
        }
      }
      x += (gw + gap) * h * sx;
    }
  };
  word('SARAWAK STEAMSHIP CO., LTD.', 20.9, 8.1, 0.44, 0.06, 0.088, paint('#7f8487', 1.3), 0.76, 0.3);
  {
    const cx = 20.9, cy = 9.55, M = 20, R = [[0.44, 0.02], [0.47, 0.1], [0.62, 0.1], [0.66, 0.0]]; // [半徑, 凸出]
    for (let j = 0; j < 3; j++) for (let i = 0; i < M; i++) {
      const p = (r, k) => { const t = k / M * Math.PI * 2; return G.p(cx + Math.cos(t) * r[0], cy + Math.sin(t) * r[0], r[1]); }, a = R[j], b = R[j + 1];
      fan(j === 1 ? P : np, [p(b, i), p(b, i + 1), p(a, i + 1), p(a, i)], grey, j === 1 ? 1 : 0.8);
    }
    G.box(np, cx - 0.16, cx + 0.16, cy + 0.6, cy + 0.74, 0, 0.13, grey, 'flrtd');
    word('A.D', cx, cy + 0.07, 0.17, 0.03, 0.042, greyD, 1, 0.34, false); word('1930', cx, cy - 0.24, 0.2, 0.03, 0.045, greyD, 1, 0.24, false);
    for (const s of [-1, 1]) { // 三角形的細框線
      const a = cx + (s < 0 ? -2.05 : 0.72), b = cx + (s < 0 ? -0.72 : 2.05); flat(np, G, a, b, 9.02, 9.06, 0.025, shade(grey, 1.05));
    }
  }

  // ================================================================ 屋頂：每座兩片斜坡、前後山牆的封簷板、簷下、屋脊壓瓦
  const ZF = Z0 + 0.5, ZR = ZB - 0.4, th = 0.17;
  const slope = (h, s) => { // s = -1 左坡、+1 右坡
    const xe = s < 0 ? h.x0 - h.ol : h.x1 + h.or, ye = top(h, xe), k = Math.hypot(xe - h.ax, h.ay - ye) / 2.4, d = (ZF - ZR) / 2.4;
    const q = s < 0 ? [[xe, ye, ZR], [xe, ye, ZF], [h.ax, h.ay, ZF], [h.ax, h.ay, ZR]] : [[xe, ye, ZF], [xe, ye, ZR], [h.ax, h.ay, ZR], [h.ax, h.ay, ZF]];
    fan(T, q.map((p) => F.p(...p)), roofC, s < 0 ? 1 : 0.95, [[0, 0], [d, 0], [d, k], [0, k]]);
    for (const [z, zi] of [[ZF, Z0], [ZR, ZB]]) { // 封簷板（正面看到的那條厚邊）、簷下
      const f = z === ZF, a = [xe, ye], b = [h.ax, h.ay], l = s < 0 ? a : b, r = s < 0 ? b : a, o = [[l[0], l[1] - th], [r[0], r[1] - th], [r[0], r[1]], [l[0], l[1]]].map(([x, y]) => F.p(x, y, z)), i2 = [[l[0], l[1] - th, z], [l[0], l[1] - th, zi], [r[0], r[1] - th, zi], [r[0], r[1] - th, z]].map((p) => F.p(...p));
      fan(P, f ? o : o.reverse(), wood); fan(P, f ? i2 : i2.reverse(), wood, 0.6);
    }
    if (s < 0 ? h.ol : h.or) { // 屋簷：簷口板、簷下
      const xi = s < 0 ? h.x0 : h.x1, yi = top(h, xi), e = [[xe, ye - th, s < 0 ? ZR : ZF], [xe, ye - th, s < 0 ? ZF : ZR], [xe, ye, s < 0 ? ZF : ZR], [xe, ye, s < 0 ? ZR : ZF]], u = [[xe, ye - th, Z0], [xe, ye - th, ZB], [xi, yi - th, ZB], [xi, yi - th, Z0]];
      fan(P, e.map((p) => F.p(...p)), wood, 0.9); fan(P, (s < 0 ? u : u.reverse()).map((p) => F.p(...p)), wood, 0.55);
    }
    const len = Math.abs(xe - h.ax), m = Math.round(len / 1.15); // 山牆簷下一根一根的托木
    for (let i = 1; i < m; i++) { const x = h.ax + s * len * i / m, y = top(h, x) - th; front.box(np, x - 0.045, x + 0.045, y - 0.15, y - 0.01, 0, 0.42, shade(wood, 0.85), 'flrd', 0); }
  };
  for (const h of H) {
    slope(h, -1); slope(h, 1);
    const z = (ZF + ZR) / 2, w = 0.2; for (const s of [-1, 1]) { const k = s < 0 ? h.sl : h.sr, q = [[h.ax + s * w, h.ay - w * k + 0.07, s < 0 ? ZR : ZF], [h.ax + s * w, h.ay - w * k + 0.07, s < 0 ? ZF : ZR], [h.ax, h.ay + 0.1, s < 0 ? ZF : ZR], [h.ax, h.ay + 0.1, s < 0 ? ZR : ZF]]; fan(Q, q.map((p) => F.p(...p)), ridge); const e = [[h.ax + s * w, h.ay - w * k, s < 0 ? ZR : ZF], [h.ax + s * w, h.ay - w * k, s < 0 ? ZF : ZR], q[1], q[0]]; fan(Q, e.map((p) => F.p(...p)), ridge, 0.7); }
    for (const [zz, f] of [[ZF, 1], [ZR, 0]]) { const c = [[h.ax - w, h.ay - w * h.sl], [h.ax + w, h.ay - w * h.sr], [h.ax + w, h.ay - w * h.sr + 0.07], [h.ax, h.ay + 0.1], [h.ax - w, h.ay - w * h.sl + 0.07]].map(([x, y]) => F.p(x, y, zz + (f ? 0.012 : -0.012))); fan(n, f ? c : c.reverse(), ridge, 0.85); }
  }

  // ================================================================ 側面
  const len = Z0 - ZB, WL = at(H[0].x0, ZB, 0, 1), ER = at(H[2].x1, Z0, 0, -1), yW = top(H[0], H[0].x0) - 0.1, yE = top(H[2], H[2].x1) - 0.1;
  { // 西側（廣場那一面，簷很低）：木門、方格窗，牆腳一道灰邊
    const hs = [2.2, 6.4, 10.6, 14.8].map((x, i) => (i % 2 ? { x0: x, x1: x + 1.9, y0: LO, y1: 2.15 } : { x0: x, x1: x + 1.9, y0: 0.95, y1: 2.15 }));
    gable(WL, 0, len, () => yW, hs, side, 0.16); hs.forEach((h, i) => { if (i % 2) { const c = (h.x0 + h.x1) / 2; panel(Q, WL, h.x0, h.x1, LO, h.y1, -0.15, null, C('#6b5b4d')); for (const x of [h.x0, c, h.x1]) WL.box(Q, x - 0.05, x + 0.05, 0, h.y1, -0.15, -0.09, C('#54473c'), 'flr', 0); for (const y of [0.1, 1.05, 2.03]) WL.box(n, h.x0, h.x1, y, y + 0.1, -0.15, -0.1, C('#54473c'), 'ft', 0); } else grid(WL, h.x0, h.x1, h.y0, h.y1, -0.14, 6, 4); });
    let a = 0; for (const [s, e] of [[hs[1].x0, hs[1].x1], [hs[3].x0, hs[3].x1], [len, len]]) { WL.box(P, a, s, LO, 0.45, 0, 0.07, grey, 'flrt'); a = e; }
  }
  { // 東側（管理處那一面）：上半截一長條通風百葉
    const hs = [1.6, 6.3, 11.0, 15.7].map((x, i) => (i === 2 ? { x0: x, x1: x + 2.4, y0: LO, y1: 2.35 } : { x0: x, x1: x + 2.4, y0: 1.2, y1: 2.35 }));
    gable(ER, 0, len, () => yE, hs, side, 0.16); hs.forEach((h, i) => { panel(Q, ER, h.x0, h.x1, h.y0, h.y1, -0.15, null, dark); const c = (h.x0 + h.x1) / 2; if (i === 2) { for (const x of [h.x0 + 0.05, c, h.x1 - 0.05]) ER.box(Q, x - 0.05, x + 0.05, 0, h.y1, -0.15, -0.08, slate, 'flr', 0); panel(Q, ER, h.x0, h.x1, 0, 1.15, -0.13, null, slate); } else for (let j = 0; j < 9; j++) ER.box(n, h.x0, h.x1, h.y0 + 0.03 + j * 0.128, h.y0 + 0.08 + j * 0.128, -0.14, -0.05, C('#c8cac6'), 'ft', 0); });
    let a = 0; for (const [s, e] of [[hs[2].x0, hs[2].x1], [len, len]]) { ER.box(P, a, s, LO, 0.45, 0, 0.07, grey, 'flrt'); a = e; }
  }
  // 中間那座高出來的兩道側牆
  const yM = top(H[1], H[1].x0) - 0.1, ML = at(H[1].x0, ZB, 0, 1), MR = at(H[1].x1, Z0, 0, -1);
  flat(P, ML, 0, len, 4.3, yM, 0, side); flat(P, MR, 0, len, 4.5, yM, 0, side);
  for (const [g, y] of [[ML, 5.55], [MR, 5.75]]) for (const x of [3.4, 9.0, 14.6]) { g.box(Q, x, x + 1.5, y, y + 0.95, 0, 0.05, frame, 'flrtd', 0); panel(Q, g, x + 0.07, x + 1.43, y + 0.07, y + 0.88, 0.068, null, dark); panel(n, g, x + 0.73, x + 0.77, y + 0.07, y + 0.88, 0.084, null, bar); panel(n, g, x + 0.07, x + 1.43, y + 0.46, y + 0.5, 0.084, null, bar); }
  MR.box(n, 1.2, 2.2, 5.45, 6.2, 0.02, 0.45, C('#b7b9b5'), 'flrtd', 0); panel(n, MR, 1.28, 2.12, 5.52, 6.12, 0.462, null, C('#6c706f')); // 冷氣室外機
  // 天溝、雨水管（兩座之間）
  for (const [x, h, d] of [[15.72, H[0], -1], [26.08, H[2], 1]]) {
    const y = top(h, x), zf = Z0 + 0.3, px = x + d * 0.02;
    G.box(Q, px - 0.17, px + 0.17, y - 0.62, y - 0.3, 0.14, 0.44, pipeD, 'flrtd', 0); cyl(Q, F, px, zf, 0.085, 0.085, -0.1, y - 0.6, pipeD, { seg: 7, m: 0 });
    for (const q of [0.9, 2.4]) G.box(n, px - 0.13, px + 0.13, q, q + 0.07, 0.13, 0.41, pipeD, 'flrtd', 0);
    const xw = x - d * 0.22; rod(n, F.p(xw, yM - 0.15, Z0 + 0.24), F.p(xw, y - 0.05, Z0 + 0.24), 0.05, 0.05, pipeW, { seg: 6 }); rod(n, F.p(xw, y - 0.05, Z0 + 0.24), F.p(px, y - 0.3, Z0 + 0.3), 0.05, 0.05, pipeW, { seg: 6 });
  }

  // ================================================================ 背面（朝河）：一樣三座山牆，簡單的門窗
  const bx = (a, b, y0, y1, d) => ({ x0: BW - b, x1: BW - a, y0, y1, d }), bh = [[bx(10.1, 12.1, 4.4, 5.4), bx(5.2, 7.2, 1.0, 2.5), bx(9.8, 12.4, LO, 2.6, 0.25)], [bx(19.9, 21.9, 5.4, 6.8), bx(19.3, 22.5, LO, 2.9, 0.25)], [bx(29.5, 31.5, 4.45, 5.55), bx(29.2, 31.8, LO, 2.6, 0.25), bx(33.8, 35.8, 1.0, 2.4)]];
  H.forEach((h, i) => {
    gable(back, BW - h.x1, BW - h.x0, (x) => top(h, BW - x) - 0.12, bh[i], side, 0.16, [BW - h.ax]);
    for (const q of bh[i]) if (q.y0 > 0) grid(back, q.x0, q.x1, q.y0, q.y1, -0.15, 6, 4); else { const c = (q.x0 + q.x1) / 2; panel(Q, back, q.x0, q.x1, LO, q.y1, -0.24, null, slate); for (const x of [q.x0 + 0.04, c, q.x1 - 0.04]) back.box(Q, x - 0.04, x + 0.04, 0, q.y1, -0.24, -0.18, shade(slate, 0.75), 'flr', 0); for (const [a, b] of [[q.x0 + 0.12, c - 0.1], [c + 0.1, q.x1 - 0.12]]) panel(n, back, a, b, 1.2, q.y1 - 0.2, -0.225, null, dark); }
    const e0 = Math.max(h.x0, i ? 0 : 4.9), e1 = Math.min(h.x1, i === 2 ? 36.2 : 99); back.box(P, BW - e1, BW - e0, BAND, BAND + 0.24, 0, 0.14, grey, 'flrtd');
    let a = BW - h.x1; const d = bh[i].find((q) => q.y0 < 0); for (const [s, e] of [[d.x0, d.x1], [BW - h.x0, 0]]) { back.box(P, a, s, LO, 0.45, 0, 0.07, grey, 'flrt'); a = e; }
  });
  for (const x of [15.95, 25.85]) back.box(P, BW - x - 0.25, BW - x + 0.25, 0.45, yM, 0, 0.1, grey, 'flr');

  // ================================================================ 碰撞：整塊實心
  site.solid(H[0].x0, H[2].x1, ZB, Z0 + 0.1, undefined, undefined, F);

  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
