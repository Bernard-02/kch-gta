// 輪船公司倉庫後面、朝河的露天座位區：米白方傘、圓石桌石凳、墨綠鐵花板的大花箱（雞蛋花樹＋橘色萬壽菊）、一台賣炸魚餅條的小攤車。
// 參考：/home/claude/refs/waterfront/wf_foodcourt_2023_se.jpg（花箱、桌椅近看）、wf_foodcourt_2023_promenade.jpg、wf_foodcourt_night_2024.jpg、wf_sat_z20_A.jpg（方傘 3.9 公尺見方）。
// default：26 × 16 公尺的一整塊（原點 = 正中央，+z 朝河邊步道）。要換擺法就自己呼叫 court(site, kit, opt)，opt 每一項都可以不給：
//   umbrellas: [[x, z, 轉角弧度, 幾組桌椅 1 | 2], …]   planters: [[x, z, 幾邊形 4 | 6, 轉角, 外接圓半徑, 種子], …]   tables: [[x, z, 轉角], …]（沒有傘的散桌）
//   kiosk: [x, z, 轉角] 或 null
// 也可以一件一件擺：umbrella()、tableSet()、planter()、kiosk() 都有 export。
import { C, shade, fan, cyl, lathe, rod, panel, PARTS, partUV, WHITE } from '../lmkit.js';
import { turn } from './cat_column.js';

const TAU = Math.PI * 2, rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 3.3) * 43758.5453; return v - Math.floor(v); };
const IRON = C('#23272a'), CLOTH = shade(C('#ece3cf'), 1.32), STONE = shade(C('#bdb9b0'), 1.28), POLE = C('#6b4c36');
const fix = (B, u0) => { for (let k = u0; k < B.u.length; k++) B.u[k] *= 0.0008; };

// 方傘：3.9 公尺見方，四個角尖尖的、邊往內收；兩層（頂上有一片透氣的小傘）
export function umbrella(site, x, z, rot, s = 1.95) {
  const P = site.K('lwall'), Q = site.K('prop'), n = site.N('prop'), u0 = P.u.length, G = turn(site.F, x, z, rot), Y0 = 2.42, YT = 3.2;
  const ring = (t, dy = 0) => { const o = []; for (let k = 0; k < 8; k++) { const a = k * TAU / 8 + Math.PI / 4, r = k % 2 ? s * 0.88 : s * 1.414, sag = k % 2 ? 0.045 : 0; o.push(G.p(Math.cos(a) * r * t, YT - (YT - Y0) * Math.pow(t, 0.86) + dy + sag * t, Math.sin(a) * r * t)); } return o; };
  const sheet = (A, B2, ku, kd) => { for (let k = 0; k < 8; k++) { const j = (k + 1) % 8, sh = 0.93 + 0.07 * (k % 2); if (A) { fan(P, [A[j], A[k], B2[k], B2[j]].reverse(), CLOTH, ku * sh); fan(P, [A[k], A[j], B2[j], B2[k]].reverse(), CLOTH, kd); } else { fan(P, [G.p(0, YT, 0), B2[j], B2[k]], CLOTH, ku * sh); fan(P, [G.p(0, YT - 0.01, 0), B2[k], B2[j]], CLOTH, kd); } } };
  const a = ring(0.5), b = ring(1), c = b.map((p) => [p[0], p[1] - 0.13, p[2]]); sheet(null, a, 1, 0.62); sheet(a, b, 0.97, 0.66); sheet(b, c, 0.9, 0.7);
  { const t = ring(0.26, 0.07), e = t.map((p) => [p[0], p[1] - 0.05, p[2]]), top = G.p(0, YT + 0.13, 0); for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; fan(P, [top, t[j], t[k]], CLOTH, 1.04); fan(P, [t[k], t[j], e[j], e[k]], CLOTH, 0.85); } }
  cyl(Q, G, 0, 0, 0.032, 0.03, 0.08, YT + 0.13, POLE, { seg: 7, m: 0 }); lathe(n, G, 0, 0, [[0.045, YT + 0.13], [0.04, YT + 0.18], [0.002, YT + 0.25]], POLE, { seg: 5 });
  lathe(Q, G, 0, 0, [[0.36, 0], [0.34, 0.09], [0.07, 0.15], [0.05, 0.42]], STONE, { seg: 9 });                                             // 混凝土底座
  for (let k = 0; k < 8; k++) { const q = ring(1)[k], w = ring(0.5)[k], m = ring(0.47)[k], d = -0.022, v = (p) => [p[0], p[1] + d, p[2]]; rod(n, G.p(0, YT - 0.03, 0), v(w), 0.014, 0.012, POLE, { seg: 3 }); if (k % 2 === 0) rod(n, v(w), v(q), 0.012, 0.01, POLE, { seg: 3 }); if (k % 2 === 0) rod(n, G.p(0, 2.3, 0), v(m), 0.012, 0.012, POLE, { seg: 3 }); }
  site.post(x, z, 0.28); fix(P, u0);
}

// 一組圓石桌＋四個圓石凳（固定在地上的）
export function tableSet(site, x, z, rot) {
  const Q = site.K('lwall'), n = site.N('lwall'), u0 = Q.u.length, u1 = n.u.length, G = turn(site.F, x, z, rot), SG = 12;
  cyl(Q, G, 0, 0, 0.45, 0.5, 0.68, 0.72, STONE, { seg: SG, m: 0, k0: 0.6, k1: 0.8 }); cyl(Q, G, 0, 0, 0.5, 0.485, 0.72, 0.76, STONE, { seg: SG, m: 0, k0: 0.9, k1: 1.05, top: true });
  cyl(Q, G, 0, 0, 0.12, 0.095, 0.04, 0.7, STONE, { seg: 7, m: 0, k0: 0.6, k1: 0.75 }); cyl(n, G, 0, 0, 0.24, 0.2, 0, 0.06, STONE, { seg: 8, m: 0, top: true, k0: 0.7, k1: 0.85 });
  site.post(0, 0, 0.5, G);
  for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + (rnd(x, k) - 0.5) * 0.2, sx = Math.cos(a) * 0.86, sz = Math.sin(a) * 0.86; cyl(Q, G, sx, sz, 0.17, 0.18, 0.405, 0.47, STONE, { seg: 8, m: 0, k0: 0.7, k1: 1, top: true }); cyl(n, G, sx, sz, 0.085, 0.06, 0, 0.42, STONE, { seg: 4, m: 0, k0: 0.6, k1: 0.75 }); site.post(sx, sz, 0.18, G); }
  fix(Q, u0); fix(n, u1);
}

// 雞蛋花樹：灰褐色、每一節分兩三叉，葉子一把一把長在枝頭，幾朵白花黃心
export function frangipani(site, G, y, seed, H = 2.3) {
  const Q = site.K('prop'), A = site.K('awn'), n = site.N('awn'), bark = C('#8c8072'), L = [C('#4f7f35'), C('#5f9440'), C('#457030'), C('#78a04a')], old = C('#d2a03a');
  let id = seed * 17; const add = (p, d, l) => [p[0] + d[0] * l, p[1] + d[1] * l, p[2] + d[2] * l], norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); }, W = (p) => G.p(...p);
  const rosette = (p, d) => { const m = 8, a0 = rnd(id++) * TAU, flower = rnd(id, 2) > 0.62;
    for (let i = 0; i < m; i++) { const a = a0 + i * TAU / m + (rnd(id, i) - 0.5) * 0.5, l = 0.4 + 0.2 * rnd(id, i + 9), w = l * 0.155, dir = norm([Math.cos(a) + d[0] * 0.5, 0.62 - 0.75 * rnd(id, i + 20), Math.sin(a) + d[2] * 0.5]), s = [-Math.sin(a) * w, 0, Math.cos(a) * w], mid = add(p, dir, l * 0.58), tip = add(add(p, dir, l), [0, -1, 0], l * 0.24), c = rnd(id, i + 40) > 0.93 ? old : L[(id + i) % 4];
      const e = [mid[0] + s[0], mid[1] - 0.015, mid[2] + s[2]], f = [mid[0] - s[0], mid[1] - 0.015, mid[2] - s[2]]; fan(A, [W(p), W(e), W(f)], c, [0.75, 1.02, 1.02]); fan(A, [W(e), W(tip), W(f)], c, [1.02, 1.15, 1.02]); }
    if (flower) for (let i = 0; i < 3; i++) { const q = add(p, [Math.cos(i * 2.1) * 0.09, 0.09 + 0.03 * i, Math.sin(i * 2.1) * 0.09], 1), r = 0.05; fan(n, [0, 1, 2, 3, 4].map((k) => W([q[0] + Math.cos(-k * TAU / 5) * r, q[1] + (k % 2) * 0.015, q[2] + Math.sin(-k * TAU / 5) * r])), shade(C('#fbf3d8'), 1.2), 1); fan(n, [0, 1, 2].map((k) => W([q[0] + Math.cos(-k * TAU / 3) * r * 0.4, q[1] + 0.022, q[2] + Math.sin(-k * TAU / 3) * r * 0.4])), C('#e9b437'), 1); } };
  const grow = (p, d, l, r, lv) => { const q = add(p, d, l); rod(Q, W(p), W(q), r, r * 0.74, bark, { seg: lv > 1 ? 5 : 4, k: 1.05 - lv * 0.05 }); if (!lv) return rosette(q, d);
    const m = lv === 1 && rnd(id++, 5) > 0.4 ? 3 : 2, a0 = rnd(id++, 7) * TAU; for (let i = 0; i < m; i++) { const a = a0 + i * TAU / m + (rnd(id++, 3) - 0.5) * 0.7, t = 0.62 + 0.2 * rnd(id++, 4), e = norm([d[0] * 0.75 + Math.cos(a) * t, Math.max(0.3, d[1] * 0.85), d[2] * 0.75 + Math.sin(a) * t]); grow(q, e, l * (0.68 + 0.22 * rnd(id++, 6)), r * 0.72, lv - 1); } };
  const a = rnd(seed, 1) * TAU; for (const s of [0, 1]) grow([Math.cos(a + s * Math.PI) * 0.08, y, Math.sin(a + s * Math.PI) * 0.08], norm([Math.cos(a + s * Math.PI) * (0.28 + 0.2 * rnd(seed, s + 4)), 1, Math.sin(a + s * Math.PI) * (0.28 + 0.2 * rnd(seed, s + 6))]), H * (0.34 + 0.08 * rnd(seed, s)), 0.062, 2);
}

// 大花箱：n 邊形，墨綠鐵花板（一排排圓孔）、角上黑色圓柱帶球頂；裡面土、萬壽菊、一棵雞蛋花
export function planter(site, x, z, sides, rot, r, seed) {
  const Q = site.K('prop'), n = site.N('prop'), na = site.N('awn'), G = turn(site.F, x, z, rot), H = 0.8, green = C('#1f4a38'), rim = C('#2d6049'), hole = C('#0e211a'), soil = C('#4a3627');
  const V = (k, q = r) => { const a = (k + 0.5) * TAU / sides; return [Math.cos(a) * q, Math.sin(a) * q]; }, p = (v, y) => G.p(v[0], y, v[1]);
  { const s = []; for (let k = sides; k > 0; k--) s.push(p(V(k, r - 0.03), H - 0.09)); fan(Q, s, soil, 1); }
  for (let k = 0; k < sides; k++) {
    const a = V(k + 1), b = V(k), L = Math.hypot(a[0] - b[0], a[1] - b[1]), m = (k + 1) * TAU / sides, M = turn(G, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.PI / 2 - m), h = L / 2; // 每一面自己的座標（正面朝外）
    M.box(Q, -h, h, 0.1, H - 0.02, -0.05, -0.02, green, 'fb', 0); M.box(Q, -h, h, H - 0.1, H, -0.06, 0.035, rim, 'fbtd', 0); M.box(Q, -h, h, 0.06, 0.15, -0.05, 0.025, rim, 'ftd', 0);
    const c = Math.round((L - 0.16) / 0.24), w = (L - 0.16) / c; for (let i = 0; i < c; i++) for (let j = 0; j < 2; j++) { const cx = -h + 0.08 + w * (i + 0.5), cy = 0.3 + j * 0.25, q = 0.09, o = []; for (let e = 0; e < 6; e++) { const t = e * TAU / 6; o.push(M.p(cx + Math.cos(t) * q, cy + Math.sin(t) * q, -0.006)); } fan(n, o, hole, 1); }
    cyl(Q, G, a[0], a[1], 0.055, 0.055, 0, H + 0.08, IRON, { seg: 6, m: 0 }); lathe(n, G, a[0], a[1], [[0.08, H + 0.07], [0.04, H + 0.11], [0.074, H + 0.19], [0.002, H + 0.27]], IRON, { seg: 6 }); cyl(n, G, a[0], a[1], 0.085, 0.06, 0, 0.1, IRON, { seg: 5, m: 0 });
    site.seg(a[0], a[1], b[0], b[1], undefined, undefined, G);
  }
  // 萬壽菊：一層矮矮的深綠打底、一叢一叢的葉子（零件圖集的樹叢，交叉的薄片），上面一顆顆橘紅色的花
  const ap = (r - 0.1) * Math.cos(Math.PI / sides), st = TAU / sides, edge = (t) => ap / Math.cos((((t + st / 2) % st) + st) % st - st / 2), fl = [C('#ea6a1c'), C('#f59422'), C('#d9481a')], base = C('#25391b'), y0 = H - 0.1, SG = 12, W = (v) => G.p(...v);
  const R = [0.55, 0.97].map((q, j) => Array.from({ length: SG }, (_, k) => { const t = k * TAU / SG, d = edge(t) * q; return [Math.cos(t) * d, y0 + (j ? 0.02 : 0.13 + 0.06 * (k % 2)), Math.sin(t) * d]; }));
  for (let k = 0; k < SG; k++) { const j = (k + 1) % SG; fan(Q, [W([0, y0 + 0.16, 0]), W(R[0][j]), W(R[0][k])], base, 0.9); fan(Q, [W(R[0][k]), W(R[0][j]), W(R[1][j]), W(R[1][k])], base, 0.75 + 0.25 * (k % 2)); }
  const bush = site.N('partsA'), uv = partUV(PARTS.SHRUB), nc = Math.round(7.5 * r), up = [0, 0.94, 0.34];
  for (let i = 0; i < nc; i++) { // 每一叢：兩片交叉，上面三四朵花
    const t = i * TAU / nc + rnd(seed, i) * 0.4, d = edge(t) * (i % 4 === 3 ? 0.36 : 0.7), cx = Math.cos(t) * d, cz = Math.sin(t) * d, w = 0.37 + 0.06 * rnd(i, seed), h = 0.42 + 0.14 * rnd(i, seed + 1), y = y0 - 0.02, a0 = rnd(i, seed + 2) * 3, k = 1.25 + 0.35 * rnd(i, seed + 3);
    for (let a of [a0, a0 + 1.57]) { if (Math.cos(a) * cz - Math.sin(a) * cx < 0) a += Math.PI; const x1 = Math.cos(a) * w, z1 = Math.sin(a) * w; bush.quad(W([cx - x1, y, cz - z1]), W([cx + x1, y, cz + z1]), W([cx + x1, y + h, cz + z1]), W([cx - x1, y + h, cz - z1]), uv, WHITE, [k * 0.6, k * 0.6, k, k], up); }
    for (let e = 0; e < 4; e++) { const g = e * 1.7 + i, u = 0.08 + 0.17 * rnd(i, e + seed), x0 = cx + Math.cos(g) * u, z0 = cz + Math.sin(g) * u, yy = y + h * (0.93 - u * 1.3) + 0.03 * e, q = 0.064 + 0.02 * rnd(i, e), v = [0, 1, 2, 3].map((m) => W([x0 + Math.cos(g - m * TAU / 4) * q, yy, z0 + Math.sin(g - m * TAU / 4) * q])), tp = W([x0, yy + 0.06, z0]), c = fl[(i + e + seed) % 3]; for (let m = 0; m < 4; m++) fan(na, [v[m], v[(m + 1) % 4], tp], c, 1.0 + 0.2 * (m % 2)); }
  }
  frangipani(site, G, H - 0.12, seed, 2.0 + 0.45 * rnd(seed, 8));
}

// 小攤車：不鏽鋼櫃子、兩個輪子、玻璃櫃裡的炸魚餅條、鍋子、醬料瓶，橘白條紋的斜棚，棚子前後都是招牌
export function kiosk(site, kit, x, z, rot) {
  const Q = site.K('lwall'), n = site.N('prop'), S = site.K('lsign'), GL = site.N('canopy'), u0 = Q.u.length, G = turn(site.F, x, z, rot), steel = C('#b9bfc3'), blue = shade(C('#1f5c86'), 1.2), org = shade(C('#e8742a'), 1.35), wh = shade(C('#f3efe4'), 1.4), food = C('#a5642c'), dark = C('#2a2d2f');
  const W = 1.15, D = 0.5, b = (B, ...a) => G.box(B, ...a, 0);
  b(Q, -W, W, 0.3, 0.92, -D, D, blue, 'fblrd'); b(Q, -W + 0.05, W - 0.05, 0.36, 0.5, D, D + 0.012, org, 'ftdlr'); b(Q, -W + 0.05, W - 0.05, 0.36, 0.5, -D - 0.012, -D, org, 'btdlr'); b(Q, -W - 0.06, W + 0.06, 0.92, 0.97, -D - 0.06, D + 0.1, steel, 'fblrtd'); // 櫃子、檯面
  for (const s of [-1, 1]) { const A = turn(G, 0.62, s * (D - 0.06), 0); for (const [r, y0, c] of [[0.3, 0, dark], [0.2, 0.012, steel]]) { const o = [], q = []; for (let i = 0; i < 12; i++) { const t = i * TAU / 12 * s; o.push(A.p(Math.cos(t) * r, 0.3 + Math.sin(t) * r, s * (0.09 + y0))); q.push([Math.cos(t) * r, 0.3 + Math.sin(t) * r]); } fan(Q, o, c, 1); if (!y0) for (let i = 0; i < 12; i++) { const [a, d] = [q[i], q[(i + 1) % 12]]; fan(n, [A.p(a[0], a[1], s * 0.09), A.p(a[0], a[1], s * 0.03), A.p(d[0], d[1], s * 0.03), A.p(d[0], d[1], s * 0.09)], c, 0.8); } } } // 輪子
  for (const s of [-1, 1]) rod(Q, G.p(-W + 0.12, 0, s * (D - 0.1)), G.p(-W + 0.12, 0.32, s * (D - 0.1)), 0.03, 0.03, dark, { seg: 5 }); for (const s of [-1, 1]) rod(n, G.p(W, 0.8, s * 0.3), G.p(W + 0.36, 0.86, s * 0.3), 0.02, 0.02, steel, { seg: 5 }); rod(n, G.p(W + 0.36, 0.86, -0.34), G.p(W + 0.36, 0.86, 0.34), 0.022, 0.022, dark, { seg: 5 });
  for (const a of [-W + 0.03, W - 0.03]) for (const s of [-1, 1]) rod(Q, G.p(a, 0.95, s * (D - 0.03)), G.p(a, 2.3, s * (D - 0.03)), 0.02, 0.02, steel, { seg: 5 });
  { const N = 10, w = (2 * W + 0.3) / N, y = (q) => 2.46 - Math.abs(q) * 0.24, zz = [-0.85, 0, 0.85]; for (let i = 0; i < N; i++) { const x0 = -W - 0.15 + w * i, x1 = x0 + w, c = i % 2 ? wh : org; for (const s of [-1, 1]) { const e = s * 0.85, q = s > 0 ? [G.p(x0, y(e), e), G.p(x1, y(e), e), G.p(x1, y(0), 0), G.p(x0, y(0), 0)] : [G.p(x1, y(e), e), G.p(x0, y(e), e), G.p(x0, y(0), 0), G.p(x1, y(0), 0)]; fan(Q, q, c, 1); fan(Q, q.slice().reverse().map((v) => [v[0], v[1] - 0.012, v[2]]), c, 0.6); const m = (x0 + x1) / 2, t = [G.p(x0, y(e), e), G.p(x1, y(e), e), G.p(x1, y(e) - 0.1, e), G.p(m, y(e) - 0.17, e), G.p(x0, y(e) - 0.1, e)], v = s > 0 ? t.slice().reverse() : t; fan(Q, v, c, 0.95); fan(Q, v.slice().reverse().map((p) => { const g = G.p(0, 0, 0), h = G.p(0, 0, -s * 0.01); return [p[0] + h[0] - g[0], p[1], p[2] + h[2] - g[2]]; }), c, 0.6); } }
    for (const s of [-1, 1]) { const e = s * (W + 0.15); fan(Q, (s > 0 ? [[zz[2], y(0.85)], [zz[0], y(0.85)], [0, y(0)]] : [[zz[0], y(0.85)], [zz[2], y(0.85)], [0, y(0)]]).map(([q, h]) => G.p(e, h, q)), wh, 0.9); } }
  { const uv = kit.label('FISHPRO KIOSK', { w: 2.1, h: 0.56, px: 125, bg: '#1b4f77', fg: '#ffffff', border: '#f0a23a', sub: 'KEROPOK LEKOR' }); b(Q, -1.05, 1.05, 2.48, 3.04, -0.04, 0.04, dark, 'fblrtd'); for (const t of [0, Math.PI]) { const H2 = turn(G, 0, 0, t); panel(S, H2, -1.03, 1.03, 2.5, 3.02, 0.055, uv, WHITE, 1.2); } for (const a of [-0.8, 0.8]) rod(n, G.p(a, 2.3, 0), G.p(a, 2.5, 0), 0.025, 0.025, dark, { seg: 5 }); }
  { const x0 = -0.98, x1 = 0.1, z0 = -0.1, z1 = 0.5, y0 = 0.97, y1 = 1.36; b(GL, x0, x1, y0, y1, z0, z1, C('#8fa6ad'), 'flrt'); for (const a of [x0, x1]) for (const d of [z0, z1]) b(n, a - 0.012, a + 0.012, y0, y1, d - 0.012, d + 0.012, steel, 'fblr'); b(n, x0, x1, y0 + 0.17, y0 + 0.185, z0 + 0.02, z1 - 0.02, steel, 'ftd'); // 玻璃櫃和裡面的炸魚餅條
    for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) { const a = x0 + 0.1 + i * 0.112, y = y0 + 0.035 + r * 0.185; rod(n, G.p(a, y, z0 + 0.07), G.p(a + 0.03 * (rnd(i, r) - 0.5), y + 0.01, z1 - 0.07), 0.03, 0.026, food, { seg: 5, k: 0.85 + 0.4 * rnd(i, r + 3) }); } }
  lathe(n, G, 0.62, 0.02, [[0.1, 0.97], [0.24, 1.04], [0.29, 1.12], [0.27, 1.12], [0.05, 1.05]], dark, { seg: 10 }); cyl(n, G, 0.62, 0.02, 0.235, 0.235, 1.09, 1.095, C('#c98a34'), { seg: 10, m: 0, top: true }); for (let i = 0; i < 4; i++) rod(n, G.p(0.5 + i * 0.07, 1.1, -0.08), G.p(0.52 + i * 0.07, 1.11, 0.1), 0.026, 0.026, food, { seg: 5 });
  for (let i = 0; i < 3; i++) lathe(n, G, 0.24 + i * 0.1, 0.44, [[0.032, 0.97], [0.034, 1.1], [0.012, 1.15], [0.01, 1.19]], [C('#b3271c'), C('#d98a1e'), C('#7a2416')][i], { seg: 6 }); // 醬料瓶
  cyl(n, G, -0.9, -0.82, 0.16, 0.16, 0.03, 0.42, C('#d9a21d'), { seg: 8, m: 0, top: true }); cyl(n, G, -0.9, -0.82, 0.07, 0.07, 0.42, 0.5, dark, { seg: 6, m: 0, top: true }); // 瓦斯桶
  site.solid(-W - 0.06, W + 0.06, -D - 0.06, D + 0.1, undefined, undefined, G); fix(Q, u0);
}

const LAYOUT = {
  umbrellas: [[-9.6, -4.3, 0.12, 2], [-3.3, -4.5, -0.08, 2], [3.1, -4.2, 0.06, 1], [9.3, -4.4, -0.14, 2], [-10.1, 1.1, -0.06, 1], [-4.4, 1.5, 0.16, 1], [2.0, 1.0, -0.1, 2], [8.7, 1.4, 0.08, 1]],
  planters: [[-11.4, 6.2, 4, 0.05, 1.42, 3], [-5.4, 6.1, 6, 0.2, 1.3, 11], [5.9, 6.0, 6, 0.45, 1.3, 7], [11.5, 6.0, 4, -0.08, 1.42, 5], [12.0, -1.5, 6, 0.1, 0.98, 13]],
  tables: [], kiosk: [0.5, 6.1, 0.06],
};
export function court(site, kit, opt = {}) {
  const o = { ...LAYOUT, ...opt };
  for (const [x, z, rot = 0, sets = 1] of o.umbrellas || []) {
    umbrella(site, x, z, rot); const c = Math.cos(rot), s = Math.sin(rot), at = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    if (sets > 1) { tableSet(site, ...at(-1.16, 0.12), rot + 0.4); tableSet(site, ...at(1.16, -0.1), rot + 0.9); } else if (sets) tableSet(site, ...at(0.95, 0.35), rot + 0.6);
  }
  for (const [x, z, rot = 0] of o.tables || []) tableSet(site, x, z, rot);
  (o.planters || []).forEach(([x, z, n = 6, rot = 0, r = 1.3, seed], i) => planter(site, x, z, n, rot, r, seed ?? i * 3 + 1));
  if (o.kiosk) kiosk(site, kit, ...o.kiosk);
}
export default function build(site, kit) { court(site, kit); }
