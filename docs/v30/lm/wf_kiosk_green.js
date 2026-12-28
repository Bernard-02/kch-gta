// 河濱檔口 G1：兩段棚架中間的綠色八角亭（2024 年 9 月街景 wf_milo_kiosk_*）：牆的對角直徑 5.5 公尺，下半截深綠、上半截黃柱子＋綠色鐵捲窗；
// 深灰單層尖錐頂（一條一條的接縫、白色簷板、頂上小圓帽和球），簷的直徑 7.5、簷高 3.1、尖 6；背面（朝馬路）一扇黃門；外圍一圈黑柱子撐著的紅褐木條棚架。
// 真的那座 2024-09 關著；遊戲裡把朝河的三面打開做生意（正面賣飲料、左右賣冰和零食），其他面的窗子拉下來、貼自己畫的飲料圖。沒有任何商標。
// （筆記第一版寫的「粉紅圓招牌」其實是 Google 地圖的圖釘，不是亭子上的東西，所以沒有做。）
// 場地是一個點：原點在亭子正中間的地面，+z 朝河。kiosk(site, kit, { ring: false }) 不要外圈的木條棚架。
import { shade, fan, cyl, rod, lathe, box } from '../lmkit.js';
import { begin, H, rnd, LAMP, INK, card, packet, bottle, can, jar, stack, tub, stool, bulb, aboard, crate, turn } from './wf_parts.js';
const TAU = Math.PI * 2, Q8 = TAU / 8;

export function kiosk(site, kit, o = {}) {
  const T = begin(site, kit), { F, A, a, s, art } = T, RC = 2.75, AP = RC * Math.cos(Q8 / 2), hw = RC * Math.sin(Q8 / 2), LG = 1.06, WT = 2.6, HT = 3.02, W0 = 0.86; // RC：對角半徑；hw：半面牆寬；LG：窗台高；WT：窗頂；HT：牆頂
  const green = H('#1e6b3c', 1.5), greenD = H('#14502c', 1.4), shut = H('#2c8a50', 1.4), yellow = H('#d8c25a', 1.4), door = H('#d9b433', 1.45), white = H('#f1f0e8'), roofC = H('#3a3a3c', 1.2), seam = H('#4a4a4d', 1.25), red = H('#8a4638', 1.4), blk = H('#26272b', 1.2), mint = H('#cfe6c6'), steel = H('#b4babd'), wood = H('#c9b48e');
  const at = (k, r) => turn(F, Math.sin(k * Q8) * r, Math.cos(k * Q8) * r, k * Q8), G = Array.from({ length: 8 }, (_, k) => at(k, AP)); // 0 正面，1 右前、2 右…4 後、7 左前
  const oct = (r, y, n = 8) => Array.from({ length: n }, (_, i) => { const g = (i - 0.5) * TAU / n; return F.p(Math.sin(g) * r, y, Math.cos(g) * r); }), OPEN = [7, 0, 1];
  const band = (B, r0, y0, r1, y1, col, n = 8, k = 1) => { const p = oct(r0, y0, n), q = oct(r1, y1, n); for (let i = 0; i < n; i++) { const j = (i + 1) % n; fan(B, [p[i], p[j], q[j], q[i]], col, k * (0.88 + 0.12 * Math.cos((i / n) * TAU))); } };

  // ---------------------------------------------------------------- 台基、下半截深綠的牆（略寬）、窗台
  band(A, 3.0, -0.3, 3.0, 0.1, H('#a39c90', 1.15)); { const p = oct(3.0, 0.1), q = oct(RC, 0.1); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; fan(A, [p[i], p[j], q[j], q[i]], H('#a39c90', 1.15)); } }
  const RL = RC + 0.09, gL = Array.from({ length: 8 }, (_, k) => at(k, RL * Math.cos(Q8 / 2))), hl = RL * Math.sin(Q8 / 2);
  band(A, RL, 0.1, RL, LG - 0.06, green); { const p0 = oct(RL + 0.07, LG - 0.06), p1 = oct(RL + 0.07, LG), q = oct(RC - 0.12, LG); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; fan(A, [p0[i], p0[j], p1[j], p1[i]], greenD); fan(A, [p1[i], p1[j], q[j], q[i]], shut, 1.05); } }
  for (let k = 0; k < 8; k++) if (k !== 4) { gL[k].box(a, -hl, hl, 0.1, 0.28, 0, 0.02, greenD, 'ft', 0); for (const [x0, x1] of [[-0.94, -0.34], [-0.28, 0.28], [0.34, 0.94]]) gL[k].box(a, x0, x1, 0.38, 0.88, 0, 0.018, shut, 'flrtd', 0); }
  // ---------------------------------------------------------------- 上半截：黃柱子、綠鐵捲窗、上面黃綠橫帶
  for (let k = 0; k < 8; k++) {
    const g = G[k], open = OPEN.includes(k);
    const c = at(k + 0.5, RC); c.box(A, -0.1, 0.1, LG, HT, -0.09, 0.02, yellow, 'flr', 0); // 轉角的黃柱
    g.box(A, -hw, hw, WT, HT, -0.02, 0, green, 'fd', 0); for (let i = 0; i < 5; i++) g.box(a, -hw + 0.13 + i * 0.37, -hw + 0.44 + i * 0.37, WT + 0.1, HT - 0.08, 0, 0.014, yellow, 'f', 0);
    for (const x of [-W0 - 0.06, W0 - 0.02]) g.box(A, x, x + 0.08, LG, WT, -0.06, 0.02, yellow, 'flr', 0);
    if (k === 4) continue;
    if (open) { g.box(A, -W0, W0, WT - 0.2, WT, -0.16, 0.0, shut, 'fd', 0); for (let i = 0; i < 3; i++) g.box(a, -W0, W0, WT - 0.17 + i * 0.06, WT - 0.155 + i * 0.06, 0, 0.012, greenD, 'fd', 0); g.box(a, -W0, W0, WT - 0.235, WT - 0.2, -0.1, 0.02, steel, 'fdt', 0); } // 捲上去的鐵捲窗
    else { for (let i = 0; i < 11; i++) { const y0 = LG + i * 0.14, y1 = y0 + 0.14; fan(A, [g.p(-W0, y0, -0.015), g.p(W0, y0, -0.015), g.p(W0, y1, -0.045), g.p(-W0, y1, -0.045)], shut, i % 2 ? 0.94 : 1.04); } }
  }
  [[2, art.cup, art.cone], [6, art.bowl, art.cup], [3, art.poster, null], [5, art.poster, null]].forEach(([k, u, v]) => { const g = G[k]; if (v) { card(s, g, -0.72, -0.08, 1.5, 2.2, 0.03, u, 1.2, false); card(s, g, 0.08, 0.72, 1.5, 2.2, 0.03, v, 1.2, false); } else { card(s, g, -0.72, 0.72, 1.62, 2.34, 0.03, u, 1.2, false); [art.cup, art.bowl, art.cone].forEach((w, i) => card(s, g, -0.66 + i * 0.46, -0.26 + i * 0.46, 1.14, 1.54, 0.03, w, 1.2, false)); } });
  { const g = G[4], h = gL[4]; g.box(A, -0.46, 0.46, 0.1, 2.24, 0, 0.13, greenD, 'flrt', 0); g.box(A, -0.4, 0.4, 0.12, 2.18, 0.13, 0.15, door, 'flrt', 0); for (let i = 0; i < 6; i++) g.box(a, -0.37 + i * 0.125, -0.355 + i * 0.125, 0.16, 2.14, 0.15, 0.156, shade(door, 0.7), 'f', 0); g.box(a, 0.27, 0.32, 1.0, 1.14, 0.15, 0.21, steel, 'flrtd', 0); // 黃門
    for (const q of [-1, 1]) { card(s, g, q * 0.68 - 0.17, q * 0.68 + 0.17, 1.55, 1.95, 0.03, q < 0 ? art.cup : art.bowl, 1.2, false); } g.box(A, -W0, W0, LG, WT, -0.03, -0.01, shut, 'f', 0); h.box(a, -0.6, 0.6, 0, 0.09, 0.1, 0.55, H('#a39c90', 1.15), 'flrt', 0); }
  // ---------------------------------------------------------------- 三個窗口裡面：後牆、架子、天花板、櫃檯內側的東西
  const RI = 1.5, ap = RI * Math.cos(Q8 / 2), hi = RI * Math.sin(Q8 / 2), I0 = oct(RI, 0.9), I1 = oct(RI, WT), O0 = oct(RC - 0.1, 0.9), O1 = oct(RC - 0.1, WT);
  for (const k of OPEN) { const j = (k + 1) % 8; fan(A, [I0[k], I0[j], I1[j], I1[k]], mint, 0.95); fan(A, [O0[k], O0[j], I0[j], I0[k]], greenD, 0.8); fan(A, [I1[k], I1[j], O1[j], O1[k]], white, 0.8);
    const g = at(k, ap); g.box(a, -0.3, 0.3, WT - 0.05, WT - 0.02, 0.45, 0.52, LAMP, 'fdlr', 0); for (const y of [1.42, 1.78, 2.12]) g.box(a, -hi + 0.03, hi - 0.03, y, y + 0.025, 0, 0.2, wood, 'ftd', 0);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++) { const x = -0.45 + i * 0.18, y = [1.445, 1.805, 2.145][r], m = (i + r * 2 + k) % 4; if (m === 0) tub(a, g, x, y, 0.1, 0.065, 0.17, H(['#e2487f', '#8a4a22', '#f2b81d', '#7cb342', '#2f74c8'][(i + r + k) % 5]), white); else if (m === 1) packet(s, g, x, y, 0.12, 0.16, 0.24, art.pk[(i * 3 + r + k) % 8], { back: false }); else if (m === 2) jar(a, g, x, y, 0.1, 0.058, 0.2, H(['#c98a3c', '#e2487f', '#7cb342'][(i + r) % 3]), H('#d8362a')); else stack(a, g, x, y, 0.1, 0.05, 0.22, i % 2 ? white : H('#e2487f')); } }
  fan(A, [I0[2], O0[2], O1[2], I1[2]], mint, 0.8); fan(A, [I0[7], O0[7], O1[7], I1[7]].reverse(), mint, 0.8); // 兩頭的隔牆
  { const g = G[0]; // 正面：果汁機、一桶桶冰淇淋、霜淇淋機；窗台上擺飲料
    [['#f29a1f', -0.62], ['#e2487f', -0.4], ['#7cb342', -0.18]].forEach(([c, x]) => { g.box(a, x - 0.08, x + 0.08, LG, LG + 0.13, -0.42, -0.26, INK, 'flrt', 0); cyl(a, g, x, -0.34, 0.055, 0.075, LG + 0.13, LG + 0.4, H(c), { seg: 6, m: 0 }); can(a, g, x, LG + 0.4, -0.34, 0.078, 0.03, INK, INK); });
    g.box(a, 0.22, 0.68, LG, LG + 0.62, -0.55, -0.25, steel, 'flrt', 0); g.box(a, 0.26, 0.64, LG + 0.42, LG + 0.58, -0.25, -0.24, H('#e2487f', 1.6), 'f', 0); g.box(a, 0.34, 0.56, LG + 0.24, LG + 0.33, -0.25, -0.17, INK, 'flrtd', 0);
    for (let i = 0; i < 5; i++) { const x = -0.74 + i * 0.15; cyl(a, g, x, 0.02, 0.036, 0.052, LG, LG + 0.17, H(['#f29a1f', '#a86a35', '#e2487f', '#f2d03a', '#7cb342'][i], 1.6), { seg: 6, m: 0 }); can(a, g, x, LG + 0.17, 0.02, 0.055, 0.018, white, white, 6); rod(a, g.p(x + 0.01, LG + 0.18, 0.02), g.p(x + 0.03, LG + 0.28, 0.02), 0.007, 0.007, H('#d8362a'), { seg: 3 }); }
    for (let i = 0; i < 4; i++) jar(a, g, 0.16 + i * 0.14, LG, 0.02, 0.05, 0.18, H(['#e2487f', '#f2b81d', '#7cb342', '#8a4a22'][i]), white); bottle(a, g, 0.76, LG, 0.0, 0.035, 0.22, H('#d8362a'), white);
    [art.menu, art.cone, art.cup, art.bowl].forEach((u, i) => card(s, g, -0.8 + i * 0.41, -0.43 + i * 0.41, WT + 0.02, HT - 0.02, 0.03, u, 1.25, false)); }
  for (const k of [1, 7]) { const g = G[k]; for (let i = 0; i < 9; i++) packet(s, g, -0.7 + (i % 5) * 0.17 + (i > 4 ? 0.08 : 0), LG + (i > 4 ? 0.13 : 0), -0.02 - (i > 4 ? 0.09 : 0), 0.155, 0.2, art.pk[(i * 3 + k) % 8], { lean: 0.05 }); for (let i = 0; i < 4; i++) tub(a, g, 0.26 + (i % 2) * 0.2 + 0.05, LG, i < 2 ? 0.0 : -0.2, 0.08, 0.17, H(['#2f74c8', '#f2b81d', '#e2487f', '#2e9b48'][(i + k) % 4]), white); stack(a, g, 0.74, LG, -0.12, 0.055, 0.28, white); }

  // ---------------------------------------------------------------- 尖錐頂：白簷板、十六條接縫、頂上小圓帽和球
  const RE = 3.75, EY = 3.1, RT = 0.42, TY = 5.38, pt = (i, r, y) => { const h = Math.floor(i), f = i - h, p = (m) => [Math.sin((m - 0.5) * Q8), Math.cos((m - 0.5) * Q8)], u = p(h), v = p(h + 1); return F.p((u[0] + (v[0] - u[0]) * f) * r, y, (u[1] + (v[1] - u[1]) * f) * r); };
  { const mr = (RE + RT) / 2 - 0.05, my = (EY + TY) / 2 - 0.07; for (const [r0, y0, r1, y1] of [[RE, EY, mr, my], [mr, my, RT, TY]]) band(A, r0, y0, r1, y1, roofC); for (let i = 0; i < 24; i++) { const u = i / 3, z = i % 3 ? 0.018 : 0.035; rod(i % 3 ? a : A, pt(u, RE, EY + 0.01), pt(u, mr, my + 0.01), z, z, seam, { seg: 3 }); rod(i % 3 ? a : A, pt(u, mr, my + 0.01), pt(u, RT, TY), z, z * 0.8, seam, { seg: 3 }); } }
  { const e = oct(RE, EY), w = oct(RC - 0.05, HT + 0.02); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; fan(A, [e[j], e[i], w[i], w[j]], H('#8f8570'), 0.8); } } // 簷下板
  band(A, RE + 0.02, EY - 0.13, RE + 0.02, EY + 0.03, white); { const p = oct(RE + 0.02, EY - 0.13), q = oct(RE + 0.02, EY + 0.03); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; fan(A, [p[j], p[i], q[i], q[j]], white, 0.6); } }
  band(A, RT + 0.12, TY - 0.06, RT + 0.12, TY + 0.1, seam); band(A, RT + 0.12, TY + 0.1, 0.02, 5.74, roofC); cyl(A, F, 0, 0, 0.05, 0.04, 5.68, 5.8, blk, { seg: 6, m: 0 }); lathe(A, F, 0, 0, [[0.03, 5.76], [0.12, 5.83], [0.12, 5.93], [0.001, 6.01]], blk, { seg: 8 });
  for (let i = 0; i < 24; i++) { const q = pt(i / 3 + 0.16, RE - 0.12, 0); const X = q[0], Z = q[2], dx = X - F.ax, dz = Z - F.az; bulb(a, F, dx * F.tx + dz * F.tz, EY - 0.16, dx * F.nx + dz * F.nz, 0.05, i % 2 ? LAMP : { r: 4.2, g: 3.1, b: 1.2 }); } // 簷下一圈燈泡

  // ---------------------------------------------------------------- 外圍一圈紅褐木條棚架：黑柱子、一圈橫樑、一條一條往外的木條
  if (o.ring !== false) {
    const RP = 4.95, Y = 2.86; for (let k = 0; k < 8; k++) { const g0 = (k - 0.5) * Q8, x = Math.sin(g0) * RP, z = Math.cos(g0) * RP; cyl(A, F, x, z, 0.075, 0.075, 0.2, Y - 0.1, blk, { seg: 7, m: 0 }); cyl(A, F, x, z, 0.16, 0.08, 0, 0.26, blk, { seg: 7, m: 0 }); can(a, F, x, Y - 0.2, z, 0.12, 0.06, blk, blk, 7); site.post(x, z, 0.16); }
    for (let k = 0; k < 8; k++) { const g = at(k, RP * Math.cos(Q8 / 2)), w = RP * Math.sin(Q8 / 2), n = 8; g.box(A, -w, w, Y - 0.12, Y, -0.05, 0.05, red, 'fbdt', 0); for (let i = 0; i < n; i++) { const x = -w + 0.22 + (2 * w - 0.44) * i / (n - 1), x1 = x * (RE - 0.05) / RP; const P = (u, y, r) => g.p(u, y, r), q = [P(x1 - 0.03, Y + 0.09, -1.15), P(x1 + 0.03, Y + 0.09, -1.15), P(x + 0.03, Y + 0.09, 0.32), P(x - 0.03, Y + 0.09, 0.32)], d = q.map((v) => [v[0], v[1] - 0.09, v[2]]); fan(a, q.slice().reverse(), red, 1.1); fan(a, d, red, 0.55); fan(a, [d[1], d[2], q[2], q[1]].reverse(), red, 0.85); fan(a, [d[3], d[0], q[0], q[3]].reverse(), red, 0.85); fan(a, [d[3], d[2], q[2], q[3]], red); } }
  }
  // ---------------------------------------------------------------- 旁邊：冰櫃、立牌、凳子
  { const g = at(1.05, 3.55), w = 0.5; g.box(A, -w, w, 0.08, 0.8, -0.27, 0.27, white, 'fblr', 0); g.box(A, -w - 0.02, w + 0.02, 0.8, 0.86, -0.29, 0.29, H('#2f8fc8'), 'fblr', 0); g.box(a, -w + 0.04, w - 0.04, 0.8, 0.83, -0.24, 0.24, H('#e6f5fa'), 't', 0); g.box(a, -w + 0.05, w - 0.05, 0.02, 0.08, -0.22, 0.22, INK, 'fblr', 0); card(s, g, -0.4, -0.02, 0.24, 0.66, 0.285, art.cone, 1.15, false); card(s, g, 0.04, 0.42, 0.24, 0.66, 0.285, art.bowl, 1.15, false); site.solid(-0.52, 0.52, -0.29, 0.29, undefined, undefined, g);
    for (let i = 0; i < 10; i++) { const x = -0.36 + (i % 5) * 0.18, z = i < 5 ? 0.11 : -0.11; g.box(a, x - 0.075, x + 0.075, 0.83, 0.875 + 0.02 * rnd(i), z - 0.09, z + 0.09, H(['#f2b81d', '#e2487f', '#7cb342', '#2f74c8', '#ef7a1a', '#f7c7dc', '#8a4a22'][(i * 3) % 7], 1.6), 'fblrt', 0); } }
  aboard(A, s, F, -1.75, 3.5, -0.3, 0.5, 1.0, art.cup, H('#6b4a2c'), art.menu); site.post(-1.75, 3.5, 0.28); for (const [k, r] of [[6.6, 3.35], [6.25, 3.35], [5.9, 3.35]]) { const x = Math.sin(k * Q8) * r, z = Math.cos(k * Q8) * r; stool(a, F, x, z, 0.17, 0.72, H('#8e3b2c', 1.4), blk); site.post(x, z, 0.19); }
  { const g = at(3.1, 3.2); crate(a, g, -0.55, -0.02, 0, 0.32, -0.2, 0.2, H('#2f6fb0')); crate(a, g, -0.52, -0.05, 0.32, 0.62, -0.18, 0.18, H('#d23a2c')); crate(a, g, 0.06, 0.58, 0, 0.32, -0.2, 0.2, H('#2f9b57')); site.solid(-0.57, 0.6, -0.22, 0.22, undefined, undefined, g); }

  for (let i = 0; i < 8; i++) { const c = (k) => { const g = (k - 0.5) * Q8; return [Math.sin(g) * 2.9, Math.cos(g) * 2.9]; }, p = c(i), q = c(i + 1); site.seg(p[0], p[1], q[0], q[1]); }
  T.end();
}
export default (site, kit) => kiosk(site, kit);
