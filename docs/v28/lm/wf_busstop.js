// Gambier 街口的公車亭，裡面有一間賣霜淇淋的小屋（灰白牆、粉紅鐵捲窗——營業中，捲上去了）。
// 公車亭：波浪形的深灰屋頂、灰藍圓柱、側面一排圓孔的鋼樑、紅磚地、黑色長椅、不鏽鋼欄杆。
// 參考：/home/claude/refs/waterfront/wf_igkiosk_close_2026.jpg（近看）、wf_busstop_igkiosk_2026.jpg、wf_road_2024_busstop.jpg。
// 尺寸是用街景相機反算的：柱子兩排各四根、間距 4.4、兩排相距 4.9；樑底 2.75、簷口 3.35、屋頂最高 3.9。
// 原點 = 小屋（4.8 × 2.4）的中心（資料座標 -493, 87）；+z = 朝馬路（217°）。公車亭的中心在小屋的左前方 (-1, +2.05)。
import { C, shade, fan, cyl, lathe, rod, wall, panel, PARTS, partUV, WHITE } from '../lmkit.js';
import { turn } from './cat_column.js';
import { plain } from './wf_jetty.js';

const TAU = Math.PI * 2;
// 黑色鐵條長椅（椅面和靠背連成一道彎、弧形的腳）：G 的原點在椅子正中間，坐的人面朝 +z。中國亭也用它
export function slatBench(B, G, len, y, col = C('#2a2623')) {
  const h = len / 2, seat = [[0.27, 0.4], [0.17, 0.43], [0.06, 0.43], [-0.05, 0.415], [-0.14, 0.44]], back = [[-0.2, 0.55], [-0.235, 0.66], [-0.27, 0.77], [-0.305, 0.88]];
  for (const [z, yy] of seat) G.box(B, -h, h, y + yy, y + yy + 0.03, z - 0.042, z + 0.042, col, 'ftb', 0, 1.1);
  for (const [z, yy] of back) G.box(B, -h, h, y + yy - 0.04, y + yy + 0.04, z - 0.014, z + 0.014, col, 'fbt', 0);
  for (const x of len > 2.1 ? [-h + 0.12, 0, h - 0.12] : [-h + 0.12, h - 0.12]) { const p = [[0.3, 0], [0.2, 0.22], [0.02, 0.38], [-0.12, 0.4], [-0.21, 0.55], [-0.31, 0.9]], q = [[-0.34, 0], [-0.2, 0.2], [0.02, 0.38]]; for (const l of [p, q]) for (let i = 0; i < l.length - 1; i++) rod(B, G.p(x, y + l[i][1], l[i][0]), G.p(x, y + l[i + 1][1], l[i + 1][0]), 0.024, 0.024, col, { seg: 3 }); }
}

export default function build(site, kit) {
  const F = site.F, H = site.sub(-1, 2.05, 0), P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop'), A = site.K('awn'), n = site.N('prop'), np = site.N('lwall'), PT = site.N('parts'), used = [P, np].map((B) => [B, B.u.length]);
  const blue = shade(C('#8398a2'), 1.22), blueD = shade(C('#71868f'), 1.05), roof = C('#4d4844'), under = C('#3a3836'), brick = shade(C('#8f5d4e'), 1.08), steel = shade(C('#c3c8cb'), 1.15), pink = shade(C('#e08a9c'), 1.15), pinkD = C('#c66f83');
  const grey = shade(C('#d3d2cb'), 1.32), greyD = shade(C('#8f928f'), 1.2), band = shade(C('#55585a'), 1.1), maroon = shade(C('#5e2a2c'), 1.2), concrete = shade(C('#bab8b0'), 1.25), dark = C('#1d1f21');
  const PX = [-6.6, -2.2, 2.2, 6.6], PZ = 2.45, FL = 0.1, X = 7.1;
  const flat = (B, G, x0, x1, z0, z1, y, c, k) => fan(B, [G.p(x0, y, z1), G.p(x1, y, z1), G.p(x1, y, z0), G.p(x0, y, z0)], c, k), down = (B, G, x0, x1, z0, z1, y, c, k) => fan(B, [G.p(x0, y, z0), G.p(x1, y, z0), G.p(x1, y, z1), G.p(x0, y, z1)], c, k);

  // ---- 紅磚地：一塊一塊，前緣一排立磚
  { const Z0 = -3.35, Z1 = 2.85, nx = 16, nz = 6, w = 2 * X / nx, d = (Z1 - 0.2 - Z0) / nz; H.box(P, -X, X, -0.6, FL, Z0, Z1, brick, 'fblr', 0, 0.8);
    for (let i = 0; i < nx; i++) { for (let j = 0; j < nz; j++) flat(P, H, -X + w * i, -X + w * (i + 1), Z0 + d * j, Z0 + d * (j + 1), FL, brick, 0.93 + 0.035 * ((i * 7 + j * 5) % 4)); flat(P, H, -X + w * i, -X + w * (i + 1), Z1 - 0.2, Z1, FL, brick, i % 2 ? 1.12 : 1.02); } }

  // ---- 柱子：八角柱腳、圓柱、方柱頭（右後那一根包在小屋裡）
  for (const x of PX) for (const s of [1, -1]) {
    if (x === 2.2 && s < 0) continue; const z = s * PZ;
    cyl(P, H, x, z, 0.17, 0.15, FL, FL + 0.4, blueD, { seg: 8, m: 0, k0: 0.8, k1: 1 }); cyl(np, H, x, z, 0.175, 0.125, FL + 0.4, FL + 0.47, blue, { seg: 8, m: 0 }); cyl(P, H, x, z, 0.1, 0.095, FL + 0.44, 2.62, blue, { seg: 10, m: 0, k0: 0.95, k1: 1 });
    cyl(np, H, x, z, 0.1, 0.16, 2.54, 2.64, blue, { seg: 8, m: 0, k0: 0.8, k1: 0.9 }); H.box(P, x - 0.17, x + 0.17, 2.64, 2.75, z - 0.12, z + 0.12, blue, 'fblrd', 0); site.post(x, z, 0.2, H);
  }
  // ---- 開了一排圓孔的鋼樑：腹板是真的挖洞（看得到後面的天空），上下兩片翼板
  const Y0 = 2.75, Y1 = 3.04;
  const holed = (G, a, b) => {
    const m = Math.round((b - a) / 0.36), w = (b - a) / m, yc = (Y0 + Y1) / 2, r = 0.083;
    for (let i = 0; i < m; i++) { const x0 = a + w * i, x1 = x0 + w, xc = x0 + w / 2, q = (k) => { const t = (22.5 + 45 * k) * Math.PI / 180; return G.p(xc + Math.cos(t) * r, yc + Math.sin(t) * r, 0); }, c = [G.p(x1, Y1, 0), G.p(x0, Y1, 0), G.p(x0, Y0, 0), G.p(x1, Y0, 0)];
      for (let e = 0; e < 4; e++) { const d = c[(e + 1) % 4], p = c[e]; fan(A, [p, d, q(e * 2 + 2), q(e * 2 + 1)], blue, 0.95); fan(A, [p, q(e * 2 + 1), q(e * 2)], blue, 0.95); } }
    for (const [y0, y1] of [[Y0 - 0.012, Y0 + 0.012], [Y1 - 0.012, Y1 + 0.012]]) G.box(P, a, b, y0, y1, -0.065, 0.065, blue, 'fblrtd', 0, y0 < 2.9 ? 0.9 : 1);
  };
  for (const s of [1, -1]) holed(turn(H, 0, s * PZ, 0), -X, X);
  for (const x of [-6.6, 6.6]) holed(turn(H, x, 0, Math.PI / 2), -PZ + 0.07, PZ - 0.07); for (const x of [-2.2, 2.2]) H.box(P, x - 0.05, x + 0.05, Y0 + 0.03, Y1 - 0.03, -PZ + 0.07, PZ - 0.07, blueD, 'lrtd', 0, 0.85);

  // ---- 波浪形的屋頂：斷面是一個鐘形，中間拱起來、前後兩邊放平
  const RZ = 3.25, M = 18, ry = (z) => 3.35 + 0.55 * Math.exp(-Math.pow(Math.abs(z) / 1.42, 2.5)), Z = (i) => RZ - 2 * RZ * i / M, RX = X + 0.1;
  for (let i = 0; i < M; i++) {
    const a = Z(i), b = Z(i + 1), ya = ry(a), yb = ry(b), k = 0.94 + 0.5 * (yb - ya);
    plain(T, [H.p(-RX, ya, a), H.p(RX, ya, a), H.p(RX, yb, b), H.p(-RX, yb, b)], roof, k); fan(Q, [H.p(-RX, yb - 0.045, b), H.p(RX, yb - 0.045, b), H.p(RX, ya - 0.045, a), H.p(-RX, ya - 0.045, a)], under, 0.95);
    for (const s of [1, -1]) { const e = [H.p(s * RX, ya - 0.045, a), H.p(s * RX, yb - 0.045, b), H.p(s * RX, yb, b), H.p(s * RX, ya, a)]; fan(Q, s > 0 ? e : e.reverse(), under, 1.5); }
    if (i % 2 === 0 && i < M) for (const x of [-RX + 0.12, ...PX.slice(1, 3), RX - 0.12]) { const c = Z(i + 2); rod(Q, H.p(x, ya - 0.11, a + 0.02), H.p(x, ry(c) - 0.11, c - 0.02), 0.05, 0.05, under, { seg: 4, k: 1.3 }); } // 沿著斷面彎的肋
  }
  for (const s of [1, -1]) H.box(Q, -RX, RX, 3.3, 3.36, s > 0 ? RZ : -RZ - 0.03, s > 0 ? RZ + 0.03 : -RZ, shade(C('#c9cbc8'), 1.1), 'fblrtd', 0); // 簷口一道淺色的收邊
  for (const z of [2.5, 1.5, 0.75, -0.75, -1.5, -2.5]) rod(Q, H.p(-RX + 0.02, ry(z) - 0.075, z), H.p(RX - 0.02, ry(z) - 0.075, z), 0.03, 0.03, under, { seg: 4, k: 1.4 }); // 檁條
  for (const z of [1.9, 1.05, 0, -1.05, -1.9]) { const d = 0.035, t = (ry(z + 0.05) - ry(z - 0.05)) / 0.1; plain(T, [H.p(-RX, ry(z) + 0.014 + t * d, z + d), H.p(RX, ry(z) + 0.014 + t * d, z + d), H.p(RX, ry(z) + 0.014 - t * d, z - d), H.p(-RX, ry(z) + 0.014 - t * d, z - d)], roof, 0.72); } // 板子的接縫
  for (const x of PX) for (const s of [1, -1]) { rod(P, H.p(x, Y1, s * PZ), H.p(x, ry(PZ) - 0.06, s * PZ), 0.05, 0.05, blueD, { seg: 6 }); rod(P, H.p(x, Y1 + 0.02, s * (PZ - 0.1)), H.p(x, ry(1.35) - 0.12, s * 1.35), 0.04, 0.04, blueD, { seg: 5 }); for (const d of [-0.09, 0.09]) { rod(n, H.p(x + d, 3.24, s * 2.6), H.p(x + d, 3.24, s * 3.16), 0.05, 0.05, blue, { seg: 7 }); const G = turn(H, x + d, s * 3.162, s > 0 ? 0 : Math.PI); fan(n, Array.from({ length: 7 }, (_, i) => G.p(Math.cos(i * TAU / 7) * 0.05, 3.24 + Math.sin(i * TAU / 7) * 0.05, 0)), blue, 1.2); } }

  // ---- 不鏽鋼欄杆（左右兩間各三座，中間留著給人走到小屋）、長椅
  const hoop = (x) => { const h = 0.62, z = 2.32, y = FL + 0.93, r = 0.08, l = [[-h, FL], [-h, y - r], [-h + r, y], [h - r, y], [h, y - r], [h, FL]]; for (let i = 0; i < 5; i++) rod(Q, H.p(x + l[i][0], l[i][1], z), H.p(x + l[i + 1][0], l[i + 1][1], z), 0.024, 0.024, steel, { seg: 6 }); for (const yy of [0.34, 0.6]) rod(n, H.p(x - h, FL + yy, z), H.p(x + h, FL + yy, z), 0.014, 0.014, steel, { seg: 4 }); site.seg(x - h, z, x + h, z, undefined, undefined, H); };
  for (const x of [-5.75, -4.4, -3.05, 3.05, 4.4, 5.75]) hoop(x);
  for (const [x, z, a, l] of [[-6.15, 0.2, Math.PI / 2, 1.8], [-4.85, -1.95, 0, 2.2], [-2.75, -1.95, 0, 1.5], [5.15, -2.0, 0, 2.2], [5.0, 0.15, 0, 2.0]]) { const G = turn(H, x, z, a); slatBench(n, G, l, FL); site.solid(-l / 2, l / 2, -0.32, 0.3, undefined, undefined, G); }

  // ================================================================ 小屋（x ±2.4、z ±1.2）
  const KX = 2.4, KZ = 1.2, KT = 2.735, S0 = 1.03, S1 = 2.2, front = site.sub(-KX, KZ, 0), left = site.sub(-KX, -KZ, 3), right = site.sub(KX, KZ, 1), back = site.sub(KX, -KZ, 2);
  const WIN = [{ x0: 0.08, x1: 1.08, y0: S0, y1: S1 }, { x0: 1.25, x1: 3.25, y0: S0, y1: S1 }, { x0: 3.55, x1: 4.72, y0: S0, y1: S1 }];
  wall(P, front, 0, 4.8, 0, 2.24, WIN, greyD, { depth: 0.1, m: 0 }); wall(P, left, 0, 2.4, 0, 2.24, [{ x0: 1.35, x1: 2.32, y0: S0, y1: S1 }], grey, { depth: 0.1, m: 0, k: 0.95 }); right.box(P, 0, 2.4, 0, 2.24, -0.1, 0, grey, 'f', 0, 0.95); back.box(P, 0, 4.8, 0, 2.24, -0.1, 0, grey, 'f', 0, 0.92);
  for (const [G, w] of [[front, 4.8], [left, 2.4], [right, 2.4], [back, 4.8]]) { G.box(P, -0.02, w + 0.02, 2.24, KT, -0.1, 0.02, band, 'fd', 0); }
  flat(P, F, -KX - 0.02, KX + 0.02, -KZ - 0.02, KZ + 0.02, KT, band, 0.9);
  back.box(n, 3.3, 4.2, FL, 2.12, 0, 0.03, C('#a9acab'), 'flrt', 0); back.box(n, 3.24, 4.26, FL, 2.18, 0, 0.015, greyD, 'flrt', 0); back.box(n, 4.02, 4.1, 1.05, 1.1, 0.03, 0.08, steel, 'fblrtd', 0); // 後門
  back.box(n, 0.5, 1.4, 1.5, 2.05, 0, 0.32, shade(C('#d8d8d2'), 1.1), 'flrtd', 0); { const G = back; panel(PT, G, 0.54, 1.12, 1.53, 2.02, 0.334, partUV(PARTS.VENT), WHITE, 1); } // 冷氣室外機
  // 屋裡：暖白的牆、天花板、工作檯
  { const w = shade(C('#7fb0ab'), 1.15), i = 0.1, x0 = -KX + i, x1 = KX - i, z0 = -KZ + i, z1 = KZ - i, f = (p, k) => fan(P, p.map((v) => F.p(...v)), w, k); f([[x0, 0.9, z0], [x1, 0.9, z0], [x1, 2.24, z0], [x0, 2.24, z0]], 1); f([[x0, 0.9, z1], [x0, 0.9, z0], [x0, 2.24, z0], [x0, 2.24, z1]], 0.85); f([[x1, 0.9, z0], [x1, 0.9, z1], [x1, 2.24, z1], [x1, 2.24, z0]], 0.85); down(P, F, x0, x1, z0, z1, 2.24, w, 0.8); flat(P, F, x0, x1, z0, z1 - 0.62, 0.9, shade(C('#5d5650'), 1), 0.8); flat(P, F, x0, x1, z1 - 0.62, z1, S0 - 0.03, steel, 1); F.box(np, x0, x1, 0.9, S0 - 0.03, z1 - 0.63, z1 - 0.62, steel, 'b', 0, 0.8); }

  // 粉紅鐵捲窗：捲上去了，窗頂剩一截；左右兩邊是凸出來的窗框（左邊那個包過轉角）
  const lou = (G, x0, x1, y0, y1, z) => { panel(P, G, x0, x1, y0, y1, z - 0.006, null, pinkD, 0.9); for (let y = y1; y > y0 + 0.01; y -= 0.075) fan(P, [G.p(x0, y - 0.075, z + 0.018), G.p(x1, y - 0.075, z + 0.018), G.p(x1, y, z), G.p(x0, y, z)], pink, 1.05); };
  const post = (G, x0, x1, z) => G.box(P, x0, x1, S0, S1, z - 0.06, z, pink, 'flr', 0, 0.95);
  for (const [a, b] of [[-0.24, 1.14], [3.5, 4.84]]) { const lf = a < 0; // 凸窗
    front.box(P, a, b, S1, 2.5, 0, 0.27, concrete, 'flrtd', 0); lou(front, a + 0.06, b - 0.06, 1.9, S1, 0.2); for (const x of [a, b - 0.06]) post(front, x, x + 0.06, 0.24); for (const x of [a, b]) if (!(lf && x === a)) { front.box(P, x, x, S0, S1, 0, 0.18, pink, x === a ? 'l' : 'r', 0, 0.8); front.box(P, x === a ? x + 0.03 : x - 0.03, x === a ? x + 0.03 : x - 0.03, S0, S1, 0, 0.18, pink, x === a ? 'r' : 'l', 0, 0.6); } }
  left.box(P, 1.25, 2.4 + 0.27, S1, 2.5, 0, 0.24, concrete, 'flrtd', 0, 0.97); lou(left, 1.31, 2.58, 1.9, S1, 0.17); for (const x of [1.25, 2.58]) post(left, x, x + 0.06, 0.24); left.box(P, 1.25, 1.25, S0, S1, 0, 0.18, pink, 'l', 0, 0.8);
  lou(front, 1.25, 3.25, 1.98, S1, -0.02); front.box(P, 1.25, 3.25, 1.95, 1.985, -0.04, 0.03, pinkD, 'ftd', 0);
  // 深紅窗台：左邊包過轉角、右邊一個箱子，中間一片薄的檯面用三個托座撐著
  for (const [G, a, b] of [[front, -0.42, 1.2], [left, 1.15, 2.4]]) { G.box(P, a, b, S0 - 0.06, S0, 0, 0.42, maroon, 'flrtd', 0); fan(P, [G.p(a + 0.1, S0 - 0.3, 0.1), G.p(b - (G === front ? 0.05 : 0), S0 - 0.3, 0.1), G.p(b - (G === front ? 0.03 : 0), S0 - 0.06, 0.36), G.p(a + 0.04, S0 - 0.06, 0.36)], maroon, 0.8); }
  front.box(P, 3.46, 4.88, 0.72, S0, 0, 0.32, maroon, 'flrtd', 0, 0.95); front.box(P, 1.2, 3.46, S0 - 0.04, S0, 0, 0.26, steel, 'fdt', 0); for (const x of [1.7, 2.3, 2.9]) fan(site.N('awn'), [front.p(x, S0 - 0.3, 0), front.p(x, S0 - 0.04, 0.24), front.p(x, S0 - 0.04, 0)], dark, 1);
  { const uv = kit.art(264, 52, (g, w, h) => { g.fillStyle = '#fbeff0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c23a5e'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); g.textAlign = 'center'; g.textBaseline = 'middle'; const f = '"Barlow Condensed", "Arial Narrow", sans-serif'; g.fillStyle = '#b92a52'; g.font = `700 34px ${f}`; g.fillText('IG AIS KRIM', w / 2, 21, w - 30); g.fillStyle = '#6b3a1c'; g.font = `700 14px ${f}`; g.fillText('GULA APONG', w / 2, 41, w - 60); }); front.box(P, 1.17, 3.43, 2.26, 2.72, 0.02, 0.07, shade(C('#c23a5e'), 1.1), 'flrtd', 0); panel(site.K('lsign'), front, 1.19, 3.41, 2.28, 2.7, 0.084, uv, WHITE, 1.2); }
  for (const [G, x, y, w, h] of [[left, 0.35, 1.45, 0.32, 0.44], [left, 0.74, 1.5, 0.22, 0.3], [front, 3.38, 1.5, 0.1, 0.16]]) panel(np, G, x, x + w, y, y + h, 0.014, null, grey, 1.15);

  // ---- 霜淇淋機、甜筒、杯子、椰糖瓶
  const cone = (B, x, y, z, s, full) => { const wf = C('#c98a44'), cr = shade(C('#fff6e2'), 1.4), gl = C('#7a4420'); lathe(B, F, x, z, [[0.008, y], [0.034 * s, y + 0.13 * s]], wf, { seg: 6 }); lathe(B, F, x, z, [[0.034 * s, y + 0.125 * s], [0.044 * s, y + 0.145 * s], [0.036 * s, y + 0.172 * s]], wf, { seg: 6 });
    if (full) { lathe(B, F, x, z, [[0.036 * s, y + 0.165 * s], [0.052 * s, y + 0.19 * s], [0.04 * s, y + 0.215 * s], [0.042 * s, y + 0.225 * s], [0.026 * s, y + 0.255 * s], [0.027 * s, y + 0.262 * s], [0.002, y + 0.32 * s]], cr, { seg: 7 }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x * 9, c = Math.cos(a), e = Math.sin(a), q = (r, h) => F.p(x + c * r * s, y + h * s + 0.003, z + e * r * s); rod(B, q(0.012, 0.3), q(0.036, 0.24), 0.007 * s, 0.008 * s, gl, { seg: 3 }); rod(B, q(0.036, 0.24), q(0.055, 0.19), 0.008 * s, 0.006 * s, gl, { seg: 3 }); } } };
  { const y = S0 - 0.03, m = (x0, x1, y0, y1, z0, z1, c, f = 'fblrt', k = 1) => F.box(n, x0, x1, y0, y1, z0, z1, c, f, 0, k), b = shade(C('#d3d8da'), 1.2); // 機器在中間那一扇窗
    m(-0.5, 0.12, y, y + 0.86, 0.28, 0.82, b); m(-0.46, 0.08, y + 0.42, y + 0.6, 0.82, 0.86, dark); m(-0.46, 0.08, y + 0.62, y + 0.8, 0.82, 0.835, pink, 'ftlr'); for (const x of [-0.36, -0.19, -0.02]) { m(x - 0.035, x + 0.035, y + 0.36, y + 0.5, 0.86, 0.93, b, 'fblrtd'); rod(n, F.p(x, y + 0.5, 0.92), F.p(x, y + 0.62, 0.97), 0.012, 0.012, dark, { seg: 5 }); lathe(n, F, x, 0.975, [[0.004, y + 0.6], [0.026, y + 0.63], [0.004, y + 0.66]], C('#c2352f'), { seg: 6 }); cyl(n, F, x, 0.9, 0.012, 0.016, y + 0.3, y + 0.36, b, { seg: 5, m: 0 }); } m(-0.46, 0.08, y + 0.03, y + 0.07, 0.82, 1.0, C('#8d9396'), 'flrtd'); for (const x of [-0.34, -0.04]) m(x - 0.1, x + 0.1, y + 0.86, y + 0.9, 0.42, 0.68, dark);
    m(0.36, 0.78, y, y + 0.05, 0.82, 1.06, C('#e9dfcd')); for (let i = 0; i < 3; i++) cone(n, 0.43 + i * 0.14, y + 0.05, 0.94, 1.25, true);                                                // 檯面上三支做好的
    for (const [x, z] of [[1.42, 0.86], [1.6, 0.94], [1.52, 0.72]]) for (let i = 0; i < 2; i++) cone(n, x, y + 0.02 + i * 0.09, z, 1.25, false);                                  // 右窗：一疊一疊的空甜筒
    for (const x of [1.85, 2.0]) cyl(n, F, x, 0.86, 0.04, 0.055, y, y + 0.36, shade(C('#f2e9ea'), 1.2), { seg: 7, m: 0, top: true }); for (let i = 0; i < 3; i++) { const x = -2.02 + i * 0.17; lathe(n, F, x, 0.9, [[0.055, y], [0.055, y + 0.2], [0.02, y + 0.26], [0.02, y + 0.31]], C('#6b3a1c'), { seg: 7 }); cyl(n, F, x, 0.9, 0.026, 0.026, y + 0.3, y + 0.34, C('#e9b437'), { seg: 6, m: 0, top: true }); } } // 左窗：椰糖漿
  { const uv = kit.art(200, 110, (g, w, h) => { g.fillStyle = '#f3b9c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbeef0'; g.fillRect(6, 6, w - 12, h - 12); [['#f7ecd2', '#7a4420'], ['#e9b8c4', '#c23a5e'], ['#8a5a38', '#f0dcb8']].forEach(([c, d], i) => { const x = 38 + i * 62, y = 60; g.fillStyle = '#cf9048'; g.beginPath(); g.moveTo(x - 14, y); g.lineTo(x + 14, y); g.lineTo(x, y + 40); g.fill(); g.fillStyle = c; for (const [r, dy] of [[17, -4], [13, -15], [8, -25], [4, -33]]) { g.beginPath(); g.ellipse(x, y + dy, r, 8, 0, 0, 7); g.fill(); } g.strokeStyle = d; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 8, y - 22); g.quadraticCurveTo(x, y - 14, x + 9, y - 18); g.moveTo(x - 13, y - 9); g.quadraticCurveTo(x, y + 1, x + 14, y - 5); g.stroke(); }); });
    const B = site.sub(0.35, -KZ + 0.1, 0); panel(site.N('lsign'), B, -0.75, 0.75, 1.3, 2.1, 0.02, uv, WHITE, 1.3); } // 後牆上的圖板

  site.solid(-KX - 0.24, KX + 0.06, -KZ - 0.02, KZ + 0.3);
  if (kit.world.addGround) { const y = (kit.baseY || 0) + FL; kit.world.addGround((x, z, py) => { const dx = x - H.ax, dz = z - H.az, u = dx * H.tx + dz * H.tz, v = dx * H.nx + dz * H.nz; return Math.abs(u) < X && v > -3.35 && v < 2.85 && y <= py + 1.3 ? y : -1e9; }); }
  for (const [B, k0] of used) for (let k = k0; k < B.u.length; k++) B.u[k] *= 0.0008;
}
