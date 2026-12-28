// 河濱公園的圓亭（Haji Omar 碼頭旁）：深灰圓錐頂（十六道凸條、頂上一頂小帽子和圓球）、一圈粉紅圓柱坐在混凝土墩上，
// 台子比步道高三階；靠岸的三間開著（階梯），臨水的五間是矮牆長椅。
// 參考：/home/claude/refs/waterfront/wf_stall_closed_2019.jpg 右邊那座、wf_sat_z20_C.jpg（屋頂直徑 7.1 公尺）。
// 原點 = 亭子中心、步道的高度；+z 朝河、−z 朝岸（階梯）。半圈在水上，台子的牆往下做到 y = −3。
import { C, shade, fan, cyl, lathe } from '../lmkit.js';
import { turn } from './cat_column.js';
import { plain, tube, bench, PAL } from './wf_jetty.js';

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), T = site.K('tile'), n = site.N('prop'), np = site.N('lwall'), used = [P, np].map((B) => [B, B.u.length]);
  const conc = shade(C('#b0aca1'), 1.3), floor = shade(C('#a08877'), 1.15), roof = PAL.roof, rib = shade(roof, 0.7), blue = shade(C('#2f4f80'), 1.1), rafter = shade(C('#d8c9a6'), 1.15);
  const TAU = Math.PI * 2, R = 3.4, Y = 0.45, CR = 2.78, NC = 8, ang = (k) => (k + 0.5) * TAU / NC, pt = (a, r, y) => F.p(Math.cos(a) * r, y, Math.sin(a) * r);
  const A0 = ang(4), A1 = ang(7), RI = Y / 3, TR = 0.36;                          // 開著的三間：202.5° ～ 337.5°（−z 那一側）
  const ring = (B, r0, r1, y, a0, a1, m, col, k = 1) => { for (let i = 0; i < m; i++) { const a = a0 + (a1 - a0) * i / m, b = a0 + (a1 - a0) * (i + 1) / m; fan(B, [pt(b, r1, y), pt(a, r1, y), pt(a, r0, y), pt(b, r0, y)], col, k); } };

  // ---- 台子：圓形的混凝土牆伸進水裡，上面一圈淺色壓邊、中間磚紅灰的地面、一圈一圈的分格
  const W0 = A1 - TAU;                                                              // 臨水那一側：W0 ～ A0
  cyl(P, F, 0, 0, R, R, -0.42, Y, conc, { seg: 24, m: 0, k0: 0.86, k1: 1 });
  for (let i = 0; i < 15; i++) { const a = W0 + (A0 - W0) * i / 15, b = W0 + (A0 - W0) * (i + 1) / 15; fan(P, [pt(a, R, -0.42), pt(b, R, -0.42), pt(b, R - 0.45, -0.42), pt(a, R - 0.45, -0.42)], conc, 0.5); }
  cyl(P, F, 0, 0, R - 0.4, R - 0.4, -1.0, -0.4, conc, { seg: 20, m: 0, k0: 0.8, k1: 0.72 }); cyl(P, F, 0, 0, R - 0.4, R - 0.4, -3, -1.0, shade(C('#6f6b58'), 1.1), { seg: 20, m: 0, k0: 0.6, k1: 1 }); // 台子底下的牆：水線以下一截深色
  ring(P, R - 0.42, R, Y, 0, TAU, 24, conc, 1.02);
  for (const [r0, r1, k] of [[2.2, R - 0.42, 1], [2.02, 2.2, 1.35], [0.95, 2.02, 0.92], [0.8, 0.95, 1.35]]) ring(P, r0, r1, Y, 0, TAU, 24, floor, k);
  { const q = []; for (let i = 0; i < 24; i++) q.push(pt(-i * TAU / 24, 0.8, Y)); fan(P, q, floor, 1); }
  // 階梯：繞著開口那一側兩階（加台子自己是三階），兩頭有矮墩收邊
  for (let k = 1; k <= 2; k++) {
    const r = R + TR * k, y = Y - RI * k; cyl(P, F, 0, 0, r, r, -0.5, y, conc, { seg: 14, m: 0, a0: A0, a1: A1, k0: 0.85, k1: 0.95 }); ring(P, r - TR, r, y, A0, A1, 14, conc, k % 2 ? 0.97 : 1.02);
  }
  for (const a of [A0 - 0.045, A1 + 0.045]) { const G = turn(F, Math.cos(a) * (R + 0.42), Math.sin(a) * (R + 0.42), Math.PI / 2 - a); G.box(P, -0.17, 0.17, -1.5, Y + 0.12, -0.45, 0.42, conc, 'fblrt', 0, 0.96); G.box(np, -0.21, 0.21, Y + 0.12, Y + 0.2, -0.47, 0.46, conc, 'fblrt', 0, 1.06); site.seg(0, -0.45, 0, 0.42, undefined, undefined, G); }

  // ---- 柱子：方墩、粉紅圓柱；臨水的五間是矮牆長椅，外側一道鐵欄
  const EY = 3.02, H = 0.54;
  for (let k = 0; k < NC; k++) {
    const a = ang(k), x = Math.cos(a) * CR, z = Math.sin(a) * CR, G = turn(F, x, z, Math.PI / 2 - a);
    G.box(P, -0.3, 0.3, Y, Y + H, -0.3, 0.3, conc, 'fblr', 0, 0.94); G.box(P, -0.35, 0.35, Y + H, Y + H + 0.09, -0.35, 0.35, conc, 'fblrtd', 0, 1.04); G.box(np, -0.34, 0.34, Y, Y + 0.12, -0.34, 0.34, conc, 'fblrt', 0, 0.85);
    cyl(P, F, x, z, 0.19, 0.19, Y + H + 0.09, Y + H + 0.19, PAL.pink, { seg: 8, m: 0, top: true, k0: 0.8, k1: 0.85 });
    cyl(P, F, x, z, 0.145, 0.135, Y + H + 0.19, EY - 0.2, PAL.pink, { seg: 10, m: 0, k0: 0.95, k1: 1 }); cyl(np, F, x, z, 0.14, 0.23, EY - 0.36, EY - 0.24, PAL.pink, { seg: 10, m: 0, k0: 0.85, k1: 0.95 });
    site.post(x, z, 0.4);
    const b = ang(k + 1); if (Math.sin((a + b) / 2) < -0.5) continue; // 岸邊那三間開著
    const mx = (Math.cos(a) + Math.cos(b)) / 2 * CR, mz = (Math.sin(a) + Math.sin(b)) / 2 * CR, M = turn(F, mx, mz, Math.PI / 2 - (a + b) / 2), w = CR * Math.sin(Math.PI / NC) - 0.29;
    M.box(P, -w, w, Y, Y + 0.4, -0.12, 0.22, conc, 'fb', 0, 0.9); M.box(P, -w, w, Y + 0.4, Y + 0.48, -0.24, 0.27, conc, 'fbtd', 0, 1.05);        // 坐的矮牆：上面一片凸出來的板
    for (const y of [0.76, 1.02]) tube(n, M.p(-w, Y + y, 0.18), M.p(w, Y + y, 0.18), y > 1 ? 0.035 : 0.02, y > 1 ? 0.035 : 0.02, PAL.iron, { seg: 5 });
    for (let i = 0; i <= 7; i++) { const q = -w + 0.06 + (2 * w - 0.12) * i / 7; M.box(n, q - 0.011, q + 0.011, Y + 0.48, Y + 1.0, 0.17, 0.192, PAL.iron, 'fblr', 0); }
    site.seg(Math.cos(a) * CR, Math.sin(a) * CR, Math.cos(b) * CR, Math.sin(b) * CR);
  }

  // ---- 屋頂：十六片，每一道接縫一條凸條；簷口下面一圈寶藍的樑、一根一根的椽子
  const S = 16, ER = 3.58, RT = 0.58, TY = EY + 1.36, sl = (TY - EY) / (ER - RT), up = (r) => EY + (ER - r) * sl;
  for (let i = 0; i < S; i++) {
    const a = i * TAU / S, b = (i + 1) * TAU / S, m = (a + b) / 2, k = 0.92 + 0.1 * Math.sin(m), rm = 2.0;
    plain(T, [pt(b, ER, EY), pt(a, ER, EY), pt(a, rm, up(rm) + 0.03), pt(b, rm, up(rm) + 0.03)], roof, k * (i % 2 ? 0.96 : 1.03)); plain(T, [pt(b, rm, up(rm) + 0.03), pt(a, rm, up(rm) + 0.03), pt(a, RT, TY), pt(b, RT, TY)], roof, k * (i % 2 ? 1.0 : 1.07));
    plain(T, [pt(b, ER, EY - 0.09), pt(a, ER, EY - 0.09), pt(a, ER, EY), pt(b, ER, EY)], rib, 0.9);
    tube(T, pt(a, ER + 0.03, EY), pt(a, rm, up(rm) + 0.045), 0.042, 0.04, rib, { seg: 4 }); tube(T, pt(a, rm, up(rm) + 0.045), pt(a, RT, TY + 0.01), 0.04, 0.036, rib, { seg: 4 });
    fan(P, [pt(a, ER - 0.02, EY - 0.09), pt(b, ER - 0.02, EY - 0.09), pt(b, 0.35, up(0.35) - 0.14), pt(a, 0.35, up(0.35) - 0.14)], rafter, [0.62, 0.62, 0.42, 0.42]); // 屋頂的裡面
    tube(np, pt(a, ER - 0.12, EY - 0.1), pt(a, 0.3, up(0.3) - 0.2), 0.045, 0.045, shade(C('#6d5a48'), 1.1), { seg: 4 });
  }
  cyl(P, F, 0, 0, CR + 0.16, CR + 0.16, EY - 0.24, EY + 0.12, blue, { seg: 16, m: 0 }); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, b = (i + 1) * TAU / 16; fan(P, [pt(a, CR + 0.16, EY - 0.24), pt(b, CR + 0.16, EY - 0.24), pt(b, CR - 0.16, EY - 0.24), pt(a, CR - 0.16, EY - 0.24)], blue, 0.6); } for (let i = 0; i < 16; i++) { const a = i * TAU / 16, b = (i + 1) * TAU / 16; fan(P, [pt(a, CR - 0.16, EY - 0.24), pt(b, CR - 0.16, EY - 0.24), pt(b, CR - 0.16, EY + 0.2), pt(a, CR - 0.16, EY + 0.2)], blue, 0.75); }
  // 頂上的小帽子、圓球、避雷針
  for (let i = 0; i < S; i++) { const a = i * TAU / S, b = (i + 1) * TAU / S; plain(T, [pt(b, 0.68, TY - 0.02), pt(a, 0.68, TY - 0.02), pt(a, 0.05, TY + 0.36), pt(b, 0.05, TY + 0.36)], roof, 1 + 0.1 * Math.sin((a + b) / 2)); plain(T, [pt(b, 0.68, TY - 0.09), pt(a, 0.68, TY - 0.09), pt(a, 0.68, TY - 0.02), pt(b, 0.68, TY - 0.02)], rib, 0.9); }
  lathe(n, F, 0, 0, [[0.05, TY + 0.33], [0.07, TY + 0.42], [0.13, TY + 0.48], [0.165, TY + 0.58], [0.13, TY + 0.69], [0.035, TY + 0.75], [0.02, TY + 0.85], [0.006, TY + 1.25]], C('#5d6166'), { seg: 10 });

  // ---- 中間背對背的兩張長椅
  for (const t of [0, 2]) bench(n, site.sub(0, t ? -0.13 : 0.13, t), 2.1, Y);
  site.solid(-1.08, 1.08, -0.65, 0.65);

  // ---- 走得上去：台子和兩階
  if (kit.world.addGround) { const c = F.p(0, 0, 0), by = kit.baseY || 0, half = (A1 - A0) / 2; kit.world.addGround((x, z, py, st) => {
    const dx = x - c[0], dz = z - c[2], r = Math.hypot(dx, dz); if (r > R + TR * 2 + 0.1) return -1e9;
    let h = Y; if (r > R) { const v = dx * F.nx + dz * F.nz, u = dx * F.tx + dz * F.tz; if (Math.abs(Math.atan2(u, -v)) > half) return -1e9; h = st ? Y - RI * (1 + Math.floor((r - R) / TR)) : Math.max(0, Y - RI * ((r - R) / TR + 0.5)); }
    h += by; return h <= py + 1.3 ? h : -1e9; }); }
  // 台子的側面（階梯以外）從岸上不能直接跨上去
  for (let i = 0; i < 12; i++) { const a = A1 - TAU + (A0 - A1 + TAU) * i / 12, b = A1 - TAU + (A0 - A1 + TAU) * (i + 1) / 12; site.seg(Math.cos(a) * R, Math.sin(a) * R, Math.cos(b) * R, Math.sin(b) * R); }
  for (const [B, k0] of used) for (let k = k0; k < B.u.length; k++) B.u[k] *= 0.0008;
}
