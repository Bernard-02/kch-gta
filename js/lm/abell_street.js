// Abell 路口到貓柱的街道小物（主 agent 做；使用者 2026-12-28：「你這個柱子是不可能超過路墩的…而且要幫我種些草跟裝飾性的草叢」）：
// 貓柱安全島上修剪過的龍船花綠籬（紅花）、亂石板小路、分隔島的矮籬、雙臂路燈，和路口人行道邊的鐵欄杆。
// 第 36 版加上 Jalan Abell 往東那一段（RJ Cafe 前面）：連續的窄分隔島（泥土和草）、島上的路燈、北側的灰欄杆、南側的三角錐和禁停牌。使用者：「對面的那個路邊是沒有草叢的」——那裡沒有綠籬。
// 座標直接用資料座標 [東, 北]；高度照那一點的地面（world.lvl）。草地和樹在 tools/build_map.py 的 ABELL_LAWNS、ABELL_TREES。
import { C, Frame, rod, fan, shade, WHITE, PARTS, partUV, cyl, box } from '../lmkit.js';
import { ball } from './cat_column.js';

const TAU = Math.PI * 2, rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 3.3) * 43758.5453; return v - Math.floor(v); };
// 綠籬：中線、寬、高、有沒有花。一塊一塊修成圓角長方形，中間留一點縫
const HEDGE = [
  // 位置照 2026-02 街景量的：台座西、北、東面各貼一塊大的，東側路緣石邊一長條，分隔島上幾塊
  [[[546.15, -366.3], [547.2, -363.7]], 1.2, 0.8, 1], [[[548.8, -361.3], [550.1, -361.9]], 1.3, 0.82, 1], [[[551.75, -368.2], [552.8, -365.4]], 0.9, 0.78, 1],
  [[[551.25, -359.9], [551.85, -361.8]], 0.8, 0.8, 1], [[[555.5, -368.2], [557.2, -369.9]], 0.8, 0.8, 1], [[[558.8, -371.4], [561.0, -372.4]], 0.9, 0.75, 1],
  [[[547.0, -368.1], [549.8, -369.1]], 0.7, 0.6, 1], [[[552.2, -370.1], [554.0, -370.7]], 0.9, 0.7, 1],                    // 南邊（浮羅岸往西）
  [[[575.2, -375.6], [580.4, -376.6]], 1.5, 0.8, 1], [[[582.2, -376.8], [583.4, -377.0]], 1.1, 0.7, 0], [[[585.2, -377.2], [586.6, -377.4]], 1.1, 0.7, 0], [[[594, -378.6], [606, -380.0]], 0.8, 0.55, 0], [[[612, -380.6], [617, -381.4]], 1.0, 0.7, 1],   // 往東的分隔島
  [[[567.6, -243], [566.6, -262]], 0.8, 0.6, 0],
];
// 壓花水泥小路（仿不規則石板）：中線、寬。從北邊尖角穿過台座東面，到東南邊的草地
const PATHS = [[[[549.9, -359.8], [550.9, -361.8], [552.2, -363.6], [553.4, -365.6], [554.0, -367.2], [555.2, -369.3], [557.0, -371.2]], 0.9]];
const ARCH = [[559.4, -371.6, 0.3], [554.6, -371.2, 2.8], [566.4, -374.2, 0.3], [575, -376.0, 0.3], [590.6, -378.0, 0.3], [597.4, -378.8, 2.8], [612, -380.9, 0.3]];   // 東, 北, 彎的方向
// 離路緣石 0.55 公尺（照遊戲裡的路緣石對齊過；路形再改的話要重新對）
export const RAILS = [
  [[[486.8, -238.8], [491.1, -241.3], [495.5, -243.8], [500.1, -246.2], [504.6, -248.6], [509.2, -251.0], [513.7, -253.3], [518.3, -255.7], [522.8, -258.1], [527.4, -260.4], [531.9, -262.8], [536.1, -266.1], [539.6, -269.0]], 0],     // Tunku Abdul Rahman 北側，到 Chan Chin Ann 口
  [[[541.2, -282.0], [545.5, -286.2], [549.0, -291.0]], 1], [[[549.2, -291.4], [551.0, -296.7], [551.7, -302.2], [551.1, -307.3]], 0], [[[550.5, -308.5], [549.6, -314.1], [549.0, -319.6]], 1], [[[548.7, -322.9], [548.2, -327.4], [547.6, -331.9], [547.0, -336.5], [546.3, -341.0], [545.8, -345.6]], 0],   // Chan Chin Ann 西側：褐、灰、褐、灰
  [[[563.8, -305.9], [562.7, -309.8]], 0], [[[562.5, -314.1], [561.9, -319.4], [561.7, -324.0]], 0], [[[559.5, -340.1], [558.6, -345.7]], 2], [[[558.1, -347.5], [557.4, -352.6]], 2],   // 東側：AmLife 前面一個行人缺口，後巷口封住；加帛旅社外面是黑灰色
];

// ---------- Jalan Abell 往東（2026-02 街景，用相機位置反算的；參考圖 /home/claude/refs/v36/rj）
// 分隔島上的路燈 [東, 北, 樣式]：T 直桿＋兩片平燈頭、Y 兩支往外彎的長臂、M 高桿＋一圈投光燈；A 是人行道上的單臂燈（臂朝北、照停車場）
const POSTS = [[561.6, -290.0, 'T'], [591.5, -294.15, 'T'], [626.2, -299.1, 'T'], [661.0, -304.3, 'Y'], [696.8, -309.9, 'M'], [732.2, -322.3, 'Y'], [585.2, -283.0, 'A'], [558.4, -268.3, 'A']];
const BARS = [[573.4, -281.45], [581.8, -283.83], [595.95, -286.36], [608.7, -288.0]];                      // 北側的直條欄杆：緊貼路緣石後面，到 (608.7, -288) 為止，再過去沒有
const NO_STOP = [[586.3, -302.05], [604.4, -304.9], [627.0, -308.4]], CONES = [[591.3, -300.95], [587.4, -300.35]];
const HASH = (i, j = 0) => { const v = Math.sin(i * 91.7 + j * 47.3 + 1.7) * 24634.6345; return v - Math.floor(v); };

function abellEast(site, kit) {
  const w = kit.world, base = kit.baseY || 0, lv = (x, y) => (w.lvl ? w.lvl(x, -y) : 0) - base, V = (x, y, h) => [x, lv(x, y) + h, -y], K = (x, y, n) => kit.core.get(x, -y, n), N = (x, y, n) => kit.fine.get(x, -y, n);
  const M = ((w.D && w.D.medians) || [])[0]; if (!M) return;
  const L = []; for (let i = 0; i < M.p.length; i += 2) L.push([M.p[i], M.p[i + 1]]);
  const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]));
  // 沿分隔島 s 公尺的點：[東, 北, 方向東, 方向北]（轉角的地方方向慢慢轉）
  const at = (s) => { let i = 0; while (i < L.length - 2 && S[i + 1] < s) i++; const l = S[i + 1] - S[i], t = (s - S[i]) / l, d = (k) => { const a = L[Math.max(0, k)], b = L[Math.min(L.length - 1, k + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / q, (b[1] - a[1]) / q]; }, e = d(i), f = t < 0.5 ? (i ? d(i - 1) : e) : i < L.length - 2 ? d(i + 1) : e, k = Math.abs(t - 0.5), m = [e[0] * (1 - k) + f[0] * k, e[1] * (1 - k) + f[1] * k], q = Math.hypot(m[0], m[1]); return [L[i][0] + (L[i + 1][0] - L[i][0]) * t, L[i][1] + (L[i + 1][1] - L[i][1]) * t, m[0] / q, m[1] / q]; };
  const off = (s, o, h) => { const [x, y, dx, dy] = at(s); return V(x - dy * o, y + dx * o, h); };
  // ---- 島面：發白的泥土，一塊一塊長著青苔和草；中間鼓起來一點，兩邊蓋住路緣石內側（路緣石露出來大約 18 公分）
  const s0 = 13.6, s1 = S[S.length - 1] - 0.5, m = Math.round((s1 - s0) / 0.55), g = (s1 - s0) / m, soil = C('#6f675a'), moss = C('#5d6b35'), grass = [C('#6f8636'), C('#7f9440'), C('#59702c')], W = 0.42;
  const wave = (i, a, b) => 0.5 + 0.5 * Math.sin(i * a + b), wet = (i, o) => { const q = 0.55 * wave(i, 0.21, 1.1 + o) + 0.35 * wave(i, 0.077, 0.4 - o * 0.6) + 0.3 * (HASH(i, 3 + o) - 0.5); return Math.max(0, Math.min(1, (q - 0.32) * 2.2)); };   // 這裡有多少草（0～1）；每個頂點算一次，泥土和草慢慢變過去
  const mix = (q, k) => ({ r: (soil.r + (moss.r - soil.r) * q) * k, g: (soil.g + (moss.g - soil.g) * q) * k, b: (soil.b + (moss.b - soil.b) * q) * k }), X = [-W, -W * 0.4, W * 0.4, W], Y = [0.045, 0.08, 0.08, 0.045];
  for (let i = 0; i < m; i++) { const a = s0 + g * i, b = a + g, p = at(a), B = K(p[0], p[1], 'prop'), n0 = B.p.length / 3;
    for (const [q, ii] of [[a, i], [b, i + 1]]) for (let e = 0; e < 4; e++) { const c = mix(wet(ii, e), 0.78 + 0.42 * HASH(ii, e + 30)); B.p.push(...off(q, X[e], Y[e] + 0.02 * (HASH(ii, e + 90) - 0.3) * (e % 3 ? 1 : 0))); B.n.push(0, 1, 0); B.c.push(c.r, c.g, c.b); B.u.push(0, 0); }
    for (let e = 0; e < 3; e++) B.i.push(n0 + e, n0 + e + 4, n0 + e + 5, n0 + e, n0 + e + 5, n0 + e + 1);
    // 草：近看才有，一撮幾片短短的細葉
    const n = Math.round(wet(i, 1) * 5); for (let j = 0; j < n; j++) { const s = a + g * HASH(i, j + 40), o = (HASH(i, j + 50) - 0.5) * 0.74, r = off(s, o, 0.06), A = N(p[0], p[1], 'awn'), col = grass[(i + j) % 3];
      for (let l = 0; l < 6; l++) { const t = l * 2.4 + HASH(i, j) * 6, h = 0.04 + 0.08 * HASH(i * 7 + l, j + 60), d = 0.04 + 0.06 * HASH(i * 3 + l, j + 70), cx = Math.cos(t), cz = Math.sin(t); fan(A, [[r[0] - cz * 0.014, r[1] - 0.02, r[2] + cx * 0.014], [r[0] + cz * 0.014, r[1] - 0.02, r[2] - cx * 0.014], [r[0] + cx * d, r[1] + h, r[2] + cz * d]], col, 0.8 + 0.5 * HASH(i + l, j + 80)); } } }
  // ---- 路燈：銀灰色、底下漆一段黑
  const steel = C('#9aa1a5'), blackP = C('#1d1e20'), head = C('#555b60'), glow = C('#fff1c2');
  for (const [x, y, k] of POSTS) {
    let bd = 1e9, dir = [1, 0]; for (let s = 0; s < S[S.length - 1]; s += 2) { const p = at(s), d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; dir = [p[2], p[3]]; } }
    const F = new Frame(x, -y, -dir[1], -dir[0], dir[0], -dir[1]), Q = K(x, y, 'prop'), n = N(x, y, 'prop'), g0 = lv(x, y), H = k === 'M' ? 12 : k === 'T' ? 10.2 : 7.6, bar = (a, b, r0, r1, c = steel) => rod(Q, F.p(...a), F.p(...b), r0, r1, c, { seg: 5 });   // F：x 橫過馬路（往北為正）
    F.box(n, -0.2, 0.2, g0 - 0.05, g0 + 0.1, -0.2, 0.2, shade(steel, 0.7), 'fblrt', 0);
    cyl(Q, F, 0, 0, 0.105, 0.1, g0, g0 + 0.85, blackP, { seg: 8, m: 0 }); cyl(Q, F, 0, 0, 0.1, k === 'M' ? 0.075 : 0.055, g0 + 0.85, g0 + H, steel, { seg: 8, m: 0, top: true }); F.box(n, -0.06, 0.06, g0 + 1.1, g0 + 1.5, 0.08, 0.115, shade(steel, 0.8), 'flrtd', 0);
    const lamp = (a, b, y0, z = 0) => { F.box(Q, Math.min(a, b), Math.max(a, b), y0, y0 + 0.07, z - 0.13, z + 0.13, head, 'fblrt', 0); F.box(Q, Math.min(a, b) + 0.05, Math.max(a, b) - 0.05, y0 - 0.02, y0, z - 0.1, z + 0.1, glow, 'fblrd', 0); };
    if (k === 'T') for (const s of [1, -1]) lamp(s * 0.07, s * 0.78, g0 + H - 0.02);
    else if (k === 'M') { for (let i = 0; i < 10; i++) { const a = TAU * i / 10, b = TAU * (i + 1) / 10; bar([Math.cos(a) * 0.62, g0 + H - 0.1, Math.sin(a) * 0.62], [Math.cos(b) * 0.62, g0 + H - 0.1, Math.sin(b) * 0.62], 0.035, 0.035); } for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { bar([0, g0 + H - 0.05, 0], [u * 0.62, g0 + H - 0.1, v * 0.62], 0.03, 0.03); lamp(u * 0.62 - 0.24, u * 0.62 + 0.24, g0 + H - 0.24, v * 0.62); } }
    else for (const s of k === 'Y' ? [1, -1] : [1]) { const A = [[0, H - 0.1], [0.12, H + 0.45], [0.5, H + 0.9], [1.1, H + 1.08], [2.9, H + 1.2]]; for (let i = 0; i < 4; i++) bar([s * A[i][0], g0 + A[i][1], 0], [s * A[i + 1][0], g0 + A[i + 1][1], 0], 0.045 - i * 0.004, 0.041 - i * 0.004); lamp(s * 2.8, s * 3.45, g0 + H + 1.17); }
    w.addCircle(x, -y, 0.14);
  }
  // ---- 北側的直條欄杆：一片一片（兩公尺一片、片和片中間兩支柱子），有幾根被撞彎了
  const zc = C('#a4abae'), zd = shade(zc, 0.82), T = [0]; for (let i = 1; i < BARS.length; i++) T.push(T[i - 1] + Math.hypot(BARS[i][0] - BARS[i - 1][0], BARS[i][1] - BARS[i - 1][1]));
  for (let i = 0; i < BARS.length - 1; i++) { const a = BARS[i], b = BARS[i + 1], l = T[i + 1] - T[i], ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l, np = Math.max(1, Math.round(l / 2.05)), pl = l / np;
    for (let j = 0; j < np; j++) { const px = a[0] + ux * pl * j, py = a[1] + uy * pl * j, F = new Frame(px, -py, ux, -uy, uy, ux), g0 = lv(px, py), Q = K(px, py, 'prop'), n = N(px, py, 'prop'), x0 = 0.1, x1 = pl - 0.1;
      F.box(Q, -0.045, 0.045, g0 - 0.2, g0 + 1.24, -0.04, 0.04, zd, 'fblrt', 0); F.box(n, -0.11, 0.11, g0, g0 + 0.035, -0.09, 0.09, zd, 'fblrt', 0); if (i === BARS.length - 2 && j === np - 1) F.box(Q, pl - 0.045, pl + 0.045, g0 - 0.2, g0 + 1.24, -0.04, 0.04, zd, 'fblrt', 0);
      F.box(Q, x0, x1, g0 + 1.08, g0 + 1.14, -0.025, 0.025, zc, 'fbtlrd', 0); F.box(Q, x0, x1, g0 + 0.12, g0 + 0.17, -0.025, 0.025, zc, 'fbtlrd', 0); for (const x of [x0, x1 - 0.05]) F.box(Q, x, x + 0.05, g0 + 0.17, g0 + 1.08, -0.025, 0.025, zc, 'fblr', 0); for (const h of [0.3, 0.95]) F.box(n, 0.045, x0, g0 + h, g0 + h + 0.03, -0.012, 0.012, zd, 'fbtd', 0), F.box(n, x1, pl - 0.045, g0 + h, g0 + h + 0.03, -0.012, 0.012, zd, 'fbtd', 0);
      const nb = 14, bent = HASH(j + i * 9, 5) < 0.3; for (let k = 1; k < nb; k++) { const x = x0 + (x1 - x0) * k / nb, c = 0.9 + 0.2 * HASH(k + j * 13, 6), o = bent && k > 3 && k < 10 ? 0.09 * Math.sin((k - 3) / 7 * Math.PI) * (HASH(j, 8) < 0.5 ? 1 : -1) : 0;
        if (!o) F.box(n, x - 0.017, x + 0.017, g0 + 0.17, g0 + 1.08, -0.01, 0.01, zc, 'fblr', 0, c); else for (const [h0, h1, o0, o1] of [[0.17, 0.6, 0, o], [0.6, 1.08, o, 0]]) rod(n, F.p(x, g0 + h0, o0), F.p(x + o * 0.3, g0 + h1, o1), 0.017, 0.017, zc, { seg: 4, k: c }); } }
    w.addSeg(a[0], -a[1], b[0], -b[1], false, base - 1, base + 1.6); }
  // ---- 南側：禁止停車牌（藍底紅圈紅叉）、橘色三角錐、白樓門口的灰管扶手
  const red = C('#c8262b'), blue = C('#2456a8');
  for (const [x, y] of NO_STOP) { const g0 = lv(x, y), n = K(x, y, 'prop'), F = new Frame(x, -y, -1, 0, 0, -1);        // 牌面朝馬路（北）
    cyl(n, F, 0, 0, 0.032, 0.032, g0 - 0.1, g0 + 2.75, steel, { seg: 6, m: 0, top: true });
    const D = (r, z, c, sg = 20) => fan(n, Array.from({ length: sg }, (_, i) => { const a = TAU * i / sg; return F.p(Math.cos(a) * r, g0 + 2.42 + Math.sin(a) * r, z); }), c); D(0.31, 0.045, red); D(0.245, 0.058, blue);
    for (const s of [1, -1]) { const c = Math.SQRT1_2, P = [[-0.245, -0.032], [0.245, -0.032], [0.245, 0.032], [-0.245, 0.032]].map(([u, v]) => F.p((u - s * v) * c, g0 + 2.42 + (s * u + v) * c, s > 0 ? 0.071 : 0.084)); fan(n, P, red); }
    fan(n, Array.from({ length: 20 }, (_, i) => { const a = -TAU * i / 20; return F.p(Math.cos(a) * 0.31, g0 + 2.42 + Math.sin(a) * 0.31, 0.033); }), steel, 0.8); w.addCircle(x, -y, 0.08); }
  for (const [x, y] of CONES) { const g0 = lv(x, y), n = K(x, y, 'prop'), F = new Frame(x, -y, 0.96, 0.28, -0.28, 0.96), or = C('#ee5a22'); F.box(n, -0.2, 0.2, g0, g0 + 0.035, -0.2, 0.2, or, 'fblrt', 0);
    for (const [r0, r1, h0, h1, c] of [[0.14, 0.095, 0.035, 0.36, or], [0.095, 0.072, 0.36, 0.5, C('#f1efe8')], [0.072, 0.035, 0.5, 0.75, or]]) cyl(n, F, 0, 0, r0, r1, g0 + h0, g0 + h1, c, { seg: 10, m: 0, top: h1 > 0.7 }); w.addCircle(x, -y, 0.16); }
  { const a = [608.2, -305.35], b = [613.4, -306.15], l = Math.hypot(b[0] - a[0], b[1] - a[1]), P = (t, h) => V(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h), n = K(a[0], a[1], 'prop'), pc = C('#c3c7c8');
    for (const [p, q] of [[0, 0.47], [0.53, 1]]) { for (const h of [0.45, 0.9]) rod(n, P(p, h), P(q, h), 0.026, 0.026, pc, { seg: 5 }); for (const t of [p, q]) rod(n, P(t, -0.1), P(t, 0.92), 0.028, 0.028, pc, { seg: 5 }); } void l; w.addSeg(a[0], -a[1], b[0], -b[1], false, base - 1, base + 1.1); }
  // 這一段的人行道、停車場外面、島上：不要自動長護柱、花槽、路燈（街景都沒有）
  const ZN = [[[566, -279], [581, -282.5], [596, -285], [642, -291], [662, -294.5]], [[561, -304], [571, -302.5], [585, -302.6], [661, -314.4]]].concat([L]), ZW = [3.6, 2.3, 1.4];
  w.addKeepOut((x, z, r = 0) => { const y = -z; if (x < 555 || x > 775 || y > -274 || y < -356) return false; return ZN.some((P, k) => P.some((a, i) => { const b = P[i + 1]; if (!b) return false; const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < ZW[k] + r; })); });
}

export default function build(site, kit) {
  abellEast(site, kit);
  const w = kit.world, base = kit.baseY || 0, lv = (x, y) => (w.lvl ? w.lvl(x, -y) : 0) - base, V = (x, y, h) => [x, lv(x, y) + h, -y];
  const Q = site.K('prop'), n = site.N('prop'), bush = site.N('partsA'), G0 = new Frame(0, 0, 1, 0, 0, 1), su = partUV(PARTS.SHRUB);
  const core = C('#2c4a1c'), coreT = C('#3f6a26'), reds = [C('#e0402a'), C('#ee6a34'), C('#c92c22')];
  // ---------- 綠籬
  let id = 0;
  const block = (a, b, W, H, flower) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, k0 = ++id, P = (s, o, h) => V(a[0] + ux * s - uy * o, a[1] + uy * s + ux * o, h);
    const m = Math.max(2, Math.round(L / 0.55)), prof = [[-0.5, 0], [-0.52, 0.55], [-0.4, 0.93], [0, 1.02], [0.4, 0.93], [0.52, 0.55], [0.5, 0]];
    const ring = (i) => prof.map(([o, h], j) => { const e = i === 0 || i === m ? 0.82 : 1, r = 1 + 0.1 * (rnd(k0 * 7 + i, j) - 0.5); return P(L * i / m + (i === 0 ? 0.1 : i === m ? -0.1 : 0), o * W * e * r, h * H * (h ? e * 0.12 + 0.88 : 1) * r); });
    let A = ring(0); fan(Q, A, core, 0.8);
    for (let i = 1; i <= m; i++) { const D = ring(i); for (let j = 0; j < 6; j++) fan(Q, [A[j], D[j], D[j + 1], A[j + 1]], j === 2 || j === 3 ? coreT : core, 0.82 + 0.35 * rnd(k0 + i, j)); A = D; }
    fan(Q, A.slice().reverse(), core, 0.85);
    // 葉子：頂上一叢叢立著的小葉片，兩側一片片貼著牆面、上緣往外翹
    const top = Math.round(L * W * 9), side = Math.round(L * H * 9);
    for (let i = 0; i < top; i++) {
      const s = L * (0.03 + 0.94 * rnd(i, k0)), o = (rnd(i, k0 + 1) - 0.5) * W * 0.86, a0 = rnd(i, k0 + 3) * TAU, r = 0.24 + 0.08 * rnd(i, k0 + 4), hh = 0.3 + 0.1 * rnd(i, k0 + 5), c = Math.cos(a0) * r, d = Math.sin(a0) * r, h = H * (0.98 - 0.12 * Math.abs(o) / (W / 2)) - 0.1, k = 1.0 + 0.5 * rnd(i, k0 + 6);
      bush.quad(P(s - c, o - d, h), P(s + c, o + d, h), P(s + c, o + d, h + hh), P(s - c, o - d, h + hh), su, WHITE, [k * 0.7, k * 0.7, k, k], [0, 1, 0]);
    }
    for (const sd of [-1, 1]) for (let i = 0; i < side; i++) {
      const s = L * rnd(i, k0 + 20 + sd), h = H * (-0.06 + 0.86 * rnd(i, k0 + 21 + sd)), r = 0.2 + 0.09 * rnd(i, k0 + 22), hh = 0.34 + 0.12 * rnd(i, k0 + 23), o0 = sd * W * 0.53, o1 = sd * (W * 0.53 + 0.1 + 0.08 * rnd(i, k0 + 24)), k = 0.6 + 0.45 * rnd(i, k0 + 25) + 0.3 * h / H, q = [P(s - r, o0, h), P(s + r, o0, h), P(s + r, o1, h + hh), P(s - r, o1, h + hh)];
      bush.quad(...(sd < 0 ? q : [q[1], q[0], q[3], q[2]]), su, WHITE, [k * 0.75, k * 0.75, k, k], [-uy * sd * 0.8, 0.6, -ux * sd * 0.8]);
    }
    for (const e of [0, 1]) for (let i = 0; i < Math.round(W * H * 9); i++) { const s = e ? L - 0.06 : 0.06, x = e ? 0.1 : -0.1, o = (rnd(i, k0 + 30 + e) - 0.5) * W * 0.8, h = H * 0.8 * rnd(i, k0 + 31), r = 0.2, k = 1 + 0.5 * rnd(i, k0 + 32), q = [P(s, o - r, h), P(s, o + r, h), P(s + x, o + r, h + 0.36), P(s + x, o - r, h + 0.36)]; bush.quad(...(e ? q : [q[1], q[0], q[3], q[2]]), su, WHITE, [k * 0.75, k * 0.75, k, k], [ux * (e ? 1 : -1) * 0.8, 0.6, -uy * (e ? 1 : -1) * 0.8]); }
    if (flower) for (let i = 0; i < Math.round(L * W * 10); i++) {
      const s = L * (0.04 + 0.92 * rnd(i, k0 + 9)), q = rnd(i, k0 + 10) * 2 - 1, side = Math.abs(q) > 0.6, o = side ? Math.sign(q) * (W * 0.53 + 0.17) : q * W * 0.8, h = side ? H * (0.4 + 0.6 * rnd(i, k0 + 11)) : H * (1.12 + 0.12 * rnd(i, k0 + 13)), p = P(s, o, h), r = 0.055 + 0.035 * rnd(i, k0 + 12);
      ball(n, new Frame(p[0], p[2], 1, 0, 0, 1), 0, p[1], 0, r, r * 0.75, r, reds[i % 3], 5, 2);
    }
    w.addSeg(...([...P(0, 0, 0)].filter((_, i) => i !== 1)), ...([...P(L, 0, 0)].filter((_, i) => i !== 1)), false, base - 1, base + 1.4);
    for (let s = 0.4; s < L; s += 0.9) { const p = P(s, 0, 0); w.addCircle(p[0], p[2], W * 0.42); }
  };
  for (const [pts, W, H, fl] of HEDGE) for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 2.6));
    for (let j = 0; j < m; j++) { const t0 = j / m + 0.06 / L * (j > 0), t1 = (j + 1) / m - 0.06 / L * (j < m - 1); block([a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0], [a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1], W, H * (0.94 + 0.12 * rnd(i, j + 40)), fl); }
  }
  // ---------- 亂石板小路：一片一片不規則的石板，比草高兩公分
  const st = [C('#937b5f'), C('#9c8468'), C('#8a7358'), C('#a58c70'), C('#8f7a64')], F = site.K('lwall');
  PATHS.forEach(([pts, W], pi) => { for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, m = Math.max(1, Math.round(L / 0.55));
    for (let j = 0; j < m; j++) for (const s of [-1, 1]) {
      const s0 = L * j / m + 0.02, s1 = L * (j + 1) / m - 0.02, mid = (rnd(j + i * 9, pi) - 0.5) * W * 0.25, q = [[s0, s < 0 ? -W / 2 * (0.9 + 0.2 * rnd(j, i)) : mid + 0.02], [s1, s < 0 ? -W / 2 * (0.9 + 0.2 * rnd(j + 1, i)) : mid + 0.02], [s1, s < 0 ? mid - 0.02 : W / 2 * (0.9 + 0.2 * rnd(j, i + 5))], [s0, s < 0 ? mid - 0.02 : W / 2 * (0.9 + 0.2 * rnd(j + 1, i + 5))]].map(([u, o]) => V(a[0] + ux * u - uy * o, a[1] + uy * u + ux * o, 0.035));
      fan(F, q, st[(j * 3 + (s > 0) + i) % 5], 1.0 + 0.3 * rnd(j, s + 7));
    }
  } });
  // ---------- 欄杆
  const col = [C('#a3a9ab'), C('#4d3a30'), C('#44494c')];
  for (const [line, ci] of RAILS) for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), q = (t, h) => V(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, h), c = col[ci], m = Math.max(1, Math.round(L / 2.1));
    for (let j = 0; j < m; j++) for (const [h, r] of [[0.16, 0.022], [1.02, 0.03]]) rod(Q, q(j / m, h), q((j + 1) / m, h), r, r, c, { seg: 4 });
    for (let j = 0; j <= m; j++) if (j < m || i === line.length - 2) { const p = q(j / m, 0); G0.box(Q, p[0] - 0.04, p[0] + 0.04, p[1] - 0.3, p[1] + 1.1, p[2] - 0.04, p[2] + 0.04, shade(c, 0.85), 'fblrt', 0); }
    const nb = Math.round(L / 0.14); for (let j = 1; j < nb; j++) rod(n, q(j / nb, 0.17), q(j / nb, 1.01), 0.011, 0.011, c, { seg: 3 });
    w.addSeg(a[0], -a[1], b[0], -b[1], false, base - 1, base + 1.6);
  }
  // ---------- 過節的黃色彎竿（高 1.8 公尺）：竿頭掛紅燈籠，旁邊另外立一塊紅布條（藍邊、不寫字）
  for (const [x, y, a0] of ARCH) {
    const p = V(x, y, 0), F3 = new Frame(p[0], p[2], Math.cos(a0), Math.sin(a0), -Math.sin(a0), Math.cos(a0)), ye = C('#e2b01c'), red = C('#c8201e'), gd = C('#e8c050'), A = [[0, -0.2], [0, 0.95], [0.08, 1.35], [0.3, 1.65], [0.66, 1.8], [1.0, 1.72]];
    for (let i = 0; i < 5; i++) rod(Q, F3.p(A[i][0], p[1] + A[i][1], 0), F3.p(A[i + 1][0], p[1] + A[i + 1][1], 0), 0.028, 0.028, ye, { seg: 5 });
    ball(Q, F3, 1.0, p[1] + 1.5, 0, 0.15, 0.13, 0.15, red, 8, 5); cyl(n, F3, 1.0, 0, 0.06, 0.06, p[1] + 1.34, p[1] + 1.38, gd, { seg: 6, m: 0 }); cyl(n, F3, 1.0, 0, 0.018, 0.045, p[1] + 1.14, p[1] + 1.34, red, { seg: 5, m: 0 });
    const bx = -0.75; for (const s of [-1, 1]) rod(n, F3.p(bx + s * 0.17, p[1] - 0.1, 0), F3.p(bx + s * 0.17, p[1] + 1.62, 0), 0.012, 0.012, gd, { seg: 3 });
    box(Q, F3, bx - 0.175, bx + 0.175, p[1] + 0.22, p[1] + 1.57, -0.01, 0.01, C('#3a5fa0'), 'fblrt', 0); box(n, F3, bx - 0.145, bx + 0.145, p[1] + 0.26, p[1] + 1.53, -0.016, 0.016, red, 'fb', 0);
    w.addCircle(p[0], p[2], 0.1);
  }
  // ---------- 安全島上的雙臂路燈：深藍綠柱子、金色彎臂
  w.addKeepOut((x, z) => { const s = (x - 438) * 0.8944 + (z - 310.5) * 0.4472, d = (x - 438) * 0.4472 - (z - 310.5) * 0.8944; return s > -24 && s < 106 && d > -5.5 && d < 5.4; });   // Siam 門口的便道和路墩：不要自動長路燈、護柱
  for (const [x, y] of [[557.5, -371.0], [584.4, -376.9], [622, -381.9], [448.4, -319.25], [480.4, -335.4], [512.0, -351.8]]) { const p = V(x, y, 0), F2 = new Frame(p[0], p[2], 1, 0, 0, 1), navy = C('#25424a'), gold = C('#c9a43a');
    cyl(Q, F2, 0, 0, 0.16, 0.12, p[1] - 0.2, p[1] + 0.9, navy, { seg: 8, m: 0 }); cyl(Q, F2, 0, 0, 0.075, 0.055, p[1] + 0.9, p[1] + 8.2, navy, { seg: 7, m: 0 });
    for (const h of [0.92, 2.2]) cyl(Q, F2, 0, 0, 0.13, 0.13, p[1] + h, p[1] + h + 0.08, gold, { seg: 8, m: 0 });
    for (const s of [-1, 1]) { const A = [[0, 7.0], [0.35, 7.9], [0.95, 8.35], [1.7, 8.4]]; for (let i = 0; i < 3; i++) rod(Q, F2.p(s * A[i][0], p[1] + A[i][1], 0), F2.p(s * A[i + 1][0], p[1] + A[i + 1][1], 0), 0.035, 0.03, gold, { seg: 4 }); box(Q, F2, s * 1.6 - 0.32, s * 1.6 + 0.32, p[1] + 8.33, p[1] + 8.43, -0.13, 0.13, navy, 'fblrtd', 0); }
    w.addCircle(p[0], p[2], 0.2); }
}
