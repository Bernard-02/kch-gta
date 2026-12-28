// Jalan Tunku Abdul Rahman 路口左前方那一長排四層樓的店屋（地圖上沒有名字，#97952，60 多公尺長）：
//   最東邊兩間是 Atmosferah 餐廳——2026 年從一樓到頂整段漆成萊姆綠（南面、切角、東面、背面的東段都是），兩條黑底綠字的招牌帶，二樓轉角是露台，一樓是開放的用餐區；
//   往西五、六間是沒整修的白色水泥樓：一格一格的方窗、發黑的水漬、樓下一間一間的店；最西端是包著淺藍玻璃的銀行。
// 參考（只當參考）：/home/claude/refs/abell/ab_97952_*.jpg、ab_road_tar_e.jpg（2026 的顏色）、ab_13545_s_west.jpg 左邊（東面）、
//   refs/landmarks/tun_jugah_lanes_user.png（西端）、centrepoint_sv3.jpg 左邊（背面）。推測的：背面西半段的窗、一樓店裡、屋頂上的鐵皮屋只看得到一角。
// 平面座標 S：x 沿朝馬路的南面由西往東（0～64）、z 朝外；樓上的牆退在外框裡面 1.25 公尺（z = 0），雨篷和招牌才不會超出去。
import { C, paint, shade, wall, panel, cyl, disc, fan, rod, curtainUV, partUV, PARTS, Frame } from '../lmkit.js';

// ---------------------------------------------------------------- 路口這幾棟共用的零件（meritin_hotel.js、chung_hing.js 也用）
export function tools(site, seed = 11) {
  const W = site.K('lwall'), O = site.K('plaster'), Q = site.K('prop'), GL = site.K('glass'), L = site.K('parts'), S = site.K('lsign'), A = site.K('awn'), FT = site.K('floor'), nq = site.N('prop'), nw = site.N('lwall'), na = site.N('awn');
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const T = (p) => [p[0] / 3, p[1] / 3];
  // 兩個資料座標的點（從外面看左 → 右）之間的一道牆：G 牆面座標、w 長度、at(x, z) → 資料座標
  const ed = (a, b) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / w, (b[1] - a[1]) / w], n = [t[1], -t[0]]; return { a, b, w, t, n, G: new Frame(a[0], -a[1], t[0], -t[1], n[0], -n[1]), at: (x, z) => [a[0] + t[0] * x + n[0] * z, a[1] + t[1] * x + n[1] * z] }; };
  const cross = (e, dz, f, fz) => { const p = e.at(0, dz), q = f.at(0, fz), d = e.t[0] * f.t[1] - e.t[1] * f.t[0], s = ((q[0] - p[0]) * f.t[1] - (q[1] - p[1]) * f.t[0]) / d; return [p[0] + e.t[0] * s, p[1] + e.t[1] * s]; }; // 兩道牆線（各往外移一點）的交點
  const flat = (B, pts, y, col, k = 1, up = true) => { const q = up ? pts : [...pts].reverse(); fan(B, q.map((p) => [p[0], y, -p[1]]), col, k, q.map(T)); };        // 水平面（pts 逆時針）
  // 雨水漬：上緣黑、往下一道一道長短不一地淡掉；dk 越小越黑
  const drips = (G, x0, x1, y0, y1, z, col, dk = 0.45, step = 0.55, B = O) => {
    const n = Math.max(1, Math.round((x1 - x0) / step)), g = (x1 - x0) / n, v = Array.from({ length: n + 1 }, () => [dk + (1 - dk) * 0.75 * rnd() ** 2, y1 - (y1 - y0) * (0.2 + 0.7 * rnd())]);
    for (let i = 0; i < n; i++) { const a = x0 + g * i, b = a + g, [ka, ya] = v[i], [kb, yb] = v[i + 1];
      fan(B, [G.p(a, ya, z), G.p(b, yb, z), G.p(b, y1, z), G.p(a, y1, z)], col, [0.97, 0.97, kb, ka], [T([a, ya]), T([b, yb]), T([b, y1]), T([a, y1])]);
      fan(B, [G.p(a, y0, z), G.p(b, y0, z), G.p(b, yb, z), G.p(a, ya, z)], col, [1, 1, 0.97, 0.97], [T([a, y0]), T([b, y0]), T([b, yb]), T([a, ya])]); }
  };
  // 一扇窗：底下一片框的顏色、前面一片一片玻璃。n 幾片、tr 上面氣窗從多高開始（0～1，0 = 沒有）
  const win = (G, x0, x1, y0, y1, z, col, n = 2, tr = 0, fr = C('#e2e6e5'), t = 0.055) => {
    panel(Q, G, x0, x1, y0, y1, z, null, fr); const g = (x1 - x0 - t) / n, ys = tr ? [[y0 + t, y0 + (y1 - y0) * tr - t / 2], [y0 + (y1 - y0) * tr + t / 2, y1 - t]] : [[y0 + t, y1 - t]];
    for (let i = 0; i < n; i++) for (const [a, b] of ys) panel(GL, G, x0 + t + g * i, x0 + g * (i + 1), a, b, z + 0.016, null, col);
  };
  const acu = (G, x, y, z = 0, B = nq) => { G.box(B, x, x + 0.85, y, y + 0.58, z + 0.06, z + 0.4, C('#dcdcd6'), 'flrtd', 0); disc(nq, G, x + 0.32, y + 0.29, 0.21, z + 0.412, C('#4a4f52'), { seg: 7 }); G.box(nq, x + 0.05, x + 0.8, y - 0.06, y, z, z + 0.36, C('#83878a'), 'fd', 0); }; // 冷氣室外機
  const shutter = (G, a, b, y0, y1, z, col, n = 7) => { const h = (y1 - y0) / n; panel(Q, G, a, b, y0, y1, z, null, col, 0.6); for (let i = 0; i < n; i++) { const y = y0 + h * i; fan(Q, [G.p(a, y, z + 0.07), G.p(b, y, z + 0.07), G.p(b, y + h, z + 0.02), G.p(a, y + h, z + 0.02)], col, 1 - (i % 2) * 0.1); } }; // 鐵捲門
  const gate = (G, a, b, y0, y1, z, col = C('#8d9090')) => { const n = Math.max(1, Math.round((b - a) / 1.1)); panel(Q, G, a, b, y0, y1, z - 0.03, null, C('#1e2021')); for (let i = 0; i < n; i++) panel(L, G, a + (b - a) * i / n, a + (b - a) * (i + 1) / n, y0, y1, z, partUV(PARTS.GATE), col); }; // 摺疊鐵門
  // 浪板雨篷：牆上（高 yw、z0）斜到外面（低 yo、z1），一條一條的浪
  const awning = (G, x0, x1, yw, yo, z0, z1, col, step = 0.3) => { const n = Math.round((x1 - x0) / step), g = (x1 - x0) / n; for (let i = 0; i < n; i++) { const a = x0 + g * i; fan(A, [G.p(a, yo, z1), G.p(a + g, yo, z1), G.p(a + g, yw, z0), G.p(a, yw, z0)], col, (i % 2 ? 1.1 : 0.82) * (0.92 + 0.12 * rnd())); } };
  const art = (kit, w, h, bg, items) => kit.art(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'center'; for (const [t, x, y, s, col, max = 0.9, f = 'sans', sx = 1.5] of items) { g.fillStyle = col; g.save(); g.font = `700 ${H * s}px ${f === 'cjk' ? '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", serif' : f === 'serif' ? 'Georgia, "Times New Roman", "Noto Serif", serif' : '"Barlow Condensed", "Arial Narrow", sans-serif'}`; g.translate(W * x, H * y); g.scale(Math.min(sx, W * max / g.measureText(t).width), 1); g.fillText(t, 0, 0); g.restore(); } }); // items：[字, x, y, 字高, 顏色, 最寬佔幾成, 字體, 最多拉寬幾倍]
  const board = (G, x0, x1, y0, y1, z0, z1, uv, edge) => { G.box(Q, x0, x1, y0, y1, z0, z1, C(edge), uv ? 'lrtd' : 'flrtd', 0); if (uv) panel(S, G, x0, x1, y0, y1, z1, uv); };
  const plant = (G, x, z, h, pot = C('#a8674a'), leaf = C('#4f7a3a'), y = 0.14) => { cyl(nq, G, x, z, 0.15, 0.22, y, y + 0.36, pot, { seg: 6, m: 0 }); for (let k = 0; k < 8; k++) { const a = k * 2.4 + x, r = 0.12 + 0.3 * rnd(), t = y + 0.3 + h * (0.45 + 0.55 * rnd()), c = Math.cos(a), s = Math.sin(a); fan(na, [G.p(x - s * 0.07, y + 0.3, z + c * 0.07), G.p(x + s * 0.07, y + 0.3, z - c * 0.07), G.p(x + c * r + s * 0.09, t, z + s * r - c * 0.09), G.p(x + c * r * 1.3, t + 0.12, z + s * r * 1.3)], leaf, 0.7 + 0.5 * rnd()); } };
  const bush = (G, x, z, h, pot = C('#6d6a66'), leaf = C('#4c7a36')) => { cyl(nq, G, x, z, 0.2, 0.3, 0.14, 0.6, pot, { seg: 8, m: 0 }); for (const [y0, y1, r0, r1] of [[0.26, 0.58, 0.24, 0.36], [0.58, 1, 0.36, 0.12]]) cyl(Q, G, x, z, r0, r1, y0 * h, y1 * h, leaf, { seg: 7, m: 0, k0: 0.6, k1: 0.95, top: y1 === 1 }); for (let k = 0; k < 28; k++) { const a = k * 2.4, y = h * (0.3 + k * 0.024), r = 0.37 - 0.0085 * k, c = Math.cos(a), s = Math.sin(a); fan(na, [G.p(x + c * r - s * 0.09, y, z + s * r + c * 0.09), G.p(x + c * r + s * 0.09, y, z + s * r - c * 0.09), G.p(x + c * (r + 0.13), y + 0.24, z + s * (r + 0.13))], leaf, 0.8 + 0.7 * rnd()); } }; // 修剪過的盆栽
  const table = (G, x, z, seat = C('#2b2523'), n = 3) => { cyl(nq, G, x, z, 0.45, 0.45, 0.86, 0.9, C('#d9d2c4'), { seg: 7, m: 0, top: true }); G.box(nq, x - 0.05, x + 0.05, 0.14, 0.86, z - 0.05, z + 0.05, C('#3a3a3a'), 'flr', 0); for (let k = 0; k < n; k++) { const t = 0.5 + k * 6.283 / n, cx = x + Math.cos(t) * 0.72, cz = z + Math.sin(t) * 0.55; G.box(nq, cx - 0.19, cx + 0.19, 0.14, 0.58, cz - 0.19, cz + 0.19, seat, 'flrt', 0, 0.8); G.box(nq, cx - 0.2, cx + 0.2, 0.58, 1.02, cz + (cz > z ? 0.16 : -0.2), cz + (cz > z ? 0.2 : -0.16), seat, 'fb', 0); } };
  return { W, O, Q, GL, L, S, A, FT, nq, nw, na, rnd, ed, cross, flat, drips, win, acu, shutter, gate, awning, art, board, plant, bush, table };
}

export default function build(site, kit) {
  const t = tools(site, 11), { W, O, Q, GL, S, A, FT, nq, nw, rnd, ed, cross, flat, drips, win, acu, shutter, gate, awning, board, plant, table } = t, CW = site.K('curtain');
  const V = [[499.2, -210.7], [495.2, -211], [488.9, -224.2], [489.8, -226.5], [547.1, -255.8], [549.8, -256], [555.1, -240.4], [553.4, -236.7]];
  // ---- 平面（樓上的牆線）
  const s = ed(V[3], V[4]), e0 = ed(V[5], V[6]), n0 = ed(V[7], V[0]), w0 = ed(V[1], V[2]), XA = 62, SM = 49.5, PB = 6.45, XG = SM - PB * 6; // XA 切角開始、SM 萊姆綠的西緣、PB 一間寬、XG 銀行玻璃的東緣
  const FS = ed(s.at(0, -1.25), s.at(1, -1.25)), G = FS.G, pA = FS.at(XA, 0), pB = e0.at(7.2, -0.35), pC = cross(e0, -0.35, ed(V[6], V[7]), -0.1), pD = cross(ed(V[6], V[7]), -0.1, n0, -0.45), pN = n0.at(n0.w - 1.2, -0.45), pW = w0.at(0.5, -0.1), pS = cross(w0, -0.1, FS, 0);
  const ch = ed(pA, pB), ea = ed(pB, pC), eb = ed(pC, pD), no = ed(pD, pN), nw2 = ed(pN, pW), we = ed(pW, pS), x0 = (pS[0] - FS.a[0]) * FS.t[0] + (pS[1] - FS.a[1]) * FS.t[1];
  // ---- 高度
  const FL = 0.14, HC = 3.75, S1 = [4.05, 5], S2 = [6.78, 8.08], F2 = [5.05, 6.75], F3 = [8.35, 9.75], F4 = [11.4, 12.8], TOP = 14.9, RF = 13.95;
  // ---- 顏色
  const white = paint('#dfe0de', 1.42), clean = paint('#eeefef', 1.52), lime = paint('#98db3f', 1.42), limeD = shade(lime, 0.82), ledge = paint('#c6c7c4', 1.3), rear = paint('#d2d2ce', 1.32);
  const pane = C('#3b454a'), paneL = C('#6f8587'), dark = C('#1f2322'), black = '#222825', green = '#83cc33', blue = C('#7fb0c6'), bankB = C('#1f56a8'), slat = C('#8a6242'), zinc = C('#8f989b');

  // ================================================================ 三、四樓的方窗（南面）
  const facade = (e, x0, x1, n, col, wd, o = {}) => { // 兩層、每層 n 扇
    const g = (x1 - x0) / n, y0 = o.y0 ?? S2[1] - 0.05;
    for (const [q, a, b] of [[F3, y0, 10.5], [F4, 10.5, TOP]]) {
      const hs = Array.from({ length: n }, (_, i) => ({ x0: x0 + g * (i + 0.5) - wd / 2, x1: x0 + g * (i + 0.5) + wd / 2, y0: q[0], y1: q[1] }));
      wall(W, e.G, x0, x1, a, b, hs, col, { depth: 0.24, m: o.lime ? 300 : 3 });
      for (const h of hs) win(e.G, h.x0, h.x1, h.y0, h.y1, -0.23, rnd() < 0.2 ? paneL : pane, 2, 0.72, C('#d3d6d5'));
      e.G.box(O, x0, x1, q[0] - 0.12, q[0] - 0.02, 0, 0.13, o.lime ? limeD : ledge, 'ftd', 3, o.lime ? 1 : 0.85); e.G.box(nw, x0, x1, q[1] + 0.06, q[1] + 0.2, 0, 0.2, col, 'ftd', 3, 0.95); // 窗台線、窗楣
      if (!o.lime) { drips(e.G, x0, x1, q[0] - 1.05, q[0] - 0.12, 0.013, col, 0.5, 1.05); if (q === F4) drips(e.G, x0, x1, 13.05, TOP, 0.013, col, 0.2, 0.8); }
    }
  };
  facade(FS, XG, SM, 18, white, 1.42); facade(FS, SM, XA - 0.35, 6, lime, 1.45, { lime: 1 }); wall(W, G, XA - 0.35, XA, S2[1] - 0.05, TOP, [], lime, { m: 300 });
  for (let i = 0; i <= 6; i++) G.box(W, XG + PB * i - 0.13, XG + PB * i + 0.13, HC, TOP + 0.12, 0, 0.2, i === 6 ? lime : white, 'flrt', 3, 0.97);        // 一間一根的壁柱
  for (const [x, y] of [[13.2, 9.95], [18.9, 10.0], [27.4, 9.9], [33.6, 10.0], [40.2, 9.9], [22.5, 7.0], [46.6, 9.95], [59.6, 10.0]]) acu(G, x, y, 0.14, y > 9.92 ? nq : Q);
  // 切角：整面素的萊姆綠；東面：三扇窗；東北那一小段
  wall(W, ch.G, 0, ch.w, S2[1] - 0.05, TOP, [], lime, { m: 300 }); facade(ea, 0.5, ea.w - 0.4, 3, lime, 2.0, { lime: 1 }); for (const [a, b] of [[0, 0.5], [ea.w - 0.4, ea.w]]) wall(W, ea.G, a, b, S2[1] - 0.05, TOP, [], lime, { m: 300 }); wall(W, eb.G, 0, eb.w, -1, TOP, [], lime, { m: 300 });
  acu(ea.G, 3.0, 9.85, 0.14, Q); acu(ea.G, 6.1, 9.85, 0.14, Q); acu(ea.G, 3.0, 13.0, 0.05); for (const y of [10.55]) ch.G.box(nw, 0, ch.w, y, y + 0.03, 0, 0.015, limeD, 'f');

  // ================================================================ Atmosferah：兩條黑色招牌帶、二樓露台
  const uvA = t.art(kit, 640, 62, black, [['ATMOSFERAH RESTAURANT 3', 0.46, 0.54, 0.74, green, 0.7], ['24', 0.905, 0.36, 0.56, green, 0.07], ['HOURS', 0.905, 0.79, 0.32, green, 0.08]]), uvC = t.art(kit, 176, 70, black, [['ATMOSFERAH', 0.5, 0.38, 0.52, green, 0.86], ['RESTAURANT', 0.5, 0.78, 0.3, green, 0.6]]);
  const du = uvA[2] - uvA[0], blank = [uvA[0] + du * 0.01, uvA[1] + 0.002, uvA[0] + du * 0.05, uvA[3] - 0.002];
  const Z2 = 0.3, eB = ed(cross(FS, Z2, ch, Z2), cross(ch, Z2, ea, 0.2)), eA = ed(FS.at(SM, Z2), eB.a), eE = ed(eB.b, ea.at(ea.w, 0.2));
  for (const [[y0, y1], w] of [[S1, 0.85], [S2, 1]]) {
    panel(S, eA.G, 0, eA.w, y0, y1, 0, uvA);
    for (const e of [eB, eE]) { const m = e.w * 0.52, h = 1.35 * w + 0.35; panel(S, e.G, 0, m - h, y0, y1, 0, blank); panel(S, e.G, m - h, m + h, y0, y1, 0, uvC); panel(S, e.G, m + h, e.w, y0, y1, 0, blank); }
    for (const e of [eA, eB, eE]) { e.G.box(Q, 0, e.w, y1, y1 + 0.04, -0.35, 0.02, C('#b9bdbb'), 'ft', 0); e.G.box(Q, 0, e.w, y0 - 0.04, y0, -0.35, 0.02, C('#b9bdbb'), 'fd', 0); } eA.G.box(Q, 0, 0.02, y0, y1, -0.35, 0, dark, 'l', 0); eE.G.box(Q, eE.w - 0.02, eE.w, y0, y1, -0.25, 0, dark, 'r', 0);
  }
  { // 二樓：西半是玻璃、東半和切角是露台（黃色天花板、裡面的牆、欄杆、一根一根萊姆綠的柱子）
    const xt = 56, xc = 5.1, dp = 3, y0 = S1[1] - 0.05, y1 = S2[0], I1 = FS.at(xt, -dp), J = cross(FS, -dp, ch, -dp), I2 = ch.at(xc, -dp), a = FS.at(xt, 0), c = ch.at(xc, 0), cream = paint('#d9c9a0', 1.1);
    win(G, SM, xt, y0, y1, -0.1, paneL, 6, 0.7, C('#3a3f40')); for (const [p, q, k] of [[a, I1, 0.75], [I1, J, 0.8], [J, I2, 0.75], [I2, c, 0.7]]) { const e = ed(p, q); wall(W, e.G, 0, e.w, y0, y1, [], cream, { k }); }
    flat(W, [a, pA, c, I2, J, I1], y1 - 0.01, paint('#d8ab3c', 1.1), 0.8, false); flat(W, [a, pA, c, I2, J, I1], y0 + 0.02, C('#a8a49a'), 0.8);
    const b1 = ed(I1, J).G; b1.box(nq, 1.2, 2.4, 5.7, 6.35, 0, 0.06, C('#7a3524'), 'flrtd', 0); b1.box(nq, 3.2, 4.1, 5.0, 6.7, 0, 0.05, C('#5b4030'), 'flrt', 0);
    for (const [e, xs] of [[FS, [xt, XA - 0.02]], [ch, [0.02, xc - 0.18]]]) { const [p, q] = xs, m = Math.round((q - p) / 0.55); e.G.box(Q, p, q, 5.78, 5.84, -0.1, -0.05, zinc, 'fbtd', 0); for (let i = 1; i < m; i++) { const x = p + (q - p) * i / m; e.G.box(nq, x - 0.015, x + 0.015, y0, 5.78, -0.09, -0.06, zinc, 'fl', 0); } } // 欄杆
    for (const [e, x, w] of [[FS, xt, 0.1], [FS, XA - 0.22, 0.22], [ch, 0.22, 0.22], [ch, xc - 0.05, 0.2]]) e.G.box(W, x - w, x + w, y0, y1, -0.4, 0.02, lime, 'fblr');
    wall(W, ch.G, xc, ch.w, y0, y1, [], limeD, { m: 300 }); wall(W, ea.G, 0, ea.w, y0, y1, [], limeD, { m: 300 }); win(ea.G, 0.3, ea.w - 0.2, y0, y1, 0.02, paneL, 5, 0, C('#3a3f40'));
    const food = (F, x0, x1, y0, y1, z) => { F.box(Q, x0, x1, y0, y1, 0, z, dark, 'flrtd', 0); const m = (x0 + x1) / 2, h = y1 - y0, r = Math.min(x1 - x0, h) * 0.34; for (const [dx, dy, q, cc] of [[0, 0.56, r, '#efe6d6'], [0, 0.57, r * 0.78, '#c8752c'], [-0.12, 0.62, r * 0.32, '#e8d9a8'], [0.12, 0.5, r * 0.3, '#5f8a35']]) disc(nq, F, m + dx * (x1 - x0), y0 + h * dy, q, z + 0.012 + (q < r * 0.7 ? 0.024 : q < r ? 0.012 : 0), C(cc), { seg: 10 }); F.box(nq, x0 + (x1 - x0) * 0.18, x1 - (x1 - x0) * 0.18, y1 - h * 0.12, y1 - h * 0.07, z, z + 0.01, C(green), 'f', 0); };
    food(ch.G, xc + 0.25, ch.w - 0.2, y0 + 0.02, y1 - 0.04, 0.3); for (const x of [1.0, 3.3]) food(ea.G, x, x + 2.0, y0 + 0.02, y1 - 0.04, 0.12);
    // 一樓：開放的用餐區
    const zb = -3.5, Jb = cross(FS, zb, ch, zb), xe = ch.w - 0.55, b = ed(FS.at(SM, zb), Jb), d = ed(Jb, ch.at(xe, zb)), zf = 1, zg = 0.8, cn = cross(FS, zf, ch, zg), pav = paint('#d8d8d4', 1.2), floor = [FS.at(SM, zb), FS.at(SM, zf), cn, ch.at(xe - 0.1, zg), ch.at(xe, zb), Jb];
    flat(W, [floor[5], floor[0], floor[1], floor[2]], FL, pav); flat(W, [floor[5], floor[2], floor[3], floor[4]], FL, pav); for (const [p, q] of [[floor[1], cn], [cn, floor[3]]]) { const e = ed(p, q); e.G.box(W, 0, e.w, -1, FL, -0.1, 0, clean, 'f'); }
    flat(W, [Jb, FS.at(SM, zb), FS.at(SM, 0.3), eB.a], HC, clean, 0.72, false); flat(W, [Jb, eB.a, ch.at(ch.w, Z2), ch.at(xe, zb)], HC, clean, 0.72, false);
    for (const e of [eA, eB, eE]) e.G.box(W, 0, e.w, HC, S1[0], -0.02, 0, lime, 'fd'); wall(W, ed(ch.at(xe, zb), ch.at(xe, 0)).G, 0, -zb, 0, HC, [], lime, { k: 0.8, m: 300 });
    // 後牆：木格柵的橫帶、樓梯、玻璃菜櫃、菜單
    wall(W, b.G, 0, b.w, 0, HC, [{ x0: 0.5, x1: 5.4, y0: FL, y1: 2.9 }, { x0: 6.3, x1: 7.9, y0: FL, y1: 2.9 }], clean, { depth: 0.9, k: 0.92 }); wall(W, d.G, 0, d.w, 0, HC, [], lime, { k: 0.85, m: 300 }); b.G.box(Q, 0.2, b.w, 2.95, HC, 0, 0.06, slat, 'fd', 0); for (let i = 0; i < 18; i++) { const x = 0.35 + i * (b.w - 0.4) / 18; b.G.box(nq, x, x + 0.1, 2.95, HC, 0.06, 0.09, shade(slat, 0.7), 'f', 0); }
    panel(Q, b.G, 0.5, 5.4, FL, 2.9, -0.89, null, C('#4a4a46')); panel(Q, b.G, 6.3, 7.9, FL, 2.9, -0.89, null, dark); for (let i = 0; i < 6; i++) b.G.box(nq, 6.4, 7.8, FL + i * 0.4, FL + i * 0.4 + 0.36, -0.88, -0.72 + (5 - i) * 0.12, C('#6d5540'), 'ft', 0); b.G.box(Q, 1.0, 3.8, FL, 0.95, -0.6, 0.1, C('#33302c'), 'flrt', 0); b.G.box(nq, 1.05, 3.75, 0.95, 1.5, -0.5, 0.05, C('#c98a3a'), 'flrt', 0); b.G.box(nq, 4.2, 5.2, 2.0, 2.55, -0.88, -0.82, C('#2f6f9a'), 'f', 0);
    food(d.G, 0.6, Math.min(3.4, d.w - 0.3), 0.9, 2.95, 0.06);
    for (const [e, x, z] of [[FS, 51.4, -1.7], [FS, 54, -1.3], [FS, 56.6, -1.8], [FS, 59.2, -1.3], [ch, 2.6, -1.5]]) { table(e.G, x, z); site.post(x, z, 0.75, e.G); }
    for (const [e, x] of [[FS, SM + 0.3], [FS, 55.8], [FS, XA - 0.25], [ch, 4.2]]) { e.G.box(W, x - 0.22, x + 0.22, FL, HC, -0.3, 0.14, lime, 'fblr'); site.solid(x - 0.22, x + 0.22, -0.3, 0.14, undefined, undefined, e.G); }
    awning(G, SM - 0.05, XA + 0.1, 3.98, 3.55, Z2, 1.22, C('#7d8587')); awning(ch.G, -0.1, 6.2, 3.98, 3.55, Z2, 1.22, C('#7d8587'));
    const bulbs = ['#d8432f', '#f0c23a', '#3f8fc4', '#5fae4a', '#c65aa0']; for (let i = 0; i < 18; i++) G.box(nq, SM + 0.3 + i * 0.7, SM + 0.4 + i * 0.7, 3.38 + (i % 3) * 0.05, 3.48 + (i % 3) * 0.05, 1.1, 1.18, C(bulbs[i % 5]), 'fl', 0);
    for (const [e, x, h] of [[FS, 50.6, 1], [FS, 53.4, 1.3], [FS, 60.8, 1.4], [ch, 1.6, 1.1], [ch, 3.6, 1.3], [ch, 5.6, 0.9]]) plant(e.G, x, 0.62, h, rnd() < 0.5 ? C('#a8674a') : C('#b9b3a6'));
    site.floor(SM, XA + 0.9, zb, zf, G); site.floor(-0.6, xe, zb, zg, ch.G);
    // 東面、切角尾端的一樓：萊姆綠實牆、貼著菜色海報
    wall(W, ch.G, xe, ch.w, -1, HC, [], lime, { m: 300 }); wall(W, ea.G, 0, ea.w, -1, HC, [{ x0: 5.8, x1: 7.0, y0: 0, y1: 2.4 }], lime, { depth: 0.2, m: 300 }); shutter(ea.G, 5.8, 7.0, 0, 2.4, -0.19, C('#8a9088')); food(ea.G, 0.8, 4.4, 0.7, 2.9, 0.06);
  }

  // ================================================================ 中間六間：二樓一整排玻璃、招牌、騎樓、店面
  const zi = -2.6, uv = {
    dlite: t.art(kit, 300, 58, '#e8502a', [["D'LITE MART", 0.58, 0.54, 0.76, '#fbf4ee', 0.72]]), refl: t.art(kit, 330, 62, '#c83a34', [['永健', 0.13, 0.53, 0.66, '#f0d98a', 0.2, 'cjk', 1], ['BORNEO REFLEXOLOGY', 0.62, 0.54, 0.6, '#f0e0c8', 0.68]]), ayam: t.art(kit, 300, 54, '#2b1a18', [['AYAM PENYET RIA', 0.5, 0.54, 0.78, '#e83a3a', 0.9]]),
    warung: t.art(kit, 270, 50, '#2a3a2a', [['WARUNG INDAH', 0.5, 0.54, 0.74, '#b8e08a', 0.86]]), kopi: t.art(kit, 230, 50, '#2a2a26', [['PAK KOPI', 0.5, 0.54, 0.78, '#d8c89a', 0.8]]), bank: t.art(kit, 260, 54, '#1f56a8', [['AFFIN BANK', 0.5, 0.54, 0.76, '#f4f6f8', 0.86]]) };
  wall(W, G, XG, SM, HC, F2[0], [], white, { k: 0.95 }); wall(W, G, XG, SM, F2[1], S2[1], [], white, { k: 0.97 }); drips(G, XG, SM - 6.6, F2[1] + 0.05, S2[1] - 0.05, 0.013, white, 0.5, 1.5);
  const shops = [ // [招牌底, 圖, 字牌寬, 店面樣式, 雨篷顏色]
    ['#1f56a8', uv.bank, 4.6, 'glass', null], ['#6a6664', null, 0, 'gate', '#9a4a3a'], ['#4a1f1c', uv.ayam, 5.4, 'dark', '#7d8587'], ['#d9b93a', uv.warung, 5.0, 'open', '#a05a42'], ['#2a2a26', uv.kopi, 4.4, 'dark', null], ['#e8502a', uv.dlite, 6.2, 'mart', '#6f7678']];
  shops.forEach(([edge, pic, pw, kind, aw], i) => {
    const a = XG + PB * i, b = a + PB, c = (a + b) / 2;
    win(G, a + 0.13, b - 0.13, ...F2, 0.0 + 0.013, i % 2 ? pane : C('#4c5558'), 6, 0.68, C('#7d8485')); if (i === 1 || i === 4) acu(G, b - 1.3, 5.15, 0.05);
    if (pic) { G.box(Q, a + 0.15, b - 0.15, S1[0], S1[1], 0, 0.22, C(edge), 'flrtd', 0); board(G, c - pw / 2, c + pw / 2, S1[0] + 0.04, S1[1] - 0.04, 0.22, 0.27, pic, edge); } else board(G, a + 0.3, b - 0.3, S1[0], S1[1], 0, 0.22, null, edge);
    if (aw) { awning(G, a + 0.1, b - 0.1, 3.98, 3.5, 0.05, 1.2, C(aw), 0.5); for (const x of [a + 0.5, b - 0.5]) rod(nq, G.p(x, 3.1, 0.02), G.p(x, 3.55, 1.0), 0.022, 0.022, C('#3c4042'), { seg: 3 }); }
    const h = { x0: a + 0.35, x1: b - 0.35, y0: FL, y1: 3.1 }; wall(W, G, a, b, 0, HC, [h], i % 2 ? white : clean, { z: zi, depth: 0.2, k: 0.9 }); const zz = zi - 0.19;
    if (kind === 'glass' || kind === 'mart') { win(G, h.x0, h.x1, FL, 3.1, zz, kind === 'mart' ? C('#7f9698') : blue, 4, 0.78, C('#d5d9d8')); if (kind === 'mart') { G.box(Q, h.x0, h.x1, 2.5, 3.1, zz + 0.02, zi + 0.12, C('#dd5a30'), 'flrd', 0); for (let k = 0; k < 6; k++) G.box(nq, h.x0 + 0.3 + k * 0.42, h.x0 + 0.62 + k * 0.42, 0.5 + (k % 2) * 0.5, 1.0 + (k % 3) * 0.4, zz + 0.02, zz + 0.05, C(['#e8c23a', '#c8322a', '#3f8fc4'][k % 3]), 'f', 0); } }
    else if (kind === 'gate') { gate(G, h.x0, c - 0.2, FL, 3.1, zz); shutter(G, c + 0.1, h.x1, FL, 3.1, zz, C('#a3a7a5')); G.box(W, c - 0.2, c + 0.1, FL, 3.1, zz, zi, white, 'flr'); }
    else { panel(Q, G, h.x0, h.x1, FL, 3.1, zz, null, C(kind === 'open' ? '#4a4238' : '#262524')); G.box(Q, h.x0 + 0.4, h.x0 + 2.6, FL, 1.1, zz, zi + 0.25, C(kind === 'open' ? '#7a5a3c' : '#5a2a22'), 'flrt', 0); G.box(nq, h.x0 + 0.3, h.x1 - 0.3, 2.3, 2.9, zz, zz + 0.06, C(kind === 'open' ? '#d8a83a' : '#8a3226'), 'f', 0); table(G, b - 1.6, zi + 1.0, C('#8a2f26')); site.post(b - 1.6, zi + 1, 0.7, G); }
  });
  { // 永健的橫招、Ayam Penyet Ria 的直招（同一張圖轉九十度）、紅底的直牌
    const a = SM - PB; board(G, a + 0.1, SM - 0.5, 6.9, 8.05, 0.02, 0.3, uv.refl, '#c83a34'); const u = uv.ayam, x = XG + PB * 3 - 0.3, z0 = 0.25, z1 = 1.1, y0 = 7.0, y1 = 11.2; G.box(Q, x - 0.08, x + 0.08, y0, y1, z0, z1, dark, 'fbtd', 0);
    fan(S, [G.p(x + 0.08, y0, z1), G.p(x + 0.08, y0, z0), G.p(x + 0.08, y1, z0), G.p(x + 0.08, y1, z1)], C('#ffffff'), 1, [[u[0], u[3]], [u[0], u[1]], [u[2], u[1]], [u[2], u[3]]]); fan(S, [G.p(x - 0.08, y0, z0), G.p(x - 0.08, y0, z1), G.p(x - 0.08, y1, z1), G.p(x - 0.08, y1, z0)], C('#ffffff'), 1, [[u[0], u[3]], [u[0], u[1]], [u[2], u[1]], [u[2], u[3]]]);
    G.box(Q, 41.0, 41.15, 8.7, 10.9, 0.2, 1.05, C('#a8432f'), 'fblrtd', 0); for (const y of [8.9, 10.7]) rod(nq, G.p(41.07, y, 0), G.p(41.07, y, 0.25), 0.03, 0.03, zinc, { seg: 3 }); }
  FT.quad(G.p(XG, FL, 1), G.p(SM, FL, 1), G.p(SM, FL, zi), G.p(XG, FL, zi), [XG / 2.4, 0, SM / 2.4, 1.5], C('#c2bcb2')); G.box(W, XG, SM, -1, FL, zi, 1, C('#a9a69d'), 'fl'); site.floor(XG, SM, zi, 1, G);
  fan(W, [G.p(XG, HC, zi), G.p(SM, HC, zi), G.p(SM, HC, 0), G.p(XG, HC, 0)], clean, 0.68); for (let i = 1; i < 6; i++) { const x = XG + PB * i; G.box(W, x - 0.22, x + 0.22, FL, HC, -0.4, 0.04, white, 'fblr', 3, 0.95); site.solid(x - 0.22, x + 0.22, -0.4, 0.04, undefined, undefined, G); }
  { G.box(W, XG - 0.13, XG + 0.13, -1, HC, -0.1, 0.12, clean, 'flr'); const e = ed(FS.at(XG, 0.0), FS.at(XG, zi)); wall(W, e.G, 0, e.w, 0, HC, [], clean, { k: 0.9 }); const f = ed(FS.at(SM, -3.5), FS.at(SM, zi)); wall(W, f.G, 0, f.w, 0, HC, [], clean, { k: 0.8 }); const g = ed(FS.at(SM, zi), FS.at(SM, -3.5)); wall(W, g.G, 0, g.w, 0, HC, [], lime, { k: 0.8, m: 300 }); }

  // ================================================================ 最西端：銀行（淺藍玻璃包住轉角、白牆、藍色招牌）
  { const g1 = XG - 0.13, cu = (e, a, b, y0, y1, z) => panel(CW, e.G, a, b, y0, y1, z, curtainUV(a, b, y0, y1, 1.45, 3.3), C('#8fbfd4'));
    cu(FS, x0 + 0.35, g1 - 0.3, 4.75, 14.0, 0.04); wall(W, G, x0, g1, 14.0, TOP, [], clean); for (const [a, b] of [[x0, x0 + 0.35], [g1 - 0.3, g1]]) G.box(W, a, b, 0, 14.0, -0.1, 0.12, clean, 'flr');
    board(G, x0 + 0.5, x0 + 6.3, 13.3, 14.75, 0, 0.35, uv.bank, '#1f56a8'); G.box(Q, x0, g1, 3.75, 4.75, 0, 0.3, bankB, 'flrtd', 0); board(G, x0 + 2.6, x0 + 6.6, 3.82, 4.68, 0.3, 0.34, uv.bank, '#1f56a8');
    win(G, x0 + 0.35, g1 - 0.3, 0.25, 3.75, 0.0, C('#6f9aa8'), 6, 0.72, C('#cfd6d8')); G.box(W, x0, g1, -1, 0.25, -0.1, 0.1, C('#8d949a'), 'ft');
    // 西面：北端一條玻璃、中間白牆上一叢鐵花、樓下玻璃
    const w = we.w; wall(W, we.G, 0, w, 4.75, TOP, [{ x0: 0.7, x1: 3.1, y0: 5.4, y1: 13.6 }], clean, { depth: 0.12 }); cu(we, 0.7, 3.1, 5.4, 13.6, -0.11); we.G.box(Q, 0, w, 3.75, 4.75, 0, 0.12, bankB, 'flrtd', 0); wall(W, we.G, 0, w, -1, 3.75, [{ x0: 4, x1: w - 0.7, y0: 0.4, y1: 3.4 }], clean, { depth: 0.12 }); win(we.G, 4, w - 0.7, 0.4, 3.4, -0.11, C('#6f9aa8'), 6, 0.75, C('#cfd6d8'));
    const cx = w * 0.62, iron = C('#6f7472'), P = (x, y) => we.G.p(cx + x, y, 0.07); for (const [r, y0, k] of [[0.7, 6.4, 1], [1.35, 7.0, 1], [2.0, 7.7, 1]]) for (const sg of [-1, 1]) { let p = P(0, y0 - 0.3); for (let i = 1; i <= 4; i++) { const a = i / 4 * 3.6, q = P(sg * r * (1 - Math.cos(a)) * 0.62, y0 + Math.sin(a * 0.75) * r * 1.35 * k); rod(nq, p, q, 0.045, 0.045, iron, { seg: 3 }); p = q; } } rod(nq, P(0, 6), P(0, 11.2), 0.05, 0.05, iron, { seg: 3 }); // 自己畫的捲草，不是照描
    for (const [x, y] of [[0, 11.4], [-1.1, 10.3], [1.1, 10.3], [-1.9, 9.0], [1.9, 9.0]]) disc(nq, we.G, cx + x, y, 0.24, 0.08, iron, { seg: 6 });
    wall(W, nw2.G, 0, nw2.w, -1, TOP, [], clean, { k: 0.95 }); }

  // ================================================================ 背面（北邊小巷）：東段萊姆綠，往西是髒髒的白牆
  { const g = no.G, w = no.w, XL = 12.4, n = 7, bw = (w - XL) / n, hs = (a, b, m, ww, y0, y1) => Array.from({ length: m }, (_, k) => ({ x0: a + (b - a) * (k + 0.5) / m - ww / 2, x1: a + (b - a) * (k + 0.5) / m + ww / 2, y0, y1 }));
    for (const [a, b, m, ww, c, k] of [[0, XL, 3, 1.8, lime, 0.95], ...Array.from({ length: n }, (_, i) => [XL + bw * i, XL + bw * (i + 1), 1, i % 2 ? 1.5 : 2.2, i === n - 1 ? clean : rear, 0.92])]) {
      const i = Math.round((a - XL) / bw), sx = a + (m > 1 ? 4 : bw * 0.55), low = [{ x0: a + 0.9, x1: a + 1.9, y0: 0, y1: 2.3 }, { x0: sx, x1: sx + 2.4, y0: 0, y1: 2.7 }];
      wall(W, g, a, b, -1, 4.2, low, c, { k: k * 0.95, depth: 0.16, m: c === lime ? 300 : 3 }); gate(g, low[0].x0, low[0].x1, 0, 2.3, -0.13); shutter(g, low[1].x0, low[1].x1, 0, 2.7, -0.15, C(['#8f8a80', '#7a8a86', '#9a5a48'][(i + 9) % 3]), 5);
      for (const [y0, y1, v0, v1] of [[4.2, 7.6, 5.2, 6.5], [7.6, 11, 8.6, 9.8], [11, TOP, 12, 13.2]]) { const q = hs(a, b, m, ww, v0, v1); wall(W, g, a, b, y0, y1, q, c, { k, depth: 0.16, m: c === lime ? 300 : 3 }); for (const h of q) win(g, h.x0, h.x1, v0, v1, -0.15, i % 2 ? pane : paneL, 2, 0, C('#cfd2d0')); }
      if (m === 1) { drips(g, a + 0.05, b - 0.05, 13.0, TOP, 0.013, c, 0.28, 1.1); g.box(O, a, b, 7.5, 7.62, 0, 0.08, ledge, 'ftd', 3, 0.7); g.box(nw, b - 1.3, b - 0.4, 8.9, 9.5, 0, 0.05, C('#6d726f'), 'flrtd', 0); g.box(nw, b - 1.3, b - 0.4, 5.6, 6.2, 0, 0.05, C('#6d726f'), 'flrtd', 0); }
      acu(g, a + 0.8, i % 2 ? 4.5 : 7.8, 0.02); rod(nq, g.p(b - 0.15, 0, 0.09), g.p(b - 0.15, 14, 0.09), 0.06, 0.06, C('#a7a59d'), { seg: 4 }); if (i >= 0 && i % 3 === 0) awning(g, a + 0.2, b - 0.3, 3.7, 3.2, 0.02, 1.0 - 0.6, C('#6f7a78'), 0.45); }
    for (let k = 0; k < 8; k++) { const y = 3 + k * 1.5; g.box(Q, XL + 0.35, XL + 1.05, y, y + 1.42, 0.05, 0.42, C('#99a09f'), 'flr', 0, k % 2 ? 0.9 : 1); } g.box(Q, XL + 0.3, XL + 1.1, 15, 15.7, -0.5, 0.42, C('#99a09f'), 'fblrt', 0); }  // 大風管

  // ================================================================ 屋頂：水泥平頂、女兒牆、兩間鐵皮屋、一片雙坡鐵皮
  { const ring = [pS, pA, pB, pC, pD, pN, pW]; flat(Q, ring, RF, C('#94918a')); ring.forEach((p, i) => { const e = ed(p, ring[(i + 1) % ring.length]), c = i === 0 ? null : i < 4 ? lime : clean; e.G.box(W, 0, e.w, RF, TOP, -0.25, -0.24, c || white, 'b', 3, 0.9); if (c || 1) e.G.box(O, 0, e.w, TOP, TOP + 0.06, -0.26, 0.04, i && i < 4 ? limeD : ledge, 'fbt', 3, 0.8); });
    G.box(O, SM, XA, TOP, TOP + 0.075, -0.27, 0.05, limeD, 'fbt', 3, 0.9);
    const bk = (x) => -14.2 - (x - 10) * 0.035, party = (x) => G.box(W, x - 0.11, x + 0.11, RF, TOP - 0.05, bk(x), -0.25, rear, 'lrt', 3, 0.9); for (const i of [1, 2, 5]) party(XG + PB * i); party(XA - 0.2 - 6);
    const x1 = XG + PB * 2 + 0.2, x2 = XG + PB * 4 - 0.2, xm = (x1 + x2) / 2; for (const [a, b, ya, yb, k] of [[x1, xm, 14.95, 16.5, 1], [xm, x2, 16.5, 14.95, 0.85]]) for (let i = 0; i < 6; i++) { const z0 = -13.6 + i * 2.05, z1 = z0 + 2.05; fan(A, [G.p(a, ya, z1), G.p(b, yb, z1), G.p(b, yb, z0), G.p(a, ya, z0)], C('#a9a496'), k * (0.94 + 0.1 * rnd())); } for (const z of [-13.6, -1.3]) fan(A, [G.p(x1, 14.95, z), G.p(x2, 14.95, z), G.p(xm, 16.5, z)], C('#8d8a80'), 0.9); G.box(W, x1, x2, RF, 14.95, -13.6, -1.3, rear, 'fblr', 3, 0.85); // 米灰色的雙坡鐵皮
    for (const [a, b, z0, z1, y0, y1] of [[43.6, 49.2, -7.6, -0.7, 16.0, 16.9], [18.4, 23.2, -6.8, -0.7, 15.7, 16.5]]) { G.box(Q, a, b, RF, y0, z0, z1, C('#4f7f9c'), 'fblr', 0, 0.9); const m = 8; for (let i = 0; i < m; i++) { const x = a - 0.3 + (b - a + 0.6) * i / m, g = (b - a + 0.6) / m; fan(A, [G.p(x, y1, z1 + 0.5), G.p(x + g, y1, z1 + 0.5), G.p(x + g, y0, z0 - 0.3), G.p(x, y0, z0 - 0.3)], C('#6f7d86'), i % 2 ? 1.1 : 0.88); } G.box(Q, a, b, y0, y1 - 0.12, z1 - 0.1, z1, C('#4f7f9c'), 'fb', 0, 0.8); } // 藍色鐵皮屋
    for (const [x, z] of [[52, -11], [54, -11], [13.5, -10]]) { cyl(Q, G, x, z, 0.65, 0.65, RF, RF + 1.6, C('#c9ccc6'), { seg: 9, m: 0 }); cyl(Q, G, x, z, 0.68, 0.15, RF + 1.6, RF + 1.8, C('#b9bcb6'), { seg: 9, m: 0, top: true }); }
    rod(nq, G.p(26, TOP, -1), G.p(26, TOP + 1.6, -1), 0.03, 0.02, zinc, { seg: 3 }); for (const y of [1.3, 1.5]) rod(nq, G.p(25.4, TOP + y, -1.2), G.p(26.6, TOP + y, -0.8), 0.012, 0.012, zinc, { seg: 3 }); }

  // ================================================================ 碰撞：店面線後面全部實心
  { const zb = -3.5, xe = ch.w - 0.55, c = [pS, FS.at(XG, 0), FS.at(XG, zi), FS.at(SM, zi), FS.at(SM, zb), cross(FS, zb, ch, zb), ch.at(xe, zb), ch.at(xe, 0), pB, pC, pD, pN, pW], I = new Frame(0, 0, 1, 0, 0, 1); c.forEach((p, i) => { const q = c[(i + 1) % c.length]; site.seg(p[0], -p[1], q[0], -q[1], undefined, undefined, I); }); }
}
