// 砂拉越廣場（Sarawak Plaza）門口那一排（第 52 版，照 2026-02 街景和衛星圖）：白色花台和草、機車前面的台階、KFC 的白色帳篷頂（一直都在的，不是過年的）、
// 深色雨棚、米色遮陽帆、轉角的 Pizza Hut（木平台、黑欄杆、落地玻璃）、紅郵筒、路口的直立招牌；西邊車道中間的黑白路緣。店名只寫字，不畫商標。座標直接用資料座標。
import { C, paint, shade, fan, panel, cyl, rod, sheet, Frame } from '../lmkit.js';
import { ground } from './bazaar_median.js';

export default function build(site, kit) {
  const { w, lv, K, N, at } = ground(kit), W1 = paint('#eceae4', 1.4), white = C('#f3f1ea');
  const rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 9.1) * 43758.5453; return v - Math.floor(v); };
  // 沿著 a → b 的座標框：x 往右、z 往外（站在馬路上看，a 在左邊）
  const along = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; return { l, F: new Frame(a[0], -a[1], tx, -ty, ty, tx) }; };
  const text = (wd, h, bg, list, px = 50) => kit.art(wd * px, h * px, (g, X, Y) => { g.fillStyle = bg; g.fillRect(0, 0, X, Y); g.textAlign = 'center'; g.textBaseline = 'middle'; for (const [s, x, y, z, c, f = '900 {}px Arial, Helvetica, sans-serif'] of list) { let e = z * Y; do { g.font = f.replace('{}', e); e -= 0.5; } while (e > 4 && g.measureText(s).width > X * 0.92); g.fillStyle = c; g.fillText(s, X * x, Y * y); } });
  const one = { r: 1, g: 1, b: 1 };
  const shrub = (x, y, h, r, cs, n = 30) => { const A = K(x, y, 'awn'), F = at(x, y); for (let j = 0; j < n; j++) { const a = j * 2.4, e = Math.sqrt((j + 0.5) / n), R = r * e, Y = h + r * 1.1 * (1 - e * e * 0.8) * (0.5 + 0.6 * rnd(j, x)), q = 0.15; fan(A, [F.p(Math.cos(a) * R - Math.sin(a) * q, Y - 0.06, Math.sin(a) * R + Math.cos(a) * q), F.p(Math.cos(a) * (R + q), Y - 0.1 + 0.14 * rnd(j, y), Math.sin(a) * (R + q)), F.p(Math.cos(a) * R + Math.sin(a) * q, Y - 0.06, Math.sin(a) * R - Math.cos(a) * q), F.p(Math.cos(a) * R * 0.8, Y + 0.1, Math.sin(a) * R * 0.8)], C(cs[j % cs.length]), 0.72 + 0.45 * rnd(j, 3)); } };

  // ---- 花台：白色矮牆、裡面是草和一叢叢矮灌木
  for (const [a, b, id] of [[[421.6, -202.6], [444.3, -215.2], 1], [[449.8, -217.8], [466.6, -226.4], 2]]) { const { l, F } = along(a, b), g = lv((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), Q = K(a[0], a[1], 'lwall'); F.box(Q, 0, l, g - 0.1, g + 0.62, -0.18, 0, W1, 'fblrt', 0); F.box(Q, 0, l, g - 0.1, g + 0.5, -1.7, -1.55, W1, 'fblrt', 0); for (const x of [0, l - 0.15]) F.box(Q, x, x + 0.15, g - 0.1, g + 0.6, -1.6, -0.1, W1, 'fblrt', 0);
    fan(K(a[0], a[1], 'awn'), [F.p(0.1, g + 0.46, -0.15), F.p(l - 0.1, g + 0.46, -0.15), F.p(l - 0.1, g + 0.46, -1.58), F.p(0.1, g + 0.46, -1.58)], C('#6f9a42'), 0.9); for (let i = 0; i < l / 1.9; i++) { const p = F.p(1 + i * 1.9, 0, -0.85); shrub(p[0], -p[2], g + 0.45, 0.34 + 0.16 * rnd(i, id), ['#4f8a38', '#6a9d44', '#87ad4c']); }
    const p = F.p(0, 0, -0.8), q = F.p(l, 0, -0.8); w.addSeg(p[0], p[2], q[0], q[2], true); }

  // ---- KFC：白色的張力帳篷頂，中間一根桿子撐高，上面掛招牌
  { const u = [0.865, -0.5], n = [-0.5, -0.865], c = [457.6, -219.6], g = lv(...c), P = (s, t, h) => [c[0] + u[0] * s + n[0] * t, g + h, -(c[1] + u[1] * s + n[1] * t)], A = K(...c, 'awn'), Q = K(...c, 'prop');
    const rim = []; for (const [s, t] of [[-6.6, -3.9], [0, -3.3], [6.6, -3.9], [5.7, 0], [6.6, 3.9], [0, 3.3], [-6.6, 3.9], [-5.7, 0]]) rim.push([s, t, Math.abs(s) > 6 ? 2.75 : 3.15]);
    const M = 6, R = (i, j) => { const e = rim[i % 8], f = j / M; return P(e[0] * f, e[1] * f, e[2] + (6.0 - e[2]) * (1 - f) ** 2.1); };
    for (let i = 0; i < 8; i++) for (let j = 0; j < M; j++) { const q = [R(i, j + 1), R(i + 1, j + 1), R(i + 1, j), R(i, j)]; fan(A, j ? q : q.slice(0, 3), white, 0.9 + 0.13 * Math.cos(i * 0.9)); }
    for (const i of [0, 2, 4, 6]) { const e = rim[i]; rod(Q, P(e[0] * 1.02, e[1] * 1.02, 0), P(e[0], e[1], e[2]), 0.06, 0.06, C('#b9bcbc'), { seg: 6 }); const p = P(e[0], e[1], 0); w.addCircle(p[0], p[2], 0.14); }
    rod(Q, P(0, 0, 0), P(0, 0, 8.2), 0.09, 0.07, C('#4a4d50'), { seg: 7 }); { const p = P(0, 0, 0); w.addCircle(p[0], p[2], 0.2); }
    const { F } = along([c[0] - u[0], c[1] - u[1]], [c[0] + u[0], c[1] + u[1]]), uv = text(1.7, 2.1, '#c8202c', [['KFC', 0.5, 0.52, 0.42, '#ffffff']]); F.box(Q, 0.15, 1.85, g + 6.1, g + 8.2, -0.1, 0.1, C('#c8202c'), 'lrtd', 0); panel(K(...c, 'lsign'), F, 0.15, 1.85, g + 6.1, g + 8.2, 0.11, uv); panel(K(...c, 'lsign'), new Frame(c[0] + u[0], -(c[1] + u[1]), -F.tx, -F.tz, -F.nx, -F.nz), 0.15, 1.85, g + 6.1, g + 8.2, 0.11, uv);
    // 底下：深色地磚、桌椅、點餐的吧台；靠牆一條深色雨棚
    fan(K(...c, 'prop'), [P(-6.4, 3.4, 0.05), P(6.4, 3.4, 0.05), P(6.4, -6.5, 0.05), P(-6.4, -6.5, 0.05)], C('#7a716a'), 1);
    for (const [s, t] of [[-4, 1], [-1.6, 1.4], [1.8, 1.2], [4.2, 0.6], [-3, -2], [3, -2]]) { const p = P(s, t, 0), T = new Frame(p[0], p[2], 1, 0, 0, 1), q = N(...c, 'prop'); cyl(q, T, 0, 0, 0.05, 0.05, g, g + 0.72, C('#3a3c3e'), { seg: 5, m: 0 }); cyl(q, T, 0, 0, 0.45, 0.45, g + 0.72, g + 0.77, C('#d9d3c6'), { seg: 10, m: 0, top: true }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + s, X = Math.cos(a) * 0.72, Z = Math.sin(a) * 0.72; T.box(q, X - 0.2, X + 0.2, g, g + 0.45, Z - 0.2, Z + 0.2, C('#b5302c'), 'fblrt', 0); } w.addCircle(p[0], p[2], 0.5); }
    const e = [P(-6.6, -4.2, 2.7), P(6.6, -4.2, 2.7), P(6.6, -6.6, 3.5), P(-6.6, -6.6, 3.5)]; sheet(A, e, C('#3f4347')); }

  // ---- 轉角的米色遮陽帆
  { const g = lv(475, -220), S = [[470.5, -214.8, 3.4], [480.6, -213.6, 4.0], [477.2, -225.6, 3.1]], A = K(475, -220, 'awn'); sheet(A, S.map(([x, y, h]) => [x, g + h, -y]).reverse(), C('#cdb48c')); for (const [x, y, h] of S) { rod(K(x, y, 'prop'), [x, lv(x, y), -y], [x, g + h + 0.15, -y], 0.06, 0.05, C('#8f9294'), { seg: 6 }); w.addCircle(x, -y, 0.13); } }

  // ---- Pizza Hut：墊高的木平台、黑欄杆、落地玻璃、平的雨遮
  { const { l, F } = along([481.6, -213.6], [493.8, -209.4]), g = lv(488, -212), Q = K(488, -212, 'prop'), W = K(488, -212, 'lwall'), GL = K(488, -212, 'glass'), q = N(488, -212, 'prop'), dk = C('#2b2c2e');
    F.box(W, 0, l, g - 0.1, g + 0.55, -3.6, 1.6, paint('#8d9093', 1.2), 'flr', 0); F.box(Q, 0, l, g + 0.5, g + 0.6, -3.6, 1.6, C('#8a6a4c'), 't', 0); for (let i = 0; i < 30; i++) F.box(q, i * l / 30, i * l / 30 + 0.04, g + 0.05, g + 0.5, 1.6, 1.64, C('#6a6d70'), 'f', 0);
    F.box(Q, 0, l, g + 0.6, g + 3.5, -3.6, 0, C('#3a3330'), 'flr', 0); for (let i = 0; i < 7; i++) panel(GL, F, 0.15 + i * (l - 0.2) / 7, 0.1 + (i + 1) * (l - 0.2) / 7 - 0.08, g + 0.75, g + 3.1, 0.02, null, C('#55636a'), 0.9 + 0.2 * rnd(i, 1));
    F.box(W, -0.3, l + 0.3, g + 3.5, g + 3.85, -3.6, 1.9, paint('#d9d9d6', 1.3), 'flrtd', 0); F.box(Q, 1.2, l - 1.2, g + 3.85, g + 4.9, -0.3, 0.1, dk, 'flrtb', 0); panel(K(488, -212, 'lsign'), F, 1.2, l - 1.2, g + 3.85, g + 4.9, 0.11, text(l - 2.4, 1.05, '#2b2c2e', [['Pizza Hut', 0.5, 0.52, 0.78, '#f4f2ee', 'italic 700 {}px Georgia, serif']]));
    for (let i = 0; i <= 24; i++) F.box(q, i * l / 24 - 0.012, i * l / 24 + 0.012, g + 0.6, g + 1.5, 1.5, 1.53, dk, 'flr', 0); F.box(Q, 0, l, g + 1.48, g + 1.54, 1.48, 1.55, dk, 'fbtd', 0); for (const x of [0.1, l / 2, l - 0.1]) F.box(Q, x - 0.06, x + 0.06, g + 0.6, g + 3.5, 1.4, 1.52, dk, 'fblr', 0);
    const c = [[0, 1.6], [l, 1.6], [l, -3.6], [0, -3.6]].map(([x, z]) => F.p(x, 0, z)); for (let i = 0; i < 4; i++) w.addSeg(c[i][0], c[i][2], c[(i + 1) % 4][0], c[(i + 1) % 4][2], true); }

  // ---- 直立招牌、郵筒
  { const x = 469.2, y = -226.8, g = lv(x, y), F = new Frame(x, -y, 0.865, 0.5, -0.5, 0.865), Q = K(x, y, 'prop'); F.box(Q, -0.12, 0.12, g, g + 5.4, -0.12, 0.12, C('#3a3c3e'), 'fblr', 0); F.box(Q, -0.9, 0.9, g + 3.1, g + 5.6, -0.16, 0.16, C('#b3202c'), 'lrtd', 0); const uv = text(1.8, 2.5, '#b3202c', [['Pizza', 0.5, 0.36, 0.27, '#ffffff', 'italic 700 {}px Georgia, serif'], ['Hut', 0.5, 0.62, 0.27, '#ffffff', 'italic 700 {}px Georgia, serif']]); panel(K(x, y, 'lsign'), F, -0.9, 0.9, g + 3.1, g + 5.6, 0.17, uv); panel(K(x, y, 'lsign'), new Frame(x, -y, -0.865, -0.5, 0.5, -0.865), -0.9, 0.9, g + 3.1, g + 5.6, 0.17, uv); w.addCircle(x, -y, 0.2); }
  { const x = 477.6, y = -231.9, g = lv(x, y), F = at(x, y), Q = K(x, y, 'prop'), r = C('#c8281e'); cyl(Q, F, 0, 0, 0.28, 0.28, g, g + 1.25, r, { seg: 12, m: 0 }); cyl(Q, F, 0, 0, 0.32, 0.32, g + 1.25, g + 1.33, shade(r, 0.9), { seg: 12, m: 0 }); cyl(Q, F, 0, 0, 0.32, 0.05, g + 1.33, g + 1.52, r, { seg: 12, m: 0 }); F.box(N(x, y, 'prop'), -0.14, 0.14, g + 1.0, g + 1.06, 0.2, 0.29, C('#1c1d1e'), 'fblrt', 0); w.addCircle(x, -y, 0.34); }

  // ---- 西邊車道中間：黑白相間的路緣
  { const L = [[406.3, -175], [409.2, -183], [411.6, -190.5], [413.6, -196.5], [414.6, -199.5]]; let k = 0; for (let i = 0; i + 1 < L.length; i++) { const { l, F } = along(L[i], L[i + 1]), m = Math.round(l / 1.1); for (let j = 0; j < m; j++, k++) { const p = F.p((j + 0.5) * l / m, 0, 0), g = lv(p[0], -p[2]); F.box(K(p[0], -p[2], 'lwall'), j * l / m, (j + 1) * l / m, g - 0.05, g + 0.17, -0.16, 0.16, k % 2 ? paint('#2c2e30', 1.1) : W1, 'fblrt', 0); } const a = F.p(0, 0, 0), b = F.p(l, 0, 0); w.addSeg(a[0], a[2], b[0], b[2], false); } }
}
