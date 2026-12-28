// Jalan Temple 上、Corner of Good Hope 左邊那棟整修中的空樓（建築 #91126）。照 2026-02 的街景：
//   四層的水泥骨架（窗全拆了、看得穿，漆剝落、留著黃褐色的舊漆），中間一格是鏤空花磚牆；外面整圈紅色鋼架——底下是一組一組的 V 形腳（一根直、一根斜），
//   十公尺以上是直柱＋K 形斜撐，鋼架裡又加了兩層樓板，最上面是還沒封頂的紅桁架。樓層之間掛深綠色防塵網；地面一圈灰黑色浪板圍籬、碎石、木條護欄、塑膠路障。
// 參考（只當參考）：/home/claude/refs/v34/site_2026.jpg（東南面）、hope_2026.jpg（東北面、上面的桁架）、refs/v33/bm5.jpg（還沒架鋼架的樣子）。
// 尺寸是把兩張照片的點打回牆面量出來的：樓板 3.9／6.9／9.9／12.9 公尺、鋼架裡的樓板 15.5／18.4、桁架頂 27.9。以前牆上的壁畫沒有畫。推測的：西南、西北兩面，屋裡的隔間。
// 平面：東南面比地圖外框轉了 11 度（照片量的），東北面往內縮 0.7 公尺，鋼架（牆外 0.8 公尺）才不會站到旁邊的小巷裡。
import { C, paint, shade, fan, cyl } from '../lmkit.js';
import { tools } from './atmosferah.js';

export default function build(site, kit) {
  const t = tools(site, 29), { W, Q, A, nq, nw, na, rnd, ed, cross, flat } = t, NT = site.K('canopy'), WD = kit.world, by = kit.baseY || 0;
  const rr = (a, b) => a + (b - a) * rnd(), pick = (l) => l[Math.floor(rnd() * l.length)];
  // ---- 平面
  const V = [[-110.7, -286.4], [-101.8, -277.5], [-122.1, -262.1], [-128.6, -273.6]], r0 = [ed([-110.42, -286.68], [-103.46, -276.21]), ed(V[1], V[2]), ed(V[2], V[3]), ed(V[3], V[0])], OUT = [0, -0.7, 0, 0];
  const ring = (d) => r0.map((e, i) => cross(r0[(i + 3) % 4], OUT[(i + 3) % 4] + d, e, OUT[i] + d)), P = ring(0), E = P.map((p, i) => ed(p, P[(i + 1) % 4])), [SE, NE, NW, SW] = E;   // E：四面牆，x 都是從外面看由左到右
  const ZF = 0.8, qf = ring(ZF), along = (e, p) => (p[0] - e.a[0]) * e.t[0] + (p[1] - e.a[1]) * e.t[1], ends = E.map((e, i) => [along(e, qf[i]), along(e, qf[(i + 1) % 4])]);   // 鋼架那一圈的轉角
  // ---- 高度：水泥樓板 [底, 頂]；鋼架的橫樑
  const SL = [[3.2, 3.76], [6.2, 6.74], [9.08, 10.3], [12.36, 12.86]], FLR = [3.76, 6.74, 9.72, 12.86], H = [3.62, 6.44, 9.22, 12.78, 15.45, 18.35, 20.95, 23.65, 27.9];
  // ---- 顏色
  const conc = paint('#94989b', 1.62), dkc = shade(conc, 0.6), ochre = paint('#d0ac7c', 1.52), cream = paint('#cfc3a4', 1.5), mint = paint('#a9bfb2', 1.5), grime = paint('#6a6761', 1.4), moss = paint('#6d6549', 1.1), red = paint('#c01f36', 1.6), steel = C('#7d858d');
  const inner = C('#4a4641'), net = shade(C('#1fa884'), 1.35), rope = C('#dfe6e2'), sheet = shade(C('#6f757c'), 1.2), wood = shade(C('#a0968a'), 1.15), leaf = shade(C('#6aab3a'), 1.3);

  // ================================================================ 水泥骨架
  const cols = [[[0, 0.42], [3.8, 4.33], [6.05, 6.42], [SE.w - 0.42, SE.w]], [[0, 0.42], [2.04, 2.5], [5.07, 5.42], [8.03, 8.38], [10.8, 11.18], [13.45, 13.85], [16.3, 16.7], [19.2, 19.6], [NE.w - 0.42, NE.w]], [[0, 0.42], [4.1, 4.5], [8.2, 8.6], [NW.w - 0.42, NW.w]], [[0, 0.42], ...[1, 2, 3, 4, 5, 6].map((i) => [i * 3.2 - 0.2, i * 3.2 + 0.2]), [SW.w - 0.42, SW.w]]];
  E.forEach((e, i) => { const G = e.G, k = i < 2 ? 1 : 0.92;
    for (const [a, b] of cols[i]) G.box(W, a, b, -1, SL[3][0] + 0.1, -0.42, 0, conc, 'fblr', 3, k * rr(0.88, 1.08));
    for (const [a, b] of SL) { G.box(W, 0, e.w, a, b, -0.34, -0.035, conc, 'fbd', 3, k * rr(0.9, 1.05)); } });
  { const R = ring(-0.05); FLR.forEach((y, i) => { flat(W, R, y, conc, 0.7); flat(W, R, y - 0.3, dkc, i ? 0.42 : 0.5, false); }); flat(Q, ring(0.3), 0.05, C('#7d766c'), 0.75); }
  // 屋裡：柱子、花磚後面的樓梯間、幾道隔間牆（從外面看進去是暗的）
  const I = SE.G;
  for (const x of [3.9, 7.9]) for (const z of [-4.6, -7.4, -10.4, -13.6, -16.6, -19.4]) I.box(Q, x - 0.2, x + 0.2, 0, 12.4, z - 0.2, z + 0.2, inner, 'fblr', 0, 1.1);
  for (const [x0, x1, z0, z1, y0, y1] of [[4.33, 6.05, -4.2, -4.1, 0, 12.4], [6.0, 6.1, -4.1, -0.45, 3.8, 12.4], [4.28, 4.38, -4.1, -0.45, 3.8, 12.4], [0.6, 3.8, -7.5, -7.4, 0, 9.6], [6.4, 7.8, -7.45, -7.35, 3.8, 9.6], [7.85, 7.95, -16.6, -7.4, 3.8, 12.4], [1.5, 7.9, -13.7, -13.6, 3.8, 15.4]]) I.box(Q, x0, x1, y0, y1, z0, z1, inner, 'fblr', 0, 0.85);
  // ---- 剝落的舊漆：沿著樑、柱子一長條，邊緣一段一段不齊，貼在水泥前面 1.3 公分。len 方向：v = false 沿 x、true 沿 y
  const peel = (G, a, b, c, h, z, col, v = false, k = 1) => { const n = Math.max(3, Math.round((b - a) / 0.3)), g = (b - a) / n, q = Array.from({ length: n + 1 }, (_, i) => { const e = i === 0 || i === n ? 0.7 : 1; return [c - h / 2 * e * (rnd() < 0.22 ? rr(-0.2, 0.3) : rr(0.6, 1)), c + h / 2 * e * (rnd() < 0.22 ? rr(-0.1, 0.35) : rr(0.6, 1)), rr(0.82, 1.1) * k]; });
    for (let i = 0; i < n; i++) { const l = a + g * i, m = l + g, [p0, p1, kp] = q[i], [q0, q1, kq] = q[i + 1], pt = v ? [[p1, l], [q1, m], [q0, m], [p0, l]] : [[l, p0], [m, q0], [m, q1], [l, p1]]; fan(nw, pt.map((p) => G.p(p[0], p[1], z)), col, v ? [kp, kq, kq, kp] : [kp, kq, kq, kp], pt.map((p) => [p[0] / 3, p[1] / 3])); } };
  for (const [e, x0, x1, lm] of [[SE, 0.45, 3.75, 2.4], [SE, 6.45, SE.w - 0.45, 2.6], [NE, 0.45, 19, 3]]) for (const [a] of SL.slice(0, 3)) for (let x = x0 + rr(0, 0.3); x < x1 - 0.5;) { const w = Math.min(rr(1, lm), x1 - x); peel(e.G, x, x + w, a + 0.28 + rr(-0.03, 0.03), 0.47, -0.022, rnd() < (e === SE ? 0.85 : 0.5) ? ochre : cream); x += w + rr(0.1, 0.9); }
  for (const [x, w] of [[0.8, 3.4], [5.6, 2.2], [8.6, 3.2], [12.6, 3], [16.8, 2]]) peel(NE.G, x, x + w, 9.98, 0.5, -0.022, pick([cream, mint]), false, 0.95);   // 東北面最上面那一條（壁畫只剩一條邊）：素的
  for (const [e, l] of [[SE, cols[0]], [NE, cols[1].slice(0, 6)]]) for (const [a, b] of l) for (const [y0, y1] of [[3.9, 6.1], [6.9, 9.0], [10.4, 12.2]]) if (rnd() < 0.8) { const h = rr(1, 1.9), y = rr(y0, y1 - h); peel(e.G, y, y + h, (a + b) / 2, (b - a) * 0.95, 0.013, pick([mint, mint, cream, ochre, grime]), true); }
  const c1 = cols[0][1], c2 = cols[0][2];
  SE.G.box(nw, c1[0] - 0.02, c1[1] + 0.02, 0.9, 3.0, -0.2, 0.016, paint('#dcd6d0', 1.45), 'flr'); for (let i = 0; i < 6; i++) SE.G.box(nq, c1[0] + 0.1 + (i % 2) * 0.24, c1[0] + 0.2 + (i % 2) * 0.24, 1.15 + (i >> 1) * 0.6, 1.3 + (i >> 1) * 0.6, 0.016, 0.03, C('#b06a5c'), 'f', 0);   // 貼著舊磁磚的柱子
  SE.G.box(nw, c2[0] - 0.02, c2[1] + 0.05, -0.3, 3.35, -0.2, 0.016, ochre, 'flr'); SE.G.box(nw, c1[1], c2[0], 2.82, 3.32, -0.3, 0.014, moss, 'fd'); peel(NE.G, 0.3, 3.1, 0.2, 0.42, 0.016, ochre, true, 0.95); peel(SE.G, 0.3, 3.1, SE.w - 0.2, 0.42, 0.016, ochre, true, 0.95);

  // ================================================================ 鏤空花磚牆：直的長方洞，隔一行錯開半格
  { const G = SE.G, x0 = c1[1], x1 = c2[0], y0 = 3.32, y1 = 12.36, n = 11, g = (x1 - x0) / n, m = 23, h = (y1 - y0) / m, z = -0.03, zb = -0.17, bk = paint('#d9ae62', 1.62), tw = 0.074, th = 0.115;
    G.box(Q, x0, x1, y0, y1, -0.4, zb - 0.05, C('#1d1712'), 'f', 0);
    for (let i = 0; i <= n; i++) { const x = x0 + g * i, a = Math.max(x0, x - tw / 2), b = Math.min(x1, x + tw / 2), k = rr(0.88, 1.08); G.box(nw, a, b, y0, y1, zb, z, bk, 'flr', 3, k); }
    for (let i = 0; i < n; i++) for (let j = 0; j <= m; j++) { const y = Math.min(y1 - 0.02, y0 + h * (j + (i % 2) * 0.5)); if (y > y1 - 0.06 && i % 2) continue; const a = x0 + g * i + tw / 2, b = a + g - tw, k = rr(0.84, 1.1); fan(nw, [G.p(a, y, z - 0.004), G.p(b, y, z - 0.004), G.p(b, y + th, z - 0.004), G.p(a, y + th, z - 0.004)], bk, [k * 0.8, k * 0.8, k, k]); } }

  // ================================================================ 紅色鋼架
  // 一根桿子（牆面座標 G 裡 [x, y] → [x, y]，w 看得到的寬、d 前後厚、z 中心離牆多遠）；hb：工字鋼（前後兩片翼板、中間凹進去）
  const UV = [[0, 0], [0.002, 0], [0.002, 0.002], [0, 0.002]];   // 貼圖座標縮成一點：油漆面，不要灰泥的紋路
  const bar = (B, G, a, b, w, d, z, col = red, hb = false) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), sx = -(b[1] - a[1]) / L * w / 2, sy = (b[0] - a[0]) / L * w / 2, p = (q, s, zz) => G.p(q[0] + sx * s, q[1] + sy * s, zz), z1 = z + d / 2, z0 = z - d / 2, f = (s0, s1, zz, k, back) => fan(B, back ? [p(a, s1, zz), p(a, s0, zz), p(b, s0, zz), p(b, s1, zz)] : [p(a, s0, zz), p(a, s1, zz), p(b, s1, zz), p(b, s0, zz)], col, k, UV), sd = (s, za, zb, k, c = col) => fan(B, s < 0 ? [p(a, s, zb), p(a, s, za), p(b, s, za), p(b, s, zb)] : [p(a, s, za), p(a, s, zb), p(b, s, zb), p(b, s, za)], c, k, UV);
    f(1, -1, z1, 1); f(1, -1, z0, 0.8, true);
    if (!hb) { sd(1, z0, z1, 0.86); sd(-1, z0, z1, 0.86); return; }
    const tk = 0.035; f(1, -1, z0 + tk, 0.62); f(1, -1, z1 - tk, 0.62, true); for (const s of [1, -1]) { sd(s, z1 - tk, z1, 1.05); sd(s * 0.12, z0, z1 - tk, 0.6); sd(s, z0, z0 + tk, 0.95); } };
  const foot = (e, x, dir) => { const G = e.G; G.box(nq, x - 0.2 + Math.min(0, dir) * 0.16, x + 0.2 + Math.max(0, dir) * 0.16, 0.54, 0.58, ZF - 0.24, ZF + 0.24, C('#c4203a'), 'fblrtd', 0); for (const s of [-1, 1]) fan(nq, (s > 0 ? [[-0.1, 0], [0.1, 0], [0.18, 0.54], [-0.18, 0.54]] : [[0.1, 0], [-0.1, 0], [-0.18, 0.54], [0.18, 0.54]]).map(([u, y]) => G.p(x + u, y - 0.1 * (y ? 0 : 1), ZF + s * 0.16)), steel, 0.9); G.box(nq, x - 0.13, x + 0.13, -0.1, 0.54, ZF - 0.16, ZF + 0.16, steel, 'lr', 0); };
  // 一面鋼架。posts：上半段直柱的位置；vs：V 形腳 [直柱 x, 斜柱頂 x]；K：K 形斜撐收在哪幾根柱子腳；top：直柱頂
  const frame = (i, posts, vs, K, tops, near) => { const e = E[i], G = e.G, [s0, s1] = ends[i], P0 = [s0, ...posts, s1], last = P0.length - 1, zt = (x) => (typeof tops === 'function' ? tops(x) : tops);
    P0.forEach((x, k) => { if (k === last) return; bar(W, G, [x, k ? H[2] : i === 1 || i === 0 ? H[2] : -0.3], [x, zt(x)], 0.24, 0.24, ZF); });                                                         // 直柱（轉角那根由每一面的左端畫一次）
    for (const [x, xt] of vs) { const d = Math.sign(xt - x), sl = (y) => x + d * 0.2 + (xt - x - d * 0.2) * (y - 0.58) / (H[2] - 0.58); bar(W, G, [x, 0.58], [x, H[2]], 0.25, 0.28, ZF, red, near); bar(W, G, [x + d * 0.2, 0.58], [xt, H[2]], 0.25, 0.28, ZF - 0.003, red, near); for (const y of H.slice(0, 2)) { const q = [x, sl(y)].sort((a, b) => a - b); bar(W, G, [q[0], y], [q[1], y], 0.2, 0.2, ZF - 0.006); } if (near) foot(e, x + d * 0.1, d); else G.box(nq, x - 0.2, x + 0.2, -0.1, 0.58, ZF - 0.2, ZF + 0.2, steel, 'fblrt', 0); }
    for (const l of [2, 3, 4, 5, 6]) bar(W, G, [s0, H[l]], [s1, H[l]], l === 6 ? 0.3 : 0.2, 0.2, ZF - 0.012);
    for (const x of K) { const k = P0.reduce((m, p, j) => (Math.abs(p - x) < Math.abs(P0[m] - x) ? j : m), 0); for (const l of near ? [2, 3, 4] : [2, 4]) { bar(W, G, [P0[k - 1], H[l + 1]], [P0[k], H[l]], 0.12, 0.12, ZF + 0.02); bar(W, G, [P0[k], H[l]], [P0[k + 1], H[l + 1]], 0.12, 0.12, ZF + 0.02); } }
    return P0; };
  const hi = (x) => H[8], pS = frame(0, [0.16, 2.2, 4.25, 6.3, 8.45, 10.95], [[2.2, 4.25], [8.45, 6.3], [10.95, 8.75]], [2.2, 8.45], (x) => (x > 6 ? H[8] : H[7]), true);
  const pN = frame(1, [2.2, 4.97, 7.8, 10.46, 13.07, 15.43, 18.43, 20.9], [[2.2, ends[1][0]], [4.97, 7.8], [15.43, 13.07], [18.43, 20.9]], [2.2, 10.46, 18.43], hi, true);
  frame(2, [2.4, 5.1, 7.8, 10.4], [[2.4, 5.1], [10.4, 7.8]], [5.1], H[7], false);
  frame(3, [2.6, 5.4, 8.2, 11, 13.8, 16.6, 19.6, 21.6], [[2.6, 5.4], [11, 8.2], [13.8, 16.6], [19.6, 22.6]], [5.4, 16.6], H[7], false);
  // 屋頂以上：東北面最完整——X 形、橫桁、一格隔一格的斜撐；往裡面還有兩排
  { const G = NE.G, z = ZF, xs = pN; bar(W, G, [xs[0], H[7]], [xs[9], H[7]], 0.16, 0.16, z); for (const k of [0, 2, 3, 6, 8]) { bar(W, G, [xs[k], H[6]], [xs[k + 1], H[5]], 0.11, 0.11, z + 0.02); if (k === 3 || k === 0) bar(W, G, [xs[k], H[5]], [xs[k + 1], H[6]], 0.11, 0.11, z - 0.05); }
    for (const k of [1, 3, 5, 7]) { bar(W, G, [xs[k], H[7]], [xs[k + 1], H[8]], 0.11, 0.11, z); bar(W, G, [xs[k], H[8]], [xs[k + 1], H[8]], 0.14, 0.14, z); } for (const k of [2, 5]) bar(W, G, [xs[k], H[6]], [xs[k + 1], H[7]], 0.11, 0.11, z);
    const xa = [...xs]; for (const zi of [-4.2, -9]) { bar(W, G, [0.4, H[6]], [NE.w - 0.6, H[6]], 0.2, 0.2, zi); bar(W, G, [zi < -5 ? 7.8 : 0.4, H[7]], [NE.w - 0.6, H[7]], 0.14, 0.14, zi); for (const k of [1, 3, 5, 7, 8]) bar(W, G, [xs[k], H[5]], [xs[k], k === 5 || k === 8 ? H[8] : H[7]], 0.18, 0.18, zi); }
    for (const k of [1, 2, 3, 4, 5, 6, 7, 8]) { const x = xa[k]; G.box(W, x - 0.09, x + 0.09, H[6] - 0.1, H[6] + 0.1, -11.6, z, red, 'lrtd', 600, 0.9); if (k % 2) G.box(W, x - 0.07, x + 0.07, H[7] - 0.07, H[7] + 0.07, -9, z, red, 'lrtd', 600, 0.9); }
    const S = SE.G; bar(W, S, [pS[0], H[7]], [pS[7], H[7]], 0.16, 0.16, z); for (const [a, b, l, m] of [[2, 3, 5, 6], [4, 5, 6, 5], [5, 6, 5, 6], [5, 6, 7, 8], [3, 4, 6, 7], [6, 7, 7, 6]]) bar(W, S, [pS[a], H[l]], [pS[b], H[m]], 0.11, 0.11, z + 0.02); bar(W, S, [pS[5], H[8]], [pS[7], H[8]], 0.14, 0.14, z); }
  // ---- 鋼架裡新的樓板：底下是一條一條的鋼浪板
  const deck = (q, y, n, k = 1) => { const mix = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u], c = shade(C('#a3a5a2'), 1.2); for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; flat(Q, [mix(q[0], q[3], a), mix(q[1], q[2], a), mix(q[1], q[2], b), mix(q[0], q[3], b)], y - 0.12 + (i % 2) * 0.03, c, k * (i % 2 ? 0.62 : 0.42), false); } flat(Q, q, y + 0.06, c, 0.9); q.forEach((p, i) => { const e = ed(p, q[(i + 1) % 4]); e.G.box(Q, 0, e.w, y - 0.12, y + 0.06, -0.02, 0, c, 'f', 0, 0.8); }); };
  deck(ring(0.45), H[4], 18); deck(ring(0.45), H[5], 18, 1.15); deck([NE.at(12.2, 0.4), NE.at(NE.w, 0.4), NE.at(NE.w, -5), NE.at(12.2, -5)], H[6] - 0.05, 8, 1.2);

  // ================================================================ 防塵網：半透明、鬆鬆掛著，上緣一條白繩、下緣不齊
  // top：左右兩端上緣的高度；holes：哪幾格破掉
  const netting = (G, x0, x1, y0, top, z, o = {}) => { const n = o.n || Math.max(3, Math.round((x1 - x0) / 0.5)), m = o.m || 2, sag = o.sag ?? 0.16, g = (x1 - x0) / n, pt = []; for (let i = 0; i <= n; i++) { const u = i / n, yt = top[0] + (top[1] - top[0]) * u - sag * 4 * u * (1 - u) + rr(-0.04, 0.04), yb = y0 + rr(-0.1, 0.05) * (o.rag ?? 1), c = []; for (let j = 0; j <= m; j++) { const v = j / m; c.push([x0 + g * i + (j && j < m ? rr(-0.08, 0.08) : 0), yb + (yt - yb) * v, z + (j === m ? 0 : rr(-0.1, 0.12)), rr(0.72, 1.15) * (i % 2 ? 1.25 : 0.7) * (j ? 1 : 0.8)]); } pt.push(c); }
    for (let i = 0; i < n; i++) { for (let j = 0; j < m; j++) { if (o.holes && o.holes.includes(i * m + j)) continue; const q = [pt[i][j], pt[i + 1][j], pt[i + 1][j + 1], pt[i][j + 1]]; fan(NT, q.map((p) => G.p(p[0], p[1], p[2])), o.col || net, q.map((p) => p[3])); }
      if (!o.bare) { const a = pt[i][m], b = pt[i + 1][m]; fan(na, [G.p(a[0], a[1], a[2] + 0.01), G.p(b[0], b[1], b[2] + 0.01), G.p(b[0], b[1] + 0.035, b[2] + 0.01), G.p(a[0], a[1] + 0.035, a[2] + 0.01)], rope); } } };
  netting(SE.G, 0.42, 3.8, 3.78, [5.0, 5.3], -0.1); netting(SE.G, 0.42, 3.8, 6.76, [8.1, 8.75], -0.1, { sag: 0.05 });
  netting(SE.G, 6.42, SE.w - 0.42, 3.78, [5.28, 5.35], -0.1, { n: 10, holes: [9, 12, 15, 19], sag: 0.05 }); netting(SE.G, 6.42, SE.w - 0.42, 6.76, [8.5, 8.7], -0.1, { n: 10, holes: [13, 16] });
  for (const [a, b, l] of [[0.42, 2.04, 0], [2.5, 5.07, 0], [5.42, 8.03, 0], [0.42, 2.04, 1], [2.5, 5.07, 1], [5.42, 8.03, 1]]) netting(NE.G, a, b, FLR[l] + 0.02, [FLR[l] + rr(1.35, 1.75), FLR[l] + rr(1.35, 1.75)], -0.1, { sag: rr(0.04, 0.2) });
  netting(NE.G, 8.6, 10.2, 13.0, [15.1, 14.7], 0.3, { n: 2 }); netting(NE.G, 0, 2.2, 10.4, [12.5, 12.6], -0.1); netting(NE.G, 13.9, 16.2, 3.78, [4.6, 4.4], -0.12, { n: 3 }); netting(SW.G, 9.9, 16, 6.76, [8.6, 8.4], -0.1, { n: 5 }); netting(NW.G, 4.5, 8.2, 3.78, [5.4, 5.1], -0.1, { n: 4 });
  // 東南面上半段一大片，從鋼架上掛下來
  netting(SE.G, 3.0, 10.4, 10.7, [18.2, 18.2], 0.52, { n: 9, m: 4, sag: 0.1, rag: 5, bare: true, holes: [3, 30] });
  // 沒有網子的那幾格：三道細鐵管欄杆、幾扇只剩框的舊窗
  const pipe = C('#9a9c9a'); for (const [a, b] of [[8.38, 10.8], [11.18, 13.45], [13.85, 16.3]]) for (const f of [0, 1]) for (const y of [0.45, 0.85, 1.25]) fan(na, [NE.G.p(a, FLR[f] + y, -0.2), NE.G.p(b, FLR[f] + y, -0.2), NE.G.p(b, FLR[f] + y + 0.045, -0.2), NE.G.p(a, FLR[f] + y + 0.045, -0.2)], pipe);
  for (const [a, b, y, h] of [[8.6, 10.2, 12.95, 2.2], [13.3, 14.9, 12.95, 2.2], [10.0, 10.75, 3.8, 2.2], [15.6, 16.2, 6.8, 2.3], [13.4, 15.0, 15.6, 2.3]]) for (const [p, q, r, s] of [[a, a + 0.06, y, y + h], [b - 0.06, b, y, y + h], [(a + b) / 2 - 0.03, (a + b) / 2 + 0.03, y, y + h], [a, b, y + h - 0.06, y + h]]) fan(na, [NE.G.p(p, r, -0.05), NE.G.p(q, r, -0.05), NE.G.p(q, s, -0.05), NE.G.p(p, s, -0.05)], C('#cfd2d0'));

  // ================================================================ 一樓裡面：藍色大桶、木料、合板
  { const G = SE.G, blue = C('#1f4f9c'); for (const [x, z, r, y] of [[7.6, -3.4, 0.62, 0.95], [9.0, -3.8, 0.62, 0.95], [6.9, -5.6, 0.5, 0.1]]) { cyl(Q, G, x, z, r, r, y, y + 1.35, blue, { seg: 9, m: 0, top: true, k0: 0.8 }); if (y > 0.5) G.box(Q, x - 0.7, x + 0.7, 0.05, 0.95, z - 0.6, z + 0.6, C('#6b5236'), 'flrt', 0, 0.9); }
    G.box(Q, 0.6, 3.7, 1.0, 2.35, -2.5, -2.44, C('#8a6844'), 'f', 0, 0.9); G.box(Q, 0.6, 1.7, 2.35, 3.0, -2.5, -2.44, C('#5b4a38'), 'f', 0, 0.9); for (let i = 0; i < 6; i++) G.box(Q, 6.7 + i * 0.03, 7.0 + i * 0.03, 1.0 + i * 0.22, 1.12 + i * 0.22, -5 + i * 0.1, -1.4, C(pick(['#a9845a', '#8e6f4c', '#6e573d'])), 'flrt', 0);
    NE.G.box(Q, 2.7, 4.9, 0, 2.5, -2.2, -2.12, C('#57504a'), 'f', 0); NE.G.box(Q, 8.6, 10.6, 0, 1.6, -1.6, -1.0, C('#7a6146'), 'flrt', 0); }

  // ================================================================ 圍籬：橫紋的灰黑浪板，上下兩片搭著，有的歪、有縫
  const ZH = 0.45, fr = ring(ZH);
  fr.forEach((p, i) => { const e = ed(p, fr[(i + 1) % 4]), G = e.G, near = i < 2, n = Math.round(e.w / 2.9), g = e.w / n, st = near ? 9 : 3;
    for (let k = 0; k < n; k++) for (const [y0, y1, z] of [[0.2, 1.08, 0.0], [0.98, 1.84, 0.05]]) { if (i === 1 && k === 0) continue; const a = g * k - 0.06, b = g * (k + 1) + 0.06, ta = rr(-0.07, 0.07), tb = rr(-0.07, 0.07), low = y0 < 0.5, s = low && rnd() < 0.3 ? 0.14 : 0, c = shade(sheet, rr(0.72, 1.18)), zz = z + (k % 2) * 0.016;
      const hs = Array.from({ length: st }, (_, j) => (j % 2 ? 0.4 : 1)), hh = (y1 - y0) / hs.reduce((q, r) => q + r, 0); let u = 0; for (let j = 0; j < st; j++) { const v = u + hs[j] * hh, za = j % 2 ? 0.035 : 0, zb = j % 2 ? 0 : 0.035, kk = i === 1 ? (j % 2 ? rr(0.95, 1.2) : rr(0.72, 0.86)) : j % 2 ? rr(1.3, 1.75) : rr(0.62, 0.8); fan(A, [G.p(a, y0 + ta + u + s, zz + za), G.p(b, y0 + tb + u, zz + za), G.p(b, y0 + tb + v, zz + zb), G.p(a, y0 + ta + v + s, zz + zb)], c, near ? [kk * 0.9, kk * rr(0.7, 1.05), kk * rr(0.9, 1.25), kk] : kk); u = v; } }
    for (let k = 0; k <= n; k += near ? 1 : 2) G.box(nq, g * k - 0.03, g * k + 0.03, 0, 1.8, -0.1, -0.03, wood, 'fblr', 0, 0.8); });
  { const e = ed(fr[1], fr[2]), g = e.w / Math.round(e.w / 2.9); for (const [y0, y1, z] of [[0.5, 0.58, 0], [1.08, 1.0, 0.03]]) bar(nq, e.G, [-0.05, y0], [g, y1], 0.13, 0.03, z, wood);                     // 轉角那一格沒有浪板（工地的出入口）：橫兩條木板
    for (const [x, w, h, y, c] of [[3.6, 0.2, 0.62, 0.95, '#d8d6cf'], [4.3, 0.34, 0.42, 1.2, '#dedcd6']]) e.G.box(nq, x, x + w, y, y + h, 0.1, 0.112, C(c), 'f', 0); }                      // 圍籬上貼的告示（素的）
  site.solidPoly(fr); for (const [e, vs] of [[SE, [2.3, 8.35, 10.85]], [NE, [2.1, 5.07, 15.33, 18.53]]]) for (const x of vs) { const p = e.at(x, ZF); WD.addCircle(p[0], -p[1], 0.24); }

  // ================================================================ 圍籬外面：碎石、磚頭、雜草、木條護欄、塑膠路障
  { const G = SE.G, rz = (x) => 1.86 + 0.036 * x, x0 = -0.7, x1 = SE.w - 0.2, n = 13, g = (x1 - x0) / n, gv = paint('#8d8b86', 1.2);                                         // rz：護欄離牆多遠（人行道留 1.5 公尺以上）
    for (let i = 0; i < n; i++) { const a = x0 + g * i, b = a + g, ma = 1.15, mb = 1.15; for (const [p, q, r, s, ya, yb, k] of [[0.3, 0.3, ma, mb, 0.16, 0.1, 0.85], [ma, mb, rz(a) - 0.05, rz(b) - 0.05, 0.1, 0.035, 1]]) fan(nw, [G.p(a, yb, r), G.p(b, yb, s), G.p(b, ya, q), G.p(a, ya, p)], gv, [k * rr(0.75, 1.1), k * rr(0.75, 1.1), k * rr(0.7, 1), k * rr(0.7, 1)], [[a * 1.9, r * 1.9], [b * 1.9, s * 1.9], [b * 1.9, q * 1.9], [a * 1.9, p * 1.9]]); }
    const rock = (x, z, r, c) => { const y = 0.07, a = rnd() * 6, p = [0, 2.1, 4.2].map((t) => G.p(x + Math.cos(a + t) * r, y, z - Math.sin(a + t) * r)), q = G.p(x, y + r * 0.9, z); for (let i = 0; i < 3; i++) fan(nq, [p[i], p[(i + 1) % 3], q], c, rr(0.7, 1.1)); };
    for (let i = 0; i < 60; i++) rock(rr(-0.4, 11), rr(0.55, 1.8), rr(0.03, 0.085), shade(C(pick(['#a09d96', '#8a8781', '#b9b6b0'])), 1.3)); for (let i = 0; i < 16; i++) rock(rr(5.2, 8.2), rr(0.5, 0.75), rr(0.06, 0.12), shade(C(pick(['#a5543a', '#93472f', '#b46a4c'])), 1.25));
    // 雜草：一叢一叢的三角葉片
    const weed = (H1, x, z, h, m0) => { const m = Math.round(m0 * 1.7); for (let k = 0; k < m; k++) { const a = k * 2.4 + x, r = rr(0.05, 0.22) * (0.6 + h), c = Math.cos(a), s = Math.sin(a), y = h * rr(0.5, 1); const w = 0.03 + 0.035 * h, u = [x + c * r * 1.5, y, z + s * r * 1.5]; fan(na, [H1.p(x + c * r, y * 0.35, z + s * r), H1.p(u[0] - s * w, y * 0.75, u[2] + c * w), H1.p(x + c * r * 2.2, y, z + s * r * 2.2), H1.p(u[0] + s * w, y * 0.75, u[2] - c * w)], leaf, rr(0.6, 1.35)); } };
    for (const [x, z, h, m] of [[0.6, 1.0, 0.62, 14], [0.2, 0.7, 0.6, 9], [4.4, 1.6, 0.72, 26], [5.5, 1.5, 0.5, 9], [7.3, 1.75, 0.45, 9], [8.3, 1.7, 0.5, 10], [9.3, 1.3, 0.6, 10], [10.4, 1.7, 0.4, 8], [2.6, 1.75, 0.3, 7], [6.4, 1.8, 0.3, 7]]) weed(G, x, z, h, m); weed(NE.G, 3.2, 0.62, 0.5, 8); weed(NE.G, 7.4, 0.62, 0.6, 9); weed(NE.G, 12, 0.62, 0.5, 8);
    // 木條護欄：歪歪的柱子、兩道橫木（東南面一排；對面 Good Hope 那邊的路口尖角一圈）
    const rail = (pts, ys, w = wood) => { pts.forEach((p, i) => { const h = ys[i], a = [p[0], 0, -p[1]], q = pts[i + 1], dx = rr(-0.05, 0.05); const post = (u, v) => [[u - 0.045, -v - 0.045], [u + 0.045, -v - 0.045], [u + 0.045, -v + 0.045], [u - 0.045, -v + 0.045]]; const lo = post(p[0], p[1]), up = post(p[0] + dx, p[1] - dx); for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; fan(nq, [[lo[m][0], -0.1, lo[m][1]], [lo[k][0], -0.1, lo[k][1]], [up[k][0], h, up[k][1]], [up[m][0], h, up[m][1]]], w, [0.7, 0.7, 1, 1]); }
      if (!q) return; const e = ed(p, q), c = shade(w, rr(0.85, 1.15)); for (const [ya, yb, d] of [[h - 0.08, ys[i + 1] - 0.08, 0.05], [h * 0.52, ys[i + 1] * 0.5, 0.05]]) bar(nq, e.G, [-0.1, ya], [e.w + 0.1, yb], 0.09, 0.035, d, c);
      WD.addSeg(p[0], -p[1], q[0], -q[1], true, by - 0.5, by + 0.95); }); };
    rail([-1.0, 1.5, 4.9, 8.0, 10.6].map((x) => SE.at(x, rz(x))), [1.0, 0.95, 0.92, 1.12, 1.0]);
    rail([[-96.4, -271.2], [-99.4, -272.2], [-102.0, -272.4], [-104.4, -270.6]], [0.98, 1.0, 0.95, 0.9]);
    // 塑膠路障：下寬上窄、上面一排提把洞（gy：站在馬路上的低 15 公分）
    const barrier = (p, ang, col, gy = 0) => { const c = Math.cos(ang), s = Math.sin(ang), F0 = ed(p, [p[0] + c, p[1] + s]).G, F1 = { p: (x, y, z) => F0.p(x, y + gy, z) }, pr = [[0.23, 0.06], [0.23, 0.2], [0.13, 0.36], [0.1, 0.9]], hw = (y) => 0.5 - 0.05 * y, dk = shade(col, 0.45);
      for (let i = 0; i < 3; i++) { const [z0, y0] = pr[i], [z1, y1] = pr[i + 1], a = hw(y0), b = hw(y1), k = [0.8, 1.08, 1][i]; fan(nq, [F1.p(-a, y0, z0), F1.p(a, y0, z0), F1.p(b, y1, z1), F1.p(-b, y1, z1)], col, k); fan(nq, [F1.p(a, y0, -z0), F1.p(-a, y0, -z0), F1.p(-b, y1, -z1), F1.p(b, y1, -z1)], col, k); fan(nq, [F1.p(a, y0, z0), F1.p(a, y0, -z0), F1.p(b, y1, -z1), F1.p(b, y1, z1)], col, 0.85); fan(nq, [F1.p(-a, y0, -z0), F1.p(-a, y0, z0), F1.p(-b, y1, z1), F1.p(-b, y1, -z1)], col, 0.85); }
      fan(nq, [F1.p(-0.455, 0.9, 0.1), F1.p(0.455, 0.9, 0.1), F1.p(0.455, 0.9, -0.1), F1.p(-0.455, 0.9, -0.1)], col, 1.1); for (const sd of [1, -1]) for (let i = 0; i < 4; i++) { const x = -0.31 + i * 0.205, z = 0.126; fan(nq, [[-0.055, 0.5, z], [0.055, 0.5, z], [0.055, 0.8, z - 0.015], [-0.055, 0.8, z - 0.015]].map(([u, y, zz]) => F1.p(sd * (x + u), y, sd * zz)), dk); }
      WD.addCircle(p[0], -p[1], 0.42); };
    const aS = Math.atan2(SE.t[1], SE.t[0]); barrier(SE.at(3.1, 3.95), aS + 0.12, C('#d9654a'), -0.15); barrier(SE.at(4.55, 1.05), aS + 0.12, C('#e0451c')); barrier(SE.at(7.5, 4.25), aS + 0.05, C('#e5481d'), -0.15); }
}
