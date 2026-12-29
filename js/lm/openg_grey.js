// 轉角白樓南邊、隔一條空巷的灰樓（Jalan Tun Abang Haji Openg 1 號，#90738）：以前是銀行，現在空著。
// 三層＋很高的女兒牆；正面是一塊凹進去的板子——左右和頂上各有一圈往前伸的水泥框，裡面 11 格淺灰直鰭片、藍灰色有斑點的花崗石、兩排三層橫的翻窗；底下一條剝落發霉的白色橫帶（招牌漆掉了，不做字）。
// 參考（只當參考、不當貼圖）：/home/claude/refs/v35/mb_-451_125up、mb_-451_95、mb_-459_60（2026-01）、mb_-446_210_garden2018。尺寸是三張街景反算相機量的。
// 正面從地圖外框往內縮 0.9 公尺（真的那棟比白樓的牆線凸出 1 公尺左右；前面留得下人行道和藍鐵柱）。推測的：後面、北面的窗、屋頂、店裡。
import { C, paint, shade, wall, panel, cyl, fan, rod, inside } from '../lmkit.js';
import { tools } from './atmosferah.js';

const hs = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
const vn = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return (hs(i, j) * (1 - a) + hs(i + 1, j) * a) * (1 - b) + (hs(i, j + 1) * (1 - a) + hs(i + 1, j + 1) * a) * b; };   // 平滑的亂數
// 發霉的白牆（整張圖鋪一面牆）：heavy 1 = 灰樓南面那種整片黑霉，0 = 白底、幾道往下流的灰痕。白樓的南牆也用輕的這一張，所以記在 kit 上只畫一次
export function mould(kit, heavy) {
  const key = heavy ? 'mould1' : 'mould0'; if (kit[key]) return kit[key];
  return (kit[key] = kit.art(heavy ? 330 : 240, heavy ? 230 : 170, (g, w, h) => { g.fillStyle = heavy ? '#cfd0cd' : '#dcddda'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const top = 1 - y / h, st = vn(x / 3 + 5, y / 60 + 2) * vn(x / 14 + 60, 4), m = 0.5 * vn(x / 30 + heavy * 90, y / 26) + 0.32 * vn(x / 10, y / 10 + 50) + 0.18 * vn(x / 3.2, y / 3.2), d = heavy ? (m - 0.47) * 3.4 + (st - 0.42) * 1.3 * top : (m - 0.62) * 2 + (st - 0.36) * 1.6 * (0.35 + top), r = hs(x, y);
      if (d > r * 0.9 + 0.04) { g.fillStyle = `rgba(${heavy ? '66,68,64' : '92,93,88'},${(heavy ? 0.3 : 0.16) + 0.4 * hs(x + 7, y + 3) * Math.min(1, d)})`; g.fillRect(x, y, 1, 1); } else if (heavy && r > 0.985) { g.fillStyle = 'rgba(80,82,78,0.4)'; g.fillRect(x, y, 1, 1); } } }));
}

export default function build(site, kit) {
  const t = tools(site, 41), { W, Q, GL, S, FT, nq, nw, na, rnd, ed, cross } = t, WD = kit.world, base = kit.baseY || 0;
  const at = (p, y) => [p[0], y, -p[1]], seg = (a, b) => WD.addSeg(a[0], -a[1], b[0], -b[1], true), post = (p, r) => WD.addCircle(p[0], -p[1], r);
  const area = (p) => p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]; return s + q[0] * r[1] - q[1] * r[0]; }, 0), flat = (B, p, y, col, k = 1, up = true) => t.flat(B, area(p) < 0 ? [...p].reverse() : p, y, col, k, up);

  // ---------------------------------------------------------------- 平面（資料座標）：e0 = 外框臨街那一邊（從路上看左 → 右 = 北 → 南），e = 正面（水泥框的外緣）
  const P0 = [-445.3, -13.3], P1 = [-453.4, -26.6], P2 = [-440.7, -36.0], P3 = [-431.3, -21.3], e0 = ed(P0, P1), so0 = ed(P1, P2), no0 = ed(P3, P0), ba0 = ed(P2, P3);
  const FA = cross(no0, -0.02, e0, -0.9), FB = cross(so0, -0.02, e0, -0.9), RA = cross(no0, -0.02, ba0, -0.05), RB = cross(so0, -0.02, ba0, -0.05), e = ed(FA, FB), so = ed(FB, RB), no = ed(RA, FA), ba = ed(RB, RA), G = e.G, L = e.w;
  // ---------------------------------------------------------------- 高度、格子
  const FLO = 0.14, BB = 2.92, BT = 3.86, F2 = [5.55, 7.2], F3 = [9.5, 11.1], SF = 13.8, TOP = 14.1, HI = 16.1, RF = 13.4, ZW = -0.88, ZF = -0.36, XF = 0.4, NB = 11, bw = (L - XF * 2) / NB, bx = (i) => XF + bw * i;
  // ---------------------------------------------------------------- 顏色
  const fin = paint('#a9b6c2', 1.0), side = paint('#9fadb8', 0.98), edge = paint('#7c868b', 0.98), soff = paint('#a4adb0', 1.1), white = paint('#dde1e3', 1.0), wallW = paint('#dcdcd8', 1.1), old = paint('#c6c6c1', 1.15), dark = C('#46535a'), bronze = C('#8a7355'), alu = C('#dfe3e4');
  const STONE = { r: 0.92, g: 0.95, b: 1.0 };

  // ---- 圖：花崗石（一塊共用）、黑霉（重的給南面、輕的給北面，見下面的 mould）、剝落的橫帶
  const uvS = kit.art(240, 160, (g, w, hh) => { for (let y = 0; y < hh; y += 2) for (let x = 0; x < w; x += 2) { const m = 0.5 * vn(x / 34, y / 30) + 0.32 * vn(x / 12 + 40, y / 11) + 0.18 * vn(x / 4 + 9, y / 4), q = vn(x / 6 + 70, y / 6 + 20), k = 0.72 + 0.62 * m - (q > 0.7 ? (q - 0.7) * 1.5 * (0.6 + 0.8 * hs(x, y)) : 0) + 0.07 * (hs(x + 3, y) - 0.5); g.fillStyle = `rgb(${105 * k | 0},${116 * k | 0},${128 * k | 0})`; g.fillRect(x, y, 2, 2); } });
  const uvM = mould(kit, 1), uvN = mould(kit, 0);
  const uvB = kit.art(560, 38, (g, w, hh) => { g.fillStyle = '#e2e5e7'; g.fillRect(0, 0, w, hh); for (let x = 0; x < w; x++) { const r = x / w, heavy = r < 0.42 ? 0.25 : 1, n = vn(x / 5, 3) * 0.6 + vn(x / 1.7, 8) * 0.4, l = hh * (0.06 + (n > 0.56 ? (n - 0.56) * 3.4 * heavy : 0)), q = g.createLinearGradient(0, 0, 0, l); q.addColorStop(0, `rgba(40,38,34,${0.55 + 0.3 * heavy})`); q.addColorStop(1, 'rgba(60,58,54,0)'); g.fillStyle = q; g.fillRect(x, 0, 1, l); if (vn(x / 7, 30) > 0.62) { g.fillStyle = 'rgba(60,58,52,0.75)'; g.fillRect(x, hh - 1 - 2.5 * vn(x / 2, 31), 1, 4); } }
    for (let i = 0; i < 190; i++) { const x = w * (0.4 + 0.6 * hs(i, 61)), y = hh * hs(i, 62), r = 0.4 + 1.5 * hs(i, 63) ** 2; g.fillStyle = hs(i, 64) < 0.75 ? `rgba(58,56,52,${0.4 + 0.5 * hs(i, 65)})` : 'rgba(150,132,108,0.7)'; g.fillRect(x, y, r * 1.6, r * (1 + hs(i, 66))); } });
  const sub = (uv, a, b, c, d) => [uv[0] + (uv[2] - uv[0]) * a, uv[1] + (uv[3] - uv[1]) * b, uv[0] + (uv[2] - uv[0]) * c, uv[1] + (uv[3] - uv[1]) * d];

  // ================================================================ 正面：凹進去的板子
  const stone = (i, y0, y1) => { const a = bx(i) + (i ? 0.06 : 0), b = bx(i + 1) - (i < NB - 1 ? 0.06 : 0), w = (b - a) / 3.6, hh = (y1 - y0) / 2.4, u = rnd() * (1 - w), v = rnd() * Math.max(0, 1 - hh), k = 0.92 + 0.16 * rnd(), f = rnd() < 0.5; panel(S, G, a, b, y0, y1, ZW, sub(uvS, f ? u + w : u, v, f ? u : u + w, Math.min(1, v + hh)), STONE, k); };
  for (let i = 0; i < NB; i++) {
    stone(i, BT, F2[0]); stone(i, F2[1], F3[0]); stone(i, F3[1], SF);
    for (const y of [4.72, 7.98, 8.75, 12.0, 12.9]) panel(nq, G, bx(i) + 0.06, bx(i + 1) - 0.06, y, y + 0.014, ZW + 0.012, null, C('#4d565f'));                                                                  // 石板的橫縫
    for (const [r, [y0, y1]] of [F2, F3].entries()) { const a = bx(i) + 0.06, b = bx(i + 1) - 0.06, z = ZW - 0.1, sl = (r === 0 && i === 3) || (r === 1 && i === NB - 1), pane = r ? C('#8494a0') : dark, H = y1 - y0;
      panel(Q, G, a, b, y0, y1, z, null, sl ? alu : bronze, sl ? 0.9 : 0.8); G.box(W, a, b, y1, y1 + 0.001, z, ZW, edge, 'd', 300); G.box(W, a, b, y0 - 0.001, y0, z, ZW, edge, 't', 300); G.box(nw, a, b, y1, y1 + 0.05, ZW, ZW + 0.05, edge, 'ftd', 300, 0.7);
      const n = 3; for (let k = 0; k < n; k++) { const p = y0 + H * k / n + 0.03, q = y0 + H * (k + 1) / n - 0.03, u = 0.85 + 0.4 * rnd(); if (sl && k < 2) continue; panel(GL, G, a + 0.045, b - 0.045, p, q, z + 0.014 + (k ? 0 : 0.03), null, pane, [u, u, u * 1.15, u * 1.15]); if (!sl) { G.box(nq, a, b, p - 0.045, p, z, z + 0.07, bronze, 'ftd', 0); } }
      if (sl) { const m = (a + b) / 2; for (const [p, q] of [[a + 0.07, m - 0.035], [m + 0.035, b - 0.07]]) panel(GL, G, p, q, y0 + 0.07, y0 + H * 0.64, z + 0.014, null, C(r ? '#b6c0c4' : '#7f8d90')); G.box(nq, m - 0.035, m + 0.035, y0, y0 + H * 0.67, z, z + 0.06, alu, 'flr', 0); G.box(nq, a, b, y0 + H * 0.64, y0 + H * 0.69, z, z + 0.07, alu, 'ftd', 0); }
      else if (r === 1 && i > 3) for (let k = 0; k < 6; k++) panel(nq, G, a + 0.12 + k * 0.17, a + 0.2 + k * 0.17, y0 + 0.08, y0 + H * 0.62, z + 0.05, null, C('#c3cdd2'), 0.8); }                                    // 三樓窗裡的直條窗簾
  }
  for (let i = 1; i < NB; i++) { G.box(W, bx(i) - 0.06, bx(i) + 0.06, BT, SF, ZW - 0.02, ZF, fin, 'f', 300); G.box(W, bx(i) - 0.06, bx(i) + 0.06, BT, SF, ZW - 0.1, ZF, fin, 'lr', 300, 0.86); }                                      // 直鰭片，一路通到頂
  // 水泥框：兩側、頂上一片平的
  for (const [a, b, s] of [[0, XF, 'r'], [L - XF, L, 'l']]) { G.box(W, a, b, BT, SF, ZW, 0, edge, 'f', 300); G.box(W, a, b, BT, SF, ZW - 0.1, 0, side, s, 300); }
  G.box(W, 0, L, SF, TOP, ZW, 0.02, edge, 'ftlr', 300); G.box(W, XF, L - XF, SF, SF + 0.001, ZW, 0.02, soff, 'd', 300, 1.5);
  const drip = (X, x0, x1, y1, len, z, c, dk, step, often = 0.35, B = nw) => { const n = Math.max(2, Math.round((x1 - x0) / step)), g = (x1 - x0) / n, v = Array.from({ length: n + 1 }, () => [dk + (1 - dk) * 0.8 * rnd(), y1 - len * (rnd() < often ? 0.5 + 0.5 * rnd() : 0.08 + 0.2 * rnd())]); for (let i = 0; i < n; i++) { const a = x0 + g * i, b = a + g, p = v[i], q = v[i + 1]; fan(B, [X.p(a, p[1], z), X.p(b, q[1], z), X.p(b, y1, z), X.p(a, y1, z)], c, [1, 1, q[0], p[0]]); } };
  drip(G, 0, XF, 13.7, 3.5, 0.013, edge, 0.6, 0.13, 0.5); drip(G, L - XF, L, 13.7, 3.5, 0.013, edge, 0.6, 0.13, 0.5);
  // 白色橫帶：上緣剝落發黑、一道一道往下流
  G.box(W, 0, L, BB, BT, ZW, 0.05, white, 'ftlr', 300); G.box(W, 0, L, BB, BB + 0.001, -0.5, 0.05, white, 'd', 300);
  panel(S, G, 0.01, L - 0.01, BB + 0.005, BT - 0.002, 0.063, uvB, { r: 1.0, g: 1.01, b: 1.03 });
  for (let k = 0; k < 9; k++) { const x = L - 1.05 + 0.1 * k * rnd(), y = BT + 0.06 + 0.13 * k; fan(na, [G.p(x - 0.07, y, -0.3 - 0.1 * rnd()), G.p(x + 0.12, y + 0.02, -0.2), G.p(x + 0.05, y + 0.22, -0.28)], C('#5d7a44'), 0.7 + 0.6 * rnd()); }                                    // 長在橫帶上的草

  // ================================================================ 一樓：騎樓（兩公尺深）、左邊一支圓柱、落地深色玻璃、鐵捲門
  const ZG = -2.0, g0 = 1.45, g1 = 9.7, FE = 0.62, IG = ed(e.at(0, ZG), e.at(L, ZG)).G;
  { const q = [e.at(0.02, ZG), e.at(0.02, FE), e.at(L - 0.02, FE), e.at(L - 0.02, ZG)], p = area(q) < 0 ? [...q].reverse() : q; fan(FT, p.map((v) => at(v, FLO)), C('#dccbb6'), 1.1, p.map(([x, y]) => { const d = [x - FA[0], y - FA[1]]; return [(d[0] * e.t[0] + d[1] * e.t[1]) / 2.4, (d[0] * e.n[0] + d[1] * e.n[1]) / 2.4]; })); G.box(W, 0.02, L - 0.02, -1, FLO, 0.3, FE, paint('#a5a39b', 1.1), 'flr', 300); if (WD.addArcade) WD.addArcade(q.map((v) => [v[0], -v[1]]), base + FLO);
    flat(W, [e.at(0.02, ZG), e.at(0.02, 0), e.at(L - 0.02, 0), e.at(L - 0.02, ZG)], BB + 0.012, paint('#c9cccb', 1.15), 0.6, false); }
  wall(W, IG, 0.75, L, -1, BB + 0.02, [{ x0: g0, x1: g1, y0: 0.46, y1: 2.5 }, { x0: 11.0, x1: 14.3, y0: FLO, y1: 2.45 }], wallW, { depth: 0.08, m: 300, k: 0.95 });
  for (let i = 0; i < 6; i++) { const g = (g1 - g0) / 6, u = 0.75 + 0.5 * rnd(), v = 0.75 + 0.5 * rnd(); panel(GL, IG, g0 + g * i, g0 + g * (i + 1), 0.46, 2.5, -0.07, null, C('#55635f'), [u * 1.2, v * 1.2, v * 0.7, u * 0.7]); } for (let i = 1; i < 6; i++) { const x = g0 + (g1 - g0) * i / 6; panel(nq, IG, x - 0.008, x + 0.008, 0.46, 2.5, -0.055, null, C('#6a7673')); } IG.box(W, g0, g1, FLO, 0.46, 0, 0.12, paint('#d3bfa4', 1.1), 'ftlr', 300); panel(nq, IG, 4.6, 5.05, 1.35, 1.78, -0.05, null, C('#c9d8c6'));
  t.shutter(IG, 11.0, 14.3, FLO, 2.45, -0.07, C('#c3c7c9'), 12); drip(IG, 0.76, g0 - 0.02, 2.9, 1.6, 0.013, wallW, 0.55, 0.14, 0.4);
  { const x = 0.42, z = -0.42; cyl(W, G, x, z, 0.34, 0.33, -1, BB + 0.01, wallW, { seg: 14, m: 40 }); post(e.at(x, z), 0.4); { const X = no.G, u = no.w - 0.95; X.box(nq, u - 0.24, u + 0.24, 1.9, 2.24, 0, 0.03, C('#3a66a4'), 'flrtd', 0); for (const [y, w] of [[2.15, 0.17], [2.07, 0.19], [1.99, 0.12]]) panel(nq, X, u - w, u + w, y - 0.014, y + 0.014, 0.043, null, C('#cfd8e2')); } }   // 圓柱；巷口牆上的藍色告示牌（字看不清楚，只有短線條）
  G.box(W, L - 0.5, L - 0.02, -1, BB, -0.6, -0.05, wallW, 'fblr', 300); post(e.at(L - 0.26, -0.32), 0.36);
  for (const x of [3.3, 7.6, 12.6]) { const c = C('#4c79b0'); cyl(Q, G, x, 0.4, 0.035, 0.035, FLO, 1.05, c, { seg: 6, m: 0, top: true }); cyl(nq, G, x, 0.4, 0.09, 0.05, FLO, FLO + 0.05, C('#5a4a40'), { seg: 6, m: 0 }); post(e.at(x, 0.4), 0.08); }

  // ================================================================ 側面、後面、屋頂（南半邊後面高一截）
  const XH = 10.9, ZH = -3.0, inn = (x, z) => e.at(x, z), sW = (X, x0, x1, y0, y1, uv, k = 1, c = { r: 1.12, g: 1.12, b: 1.12 }) => panel(S, X, x0, x1, y0, y1, 0, uv, c, k), sx = -ZH * (so.w / (so.w)), hx = (z) => (-z) / Math.abs(so.t[0] * e.n[0] + so.t[1] * e.n[1]);
  { // 南面山牆：前段 14.1、後段 16.1，整片黑霉，一扇小窗
    const X = so.G, a = hx(ZH), w = so.w; sW(X, 0, a, -1, TOP, sub(uvM, 0, 0.1, 0.24, 1)); sW(X, a, w * 0.62, -1, HI, sub(uvM, 0.24, 0, 0.8, 1)); sW(X, w * 0.62, w, -1, HI, sub(uvM, 0.8, 0, 0.35, 1), 0.86); X.box(W, w * 0.62 - 0.03, w * 0.62 + 0.03, -1, HI, 0, 0.05, old, 'flr', 300, 0.9);
    X.box(Q, 7.2, 8.35, 9.9, 11.7, 0, 0.03, C('#8c8a80'), 'flrtd', 0); for (let k = 0; k < 4; k++) panel(GL, X, 7.27, 8.28, 9.98 + k * 0.42, 10.34 + k * 0.42, 0.045, null, C('#5d696c')); X.box(W, 0, a, TOP - 0.18, TOP, 0, 0.1, old, 'ftdl', 300, 0.8); X.box(W, a - 0.05, w, HI - 0.18, HI, 0, 0.12, old, 'ftdlr', 300, 0.8);  }
  { const X = no.G, w = no.w; sW(X, 0, w, -1, TOP, sub(uvN, 0.98, 0.02, 0.02, 0.98), 1.02); X.box(W, 0, w, TOP - 0.14, TOP, 0, 0.018, old, 'ft', 300, 0.85); }
  inside(W, so.G, 0.02, hx(ZG), FLO, BB, 0.12, wallW, 0.72, 300); inside(W, no.G, no.w - 2.05, no.w - 0.02, FLO, BB, 0.12, wallW, 0.72, 300);   // 騎樓兩頭的側牆，朝裡的那一面
  { const X = ba.G, w = ba.w; panel(W, X, 0, w, -1, TOP, 0, [0, 0, w / 40, 0.4], old, 0.9); for (let i = 0; i < 4; i++) for (const y of [1.2, 5.4, 9.4]) { const x = w * (0.16 + 0.22 * i); X.box(nq, x - 0.7, x + 0.7, y, y + 1.3, 0, 0.03, C('#a7a69e'), 'flrtd', 0); panel(Q, X, x - 0.62, x + 0.62, y + 0.07, y + 1.23, 0.045, null, C('#3a4245')); } }
  const top = ed(e.at(0, -0.02), e.at(L, -0.02)), rf = paint('#8f8e88', 1.05), c1 = cross(so, 0, e, ZH), c2 = inn(XH, ZH), back = ba.at(ba.w, 0), c3 = cross(ed(inn(XH, 0), inn(XH, -1)), 0, ba, 0), c4 = so.at(so.w, 0);
  flat(W, [e.at(0.02, 0), e.at(L - 0.02, 0), so.at(so.w, -0.02), no.at(0, -0.02)], RF, rf); top.G.box(W, 0, L, RF, TOP, -0.25, -0.001, old, 'b', 300); G.box(W, 0, L, TOP - 0.001, TOP, -1.0, ZW, edge, 't', 300); G.box(W, 0.2, L - 0.2, RF, TOP, -1.0, -0.99, old, 'b', 300);
  for (const X of [no, ba]) X.G.box(W, 0, X.w, RF, TOP, -0.2, -0.002, old, 'bt', 300);
  { const f = ed(c2, c1), n = ed(c3, c2), b = ed(c4, c3); for (const X of [f, n, b]) panel(S, X.G, 0, X.w, RF - 0.4, HI, 0.004, sub(uvM, 0.1, 0.4, 0.6, 0.9), { r: 1.05, g: 1.05, b: 1.05 }); flat(W, [c1, c2, c3, c4], HI - 0.02, rf, 1.05); }   // 後面高一截的樓梯間
  { const a = ed(e.at(1.0, -6.0), e.at(XH - 0.6, -6.0)); a.G.box(W, 0, a.w, RF, RF + 0.55, -1.3, 0, old, 'fblrt', 300); }
  for (const x of [4.4, 7.1, 9.8]) { const a = G.p(x, TOP, -0.55), b = G.p(x - 0.05, TOP + 2.15, 0.85); rod(Q, a, b, 0.045, 0.04, C('#4b5058'), { seg: 5 }); cyl(nq, G, x, -0.55, 0.09, 0.06, TOP, TOP + 0.12, C('#5a5f66'), { seg: 6, m: 0 }); }                                        // 三支旗桿，往馬路斜出去，沒有旗子
  { const a = G.p(1.4, BT + 0.05, 0.1), b = G.p(0.2, BB + 0.45, 0.12), c = G.p(0.0, BB + 0.1, 0.05); rod(nq, a, b, 0.012, 0.012, C('#2c2d2f'), { seg: 3 }); rod(nq, b, c, 0.012, 0.012, C('#2c2d2f'), { seg: 3 }); }

  // ================================================================ 碰撞：騎樓走得進去
  for (const [a, b] of [[e.at(0.75, ZG), e.at(L, ZG)], [e.at(0.75, ZG), no.at(no.w - hx(ZG), 0)], [no.at(no.w - hx(ZG), 0), RA], [RA, RB], [RB, FB]]) seg(a, b);
}
