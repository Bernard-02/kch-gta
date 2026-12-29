// 海唇街口的轉角白樓（Main Bazaar 2～6 號，#3029）：舊法庭草地對面、三層全白、一格一格的直鰭片，轉角五格鼓出來、女兒牆高一截、上面三支空旗桿。
// 使用者 2026-12-28 附街景：「靠近舊法庭這邊，也不對喔，這邊的建築也幫我調整」；驗收圖 /home/claude/refs/v35/user_corner_white.png（街景只當參考、不當貼圖）。
// 尺寸：五張街景（2024-09、2026-01）一起反算相機和建築（鰭片對到 1 個像素以內），再乘 1.02。海唇街 3 格、轉角 5 格、Openg 街 13 格；高的女兒牆只有轉角那 5 格。
//   轉角不是正圓：兩頭各折 27 度、中間平一點。東邊接一段平直的（8 格、窗是方的、三樓下面一條橫板）。
// 位置：真的那棟在 Openg 街這一側比地圖外框往內縮，所以牆線在外框裡面大約 2 公尺，照真的大小蓋，南邊留出空巷。推測的：後面、屋頂、店裡。
import { C, paint, shade, wall, panel, cyl, fan, rod, disc, inside } from '../lmkit.js';
import { tools } from './atmosferah.js';
import { mould } from './openg_grey.js';

export default function build(site, kit) {
  const t = tools(site, 29), { W, Q, GL, S: SG, FT, nq, nw, na, rnd, ed, cross, plant } = t, WD = kit.world, base = kit.baseY || 0;
  const at = (p, y) => [p[0], y, -p[1]], seg = (a, b) => WD.addSeg(a[0], -a[1], b[0], -b[1], true), post = (p, r) => WD.addCircle(p[0], -p[1], r);
  const area = (p) => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0);
  const flat = (B, p, y, col, k = 1, up = true) => t.flat(B, area(p) < 0 ? [...p].reverse() : p, y, col, k, up);

  // ---------------------------------------------------------------- 平面（資料座標）
  const A = [-430.7, 5.7], BB = [-436.7, 3.0], CC = [-443.9, -10.7], C3 = [-433.8, -11.5], D = [-425.5, -17.1], E = [-416.6, -3.8];
  const M = ed(E, A), T0 = 11.42, PW = 0.48, bM = 1.047, bO = 1.03, SB = 0.4, DW = 0.32, FW = 0.2;   // T0 平直段和塔樓的交界、PW 塔樓東端的邊條、bM／bO 一格寬、SB 平直段退後、DW 鰭片深、FW 鰭片寬
  const dir = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]), a0 = dir(E, A); let turn = dir(BB, CC) - a0; while (turn < 0) turn += Math.PI * 2;
  const P = [M.at(T0, 0)]; for (const x of [PW, PW + bM, PW + bM * 2, PW + bM * 3]) P.push(M.at(T0 + x, 0));                        // P[0] 交界、P[1]～P[4] 海唇街三格
  { let a = a0, q = P[4]; const go = (w) => { q = [q[0] + Math.cos(a) * w, q[1] + Math.sin(a) * w]; P.push(q); }; const T = [0.27, 0.168, 0.062, 0.062, 0.168, 0.27]; [1.1, 0.96, 0.98, 0.96, 1.1].forEach((w, i) => { a += turn * T[i]; go(w); }); a += turn * T[5]; for (let i = 0; i < 13; i++) go(bO); } // P[4]～P[9] 轉角五格、P[9]～P[22] Openg 街十三格
  const N = P.length - 1, S = P.slice(0, -1).map((p, i) => ed(p, P[i + 1])), OP = ed(P[9], P[N]);
  const V = (j, z) => (j === 0 ? S[0].at(0, z) : j === N ? S[N - 1].at(S[N - 1].w, z) : Math.abs(S[j - 1].t[0] * S[j].t[1] - S[j - 1].t[1] * S[j].t[0]) < 0.01 ? S[j].at(0, z) : cross(S[j - 1], z, S[j], z)); // 第 j 個折點往外移 z
  // ---------------------------------------------------------------- 高度
  const H0 = 2.93, HL = 3.05, F2 = [4.88, 6.33], F3 = [8.25, 9.78], TL = 11.25, TT = 12.02, RF = 10.6, FLO = 0.14;                      // H0 二樓底、HL 底下那條邊、二三樓窗、女兒牆頂（一般／轉角）、屋頂
  const B0 = [3.18, 3.42], G2 = [4.7, 5.87], MB = [7.76, 8.42], G3 = [8.42, 10.02], TB = 11.32;                                          // 平直段：樓板線、二樓窗、中間那條橫板、三樓窗、女兒牆頂
  // ---------------------------------------------------------------- 顏色
  const white = paint('#e6ebf0', 1.02), panelW = paint('#dbe1e7', 0.96), soft = paint('#dfe1e2', 1.0), south = paint('#d9d9d5', 1.3), rear = paint('#c9c9c4', 1.3), ceil = paint('#d5d6d6', 1.3), conc = paint('#a5a39b', 1.2);
  const frame = C('#3a322c'), tan = C('#b3a088'), tanD = C('#8a7a69'), brown = C('#5d5046'), glassD = C('#2f3540'), shop = C('#7b9187'), steel = C('#e3e6e6'), grey = C('#3f4247');

  // ================================================================ 沿著折線的一條（往外 z1、往內 z0），轉角接齊
  const strip = (B, j0, j1, y0, y1, z0, z1, col, f = 'ftdb', k = 1) => { for (let j = j0; j < j1; j++) { const a = V(j, z1), b = V(j + 1, z1), c = V(j + 1, z0), d = V(j, z0);
    if (f.includes('f')) fan(B, [at(a, y0), at(b, y0), at(b, y1), at(a, y1)], col, k); if (f.includes('t')) fan(B, [at(a, y1), at(b, y1), at(c, y1), at(d, y1)], col, k);
    if (f.includes('d')) fan(B, [at(d, y0), at(c, y0), at(b, y0), at(a, y0)], col, k * 0.55); if (f.includes('b')) fan(B, [at(c, y0), at(d, y0), at(d, y1), at(c, y1)], col, k * 0.72);
    if (f.includes('l') && j === j0) fan(B, [at(d, y0), at(a, y0), at(a, y1), at(d, y1)], col, k * 0.9); if (f.includes('r') && j === j1 - 1) fan(B, [at(b, y0), at(c, y0), at(c, y1), at(b, y1)], col, k * 0.9); } };
  // 雨水漬：上緣深、往下一道一道長短不一地淡掉
  const stain = (X, x0, x1, y1, len, z, c, dk, step = 0.35, often = 0.3, B = nw) => { const n = Math.max(2, Math.round((x1 - x0) / step)), g = (x1 - x0) / n, v = Array.from({ length: n + 1 }, () => [dk + (1 - dk) * 0.7 * rnd(), y1 - len * (rnd() < often ? 0.5 + 0.5 * rnd() : 0.1 + 0.25 * rnd())]);
    for (let i = 0; i < n; i++) { const a = x0 + g * i, b = a + g, p = v[i], q = v[i + 1]; fan(B, [X.p(a, p[1], z), X.p(b, q[1], z), X.p(b, y1, z), X.p(a, y1, z)], c, [1, 1, q[0], p[0]]); } };

  // ================================================================ 塔樓：牆、窗、鰭片
  const window3 = (G, x0, x1, y0, y1, pane, k) => { // 深褐窗框：上面一條橫氣窗、下面左右兩扇、中間一根粗的直料
    const z = -0.075, tr = y0 + (y1 - y0) * 0.82, mx = (x0 + x1) / 2, e = 0.05; panel(Q, G, x0, x1, y0, y1, z, null, frame);
    panel(GL, G, x0 + e, x1 - e, tr + 0.03, y1 - e, z + 0.014, null, shade(pane, 0.82 * k)); for (const [a, b] of [[x0 + e, mx - 0.045], [mx + 0.045, x1 - e]]) { const u = k * (0.93 + 0.14 * rnd()); panel(GL, G, a, b, y0 + e, tr - 0.03, z + 0.014, null, pane, [u * 1.06, u * 1.06, u * 0.9, u * 0.9]); }
    G.box(nq, mx - 0.03, mx + 0.03, y0 + e, tr, z, z + 0.045, frame, 'flr', 0); G.box(nq, x0, x1, tr - 0.025, tr + 0.025, z, z + 0.05, frame, 'ftd', 0);
    G.box(nw, x0 - 0.01, x1 + 0.01, y0 - 0.075, y0, -0.02, 0.055, white, 'ftd', 300, 0.97); };
  for (let i = 1; i < N; i++) { // 每一格
    const e = ed(V(i, -DW), V(i + 1, -DW)), G = e.G, m = FW / 2 + 0.012, ym = 7.3, op = i >= 9, h2 = { x0: m + (i === 1 ? -FW / 2 : 0), x1: e.w - m, y0: F2[0], y1: F2[1] }, h3 = { ...h2, y0: F3[0], y1: F3[1] };
    wall(W, G, 0, e.w, HL, ym, [h2], panelW, { depth: 0.08, m: 300, kr: 0.72 }); wall(W, G, 0, e.w, ym, F3[1], [h3], panelW, { depth: 0.08, m: 300, kr: 0.72 });
    window3(G, h2.x0, h2.x1, ...F2, op ? (i < 13 ? brown : shade(brown, 0.8)) : i > 6 ? tanD : tan, 1); window3(G, h3.x0, h3.x1, ...F3, op ? tanD : tan, op ? 1.05 : 1);
    G.box(nw, h2.x0 - 0.01, h2.x1 + 0.01, F2[1], F2[1] + 0.05, 0, 0.04, white, 'ftd', 300);
    if (i > 3 && rnd() < 0.7) stain(G, 0.12, e.w - 0.12, F2[0] - 0.09, 0.5, 0.013, white, 0.86, 0.3);
  }
  const fin = (j, y0, y1, z1, w, f = 'flr', B = W) => { const p = V(j, 0), u = j === N ? S[N - 1].t : [S[j - 1].t[0] + S[j].t[0], S[j - 1].t[1] + S[j].t[1]], l = Math.hypot(...u), X = ed(p, [p[0] + u[0] / l, p[1] + u[1] / l]), z0 = -DW * (j === N ? 1 : 1.08); X.G.box(B, j === N ? -w : -w / 2, j === N ? 0 : w / 2, y0, y1, z0, z1, white, f.replace(/[lr]/g, ''), 300); X.G.box(B, j === N ? -w : -w / 2, j === N ? 0 : w / 2, y0, y1, z0, z1, white, 'lr', 300, 0.88); };
  for (let j = 2; j <= N; j++) fin(j, HL, F3[1], -0.02, FW);
  S[0].G.box(W, 0, PW, HL, F3[1], -0.7, -0.02, white, 'flr', 300);                                                                         // 東端的邊條（跟平直段的交界）
  strip(W, 0, N, H0, HL, -DW, 0, white, 'ftlr');                                                                                            // 二樓底下那一圈邊
  strip(W, 0, 4, F3[1], TL, -DW, -0.02, white, 'ftdblr'); strip(W, 9, N, F3[1], TL, -DW, -0.02, white, 'ftdblr');                         // 女兒牆：海唇街三格、Openg 街
  // 轉角：高一截，鰭片一直到頂、上面一條蓋板
  strip(W, 4, 9, F3[1], TT - 0.11, -DW, -0.13, white, 'fdblr'); strip(W, 4, 9, TT - 0.11, TT, -DW - 0.06, 0, white, 'ftdblr'); for (let j = 4; j <= 9; j++) fin(j, F3[1], TT - 0.11, -0.02, j === 4 || j === 9 ? 0.26 : FW, 'flrd');
  strip(nw, 4, 9, F3[1] + 0.5, F3[1] + 0.515, -0.13, -0.117, soft, 'f', 0.8);
  // 底邊發黑的苔、女兒牆上淡淡的水痕
  for (let i = 0; i < N; i++) { const G = S[i].G, w = S[i].w; for (let k = 0; k < 3; k++) if (rnd() < 0.6) { const x = rnd() * w * 0.8, l = 0.08 + 0.35 * rnd(), h = 0.02 + 0.045 * rnd(); panel(nq, G, x, Math.min(w, x + l), HL - h, HL + 0.001, 0.013, null, C('#6b685f')); } }
  for (const [a, b] of [[0, 4], [9, N]]) for (let i = a; i < b; i++) { stain(S[i].G, 0, S[i].w, TL - 0.004, 0.55, -0.007, white, 0.84, 0.35); if (rnd() < 0.5) panel(nq, S[i].G, 0.1 * rnd(), S[i].w * (0.4 + 0.6 * rnd()), F3[1] + 0.35, F3[1] + 0.362, -0.006, null, C('#a3a29c')); }
  for (let i = 4; i < 9; i++) stain(S[i].G, 0.12, S[i].w - 0.12, TT - 0.12, 0.6, -0.117, white, 0.86, 0.3);
  // 欄杆（Openg 街和海唇街三格的女兒牆頂）、旗桿三支（沒有旗子）、屋頂水塔、牆頭的小樹
  const rail = (j0, j1) => { for (let j = j0; j <= j1; j++) { const p = V(j, -0.2); rod(nq, at(p, TL), at(p, TL + 0.42), 0.016, 0.016, steel, { seg: 3 }); } const a = V(j0, -0.2), b = V(j1, -0.2); rod(Q, at(a, TL + 0.42), at(b, TL + 0.42), 0.02, 0.02, steel, { seg: 4 }); }; rail(9, N); rail(1, 4);
  for (const [i, u, h] of [[4, 0.3, 14.8], [6, 0.5, 15.2], [8, 0.55, 14.8]]) { const p = S[i].at(S[i].w * u, -0.62); rod(Q, at(p, RF), at(p, h), 0.045, 0.035, steel, { seg: 6 }); cyl(nq, S[i].G, S[i].w * u, -0.62, 0.06, 0.06, h, h + 0.05, steel, { seg: 6, m: 0, top: true }); }
  { const G = OP.G; cyl(Q, G, 9.6, -2.0, 0.72, 0.72, RF, RF + 1.25, C('#cfd3d2'), { seg: 12, m: 0 }); cyl(Q, G, 9.6, -2.0, 0.78, 0.1, RF + 1.25, RF + 1.5, C('#dadedd'), { seg: 12, m: 0 }); G.box(Q, 7.6, 8.5, RF, RF + 1.0, -2.4, -1.4, C('#b9bcb8'), 'flrt', 0); }
  for (let k = 0; k < 10; k++) { const a = k * 2.4, r = 0.1 + 0.2 * rnd(), y = TL + 0.05 + 0.35 * rnd(), c = Math.cos(a), s = Math.sin(a), X = M.G; fan(na, [X.p(T0 + c * r - 0.07, y, -0.2 + s * r), X.p(T0 + c * r + 0.07, y, -0.2 + s * r + 0.05), X.p(T0 + c * r * 1.7, y + 0.2, -0.2 + s * r * 1.6)], C('#6f8a4c'), 0.8 + 0.5 * rnd()); }
  { const e = ed(V(17, -DW), V(18, -DW)), G = e.G; G.box(Q, 0.13, 0.9, 4.24, 4.72, 0.02, 0.38, C('#c9c6ba'), 'flrtd', 0); for (let k = 0; k < 5; k++) panel(nq, G, 0.17, 0.62, 4.29 + k * 0.08, 4.33 + k * 0.08, 0.393, null, C('#6d6a62')); panel(nq, G, 0.68, 0.86, 4.3, 4.66, 0.393, null, C('#a9a69a')); rod(nq, G.p(0.2, 4.24, 0.05), G.p(0.2, HL, 0.05), 0.014, 0.014, C('#7a776e'), { seg: 3 }); } // 冷氣

  // ================================================================ 平直段（接在塔樓東邊，8 格）
  { const e = ed(M.at(0, -SB), M.at(T0, -SB)), G = e.G, z = -0.34, x0 = 0.32, f1 = 1.34, sp = 1.33, x1 = f1 + sp * 6 + 1.22, fx = Array.from({ length: 7 }, (_, k) => f1 + sp * k), cuts = [x0, ...fx, x1];
    const holes = (y, m, first, last) => cuts.slice(0, -1).map((c, i) => ({ x0: i ? c + 0.06 + m : c + first, x1: i < 7 ? cuts[i + 1] - 0.06 - m : c + 0.06 + last, y0: y[0], y1: y[1] }));
    const h2 = holes(G2, 0.08, 0.42, 0.54), h3 = holes(G3, 0.03, 0.3, 0.8);
    wall(W, G, x0, x1, B0[1], MB[0], h2, panelW, { z, depth: 0.14, m: 300 }); wall(W, G, x0, x1, MB[1], G3[1], h3, panelW, { z, depth: 0.06, m: 300 });
    h2.forEach((h, i) => { panel(Q, G, h.x0, h.x1, h.y0, h.y1, z - 0.13, null, C('#2a2521')); const c = i < 2 ? C('#8b8983') : glassD; panel(GL, G, h.x0 + 0.045, h.x1 - 0.045, h.y0 + 0.045, h.y1 - 0.045, z - 0.115, null, c, [0.85, 0.85, 1.1, 1.1]); if (i === 4) fan(nq, [G.p(h.x0 + 0.42, h.y0 + 0.05, z - 0.1), G.p(h.x0 + 0.7, h.y0 + 0.05, z - 0.1), G.p(h.x0 + 0.52, h.y1 - 0.05, z - 0.1), G.p(h.x0 + 0.42, h.y1 - 0.05, z - 0.1)], C('#c9c4a8')); });
    h3.forEach((h) => { panel(Q, G, h.x0, h.x1, h.y0, h.y1, z - 0.055, null, C('#4a4037')); panel(GL, G, h.x0 + 0.035, h.x1 - 0.035, h.y0 + 0.035, h.y1 - 0.035, z - 0.04, null, C('#a99a83'), [1.05, 1.05, 0.8, 0.8]); });
    G.box(W, x0, x1, MB[0], MB[1], z, -0.1, white, 'ftd', 300, 0.98); G.box(W, x0, x1, MB[0], MB[0] + 0.11, -0.1, -0.02, white, 'ftd', 300);                                 // 三樓窗下的橫板
    fx.forEach((x) => { G.box(W, x - 0.06, x + 0.06, B0[1], MB[0], z, 0, white, 'flr', 300); G.box(W, x - 0.05, x + 0.05, MB[0] + 0.11, G3[1], z, 0, white, 'flr', 300); });
    for (const [a, b, s] of [[0, x0, 'fr'], [x1, T0, 'fl']]) G.box(W, a, b, B0[1], G3[1], z, 0, white, s, 300);
    G.box(W, 0, T0, G3[1], TB, z, 0.001, white, 'ftdb', 300); G.box(W, 0.02, T0, ...B0, z, 0.12, white, 'flt', 300);                                                            // 女兒牆、樓板線
    stain(G, x0, x1, TB - 0.004, 0.5, 0.014, white, 0.86, 0.5); stain(G, x0, x1, G3[1] + 0.12, 0.1, 0.014, white, 0.6, 0.25, 0.5); for (let k = 0; k < 14; k++) { const x = 0.3 + rnd() * 10; panel(nq, G, x, x + 0.1 + 0.4 * rnd(), B0[1] - 0.03, B0[1] + 0.001, 0.133, null, C('#77746b')); }
    panel(Q, G, T0 - 0.012, T0 + 0.0, B0[1], TB, 0.014, null, C('#8d8c86')); }

  // ================================================================ 一樓：騎樓
  const ZG = -3.75, TG = T0 + PW + 3.12, OW = OP.w, K0 = M.at(TG, ZG), K1 = OP.at(1.95, -2.1), K2 = OP.at(OW, -2.1), KC = ed(K0, K1), OI = ed(OP.at(0, -2.1), OP.at(OW, -2.1)), GI = ed(M.at(0, ZG), M.at(T0, ZG)).G;
  const areas = [[M.at(0.02, ZG), M.at(0.02, 0), M.at(T0, 0), M.at(T0, ZG)], [M.at(T0, ZG), M.at(T0, 0), P[4], K0], [K0, ...P.slice(4, 10), OP.at(1.95, 0), K1], [K1, OP.at(1.95, 0), P[N], K2]];
  areas.forEach((q, i) => { const c = Math.SQRT1_2 / 2.4, p = area(q) < 0 ? [...q].reverse() : q; fan(FT, p.map((v) => at(v, FLO)), C('#e6cfb4'), 1.4, p.map(([x, y]) => [(x + y) * c, (y - x) * c])); { const y = i ? H0 : B0[0]; const c = i ? q : [q[0], M.at(0.02, -SB + 0.12), M.at(T0, -SB + 0.12), q[3]]; fan(W, (area(c) < 0 ? c : [...c].reverse()).map((v) => at(v, y)), ceil, 0.8); } if (WD.addArcade) WD.addArcade(q.map((v) => [v[0], -v[1]]), base + FLO); });
  M.G.box(W, 0.02, T0, -1, FLO, -0.3, 0, conc, 'fl'); strip(W, 0, N, -1, FLO, -0.3, 0, conc, 'fr');
  M.G.box(W, T0, T0 + 0.02, H0, B0[0], ZG, -0.4, ceil, 'l', 300, 0.8);
  const col = (X, x, z, r = 0.235, d = r) => { X.G.box(W, x - r, x + r, -1, H0, z - d, z + d, white, 'fblr', 300); };
  { const x = T0 + PW + bM * 3 - 0.08, z = -0.3; col(M, x, z); post(M.at(x, z), 0.3); const c = [[0, 0.62, '#efe9dc'], [0.44, 0.62, '#b23a2e'], [0.1, 0.36, '#8d8a80']]; for (const [i, [a, b, q]] of c.entries()) M.G.box(nq, x + 0.235, x + 0.25 + i * 0.012, 1.55 + a, 1.55 + b, z - 0.12 + (i === 2 ? 0.05 : 0), z + 0.12 - (i === 2 ? 0.05 : 0), C(q), 'r', 0); } // 柱子上的告示：紅頭、字看不清楚所以只有色塊
  for (const x of [2.6, 5.6, 10.5]) { col(OP, x, -0.84); post(OP.at(x, -0.84), 0.3); }
  col(OP, OW - 0.5, -0.86, 0.48, 0.26); for (const x of [OW - 0.74, OW - 0.26]) post(OP.at(x, -0.86), 0.32);
  // 兩段交界的牆柱、平直段最東邊的柱子（柱頭往右伸一塊）
  M.G.box(W, T0, T0 + PW, -1, H0, -0.95, -0.02, white, 'fblr', 300); M.G.box(W, T0 - 0.85, T0, -1, B0[0], -0.95, -SB, white, 'fbl', 300); panel(Q, M.G, T0 - 0.02, T0 - 0.004, FLO, B0[0], -SB + 0.013, null, C('#8d8c86'));
  M.G.box(W, 0.02, 0.64, -1, B0[0], -1, -SB, white, 'fblr', 300); M.G.box(W, 0.64, 0.86, 2.76, B0[0], -1, -SB, white, 'frd', 300);
  // 店面：一整面落地的深綠玻璃、白柱、中間雙開玻璃門
  const TOPG = 2.5, sash = C('#75827c'), glz = (G, a, b, n) => { for (let i = 0; i < n; i++) { const g = (b - a) / n, u = 0.8 + 0.4 * rnd(), v = 0.8 + 0.4 * rnd(); panel(GL, G, a + g * i, a + g * (i + 1), FLO + 0.1, TOPG, -0.06, null, shop, [u * 1.1, v * 1.1, v * 0.7, u * 0.7]); } for (let i = 1; i < n; i++) { const x = a + (b - a) * i / n; panel(nq, G, x - 0.008, x + 0.008, FLO + 0.1, TOPG, -0.045, null, sash); } };
  { const gl = [[0.9, 5.65, 3], [6.1, 7.8, 2], [8.15, 10.6, 2], [11.4, TG, 3]], hs = gl.map(([a, b]) => ({ x0: a, x1: b, y0: FLO + 0.1, y1: TOPG })); wall(W, GI, 0, TG, -1, B0[0], hs, white, { depth: 0.07, m: 300, k: 0.95 }); for (const [a, b, n] of gl) glz(GI, a, b, n); GI.box(nw, 0.9, TG, FLO, FLO + 0.1, 0, 0.03, C('#d9c4aa'), 'ft', 0);
    for (const x of [6.86, 7.04]) { rod(nq, GI.p(x, 0.75, 0.06), GI.p(x, 2.05, 0.06), 0.02, 0.02, C('#c9ced0'), { seg: 4 }); } panel(nq, GI, 6.945, 6.955, FLO + 0.1, TOPG, -0.04, null, grey); }
  // 轉角的白牆、Openg 街那面：深灰玻璃門、一扇白色小門
  KC.G.box(W, 0, KC.w, -1, B0[0], -0.1, 0, white, 'f', 300);
  { const G = OI.G, d = { x0: 4.75, x1: 7.35, y0: FLO, y1: 2.5 }; wall(W, G, 1.95, OW, -1, H0, [d], white, { depth: 0.1, m: 300, k: 0.97 }); panel(GL, G, d.x0, d.x1, d.y0, d.y1, -0.09, null, C('#4a4e55')); for (const x of [5.6, 6.5]) panel(nq, G, x - 0.012, x + 0.012, d.y0, d.y1, -0.075, null, C('#2a2c30'));
    for (const [a, b, c, e] of [[9.3, 9.315, FLO, 2.25], [10.15, 10.165, FLO, 2.25], [9.3, 10.165, 2.235, 2.25]]) panel(nq, G, a, b, c, e, 0.012, null, C('#a7a8a4')); G.box(nq, 9.42, 9.47, 1.12, 1.2, 0, 0.05, grey, 'flrt', 0); }
  // 騎樓口的藍鐵柱、凸面鏡、紅陶盆小樹、底下的探照燈
  for (const x of [3.2, 5.55, 7.9]) { const p = M.at(x, -0.2); cyl(Q, M.G, x, -0.2, 0.035, 0.035, FLO, 1.12, C('#4b78ad'), { seg: 6, m: 0, top: true }); post(p, 0.08); }
  { const p = M.at(T0 - 1.05, 0.02), X = ed(p, [p[0] + M.t[0] * 0.8 - M.n[0] * 0.6, p[1] + M.t[1] * 0.8 - M.n[1] * 0.6]).G, X2 = ed(p, [p[0] - M.t[0] * 0.8 + M.n[0] * 0.6, p[1] - M.t[1] * 0.8 + M.n[1] * 0.6]).G; disc(nq, X2, 0, 2.42, 0.36, 0.03, C('#c8502c'), { seg: 14 }); disc(nq, X, 0, 2.42, 0.36, 0.03, C('#c8502c'), { seg: 14 }); disc(nq, X, 0, 2.42, 0.31, 0.045, C('#55626a'), { seg: 14 }); rod(nq, M.G.p(T0 - 1.0, 2.42, 0), M.G.p(T0 - 0.7, 2.42, -SB), 0.02, 0.02, C('#6d7072'), { seg: 4 }); }
  plant(M.G, T0 - 0.5, -0.16, 1.5, C('#b2563a'), C('#5f8a42'), 0); cyl(nq, M.G, T0 - 0.5, -0.16, 0.012, 0.01, 0.4, 1.5, C('#6b5b44'), { seg: 4, m: 0 }); cyl(nq, KC.G, 0.9, 0.35, 0.16, 0.04, H0 - 0.3, H0 - 0.04, C('#8e9394'), { seg: 5, m: 0, bottom: true });

  // ================================================================ 南面：整片發霉的白牆（一台冷氣、沒有窗）、後面、東邊的山牆
  const DT = 8.3, SE = OP.at(OW, -DT), R0 = 0.06, rr = ed(C3, D), ZT = -11.7, X2 = cross(OP, -DT, M, ZT), X1 = cross(OP, -DT, rr, -R0), ea = ed(M.at(0.02, ZT), M.at(0.02, -SB)), eb = ed(cross(rr, -R0, ed(M.at(0.02, 0), M.at(0.02, -1)), 0), M.at(0.02, ZT)), so = ed(P[N], SE), HA = 7.6;
  { const G = so.G, uv = mould(kit, 0), c = { r: 1.0, g: 1.0, b: 1.0 }, U = (x0, x1, y0, y1) => { const w = uv[2] - uv[0], h = uv[3] - uv[1]; return [uv[0] + w * x0 / so.w, uv[1] + h * Math.max(0, y0) / TL, uv[0] + w * x1 / so.w, uv[1] + h * y1 / TL]; };
    panel(SG, G, DW, so.w, 7.6, TL, 0, U(DW, so.w, 7.6, TL), c); panel(SG, G, DW, 1.6, H0, 7.6, 0, U(DW, 1.6, H0, 7.6), c); panel(SG, G, 1.6, so.w, H0, 7.55, 0.07, U(1.6, so.w, 5.0, 11.2), c, 0.98); panel(SG, G, 2.1, so.w, -1, H0, 0, U(2.1, so.w, 0, 4.2), c, 0.96);
    G.box(W, DW, so.w, RF, TL, -0.2, -0.001, south, 'bt', 40); G.box(W, 1.6, so.w, 7.55, 7.62, 0, 0.09, south, 'ftlr', 40); G.box(W, 1.6, so.w, H0, 7.55, 0, 0.07, south, 'l', 40);
    G.box(Q, 1.9, 2.75, 6.95, 7.5, 0.1, 0.42, C('#cfcdc2'), 'flrtd', 0); disc(nq, G, 2.22, 7.22, 0.2, 0.433, C('#55524c'), { seg: 8 }); rod(nq, G.p(2.0, 7.5, 0.1), G.p(2.0, 9.4, 0.05), 0.02, 0.02, C('#bdbdb8'), { seg: 4 }); rod(nq, G.p(4.0, 2.75, 0.06), G.p(4.0, -0.1, 0.06), 0.03, 0.03, C('#b98f56'), { seg: 4 }); G.box(nq, 2.6, 5.4, 2.7, 2.76, 0.08, 0.35, C('#77756d'), 'ftdlr', 0); }
  const wl = (a, b, y0, y1, c = rear) => { const e = ed(a, b); if (e.w > 0.05) { panel(W, e.G, 0, e.w, y0, y1, 0, [0, y0 / 40, e.w / 40, y1 / 40], c); e.G.box(W, 0, e.w, y1 - 0.5, y1, -0.18, -0.002, c, 'bt', 40); } return e; };
  wl(SE, X1, -1, TL); { const b = ed(X1, eb.a); wl(X1, eb.a, -1, HA); for (let i = 0; i < 3; i++) for (const y of [1.0, 4.7]) { const x = b.w * (0.2 + 0.3 * i); b.G.box(nq, x - 0.55, x + 0.55, y, y + 1.2, 0, 0.03, C('#e1e2de'), 'flrtd', 0); panel(Q, b.G, x - 0.5, x + 0.5, y + 0.05, y + 1.15, 0.045, null, C('#3a4146')); } }
  wl(X2, M.at(0.02, ZT), HA - 0.5, TB); wl(X1, X2, HA, TL); wl(ea.a, ea.b, -1, TB, south); inside(W, ea.G, ea.w + ZG + SB, ea.w, FLO, B0[0], 0.1, white, 0.72, 300); wl(eb.a, eb.b, -1, HA); stain(ea.G, 0, ea.w, TB - 0.004, 1.2, 0.013, south, 0.7, 0.4, 0.35, W);
  // 屋頂
  const V0 = cross(OP, -DT, M, -0.1), rc = paint('#9c9b95', 1.15); flat(W, [V0, ...P.slice(4, 10).map((p, i) => V(i + 4, -0.2)), V(N, -0.1), SE], RF, rc); flat(W, [M.at(0.02, -SB - 0.1), V0, X2, M.at(0.02, ZT)], RF, rc, 0.95); flat(W, [M.at(0.02, ZT), X2, X1, eb.a], HA - 0.35, rc, 0.95);
  { const e = ed(V0, X2); e.G.box(W, 0.3, e.w, RF, RF + 0.35, -0.2, 0, soft, 'fbt', 300); }

  // ================================================================ 碰撞
  for (const [a, b] of [[M.at(0.02, 0), M.at(0.02, ZG)], [M.at(0.02, ZG), K0], [K0, K1], [K1, K2], [K2, SE], [SE, X1], [X1, eb.a], [eb.a, M.at(0.02, ZG)], [M.at(0.02, -SB), M.at(0.64, -SB)], [M.at(0.64, -SB), M.at(0.64, -1)], [M.at(0.64, -1), M.at(0.02, -1)], [M.at(T0 - 0.85, -SB), M.at(T0 + PW, 0)], [M.at(T0 + PW, 0), M.at(T0 + PW, -0.95)], [M.at(T0 + PW, -0.95), M.at(T0 - 0.85, -0.95)], [M.at(T0 - 0.85, -0.95), M.at(T0 - 0.85, -SB)]]) seg(a, b);
}
