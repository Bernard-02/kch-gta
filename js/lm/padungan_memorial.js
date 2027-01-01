// 砂拉越抗日殉難烈士紀念碑（Padungan Clock Tower）
// 灰褐色水泥的方尖塔：薄石板 → 外撇的腳座 → 下段（凹板、黃銅牌）→ 腰線 → 往上收的上段 → 方頭（四面鐘）。
// 尺寸是從 2026-02 的兩張街景量的（西、南）；四個面跟牌坊平行。銅牌上的字看不清楚，只刻一行行的痕跡；鐘面不寫品牌。
// 三個網格：石材、霧面（石板、鐘）、黃銅；兩張貼圖。
import { canvasTexture, mat } from '../util.js';
const THREE = window.THREE;

const H = (i, j = 0) => { let t = Math.imul(i + 1013, 374761393) ^ Math.imul(j + 77, 668265263); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const YT = 5.6, FW = 2.05; // 石材貼圖：左右半張各是一個面（寬 2.05 公尺、高 5.6 公尺）；背面兩面左右翻過來用

// ---------------------------------------------------------------- 貼圖
// 裂紋：一段一段歪歪斜斜往前走，旁邊有一條淡的亮邊
function crack(c, seed, x, y, dir, len, w, a = 0.55) {
  const p = [[x, y]]; let d = dir;
  for (let i = 0; i < len * 2; i++) { d = d * 0.45 + (dir + (H(seed, i) - 0.5) * 2.1 + Math.sin(i * 0.5 + seed) * 0.35) * 0.55; const s = 2.5 + H(seed, i + 500) * 6.5; x += Math.cos(d) * s; y += Math.sin(d) * s; p.push([x, y]); }
  const line = (o, st, lw) => { c.strokeStyle = st; c.lineWidth = lw; c.beginPath(); p.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](q[0] + o, q[1] + o)); c.stroke(); };
  line(1.6, 'rgba(214,206,190,.22)', w); line(0, `rgba(44,38,31,${a})`, w); line(0, `rgba(44,38,31,${a * 0.3})`, w * 3.2);
  if (len > 12) for (const k of [0.6]) { const i = Math.floor(p.length * k); crack(c, seed + 31 + i, p[i][0], p[i][1], dir + (H(seed, i + 90) > 0.5 ? 1.1 : -1.1), 4, w * 0.6, a * 0.8); }
}
function weather(c, x0, y0, W, Hh, seed, n = 5200) { // 洗石子的細粒、深淺不一的斑
  for (let i = 0; i < 46; i++) { const r = 30 + H(seed, i) * 110, x = x0 + H(seed + 1, i) * W, y = y0 + H(seed + 2, i) * Hh, g = c.createRadialGradient(x, y, 0, x, y, r), d = H(seed + 3, i) > 0.52; g.addColorStop(0, d ? 'rgba(74,64,52,.2)' : 'rgba(200,192,172,.2)'); g.addColorStop(1, 'rgba(128,120,104,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  for (let i = 0; i < n; i++) { const d = H(seed + 5, i), s = 1 + H(seed + 6, i) * 2.2; c.fillStyle = d > 0.5 ? `rgba(60,52,42,${0.1 + H(seed + 7, i) * 0.22})` : `rgba(216,208,190,${0.08 + H(seed + 7, i) * 0.2})`; c.fillRect(x0 + H(seed + 8, i) * W, y0 + H(seed + 9, i) * Hh, s, s); }
}
const stoneMap = () => canvasTexture(1024, 1024, (c, W, HH) => {
  const Y = (m) => HH * (1 - m / YT), half = W / 2, px = half / FW;
  for (let f = 0; f < 2; f++) {
    const x0 = f * half, sd = 100 + f * 400; c.save(); c.beginPath(); c.rect(x0, 0, half, HH); c.clip();
    c.fillStyle = '#8b867a'; c.fillRect(x0, 0, half, HH);
    for (const [a, b, t] of [[0, 0.52, 'rgba(66,56,44,.3)'], [0.52, 0.92, 'rgba(84,74,60,.14)'], [2.74, 4.25, 'rgba(176,168,146,.08)'], [4.25, 5.6, 'rgba(92,78,58,.16)']]) { c.fillStyle = t; c.fillRect(x0, Y(b), half, Y(a) - Y(b)); }
    weather(c, x0, 0, half, HH, sd);
    // 水漬：從簷口、腰線、銅牌底下往下流
    const run = (m, len, n, k, al) => { for (let i = 0; i < n; i++) { const x = x0 + half * (0.12 + 0.76 * H(sd + k, i)), w = 3 + H(sd + k + 1, i) * 17, l = len * px * (0.3 + 0.9 * H(sd + k + 2, i)) * (HH / YT / px), g = c.createLinearGradient(0, Y(m), 0, Y(m) + l), d = H(sd + k + 3, i) > 0.22; g.addColorStop(0, d ? `rgba(48,42,34,${al})` : `rgba(222,214,196,${al * 0.8})`); g.addColorStop(1, 'rgba(60,52,42,0)'); c.fillStyle = g; c.fillRect(x - w / 2, Y(m), w, l); } };
    run(5.46, 0.7, 20, 20, 0.34); run(4.22, 1.1, 24, 30, 0.3); run(2.74, 0.8, 18, 40, 0.24); run(1.5, 0.55, 14, 50, 0.24); run(0.5, 0.4, 16, 60, 0.3);
    // 接縫：一條深線＋下面一條亮邊
    for (const [m, a] of [[4.86, 0.5], [3.62, 0.2], [3.06, 0.28], [2.74, 0.6], [1.53, 0.32], [0.52, 0.5]]) { c.fillStyle = `rgba(46,40,32,${a})`; c.fillRect(x0, Y(m), half, 2.2); c.fillStyle = `rgba(222,214,196,${a * 0.5})`; c.fillRect(x0, Y(m) + 2.4, half, 1.4); }
    // 裂紋
    const m = (x, y) => [x0 + half / 2 + x * px, Y(y)], C = (k, x, y, d, l, w, a) => crack(c, sd + k, ...m(x, y), d, l, w, a), dn = Math.PI / 2;
    if (!f) { C(1, 0.08, 4.16, dn, 15, 2.6); C(2, -0.5, 3.7, 0.2, 17, 1.7); C(3, -0.52, 3.0, 0.35, 13, 1.8); C(4, 0.2, 2.72, dn, 6, 3); C(5, -0.3, 2.7, dn + 0.5, 6, 2.4); C(6, 0.28, 5.2, dn - 0.5, 5, 1.8); C(7, 0.5, 1.56, 0.1, 7, 2); C(8, -0.62, 0.92, 0.3, 6, 1.8); C(9, 0.0, 3.2, 0.6, 8, 1.4, 0.4); }
    else { C(1, 0.3, 4.1, dn, 22, 2.4); C(2, -0.55, 2.8, 0.1, 14, 1.8); C(3, 0.36, 2.0, dn - 0.6, 5, 2); C(4, -0.62, 1.62, 0.3, 9, 2.2); C(5, 0.1, 1.42, dn, 8, 1.6); C(6, -0.2, 5.05, dn, 6, 1.6); C(7, 0.45, 3.4, 2.9, 9, 1.5); C(8, 0.3, 0.44, dn + 0.2, 5, 1.8); }
    for (let i = 0; i < 16; i++) { const q = m((H(sd + 70, i) - 0.5) * 1.3, 0.1 + H(sd + 71, i) * 4.8), r = 2 + H(sd + 72, i) * 7; c.fillStyle = `rgba(52,45,36,${0.18 + H(sd + 73, i) * 0.2})`; c.beginPath(); c.ellipse(q[0], q[1], r, r * 0.6, H(sd + 74, i) * 3, 0, 7); c.fill(); }
    c.restore();
  }
});
// 第二張：左上鐘面、右上兩塊銅牌、下面是石板（1024 × 340）
const SLAB = 0.332; // 石板那一塊的高度佔整張的比例
const partMap = () => canvasTexture(1024, 1024, (c) => {
  c.fillStyle = '#26282b'; c.fillRect(0, 0, 1024, 684);
  const R = 246; c.save(); c.translate(256, 256); c.fillStyle = '#eceae2'; c.beginPath(); c.arc(0, 0, R + 8, 0, 7); c.fill();
  c.strokeStyle = 'rgba(90,88,80,.35)'; c.lineWidth = 14; c.beginPath(); c.arc(0, 0, R + 2, 0, 7); c.stroke();
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, b = i % 5 === 0, r = b ? R - 30 : R - 22; c.strokeStyle = '#17181a'; c.lineWidth = b ? 8 : 3.2; c.beginPath(); c.moveTo(Math.sin(a) * (R - 9), -Math.cos(a) * (R - 9)); c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); c.stroke(); }
  c.fillStyle = '#17181a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 70px "Helvetica Neue",Arial,sans-serif'; for (let n = 1; n <= 12; n++) { const a = n * Math.PI / 6; c.fillText(n, Math.sin(a) * (R - 66), -Math.cos(a) * (R - 66) + 3); }
  c.restore();
  for (const f of [0, 1]) {
    const x = 516 + f * 256, W = 248, HH = 512, g = c.createLinearGradient(x, 0, x + W, HH); g.addColorStop(0, '#b39b62'); g.addColorStop(0.35, '#96804a'); g.addColorStop(0.6, '#bca56c'); g.addColorStop(1, '#87713f'); c.fillStyle = g; c.fillRect(x, 0, W, HH);
    for (let i = 0; i < 260; i++) { c.fillStyle = H(900 + f, i) > 0.5 ? 'rgba(236,214,140,.12)' : 'rgba(70,50,16,.12)'; c.fillRect(x, H(901 + f, i) * HH, W, 1 + H(902 + f, i) * 2); }
    for (let i = 0; i < 14; i++) { const X = x + H(910 + f, i) * W, Y = H(911 + f, i) * HH, r = 14 + H(912 + f, i) * 46, q = c.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, 'rgba(66,54,26,.28)'); q.addColorStop(1, 'rgba(66,54,26,0)'); c.save(); c.beginPath(); c.rect(x, 0, W, HH); c.clip(); c.fillStyle = q; c.fillRect(X - r, Y - r, r * 2, r * 2); c.restore(); }
    c.strokeStyle = 'rgba(64,46,14,.75)'; c.lineWidth = 3; c.strokeRect(x + 11, 13, W - 22, HH - 26); c.strokeStyle = 'rgba(244,226,160,.5)'; c.lineWidth = 1.5; c.strokeRect(x + 13.5, 16, W - 27, HH - 32);
    const dash = (X, Y, w, h) => { c.fillStyle = 'rgba(240,222,156,.55)'; c.fillRect(X + 1.2, Y + 1.6, w, h); c.fillStyle = 'rgba(58,41,14,.85)'; c.fillRect(X, Y, w, h); };
    if (f) for (let i = 0; i < 8; i++) { const top = i ? 44 + (i === 7 ? 90 : 0) : 120; for (let y = top; y < (i === 7 ? 330 : 462); y += 22) { const X = x + 208 - i * 24.5, k = i * 40 + y; for (let q = 0; q < 4; q++) dash(X + H(k, q) * 5, y + q * 3.7, 6 + H(k, q + 9) * 7, 1.7); } } // 直行，一格一格的刻痕
    else for (let i = 0; i < 17; i++) { const w = i === 0 ? 0.42 : i === 1 ? 0.3 : 0.5 + H(950, i) * 0.32, y = 42 + i * 26; if (i === 2 || i === 9) continue; for (let X = x + W * (0.5 - w / 2); X < x + W * (0.5 + w / 2);) { const l = 5 + H(951 + i, X | 0) * 14; dash(X, y, l, i < 2 ? 8 : 5); X += l + 5; } }   // 橫行，置中
    for (const [a, b] of [[22, 25], [W - 22, 25], [22, HH - 25], [W - 22, HH - 25]]) { c.fillStyle = 'rgba(60,44,16,.8)'; c.beginPath(); c.arc(x + a, b, 5.5, 0, 7); c.fill(); c.fillStyle = 'rgba(228,206,136,.9)'; c.beginPath(); c.arc(x + a - 1, b - 1, 3.4, 0, 7); c.fill(); }
  }
  c.save(); c.beginPath(); c.rect(0, 684, 1024, 340); c.clip(); c.fillStyle = '#544a3f'; c.fillRect(0, 684, 1024, 340); weather(c, 0, 684, 1024, 340, 1500, 5200);
  for (let i = 0; i < 26; i++) { const x = H(1600, i) * 1024, y = 1024 - H(1601, i) ** 2 * 200, r = 20 + H(1602, i) * 60, g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, i % 3 ? 'rgba(60,50,38,.34)' : 'rgba(84,92,52,.34)'); g.addColorStop(1, 'rgba(60,50,38,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }
  crack(c, 1700, 120, 1010, -1.1, 14, 2.6); crack(c, 1701, 820, 1015, -2.0, 16, 2.4); crack(c, 1702, 990, 800, 2.6, 9, 2); c.restore();
});

// ---------------------------------------------------------------- 幾何
class Bag {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; }
  // 平的多邊形（從外面看逆時針）；uv 一點一個；k 明暗（一個數或一點一個）
  poly(v, uv, k = 1) {
    const A = v[0]; let nx = 0, ny = 0, nz = 0;
    for (let i = 0; i < v.length; i++) { const a = v[i], b = v[(i + 1) % v.length]; nx += (a[1] - b[1]) * (a[2] + b[2]); ny += (a[2] - b[2]) * (a[0] + b[0]); nz += (a[0] - b[0]) * (a[1] + b[1]); }
    const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
    for (let i = 1; i < v.length - 1; i++) for (const j of [0, i, i + 1]) { const s = Array.isArray(k) ? k[j] : k; this.p.push(...v[j]); this.n.push(nx / l, ny / l, nz / l); this.u.push(...uv[j]); this.c.push(s, s, s); }
  }
  mesh(m) { const g = new THREE.BufferGeometry(); for (const [a, k, s] of [['position', this.p, 3], ['normal', this.n, 3], ['uv', this.u, 2], ['color', this.c, 3]]) g.setAttribute(a, new THREE.Float32BufferAttribute(k, s)); const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; }
}
const turn = (k, s, y, d) => k === 0 ? [s, y, d] : k === 1 ? [d, y, -s] : k === 2 ? [-s, y, -d] : [-d, y, s]; // 第 k 面：s 往右、d 往外
const uvS = (k, s, y) => [((k & 1) + 0.5 + THREE.MathUtils.clamp((k > 1 ? -s : s) / FW, -0.49, 0.49)) / 2, y / YT];

export function buildMemorial(scene, world, x, z) {
  const S = new Bag(), M = new Bag(), B = new Bag(), g = new THREE.Group();
  // 一段：y0 → y1，半寬 h0 → h1，四角切掉 e0 → e1；hole 是正面要自己補的那一段
  const tier = ([y0, h0, e0], [y1, h1, e1], k0 = 1, k1 = 1, front = true) => {
    for (let k = 0; k < 4; k++) {
      const a = h0 - e0, b = h1 - e1, K = (k + 1) % 4;
      if (front) S.poly([turn(k, -a, y0, h0), turn(k, a, y0, h0), turn(k, b, y1, h1), turn(k, -b, y1, h1)], [uvS(k, -a, y0), uvS(k, a, y0), uvS(k, b, y1), uvS(k, -b, y1)], [k0, k0, k1, k1]);
      S.poly([turn(k, a, y0, h0), turn(K, -a, y0, h0), turn(K, -b, y1, h1), turn(k, b, y1, h1)], [uvS(k, a, y0), uvS(k, a + e0, y0), uvS(k, b + e1, y1), uvS(k, b, y1)], [k0 * 1.05, k0 * 1.05, k1 * 1.05, k1 * 1.05]);
    }
  };
  const chain = (list) => { for (let i = 0; i + 1 < list.length; i++) tier(list[i], list[i + 1], list[i][3] ?? 1, list[i + 1][3] ?? 1); };
  // 腳座：直的一截、小階、往外撇的弧
  const cove = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [0.535 + 0.375 * t, 0.785 + 0.165 * (1 - t) ** 2.1, 0.022, 0.92 + 0.08 * t]; });
  chain([[-0.1, 0.985, 0.03, 0.62], [0.1, 0.985, 0.03, 0.82], [0.485, 0.975, 0.03, 1], [0.505, 0.96, 0.03, 1.06], [0.52, 0.95, 0.022, 0.8], ...cove]);
  // 下段：每面一塊垂直的凹板（越往下凹得越深）
  const L0 = [0.91, 0.785, 0.022], L1 = [2.735, 0.668, 0.02], wall = (y) => L0[1] + (L1[1] - L0[1]) * (y - L0[0]) / (L1[0] - L0[0]);
  tier(L0, L1, 1, 1, false);
  for (let k = 0; k < 4; k++) {
    const P = (s, y, d = 0) => turn(k, s, y, wall(y) + d), Q = (v, q, sh) => S.poly(v.map((e) => P(...e)), v.map((e) => uvS(k, e[0], e[1])), sh);
    const y0 = L0[0], y1 = L1[0], a = L0[1] - L0[2], b = L1[1] - L1[2], w = 0.505, yb = 0.985, yt = 1.52, at = (y) => a + (b - a) * (y - y0) / (y1 - y0), D = -0.078;
    Q([[-a, y0], [a, y0], [at(yb), yb], [-at(yb), yb]]); Q([[-at(yb), yb], [-w, yb], [-w, yt], [-at(yt), yt]]); Q([[w, yb], [at(yb), yb], [at(yt), yt], [w, yt]]); Q([[-at(yt), yt], [at(yt), yt], [b, y1], [-b, y1]]);
    Q([[-w, yb, D], [w, yb, D], [w, yt, -0.004], [-w, yt, -0.004]], 0, [0.8, 0.8, 0.98, 0.98]);                                               // 凹板
    Q([[-w, yb], [w, yb], [w, yb, D], [-w, yb, D]], 0, 0.9); Q([[-w, yb], [-w, yb, D], [-w, yt, -0.004], [-w, yt]], 0, 0.66); Q([[w, yb, D], [w, yb], [w, yt], [w, yt, -0.004]], 0, 0.66); Q([[-w, yt, -0.004], [w, yt, -0.004], [w, yt], [-w, yt]], 0, 0.8);
  }
  // 腰線、上段、方頭、頂
  chain([[2.735, 0.668, 0.02, 1], [2.752, 0.65, 0.02, 1.08], [4.185, 0.603, 0.018, 1], [4.232, 0.578, 0.018, 1.08], [4.236, 0.55, 0.018, 0.6], [4.262, 0.55, 0.018, 0.55], [4.266, 0.566, 0.018, 0.85], [5.06, 0.552, 0.02, 1], [5.21, 0.546, 0.085, 1], [5.262, 0.478, 0.085, 1.08], [5.266, 0.468, 0.085, 0.7], [5.405, 0.46, 0.085, 1], [5.432, 0.435, 0.08, 1.08]]);
  for (let k = 0; k < 4; k++) { const h = 0.435, a = h - 0.08, K = (k + 1) % 4, o = [0, 5.478, 0], U = (s) => uvS(k, s, 5.45); S.poly([turn(k, -a, 5.432, h), turn(k, a, 5.432, h), o], [U(-a), U(a), U(0)], 1.05); S.poly([turn(k, a, 5.432, h), turn(K, -a, 5.432, h), o], [U(a), U(h), U(0)], 1.05); }
  // 最底下的石板：略斜，邊上磨掉一點
  const tl = (p) => [p[0], p[1] + p[0] * 0.02 - p[2] * 0.014, p[2]], uvB = (k, s, d, y = 0) => [0.5 + s / 2.8, SLAB * (0.02 + 0.96 * Math.min(1, Math.max(0, (1.42 - d) / 0.62 + y)))];
  for (let k = 0; k < 4; k++) {
    const R = [[-0.3, 1.36, 0.72], [0.07, 1.36, 0.8], [0.095, 1.335, 1.1], [0.1, 0.8, 0.86]];
    for (let i = 0; i < 3; i++) { const [a, h, s0] = R[i], [b, H1, s1] = R[i + 1], v = [[-h, a, h], [h, a, h], [H1, b, H1], [-H1, b, H1]]; M.poly(v.map((e) => tl(turn(k, ...e))), v.map((e) => uvB(k, k & 1 ? -e[0] : e[0], e[2], i ? 0 : (e[1] + 0.3) * 0.2)), i === 2 ? [s1 * 1.12, s1 * 1.12, s1, s1] : [s0, s0, s1, s1]); }
  }
  // 鐘：深色外框（車出來的圓圈）、鐘面、兩根針
  const cy = 4.8, wd = 0.557, dark = (v) => v.map(() => [0.25, 0.4]), N = 40;
  const ring = [[0.352, -0.04, 0.8], [0.356, 0.062, 1], [0.345, 0.084, 1.5], [0.326, 0.088, 1.7], [0.314, 0.08, 1.1], [0.31, 0.05, 0.7]];
  for (let k = 0; k < 4; k++) {
    const at = (r, i, d) => { const a = i / N * Math.PI * 2; return turn(k, Math.sin(a) * r, cy + Math.cos(a) * r, wd + d); };
    for (let i = 0; i < N; i++) for (let j = 0; j + 1 < ring.length; j++) { const [r0, d0, s0] = ring[j], [r1, d1, s1] = ring[j + 1], v = [at(r0, i + 1, d0), at(r0, i, d0), at(r1, i, d1), at(r1, i + 1, d1)]; M.poly(v, dark(v), [s0, s0, s1, s1]); }
    const dial = [], duv = []; for (let i = N - 1; i >= 0; i--) { const a = i / N * Math.PI * 2; dial.push(at(0.311, i, 0.052)); duv.push([0.25 + Math.sin(a) * 0.2425, 0.75 + Math.cos(a) * 0.2425]); } M.poly(dial, duv, 1.12);
    const hand = (deg, len, w, d) => { const a = deg * Math.PI / 180, q = (l, t, o) => turn(k, Math.sin(a) * l + Math.cos(a) * t, cy + Math.cos(a) * l - Math.sin(a) * t, wd + o), pts = [[-0.045, -w], [-0.045, w], [len * 0.9, w * 0.75], [len, 0], [len * 0.9, -w * 0.75]]; const top = pts.map(([l, t]) => q(l, t, d + 0.007)); M.poly(top, dark(top), 0.5); for (let i = 0; i < 5; i++) { const A = pts[i], C = pts[(i + 1) % 5], v = [q(...A, d), q(...C, d), q(...C, d + 0.007), q(...A, d + 0.007)]; M.poly(v, dark(v), 0.45); } };
    hand(3 * 30 + 12, 0.165, 0.0125, 0.06); hand(24 * 6, 0.245, 0.009, 0.071);
    const cap = Array.from({ length: 10 }, (_, i) => at(0.017, -i * 4, 0.082)); M.poly(cap, dark(cap), 0.7); for (let i = 0; i < 10; i++) { const v = [at(0.017, -i * 4, 0.055), at(0.017, -(i + 1) * 4, 0.055), at(0.017, -(i + 1) * 4, 0.082), at(0.017, -i * 4, 0.082)]; M.poly(v, dark(v), 0.6); }
    // 黃銅牌：西面是直行、其他三面是橫行
    const f = k === 2 ? 1 : 0, u0 = (516 + f * 256 + 1) / 1024, u1 = u0 + 246 / 1024, X = 0.325, Y0 = 1.565, Y1 = 2.39, T = 0.022, o = 0.012, P = (s, y, d) => turn(k, s, y, wall(y) + d), uv = [[u0, 0.502], [u1, 0.502], [u1, 0.998], [u0, 0.998]], a = [[-X, Y0], [X, Y0], [X, Y1], [-X, Y1]], b = [[-X + o, Y0 + o], [X - o, Y0 + o], [X - o, Y1 - o], [-X + o, Y1 - o]];
    B.poly(b.map(([s, y]) => P(s, y, T)), uv);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, e = [uv[i], uv[j], uv[j], uv[i]]; B.poly([P(...a[i], T - 0.008), P(...a[j], T - 0.008), P(...b[j], T), P(...b[i], T)], e, 1.25); B.poly([P(...a[i], -0.02), P(...a[j], -0.02), P(...a[j], T - 0.008), P(...a[i], T - 0.008)], e, 0.55); }
  }
  const parts = partMap(), stone = stoneMap(), o = { vertexColors: true };
  g.add(S.mesh(mat(0xd3d4d6, { map: stone, roughness: 0.95, emissive: 0x9a9a9a, emissiveMap: stone, ...o })), M.mesh(mat(0xffffff, { map: parts, roughness: 0.6, ...o })), B.mesh(mat(0xffffff, { map: parts, roughness: 0.4, metalness: 0.6, emissive: 0x505050, emissiveMap: parts, ...o })));
  g.position.set(x, world.hAt(x, z), z); g.rotation.y = 1.12; scene.add(g);                 // 跟牌坊平行（第 50 版：底板四個角投影回地面量的，邊的方位 25.8°、站在分隔島正中間）
  world.addCircle(x, z, 1.55);
}
