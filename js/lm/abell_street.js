// Abell 路口到貓柱的街道小物（主 agent 做；使用者 2026-12-28：「你這個柱子是不可能超過路墩的…而且要幫我種些草跟裝飾性的草叢」）：
// 貓柱安全島上修剪過的龍船花綠籬（紅花）、亂石板小路、分隔島的矮籬、雙臂路燈，和路口人行道邊的鐵欄杆。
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
  [[[559.4, -288.0], [560.2, -293.4]], 0.9, 0.5, 1],                                       // 路口的三角島
  [[[571, -282.8], [600, -287.7], [638, -292.0]], 0.7, 0.5, 0],                            // CIMB 停車場外面
  [[[567.6, -243], [566.6, -262]], 0.8, 0.6, 0],
];
// 壓花水泥小路（仿不規則石板）：中線、寬。從北邊尖角穿過台座東面，到東南邊的草地
const PATHS = [[[[549.9, -359.8], [550.9, -361.8], [552.2, -363.6], [553.4, -365.6], [554.0, -367.2], [555.2, -369.3], [557.0, -371.2]], 0.9]];
const ARCH = [[559.4, -371.6, 0.3], [554.6, -371.2, 2.8], [566.4, -374.2, 0.3], [575, -376.0, 0.3], [590.6, -378.0, 0.3], [597.4, -378.8, 2.8], [612, -380.9, 0.3]];   // 東, 北, 彎的方向
export const RAILS = [
  [[[484.5, -240.4], [497, -246], [512, -253.4], [526, -260.6], [533.5, -264.8], [540, -268]], 0],     // Tunku Abdul Rahman 北側，到 Chan Chin Ann 口
  [[[572, -284.0], [586, -286.4], [621, -289.9]], 0],                                       // Abell 北側（CIMB 停車場外）
  [[[539.6, -284.0], [543.8, -287.2], [547.3, -291.6]], 1], [[[547.6, -292.0], [549.8, -296.2], [551.0, -301], [550.5, -307]], 0], [[[550.3, -308.4], [549.6, -314], [548.9, -319.6]], 1], [[[547.9, -322.8], [546.7, -332], [545.8, -341.7], [545.0, -345.6]], 0],   // Chan Chin Ann 西側：褐、灰、褐、灰
  [[[563.3, -305.6], [562.5, -309.8]], 0], [[[562.0, -314], [561.1, -325.6], [559.9, -333.6], [559.2, -338]], 0], [[[558.8, -340], [558.3, -345.6]], 2], [[[558.1, -347.6], [557.7, -352.6]], 2],   // 東側：AmLife 前面一個行人缺口，後巷口封住；加帛旅社外面是黑灰色
];

export default function build(site, kit) {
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
  for (const [x, y] of [[557.5, -371.0], [584.4, -376.9], [622, -381.9]]) { const p = V(x, y, 0), F2 = new Frame(p[0], p[2], 1, 0, 0, 1), navy = C('#25424a'), gold = C('#c9a43a');
    cyl(Q, F2, 0, 0, 0.16, 0.12, p[1] - 0.2, p[1] + 0.9, navy, { seg: 8, m: 0 }); cyl(Q, F2, 0, 0, 0.075, 0.055, p[1] + 0.9, p[1] + 8.2, navy, { seg: 7, m: 0 });
    for (const h of [0.92, 2.2]) cyl(Q, F2, 0, 0, 0.13, 0.13, p[1] + h, p[1] + h + 0.08, gold, { seg: 8, m: 0 });
    for (const s of [-1, 1]) { const A = [[0, 7.0], [0.35, 7.9], [0.95, 8.35], [1.7, 8.4]]; for (let i = 0; i < 3; i++) rod(Q, F2.p(s * A[i][0], p[1] + A[i][1], 0), F2.p(s * A[i + 1][0], p[1] + A[i + 1][1], 0), 0.035, 0.03, gold, { seg: 4 }); box(Q, F2, s * 1.6 - 0.32, s * 1.6 + 0.32, p[1] + 8.33, p[1] + 8.43, -0.13, 0.13, navy, 'fblrtd', 0); }
    w.addCircle(p[0], p[2], 0.2); }
}
