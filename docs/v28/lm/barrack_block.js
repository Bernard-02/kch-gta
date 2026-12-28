// Jalan Barrack 上那棟白色長形老建築（獨立廣場西北邊，Yayasan Sarawak 大樓隔壁；地圖上沒有名字，#81997）：
// 兩層樓的白牆、中間一道腰線、屋簷下一排一組一組的小窗，黑瓦長四坡屋頂，灰色的屋脊，前後各九個、兩端各兩個的小老虎窗；東角多出一小塊、有自己的小屋頂。
// 西南端一道深藍色的圓拱棚跨過小巷，接到 Yayasan Sarawak 大樓。
// 參考：/home/claude/refs/landmarks/yayasan_sarawak_sv2.jpg 右下（驗收）、yayasan_sarawak_sv1.jpg。只有空拍：面向廣場的一樓大半被樹擋住，西北、東北面沒拍到，是推測的。
//
// 平面座標 (p, q)：p 沿面向廣場那一面（東南面）從南角往東北、q 往建築裡面（西北），公尺；原點在外框的頂點 1。
import { C, paint, shade, panel, wall, fan, rod, hipRoof, glazing, Frame } from '../lmkit.js';

export default function build(site) {
  const P = site.K('lwall'), T = site.K('tile'), A = site.K('awn'), Q = site.K('prop'), PT = site.K('parts'), np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length);
  const white = paint('#eceeec', 1.5), trim = paint('#f6f6f2', 1.6), base = paint('#b9bcba', 1.3), tile = shade(C('#252e3d'), 0.95), cap = paint('#8b949b', 1.2), side = paint('#767d83', 1.0), blue = C('#2c3f5c'), frame = C('#e9ebe9'), door = C('#5a4a3e');

  const S = [-684.7, -210.9], E1 = [-664.9, -180], len = Math.hypot(E1[0] - S[0], E1[1] - S[1]), de = (E1[0] - S[0]) / len, dn = (E1[1] - S[1]) / len;
  const R = new Frame(S[0], -S[1], de, -dn, dn, de); // x = p、z = −q（朝東南的廣場）
  const V = (p, q, y) => R.p(p, y, -q);
  const E = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = -(b[1] - a[1]) / w, nx = -tz, nz = tx, o = V(a[0], a[1], 0);
    return { w, G: new Frame(o[0], o[2], R.tx * tx + R.nx * tz, R.tz * tx + R.nz * tz, R.tx * nx + R.nx * nz, R.tz * nx + R.nz * nz) };
  };

  // ---- 尺寸
  const L = 34.7, W = 16.85, I = 0.15, L2 = 36.45, Q2 = 6.9, LO = -1.2, YS = 3.85, EV = 7.65, RISE = 4.55, OV = 0.45, SL = RISE / ((W - I) / 2); // 主體、東角那一小塊、牆腳、腰線、屋簷、屋頂高、出簷、坡度

  // ================================================================ 牆：每面給「樓上小窗的中心」「一樓的洞」
  const facade = (a, b, up, low, pil, l = 1) => { // l = 0：左邊接著同一個平面的牆，線腳不用繞過轉角
    const e = E(a, b), G = e.G, w = e.w, D = 0.22;
    const hu = up.map((c) => ({ x0: c - 0.68, x1: c + 0.68, y0: 5.15, y1: 6.35 }));
    wall(P, G, 0, w, LO, YS, low.map((h) => ({ x0: h[0] - h[1] / 2, x1: h[0] + h[1] / 2, y0: h[2], y1: h[3], arch: !!h[4] })), white, { depth: D, seg: 6 });
    wall(P, G, 0, w, YS, EV, hu, white, { depth: D });
    for (const h of hu) { for (const x of [h.x0, (h.x0 + h.x1) / 2 + 0.12]) glazing(PT, G, x, x + 0.56, h.y0, h.y1, -D, C('#c3cbcd')); G.box(P, (h.x0 + h.x1) / 2 - 0.12, (h.x0 + h.x1) / 2 + 0.12, h.y0, h.y1, -D, 0, white, 'flr'); G.box(np, h.x0 - 0.1, h.x1 + 0.1, h.y0 - 0.12, h.y0, 0, 0.09, trim, 'flrtd'); }
    for (const [c, ww, y0, y1, arch] of low) {
      if (y0 < 0.3) { panel(Q, G, c - ww / 2, c + ww / 2, LO, y1, -D, null, door); panel(n, G, c - 0.03, c + 0.03, 0, y1, -D + 0.03, null, C('#33291f')); } else glazing(PT, G, c - ww / 2, c + ww / 2, y0, y1, -D, C('#8d979b'));
      if (y0 > 0.3) G.box(np, c - ww / 2 - 0.12, c + ww / 2 + 0.12, y0 - 0.14, y0, 0, 0.1, trim, 'flrtd'); if (!arch) G.box(np, c - ww / 2 - 0.12, c + ww / 2 + 0.12, y1, y1 + 0.16, 0, 0.1, trim, 'flrtd');
    }
    const f = l ? 'fltd' : 'ftd'; G.box(P, -0.12 * l, w, YS - 0.1, YS + 0.28, 0, 0.12, trim, f); G.box(P, -0.1 * l, w, 6.85, 7.05, 0, 0.1, trim, f); G.box(P, -0.24 * l, w, 7.3, EV + 0.02, 0, 0.24, trim, f); { let x = -0.07 * l; for (const d of [...low.filter((h) => h[2] < 0.3), [w, 0]]) { G.box(P, x, d[0] - d[1] / 2, LO, 0.55, 0, 0.07, base, x > 0 || l ? (d[1] ? 'flrt' : 'flt') : 'ft'); x = d[0] + d[1] / 2; } } // 腰線、簷口線、牆腳
    for (const x of pil) { G.box(P, x - 0.24, x + 0.24, 0.55, YS - 0.1, 0, 0.14, trim, 'flr'); G.box(P, x - 0.24, x + 0.24, YS + 0.28, 6.85, 0, 0.14, trim, 'flr'); }
    return e;
  };
  const C1 = [L, I], C2 = [L, Q2];
  facade([I, I], [L, I], [1.7, 3.8, 6.6, 8.7, 11.6, 13.6, 15.6, 17.6, 19.4, 22, 24, 26, 28, 30, 33.1], [[2, 2, LO, 3.1, 1], [7.4, 1.5, 1, 2.5], [12.3, 1.7, 1, 2.5], [16.8, 1.7, 1, 2.5], [19.2, 1.1, 1, 2.5], [23.4, 1.7, 1, 2.5], [28.3, 1.7, 1, 2.5], [33.1, 1.7, LO, 2.9, 1]], [0.4, 10.1, 20.7, 31.5]); // 東南面（朝廣場）
  facade([I, W], [I, I], [2.2, 4, 5.8, 9, 11, 13.6, 15.2], [[3, 1.4, 1, 2.4], [5, 1.1, 1, 2.4], [8.7, 2, LO, 2.7], [14, 1.5, 1, 2.4]], [0.35, 7.4, 12.3, 16.35]);                                             // 西南面（朝 Yayasan 大樓）
  facade([L, W], [I, W], Array.from({ length: 12 }, (_, i) => 1.9 + i * 2.8), [[4, 1.6, 1, 2.5], [9.6, 1.6, 1, 2.5], [15.2, 1.6, LO, 2.6], [20.8, 1.6, 1, 2.5], [26.4, 1.6, 1, 2.5], [31.8, 1.6, 1, 2.5]], [0.4, 11.5, 23, 34]);   // 西北面（後面，推測）
  facade([L, Q2], [L, W], [1.6, 4, 6.4, 8.6], [[3, 1.6, LO, 2.9, 1], [7.4, 1.6, 1, 2.5]], [9.5]);                                                                                                                             // 東北面
  facade([L, I], [L2, I], [], [], [], 0); facade([L2, I], [L2, Q2], [1.8, 4.9], [[3.3, 1.9, LO, 3, 1]], [0.4, 6.3]); facade([L2, Q2], [L, Q2], [], [], []);                                                                       // 東角凸出來的那一小塊

  // ================================================================ 屋頂
  hipRoof(T, R, I, L, -W, -I, EV, RISE, OV, tile, { SB: P, soffit: trim, fascia: shade(cap, 0.8) });
  const hw = (W - I) / 2, qm = (W + I) / 2, top = EV + RISE, ye = EV - OV * SL, ridge = (a, b, r = 0.2) => rod(P, V(...a), V(...b), r, r, cap, { seg: 5 });
  const RA = [I + hw, qm, top + 0.03], RB = [L - hw, qm, top + 0.03]; ridge(RA, RB, 0.24);
  for (const [c, m] of [[[I - OV, I - OV], RA], [[I - OV, W + OV], RA], [[L + OV, I - OV], RB], [[L + OV, W + OV], RB]]) ridge([c[0], c[1], ye + 0.03], m);
  { // 東角的小屋頂：矮一截的四坡，插進大屋頂裡
    const a = I - OV, b = Q2 + OV, x1 = L2 + OV, qc = (a + b) / 2, h = (b - a) / 2, y1 = ye + h * SL, xr = x1 - h, xb = (y) => L + OV - (y - ye) / SL, uv = (p, u) => [u / 2.4, p[2] / 1.2], f = (l, k, i) => fan(T, l.map((p) => V(...p)), tile, k, l.map((p) => uv(p, p[i])));
    f([[xb(ye) - 0.3, a, ye], [x1, a, ye], [xr, qc, y1], [xb(y1) - 0.3, qc, y1]], 1, 0); f([[x1, b, ye], [xb(ye) - 0.3, b, ye], [xb(y1) - 0.3, qc, y1], [xr, qc, y1]], 0.86, 0); f([[x1, a, ye], [x1, b, ye], [xr, qc, y1]], 0.93, 1);
    ridge([xb(y1) - 0.2, qc, y1 + 0.03], [xr, qc, y1 + 0.03], 0.12); for (const c of [a, b]) ridge([x1, c, ye + 0.03], [xr, qc, y1 + 0.03], 0.1);
    for (const [p, q] of [[[L - 0.2, a], [x1, a]], [[x1, a], [x1, b]], [[x1, b], [L - 0.2, b]]]) { const e = E(p, q); panel(P, e.G, 0, e.w, ye - 0.16, ye, 0, null, shade(cap, 0.8)); } fan(P, [V(L, a, ye - 0.01), V(L, b, ye - 0.01), V(x1, b, ye - 0.01), V(x1, a, ye - 0.01)], trim, 0.62);
  }
  const dormer = (o, far) => { // 老虎窗：o 給「沿屋簷的位置、離牆多遠 → (p, q)」。白灰色的百葉正面、灰脊、深色的小屋面
    const w = 0.62, d0 = 1.15, yb = EV + d0 * SL - 0.05, y1 = yb + 0.95, y2 = yb + 1.6, d1 = (y1 - EV) / SL, d2 = (y2 - EV) / SL, g = (x, d, y) => { const c = o(x, d); return V(c[0], c[1], y); }, z = 0.2, ov = 0.16, B = far ? np : P;
    fan(B, [g(-w, d0, yb), g(w, d0, yb), g(w, d0, y1), g(0, d0, y2), g(-w, d0, y1)], cap, 1.05); const k = g(-w + 0.14, d0 - 0.02, yb + 0.2); fan(n, [k, g(w - 0.14, d0 - 0.02, yb + 0.2), g(w - 0.14, d0 - 0.02, y1), g(-w + 0.14, d0 - 0.02, y1)], shade(cap, 0.45));
    for (let i = 0; i < 2; i++) fan(n, [g(-w + 0.14, d0 - 0.05, yb + 0.28 + i * 0.36), g(w - 0.14, d0 - 0.05, yb + 0.28 + i * 0.36), g(w - 0.14, d0 - 0.05, yb + 0.46 + i * 0.36), g(-w + 0.14, d0 - 0.05, yb + 0.46 + i * 0.36)], cap, 0.95);
    fan(P, [g(-w, d1, y1), g(-w, d0, yb), g(-w, d0, y1)], side); fan(P, [g(w, d0, yb), g(w, d1, y1), g(w, d0, y1)], side);
    const e = w + ov, yo = y1 - ov * (y2 - y1) / w, dO = (yo - EV) / SL, uv = [[0, 0], [1, 0], [1, 0.4], [0, 0.4]]; fan(T, [g(-e, dO, yo), g(-e, d0 - z, yo), g(0, d0 - z, y2), g(0, d2, y2)], tile, 1.15, uv); fan(T, [g(e, d0 - z, yo), g(e, dO, yo), g(0, d2, y2), g(0, d0 - z, y2)], tile, 1.15, uv);
    rod(P, g(0, d0 - z - 0.02, y2 + 0.02), g(0, d2 + 0.1, y2 + 0.02), 0.15, 0.15, cap, { seg: 4 });
  };
  for (let i = 0; i < 9; i++) { dormer((x, d) => [4.9 + i * 3.1 + x, I + d]); dormer((x, d) => [4.9 + i * 3.1 - x, W - d]); }
  for (const c of [6.4, 9.9]) { dormer((x, d) => [I + d, c - x]); dormer((x, d) => [L - d, c + 1 + x]); }
  for (const p of [4, 9.6, 15.2, 20.8, 26.4, 32]) R.box(n, p - 0.12, p + 0.12, EV - 0.1, EV + 0.38, OV - 0.42, OV - 0.18, trim, 'fblrt', 0); for (const q of [5, 11]) R.box(n, I - OV + 0.1, I - OV + 0.34, EV - 0.1, EV + 0.38, -q - 0.12, -q + 0.12, trim, 'fblrt', 0); // 簷口的小白柱頭

  { // 跨過小巷的深藍色圓拱棚（接到 Yayasan Sarawak 大樓的牆）
    const q0 = 5.2, q1 = 11.2, y0 = 3.45, h = 1.75, M = 7, far = (q) => -7.95 - (q / 17) * 1.35, p = (i, x) => { const a = Math.PI * (1 - i / M), q = (q0 + q1) / 2 + (q1 - q0) / 2 * Math.cos(a); return V(x === null ? far(q) : x, q, y0 + h * Math.sin(a)); };
    for (let i = 0; i < M; i++) { fan(A, [p(i, null), p(i + 1, null), p(i + 1, I), p(i, I)], blue, 1.1); for (const x of [-7.4, -5, -2.6, -0.2]) rod(n, p(i, x), p(i + 1, x), 0.05, 0.05, frame, { seg: 3 }); }
    for (const q of [q0, q1]) rod(P, V(far(q), q, y0), V(I, q, y0), 0.08, 0.08, cap, { seg: 4 });
  }

  site.solid(I, L, -W, -I, undefined, undefined, R); site.solid(L, L2, -Q2, -I, undefined, undefined, R);
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
