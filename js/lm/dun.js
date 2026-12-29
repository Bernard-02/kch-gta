// 砂拉越州議會大廈（Dewan Undangan Negeri，北岸那棟金色皇傘屋頂的建築）。不是照建築外框蓋的，是擺在 (-172.9, 239.0) 的方形場地，+z 是正面（朝河）。
// y = 0 是河邊草丘的丘頂（字牆腳下）；草丘和草坡是遊戲地勢的事，這裡不鋪地面。整個模型都在半徑 77 公尺以內。
// 由上到下：尖針 → 銀色尖帽、透空的格子塔尖 → 金色皇傘（18 摺；正前方是低的那個角，高的角外面有灰色格柵）→ 往下收的議事廳鼓座（斜撐）→
// 九角星形平台（一個尖角在正前方）上九個金色方錐頂 → 平台底下一個一個圓弧、一整圈尖拱（每支柱子往上分兩支肋，跟隔壁的交叉成尖拱）→
// 高 5 公尺的圓形平台（擋土牆：水泥、磚紅帶子）、門口五個小亭、兩側小傘亭、兩道樓梯、字牆、樹籬、旗桿。
// 參考（只看比例，沒有拿來當貼圖）：使用者給的正面照片 refs/landmarks/dun_front_user.png、refs/loading/ref_dun_sunset.png
import { C, paint, shade, fan, box, cyl, lathe, rod, panel } from '../lmkit.js';
import { turn } from './cat_column.js';
const RAD = Math.PI / 180, SQ = Math.SQRT2;

// 平滑的曲面：grid[i][j] 世界座標，i 由下往上、j 從外面看由左往右。法線在這一片裡面平均，片和片之間是銳利的摺線。k(i, j) 明暗
function sheet(B, grid, col, k = () => 1, uv = null) {
  const w = grid[0].length, h = grid.length, V = grid.flat(), N = V.map(() => [0, 0, 0]), T = [];
  const add = (a, b, c) => {
    const p = V[a], q = V[b], r = V[c], u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
    const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...m);
    if (l < 1e-6) return;
    for (const i of [a, b, c]) for (let e = 0; e < 3; e++) N[i][e] += m[e] / l;
    T.push(a, b, c);
  };
  for (let i = 0; i < h - 1; i++) for (let j = 0; j < w - 1; j++) { const a = i * w + j, b = a + 1, c = b + w, d = a + w; add(a, b, c); add(a, c, d); }
  const s = B.p.length / 3;
  V.forEach((p, q) => {
    const n = N[q], l = Math.hypot(...n) || 1, i = Math.floor(q / w), j = q % w, m = k(i, j), t = uv ? uv(i, j) : [0, 0];
    B.p.push(...p); B.n.push(n[0] / l, n[1] / l, n[2] / l); B.c.push(col.r * m, col.g * m, col.b * m); B.u.push(t[0], t[1]);
  });
  for (const t of T) B.i.push(s + t);
}

// 貼在屋面上的一條細板（兩個世界座標的點、半寬 w、往旁邊的方向 s）
const tape = (B, a, b, s, w, col, k = 1) => fan(B, [[a[0] - s[0] * w, a[1], a[2] - s[2] * w], [a[0] + s[0] * w, a[1], a[2] + s[2] * w], [b[0] + s[0] * w, b[1], b[2] + s[2] * w], [b[0] - s[0] * w, b[1], b[2] - s[2] * w]], col, k);

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), Q = site.K('prop'), GL = site.K('glass'), CU = site.K('curtain'), n = site.N('prop'), nw = site.N('lwall');
  const gold = paint('#dca052', 1.34), goldS = paint('#c48f47', 1.2), under = C('#5e4528'), brace = C('#c89a50'), braceG = C('#a8946f'), fascia = paint('#d8bd86', 1.2), grey = paint('#a39d8e', 1.1), louvre = C('#a8a596'), silver = C('#c3ccd2'),
    cream = paint('#d2c4aa', 1.26), creamD = paint('#bfae92', 1.14), rib2 = paint('#a99b85', 1.08), slabC = paint('#beb29a', 1.12), concrete = paint('#bfb5a3', 1.14), dark = C('#2a2622'), glassC = C('#5c564c'), curtainC = C('#b08a66'),
    rose = paint('#b0786f', 1.25), brick = paint('#8d6a5e', 1.1), hedge = C('#47702f'), steel = C('#b9bdbb'), rail = C('#8d8f8a');
  const at = (a, r, y) => F.p(Math.sin(a) * r, y, Math.cos(a) * r);

  // ---------------------------------------------------------------- 九角星：每個角都是方塊的一角（90°）。d = 0 尖拱那一面、d = 4 平台的邊
  const tipR = (d) => 55 - (4 - d) * SQ, valR = (d) => tipR(d) / (Math.cos(20 * RAD) + Math.sin(20 * RAD));
  const corner = (i, d) => { const a = i * 20 * RAD, r = i % 2 ? valR(d) : tipR(d); return [Math.sin(a) * r, Math.cos(a) * r]; }; // i 偶數 = 尖角（第 0 個在正前方）、奇數 = 凹角
  // 第 e 條邊上 s（0～1）的位置、往外 d。往外張開的部分（d > 0）垂直於牆面，只有靠近尖角、凹角的那一格才斜著去接轉角（不然尖拱會整排歪向尖角）
  const CR = Array.from({ length: 19 }, (_, i) => corner(i, 0));
  const E = (e, s, y, d) => {
    const lp = (a, b) => [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s];
    if (d <= 0) { const p = lp(corner(e, d), corner(e + 1, d)); return F.p(p[0], y, p[1]); }
    const a = CR[e], b = CR[e + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n0 = [-(b[1] - a[1]) / L * d, (b[0] - a[0]) / L * d], p = lp(a, b), wa = Math.max(0, 1 - 3 * s), wb = Math.max(0, 3 * s - 2), ca = corner(e, d), cb = corner(e + 1, d);
    return F.p(...[0, 1].map((i) => p[i] + n0[i] + wa * (ca[i] - a[i] - n0[i]) + wb * (cb[i] - b[i] - n0[i])).flatMap((v, i) => (i ? [y, v] : [v])));
  };
  const edges = (f) => { for (let e = 0; e < 18; e++) f(e); };
  const strip = (B, e, y0, d0, y1, d1, col, k = 1) => fan(B, [E(e, 0, y0, d0), E(e, 1, y0, d0), E(e, 1, y1, d1), E(e, 0, y1, d1)], col, k);
  const Y0 = 5; // 平台面

  // ---------------------------------------------------------------- 尖拱後面的牆：跟著星形走，但是尖角切平（真的建築也是，所以從側面看得到尖角的肋後面是天空）
  const D = -2.2, RC = 42.5;
  const wp = (k, d) => { const a = k * 40 * RAD, c = Math.cos(a), s = Math.sin(a), h = RC + d - D, l = tipR(d) - h, o = (x, z) => [x * c + z * s, z * c - x * s]; return [corner(2 * k + 17, d), o(-l, h), o(l, h), corner(2 * k + 1, d)]; };
  const W = (k, j, t, y, d) => { const p = wp(k, d), a = p[j], b = p[j + 1]; return F.p(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t); };
  const WL = [0, 1, 2].map((j) => { const p = wp(0, D); return Math.hypot(p[j + 1][0] - p[j][0], p[j + 1][1] - p[j][1]); });
  const wall3 = (f) => { for (let k = 0; k < 9; k++) for (let j = 0; j < 3; j++) f(k, j); };
  const wq = (B, k, j, y0, d0, y1, d1, col, kk = 1, uv = null) => fan(B, [W(k, j, 0, y0, d0), W(k, j, 1, y0, d0), W(k, j, 1, y1, d1), W(k, j, 0, y1, d1)], col, kk, uv);
  wall3((k, j) => {
    const L = WL[j], uv = (pane, fl) => { const c = Math.round(L / pane); return [[0, 0], [c, 0], [c, fl], [0, fl]]; };
    wq(CU, k, j, Y0, D, 8.4, D, glassC, 0.8, uv(2, 1));
    wq(P, k, j, 8.4, D, 9.6, D, rose, 0.95); wq(CU, k, j, 9.6, D, 12.7, D, curtainC, 1, uv(1.1, 1)); wq(P, k, j, 12.7, D, 14.9, D, rose);
    wq(CU, k, j, 14.9, D, 24.8, D, glassC, 1, uv(1.6, 3)); wq(P, k, j, 24.8, D, 29.6, D, grey, 0.72);
    for (const [y, h, o] of [[16.6, 1.1, 0.95], [21.6, 0.9, 0.7]]) { // 兩層陽台
      wq(P, k, j, y, D + o, y + h, D + o, creamD, 0.92); wq(P, k, j, y, D, y, D + o, creamD, 0.45); wq(P, k, j, y + h, D + o, y + h, D, creamD, 0.8);
      wq(Q, k, j, y + h + 0.9, D + o - 0.05, y + h + 1.02, D + o - 0.05, steel);
      wq(n, k, j, y + h + 0.45, D + o - 0.05, y + h + 0.51, D + o - 0.05, steel, 0.9);
      const m = Math.round(L / 1.1); for (let i = 0; i < m; i++) { const t = (i + 0.5) / m, w = 0.04 / L; fan(n, [W(k, j, t - w, y + h, D + o - 0.06), W(k, j, t + w, y + h, D + o - 0.06), W(k, j, t + w, y + h + 0.9, D + o - 0.06), W(k, j, t - w, y + h + 0.9, D + o - 0.06)], steel, 0.95); }
    }
    for (const y of [25.6, 26.4, 27.2]) wq(n, k, j, y, D + 0.03, y + 0.2, D + 0.03, grey, 0.45);
    // 磚紅面板外面一支一支的直條
    const m = Math.round(L / 1.75);
    for (let i = 0; i < m; i++) {
      const t = (i + 0.5) / m, w = 0.13 / L, y0 = 7.9, y1 = 15.3, o = D + 0.42;
      fan(P, [W(k, j, t - w, y0, o), W(k, j, t + w, y0, o), W(k, j, t + w, y1, o), W(k, j, t - w, y1, o)], rib2, 1.05);
      fan(P, [W(k, j, t + w, y0, o), W(k, j, t + w, y0, D), W(k, j, t + w, y1, D), W(k, j, t + w, y1, o)], rib2, 0.7);
      fan(P, [W(k, j, t - w, y0, D), W(k, j, t - w, y0, o), W(k, j, t - w, y1, o), W(k, j, t - w, y1, D)], rib2, 0.7);
    }
  });

  // ---------------------------------------------------------------- 尖拱圈：一邊三支柱子，柱子頂上分成兩支肋，往外張開、在圓弧的交界跟隔壁那支碰頭
  const YS = 12.4, YC = 27.2, YV = 29.1, YR = 30, UC = 0.115, RW = 0.12, BAY = 3, seg = 6;
  const flare = (y) => (y <= YS ? 0 : 3.25 * ((y - YS) / (YC - YS)) ** 2.2);
  const arch = (t) => ({ u: UC + (0.5 - UC) * t ** 1.75, y: YS + (YC + 0.15 - YS) * t });
  edges((e) => {
    for (let b = 0; b < BAY; b++) for (const m of [0, 1]) {
      const S = (u) => (b + 0.5 + (m ? -u : u)) / BAY, tip = (e % 2 ? b === 2 && !m : b === 0 && m); // tip：伸到尖角去的那支肋，背面從旁邊看得到
      // 一片：a、c 是靠柱子中線那邊的下、上，b2、d 是靠拱心那邊的下、上；另外半邊鏡射
      const q = (B, [ua, ya, da], [ub, yb, db], [uc, yc, dc], [ud, yd, dd], col, k = 1) => { const p = [E(e, S(ua), ya, da), E(e, S(ub), yb, db), E(e, S(uc), yc, dc), E(e, S(ud), yd, dd)]; fan(B, m ? [p[1], p[0], p[3], p[2]] : p, col, m && Array.isArray(k) ? [k[1], k[0], k[3], k[2]] : k); };
      const FR = 0.42, BK = -0.7;
      q(P, [0, Y0, FR], [UC, Y0, FR], [UC, YS, FR], [0, YS, FR], cream);
      q(P, [UC, Y0, FR], [UC, Y0, BK], [UC, YS, BK], [UC, YS, FR], cream, 0.72);
      if (tip) q(P, [UC, Y0, BK], [0, Y0, BK], [0, YS, BK], [UC, YS, BK], cream, 0.6);
      q(nw, [0, Y0, FR + 0.14], [UC + 0.016, Y0, FR + 0.14], [UC + 0.016, Y0 + 0.8, FR + 0.14], [0, Y0 + 0.8, FR + 0.14], creamD);
      q(nw, [UC + 0.016, Y0, FR + 0.14], [UC + 0.016, Y0, 0], [UC + 0.016, Y0 + 0.8, 0], [UC + 0.016, Y0 + 0.8, FR + 0.14], creamD, 0.75);
      q(nw, [0, Y0 + 0.8, FR + 0.14], [UC + 0.016, Y0 + 0.8, FR + 0.14], [UC + 0.016, Y0 + 0.8, FR], [0, Y0 + 0.8, FR], creamD);
      for (let i = 0; i < seg; i++) {
        const A = arch(i / seg), G = arch((i + 1) / seg), da = flare(A.y), dd = flare(G.y), ia = Math.max(0, A.u - RW), id = Math.max(0, G.u - RW), k0 = 1.02 - 0.012 * i;
        q(P, [ia, A.y, da + FR], [A.u, A.y, da + FR], [G.u, G.y, dd + FR], [id, G.y, dd + FR], cream, k0);
        q(P, [A.u, A.y, da + FR], [A.u, A.y, da + BK], [G.u, G.y, dd + BK], [G.u, G.y, dd + FR], cream, 0.66);
        if (id > 0.001) q(P, [ia, A.y, da + BK], [ia, A.y, da + FR], [id, G.y, dd + FR], [id, G.y, dd + BK], cream, 0.8);
        if (tip) q(P, [A.u, A.y, da + BK], [ia, A.y, da + BK], [id, G.y, dd + BK], [G.u, G.y, dd + BK], cream, 0.6);
      }
      // 裡面一層小一號、顏色深一點的尖拱
      const u0 = 0.27, w = 0.058, y0 = 12, y1 = 23.6, dz = -0.95, ns = 4, dp = 0.6, G2 = (t) => [u0 + (0.5 - u0) * t ** 2, y0 + (y1 - y0) * (1 - (1 - t) ** 1.2)];
      q(P, [u0 - w, Y0, dz], [u0, Y0, dz], [u0, y0, dz], [u0 - w, y0, dz], rib2, 0.95); q(P, [u0, Y0, dz], [u0, Y0, dz - dp], [u0, y0, dz - dp], [u0, y0, dz], rib2, 0.6);
      for (let i = 0; i < ns; i++) { const a = G2(i / ns), d = G2((i + 1) / ns); q(P, [a[0] - w, a[1], dz], [a[0], a[1], dz], [d[0], d[1], dz], [d[0] - w, d[1], dz], rib2, 0.95); q(P, [a[0], a[1], dz], [a[0], a[1], dz - dp], [d[0], d[1], dz - dp], [d[0], d[1], dz], rib2, 0.6); }
    }
    // 平台：邊緣底下一個一個圓弧（扇貝形的底），往裡一路拱進去
    for (let b = 0; b < BAY; b++) {
      const ns = 7, pt = (i) => { const h = Math.PI * i / ns; return [(b + (1 - Math.cos(h)) / 2) / BAY, YC + (YV - YC) * Math.sin(h)]; }, g = [[], []];
      for (let i = 0; i <= ns; i++) {
        const [s, y] = pt(i); g[0].push(E(e, s, y, -5)); g[1].push(E(e, s, y, 3.7));
        if (i < ns) { const [s1, y1] = pt(i + 1); fan(P, [E(e, s, y, 3.7), E(e, s1, y1, 3.7), E(e, s1, YR, 4.3), E(e, s, YR, 4.3)], cream, 1.04); }
      }
      sheet(P, g, creamD, (r) => (r ? 0.82 : 0.4));
    }
    strip(P, e, YR, 4.42, YR + 0.32, 4.42, creamD, 0.85); strip(P, e, YR, 4.3, YR, 4.42, creamD, 0.5);
    { const a = corner(e, 4.42), c = corner(e + 1, 4.42), a0 = e * 20 * RAD, a1 = a0 + 20 * RAD, y = YR + 0.32; fan(P, [F.p(a[0], y, a[1]), F.p(c[0], y, c[1]), at(a1, 20, y), at(a0, 20, y)], slabC, 0.82, [[a[0] / 3, a[1] / 3], [c[0] / 3, c[1] / 3], [Math.sin(a1) * 6.7, Math.cos(a1) * 6.7], [Math.sin(a0) * 6.7, Math.cos(a0) * 6.7]]); }
  });

  // ---------------------------------------------------------------- 方錐形的小帳篷頂：G 座標中心、半寬 h、簷口高 y、頂高 rise、cv 越大越凹
  const tent = (G, h, y, rise, cv, o = {}) => {
    const ns = o.ns || 3, f = o.f ?? 0.4, Y = (t) => y + rise * t ** cv, tone = [1.05, 1, 0.92, 1];
    for (let i = 0; i < 4; i++) {
      const T = turn(G, 0, 0, i * Math.PI / 2), g = [];
      for (let r = 0; r <= ns; r++) { const t = r / ns, w = h * (1 - t); g.push([T.p(-w, Y(t), w), T.p(0, Y(t) - (r && r < ns ? 0.02 * h : 0), w), T.p(w, Y(t), w)]); }
      sheet(P, g, gold, (r, j) => tone[i] * (1.08 - 0.22 * r / ns) * (j === 1 ? 0.95 : 1.03), (r, j) => [j * h / 3, r / ns * h / 3]);
      fan(P, [T.p(-h, y - f, h), T.p(h, y - f, h), T.p(h, y, h), T.p(-h, y, h)], fascia, 0.9);
      const w = o.in ?? h * 0.5; fan(Q, [T.p(-w, y - f, w), T.p(w, y - f, w), T.p(h, y - f, h), T.p(-h, y - f, h)], under, 0.9);
      for (let r = 0; r < ns; r++) { const t0 = r / ns, t1 = (r + 1) / ns, a = h * (1 - t0), c = h * (1 - t1); rod(P, T.p(a, Y(t0), a), T.p(c, Y(t1), c), o.hip ?? 0.2, o.hip ?? 0.2, gold, { seg: 3, k: 1.18 }); }
      if (o.seams) for (let j = 1; j < o.seams; j++) { const x = (2 * j / o.seams - 1), t = 1 - Math.abs(x); if (t < 0.05) continue; for (let r = 0; r < 2; r++) { const p0 = t * r / 2, p1 = t * (r + 1) / 2, hy = (p) => { const v = p * ns, i0 = Math.min(ns - 1, Math.floor(v)); return Y(i0 / ns) + (Y((i0 + 1) / ns) - Y(i0 / ns)) * (v - i0); }; tape(n, T.p(x * h, hy(p0) + 0.05, h * (1 - p0)), T.p(x * h, hy(p1) + 0.05, h * (1 - p1)), [T.tx, 0, T.tz], 0.07, brace, 0.95); } }
    }
  };
  for (let k = 0; k < 9; k++) {
    const a = 40 * k * RAD, c = 35, G = turn(F, Math.sin(a) * c, Math.cos(a) * c, a + Math.PI / 4);
    box(P, G, -5.6, 5.6, YR + 0.32, YR + 1.5, -5.6, 5.6, slabC, 'fblr');
    tent(G, 6, YR + 1.9, 6.4, 1.04, { hip: 0.15, seams: 8, in: 5.5 });
  }

  // ---------------------------------------------------------------- 議事廳鼓座：上寬下窄，深色玻璃外面一層斜撐
  const DY0 = YR + 0.3, DY1 = 48, dr = (y) => 20.8 + (y - DY0) / (DY1 - DY0) * 8.6;
  for (let j = 0; j < 36; j++) {
    const a0 = j * 10 * RAD, a1 = a0 + 10 * RAD, am = a0 + 5 * RAD, y0 = DY0, y1 = DY1, r0 = dr(y0) - 0.9, r1 = dr(y1) - 0.9;
    fan(GL, [at(a0, r0, y0), at(a1, r0, y0), at(a1, r1, y1), at(a0, r1, y1)], dark, 0.9 + 0.35 * (j % 3 === 0));
    fan(Q, [at(a0, r1, y1), at(a1, r1, y1), at(a1, 27.6, y1 + 1.1), at(a0, 27.6, y1 + 1.1)], under, 0.4); // 頂到簷下
    // 大斜撐：從簷口低的那個角往下分成人字
    if (j % 2 === 0) for (const s of [-1, 1]) rod(P, at(a0 + s * 7.6 * RAD, dr(y0) + 0.3, y0), at(a0 + s * 1.2 * RAD, dr(y1) + 1.5, y1 - 0.9), 0.5, 0.44, rib2, { seg: 4 });
    // 斜格子
    for (const s of [-1, 1]) { rod(Q, at(a0, dr(y0) - 0.35, y0), at(a0 + s * 20 * RAD, dr(y1) - 0.55, y1), 0.13, 0.13, braceG, { seg: 3, k: 0.9 }); rod(n, at(am, dr(y0) - 0.4, y0), at(am + s * 20 * RAD, dr(y1) - 0.6, y1), 0.08, 0.08, braceG, { seg: 3, k: 0.75 }); }
    for (const [y, h, w, k] of [[DY0, 0.9, 0.7, 0.8], [36.2, 0.8, -0.72, 0.7], [40.4, 2.1, -0.72, 0.95]]) fan(P, [at(a0, dr(y) + w, y), at(a1, dr(y) + w, y), at(a1, dr(y + h) + w, y + h), at(a0, dr(y + h) + w, y + h)], creamD, k * 0.9);
    fan(P, [at(a0, dr(DY0) + 0.7, DY0 + 0.9), at(a1, dr(DY0) + 0.7, DY0 + 0.9), at(a1, r0, DY0 + 0.9), at(a0, r0, DY0 + 0.9)], goldS, 0.8);
  }

  // ---------------------------------------------------------------- 皇傘：18 摺（奇數條線是高的脊、偶數條是低的谷，正前方是谷），輪廓量自照片
  const prof = [[37, 43.4], [34.2, 44.75], [30, 46.4], [25, 48.5], [21, 50.55], [17.4, 52.95], [13.6, 56.3], [10.4, 60], [8, 64], [6.3, 68], [5, 71.6], [3.8, 75.2]].map(([r, y]) => [r, y + 3]);
  const np = prof.length, RP = (j, i, lift = 0) => { // j：第幾條線（10° 一條，可以是小數 = 兩條線中間）
    const [r, y] = prof[i], p = prof[Math.max(0, i - 1)], q = prof[Math.min(np - 1, i + 1)], dl = Math.hypot(q[0] - p[0], q[1] - p[1]), nr = (q[1] - p[1]) / dl, ny = (p[0] - q[0]) / dl;
    const v = 1 - Math.abs(((j % 2) + 2) % 2 - 1) * 2, A = (0.1 + 1.5 * r / 37) * (v - (j % 1 ? 0.22 : 0)) + lift; // 兩條線中間略往下垂，像布
    return at(j * 10 * RAD, r + nr * A, y + ny * A);
  };
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  for (let j = 0; j < 36; j++) {
    const g = prof.map((_, i) => [RP(j, i), RP(j + 0.5, i), RP(j + 1, i)]), ridge0 = j % 2 === 1;
    sheet(P, g, gold, (i, c) => { const ed = c === 1 ? 0.97 : (c === 0) === ridge0 ? 1.1 : 0.66; return ed * (1.1 - 0.024 * i); }, (i, c) => [c * prof[i][0] * 0.03, i]);
    // 高的角外面接一片灰色的格柵，然後才是簷口的斜立板和簷下
    const lip = (jj) => { const hi = jj % 2 !== 0, p = RP(jj, 0), a = jj * 10 * RAD, r = hi ? 40.6 : 37.5, y = hi ? 48.1 : 45; return { p, x: at(a, r, y), q: at(a, r - 0.7, y - 1.25), s: at(a, 27.7, DY1 + (hi ? 1.0 : -0.4)) }; };
    const A = lip(j), B = lip(j + 1), ns = 6;
    for (let i = 0; i < ns; i++) { const t0 = i / ns, t1 = (i + 1) / ns; fan(P, [mix(A.x, A.p, t0), mix(B.x, B.p, t0), mix(B.x, B.p, t1), mix(A.x, A.p, t1)], louvre, i % 2 ? 0.7 : 1.35); }
    fan(P, [A.q, B.q, B.x, A.x], grey, 1.1);
    // 簷下：靠外面一段也是格柵，裡面是深色的
    for (let i = 0; i < 5; i++) { const t0 = i * 0.07, t1 = t0 + 0.07; fan(Q, [mix(A.q, A.s, t1), mix(B.q, B.s, t1), mix(B.q, B.s, t0), mix(A.q, A.s, t0)], i % 2 ? under : louvre, i % 2 ? 0.8 : 1.2); }
    { const a = mix(A.q, A.s, 0.35), b = mix(B.q, B.s, 0.35); fan(Q, [A.s, B.s, b, a], under, [0.55, 0.55, 1.1, 1.1]); }
  }
  const side = (j, i, w, l) => { const c = RP(j, i, l), a = j * 10 * RAD, o = F.p(Math.cos(a) * w, 0, -Math.sin(a) * w), z = F.p(0, 0, 0); return [c[0] + o[0] - z[0], c[1], c[2] + o[2] - z[2]]; };
  // 脊上的凸肋
  for (let j = 1; j < 36; j += 2) for (let i = 0; i < np - 1; i++) {
    const w = (ii) => 0.3 - 0.012 * ii, S = (ii, s, l) => side(j, ii, w(ii) * s, l), l0 = [S(i, -1, 0.3), S(i, 1, 0.3), S(i + 1, 1, 0.3), S(i + 1, -1, 0.3)];
    fan(P, l0, gold, 1.22); fan(P, [S(i, -1.5, -0.2), l0[0], l0[3], S(i + 1, -1.5, -0.2)], gold, 0.85); fan(P, [l0[1], S(i, 1.5, -0.2), S(i + 1, 1.5, -0.2), l0[2]], gold, 0.85);
  }
  // 谷裡一道深色的接縫（近看才有）
  for (let j = 0; j < 36; j += 2) for (let i = 0; i < np - 1; i++) fan(n, [side(j, i, -0.13, 0.12), side(j, i, 0.13, 0.12), side(j, i + 1, 0.13, 0.12), side(j, i + 1, -0.13, 0.12)], C('#8d6530'));
  // 兩道箍、透空的格子塔尖、銀色尖帽、圓球、長針
  lathe(P, F, 0, 0, [[5.4, 74.1], [5.75, 74.3], [5.6, 75.1], [5.1, 75.2]], goldS, { seg: 18, k: 0.9 });
  lathe(P, F, 0, 0, [[4, 77.9], [4.25, 78.1], [4.1, 78.8], [3.4, 78.9]], gold, { seg: 18, k: 1.1 });
  const T0 = 78.6, T1 = 88.8, tr = (y) => 3.6 - (y - T0) * 0.25, mesh = C('#7a6547');
  lathe(Q, F, 0, 0, [[tr(T0) - 0.35, T0], [tr(T1) - 0.2, T1]], C('#b3a48c'), { seg: 9, k: 0.9 });
  for (let j = 0; j < 18; j++) rod(Q, at(j * 20 * RAD, tr(T0), T0), at(j * 20 * RAD, tr(T1), T1), 0.12, 0.08, mesh, { seg: 3 });
  for (let i = 1; i < 6; i++) { const y = T0 + (T1 - T0) * i / 6; lathe(Q, F, 0, 0, [[tr(y) - 0.15, y - 0.1], [tr(y) + 0.13, y], [tr(y) - 0.15, y + 0.12]], mesh, { seg: 12, k: 1.05 }); }
  lathe(GL, F, 0, 0, [[0.95, T1 - 0.2], [1.2, T1], [0.22, 93.2]], silver, { seg: 12 });
  lathe(Q, F, 0, 0, [[0.05, 93.1], [0.5, 93.5], [0.5, 94], [0.05, 94.4]], steel, { seg: 8 });
  cyl(Q, F, 0, 0, 0.2, 0.09, 94.2, 107, steel, { seg: 5, m: 0 }); lathe(Q, F, 0, 0, [[0.03, 106.8], [0.24, 107.1], [0.03, 107.4]], steel, { seg: 6 }); cyl(Q, F, 0, 0, 0.05, 0.03, 107.3, 109.5, steel, { seg: 3, m: 0 });

  // ---------------------------------------------------------------- 平台：一圈圓的擋土牆（水泥、中間磚紅色的帶子、壁柱），缺口在兩道樓梯
  const TR = 70, SA = 30; // 擋土牆半徑、樓梯在正面左右各 30°
  const ring = (B, a0, a1, y0, r0, y1, r1, col, k = 1) => fan(B, [at(a0, r0, y0), at(a1, r0, y0), at(a1, r1, y1), at(a0, r1, y1)], col, k, [[a0 * 23, y0 / 3], [a1 * 23, y0 / 3], [a1 * 23, (y1 + Math.abs(r1 - r0)) / 3], [a0 * 23, (y1 + Math.abs(r1 - r0)) / 3]]);
  for (let j = 0; j < 60; j++) {
    const a0 = (j * 6 - 3) * RAD, a1 = a0 + 6 * RAD, am = a0 + 3 * RAD, gap = j === SA / 6 || j === 60 - SA / 6;
    ring(P, a0, a1, Y0, TR + 0.2, Y0, 34, slabC, 0.86);
    if (gap) continue;
    ring(P, a0, a1, -1.5, TR, 0.35, TR, concrete, 0.8); ring(P, a0, a1, 0.35, TR, 0.35, TR - 0.3, concrete, 0.8); ring(P, a0, a1, 0.35, TR - 0.3, 2.75, TR - 0.3, brick);
    ring(P, a0, a1, 2.75, TR - 0.3, 2.75, TR + 0.2, concrete, 0.45); ring(P, a0, a1, 2.75, TR + 0.2, Y0 + 0.12, TR + 0.2, concrete); ring(P, a0, a1, Y0 + 0.12, TR + 0.2, Y0 + 0.12, TR - 0.25, concrete, 0.95); ring(P, a1, a0, Y0, TR - 0.25, Y0 + 0.12, TR - 0.25, concrete, 0.7);
    { const w = 0.3 / TR, r = TR - 0.02; ring(P, a0 - w, a0 + w, 0.35, r, 2.75, r, concrete, 0.95); for (const s of [-1, 1]) { const p = [at(a0 + s * w, r, 0.35), at(a0 + s * w, TR - 0.3, 0.35), at(a0 + s * w, TR - 0.3, 2.75), at(a0 + s * w, r, 2.75)]; fan(nw, s > 0 ? p : [p[1], p[0], p[3], p[2]], concrete, 0.6); } }
    // 欄杆：最上面那根遠遠也看得到
    rod(Q, at(a0, TR - 0.02, Y0 + 1.1), at(a1, TR - 0.02, Y0 + 1.1), 0.07, 0.07, rail, { seg: 3 });
    for (const y of [0.5, 0.8]) rod(n, at(a0, TR - 0.02, Y0 + y), at(a1, TR - 0.02, Y0 + y), 0.035, 0.035, rail, { seg: 3 });
    for (let i = 0; i < 3; i++) { const a = a0 + (i + 0.5) * 2 * RAD; rod(n, at(a, TR - 0.02, Y0 + 0.1), at(a, TR - 0.02, Y0 + 1.1), 0.05, 0.05, rail, { seg: 3 }); }
    // 欄杆後面的花台
    if (j <= 4 || j >= 56 || (j > 6 && j < 13) || (j > 47 && j < 54)) { const w = 2.6 * RAD, r = TR - 1; ring(n, am - w, am + w, Y0, r, Y0 + 0.55, r - 0.1, hedge); ring(n, am - w, am + w, Y0 + 0.55, r - 0.1, Y0 + 0.6, r - 0.7, hedge, 1.3); for (let i = 0; i < 5; i++) { const a = am + (i - 2) * 1.1 * RAD; ring(n, a - 0.0025, a + 0.0025, Y0 + 0.45, r + 0.04, Y0 + 0.75, r - 0.2, C(i % 2 ? '#d98a2b' : '#b8402c')); } }
    site.seg(Math.sin(a0) * (TR + 0.2), Math.cos(a0) * (TR + 0.2), Math.sin(a1) * (TR + 0.2), Math.cos(a1) * (TR + 0.2));
  }

  // ---------------------------------------------------------------- 兩道樓梯（從丘頂上到平台，沿著半徑往外下來；當成實心）
  for (const sd of [-1, 1]) {
    const G = turn(F, 0, 0, sd * SA * RAD), SW = 3, w = 0.66, ns = 13, tz = 0.46, z0 = TR - 0.35, rise = Y0 / ns;
    for (let i = 0; i < ns; i++) { const y = Y0 - rise * i, z = z0 + tz * i; box(P, G, -SW, SW, i === ns - 1 ? -1.5 : y - rise, y, z - tz, z, slabC, 'f', 3, 0.66); if (i) box(P, G, -SW, SW, y - rise, y, z - tz, z, slabC, 't', 3, 1); }
    const ze = z0 + tz * (ns - 1);
    for (const s of [-1, 1]) { // 兩邊的斜欄牆，尾巴放平
      const x0 = s > 0 ? SW : -SW - w, x1 = x0 + w, a = [z0 - 1.2, z0, z0 + 2.4, ze - 0.6, ze + 0.75], y = [Y0 + 1.15, Y0 + 1.15, Y0 - 0.95, 1.2, 0.95];
      for (let i = 0; i < 4; i++) {
        fan(P, [G.p(x0, y[i + 1], a[i + 1]), G.p(x1, y[i + 1], a[i + 1]), G.p(x1, y[i], a[i]), G.p(x0, y[i], a[i])], cream, 0.98);
        fan(P, [G.p(x1, -1.5, a[i + 1]), G.p(x1, -1.5, a[i]), G.p(x1, y[i], a[i]), G.p(x1, y[i + 1], a[i + 1])], cream, 0.9); fan(P, [G.p(x0, -1.5, a[i]), G.p(x0, -1.5, a[i + 1]), G.p(x0, y[i + 1], a[i + 1]), G.p(x0, y[i], a[i])], cream, 0.9);
      }
      box(P, G, x0, x1, -1.5, y[4], a[4] - 0.1, a[4], cream, 'f'); box(P, G, x0, x1, Y0, y[0], a[0], a[0] + 0.1, cream, 'b');
    }
    site.solid(-SW - w, SW + w, z0 - 1.2, ze + 0.75, undefined, undefined, G);
  }

  // ---------------------------------------------------------------- 字牆：中間兩行紅字，兩側一格一格三角形的花格
  const NW = 16.4, NZ = 70.7, NT = Y0 + 0.4;
  box(P, F, -NW, NW, -1.5, NT, 67.2, NZ, concrete, 'flrt', 3, 1.02); box(P, F, -NW, NW, Y0, NT, 67.2, NZ, concrete, 'b');
  box(P, F, -NW - 0.12, NW + 0.12, NT, NT + 0.16, 67.1, NZ + 0.2, concrete, 'fblrt', 3, 1.08); box(P, F, -NW - 0.12, NW + 0.12, NT, NT + 0.16, NZ, NZ + 0.2, concrete, 'd', 3, 0.6);
  const words = kit.art(700, 110, (g, w, h) => {
    g.fillStyle = '#cbbfae'; g.fillRect(0, 0, w, h); g.fillStyle = '#a3200f'; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const line = (t, y, px, max) => { let s = px; do g.font = `700 ${s}px "Barlow Condensed", "Arial Narrow", sans-serif`; while (g.measureText(t).width > max && --s > 10); g.fillText(t, w / 2, y); };
    line('DEWAN UNDANGAN NEGERI', 60, 80, w - 16); line('SARAWAK', 104, 48, w - 16);
  });
  panel(site.K('lsign'), F, -7, 7, 1.85, 4.05, NZ + 0.03, words, { r: 1.55, g: 1.5, b: 1.4 });
  { const cw = 1.8, rh = 1.04, yb = 1.05, bar = (sx, xa, ya, xb, yb2, z, w) => { const L = Math.hypot(xb - xa, yb2 - ya), nx = -(yb2 - ya) / L * w, ny = (xb - xa) / L * w, p = [F.p(xa - nx, ya - ny, z), F.p(xb - nx, yb2 - ny, z), F.p(xb + nx, yb2 + ny, z), F.p(xa + nx, ya + ny, z)]; fan(P, p, cream, 1.06); };
    for (const sx of [-1, 1]) for (let r = 0; r < 4; r++) { // r 由下往上
      const c = [4, 5, 5, 6][r], y0 = yb + rh * r, y1 = y0 + rh, xo = NW - 0.12, xi = xo - cw * c, X = (x) => sx * x, z = NZ + 0.03;
      const pt = r % 2 ? [[xi, y1], [xi + cw / 2, y0]] : [[xi, y0], [xi + cw / 2, y1]]; // 靠字那一端是斜的
      const poly = [[xo, y0], [xo, y1], ...(r % 2 ? pt : [pt[1], pt[0]])].map(([x, y]) => F.p(X(x), y, z)); fan(Q, sx > 0 ? poly : poly.reverse(), C('#8f8371'), 0.9);
      const lo = (sx > 0 ? 1 : -1);
      for (const [y, xs] of [[y0, r % 2 ? xi + cw / 2 : xi], [y1, r % 2 ? xi : xi + cw / 2]]) if (y === y1 || r === 0) bar(sx, lo > 0 ? xs : -xo, y, lo > 0 ? xo : -xs, y, NZ + 0.17, 0.09); 
      for (let i = 0; i < c * 2; i++) { const xa = xi + i * cw / 2, xb = xa + cw / 2, up = (i % 2 === 0) !== (r % 2 === 1), ya = up ? y0 : y1, yc = up ? y1 : y0; if (sx > 0) bar(sx, xa, ya, xb, yc, NZ + 0.14, 0.075); else bar(sx, -xb, yc, -xa, ya, NZ + 0.14, 0.075); }
      bar(sx, X(xo), y0, X(xo), y1, NZ + 0.15, 0.09);
    } }
  site.solid(-NW, NW, 67.2, NZ + 0.2);

  // 字牆前面一排修剪過的矮樹籬（沿著丘頂的邊，樓梯口留缺口）
  for (let a = -57; a < 57; a += 3) {
    if (Math.abs(Math.abs(a + 1.5) - SA) < 3.4) continue;
    site.seg(Math.sin(a * RAD) * 75.9, Math.cos(a * RAD) * 75.9, Math.sin((a + 3) * RAD) * 75.9, Math.cos((a + 3) * RAD) * 75.9);
    const a0 = a * RAD, a1 = a0 + 3 * RAD, r0 = 74.6, r1 = 75.9, h = 1.05 + 0.06 * Math.sin(a * 2.1), k = 0.92 + 0.12 * Math.sin(a * 1.3) ** 2;
    ring(Q, a0, a1, -0.8, r1, h - 0.18, r1, hedge, k * 0.85); ring(Q, a0, a1, h - 0.18, r1, h, r1 - 0.22, hedge, k * 1.1); ring(Q, a0, a1, h, r1 - 0.22, h, r0, hedge, k * 1.45); ring(Q, a1, a0, -0.8, r0, h, r0, hedge, k * 0.7);
    for (const [aa, s] of [[a0, -1], [a1, 1]]) if (Math.abs(aa / RAD) === 57 || Math.abs(Math.abs(aa / RAD) - SA) < 3.5) { const p = [at(aa, r1, -0.8), at(aa, r0, -0.8), at(aa, r0, h), at(aa, r1, h - 0.15)]; fan(Q, s > 0 ? p : [p[1], p[0], p[3], p[2]], hedge, 0.8); }
  }
  // 旗桿（不掛旗）
  const poles = [[-3.9, 73], [0, 73.3], [3.9, 73]]; for (const s of [-1, 1]) for (const a of [15.5, 18.5, 21.5]) poles.push([s * Math.sin(a * RAD) * 72.6, Math.cos(a * RAD) * 72.6]);
  for (const [x, z] of poles) { rod(Q, F.p(x, -0.3, z), F.p(x, 12.6, z), 0.1, 0.06, steel, { seg: 4 }); box(nw, F, x - 0.3, x + 0.3, -0.3, 0.3, z - 0.3, z + 0.3, concrete); site.post(x, z, 0.3); }

  // ---------------------------------------------------------------- 門口一排五個方形小亭：平的方頂板、上面金色四角錐，底下像倒過來的拱（一個腳往兩邊張開）
  const curveY = (G, cx, z, y0, y1, w, th) => { // 一個 Y：腳在 cx，兩支弧形的臂張到 cx ± w；z 前後厚 th
    const ns = 6, foot = 0.34;
    for (const s of [-1, 1]) {
      const pt = (t) => { const xo = foot + (w - foot) * t ** 2.4, y = y0 + (y1 - y0) * (1 - (1 - t) ** 1.55); return { xo, xi: Math.max(0, xo - foot - 0.62 * t ** 1.5 - 0.02), y }; }; // xo 外緣、xi 內緣
      const f = (a, b, c, d, k) => fan(P, s > 0 ? [a, b, c, d] : [b, a, d, c], creamD, k), g = (x, y, zz) => G.p(cx + s * x, y, zz);
      for (let i = 0; i < ns; i++) {
        const a = pt(i / ns), b = pt((i + 1) / ns), zf = z + th, zb = z - th;
        f(g(a.xi, a.y, zf), g(a.xo, a.y, zf), g(b.xo, b.y, zf), g(b.xi, b.y, zf), 1); f(g(a.xo, a.y, zb), g(a.xi, a.y, zb), g(b.xi, b.y, zb), g(b.xo, b.y, zb), 0.8);
        f(g(a.xo, a.y, zf), g(a.xo, a.y, zb), g(b.xo, b.y, zb), g(b.xo, b.y, zf), 0.7); if (b.xi > 0.01) f(g(a.xi, a.y, zb), g(a.xi, a.y, zf), g(b.xi, b.y, zf), g(b.xi, b.y, zb), 0.9);
      }
    }
  };
  for (const [x, z, h, ye, rise] of [[0, 60.6, 5, 11.6, 3.5], [-9.1, 60, 4.6, 10.1, 3.2], [9.1, 60, 4.6, 10.1, 3.2], [-16.6, 59.2, 3.9, 8.7, 2.7], [16.6, 59.2, 3.9, 8.7, 2.7]]) {
    const G = turn(F, x, z, 0), yt = ye + 0.75;
    for (let i = 0; i < 4; i++) { // 頂板：底小上大（斜的邊），上面一圈平的，然後金色的錐
      const T = turn(G, 0, 0, i * Math.PI / 2), a = h * 0.86, c = h - 0.3, tone = [1.08, 0.98, 0.9, 1.02][i];
      fan(P, [T.p(-a, ye, a), T.p(a, ye, a), T.p(h, ye + 0.45, h), T.p(-h, ye + 0.45, h)], creamD, 0.82); fan(P, [T.p(-h, ye + 0.45, h), T.p(h, ye + 0.45, h), T.p(h, yt, h), T.p(-h, yt, h)], cream);
      fan(P, [T.p(-h, yt, h), T.p(h, yt, h), T.p(c, yt, c), T.p(-c, yt, c)], cream, 0.95);
      fan(P, [T.p(-c, yt, c), T.p(c, yt, c), T.p(0, yt + rise, 0)], gold, tone, [[0, 0], [c / 1.5, 0], [c / 3, h / 3]]);
      rod(P, T.p(c, yt, c), T.p(0, yt + rise, 0), 0.1, 0.08, gold, { seg: 3, k: 1.2 });
      for (let r = 1; r < 6; r++) { const t = r / 6, w = c * (1 - t), y = yt + rise * t; fan(n, [T.p(-w, y - 0.03, w + 0.06), T.p(w, y - 0.03, w + 0.06), T.p(w - 0.05, y + 0.03, w + 0.02), T.p(-w + 0.05, y + 0.03, w + 0.02)], brace, 0.8); }
    }
    const a = h * 0.86; fan(P, [G.p(-a, ye, -a), G.p(a, ye, -a), G.p(a, ye, a), G.p(-a, ye, a)], creamD, 0.6);
    for (const zz of [-0.5, 0.5]) { if (x) curveY(G, 0, zz * h, Y0, ye + 0.02, h * 0.72, 0.42); else for (const cx of [-2.35, 2.35]) curveY(G, cx, zz * h, Y0, ye + 0.02, 2.25, 0.42); }
  }

  // ---------------------------------------------------------------- 兩側的小傘亭：主屋頂的迷你版（9 摺）
  for (const sd of [-1, 1]) {
    const a = sd * 99 * RAD, r = sd < 0 ? 58.6 : 59.4, m = sd < 0 ? 1.04 : 0.96, X = Math.sin(a) * r, Z = Math.cos(a) * r, G = turn(F, X, Z, 0), y0 = Y0 + 3.1;
    const pr = [[9.9, 0], [8, 0.95], [5.9, 2.15], [3.9, 3.9], [2.3, 6], [1.25, 8.3]].map(([rr, y]) => [rr * m, y * m]);
    const pp = (j, i, dy = 0, dr2 = 0) => { const v = j % 1 ? -0.15 : j % 2 ? 1 : -1, [rr, y] = pr[i], t = j * 20 * RAD; return G.p(Math.sin(t) * (rr + dr2 + (i ? 0 : v * 0.35)), y0 + y + v * 0.75 * rr / 10 + dy, Math.cos(t) * (rr + dr2 + (i ? 0 : v * 0.35))); };
    for (let j = 0; j < 18; j++) {
      sheet(P, pr.map((_, i) => [pp(j, i), pp(j + 0.5, i), pp(j + 1, i)]), gold, (i, c) => (c === 1 ? 0.98 : (c === 0) === (j % 2 === 1) ? 1.12 : 0.68), (i, c) => [c * 0.4, i * 0.5]);
      fan(P, [pp(j, 0, -0.4, -0.2), pp(j + 1, 0, -0.4, -0.2), pp(j + 1, 0), pp(j, 0)], fascia, 0.95);
      fan(Q, [G.p(0, y0 + 2.2, 0), pp(j + 1, 0, -0.4, -0.2), pp(j, 0, -0.4, -0.2)], under, [0.5, 1, 1]);
      if (j % 2) for (let i = 0; i < 5; i++) rod(P, pp(j, i, 0.04), pp(j, i + 1, 0.04), 0.13, 0.1, gold, { seg: 3, k: 1.18 });
      if (j % 2 === 0) { const t = j * 20 * RAD, x = Math.sin(t) * 7.4 * m, z = Math.cos(t) * 7.4 * m; cyl(P, G, x, z, 0.24, 0.2, Y0, y0 + 0.75, cream, { seg: 5, m: 0 }); site.post(x, z, 0.35, G); }
    }
    const t = y0 + 8.3 * m; lathe(P, G, 0, 0, [[1.4 * m, t - 0.15], [1.5 * m, t], [1.05 * m, t + 0.9]], goldS, { seg: 10 }); lathe(GL, G, 0, 0, [[0.95 * m, t + 0.85], [0.14, t + 2.3]], silver, { seg: 8 }); rod(Q, G.p(0, t + 2.2, 0), G.p(0, t + 4.8, 0), 0.09, 0.05, steel, { seg: 4 });
  }
}
