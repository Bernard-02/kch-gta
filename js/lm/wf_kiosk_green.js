// 河濱檔口 G1：綠牆、深色八角屋頂的小亭子（約 4 × 4 公尺；屋頂上還有一圈小氣窗和一個小尖頂），正面開一個窗口賣冰淇淋和飲料，旁邊一塊粉紅圓招牌
// （圖案自己設計：一杯冰淇淋，沒有字）。參考：2024 年 9 月從馬路上看到的綠亭子（wf_road_2024_pergola）。
// 場地是一個點：原點在亭子正中間的地面，+z 朝河（窗口那一面）。
import { shade, fan, cyl, rod, lathe, box, wall, disc, WHITE } from '../lmkit.js';
import { begin, H, rnd, LAMP, INK, skin, slab, card, packet, bottle, can, jar, stack, basket, tub, stool, bulb, aboard, turn } from './wf_parts.js';
const TAU = Math.PI * 2, Q8 = TAU / 8;

export default function build(site, kit) {
  const T = begin(site, kit), { F, A, a, s, art } = T, AP = 1.62, W = 2 * AP * Math.tan(Math.PI / 8), hw = W / 2, HT = 2.52; // AP：中心到每一面牆的距離；W：一面牆寬
  const green = H('#1f7a45'), greenD = H('#14532f'), greenL = H('#3f9a5e'), cream = H('#efe4b8'), white = H('#f4f2ea'), pink = H('#d9468c', 1.55), roofC = H('#3a3f40', 1.25), mint = H('#cfe9d6'), steel = H('#b4babd');
  const G = Array.from({ length: 8 }, (_, k) => turn(F, Math.sin(k * Q8) * AP, Math.cos(k * Q8) * AP, k * Q8)); // 八面牆的牆面座標：0 正面，順時針（1 右前、2 右…4 後、7 左前）
  const oct = (r, y) => Array.from({ length: 8 }, (_, i) => { const g = (i - 0.5) * Q8; return F.p(Math.sin(g) * r, y, Math.cos(g) * r); }); // 頂點 i、i+1 之間是第 i 面

  // ---------------------------------------------------------------- 台基、牆
  { const b0 = oct(1.95, -0.3), b1 = oct(1.95, 0.12); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; fan(A, [b0[i], b0[j], b1[j], b1[i]], H('#a39c90', 1.2), 0.9); } fan(A, b1, H('#a39c90', 1.2)); }
  const hole = { x0: -0.56, x1: 0.56, y0: 1.02, y1: 2.12 };
  for (let k = 0; k < 8; k++) {
    const g = G[k], open = k === 0, show = k === 1 || k === 7;
    wall(A, g, -hw, hw, 0.12, HT, open ? [hole] : show ? [{ x0: -0.5, x1: 0.5, y0: 1.1, y1: 2.0 }] : [], green, { m: 0, depth: open ? 0.12 : 0.2, kr: 0.8, k: [1, 0.97, 0.93, 0.9, 0.88, 0.9, 0.93, 0.97][k] });
    // 牆腳深綠、腰線、上面的米黃橫帶
    g.box(A, -hw, hw, 0.12, 0.3, 0, 0.03, greenD, 'ft', 0); g.box(a, -hw, hw, 0.92, 0.98, 0, 0.035, cream, 'ftd', 0); g.box(a, -hw, hw, 2.2, 2.26, 0, 0.03, cream, 'ftd', 0);
    if (k !== 4) for (const [x0, x1] of [[-0.55, -0.04], [0.04, 0.55]]) g.box(a, x0, x1, 0.38, 0.84, 0, 0.018, greenL, 'flrtd', 0); // 下半截的門板線條
    // 轉角的柱子
    const c = turn(F, Math.sin((k + 0.5) * Q8) * AP / Math.cos(Q8 / 2), Math.cos((k + 0.5) * Q8) * AP / Math.cos(Q8 / 2), (k + 0.5) * Q8); c.box(A, -0.055, 0.055, 0.12, HT, -0.05, 0.035, greenD, 'flr', 0); c.box(a, -0.075, 0.075, 0.12, 0.36, -0.05, 0.05, cream, 'flrt', 0);
  }
  // 窗口裡面：淺綠的內牆、天花板、架子、果汁機、冰淇淋櫃
  { const z0 = 0.35, z1 = AP - 0.12, y0 = 0.8, y1 = 2.4, q = [[-0.6, z1], [-0.6, 1.36], [-1, 0.96], [-1, z0], [1, z0], [1, 0.96], [0.6, 1.36], [0.6, z1]]; // 內牆的平面（閃開左前、右前的展示窗）
    for (let i = 0; i < 7; i++) fan(A, [F.p(q[i][0], y0, q[i][1]), F.p(q[i + 1][0], y0, q[i + 1][1]), F.p(q[i + 1][0], y1, q[i + 1][1]), F.p(q[i][0], y1, q[i][1])], mint, i === 3 ? 1 : 0.82); fan(A, q.map(([x, z]) => F.p(x, y1, z)), white, 0.8); fan(A, q.map(([x, z]) => F.p(x, y0, z)).reverse(), greenD, 0.7);
    box(a, F, -0.5, 0.5, 2.36, 2.39, 0.9, 0.98, LAMP, 'fbdlr', 0);
    for (const y of [1.42, 1.78]) box(a, F, -0.92, 0.92, y, y + 0.025, z0, z0 + 0.2, cream, 'ftd', 0);
    for (let i = 0; i < 12; i++) { const xx = -0.82 + (i % 6) * 0.32, y = i < 6 ? 1.445 : 1.805; if (i % 3 === 0) tub(a, F, xx, y, z0 + 0.1, 0.07, 0.15, H(['#e2487f', '#8a4a22', '#f2b81d', '#7cb342'][(i / 3) | 0]), white); else if (i % 3 === 1) stack(a, F, xx, y, z0 + 0.1, 0.05, 0.22, i % 2 ? white : pink); else jar(a, F, xx, y, z0 + 0.1, 0.055, 0.2, H(['#c98a3c', '#e2487f', '#7cb342', '#8a4a22'][(i / 3) | 0]), H('#d8362a')); }
    card(s, F, -0.8, -0.35, 1.98, 2.33, z0 + 0.02, art.menu, 1.4, false); card(s, F, -0.18, 0.17, 1.98, 2.33, z0 + 0.02, art.cone, 1.4, false); card(s, F, 0.35, 0.7, 1.98, 2.33, z0 + 0.02, art.cup, 1.4, false);
    // 裡面靠窗口的工作台：霜淇淋機、果汁機、一桶桶冰淇淋
    box(A, F, -0.59, 0.59, 0.8, 1.0, 0.98, z1, steel, 'bt', 0); box(a, F, 0.2, 0.56, 1.0, 1.52, 0.98, 1.22, steel, 'flrt', 0); box(a, F, 0.23, 0.53, 1.32, 1.48, 1.22, 1.23, pink, 'f', 0); box(a, F, 0.29, 0.47, 1.17, 1.25, 1.22, 1.3, INK, 'flrtd', 0);
    for (const [xx, c] of [[-0.47, '#f29a1f'], [-0.27, '#e2487f']]) { box(a, F, xx - 0.07, xx + 0.07, 1.0, 1.12, 1.05, 1.2, INK, 'flrt', 0); cyl(a, F, xx, 1.125, 0.05, 0.07, 1.12, 1.36, H(c), { seg: 6, m: 0 }); can(a, F, xx, 1.36, 1.125, 0.072, 0.03, INK, INK); }
    for (let i = 0; i < 5; i++) can(a, F, -0.28 + i * 0.14, 1.0, 1.4, 0.062, 0.1, white, H(['#f7c7dc', '#8a4a22', '#f6e9c0', '#a9d977', '#f2a33a'][i], 1.6)); }
  // 窗台、上面的東西、往上掀的窗板＋粉紅條紋小遮棚
  { const g = G[0]; g.box(A, -0.68, 0.68, 0.98, 1.03, -0.1, 0.36, white, 'flrtd', 0); for (const x of [-0.5, 0.5]) rod(a, g.p(x, 0.72, 0.01), g.p(x, 0.98, 0.3), 0.015, 0.015, steel, { seg: 4 });
    for (const [x0, x1, y0, y1] of [[-0.62, -0.56, 1.02, 2.18], [0.56, 0.62, 1.02, 2.18], [-0.62, 0.62, 2.12, 2.18]]) g.box(a, x0, x1, y0, y1, 0, 0.03, white, 'flrtd', 0);
    for (let i = 0; i < 3; i++) { cyl(a, g, -0.5 + i * 0.13, 0.2, 0.03, 0.045, 1.03, 1.13, white, { seg: 6, m: 0 }); lathe(a, g, -0.5 + i * 0.13, 0.2, [[0.05, 1.13], [0.055, 1.16], [0.03, 1.2], [0.001, 1.25]], H(['#fff4dc', '#f7b3d0', '#a86a35'][i], 1.6), { seg: 6 }); }
    for (let i = 0; i < 4; i++) jar(a, g, 0.12 + i * 0.12, 1.03, 0.22, 0.045, 0.16, H(['#e2487f', '#f2b81d', '#7cb342', '#8a4a22'][i]), H('#f4f2ea')); bottle(a, g, -0.08, 1.03, 0.24, 0.035, 0.2, H('#d8362a'), white);
  }
  const awn = (g, w, y, out, drop, n) => { for (let i = 0; i < n; i++) { const xa = -w + 2 * w * i / n, xb = -w + 2 * w * (i + 1) / n, c = i % 2 ? white : pink, q = [g.p(xa, y - drop, out), g.p(xb, y - drop, out), g.p(xb, y, 0.02), g.p(xa, y, 0.02)]; fan(A, q, c); fan(A, q.slice().reverse(), c, 0.72); const h = [g.p(xa, y - drop - 0.11, out), g.p((xa + xb) / 2, y - drop - 0.15, out), g.p(xb, y - drop - 0.11, out), q[1], q[0]]; fan(a, h, c, 0.95); fan(a, h.slice().reverse(), c, 0.65); } for (const x of [-w, w]) rod(a, g.p(x, y - 0.25 - drop, 0.02), g.p(x, y - drop, out - 0.02), 0.012, 0.012, steel, { seg: 3 }); };
  awn(G[0], 0.72, 2.36, 0.72, 0.2, 8);
  // 左前、右前：展示窗（零食、玩偶般的甜筒）＋小遮棚
  for (const k of [1, 7]) { const g = G[k]; g.box(A, -0.5, 0.5, 1.1, 2.0, -0.22, -0.2, mint, 'f', 0); for (const [x0, x1, y0, y1] of [[-0.56, -0.5, 1.04, 2.06], [0.5, 0.56, 1.04, 2.06], [-0.56, 0.56, 2.0, 2.06], [-0.56, 0.56, 1.04, 1.1]]) g.box(a, x0, x1, y0, y1, 0, 0.03, white, 'flrtd', 0); g.box(a, -0.5, 0.5, 1.53, 1.55, -0.2, -0.03, white, 'ftd', 0);
    for (let i = 0; i < 6; i++) packet(s, g, -0.4 + i * 0.16, 1.55, -0.09, 0.15, 0.22, art.pk[(i * 3 + k) % 8], { back: false }); for (let i = 0; i < 6; i++) packet(s, g, -0.4 + i * 0.16, 1.78, -0.15, 0.15, 0.2, art.pk[(i * 5 + k + 2) % 8], { back: false }); for (let i = 0; i < 6; i++) { if (i % 2) jar(a, g, -0.4 + i * 0.16, 1.1, -0.1, 0.062, 0.24, H(['#e2487f', '#c98a3c', '#7cb342'][(i / 2) | 0]), H(['#f2b81d', '#d8362a', '#2f74c8'][(i / 2) | 0])); else tub(a, g, -0.4 + i * 0.16, 1.1, -0.1, 0.068, 0.2, H(['#2f74c8', '#f2b81d', '#d8362a'][i / 2]), white); }
    awn(g, 0.62, 2.34, 0.42, 0.14, 6); }
  // 左、右：海報；左後、右後：百葉窗＋花箱；背面：門
  for (const k of [2, 6]) { const g = G[k]; g.box(a, -0.58, 0.58, 1.12, 2.08, 0, 0.03, cream, 'flrtd', 0); card(s, g, -0.52, 0.52, 1.5, 2.02, 0.042, art.poster, 1.25, false); [art.cone, art.bowl, art.cup].forEach((u, i) => card(s, g, -0.52 + i * 0.36, -0.2 + i * 0.36, 1.16, 1.46, 0.042, u, 1.25, false)); }
  for (const k of [3, 5]) { const g = G[k]; g.box(a, -0.5, 0.5, 1.1, 2.05, 0, 0.025, cream, 'flrtd', 0); for (let i = 0; i < 9; i++) { const y = 1.16 + i * 0.094; fan(a, [g.p(-0.44, y, 0.07), g.p(0.44, y, 0.07), g.p(0.44, y + 0.085, 0.03), g.p(-0.44, y + 0.085, 0.03)], greenL, i % 2 ? 1 : 0.9); }
    g.box(A, -0.6, 0.6, 0.12, 0.45, 0.06, 0.36, H('#8a5a34'), 'flrt', 0); for (let i = 0; i < 9; i++) { const x = -0.5 + i * 0.125, z = 0.21 + 0.06 * (i % 2 ? 1 : -1), c = [H('#4f8a3a'), H('#6ba544'), H('#3f7a34')][i % 3], h = 0.56 + 0.12 * rnd(i, k); bulb(a, turn(g, x, z, i), 0, h - 0.06, 0, 0.12 + 0.03 * rnd(i, 2), c); if (i % 2) bulb(a, g, x, h + 0.08, z + 0.05, 0.045, [pink, H('#f2b81d'), white][(i >> 1) % 3]); } }
  { const g = G[4]; g.box(A, -0.42, 0.42, 0.12, 2.12, 0, 0.03, cream, 'flrt', 0); g.box(A, -0.36, 0.36, 0.14, 2.06, 0.03, 0.045, greenL, 'flrt', 0); for (const [y0, y1] of [[0.3, 0.95], [1.1, 1.9]]) g.box(a, -0.26, 0.26, y0, y1, 0.045, 0.06, green, 'flrtd', 0); g.box(a, 0.26, 0.3, 1.0, 1.1, 0.045, 0.1, steel, 'flrtd', 0); g.box(a, -0.5, 0.5, 0.0, 0.1, 0.02, 0.4, H('#a39c90', 1.2), 'flrt', 0); }

  // ---------------------------------------------------------------- 八角屋頂：下層大裙、中間一圈氣窗、上面小尖頂
  const cone = (B, rows, col, cin) => { for (let j = 0; j < rows.length - 1; j++) { const [r0, y0] = rows[j], [r1, y1] = rows[j + 1], p = oct(r0, y0), q = r1 > 0.01 ? oct(r1, y1) : null, tip = F.p(0, y1, 0); for (let i = 0; i < 8; i++) { const n = (i + 1) % 8, k = [1, 0.96, 0.9, 0.86, 0.84, 0.86, 0.9, 0.96][i]; const f = q ? [p[i], p[n], q[n], q[i]] : [p[i], p[n], tip]; fan(B, f, col, k); if (cin) fan(B, f.slice().reverse(), cin, 0.75); } } };
  cone(A, [[2.38, 2.5], [1.55, 2.95], [0.78, 3.45]], roofC, H('#8a7a62')); cone(A, [[1.05, 3.68], [0.5, 4.02], [0, 4.45]], roofC, H('#3a3f40'));
  { const p0 = oct(0.72, 3.4), p1 = oct(0.72, 3.74); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; fan(A, [p0[i], p0[j], p1[j], p1[i]], cream, 0.95); const g = turn(F, Math.sin(i * Q8) * 0.67, Math.cos(i * Q8) * 0.67, i * Q8); for (let r = 0; r < 3; r++) g.box(a, -0.2, 0.2, 3.49 + r * 0.075, 3.52 + r * 0.075, 0, 0.012, greenD, 'f', 0); } }
  const e0 = oct(2.38, 2.5), e1 = oct(2.38, 2.4), t0 = oct(0.8, 3.46), u0 = oct(1.05, 3.68), ud = oct(1.05, 3.62), m0 = oct(1.55, 2.95); // 簷口立板、稜線、簷下燈泡
  for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; fan(A, [e1[i], e1[j], e0[j], e0[i]], greenD); fan(A, [e1[j], e1[i], e0[i], e0[j]], greenD, 0.6); fan(a, [ud[i], ud[j], u0[j], u0[i]], greenD); rod(a, e0[i], m0[i], 0.035, 0.035, shade(roofC, 1.25), { seg: 4 }); rod(a, m0[i], t0[i], 0.035, 0.03, shade(roofC, 1.25), { seg: 4 }); rod(a, u0[i], F.p(0, 4.45, 0), 0.025, 0.02, shade(roofC, 1.25), { seg: 3 });
    for (const t of [0.2, 0.5, 0.8]) { const g = G[i]; bulb(a, g, (t - 0.5) * 1.9, 2.35, 0.58, 0.042, i % 2 ? LAMP : { r: 4.2, g: 3.1, b: 1.2 }); } }
  cyl(A, F, 0, 0, 0.05, 0.02, 4.4, 4.72, H('#d9b36a'), { seg: 6, m: 0 }); bulb(A, F, 0, 4.56, 0, 0.08, H('#d9b36a'));

  // ---------------------------------------------------------------- 粉紅圓招牌：左前方一根桿子上的圓燈箱（兩面）
  { const uv = kit.art(176, 176, (g) => { const O = (c, x, y, r, r2 = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, r2, 0, 0, 7); g.fill(); }, Y = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
      g.fillStyle = '#d9468c'; g.fillRect(0, 0, 176, 176); O('#ffffff', 88, 88, 82); O('#e0559a', 88, 88, 74); O('#f7a8cc', 88, 88, 60); Y('#ffffff', [54, 92], [122, 92], [110, 142], [66, 142]); Y('#7fd0c0', [57, 104], [119, 104], [116, 118], [60, 118]); O('#fff3d6', 70, 82, 19); O('#8a4a22', 104, 82, 19); O('#ffd9e8', 88, 62, 20); O('#d8262f', 88, 40, 8); g.strokeStyle = '#2f8f5b'; g.lineWidth = 3; g.beginPath(); g.moveTo(88, 34); g.quadraticCurveTo(92, 24, 102, 22); g.stroke(); g.strokeStyle = '#f2b81d'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(118, 70); g.lineTo(132, 36); g.stroke(); O('#ffffff', 62, 74, 4); O('#c98a5a', 97, 75, 4); });
    const x = -2.02, z = 1.72, cy = 2.75, r = 0.5, g0 = turn(F, x, z, -0.12), g1 = turn(F, x, z, Math.PI - 0.12); cyl(A, F, x, z, 0.04, 0.04, 0, 2.3, greenD, { seg: 6, m: 0 }); can(a, F, x, 0, z, 0.2, 0.05, greenD, greenD, 8);
    rod(A, g0.p(0, cy, -0.07), g0.p(0, cy, 0.07), r + 0.03, r + 0.03, white, { seg: 20 }); for (const g of [g0, g1]) disc(T.S, g, 0, cy, r + 0.03, 0.071, WHITE, { seg: 20, uv, k: 1.35 }); }

  // ---------------------------------------------------------------- 旁邊：冰櫃（一格一格的冰）、立牌、粉紅圓凳
  { const g = turn(F, 1.62, 1.62, Q8), w = 0.5; g.box(A, -w, w, 0.08, 0.8, -0.27, 0.27, white, 'fblr', 0); g.box(A, -w - 0.02, w + 0.02, 0.8, 0.86, -0.29, 0.29, pink, 'fblr', 0); g.box(a, -w + 0.04, w - 0.04, 0.8, 0.83, -0.24, 0.24, H('#e6f5fa'), 't', 0); g.box(a, -w + 0.05, w - 0.05, 0.02, 0.08, -0.22, 0.22, INK, 'fblr', 0); card(s, g, -0.4, -0.02, 0.24, 0.66, 0.285, art.cone, 1.25, false); card(s, g, 0.04, 0.42, 0.24, 0.66, 0.285, art.bowl, 1.25, false);
    for (let i = 0; i < 10; i++) { const x = -0.36 + (i % 5) * 0.18, z = i < 5 ? 0.11 : -0.11; g.box(a, x - 0.075, x + 0.075, 0.83, 0.875 + 0.02 * rnd(i), z - 0.09, z + 0.09, H(['#f2b81d', '#e2487f', '#7cb342', '#2f74c8', '#ef7a1a', '#f7c7dc', '#8a4a22'][(i * 3) % 7], 1.6), 'fblrt', 0); } }
  aboard(A, s, F, -1.25, 2.1, -0.35, 0.46, 0.95, art.cone, H('#6b4a2c'), art.menu); for (const [x, z] of [[-2.05, 0.55], [-2.1, -0.1]]) stool(a, F, x, z, 0.17, 0.48, pink, steel);

  // ---------------------------------------------------------------- 碰撞：八面牆、冰櫃、桿子、立牌、凳子、花箱
  { const p = Array.from({ length: 8 }, (_, i) => { const g = (i - 0.5) * Q8; return [Math.sin(g) * 1.8, Math.cos(g) * 1.8]; }); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; site.seg(p[i][0], p[i][1], p[j][0], p[j][1]); } }
  site.solid(-0.52, 0.52, -0.29, 0.29, undefined, undefined, turn(F, 1.62, 1.62, Q8)); for (const k of [3, 5]) site.solid(-0.6, 0.6, 0, 0.36, undefined, undefined, G[k]);
  site.post(-2.02, 1.72, 0.12); site.post(-1.25, 2.1, 0.26); site.post(-2.05, 0.55, 0.2); site.post(-2.1, -0.1, 0.2);
  T.end();
}
