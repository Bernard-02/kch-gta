// 婆羅洲文化博物館（Borneo Cultures Museum）：金色翹角屋頂、一圈細長的白色尖拱、菱形編織牆，正面（東北，方位 27°）中央一座大拱，裡面是深藍玻璃＋金色菱格。
// 在玩家走得到的範圍外面（正面離邊界約 35 公尺），是看得到、走不到的大背景：大形、比例、顏色優先，細節省著。
// 參考：/home/claude/refs/landmarks/borneo_cultures_museum_sv4.jpg（空拍，驗收）、sv1（街上，驗收）、sv2、sv3。尺寸是拿 sv4、sv1 兩張一起解出來的（誤差約 2 像素）。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 屋頂正中央，x 往右（站在正面外頭看，所以 +x 是西北）、z 朝正面外頭。高度 0 = 登記點的地面（馬路 +4.5）。
import { C, WHITE, paint, shade, panel, cyl, fan, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), GL = site.K('glass'), S = site.K('lsign');
  const u0 = P.u.length;                                                // 最後把灰泥貼圖放得很大 = 素面（白拱才不會像大理石）
  const gold = shade(C('#df9f45'), 1.55), rib = paint('#d9d2c1', 1.45), under = C('#3a2c33'), cave = C('#1d1a20'), glassC = C('#1b2338'), line = C('#d9cfae'), black = C('#33353a'), pave = C('#77756f'), wallG = paint('#aaa498', 1.2), plant = C('#d9dad6'), deck = C('#a3a6a8');
  // ---- 座標、尺寸
  const O = [-804.2, -467.4], BR = 27 * Math.PI / 180;
  const F = new Frame(O[0], -O[1], -Math.cos(BR), -Math.sin(BR), Math.sin(BR), -Math.cos(BR));
  const YF = 0.75, YS = 25.5, YP = 33.1, YB = 40.2, YO = 34.6;         // 平台、起拱、小拱頂、大拱頂、屋頂正中央
  const W0 = 4, W1 = 23.6, RD = 0.6;                                   // 菱形牆的底和頂；拱肋厚度的一半
  const IN = 8.4, RG = 12, WL = 0.83;                                  // 小拱的筒狀屋脊往裡多深（起拱處、脊）；牆在筒脊深度的幾成
  const p3 = (a, y) => F.p(a[0], y, a[1]), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), add = (a, d, k) => [a[0] + d[0] * k, a[1] + d[1] * k];

  // ---- 柱子：正面、背面 4＋1＋4 座拱，左右 3＋1＋3
  const fr = [45.4, 36.9, 28.4, 19.9, 11.4].map((x) => [x, 33.9 + (45.4 - x) / 34 * 6.9]), sd = [33.9, 26.4, 18.9, 11.4].map((z) => [45.4 - (33.9 - z) / 22.5 * 1.5, z]);
  const front = [...fr.map(([x, z]) => [-x, z]), ...fr.slice().reverse()], right = [...sd, ...sd.slice().reverse().map(([x, z]) => [x, -z])], neg = (l) => l.map(([x, z]) => [-x, -z]);
  const SIDES = [front, right, neg(front), neg(right)];                 // 每一面從外面看左 → 右
  const Qc = [35.8, 26.3], Rc = [40.9, 30.4], Wc = [38.3, 28.2];        // 轉角（+x、+z 那一角）：交叉拱裡面的角、脊的交點、牆角

  // ---- 平滑的格子面：g[列][行] 是世界座標，up：法線朝上（1）或朝下（-1）。uv(列, 行)
  const skin = (B, g, col, up, uv, k = 1) => {
    const R = g.length, N = g[0].length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], nm = [];
    let s = 0;
    for (let r = 0; r < R; r++) for (let c = 0; c < N; c++) {
      let rr = r, n, l; do { const u = sub(g[rr][Math.min(N - 1, c + 1)], g[rr][Math.max(0, c - 1)]), v = sub(g[Math.min(R - 1, rr + 1)][c], g[Math.max(0, rr - 1)][c]); n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; l = Math.hypot(...n); } while (l < 1e-6 && rr-- > 0);
      n = n.map((q) => q / (l || 1)); s += n[1]; nm.push(n);
    }
    const f = s * up < 0 ? -1 : 1, o = B.p.length / 3;
    for (let r = 0; r < R; r++) for (let c = 0; c < N; c++) { const n = nm[r * N + c], t = uv ? uv(r, c) : [0, 0]; B.p.push(...g[r][c]); B.n.push(n[0] * f, n[1] * f, n[2] * f); B.c.push(col.r * k, col.g * k, col.b * k); B.u.push(t[0], t[1]); }
    for (let r = 0; r < R - 1; r++) for (let c = 0; c < N - 1; c++) { const a = o + r * N + c, b = a + 1, d = a + N, e = d + 1; if (f > 0) B.i.push(a, b, e, a, e, d); else B.i.push(a, e, b, a, d, e); }
  };
  // 金屬屋面的直縫：一格 = 8 道，u 來回反著用（0→1→0…）就能一直接下去
  const sm = kit.art(128, 16, (g, w, h) => { g.fillStyle = '#f3f1ec'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) { const x = i * 16; g.fillStyle = '#e6e2da'; g.fillRect(x, 0, 8, h); g.fillStyle = '#b3a690'; g.fillRect(x + 7, 0, 2, h); } });
  const seam = (r) => [r % 2 ? sm[2] : sm[0], (sm[1] + sm[3]) / 2];

  // ---- 尖拱：半寬 a、高 h，曲線是對著 sv4、sv1 兩張照片擬合的。回傳 [沿弦的位置 -a..a, 高]，左 → 頂 → 右共 2n＋1 點（弧長等分）
  const ogive = (a, h, n, p, e) => {
    const d = Array.from({ length: 121 }, (_, i) => { const y = i / 120; return [-a * Math.max(0, 1 - y ** p) ** e, h * y]; }), L = [0]; for (let i = 1; i <= 120; i++) L.push(L[i - 1] + Math.hypot((d[i][0] - d[i - 1][0]) / a, (d[i][1] - d[i - 1][1]) / h * 1.6)); // 等分用一樣的比例算，轉角兩面的筒脊才接得起來
    const l = Array.from({ length: n + 1 }, (_, k) => { const t = L[120] * k / n; let i = 1; while (i < 120 && L[i] < t) i++; return mix(d[i - 1], d[i], Math.min(1, (t - L[i - 1]) / (L[i] - L[i - 1]))); });
    return [...l, ...l.slice(0, n).reverse().map(([s, y]) => [-s, y])];
  };

  // ---- 菱形編織牆：一格 = 3 個大菱形寬 × 1 個高，每一跨截一段來用
  const DW = 3.6, art = kit.art(252, 200, (g, w, h) => {
    const u = w / 6, v = h / 2, dia = (cx, cy, f) => { g.beginPath(); f.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](cx + x * u, cy + y * v)); g.closePath(); g.fill(); };
    const full = [[0, -1], [1, 0], [0, 1], [-1, 0]], A = [[-0.4, -0.6], [0.05, -0.15], [-0.1, 0.13], [0.42, 0.58], [0, 1], [-1, 0]], B = [[0, -1], [0.42, -0.58], [-0.05, -0.1], [0.17, 0.17], [-0.22, 0.78], [-1, 0]];
    for (let i = -1; i <= 3; i++) for (const [cx, cy, L, k] of [[(2 * i + 1) * u, v, A, 0], [2 * i * u, 0, B, 1], [2 * i * u, h, B, 1]]) { g.fillStyle = k ? '#887d58' : '#91865f'; dia(cx, cy, full); g.fillStyle = k ? '#dcc49a' : '#d2b88e'; dia(cx, cy, L); }
    g.strokeStyle = '#2f281d'; g.lineWidth = 2.2; g.beginPath(); for (let i = -2; i <= 6; i += 2) { g.moveTo(i * u - u, 0); g.lineTo(i * u + u, h); g.moveTo(i * u + u, 0); g.lineTo(i * u - u, h); } g.stroke();
  });
  const weaveK = { r: 1.6, g: 1.58, b: 1.52 };
  let run = 0;
  const weave = (a, b) => { // 兩點之間一道牆，花紋接著上一道往下走
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(L / (DW * 2)), H = (W1 - W0) / 2, U = (d) => art[0] + (art[2] - art[0]) * d / (DW * 3);
    for (let i = 0; i < n; i++) { const p = mix(a, b, i / n), q = mix(a, b, (i + 1) / n), w = L / n, o = run % DW, u0 = U(o), u1 = U(o + w); run += w; for (let j = 0; j < 2; j++) fan(S, [p3(p, W0 + H * j), p3(q, W0 + H * j), p3(q, W0 + H * (j + 1)), p3(p, W0 + H * (j + 1))], weaveK, 1, [[u0, art[1]], [u1, art[1]], [u1, art[3]], [u0, art[3]]]); }
  };

  const wallPts = [], outer = [], INN = [];
  SIDES.forEach((cols, si) => {
    const nb = cols.length - 1, big = nb / 2 - 0.5;
    const dir = (i) => { const a = cols[i], b = cols[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return { l, t: [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n: [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }; };
    // 這一面左右兩端的轉角（正面：左端是 -x、右端是 +x；其他三面轉過去）
    const cor = (pt, end) => { const m = [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]][si][end]; return [pt[0] * m[0], pt[1] * m[1]]; };
    const inn = cols.map((c, i) => { const n = i <= big ? dir(Math.max(1, Math.min(i, big - 1))).n : dir(Math.min(nb - 2, Math.max(i - 1, big + 1))).n; return i === 1 ? cor(Qc, 0) : i === nb - 1 ? cor(Qc, 1) : add(c, n, -IN); }); // 每根柱子往裡的那條天溝的盡頭
    const wl = cols.map((c, i) => mix(c, inn[i], WL)); INN.push(inn);
    for (let i = 0; i < nb; i++) {
      const D = dir(i), isB = i === big, a = cols[i], b = cols[i + 1], cw = isB ? 0.85 : 0.65, hw = D.l / 2, h = (isB ? YB : YP) - YS, lean = isB ? 6 : 3.8, n = isB ? 10 : 6, sh = isB ? [1.48, 0.72] : [1.98, 0.8], mid = mix(a, b, 0.5);
      const G0 = ogive(hw, h, n, ...sh), G1 = ogive(hw - cw, h - cw * 1.35, n, ...sh), out = (y) => lean * Math.max(0, y / h) ** 2.3;
      const at = ([s, y], z) => { const q = add(add(mid, D.t, s), D.n, out(y) + z); return F.p(q[0], YS + y, q[1]); };
      const gb = G0.map((p) => at(p, -RD)), ib = G1.map((p) => at(p, -RD)), m = 2 * n;
      for (let j = 0; j < m; j++) { // 白色拱肋：正面、上緣、下緣
        fan(P, [at(G0[j], RD), at(G1[j], RD), at(G1[j + 1], RD), at(G0[j + 1], RD)], rib, 1);
        fan(P, [at(G0[j], RD), at(G0[j + 1], RD), gb[j + 1], gb[j]], rib, 0.95);
        fan(P, [at(G1[j + 1], RD), at(G1[j], RD), ib[j], ib[j + 1]], rib, 0.62);
      }
      const half = (f) => [[0, n], [n, m]].forEach(([c0, c1]) => f(c0, c1 - c0 + 1));
      if (isB) { // 大拱：一整條喇叭狀的筒脊，一路收到屋頂正中央
        const top = p3([0, 0], YO), M = 8;
        half((c0, N) => skin(S, Array.from({ length: M + 1 }, (_, r) => Array.from({ length: N }, (_, c) => mix(gb[c0 + c], top, r / M))), gold, 1, seam));
        const cl = (r) => ib.map((q) => { const e = mix(q, top, r); e[1] -= r * 2; return e; }), end = cl(0.24);
        half((c0, N) => skin(Q, [ib.slice(c0, c0 + N), end.slice(c0, c0 + N)], under, -1, null, 1));
        fan(Q, [...end].reverse(), cave, 0.4);                              // 拱裡最深處
        const A = p3(wl[i], YS), A0 = p3(wl[i], W1), B = p3(wl[i + 1], YS), B0 = p3(wl[i + 1], W1);
        fan(Q, [A0, B0, end[m], end[0]], cave, 1); fan(Q, [A0, end[0], A], cave, 1); fan(Q, [B0, B, end[m]], cave, 1);
        fan(Q, [ib[0], A, end[0]], under, 0.8); fan(Q, [ib[m], end[m], B], under, 0.8);
      } else {
        const c0i = i === 0 ? 0 : i === nb - 1 ? 1 : -1;
        const tgt = c0i < 0 ? G0.map(([s, y]) => { const f = (s / hw + 1) / 2, q = add(mix(inn[i], inn[i + 1], f), D.n, -(RG - IN) * y / h); return F.p(q[0], YS + y * (1 - 0.4 / h), q[1]); })
          : G0.map(([s, y], j) => { // 轉角：兩面的筒脊互相穿過去（交叉拱）
            const f = s / hw, qc = cor(Qc, c0i), rc = cor(Rc, c0i), cc = c0i ? b : a, e = c0i ? f : -f, q = e >= 0 ? mix(rc, cc, e) : mix(rc, qc, -e); return e > 0.999 ? gb[j] : F.p(q[0], YS + y, q[1]);
          });
        half((k0, N) => skin(S, [0, 0.5, 1].map((t) => gb.slice(k0, k0 + N).map((q, c) => mix(q, tgt[k0 + c], t))), gold, 1, seam));
        const lo = (l, t) => ib.map((q, j) => { const e = mix(q, l[j], t); e[1] -= 0.35 * t; return e; });
        if (c0i < 0) {
          fan(Q, tgt, cave, 1);                                           // 筒脊朝屋頂中央那一頭：黑色的開口
          const e = lo(tgt, WL), e1 = lo(tgt, 0.97); half((k0, N) => skin(Q, [ib.slice(k0, k0 + N), e1.slice(k0, k0 + N)], under, -1, null, 1)); // 拱底比封板再深一點，陰影才不會漏光
           fan(Q, [...e].reverse(), cave, 0.3);
          fan(Q, [p3(wl[i], W1), p3(wl[i + 1], W1), p3(wl[i + 1], YS - 0.32), p3(wl[i], YS - 0.32)], cave, 1);
        } else half((k0, N) => skin(Q, [ib.slice(k0, k0 + N), lo(tgt, 1).slice(k0, k0 + N)], under, -1, null, 1));
      }
      // 牆
      if (isB && si === 0) for (const [p, q] of [[wl[i], [-9.3, wl[i][1]]], [[9.3, wl[i][1]], wl[i + 1]]]) weave(p, q);
      else if (isB) { const p = mix(wl[i], wl[i + 1], 0.86), q = mix(wl[i], wl[i + 1], 0.93); weave(wl[i], p); weave(q, wl[i + 1]); fan(GL, [p3(p, W0), p3(q, W0), p3(q, W1), p3(p, W1)], glassC); }
      else { const l = i ? wl[i] : cor(Wc, 0), r = i < nb - 1 ? wl[i + 1] : cor(Wc, 1); weave(l, r); if (i === 0 || i === nb - 1) fan(Q, [p3(l, W1), p3(r, W1), p3(r, YS + 0.1), p3(l, YS + 0.1)], cave, 1); }
    }
    // 柱子（轉角那根兩面共用，只算在左邊那一面）
    cols.slice(0, nb).forEach((c, i) => {
      const wa = i === big + 1 ? 0.85 : 0.65, wb = i === big ? 0.85 : 0.65, t = (i <= big && i ? dir(i - 1) : dir(i)).t;
      const p = F.p(c[0], 0, c[1]), G = new Frame(p[0], p[2], F.tx * t[0] + F.nx * t[1], F.tz * t[0] + F.nz * t[1], -F.tx * t[1] + F.nx * t[0], -F.tz * t[1] + F.nz * t[0]);
      if (i) { const v = i <= big ? dir(i - 1).t : dir(i).t, w1 = Math.max(wa, wb) + 0.05, f = (q, s, y) => p3(add(q, v, s), y), a0 = add(c, [-v[1], v[0]], -RD + 0.02); fan(Q, [f(wl[i], -w1, YS - 0.3), f(wl[i], w1, YS - 0.3), f(a0, w1, YS - 0.04), f(a0, -w1, YS - 0.04)], under, 0.8); } // 柱子後面兩條筒脊之間的溝底
      G.box(P, -wa, wb, YF - 0.1, YS + (i ? 0 : 0.6), i ? -RD : -0.66, i ? RD : 0.66, rib, 'fblr', 3, 0.97);
    });
    wallPts.push(cor(Wc, 0), ...wl.slice(1, nb));
    cols.slice(0, nb).forEach((c, i) => outer.push(add(c, i ? dir(i <= big ? i - 1 : i).n : (() => { const u = dir(0).n; return [u[0] - u[1], u[1] + u[0]]; })(), 2.6)));
  });

  // ---- 屋頂四個角的大斜面（中央 → 大拱腳 → 轉角 → 旁邊的大拱腳），邊緣收在小拱筒脊的盡頭
  const ff = [11.4, 40.8 - RD], ss = [43.9 - RD, 11.4];
  const slope = (x, z) => { const [a, b] = z * Qc[0] > x * Qc[1] ? [ff, Qc] : [Qc, ss], d = a[0] * b[1] - a[1] * b[0], h = YS - YO, m = h * (b[1] - a[1]) / d, n = h * (a[0] - b[0]) / d; return YO + m * x + n * z; };
  const facet = (l, ax, mx, mz) => { // 沿 ax（0 = x、1 = z）每 5 公尺切一條，貼直縫
    for (let k = 0; k < 9; k++) {
      let q = l; for (const [d, sg] of [[k * 5, 1], [k * 5 + 5, -1]]) { const o = []; q.forEach((a, i) => { const b = q[(i + 1) % q.length], fa = (a[ax] - d) * sg, fb = (b[ax] - d) * sg; if (fa >= 0) o.push(a); if ((fa > 0 && fb < 0) || (fa < 0 && fb > 0)) o.push(mix(a, b, fa / (fa - fb))); }); q = o; if (q.length < 3) break; }
      if (q.length < 3) continue; if (mx * mz < 0) q = [...q].reverse();
      fan(S, q.map((a) => p3([a[0] * mx, a[1] * mz], a[2])), gold, ax ? 1 : 0.95, q.map((a) => { const t = a[ax] / 5 - k; return [sm[0] + (sm[2] - sm[0]) * (k % 2 ? 1 - t : t), (sm[1] + sm[3]) / 2]; }));
    }
  };
  for (const [mx, mz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
    const H = (a) => [a[0], a[1], slope(a[0], a[1])], E1 = H([ff[0] * 0.8, ff[1] * 0.8]), E2 = H([ss[0] * 0.8, ss[1] * 0.8]), I = INN[0], J = INN[1], q0 = [...Qc, YS], C0 = [0, 0, YO];
    facet([C0, E1, H(I[6]), H(I[7]), q0], 0, mx, mz); facet([C0, q0, H(J[2]), E2], 1, mx, mz);
    const i5 = [...I[5], YS + 0.05], j3 = [...J[3], YS + 0.05]; facet([E1, [...ff, YS], i5], 0, mx, mz); facet([E1, i5, H(I[6])], 0, mx, mz); facet([E2, H(J[2]), j3], 1, mx, mz); facet([E2, j3, [...ss, YS]], 1, mx, mz);
    // 屋頂上的機房：平頂的灰色平台，從斜面裡露出來
    const bx = (x0, x1, y, z0, z1, col, k = 1) => F.box(Q, Math.min(x0 * mx, x1 * mx), Math.max(x0 * mx, x1 * mx), slope(x1, z1) - 0.4, y, Math.min(z0 * mz, z1 * mz), Math.max(z0 * mz, z1 * mz), col, 'fblrt', 0, k);
    if (mx < 0 && mz > 0) { bx(20.5, 28, 31.4, 17, 23, plant); bx(15.5, 20.2, 29.6, 19, 25, deck); for (const x of [16.4, 18.3]) F.box(Q, -x - 1.4, -x, 29.6, 31, 20, 21.6, black, 'fblrt', 0); }
    else { bx(20, 33, 29.9, 10.5, 22, deck); bx(24, 27, 31.2, 12, 20, plant, 0.9); bx(29, 32, 30.8, 11.5, 16, plant, 0.75); }
  }
  cyl(Q, F, 0, 0, 2, 0.5, YO - 0.25, YO + 0.55, C('#c08a3e'), { seg: 8, k0: 0.85, m: 0, top: true });

  // ---- 正面中央的玻璃：往前凸的深藍玻璃盒子＋金色菱格
  const ZG = 37, XG = 9.3, crown = [[XG, 23.5], [7.9, 26.1], [5.6, 28.9], [2.9, 31.4], [0, 33.2]], G = (x, y, z = ZG) => F.p(x, y, z);
  const rim = [...crown.map(([x, y]) => [x, y]), ...crown.slice(0, 4).reverse().map(([x, y]) => [-x, y])];
  fan(GL, [[-XG, W0], [XG, W0], ...rim].map(([x, y]) => G(x, y)), glassC, 1);
  { const l = [[XG, W0], ...rim, [-XG, W0]]; for (let i = 0; i < l.length - 1; i++) fan(GL, [G(...l[i]), G(...l[i], 33.2), G(...l[i + 1], 33.2), G(...l[i + 1])], glassC, 0.7); }
  const hi = (x) => { const a = Math.abs(x); for (let i = 0; i < 4; i++) if (a >= crown[i + 1][0]) { const [x0, y0] = crown[i], [x1, y1] = crown[i + 1]; return y0 + (y1 - y0) * (x0 - a) / (x0 - x1); } return crown[4][1]; };
  const bar = (x0, y0, x1, y1, w = 0.13, z = ZG + 0.2) => { const l = Math.hypot(x1 - x0, y1 - y0), a = (y0 - y1) / l * w, b = (x1 - x0) / l * w; fan(Q, [G(x0 - a, y0 - b, z), G(x1 - a, y1 - b, z), G(x1 + a, y1 + b, z), G(x0 + a, y0 + b, z)], line, 1.15); };
  const NP = 4.45, SL = 2 * NP / XG, Y0 = 5.6;                            // 菱格：中間那一排交點的間距、斜率
  for (let k = -3; k <= 10; k++) for (const s of [1, -1]) {
    const c = Y0 + NP * k; let a = null, e = null;
    for (let x = -XG; x <= XG + 1e-6; x += 0.1) { const y = c + s * SL * x; if (y >= W0 && y <= hi(x)) { if (a === null) a = x; e = x; } }
    if (a !== null && e - a > 0.8) bar(a, c + s * SL * a, e, c + s * SL * e, 0.095, ZG + (s > 0 ? 0.2 : 0.24));
    if (s > 0 && k >= 0 && c < 32.6) { // 中間那一排小菱形（裡面沒有線）
      const r1 = 0.78, d = [[-r1, 0], [0, -r1], [r1, 0], [0, r1]]; fan(GL, d.map(([x, y]) => G(x, c + y, ZG + 0.34)), glassC);
      d.forEach(([x, y], i) => { const e2 = d[(i + 1) % 4]; bar(e2[0], c + e2[1], x, c + y, 0.095, ZG + 0.4); });
    }
  }
  // 玻璃底下的橫樑和館名、大門
  F.box(Q, -9.8, 9.8, 2.95, W0, 33.2, ZG + 0.35, C('#4a4b4e'), 'flrtd', 0);
  const name = kit.art(460, 44, (g, w, h) => { g.fillStyle = '#1f2023'; g.fillRect(0, 0, w, h); g.fillStyle = '#f3e9c8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 38px "Barlow Condensed", "Arial Narrow", Arial, sans-serif'; const t = 'BORNEO CULTURES MUSEUM'; g.translate(w / 2, h * 0.54); g.scale(w * 0.96 / g.measureText(t).width, 1); g.fillText(t, 0, 0); });
  panel(S, F, -4.8, 4.8, 3.01, 3.95, ZG + 0.5, name, shade(WHITE, 1.4));
  for (const x of [-9.4, -3.2, 3.2, 9.4]) F.box(Q, x - 0.35, x + 0.35, YF, 2.95, 34, ZG + 0.2, C('#6a6b6d'), 'flr', 0);

  // ---- 牆底下：懸空的底面、退進去的深色玻璃、一圈柱子
  const N = wallPts.length, ins = wallPts.map(([x, z]) => [x * 0.93, z * 0.92]);
  wallPts.forEach((a, i) => {
    const b = wallPts[(i + 1) % N], a1 = ins[i], b1 = ins[(i + 1) % N];
    fan(Q, [p3(b, W0), p3(a, W0), p3(a1, W0), p3(b1, W0)], cave, 1.2); fan(GL, [p3(a1, YF), p3(b1, YF), p3(b1, W0), p3(a1, W0)], C('#22262d'), 1);
    cyl(Q, F, a[0] * 0.985, a[1] * 0.985, 0.45, 0.45, YF, W0, black, { seg: 5, m: 0 });
  });
  // ---- 平台：石板地、灰色擋土牆（後面的地比較低，往下多做 5 公尺），正面黑色石階
  const ring = outer.map((a, i) => [a, outer[(i + 1) % outer.length]]), O2 = [0, 0];
  for (const [a, b] of ring) { fan(Q, [p3(O2, YF), p3(a, YF), p3(b, YF)], pave, 1); fan(P, [p3(a, -5), p3(b, -5), p3(b, YF), p3(a, YF)], wallG, 0.9, [[0, 0], [3, 0], [3, 1.9], [0, 1.9]]); }
  const st = outer.slice(2, 8); // 正面第三根到倒數第三根柱子
  for (let k = 0; k < 5; k++) {
    const off = (d) => st.map(([x, z], i) => [x * (1 + (i === 0 || i === 5 ? 0.012 : 0.02) * d), z + d * (i === 0 || i === 5 ? 0.4 : 1)]), a = off(k * 0.8), b = off((k + 1) * 0.8), y = YF - 0.14 * (k + 1), kk = k % 2 ? 0.8 : 1.05;
    for (let i = 0; i < 5; i++) { fan(Q, [p3(b[i], y), p3(b[i + 1], y), p3(a[i + 1], y), p3(a[i], y)], black, kk); fan(Q, [p3(b[i], y - (k === 4 ? 1.2 : 0.14)), p3(b[i + 1], y - (k === 4 ? 1.2 : 0.14)), p3(b[i + 1], y), p3(b[i], y)], black, 0.7); }
    fan(Q, [p3(a[0], y), p3(a[0], -1), p3(b[0], -1), p3(b[0], y)], black, 0.7); fan(Q, [p3(b[5], y), p3(b[5], -1), p3(a[5], -1), p3(a[5], y)], black, 0.7);
  }
  for (let i = u0; i < P.u.length; i++) P.u[i] *= 0.0008;
  site.solidPoly();
}
