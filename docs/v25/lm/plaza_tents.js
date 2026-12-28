// 方塔旁廣場（舊的大帳篷拆掉之後的空廣場）東南邊的兩樣白色帆布：
// 1. 兩座連在一起的尖頂帳篷（外框 #98992 那塊），頂上藍灰色尖帽、邊緣一圈深藍包邊、角上細柱。
// 2. 沿著 Sarawak Steamship 倉庫後面（西北側）的波浪形帆布連廊，十格、約 44 公尺：每一格中間鼓起來、接縫落到樑上，底下兩排深藍細柱和桁架樑。在外框外面。
// 都沒有牆，底下走得過去（柱子擋人）。參考：/home/claude/refs/landmarks/steamship_sv4.jpg（驗收角度）、sv6（遠處的帳篷尖）、sat、waterfront_plaza_night.jpg
//
// 平面全部直接用資料座標 [東, 北]；連廊的位置是衛星圖上那一條白帆布，扣掉高度造成的偏移。
import { C, paint, shade, fan, rod, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), n = site.N('prop'), np = site.N('lwall'), aw = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length);
  const cloth = paint('#e2e5e8', 1.18), clothIn = paint('#f4efe5', 2.25), navy = paint('#33425c', 1.15), navyD = C('#2c3850'), cap = paint('#364d66', 1.05), post = C('#3b475c'), steel = C('#8d979f');
  const W = (e, m, y) => [e, y, -m], stand = (e, m, r) => kit.world.addCircle(e, -m, r);
  // 平滑的一張網子：rows[j][i] 是世界座標的點；loop = 每一圈頭尾相接。flip = 朝下的那一面
  const skin = (B, rows, col, ks, flip, loop) => {
    const J = rows.length, I = rows[0].length, N = rows.map((r) => r.map(() => [0, 0, 0])), idx = [];
    for (let j = 0; j < J - 1; j++) for (let i = 0; i < I - (loop ? 0 : 1); i++) {
      const i2 = (i + 1) % I, a = rows[j][i], b = rows[j][i2], c = rows[j + 1][i2], d = rows[j + 1][i], u = [0, 1, 2].map((k) => c[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - b[k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const [y, x] of [[j, i], [j, i2], [j + 1, i2], [j + 1, i]]) for (let k = 0; k < 3; k++) N[y][x][k] += m[k];
      idx.push([j * I + i, j * I + i2, (j + 1) * I + i2], [j * I + i, (j + 1) * I + i2, (j + 1) * I + i]);
    }
    const s = B.p.length / 3, g = flip ? -1 : 1;
    rows.forEach((r, j) => r.forEach((p, i) => { const q = N[j][i], l = Math.hypot(...q) || 1, k = ks(i, j); B.p.push(...p); B.n.push(g * q[0] / l, g * q[1] / l, g * q[2] / l); B.c.push(col.r * k, col.g * k, col.b * k); B.u.push(0, 0); }));
    for (const [a, b, c] of idx) B.i.push(s + a, s + (flip ? c : b), s + (flip ? b : c));
  };
  const pole = (e, m, y0, y1, r, col = post, B = Q) => { const G = new Frame(e, -m, 1, 0, 0, 1); G.box(B, -r, r, y0, y1, -r, r, col, 'fblr', 0); };

  // ================================================================ 兩座尖頂帳篷：外框從中間斜斜分成兩塊，共用一條天溝
  const V = [[-374.5, 35.4], [-374.1, 40.6], [-369.4, 41.3], [-371.1, 52.7], [-382, 51.1], [-382.5, 46.2], [-387, 43.7], [-385.3, 33.6]];
  const HC = [5.0, 4.55, 5.0, 5.0, 5.0, 4.55, 5.0, 5.0], E = 5, R = 5, RR = 0.62, YR = 7.75; // 角的高度、每邊幾段、幾圈
  for (const [ids, [ae, an]] of [[[7, 0, 1, 5, 6], [-380.3, 39.2]], [[1, 2, 3, 4, 5], [-375.4, 45.9]]]) {
    const rim = [], hem = [];
    ids.forEach((v, k) => {
      const w = ids[(k + 1) % 5], a = V[v], b = V[w], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, seam = v % 4 === 1 && w % 4 === 1; // 逆時針：往裡 = 左手邊
      for (let i = 0; i < E; i++) { const f = i / E, s = Math.sin(Math.PI * f), pull = seam ? 0 : L * 0.075 * s; rim.push(W(a[0] + (b[0] - a[0]) * f + nx * pull, a[1] + (b[1] - a[1]) * f + ny * pull, HC[v] + (HC[w] - HC[v]) * f + (seam ? 0.55 : -0.5) * s)); hem.push(!seam); }
    });
    const rows = Array.from({ length: R + 1 }, (_, j) => rim.map(([x, y, z]) => { const dx = x - ae, dz = z + an, l = Math.hypot(dx, dz), t = 1 - (1 - j / R) ** 1.12, k = 1 - t * (1 - RR / l); return [ae + dx * k, y + (YR - y) * (0.24 * t + 0.76 * t ** 2.3), -an + dz * k]; }));
    skin(P, rows, cloth, (i, j) => (i % 2 ? 1 : 0.83) * (0.94 + 0.012 * j), false, true); skin(P, rows, clothIn, (i, j) => (i % 2 ? 1 : 0.88) * (1 - 0.05 * j), true, true);
    rim.forEach((p, i) => { if (!hem[i]) return; const q = rim[(i + 1) % rim.length], d = 0.17, a = [p[0], p[1] - d, p[2]], b = [q[0], q[1] - d, q[2]]; fan(P, [a, b, q, p], navy); fan(P, [b, a, p, q], navy, 0.7); }); // 深藍包邊
    for (let i = 0; i < 12; i++) { const c = (k, r, y) => { const g = k / 12 * Math.PI * 2; return W(ae + Math.cos(g) * r, an + Math.sin(g) * r, y); }, t = W(ae, an, 9.1); fan(P, [c(i, 0.72, 7.68), c(i + 1, 0.72, 7.68), t], cap, 0.88 + 0.12 * Math.sin(i / 12 * 6.28)); fan(np, [c(i + 1, 0.72, 7.68), c(i, 0.72, 7.68), W(ae, an, 8.9)], cap, 0.6); }
    rod(n, W(ae, an, 9.0), W(ae, an, 9.4), 0.035, 0.015, C('#d9d4bd'), { seg: 4 });
    pole(ae, an, -0.3, 8.4, 0.085); { const G = new Frame(ae, -an, 1, 0, 0, 1); G.box(n, -0.2, 0.2, 0, 0.12, -0.2, 0.2, steel, 'fblrt', 0); } stand(ae, an, 0.24); // 桅桿
  }
  V.forEach(([e, m], i) => { // 角上的細柱、往外拉的鋼索
    const c = [-377.9, 42.6], l = Math.hypot(c[0] - e, c[1] - m), k = 0.32 / l, x = e + (c[0] - e) * k, y = m + (c[1] - m) * k; pole(x, y, -0.3, HC[i] - 0.06, 0.055); stand(x, y, 0.16);
    const G = new Frame(x, -y, 1, 0, 0, 1); G.box(n, -0.15, 0.15, 0, 0.09, -0.15, 0.15, steel, 'fblrt', 0); if (i !== 1 && i !== 5) rod(n, W(x, y, HC[i] - 0.1), W(e, m, 0), 0.014, 0.014, steel, { seg: 3 });
  });

  // ================================================================ 波浪連廊
  const S = [-419.9, 28.1], D = [0.63086, 0.77589], NP = [-D[1], D[0]], M = 10, L = 4.4, HW = 2.15, Y0 = 3.42, RISE = 0.8, U = 6, T = 2; // 起點（靠馬路那一頭）、方向（往東北、朝河）、格數、每格長、半寬
  const at = (s, v, y) => W(S[0] + D[0] * s + NP[0] * v, S[1] + D[1] * s + NP[1] * v, y);
  const F = new Frame(S[0], -S[1], D[0], -D[1], -NP[0], NP[1]); // x 沿連廊、z 朝倉庫那一側（= −v）
  const bump = (a, b) => Math.sin(Math.PI * a) * (0.62 + 0.38 * Math.sin(Math.PI * b)); // 接縫（a = 0、1）是平的，兩側的邊拱一點、中線最高
  for (let q = 0; q < M; q++) {
    const rows = Array.from({ length: T + 1 }, (_, j) => Array.from({ length: U + 1 }, (_, i) => at(L * (q + i / U), HW * (2 * j / T - 1), Y0 + RISE * bump(i / U, j / T))));
    skin(P, rows, cloth, (i, j) => (i === 0 || i === U ? 0.86 : 1), false, false); skin(P, rows, clothIn, (i, j) => (i === 0 || i === U ? 0.8 : 0.98), true, false);
  }
  for (let q = 0; q <= M; q++) { // 每一格交界的橫樑、柱子
    const s = L * q; F.box(Q, s - 0.05, s + 0.05, Y0 - 0.12, Y0 - 0.02, -HW, HW, navyD, 'lrtd', 0);
    for (const v of [-HW, HW]) { const e = S[0] + D[0] * s + NP[0] * v, m = S[1] + D[1] * s + NP[1] * v; F.box(Q, s - 0.055, s + 0.055, -0.3, Y0, -v - 0.055, -v + 0.055, post, 'fblr', 0); F.box(n, s - 0.14, s + 0.14, 0, 0.08, -v - 0.14, -v + 0.14, steel, 'fblrt', 0); stand(e, m, 0.16); }
  }
  for (const v of [-HW, HW]) { // 兩側的桁架樑：上弦、下弦、斜腹桿
    F.box(P, 0, M * L, Y0 - 0.09, Y0, -v - 0.045, -v + 0.045, navy, 'fblrtd'); F.box(P, 0, M * L, Y0 - 0.42, Y0 - 0.35, -v - 0.035, -v + 0.035, navy, 'fblrtd');
    const m = M * 3, w = 0.02; for (let i = 0; i < m; i++) { const a = M * L * i / m, b = M * L * (i + 1) / m, ya = i % 2 ? Y0 - 0.36 : Y0 - 0.08, yb = i % 2 ? Y0 - 0.08 : Y0 - 0.36; fan(aw, [F.p(a - w, ya, -v), F.p(a + w, ya, -v), F.p(b + w, yb, -v), F.p(b - w, yb, -v)], navyD); }
  }

  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
