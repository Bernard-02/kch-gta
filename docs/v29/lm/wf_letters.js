// 河濱東段（Riverbank 前面）的「KUCHING」立體字：一字一色的發光字，立在一條矮矮的水泥座上。字是自己用折線畫的粗圓黑體，不是照描。
// 參考：/home/claude/refs/waterfront/wf_kuching_letters_2022.jpg（紅、黃、綠、黃、淺藍、藍、紅）。
// 原點 = 整排的正中央、地面；+z = 正面（字從左到右沿 +x）。總長 6.5、字高 1.2、厚 0.2；座子高 0.12（往下多做 0.4）。
import { C, shade, fan } from '../lmkit.js';
const THREE = window.THREE, D2 = Math.PI / 180;

// 每個字：[寬, 逆時針的外框]，字高 = 1
const arc = (cx, cy, rx, ry, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / n) * D2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
const GLYPH = {
  K: [0.79, [[0, 0], [0.2, 0], [0.2, 0.33], [0.31, 0.46], [0.56, 0], [0.79, 0], [0.44, 0.61], [0.77, 1], [0.53, 1], [0.2, 0.6], [0.2, 1], [0, 1]]],
  U: [0.76, [[0, 1], ...arc(0.38, 0.38, 0.38, 0.38, 180, 360, 12), [0.76, 1], [0.56, 1], ...arc(0.38, 0.38, 0.18, 0.18, 360, 180, 8), [0.2, 1]]],
  C: [0.72, [...arc(0.4, 0.5, 0.4, 0.5, 40, 320, 16), ...arc(0.4, 0.5, 0.2, 0.3, 322, 38, 12)]],
  H: [0.74, [[0, 0], [0.2, 0], [0.2, 0.4], [0.54, 0.4], [0.54, 0], [0.74, 0], [0.74, 1], [0.54, 1], [0.54, 0.6], [0.2, 0.6], [0.2, 1], [0, 1]]],
  I: [0.2, [[0, 0], [0.2, 0], [0.2, 1], [0, 1]]],
  N: [0.77, [[0, 0], [0.2, 0], [0.2, 0.6], [0.54, 0], [0.77, 0], [0.77, 1], [0.57, 1], [0.57, 0.4], [0.23, 1], [0, 1]]],
  G: [0.78, [...arc(0.4, 0.5, 0.4, 0.5, 40, 318, 16), [0.77, 0.24], [0.77, 0.55], [0.43, 0.55], [0.43, 0.38], [0.58, 0.38], [0.58, 0.32], ...arc(0.4, 0.5, 0.2, 0.3, 312, 38, 12)]],
};
const WORD = [['K', '#ee1c08'], ['U', '#ffc400'], ['C', '#2fbe18'], ['H', '#ffa200'], ['I', '#0a9cf0'], ['N', '#0c4ce0'], ['G', '#e80c28']];

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), n = site.N('lwall'), used = [P, n].map((B) => [B, B.u.length]), H = 1.2, T = 0.1, Y = 0.12, LEN = 6.5, conc = shade(C('#6f6d69'), 1.2), steel = C('#4b4f52');
  const sum = WORD.reduce((s, [c]) => s + GLYPH[c][0] * H, 0), gap = (LEN - sum) / (WORD.length - 1);
  let x = -LEN / 2;
  for (const [ch, hex] of WORD) {
    const [w, raw] = GLYPH[ch], pts = raw.map(([a, b]) => [x + a * H, Y + 0.02 + b * H]), m = pts.length, face = shade(C(hex), 1.22), side = shade(C(hex), 0.72), e = 0.022;
    // 往內縮一圈（斜接）：正面是一塊微微凸起來的燈片，外圈一道深色的邊
    const inn = pts.map((p, i) => { const a = pts[(i + m - 1) % m], b = pts[(i + 1) % m], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), n0 = [-u[1] / lu, u[0] / lu], n1 = [-v[1] / lv, v[0] / lv], k = e / Math.max(0.35, 1 + n0[0] * n1[0] + n0[1] * n1[1]); return [p[0] + (n0[0] + n1[0]) * k, p[1] + (n0[1] + n1[1]) * k]; });
    const tri = THREE.ShapeUtils.triangulateShape(inn.map((p) => new THREE.Vector2(...p)), []), back = THREE.ShapeUtils.triangulateShape(pts.map((p) => new THREE.Vector2(...p)), []);
    for (const t of tri) fan(P, t.map((i) => F.p(inn[i][0], inn[i][1], T + 0.018)), face, t.map((i) => 0.93 + 0.12 * (inn[i][1] - Y) / H));
    for (const t of back) fan(P, t.slice().reverse().map((i) => F.p(pts[i][0], pts[i][1], -T)), side, 0.8);
    for (let i = 0; i < m; i++) {
      const j = (i + 1) % m, a = pts[i], b = pts[j]; if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-4) continue;
      fan(P, [F.p(...a, T), F.p(...b, T), F.p(...inn[j], T + 0.018), F.p(...inn[i], T + 0.018)], side, 1.15);
      fan(P, [F.p(...a, -T), F.p(...b, -T), F.p(...b, T), F.p(...a, T)], side, b[0] < a[0] ? 1.05 : 0.85);
    }
    F.box(n, x + w * H * 0.5 - Math.max(0.1, w * H * 0.32), x + w * H * 0.5 + Math.max(0.1, w * H * 0.32), Y, Y + 0.045, -0.07, 0.07, steel, 'fblrt', 0); // 固定用的扁鐵
    x += w * H + gap;
  }
  const X = LEN / 2 + 0.2; F.box(P, -X, X, -0.4, Y - 0.03, -0.27, 0.27, conc, 'fblr', 0, 0.85); F.box(P, -X - 0.03, X + 0.03, Y - 0.05, Y, -0.3, 0.3, conc, 'fblrt', 0, 1);
  site.solid(-X, X, -0.27, 0.27);
  for (const [B, k0] of used) for (let k = k0; k < B.u.length; k++) B.u[k] *= 0.0008;
}
