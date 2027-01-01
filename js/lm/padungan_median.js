// 浮羅岸路中間（第 50 版）：警局前到牌坊那一條分隔島。修剪過的龍船花矮籬、圓灌木、黃綠長葉草、深藍金環的雙臂路燈、電箱、鐵籠地燈，
// 兩座紅磚斑馬道（中間一排彩色小柱子）、路面的 SLOW 和箭頭、停車格。大雨樹在 tools/build_outer.py（跟其他樹一起畫）。
// 位置：2026-02 街景十二個鏡頭投影到地面、跟衛星圖對過。Z(排, s, t)：沿著北側店面走 s 公尺（往東）、往馬路 t 公尺；分隔島是 t 8.7～11.5。
// 過年的布置（燈籠、紅布條、黃色彎燈、棚子、貓臉燈飾）不做。
import { canvasTexture, mat } from '../util.js';
import { HUMPS, humpST } from '../humps.js';
import { plants } from './padungan_garden.js';
const THREE = window.THREE;
const ROW = { N5: [751.7, -445.75, 778.8, -485.35], N6: [782.2, -490.9, 815.6, -526.1], N4: [820.9, -530.5, 859.1, -562.0], N3: [863.5, -565.57, 902.4, -595.98], N2: [907.6, -600.9, 946.5, -625.1], N1: [953.3, -627.6, 989.2, -646.5] };
const Z = (r, s, t) => { if (Array.isArray(r)) return [r[0], r[1]]; const [x0, y0, x1, y1] = ROW[r], l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, v = (y1 - y0) / l; return [x0 + u * s + v * t, y0 + v * s - u * t]; };
const ANG = (r) => { if (Array.isArray(r)) return r[2]; const [x0, y0, x1, y1] = ROW[r]; return Math.atan2(y1 - y0, x1 - x0); };

// ---------------------------------------------------------------- 往西那一段（第 51 版）
ROW.X = [621.6, -380.6, 630.9, -381.95];            // 路口的紅磚斑馬道：沿北側車道的內緣量
ROW.WN = [657, -381.5, 687, -386.3]; ROW.WS = [630.2, -394.7, 665.6, -399.8];
const LW = [[728.6, -429.6, -0.97], [705.2, -400.6, -0.75], [678.0, -391.0, -0.19], [652.6, -386.9, -0.145]].map((q) => [q, 0, 0]);
function greens({ hedge, bush, grass, cage, mound, ix, green, yel }) {
  hedge(736.3, -439.5, 734.1, -436.2, 1.4, 1.15, { ...ix, bloom: 12 }); hedge(731.75, -432.7, 730.25, -430.6, 1.3, 1.0, ix); hedge(719.9, -415.9, 718.6, -414.0, 1.7, 1.0, ix); bush(721.6, -418.6, 0.8, 1.05, ix); bush(716.9, -411.9, 0.65, 0.95, ix); hedge(725.8, -424.1, 724.6, -422.3, 1.15, 0.8, green);
  const row = (x0, y0, x1, y1, w = 0.9) => { const l = Math.hypot(x1 - x0, y1 - y0), u = (x1 - x0) / l, v = (y1 - y0) / l; for (let s = 0, i = 0; s < l; s += 0.5, i++) for (const d of [-0.6, 0, 0.6]) grass(x0 + u * s - v * d * w + ((i * 7) % 5 - 2) * 0.05, y0 + v * s + u * d * w + ((i * 3) % 5 - 2) * 0.05, 0.6 + ((i * 3) % 4) * 0.06); };
  row(727.4, -426.6, 725.9, -424.9, 0.8); row(704.4, -399.9, 701.6, -398.0); row(698.5, -396.5, 693.6, -394.5);
  for (const [x0, y0, x1, y1] of [[679.9, -391.5, 681.4, -391.9], [676.3, -390.3, 675.3, -390.1], [671.0, -389.4, 668.2, -388.9], [661.0, -388.0, 659.6, -387.8], [655.6, -387.2, 654.0, -386.95], [645.5, -385.8, 643.9, -385.6], [642.2, -385.35, 640.6, -385.1], [634.6, -384.25, 632.6, -383.95]]) hedge(x0, y0, x1, y1, 1.6, 1.0, ix);
  cage(734.0, -436.9, -0.97, 0.28); cage(710.0, -404.7, -0.7, 0.28); cage(688.6, -393.4, -0.35, 0.28); cage(663.5, -388.4, -0.14, 0.28); for (const [x, y] of [[732.4, -434.4], [712.3, -405.6], [700.1, -398.2], [686, -392.4], [673.4, -389.9], [657.5, -387.6], [648.5, -386.4], [636.6, -384.3]]) mound(x, y, 0.75); void yel;
}
function whites(line, arrow) {
  for (const s of [-0.25, 9.55]) { line('X', s, -5.5, s, 0.9, 0.22); line('X', s, 5.1, s, 10.5, 0.22); }
  arrow('X', 23.5, -1.6, 1); arrow('X', 52, -1.6, 1);
}

// 第 51 版：警局往西到路口那一段（west = true）：位置直接用資料座標 [x, y, 方向]，路緣在 tools/padungan_w.py
export function buildMedian(scene, world, west = false) {
  const K = plants(world), { at, C, bush, hedge, lathe, tube, box, mound, cage, grass, S, L } = K;
  // ================================================================ 植物
  const RED = C(0xe2431c), ix = { col: C(0x2a4717), col2: C(0x5a7a26), leaf: 46, size: 0.125, bloom: 5, br: 0.055, bcol: RED, amp: 0.15, step: 0.38, round: 0.26 }, green = { col: C(0x2f531c), col2: C(0x5c8a2e), leaf: 60, size: 0.135 }, dark = { col: C(0x3a2228), col2: C(0x5c3438), leaf: 60, size: 0.16, amp: 0.3 }, yel = { col: C(0x6a7a1c), col2: C(0xa8b43a), leaf: 70, size: 0.13, amp: 0.2 };
  const H = (r, s0, s1, t = 10.1, w = 1.5, h = 0.95, o = ix) => hedge(...Z(r, s0, t), ...Z(r, s1, t), w, h, o), B = (r, s, t = 10, rad = 0.6, h = 1.0, o = green) => bush(...Z(r, s, t), rad, h, o), G = (r, s0, s1, t = 10.5, w = 0.9) => { for (let s = s0, i = 0; s < s1; s += 0.52, i++) for (const d of [-0.5, 0.5]) grass(...Z(r, s + (i % 3) * 0.1, t + d * w + ((i * 7) % 5 - 2) * 0.05), 0.72 + ((i * 3) % 4) * 0.07); };
  if (!west) {
  H('N5', 20.6, 23.6); H('N5', 24.1, 28.4, 10.1, 1.6, 1.0); G('N5', 29.4, 34.0, 10.1, 1.3); B('N5', 36.7, 9.8, 0.55, 1.0, { ...green, leaf: 34, amp: 0.4 });
  H('N6', 15.4, 17.3, 10.0, 1.7, 1.05); G('N6', 17.9, 19.6); H('N6', 24.4, 27.2, 10.1, 1.5, 0.95); G('N6', 27.8, 30.2); H('N6', 31.0, 33.6); H('N6', 36.5, 39.5, 10.1, 1.4, 0.9); G('N6', 40.2, 42.2); B('N6', 44.2, 9.8, 0.95, 1.35); 
  B('N4', -2.6, 9.9, 0.75, 1.25); B('N4', 4.0, 10, 0.7, 1.1); H('N4', 8.0, 11.5, 10.1, 1.4, 0.85); B('N4', 31.0, 10.2, 0.35, 0.8, { ...green, leaf: 30, amp: 0.4 }); H('N4', 46.3, 52.0, 10.1, 1.9, 1.15, { ...ix, bloom: 3 });
  G('N3', -0.6, 0.7, 10.2, 1.4); B('N3', 11.0, 10.4, 0.6, 0.75, { ...ix, leaf: 60 }); B('N3', 12.4, 10.0, 0.6, 1.5, dark); H('N3', 27.3, 30.9, 10.3, 1.5, 1.0); H('N3', 31.5, 33.7, 10.2, 1.5, 0.95); H('N3', 41.0, 43.0, 10.2, 1.3, 0.8); B('N3', 44.4, 10.6, 0.6, 0.85, ix); H('N3', 46.3, 51.6, 10.0, 1.8, 1.0);
  B('N2', -0.4, 10.6, 0.6, 1.0, dark); H('N2', 15.5, 18.8, 10.5, 1.5, 1.0); H('N2', 23.5, 26.3, 10.5, 1.5, 1.0); H('N2', 27.4, 30.0, 10.5, 1.4, 0.95); G('N2', 31.0, 34.0, 10.6, 1.0); B('N2', 45.7, 10.3, 0.55, 1.05);
  B('N1', 2.3, 10.4, 0.5, 0.95); G('N1', 5.6, 9.6, 10.8, 1.0); H('N1', 9.6, 12.6, 10.6, 1.4, 0.95, { ...ix, bloom: 12 }); B('N1', 13.3, 11.0, 0.4, 0.75, yel); B('N1', 17.6, 10.5, 0.7, 1.05); B('N1', 24.3, 10.5, 0.7, 1.05);
  { const [e, n] = Z('N2', 49.2, 10.4), y = at(e, n); tube([[e, y - 0.05, -n], [e + 0.02, y + 0.42, -n]], [0.3, 0.24], C(0x4a3c2e), 9); mound(e, n, 0.5); world.addCircle(e, -n, 0.3); }      // 鋸掉的樹頭
  for (const [r, s, t] of [['N4', 27.5, 10.9], ['N4', 46.0 - 0.7, 11.0], ['N3', 17.4, 9.4], ['N2', 10.5, 9.7], ['N2', 14.6, 11.2]]) cage(...Z(r, s, t), ANG(r), 0.28);
  }

  if (west) greens({ hedge, bush, grass, cage, mound, ix, green, yel });

  // ================================================================ 電箱（灰色兩扇門、水泥座、水泥蓋）、高的鐵燈桿、彩色小柱子
  const cab = (r, s, t, w, d, h, c) => { const [e, n] = Z(r, s, t), a = ANG(r), y = at(e, n), co = Math.cos(a), si = Math.sin(a), P = (u, v) => [e + u * co - v * si, n + u * si + v * co]; box(e, n, y - 0.05, y + 0.14, w / 2 + 0.06, d / 2 + 0.06, a, C(0x77736a)); box(e, n, y + 0.14, y + h, w / 2, d / 2, a, c); box(e, n, y + h, y + h + 0.1, w / 2 + 0.07, d / 2 + 0.07, a, C(0x6a655a)); for (const v of [-1, 1]) { box(...P(0, v * (d / 2 + 0.004)), y + 0.2, y + h - 0.06, 0.008, 0.008, a, C(0x55585a)); for (let i = -3; i <= 3; i++) box(...P(i * w / 8, v * (d / 2 + 0.004)), y + 0.2, y + 0.3, 0.05, 0.006, a, C(0x6a6d6c)); box(...P(0.1, v * (d / 2 + 0.01)), y + h * 0.55, y + h * 0.63, 0.02, 0.014, a, C(0x33363a)); } const q = [P(-w / 2, -d / 2), P(w / 2, -d / 2), P(w / 2, d / 2), P(-w / 2, d / 2)]; for (let i = 0; i < 4; i++) world.addSeg(q[i][0], -q[i][1], q[(i + 1) % 4][0], -q[(i + 1) % 4][1]); };
  if (!west) cab('N3', 24.6, 10.1, 1.75, 0.75, 1.5, C(0xa9b0a8));
  if (!west) { const [e, n] = Z('N4', -0.6, 10.4), y = at(e, n), a = ANG('N4'), GR = C(0x9aa0a2); lathe(e, n, [[0.24, -0.03], [0.24, 0.1], [0.12, 0.12], [0.1, 4], [0.075, 9.2], [0, 9.2]], 9, GR); cab('N4', 0.5, 10.4, 0.6, 0.4, 1.3, C(0xb9bdb8)); const s = Math.sin(a), c = Math.cos(a); tube([[e, y + 9.1, -n], [e + s * 0.9, y + 9.5, -(n - c * 0.9)], [e + s * 2.0, y + 9.6, -(n - c * 2.0)]], [0.05, 0.045, 0.04], GR, 6); box(e + s * 2.2, n - c * 2.2, y + 9.52, y + 9.62, 0.12, 0.32, a, C(0x55585a)); world.addCircle(e, -n, 0.16); }
  const post = (r, s, t, c, pot = 0xc08a4a) => { const [e, n] = Z(r, s, t), y = at(e, n), a = ANG(r), k = C(c), dk = k.map((v) => v * 0.6), G2 = C(0xb99a4a); box(e, n, y - 0.03, y + 0.07, 0.16, 0.16, a, dk); box(e, n, y + 0.07, y + 0.78, 0.125, 0.125, a, k); for (const u of [-1, 1]) for (const v of [0.18, 0.62]) { box(e + Math.cos(a) * 0.126 * u, n + Math.sin(a) * 0.126 * u, y + v, y + v + 0.04, 0.006, 0.09, a, G2); box(e - Math.sin(a) * 0.126 * u, n + Math.cos(a) * 0.126 * u, y + v, y + v + 0.04, 0.09, 0.006, a, G2); } box(e, n, y + 0.78, y + 0.84, 0.15, 0.15, a, dk); lathe(e, n, [[0.085, 0.84], [0.11, 1.04], [0.12, 1.06], [0.09, 1.05], [0, 1.03]], 9, C(pot)); for (let i = 0; i < 9; i++) K.blade([e, y + 1.03, -n], i * 2.4 + s, 0.26, 0.012, 1.25, 0.5, C(0x3f6a2c), C(0x86a04a), 3); world.addCircle(e, -n, 0.16); };
  if (!west) {
  [0x6f9fc8, 0x9a82c0, 0x3f9a5a, 0xc8404c, 0x9a7a34].forEach((c, i) => post('N5', 10.2 + i * 1.12, 9.1, c)); [0x4f9a5a, 0x7a9ab0, 0xc8505a, 0x3f8a8a, 0xb08a3a, 0x6f5a9a].forEach((c, i) => post('N3', 2.3 + i * 1.18, 9.1, c, [0xc08a4a, 0xa8583a][i % 2]));
  [0x3f8a8a, 0xc8505a, 0x6f9fc8, 0xb08a3a].forEach((c, i) => post('N3', 2.8 + i * 1.6, 11.3, c, 0xa8583a)); [0xb08a3a, 0x3f8a8a, 0xc8505a, 0x6f5a9a].forEach((c, i) => post('N5', 10.6 + i * 1.4, 11.3, c, 0xa8583a));
  }

  if (west) { for (const [q, w, d, h] of [[[727.3, -428.0, -0.97], 0.6, 0.45, 1.5], [[706.6, -401.9, -0.72], 0.75, 0.5, 1.5]]) cab(q, 0, 0, w, d, h, C(0xa9b0a8)); for (const [s, c, pot] of [[0.75, 0xb8803c, 0xb8703a], [2.35, 0x5f8296, 0x7fa9c0], [3.95, 0x2f8a6a, 0x3f9a7a], [7.9, 0xc04a5c, 0xc8606c]]) post('X', s, 1.7, c, pot); }   // 街景：只有一排四根，站在分隔島的正中線上（第 53 版：以前多了一排在車道中間）

  // ================================================================ 深藍色雙臂路燈：八角燈座、金環、兩邊平的燈頭和金色弧形撐條
  const NV = C(0x121d3a), GD = C(0xc89a3c), HD = C(0x3a3d42), LENS = [1.05, 1.05, 1.0];
  const lamp = (r, s, t) => { const [e, n] = Z(r, s, t), y = at(e, n), a = ANG(r) + Math.PI / 2, co = Math.cos(a), si = Math.sin(a), P = (u, h) => [e + co * u, y + h, -(n + si * u)];
    lathe(e, n, [[0.25, -0.03, 0.8], [0.25, 0.06, 1], [0.19, 0.1, 1]], 8, GD); lathe(e, n, [[0.19, 0.1, 1], [0.165, 0.2, 1], [0.15, 1.0, 1]], 8, NV); lathe(e, n, [[0.15, 1.0, 1], [0.185, 1.04, 1.1], [0.185, 1.1, 1.1], [0.11, 1.16, 1]], 8, GD); lathe(e, n, [[0.085, 1.14, 1], [0.08, 3.4, 1]], 8, NV); lathe(e, n, [[0.08, 3.38, 1], [0.13, 3.42, 1.1], [0.13, 3.5, 1.1], [0.08, 3.56, 1]], 8, GD); lathe(e, n, [[0.078, 3.5, 1], [0.06, 7.7, 1], [0, 7.72, 1]], 8, NV); lathe(e, n, [[0.062, 6.3, 1], [0.1, 6.34, 1.1], [0.062, 6.42, 1]], 8, GD);
    for (let i = 0; i < 8; i++) { const q = (i + 0.5) * Math.PI / 4; box(e + Math.cos(q) * 0.157, n + Math.sin(q) * 0.157, y + 0.24, y + 0.94, 0.008, 0.008, 0, GD); }
    tube([P(-1.55, 7.62), P(1.55, 7.62)], [0.04, 0.04], NV, 6); for (const k of [-1, 1]) { const m = 7; tube(Array.from({ length: m + 1 }, (_, i) => { const b = i / m * Math.PI / 2; return P(k * (0.06 + 0.8 * (1 - Math.cos(b))), 6.4 + 1.18 * Math.sin(b)); }), Array(m + 1).fill(0.024), GD, 5, false); box(e + co * 1.72 * k, n + si * 1.72 * k, y + 7.58, y + 7.68, 0.34, 0.13, a, HD); box(e + co * 1.74 * k, n + si * 1.74 * k, y + 7.565, y + 7.58, 0.26, 0.1, a, LENS); }
    world.addCircle(e, -n, 0.24); };
  for (const q of west ? LW : [['N5', 43.5, 10], ['N6', 28.9, 10], ['N4', 14.5, 10], ['N4', 29.7, 10.2], ['N3', 3.9, 10.1], ['N3', 37.5, 10.2], ['N2', 36.1, 10.3], ['N1', 20.7, 10.4]]) lamp(...q);

  // ================================================================ 紅磚斑馬道：一張 3.6 公尺的花磚（褐磚、灰藍色的大方框、中間淺灰的方塊）
  const pave = canvasTexture(1024, 1024, (c, W) => { const n = 36, g = W / n; let sd = 7; const R = () => ((sd = (sd * 16807) % 2147483647) / 2147483647); c.fillStyle = '#4f4236'; c.fillRect(0, 0, W, W); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = Math.min(i, n - 1 - i), b = Math.min(j, n - 1 - j), m = Math.min(a, b), k = 0.86 + R() * 0.28, q = m >= 6 && m < 9 ? [112, 116, 120] : m >= 14 ? [158, 156, 148] : (i * 7 + j * 3) % 11 === 0 ? [150, 118, 92] : [134, 104, 82]; c.fillStyle = `rgb(${q.map((v) => v * k | 0)})`; c.fillRect(i * g + 1.5, j * g + 1.5, g - 3, g - 3); } for (let i = 0; i < 60; i++) { const x = R() * W, y = R() * W, r = 30 + R() * 90, q = c.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(30,26,22,${0.05 + R() * 0.16})`); q.addColorStop(1, 'rgba(30,26,22,0)'); c.fillStyle = q; c.fillRect(x - r, y - r, r * 2, r * 2); } });
  pave.wrapS = pave.wrapT = THREE.RepeatWrapping; pave.anisotropy = 8;
  const off = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide, roughness: 0.9 }, pos = (p, h = 0.02) => [p[0], at(...p) + h, -p[1]];
  const sheet = (cells, tex, uvOf) => { const V = [], U = [], g = new THREE.BufferGeometry(); for (const q of cells) for (const i of (q.p[1][0] - q.p[0][0]) * (q.p[2][1] - q.p[0][1]) - (q.p[1][1] - q.p[0][1]) * (q.p[2][0] - q.p[0][0]) > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { V.push(...(q.up ? [q.p[i][0], world.hAt(q.p[i][0], -q.p[i][1]) - 0.15 + q.up[i], -q.p[i][1]] : pos(q.p[i], q.h))); U.push(...uvOf(q.st[i])); } g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(V.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); const m = new THREE.Mesh(g, mat(0xffffff, { ...(tex ? { map: tex } : {}), ...off })); m.receiveShadow = true; scene.add(m); return m; };
  // 磚面跟 humps.js 的高度一樣：四邊緩坡、中間平的。高度從柏油算起（不問 at）：碰到人行道、分隔島的角落會藏在下面，不會翹起來
  const cells = [], cut = (a, b) => { const R = 0.7, n = Math.round((b - a - 2 * R) / 1.4); return [a, a + R / 2, ...Array.from({ length: n + 1 }, (_, i) => a + R + (b - a - 2 * R) * i / n), b - R / 2, b]; };
  for (const r of west ? ['X'] : ['N5', 'N3']) { const o = HUMPS[r], A = cut(o.s0, o.s1), B = cut(o.t0, o.t1); for (let i = 0; i + 1 < A.length; i++) for (let j = 0; j + 1 < B.length; j++) { const st = [[A[i], B[j]], [A[i + 1], B[j]], [A[i + 1], B[j + 1]], [A[i], B[j + 1]]]; cells.push({ st, p: st.map(([x, y]) => Z(r, x, y)), up: st.map(([x, y]) => humpST(o, x, y) + 0.006) }); } }
  sheet(cells, pave, ([s, t]) => [s / 3.6, t / 3.6]);

  // ================================================================ 白漆：斑馬道兩端的橫線、停車格、箭頭、SLOW
  const W = []; const line = (r, s0, t0, s1, t1, w = 0.14) => { const l = Math.hypot(s1 - s0, t1 - t0), a = (s1 - s0) / l, b = (t1 - t0) / l, n = Math.max(1, Math.round(l / 1.5)); for (let i = 0; i < n; i++) { const A = l * i / n, E = l * (i + 1) / n, st = [[A, -w / 2], [E, -w / 2], [E, w / 2], [A, w / 2]].map(([u, v]) => [s0 + a * u - b * v, t0 + b * u + a * v]); W.push({ st, h: 0.024, p: st.map(([x, y]) => Z(r, x, y)) }); } };
  const arrow = (r, s, t, k) => { line(r, s, t, s + k * 1.9, t, 0.15); const st = [[s + k * 1.7, t - 0.32], [s + k * 3.2, t], [s + k * 1.7, t + 0.32], [s + k * 1.7, t]]; W.push({ st, h: 0.024, p: st.map(([x, y]) => Z(r, x, y)) }); };   // k = 1 往東、-1 往西
  if (!west) {
  for (const [r, s0, s1] of [['N5', 7.65, 16.3], ['N3', 0.95, 9.7]]) for (const s of [s0, s1]) { line(r, s, 2.0, s, 8.1, 0.22); line(r, s, 12.1, s, 19.0, 0.22); }
  for (const [r, a, b] of [['N5', 20, 48], ['N6', 8, 44], ['N4', 6, 48], ['N3', 13, 46], ['N2', 20, 44]]) for (let s = a; s <= b; s += 5.6) { if (r !== 'N5' || s < 44) { line(r, s, 2.0, s, 4.2, 0.1); line(r, s - 0.45, 4.2, s + 0.45, 4.2, 0.1); } if (!(r === 'N5' && s > 38) && !(r === 'N3' && s > 40)) { line(r, s, 16.9, s, 19.1, 0.1); line(r, s - 0.45, 16.9, s + 0.45, 16.9, 0.1); } }
  arrow('N5', 40, 13.9, -1); arrow('N6', 10, 13.9, -1); arrow('N4', 34, 13.9, -1); arrow('N3', 32, 13.9, -1); arrow('N2', 30, 14.2, -1); arrow('N5', 30, 6.6, 1); arrow('N6', 30, 6.6, 1); arrow('N4', 20, 6.6, 1); arrow('N3', 26, 6.6, 1);
  } else whites(line, arrow);
  sheet(W, null, () => [0, 0]).material.color.setRGB(0.8, 0.8, 0.77);
  const slow = canvasTexture(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = '#e4e3dc'; c.textAlign = 'center'; c.font = '700 120px "Arial Narrow", Arial, sans-serif'; c.save(); const w = c.measureText('SLOW').width; c.translate(128, 246); c.scale(244 / w, 2.7); c.fillText('SLOW', 0, 0); c.restore(); });
  for (const [r, s, t, k] of west ? [] : [['N3', 17.5, 14.0, -1], ['N5', 24.5, 14.0, -1], ['N4', 46.5, 6.2, 1]]) { // k：開車的方向（1 往東）；字的下緣靠近開過來的人
    const a = s - k * 1.6, b = s + k * 1.6, q = [[a, t - k * 1.15], [a, t + k * 1.15], [b, t + k * 1.15], [b, t - k * 1.15]], g = new THREE.BufferGeometry(), v = q.map(([x, y]) => pos(Z(r, x, y), 0.025)); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((i) => v[i]), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Array(6).fill([0, 1, 0]).flat(), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2));
    const m = new THREE.Mesh(g, mat(0xffffff, { map: slow, transparent: true, alphaTest: 0.3, ...off })); m.receiveShadow = true; scene.add(m); }

  const add = (m) => { m.castShadow = m.receiveShadow = true; scene.add(m); return m; };
  add(new THREE.Mesh(L.geo(), K.leafMat())); add(K.clumpMesh()); add(new THREE.Mesh(S.geo(), mat(0xffffff, { vertexColors: true, roughness: 0.75 })));
}
