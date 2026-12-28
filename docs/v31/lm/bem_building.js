// Jalan Tunku Abdul Rahman／Jalan Abell 路口南邊、Abell Hotel 隔壁那棟粉紅色的三層樓（地圖上沒有名字，#76339）：
// 婆羅洲福音會（BEM）的樓。朝路口的斜面是一間一間往後退的鋸齒——每一層一道往外挑的水平帶（白／磚粉、粉紅、米白），
// 遠看就像一階一階的樓梯；水平帶中間是退進去的暗色大玻璃窗，帶子頂上滿是黑黑的水漬。
// 一樓：朝路口是架空的騎樓（白方柱、紅褐圓柱、紅褐方柱、黑色摺疊桌、柏木盆栽），朝 Jalan Abell 是塗鴉牆的咖啡店；南面是素牆、冷氣、一根銀色大風管。
// 參考：Google 街景 2026-02（/home/claude/refs/abell/user1_junction_e.png 右邊、user3_chanchinann.png 右邊、ab_13587_e_and_76339_s.jpg 右邊）。
// 壁畫是自己設計的（格子旗、義大利麵、咖啡杯），不是原來那一幅；教會徽章不畫，只寫名字。西面緊貼 Abell Hotel，沒有照片，是素牆。
import { C, paint, shade, wall, panel, cyl, disc, fan, rod, partUV, PARTS, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const W = site.K('lwall'), O = site.K('plaster'), Q = site.K('prop'), GL = site.K('glass'), L = site.K('parts'), S = site.K('lsign'), A = site.K('awn');
  const nq = site.N('prop'), nw = site.N('lwall');
  const lit = { r: 1.5, g: 1.5, b: 1.5 };                              // 壁畫提亮，跟旁邊的白牆接得起來
  let seed = 23; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  // ================================================================ 平面（資料座標：東, 北）。從外面看，每一邊都是由左到右
  const ed = (a, b) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / w, (b[1] - a[1]) / w], n = [t[1], -t[0]]; return { a, b, w, t, n, G: new Frame(a[0], -a[1], t[0], -t[1], n[0], -n[1]), at: (x, z) => [a[0] + t[0] * x + n[0] * z, a[1] + t[1] * x + n[1] * z] }; };
  const cross = (e, dz, f, fz) => { const p = e.at(0, dz), q = f.at(0, fz), d = e.t[0] * f.t[1] - e.t[1] * f.t[0], s = ((q[0] - p[0]) * f.t[1] - (q[1] - p[1]) * f.t[0]) / d; return [p[0] + e.t[0] * s, p[1] + e.t[1] * s]; }; // 兩條牆線（各自往內外移一點）的交點
  const SW = [526.65, -309.15], SE = [544.35, -312.85], EE = [547.35, -296.7], NE = [546.05, -293.15], NW = [530.72, -284.58];
  const s0 = ed(SW, SE), s1 = ed(SE, EE), D = ed(NE, NW), CH = 0.95;           // D：朝路口的斜面（整條直線），鋸齒在它裡面
  const NB = 4, ang = 17.5 * Math.PI / 180, BL = D.w * Math.cos(ang) / NB, ST = D.w * Math.sin(ang) / NB; // 四間：每間 4.2 公尺寬，往後退 1.3
  const u = [D.t[0] * Math.cos(ang) - D.n[0] * Math.sin(ang), D.t[1] * Math.cos(ang) - D.n[1] * Math.sin(ang)], n = [u[1], -u[0]];
  const P = [SW, s0.at(s0.w - CH, 0), s1.at(CH, 0), EE, NE];
  for (let i = 0; i < NB; i++) { const p = P[P.length - 1], q = [p[0] + u[0] * BL, p[1] + u[1] * BL]; P.push(q); if (i < NB - 1) P.push([q[0] + n[0] * ST, q[1] + n[1] * ST]); }
  const N = P.length, EO = P.map((p, i) => ed(p, P[(i + 1) % N]));             // 0 南、1 東南切角、2 東、3 東北那一小段、4 6 8 10 四間、5 7 9 往後退的側面、11 西
  const DP = 0.68, IN = P.map((_, i) => cross(EO[(i + N - 1) % N], -DP, EO[i], -DP)), EI = IN.map((p, i) => ed(p, IN[(i + 1) % N])); // 窗戶那一圈（往內縮 0.68）
  const v = (p, y) => [p[0], y, -p[1]];
  // ---- 高度：一樓淨高、三道水平帶
  const FL = 0.14, HS = 3.3, A1 = 5.1, B0 = 6.72, B1 = 8.45, C0 = 10.05, C1 = 11.7;
  // ---- 顏色
  const cream = paint('#d6cdbb', 1.45), creamS = paint('#d8d0c0', 1.75), pink = paint('#e6b9b2', 1.45), pinkE = paint('#dcbbad', 1.75), salmon = paint('#d49a8f', 1.38), white = paint('#ebebe9', 1.52), colP = paint('#e2c2b3', 1.42), colC = paint('#e6dcc6', 1.42), rear = paint('#d3cabb', 1.3);
  const red = C('#7d4138'), alu = C('#d3d6d6'), pane = C('#39444c'), dark = C('#1d1f21'), zinc = C('#9aa3a6'), ac = C('#dcdcd6'), black = C('#2a2b2d');
  const bandA = (i) => (i >= 8 && i <= 10 ? salmon : white), bandB = (i) => (i <= 3 ? pinkE : pink);

  // 雨水漬：一條面切成小段，上緣黑、往下一道一道長短不一地淡掉；dk 越小越黑。乾淨的白帶子用 lwall，舊的用 plaster
  const drips = (G, x0, x1, y0, y1, z, col, dk = 0.35, step = 0.34) => {
    const B = col === white ? W : O, m = Math.max(1, Math.round((x1 - x0) / step)), g = (x1 - x0) / m, H = y1 - y0, t = (x, y) => [x / 3, y / 3];
    const r = Array.from({ length: m + 1 }, () => { const f = rnd(); return [dk + (1 - dk) * 0.55 * rnd() ** 2, y1 - H * (dk < 0.15 ? 0.16 + 0.26 * f : 0.1 + 0.16 * f), 0.42 + 0.5 * dk + 0.25 * (1 - dk) * rnd(), y1 - H * (0.34 + 0.55 * rnd() ** 1.6)]; }); // [頂上多黑, 黑到哪, 中段多深, 漬到哪]
    const q = (a, b, ya0, yb0, ya1, yb1, k) => fan(B, [G.p(a, ya0, z), G.p(b, yb0, z), G.p(b, yb1, z), G.p(a, ya1, z)], col, k, [t(a, ya0), t(b, yb0), t(b, yb1), t(a, ya1)]);
    for (let i = 0; i < m; i++) { const a = x0 + g * i, b = a + g, c = r[i], d = r[i + 1]; q(a, b, c[1], d[1], y1, y1, [c[2], d[2], d[0], c[0]]); q(a, b, c[3], d[3], c[1], d[1], [0.98, 0.98, d[2], c[2]]); q(a, b, y0, y0, c[3], d[3], [0.92, 0.92, 0.98, 0.98]); }
  };
  // 帶子頂上流下來的黑水痕：一條一條往下變細、變淡
  const streaks = (G, x0, x1, y1, len, z, col, per = 2.4) => { for (let i = 0, m = Math.round((x1 - x0) * per); i < m; i++) { const x = x0 + 0.06 + (x1 - x0 - 0.3) * (i + rnd()) / m, w = 0.07 + 0.2 * rnd() ** 2, h = len * (0.22 + 0.78 * rnd() ** 1.7), k = (col === pink || col === pinkE ? 0.12 : 0.05) + 0.2 * rnd(); fan(O, [G.p(x + w * 0.3, y1 - h, z), G.p(x + w * 0.62, y1 - h, z), G.p(x + w, y1, z), G.p(x, y1, z)], col, [0.8, 0.8, k, k], [[x / 3, 0], [x / 3 + 0.05, 0], [x / 3 + 0.05, 0.4], [x / 3, 0.4]]); } };
  const flat = (B, pts, y, col, k = 1, up = true) => { const q = pts.map((p) => v(p, y)); fan(B, up ? q : q.reverse(), col, k, (up ? pts : [...pts].reverse()).map((p) => [p[0] / 3, p[1] / 3])); }; // 水平面（pts 逆時針）
  // 一排玻璃：m 片，白色的框
  const panes = (G, x0, x1, y0, y1, z, m, col = pane) => {
    panel(GL, G, x0, x1, y0, y1, z, null, col); const b = (a, e, p, q, d) => G.box(Q, a, e, p, q, z, z + d, alu, 'f', 0);
    b(x0, x1, y0, y0 + 0.07, 0.05); b(x0, x1, y1 - 0.06, y1, 0.05); for (let i = 0; i <= m; i++) { const c = x0 + (x1 - x0) * i / m, w = i === 0 || i === m ? 0.04 : 0.045; G.box(Q, c - w, c + w, y0, y1, z, z + 0.08, alu, 'flr', 0); }
  };
  const acu = (G, x, y, z = 0, B = nq) => { G.box(B, x, x + 0.85, y, y + 0.6, z + 0.06, z + 0.42, ac, 'flrtd', 0); disc(nq, G, x + 0.33, y + 0.3, 0.22, z + 0.432, C('#4a4f52'), { seg: 9 }); G.box(nq, x + 0.05, x + 0.8, y - 0.06, y, z, z + 0.38, C('#83878a'), 'fd', 0); };

  // ================================================================ 三道水平帶（東、東北、路口的斜面）
  for (let i = 1; i <= 10; i++) {
    const cream = i <= 3 ? creamS : paint('#d6cdbb', 1.45), e = EO[i], o = [P[i], P[i + 1]], q = [IN[i], IN[i + 1]], ret = i > 4 && i % 2 === 1, a = bandA(i), b = bandB(i);
    drips(e.G, 0, e.w, HS, A1, 0, a, a === white ? 0.7 : 0.4, 0.5); drips(e.G, 0, e.w, B0, B1, 0, b, 0.2); drips(e.G, 0, e.w, C0, C1, 0, cream, 0.05, 0.3); streaks(e.G, 0, e.w, C1, 1.4, 0.011, cream, 3.4); streaks(e.G, 0, e.w, B1, 1.0, 0.011, b); if (a !== white) streaks(e.G, 0, e.w, A1, 0.6, 0.011, a, 1.6);
    for (const [y0, y1, c] of [[HS, A1, a], [B0, B1, b], [C0, C1, cream]]) { flat(W, [...o, ...[...q].reverse()], y0, c, 0.55, false); flat(O, [...o, ...[...q].reverse()], y1, c, 0.5); } // 帶子的底、頂
    // 退在後面的牆：柱子＋大玻璃
    const f = EI[i], w = f.w;
    for (const [y0, y1, c] of [[A1, B0, colP], [B1, C0, colC]]) {
      if (ret || i === 1) { wall(W, f.G, 0, w, y0, y1, [], c, { k: 0.95 }); continue; }
      if (i === 2) { // 東面三大格：格與格之間一根寬柱
        const g = (w - 0.7) / 3; for (let k = 0; k < 3; k++) { const x = k * g; f.G.box(W, x, x + 0.7, y0, y1, -0.1, 0.05, c, 'flr', 3, 0.97); panes(f.G, x + 0.7, x + g, y0, y1, -0.06, k === 1 ? 5 : 4); } f.G.box(W, w - 0.7, w, y0, y1, -0.1, 0.05, c, 'flr', 3, 0.97);
      } else if (i === 3) { f.G.box(W, w - 0.5, w, y0, y1, -0.1, 0.05, c, 'flr', 3, 0.97); panes(f.G, 0, w - 0.5, y0, y1, -0.06, 2); }
      else { f.G.box(W, 0, 0.66, y0, y1, -0.1, 0.05, c, 'flr', 3, 0.97); panes(f.G, 0.66, w, y0, y1, -0.06, 3); if (i === 10) f.G.box(W, w, w + 0.66, y0, y1, -0.1, 0.05, c, 'fl', 3, 0.97); } // 斜面每間：左邊一根柱、右邊三片大玻璃
    }
    e.G.box(W, 0, e.w, C1 - 0.75, C1, -0.24, -0.22, cream, 'b', 3, 0.8);                                      // 女兒牆的背面
  }
  // 窗裡的窗簾：幾片深淺不一的直條
  for (const [i, x0, x1, y0, y1] of [[4, 1.0, 2.2, A1, B0], [8, 0.9, 1.9, A1, B0], [10, 0.9, 2.3, B1, C0], [6, 2.4, 3.6, B1, C0], [2, 0.9, 2.8, B1, C0], [2, 11.2, 12.6, A1, B0]]) for (let k = 0, m = Math.round((x1 - x0) / 0.24); k < m; k++) panel(nq, EI[i].G, x0 + k * 0.24, x0 + k * 0.24 + 0.15, y0 + 0.08, y1 - 0.08, -0.045, null, C('#66727a'), 0.7 + 0.35 * (k % 2));

  // ================================================================ 南面
  { const cream = creamS, e = EO[0], G = e.G, w = e.w, T0 = 3.9, T1 = 6.3, TT = 12.7;                                          // 樓梯間（米白、比女兒牆高一截）
    for (const [x0, x1, a, b] of [[0, T0, paint('#bd6d64', 1.3), pink], [T1, w, white, pinkE]]) {
      drips(G, x0, x1, HS, A1, 0, a, 0.55, 0.5); drips(G, x0, x1, B0, B1, 0, b, 0.2); drips(G, x0, x1, C0, C1, 0, cream, 0.08, 0.3); streaks(G, x0, x1, C1, 1.4, 0.011, cream, 3.2); streaks(G, x0, x1, B1, 1.0, 0.011, b);
      for (const [y0, y1, c] of [[HS, A1, a], [B0, B1, b], [C0, C1, cream]]) { G.box(W, x0, x1, y0, y0 + 0.01, -DP, 0, c, 'd', 3); G.box(O, x0, x1, y1 - 0.01, y1, -DP, 0, c, 't', 3, 0.5); }
    }
    const c4 = w - 0.55 - 5.2;
    for (const [y0, y1, c, f] of [[A1, B0, colP, 0], [B1, C0, colC, 1]]) {
      const z = -DP, sm = [{ x0: T1 + 0.5, x1: T1 + 1.3, y0: y0 + 0.35, y1: y1 - 0.25 }, { x0: T1 + 2.4, x1: T1 + 3.3, y0: y0 + 0.35, y1: y1 - 0.25 }];
      wall(W, G, T1, c4, y0, y1, sm, c, { z, depth: 0.12 }); for (const h of sm) panes(G, h.x0, h.x1, h.y0, h.y1, z - 0.11, 1, C('#4a5a56'));
      panes(G, c4, w - 0.55, y0, y1, z - 0.06, 4, f ? pane : C('#2e3436')); G.box(W, w - 0.55, w, y0, y1, z - 0.1, z + 0.05, c, 'fl', 3, 0.97);
      if (f) fan(A, [G.p(sm[1].x0, sm[1].y0, z + 0.32), G.p(sm[1].x1, sm[1].y0, z + 0.32), G.p(sm[1].x1, sm[1].y1, z), G.p(sm[1].x0, sm[1].y1, z)], alu, 0.9); else for (let k = 1; k < 16; k++) G.box(nq, c4 + 5.2 * k / 16 - 0.012, c4 + 5.2 * k / 16 + 0.012, y0, y1, z + 0.05, z + 0.07, dark, 'f', 0); // 推開的小窗、鐵窗花
      G.box(W, 0, 0.8, y0, y1, z - 0.1, z + 0.05, c, 'fr', 3, 0.95); panes(G, 0.8, 3.0, y0, y1, z - 0.06, 3); G.box(W, 3.0, T0, y0, y1, z - 0.1, z + 0.05, c, 'fl', 3, 0.95);
    }
    G.box(O, T0, T1, HS, TT, -3.2, 0.03, cream, 'lr', 3, 0.9); G.box(O, T0, T1, C1 - 0.8, TT, -3.2, -3.18, cream, 'b', 3, 0.9); drips(G, T0, T1, 8.6, TT, 0.03, cream, 0.06, 0.26); streaks(G, T0, T1, TT, 2.6, 0.042, cream, 4); G.box(O, T0, T1, HS, 8.6, -0.2, 0.03, cream, 'f', 3, 0.95); G.box(O, T0, T1, TT - 0.01, TT, -3.2, 0.03, cream, 't', 3, 0.55);
    G.box(W, 0, w, C1 - 0.75, C1, -0.24, -0.22, cream, 'b', 3, 0.8);
    // 銀色大風管：一節一節的
    const dx = 4.35, dw = 0.72; for (let k = 0; k < 8; k++) { const y = 2.4 + k * 1.12; G.box(Q, dx, dx + dw, y, y + 1.06, 0.12, 0.72, zinc, 'flr', 0, k % 2 ? 0.92 : 1); G.box(Q, dx - 0.03, dx + dw + 0.03, y + 1.06, y + 1.12, 0.09, 0.75, C('#7f888b'), 'flrtd', 0); }
    fan(Q, [G.p(dx, 11.36, 0.72), G.p(dx + dw, 11.36, 0.72), G.p(dx + dw, 11.95, 1.05), G.p(dx, 11.95, 1.05)], zinc, 0.8); G.box(Q, dx, dx + dw, 11.36, 12.05, 0.12, 0.72, zinc, 'lrt', 0); G.box(Q, dx, dx + dw, 11.5, 12.05, 0.72, 1.25, zinc, 'lrtd', 0); panel(Q, G, dx, dx + dw, 11.5, 12.05, 1.25, null, dark);
    // 一樓：白牆、灰色的鐵皮水槽、鐵門、上推窗
    const g0 = -0.3, hs = [{ x0: 1.0, x1: 3.0, y0: 0, y1: 2.6 }, { x0: 7.0, x1: 9.4, y0: 1.0, y1: 2.5 }, { x0: 10.2, x1: 11.4, y0: 0, y1: 2.4 }];
    wall(W, G, 0, w - 0.1, -1, HS, hs, white, { z: g0, depth: 0.2, k: 0.96 }); G.box(W, 0, T1, -1, HS, g0, g0 + 0.02, colP, 'f', 3, 0.9);
    panel(L, G, 1.0, 3.0, 0, 2.6, g0 + 0.03, partUV(PARTS.LOUVRE), C('#8a4438')); panes(G, 7.0, 9.4, 1.0, 2.5, g0 - 0.18, 3, C('#4a504e')); panel(Q, G, 10.2, 11.4, 0, 2.4, g0 - 0.19, null, dark);
    fan(A, [G.p(10.2, 0.05, g0), G.p(9.75, 0.05, g0 + 0.95), G.p(9.75, 2.4, g0 + 0.95), G.p(10.2, 2.4, g0)], C('#9ba0a0')); for (const y of [0.8, 1.6]) fan(nq, [G.p(10.19, y, g0 + 0.03), G.p(9.75, y, g0 + 0.97), G.p(9.75, y + 0.06, g0 + 0.97), G.p(10.19, y + 0.06, g0 + 0.03)], C('#6f7576')); // 開著的鐵門
    fan(A, [G.p(T1 - 0.2, 3.02, 0.55), G.p(w - 0.2, 3.02, 0.55), G.p(w - 0.2, 3.36, 0.02), G.p(T1 - 0.2, 3.36, 0.02)], C('#7c868b')); G.box(Q, T1 - 0.2, w - 0.2, 2.86, 3.04, 0.5, 0.56, C('#6d777c'), 'fblr', 0);
    drips(G, T1, 9.9, 0.05, 0.95, g0 + 0.012, white, 0.95, 0.8); acu(G, 6.7, 4.15, 0.02, Q); acu(G, 8.5, 4.3, 0.02, Q); rod(nq, G.p(8.0, 4.7, 0.05), G.p(8.0, 6.9, 0.05), 0.03, 0.03, dark, { seg: 4 }); rod(nq, G.p(3.75, 0, 0.08), G.p(3.75, 11, 0.08), 0.06, 0.06, C('#c9bfa8'), { seg: 5 });
    G.box(nq, 12.4, 14.2, 0, 0.85, 0.1, 0.16, C('#5d6466'), 'fblrt', 0); for (const [x, h] of [[8.2, 0.45], [8.8, 0.32]]) G.box(nq, x, x + 0.55, 0, h, 0.0, 0.5, C('#a57d50'), 'flrt', 0); G.box(nq, 7.3, 7.8, 0, 0.62, 0, 0.45, C('#26313a'), 'flrt', 0);
  }
  // 西面：緊貼旅館的素牆
  { const { G, w } = EO[11]; for (const [y0, y1, c] of [[A1, B0, colP], [B1, C0, colC]]) for (const x of [0, w - 1.2]) G.box(W, x, x + 1.2, y0, y1, -0.06, -0.05, c, 'b', 3, 1.2); wall(O, G, 0, w, -1, C1, [], rear, { k: 0.9 }); G.box(W, 0, w, C1 - 0.75, C1, -0.24, -0.22, rear, 'bt', 3, 0.8); drips(G, 0, w, 10.4, C1, 0.012, rear, 0.25, 0.7); for (const y of [A1, B1]) G.box(O, 0, w, y, y + 0.14, 0, 0.04, rear, 'ftd', 3, 0.7); }

  // ================================================================ 一樓：騎樓（斜面）、咖啡店（東面）
  const ZA = -4, ZE = -1.2, XE = 2.3, eE = EO[2], K = cross(eE, ZE, D, ZA), xE = (K[0] - eE.a[0]) * eE.t[0] + (K[1] - eE.a[1]) * eE.t[1], xK = (K[0] - D.a[0]) * D.t[0] + (K[1] - D.a[1]) * D.t[1], W11 = EO[11], WA = cross(D, ZA, W11, -0.1), WF = cross(D, -0.3, W11, -0.1), onD = (p) => (p[0] - D.a[0]) * D.t[0] + (p[1] - D.a[1]) * D.t[1], xA = onD(WA); // 騎樓的西端：旅館那道牆是斜的
  const tile = paint('#b9bab6', 1.15), edge = C('#b3aea4');
  { // 地板、天花板
    const fz = -0.3, q0 = eE.at(XE, -0.08), q1 = eE.at(eE.w, -0.08), q2 = D.at(0, fz), q3 = WF, fl = (pts) => { flat(W, pts, FL, tile); };
    fl([eE.at(XE, ZE), q0, q1, K]); fl([K, q1, q2, D.at(0, ZA)]); fl([D.at(0, ZA), q2, q3, WA]);
    for (const [a, b] of [[q0, q1], [q1, q2], [q2, q3]]) { const e = ed(a, b); e.G.box(W, 0, e.w, -1, FL, -0.1, 0, edge, 'f'); } { const e = ed(WA, WF); e.G.box(W, 0, e.w, FL, HS, -0.1, 0, white, 'f', 3, 0.9); }
    site.floor(XE, eE.w, ZE, -0.08, eE.G); site.floor(xK, 0, ZA, -2.3, D.G); site.floor(0, xA, ZA, fz, D.G); site.floor(xA, D.w - 0.4, -2, fz, D.G);
    const ceil = (pts) => flat(W, pts, HS - 0.01, white, 0.62, false);
    ceil([eE.at(XE, ZE - 0.2), P[2 + 0], P[3], K]); flat(W, [D.at(0, ZA - 0.2), K, P[3], P[4]], HS - 0.01, white, 0.62, false);
    for (let i = 0; i < NB; i++) { const j = 4 + i * 2, xa = D.w * i / NB, xb = D.w * (i + 1) / NB, pts = [i < NB - 1 ? D.at(xb, ZA - 0.2) : cross(D, ZA - 0.2, EO[11], -0.02), D.at(xa, ZA - 0.2), P[j], P[j + 1]]; if (i < NB - 1) pts.push(P[j + 2]); flat(W, pts, HS - 0.01, white, 0.62, false); } // 每一間的天花板跟著鋸齒走
  }
  // 柱子：由右（遠）到左（近）白、白、紅褐圓柱、紅褐方柱
  { const col = (x, z, r, c, round) => { const G = D.G; if (round) cyl(W, G, x, z, r, r, FL, HS, c, { seg: 12 }); else G.box(W, x - r, x + r, FL, HS, z - r, z + r, c, 'fblr'); if (c !== white) (round ? cyl(nw, G, x, z, r + 0.02, r + 0.02, FL, 0.45, shade(c, 0.6), { seg: 12, top: true }) : G.box(nw, x - r - 0.02, x + r + 0.02, FL, 0.45, z - r - 0.02, z + r + 0.02, shade(c, 0.6), 'fblrt')); if (round) site.post(x, z, r, G); else site.solid(x - r, x + r, z - r, z + r, undefined, undefined, G); };
    const rr = paint('#a8766d', 1.12), g = D.w / NB; col(0.62, -0.95, 0.24, white); col(g + 0.6, -0.95, 0.24, white); col(g * 2 + 0.55, -0.95, 0.24, rr, true); col(g * 3 + 0.4, -0.95, 0.3, rr); col(D.w - 1.05, -1.5, 0.26, rr);
    const x = g * 3 + 0.4; D.G.box(nq, x - 0.2, x + 0.2, 1.55, 1.85, -0.65, -0.63, C('#e9f0f4'), 'f', 0); D.G.box(nq, x - 0.17, x + 0.17, 1.7, 1.8, -0.63, -0.624, C('#3f86b8'), 'f', 0); disc(nq, D.G, x, 2.45, 0.2, -0.62, C('#d8d2c4'), { seg: 12 }); // 門牌、圓燈
    for (const px of [5.2, 9.9, 13.6]) { const e = eE.G; e.box(W, px - 0.07, px + 0.07, FL, HS, -0.35, -0.21, white, 'fblr', 0); site.solid(px - 0.07, px + 0.07, -0.35, -0.21, undefined, undefined, e); } }
  // 騎樓裡的牆（z = ZA）
  { const G = D.G, z = ZA, door = [{ x0: 10.6, x1: 13.4, y0: FL, y1: 2.75 }, { x0: 13.75, x1: xA - 0.55, y0: FL, y1: 2.85 }], gl = { x0: xK + 0.35, x1: 3.0, y0: 0.55, y1: 2.85 };
    wall(W, G, xK, xA, 0, HS, [gl, ...door], white, { z, depth: 0.2, k: 0.96 }); panes(G, gl.x0, gl.x1, gl.y0, gl.y1, z - 0.18, 4, C('#6f8f86'));
    { const h = door[1], zb = z - 1.5, k = C('#5b5654'); panel(Q, G, h.x0, h.x1, h.y0, h.y1, zb, null, k, 0.42); G.box(Q, h.x0, h.x1, FL - 0.01, FL, zb, z - 0.2, C('#77726c'), 't', 0, 0.6); G.box(Q, h.x0, h.x1, h.y1, h.y1 + 0.01, zb, z - 0.2, k, 'd', 0, 0.6); G.box(Q, h.x0 - 0.01, h.x0, FL, h.y1, zb, z - 0.2, k, 'r', 0, 0.5); G.box(Q, h.x1, h.x1 + 0.01, FL, h.y1, zb, z - 0.2, k, 'l', 0, 0.5); // 停機車的暗通道
      for (const x of [h.x0, h.x1 - 0.12]) G.box(Q, x, x + 0.12, FL, h.y1, z - 0.19, z + 0.03, red, 'flr', 0); G.box(Q, h.x0 + 0.12, h.x1 - 0.12, h.y1 - 0.45, h.y1, z - 0.12, z - 0.04, C('#dcdad2'), 'fd', 0);
      for (const [x, c] of [[14.2, '#a8322a'], [15.0, '#2f4a78']]) { const zz = z - 0.68; for (const q of [-0.55, 0.55]) rod(nq, G.p(x - 0.05, FL + 0.27, zz + q), G.p(x + 0.05, FL + 0.27, zz + q), 0.27, 0.27, dark, { seg: 9 }); G.box(nq, x - 0.09, x + 0.09, 0.45, 0.72, zz - 0.55, zz + 0.1, C(c), 'fblrt', 0); G.box(nq, x - 0.11, x + 0.11, 0.72, 0.82, zz - 0.6, zz + 0.05, dark, 'fblrt', 0); fan(nq, [G.p(x - 0.14, 0.35, zz + 0.3), G.p(x + 0.14, 0.35, zz + 0.3), G.p(x + 0.12, 0.98, zz + 0.42), G.p(x - 0.12, 0.98, zz + 0.42)], C(c)); G.box(nq, x - 0.32, x + 0.32, 0.98, 1.02, zz + 0.32, zz + 0.37, dark, 'fblrt', 0); } }
    for (const h of door.slice(0, 1)) { panel(GL, G, h.x0, h.x1, h.y0, h.y1, z - 0.18, null, C('#26292b')); const m = h.x1 - h.x0 > 2 ? 4 : 2; for (let k = 0; k <= m; k++) { const x = h.x0 + (h.x1 - h.x0) * k / m; G.box(Q, x - 0.05, x + 0.05, h.y0, h.y1, z - 0.18, z - 0.06, red, 'flr', 0); } G.box(Q, h.x0, h.x1, 2.2, 2.3, z - 0.18, z - 0.07, red, 'ftd', 0); G.box(Q, h.x0, h.x1, FL, FL + 0.3, z - 0.18, z - 0.08, red, 'ft', 0); }
    G.box(nq, 4.3, 6.3, 1.15, 2.25, z, z + 0.05, C('#7a5a3c'), 'flrtd', 0); for (let k = 0; k < 6; k++) G.box(nq, 4.42 + k * 0.31, 4.66 + k * 0.31, 1.3 + (k % 2) * 0.4, 1.66 + (k % 2) * 0.42, z + 0.05, z + 0.058, C(['#f2efe6', '#e8c95a', '#9cc4d8', '#f2efe6', '#e0a29a', '#a9cf9c'][k]), 'f', 0); // 佈告欄
    G.box(nw, xK, 10.5, FL, 0.42, z, z + 0.03, C('#8f8a82'), 'ft'); 
    // 黑色摺疊桌
    for (const x of [3.6, 5.7, 7.8]) { const w = 1.8, zt = -2.75; G.box(Q, x, x + w, 0.83, 0.88, zt, zt + 0.65, black, 'fblrtd', 0); for (const s of [0.12, w - 0.72]) for (const q of [zt + 0.1, zt + 0.55]) { rod(nq, G.p(x + s, FL, q), G.p(x + s + 0.6, 0.83, q), 0.018, 0.018, black, { seg: 3 }); rod(nq, G.p(x + s + 0.6, FL, q), G.p(x + s, 0.83, q), 0.018, 0.018, black, { seg: 3 }); } site.solid(x, x + w, zt, zt + 0.65, undefined, undefined, G); }
    // 柏木盆栽
    const tree = (x, z, h, pot) => { cyl(Q, G, x, z, 0.2, 0.3, FL, FL + 0.5, pot, { seg: 9, m: 0 }); cyl(nq, G, x, z, 0.32, 0.32, FL + 0.44, FL + 0.52, pot, { seg: 9, m: 0, top: true }); const g = C('#3f5a3a'); for (const [y0, y1, r0, r1] of [[0.55, 1.15, 0.3, 0.2], [0.95, 1.6, 0.27, 0.14], [1.4, 2.3, 0.2, 0.01]]) cyl(Q, G, x + 0.02 * r0, z, r0, r1, FL + y0 * h, FL + y1 * h, g, { seg: 7, m: 0, k0: 0.6, k1: 1.1 }); for (let k = 0; k < 14; k++) { const a = k * 2.4, y = 0.62 + k * 0.105, r = 0.3 * (1 - k / 17); fan(site.N('awn'), [G.p(x + Math.cos(a) * r - 0.07, FL + y * h, z + Math.sin(a) * r), G.p(x + Math.cos(a) * r + 0.07, FL + y * h, z + Math.sin(a) * r), G.p(x + Math.cos(a) * (r + 0.05), FL + (y + 0.24) * h, z + Math.sin(a) * (r + 0.05))], g, 0.8 + 0.5 * rnd()); } site.post(x, z, 0.32, G); };
    tree(D.w / NB * 2 + 1.35, -0.85, 1.0, C('#8a8378')); tree(D.w / NB * 3 + 1.4, -0.8, 0.85, C('#e2dfd8')); }
  // 咖啡店（東面）：南端白牆畫一台腳踏車、黑框摺疊門（掛著幾塊畫板）、敞開的店裡
  { const G = eE.G, z = ZE, x1 = xE, m = 7.2, e1 = EO[1], q = [cross(EO[0], -0.3, EO[1], -0.3), cross(EO[1], -0.3, EO[2], -0.3)], f = ed(q[0], q[1]);
    f.G.box(W, 0, f.w, -1, HS, -0.1, 0, white, 'f', 3, 0.97); G.box(W, 0.12, XE, -1, HS, -0.6, -0.3, white, 'f', 3, 0.98); G.box(W, XE - 0.02, XE, 0, HS, ZE - 0.1, -0.3, white, 'r', 3, 0.9);
    const bike = kit.art(1.75 * 64, 1.5 * 64, (g, w, h) => { g.fillStyle = '#eceae6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2b2b2b'; g.lineWidth = 2; const y = h * 0.72, r = h * 0.21, a = w * 0.24, b = w * 0.76; for (const x of [a, b]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.beginPath(); for (let k = 0; k < 4; k++) { const t = k * 0.785; g.moveTo(x - Math.cos(t) * r, y - Math.sin(t) * r); g.lineTo(x + Math.cos(t) * r, y + Math.sin(t) * r); } g.lineWidth = 0.7; g.stroke(); g.lineWidth = 2; } g.beginPath(); g.moveTo(a, y); g.lineTo(w * 0.4, h * 0.42); g.lineTo(w * 0.68, h * 0.42); g.lineTo(w * 0.5, y); g.lineTo(a, y); g.moveTo(w * 0.5, y); g.lineTo(w * 0.37, h * 0.34); g.moveTo(b, y); g.lineTo(w * 0.66, h * 0.3); g.lineTo(w * 0.58, h * 0.27); g.moveTo(w * 0.31, h * 0.34); g.lineTo(w * 0.43, h * 0.34); g.stroke(); g.strokeRect(w * 0.7, h * 0.3, w * 0.16, h * 0.16); g.beginPath(); for (const [x, yy] of [[0.73, 0.24], [0.78, 0.2], [0.83, 0.25]]) { g.moveTo(w * x + 4, h * yy); g.arc(w * x, h * yy, 4, 0, 7); } g.stroke(); });
    panel(S, G, 0.4, 2.15, FL + 0.1, FL + 1.6, -0.288, bike, lit);
    wall(W, G, XE, x1, 0, HS, [{ x0: XE + 0.05, x1: m, y0: FL, y1: 3.0 }, { x0: m + 0.25, x1: x1 - 0.3, y0: FL, y1: 3.0 }], white, { z, depth: 0.15, k: 0.95 });
    panel(GL, G, XE + 0.05, m, FL, 3.0, z - 0.14, null, C('#24282a')); for (let k = 0; k <= 6; k++) { const x = XE + 0.05 + (m - XE - 0.05) * k / 6; G.box(Q, x - 0.045, x + 0.045, FL, 3.0, z - 0.14, z - 0.02, dark, 'flr', 0); } G.box(Q, XE + 0.05, m, 2.4, 2.48, z - 0.14, z - 0.04, dark, 'ftd', 0);
    for (const [x, y0, y1, d] of [[2.55, 0.5, 1.7, 0.1], [3.35, 1.0, 2.35, -0.08], [4.95, 0.4, 2.1, 0.12]]) { fan(nq, [G.p(x, y0, z - 0.01), G.p(x + 0.5, y0 + 0.1, z - 0.01), G.p(x + 0.5 + d, y1, z - 0.01), G.p(x + d, y1, z - 0.01)], C('#e8e6e0')); for (let k = 0; k < 4; k++) { const y = y0 + (y1 - y0) * (0.2 + k * 0.18); G.box(nq, x + 0.1 + (k % 2) * 0.05, x + 0.36 + (k % 2) * 0.08, y, y + 0.05, z - 0.008, z - 0.002, dark, 'f', 0); } } disc(nq, G, 6.4, 1.75, 0.2, z - 0.015, C('#d8742e'), { seg: 10 }); disc(nq, G, 6.4, 1.75, 0.12, z - 0.008, C('#2f8ab0'), { seg: 9 });
    // 敞開的店裡：暗暗的、吧台、木桌椅、紅椅子
    const a = m + 0.25, b = x1 - 0.3, zb = z - 2.4; panel(Q, G, a, b, FL, 3.0, zb, null, C('#4b4a48'), 0.7); G.box(Q, a, b, FL - 0.01, FL, zb, z - 0.15, C('#6a655e'), 't', 0, 0.8); G.box(Q, a, b, 3.0, 3.01, zb, z - 0.15, C('#4b4a48'), 'd', 0, 0.7); G.box(Q, a - 0.01, a, FL, 3.0, zb, z - 0.15, C('#5a5855'), 'r', 0, 0.6); G.box(Q, b, b + 0.01, FL, 3.0, zb, z - 0.15, C('#5a5855'), 'l', 0, 0.6);
    G.box(Q, a + 0.3, a + 3.0, FL, 1.2, zb + 0.4, zb + 0.95, C('#6e4a30'), 'flrt', 0, 0.9); for (let k = 0; k < 5; k++) G.box(nq, a + 0.5 + k * 0.5, a + 0.8 + k * 0.5, 1.2, 1.45 + (k % 2) * 0.12, zb + 0.55, zb + 0.75, C(['#c8322a', '#d9d3c4', '#e0a23a'][k % 3]), 'flrt', 0); for (let r = 0; r < 2; r++) for (let k = 0; k < 8; k++) G.box(nq, a + 0.4 + k * 0.42, a + 0.8 + k * 0.42, 2.1 + r * 0.28, 2.38 + r * 0.28, zb + 0.01, zb + 0.02, (k + r) % 2 ? C('#e8e6e0') : dark, 'f', 0); // 店裡牆上一條黑白格子
    for (const x of [a + 3.7, a + 5.2]) if (x < b - 0.6) { G.box(nq, x - 0.35, x + 0.35, 0.82, 0.88, z - 1.3, z - 0.6, C('#a5794c'), 'flrtd', 0); G.box(nq, x - 0.04, x + 0.04, FL, 0.82, z - 1.0, z - 0.92, dark, 'flr', 0); for (const s of [-0.62, 0.62]) { G.box(nq, x + s - 0.18, x + s + 0.18, 0.5, 0.56, z - 1.15, z - 0.8, C('#c8412e'), 'flrtd', 0); G.box(nq, x + s - 0.02, x + s + 0.02, FL, 0.5, z - 1.0, z - 0.95, dark, 'flr', 0); } }
  }

  for (let k = 0; k < 9; k++) { const x = 3 + k * 1.45, h = 0.22 + (k % 3) * 0.1; eE.G.box(nq, x - 0.012, x + 0.012, HS - h, HS, -0.62, -0.6, dark, 'f', 0); eE.G.box(nq, x - 0.05, x + 0.05, HS - h - 0.13, HS - h, -0.66, -0.56, C('#f0dfae'), 'flrd', 0); }

  // ================================================================ 招牌、壁畫（都是文字和自己畫的圖）
  const sans = '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif', txt = (g, t, x, y, s, c, sx = 1.25, wt = 700, al = 'center') => { g.save(); g.translate(x, y); g.scale(sx, 1); g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.font = `${wt} ${s}px ${sans}`; g.fillText(t, 0, 0); g.restore(); }, fit = (g, t, x, y, s, c, max, sx = 1.4) => { g.font = `700 ${s}px ${sans}`; txt(g, t, x, y, s, c, Math.min(sx, max / g.measureText(t).width)); };
  const board = (G, x0, x1, y0, y1, z, uv, c = C('#c9ccce')) => { G.box(Q, x0 - 0.04, x1 + 0.04, y0 - 0.04, y1 + 0.04, 0, z - 0.004, c, 'flrtd', 0); panel(S, G, x0, x1, y0, y1, z, uv); };
  board(EO[10].G, 0.5, 3.75, 3.6, 4.85, 0.14, kit.art(3.25 * 74, 1.25 * 74, (g, w, h) => { g.fillStyle = '#e6e9ec'; g.fillRect(0, 0, w, h); ['YAYASAN BORNEO', 'EVANGELICAL MISSION', 'BERHAD'].forEach((t, i) => { g.font = `700 ${h * 0.28}px ${sans}`; txt(g, t, w * 0.07, h * (0.23 + i * 0.27), h * 0.28, '#4a5058', Math.min(1.25, w * 0.86 / g.measureText('EVANGELICAL MISSION').width), 700, 'left'); }); }));
  board(EO[8].G, 0.75, 3.6, 3.65, 4.7, 0.12, kit.art(2.85 * 74, 1.05 * 74, (g, w, h) => { g.fillStyle = '#2b3a78'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8ebef'; g.fillRect(0, 0, w * 0.13, h); fit(g, 'BORNEO EVANGELICAL', w * 0.565, h * 0.27, h * 0.29, '#eef0f4', w * 0.8); fit(g, 'MISSION', w * 0.565, h * 0.54, h * 0.29, '#eef0f4', w * 0.8, 1.15); txt(g, 'SIDANG INJIL BORNEO', w * 0.565, h * 0.79, h * 0.18, '#d5daea'); }));
  board(EO[6].G, 0.9, 2.9, 3.42, 5.25, 0.2, kit.art(2 * 60, 1.83 * 60, (g, w, h) => { g.fillStyle = '#e9ebea'; g.fillRect(0, 0, w, h); ['BORNEO', 'EVANGELICAL', 'MISSION'].forEach((t, i) => fit(g, t, w / 2, h * (0.25 + i * 0.26), h * 0.22, '#2b4a8a', w * 0.78, 1.2)); g.strokeStyle = '#2b4a8a'; g.lineWidth = 2; g.strokeRect(5, 5, w - 10, h - 10); }), C('#8f9496'));
  { const G = D.G, x = D.w / NB * 2 + 1.0; G.box(Q, x, x + 3.0, 2.62, 3.26, -0.66, -0.6, C('#cfd2d2'), 'fblrtd', 0); panel(S, G, x + 0.04, x + 2.96, 2.65, 3.23, -0.595, kit.art(2.92 * 60, 0.58 * 60, (g, w, h) => { g.fillStyle = '#eef0ee'; g.fillRect(0, 0, w, h); txt(g, 'BEM GRACE', w * 0.27, h * 0.36, h * 0.5, '#4f7f6a'); g.fillStyle = '#8a9298'; for (let r = 0; r < 3; r++) for (let k = 0; k < 3; k++) g.fillRect(w * (0.55 + k * 0.15), h * (0.2 + r * 0.24), w * (0.08 + ((r + k) % 2) * 0.04), 2); g.fillRect(w * 0.06, h * 0.78, w * 0.4, 2); })); }
  board(EO[2].G, 7.6, 15.2, B0 + 0.2, B1 - 0.15, 0.1, kit.art(7.6 * 62, 1.38 * 62, (g, w, h) => { g.fillStyle = '#e3e8ea'; g.fillRect(0, 0, w, h); txt(g, 'BEM GRACE', w * 0.5, h * 0.4, h * 0.6, '#7b988f', 1.7); txt(g, 'THE CHURCH THAT JESUS LOVES', w * 0.5, h * 0.82, h * 0.2, '#93a3a4', 1.7); }));
  { const e = EO[3], x0 = 0.25, x1 = e.w - 0.2, y0 = B0 + 0.05, y1 = C1 + 0.12; e.G.box(Q, x0, x1, y0, y1, 0.02, 0.16, C('#46505a'), 'blrtd', 0); // 轉角 45 度那塊直立大看板
    panel(S, e.G, x0, x1, y0, y1, 0.16, kit.art((x1 - x0) * 52, (y1 - y0) * 52, (g, w, h) => { g.fillStyle = '#eef0ee'; g.fillRect(0, 0, w, h); fit(g, 'SIB', w * 0.5, h * 0.12, h * 0.12, '#3f9274', w * 0.7, 1.4); fit(g, 'GRACE', w * 0.5, h * 0.24, h * 0.13, '#3f9274', w * 0.8, 1.4); ["It's about the", 'FINISHED WORK', 'of the CROSS'].forEach((t, i) => fit(g, t, w * 0.5, h * (0.42 + i * 0.1), h * (i === 1 ? 0.09 : 0.07), '#2f3a38', w * 0.84, 1.3)); g.fillStyle = '#2f3a38'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * 0.17}px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", serif`; g.fillText('成了!', w * 0.5, h * 0.83); }), { r: 1.12, g: 1.12, b: 1.12 }); }
  // 咖啡店招牌
  board(EO[2].G, 9.6, 13.9, 3.36, 5.08, 0.12, kit.art(4.3 * 66, 1.72 * 66, (g, w, h) => {
    g.fillStyle = '#eceae6'; g.fillRect(0, 0, w, h); fit(g, 'FEAST & FURIOUS', w / 2, h * 0.24, h * 0.36, '#232323', w * 0.92); const y = h * 0.44, s = h * 0.09; g.fillStyle = '#232323'; for (let r = 0; r < 2; r++) for (let k = 0; k * s < w * 0.9; k++) if ((k + r) % 2) g.fillRect(w * 0.05 + k * s, y + r * s, s, s); g.fillRect(w * 0.05, y, w * 0.9, 1.5); g.fillRect(w * 0.05, y + 2 * s, w * 0.9, 1.5); txt(g, 'C A F E', w / 2, h * 0.81, h * 0.27, '#232323', 1.5); }));
  // 壁畫：黑白線條。flag 飄動的格子旗、noodles 一盤麵、cup 咖啡杯
  const flag = (g, x, y, w, h, nx, ny, amp) => { for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if ((i + j) % 2) { const p = (a, b) => [x + w * a / nx, y + h * b / ny + Math.sin(a / nx * 6.3) * amp * (0.4 + a / nx)]; g.beginPath(); [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].forEach(([a, b], k) => (k ? g.lineTo(...p(a, b)) : g.moveTo(...p(a, b)))); g.fill(); } g.beginPath(); for (const b of [0, ny]) for (let a = 0; a <= nx; a++) { const q = [x + w * a / nx, y + h * b / ny + Math.sin(a / nx * 6.3) * amp * (0.4 + a / nx)]; if (a) g.lineTo(...q); else g.moveTo(...q); } g.stroke(); };
  const noodles = (g, x, y, r) => { g.fillStyle = '#eceae6'; g.beginPath(); g.ellipse(x, y, r * 1.75, r * 0.62, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(x, y - 2, r * 1.35, r * 0.42, 0, 0, 7); g.stroke(); for (let k = 0; k < 15; k++) { const a = k * 1.7, cx = x + Math.cos(a) * r * 0.62, cy = y - r * (0.32 + 0.22 * Math.sin(k * 2.3)); g.beginPath(); g.ellipse(cx, cy, r * (0.38 + 0.12 * (k % 3)), r * (0.2 + 0.07 * (k % 2)), k * 0.7, 0, 4.6); g.stroke(); } for (const [dx, dy] of [[-0.45, -0.62], [0.2, -0.82], [0.62, -0.45]]) { g.fillStyle = '#3a3a3a'; g.beginPath(); g.arc(x + dx * r, y + dy * r, r * 0.17, 0, 7); g.fill(); } const f = g.lineWidth; g.lineWidth = f * 2; g.beginPath(); g.moveTo(x + r * 0.5, y - r * 0.7); g.lineTo(x + r * 1.5, y - r * 1.75); g.stroke(); g.lineWidth = f; };
  const cup = (g, x, y, r) => { g.fillStyle = '#eceae6'; g.beginPath(); g.ellipse(x, y + r * 0.75, r * 1.6, r * 0.36, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(x - r, y - r * 0.4); g.quadraticCurveTo(x - r * 0.8, y + r * 0.8, x - r * 0.35, y + r * 0.8); g.lineTo(x + r * 0.35, y + r * 0.8); g.quadraticCurveTo(x + r * 0.8, y + r * 0.8, x + r, y - r * 0.4); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#3a3532'; g.beginPath(); g.ellipse(x, y - r * 0.4, r * 0.95, r * 0.26, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(x + r * 1.1, y + r * 0.1, r * 0.36, -1.4, 1.9); g.stroke(); for (const s of [-0.4, 0.1, 0.55]) { g.beginPath(); g.moveTo(x + s * r, y - r * 0.8); g.bezierCurveTo(x + (s - 0.35) * r, y - r * 1.2, x + (s + 0.4) * r, y - r * 1.5, x + s * r, y - r * 1.95); g.stroke(); } };
  const speed = (g, x0, x1, y, n, d) => { for (let k = 0; k < n; k++) { g.beginPath(); g.moveTo(x0 + (k * 37 % 23), y + k * d); g.lineTo(x1 - (k * 53 % 41), y + k * d * 0.8); g.stroke(); } };
  const paper = (g, w, h) => { g.fillStyle = '#eceae6'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a2a2a'; g.fillStyle = '#2a2a2a'; g.lineWidth = 1.6; g.lineJoin = 'round'; };
  panel(S, EO[2].G, 1.0, 9.3, HS + 0.06, A1 - 0.06, 0.016, kit.art(8.3 * 66, 1.68 * 66, (g, w, h) => {
    paper(g, w, h); speed(g, w * 0.02, w * 0.3, h * 0.24, 8, h * 0.08); cup(g, w * 0.17, h * 0.6, h * 0.31); g.fillStyle = '#2a2a2a'; flag(g, w * 0.27, h * 0.5, w * 0.42, h * 0.4, 18, 4, h * 0.06); noodles(g, w * 0.5, h * 0.72, h * 0.43); g.fillStyle = '#2a2a2a'; flag(g, w * 0.7, h * 0.2, w * 0.3, h * 0.62, 11, 5, h * 0.09); g.lineWidth = 3.5; g.beginPath(); g.moveTo(w * 0.7, h * 0.12); g.lineTo(w * 0.685, h * 0.98); g.stroke(); }), lit);
  panel(S, EO[4].G, 0.3, BL - 0.1, HS + 0.06, A1 - 0.06, 0.016, kit.art(3.8 * 62, 1.68 * 62, (g, w, h) => {
    paper(g, w, h); speed(g, w * 0.02, w * 0.4, h * 0.7, 5, h * 0.055); flag(g, w * 0.05, h * 0.14, w * 0.33, h * 0.46, 8, 5, h * 0.05); const x = w * 0.68, K = '#262626', E = '#eceae6'; // 戴廚師帽、雙手舉高的廚師
    const poly = (c, ...q) => { g.fillStyle = c; g.beginPath(); q.forEach(([a, b], i) => (i ? g.lineTo(x + a * h, b * h) : g.moveTo(x + a * h, b * h))); g.closePath(); g.fill(); g.lineWidth = 2; g.stroke(); };
    for (const s of [-1, 1]) { poly(E, [s * 0.1, 0.74], [s * 0.24, 0.62], [s * 0.36, 0.3], [s * 0.27, 0.26], [s * 0.17, 0.52], [s * 0.05, 0.62]); poly(K, [s * 0.26, 0.27], [s * 0.37, 0.31], [s * 0.4, 0.14], [s * 0.3, 0.09]); } // 兩隻手臂、拳頭
    poly(E, [-0.2, 1], [-0.17, 0.66], [0.17, 0.66], [0.2, 1]); poly(K, [-0.05, 0.68], [0.05, 0.68], [0.02, 0.98], [-0.02, 0.98]); g.fillStyle = E; g.beginPath(); g.ellipse(x, h * 0.5, h * 0.115, h * 0.15, 0, 0, 7); g.fill(); g.stroke();
    poly(E, [-0.11, 0.42], [-0.11, 0.3], [-0.17, 0.22], [-0.1, 0.12], [0, 0.15], [0.1, 0.12], [0.17, 0.22], [0.11, 0.3], [0.11, 0.42]); g.fillStyle = K; g.beginPath(); g.arc(x, h * 0.54, h * 0.06, 0, 3.14); g.fill(); g.fillRect(x - h * 0.065, h * 0.45, h * 0.035, 3); g.fillRect(x + h * 0.03, h * 0.45, h * 0.035, 3); }), lit);
  // 斜面轉角伸出去的一盞探照燈
  { const G = EO[4].G; rod(nq, G.p(0.2, C1 - 0.2, 0), G.p(-0.5, C1 + 0.25, 1.4), 0.03, 0.03, zinc, { seg: 4 }); G.box(nq, -0.75, -0.3, C1 + 0.1, C1 + 0.3, 1.3, 1.6, C('#8f9698'), 'fblrtd', 0); }

  // ================================================================ 屋頂：女兒牆裡面一片藍灰色的鐵皮四坡頂
  { const y = C1 - 0.72, col = C('#4c5764'); const zr = -1.6, ZW = cross(D, zr, EO[11], -0.05); flat(Q, [P[0], P[1], P[2], P[3], D.at(0.3, zr), ZW], y, C('#77787a'), 0.8); flat(Q, [P[3], P[4], D.at(0.3, zr)], y, C('#77787a'), 0.8); for (let i = 0; i < NB; i++) { const j = 4 + i * 2, q = [i < NB - 1 ? D.at(D.w * (i + 1) / NB, zr) : ZW, D.at(Math.max(0.3, D.w * i / NB), zr), P[j], P[j + 1]]; if (i < NB - 1) q.push(P[j + 2]); flat(Q, q, y, C('#77787a'), 0.8); }
    const R = [cross(s0, -0.8, EO[11], -0.7), s0.at(s0.w - 1.2, -0.8), eE.at(eE.w, -0.8), D.at(0.5, -2.0), cross(D, -2.0, EO[11], -0.7)], r1 = [535.6, -304.8], r2 = [538.6, -296.8], yt = C1 + 0.75;
    const face = (a, b, c, d, m) => { for (let i = 0; i < m; i++) { const l = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], t0 = i / m, t1 = (i + 1) / m, q = [v(l(a, b, t0), y + 0.1), v(l(a, b, t1), y + 0.1), v(l(d, c, t1), yt)]; if (c !== d) q.push(v(l(d, c, t0), yt)); fan(A, q, col, (i % 2 ? 1.12 : 0.84) * (0.95 + 0.1 * rnd())); } };
    face(R[0], R[1], r1, r1, 14); face(R[1], R[2], r2, r1, 22); face(R[2], R[3], r2, r2, 5); face(R[3], R[4], r2, r2, 16); face(R[4], R[0], r1, r2, 22); }

  // ================================================================ 碰撞：一樓的牆線一圈
  { const g = [EO[0].at(0, -0.3), cross(EO[0], -0.3, EO[1], -0.3), cross(EO[1], -0.3, EO[2], -0.3), eE.at(XE, -0.3), eE.at(XE, ZE), K, WA, NW, SW], I = new Frame(0, 0, 1, 0, 0, 1);
    g.forEach((p, i) => { const q = g[(i + 1) % g.length]; site.seg(p[0], -p[1], q[0], -q[1], undefined, undefined, I); }); }
}
