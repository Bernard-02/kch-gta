// 大貓四周的花園（浮羅岸尾端的分隔島）：綠籬、龍船花、雲片盆景樹、噴泉一樣的長葉草、圓灌木、紫褐矮籬、大陶盆美人蕉、鋪石廣場、鐵籠地燈。
// 位置是從 2026-02 街景（garden_north、cat_NE、east_wide、west_wide、mem_south）投影到地面量的，寫的是資料座標 [東, 北]；世界 z = −北。
// 過年的布置（燈籠、花拱門、紅輪胎柱、棚子）不做。五個網格：葉子（一片一片、頂點色）、長葉草（InstancedMesh）、木石陶（頂點色）、鋪石、石板；兩張貼圖。
import { canvasTexture, mat } from '../util.js';
const THREE = window.THREE;

const H = (i, j = 0) => { let t = Math.imul(i + 1013, 374761393) ^ Math.imul(j + 77, 668265263); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };
const H3 = (x, y, z) => H(Math.imul(x, 73856093) ^ Math.imul(y, 19349663), z);
const noise = (x, y, z) => { // 平滑的立體雜訊，−1～1
  const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), s = (t) => t * t * (3 - 2 * t), u = s(x - a), v = s(y - b), w = s(z - c); let r = 0;
  for (let i = 0; i < 8; i++) r += H3(a + (i & 1), b + (i >> 1 & 1), c + (i >> 2)) * (i & 1 ? u : 1 - u) * (i & 2 ? v : 1 - v) * (i & 4 ? w : 1 - w);
  return r * 2 - 1;
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);

class Bag {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  tri(a, b, c, col, n, uv) { const N = n || unit(cross(sub(b, a), sub(c, a))); for (const [i, v] of [a, b, c].entries()) { this.p.push(...v); this.n.push(...(Array.isArray(N[0]) ? N[i] : N)); const k = Array.isArray(col[0]) ? col[i] : col; this.c.push(k[0], k[1], k[2]); if (uv) this.u.push(...uv[i]); } }
  quad(a, b, c, d, col, n, uv) { const s = (k, i) => k && Array.isArray(k[0]) ? i.map((q) => k[q]) : k; this.tri(a, b, c, s(col, [0, 1, 2]), s(n, [0, 1, 2]), s(uv, [0, 1, 2])); this.tri(a, c, d, s(col, [0, 2, 3]), s(n, [0, 2, 3]), s(uv, [0, 2, 3])); }
  geo() { const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['uv', this.u, 2]]) if (a.length) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); return g; }
}

// ---------------------------------------------------------------- 貼圖
const paverMap = () => canvasTexture(1024, 1024, (c, W) => { // 褐色連鎖磚，磚縫有青苔；四邊接得起來（一張 = 2.6 公尺）
  c.fillStyle = '#3d3a2a'; c.fillRect(0, 0, W, W); const nx = 11, ny = 14, w = W / nx, h = W / ny;
  for (let j = -1; j <= ny; j++) for (let i = -1; i <= nx; i++) {
    const a = (i + nx) % nx, b = (j + ny) % ny, k = a * 31 + b * 7, x = (i + (b & 1 ? 0.5 : 0)) * w, y = j * h, g = 3.2, t = H(k, 1), l = 0.82 + H(k, 2) * 0.34, z = h * 0.17;
    const P = [[g, z + g], [w * 0.5, -z + g], [w - g, z + g], [w - g, h - z - g], [w * 0.5, h + z - g], [g, h - z - g]];
    c.save(); c.translate(x + (H(k, 3) - 0.5) * 3, y + (H(k, 4) - 0.5) * 3); c.fillStyle = `rgb(${(94 + t * 18) * l | 0},${(77 + t * 13) * l | 0},${(63 + t * 9) * l | 0})`; c.beginPath(); P.forEach((q, n) => c[n ? 'lineTo' : 'moveTo'](...q)); c.closePath(); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = 'rgba(206,182,150,.2)'; c.beginPath(); P.slice(0, 3).forEach((q, n) => c[n ? 'lineTo' : 'moveTo'](q[0], q[1] + 2)); c.stroke(); c.clip();
    for (let q = 0; q < 26; q++) { const d = H(k, 10 + q) > 0.5; c.fillStyle = d ? 'rgba(40,30,20,.22)' : 'rgba(214,190,158,.16)'; const s = 1.5 + H(k, 60 + q) * 3; c.fillRect(H(k, 100 + q) * w, -z + H(k, 140 + q) * (h + z * 2), s, s); }
    if (H(k, 5) > 0.72) { c.fillStyle = 'rgba(70,82,38,.28)'; c.beginPath(); c.arc(H(k, 6) * w, h * 0.9, 16 + H(k, 7) * 20, 0, 7); c.fill(); } c.restore();
  }
});
const slabMap = () => canvasTexture(512, 512, (c, W) => { // 灰色水泥石板：四塊拼在一張裡
  for (let k = 0; k < 4; k++) {
    const x = (k & 1) * 256, y = (k >> 1) * 256, g = 126 + k * 7; c.save(); c.beginPath(); c.rect(x, y, 256, 256); c.clip(); c.fillStyle = `rgb(${g},${g - 2},${g - 12})`; c.fillRect(x, y, 256, 256);
    for (let i = 0; i < 22; i++) { const X = x + H(k + 300, i) * 256, Y = y + H(k + 310, i) * 256, r = 18 + H(k + 320, i) * 50, q = c.createRadialGradient(X, Y, 0, X, Y, r), d = H(k + 330, i) > 0.45; q.addColorStop(0, d ? 'rgba(70,72,52,.24)' : 'rgba(196,192,176,.22)'); q.addColorStop(1, 'rgba(110,108,96,0)'); c.fillStyle = q; c.fillRect(X - r, Y - r, r * 2, r * 2); }
    for (let i = 0; i < 1100; i++) { c.fillStyle = H(k + 340, i) > 0.5 ? 'rgba(52,50,42,.2)' : 'rgba(216,212,198,.2)'; const s = 1 + H(k + 350, i) * 2; c.fillRect(x + H(k + 360, i) * 256, y + H(k + 370, i) * 256, s, s); }
    c.strokeStyle = 'rgba(58,60,38,.5)'; c.lineWidth = 9; c.strokeRect(x, y, 256, 256); c.restore();
  }
});

// 種樹種草的工具（第 50 版拆出來，分隔島 padungan_median.js 也用）：L 葉子、S 木石陶
export function plants(world) {
  const L = new Bag(), S = new Bag(), D = new Bag(), T = new Bag(); // 葉子、木石陶、鋪石、石板
  const at = (e, n) => world.hAt(e, -n), C = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, dim = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  let seed = 1; const rnd = () => H(++seed, 9173);
  const box4 = (e0, n0, e1, n1, w) => { const l = Math.hypot(e1 - e0, n1 - n0), t = [(e1 - e0) / l, (n1 - n0) / l], s = [-t[1], t[0]], P = [[e0, n0, w], [e1, n1, w], [e1, n1, -w], [e0, n0, -w]].map(([e, n, k]) => [e + s[0] * k, n + s[1] * k]); for (let i = 0; i < 4; i++) world.addSeg(P[i][0], -P[i][1], P[(i + 1) % 4][0], -P[(i + 1) % 4][1]); };

  // ---- 葉子：一片一個尖三角形，往外翹；法線用「往外」的方向，陰影才柔和
  const leaf = (p, n, size, col, droop = 0.25) => {
    const a = rnd() * 6.283, up = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = unit(cross(up, n)), v = cross(n, u), ca = Math.cos(a), sa = Math.sin(a), f = 0.2 + rnd() * 0.45, d = unit([u[0] * ca + v[0] * sa + n[0] * f, u[1] * ca + v[1] * sa + n[1] * f - droop, u[2] * ca + v[2] * sa + n[2] * f]), w = unit(cross(n, d)), s = size * (0.75 + rnd() * 0.6), b = p.map((q, i) => q + n[i] * 0.015), N = unit([n[0] + d[0] * 0.3, n[1] + 0.3, n[2] + d[2] * 0.3]), k = 0.7 + rnd() * 0.62;
    L.tri(b.map((q, i) => q - w[i] * s * 0.36), b.map((q, i) => q + w[i] * s * 0.36), b.map((q, i) => q + d[i] * s), [dim(col, k * 0.72), dim(col, k * 0.86), dim(col, k * 1.1)], N);
  };
  // 一小簇花：四、五片小瓣拼的扁球
  const bloom = (p, n, r, col) => { const up = Math.abs(n[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], u = unit(cross(up, n)), v = cross(n, u), c = p.map((q, i) => q + n[i] * r * 0.75), a0 = rnd() * 6, k = 0.8 + rnd() * 0.4; for (let i = 0; i < 4; i++) { const f = (o) => { const a = a0 + (i + o) * 1.5708; return p.map((q, j) => q + (u[j] * Math.cos(a) + v[j] * Math.sin(a)) * r + n[j] * r * 0.1); }; L.tri(c, f(0), f(0.66), dim(col, k * (0.8 + 0.2 * (i % 3))), unit([n[0], n[1] + 0.4, n[2]])); } };
  // 一片不規則表面的三角形：明暗照高低、起伏、隨機；順便長葉子和花
  const skin = (a, b, c, ctr, o, y0, h) => {
    let g = unit(cross(sub(b, a), sub(c, a))); const m = a.map((q, i) => (q + b[i] + c[i]) / 3), out = unit([(m[0] - ctr[0]), (m[1] - ctr[1]) * 1.2, m[2] - ctr[2]]); if (g[0] * out[0] + g[1] * out[1] + g[2] * out[2] < 0) { [b, c] = [c, b]; g = g.map((q) => -q); }
    const t = Math.min(1, Math.max(0, (m[1] - y0) / h)), z = noise(m[0] * 2.1, m[1] * 2.1, m[2] * 2.1), sh = (0.62 + 0.45 * t) * (1 - 0.42 * Math.max(0, g[1]) ** 2) * (0.84 + rnd() * 0.32) * (1 + z * 0.18), col = mix(o.col, o.col2 || o.col, Math.min(1, Math.max(0, t * 0.75 + z * 0.4)));
    L.tri(a, b, c, dim(col, sh * 0.8), unit(mix(g, out, 0.6)));
    const ar = Math.hypot(...cross(sub(b, a), sub(c, a))) / 2; let q = ar * o.leaf; q = Math.floor(q) + (rnd() < q % 1 ? 1 : 0);
    const spot = () => { let r = rnd(), s = rnd(); if (r + s > 1) { r = 1 - r; s = 1 - s; } return a.map((v, i) => v + (b[i] - v) * r + (c[i] - v) * s); };
    for (let i = 0; i < q; i++) leaf(spot(), g, o.size, dim(col, (0.72 + 0.5 * t) * (1 - 0.3 * Math.max(0, g[1]) ** 2)), o.droop);
    if (o.bloom && (o.where ? o.where(m, g) : 1)) { let f = ar * o.bloom * (0.35 + 1.3 * Math.max(0, noise(m[0] * 1.3 + 40, m[1], m[2] * 1.3) + 0.35)); f = Math.floor(f) + (rnd() < f % 1 ? 1 : 0); for (let i = 0; i < f; i++) bloom(spot(), g, o.br * (0.75 + rnd() * 0.5), o.bcol); }
  };
  // 圓灌木／盆景的一團：球分成小三角形、照位置推出推進；flat 底面壓平
  const ICO = {}; const ico = (d) => ICO[d] || (ICO[d] = new THREE.IcosahedronGeometry(1, d).attributes.position.array);
  const blob = (e, y, n, rx, ry, rz, o, det = 2) => {
    const p = ico(det), c = [e, y, -n], amp = o.amp ?? 0.16, q = o.freq ?? 1.9, sd = e * 3.1 + n * 1.7, pt = (i) => { const x = p[i], Y = p[i + 1], z = p[i + 2], r = 1 + amp * (noise(x * q + sd, Y * q, z * q) + 0.5 * noise(x * q * 2.3 + sd, Y * q * 2.3 + 9, z * q * 2.3)); return [c[0] + x * r * rx, c[1] + (Y < 0 ? Y * (o.under ?? 1) : Y) * r * ry, c[2] + z * r * rz]; };
    const lo = c[1] - ry * (o.under ?? 1); for (let i = 0; i < p.length; i += 9) skin(pt(i), pt(i + 3), pt(i + 6), c, o, lo, ry * (1 + (o.under ?? 1)));
  };
  const bush = (e, n, r, h, o, det) => { const y = at(e, n); mound(e, n, r * 1.18); blob(e, y + h * 0.46, n, r, h * 0.54, r * (0.92 + rnd() * 0.16), o, det); if (r > 0.6) world.addCircle(e, -n, r * 0.7); };
  // 修剪過的長條綠籬：[東,北]→[東,北]、寬、高；邊角圓、表面凹凸
  const hedge = (e0, n0, e1, n1, w, h, o) => {
    const l = Math.hypot(e1 - e0, n1 - n0), t = [(e1 - e0) / l, (n1 - n0) / l], s = [-t[1], t[0]], st = o.step ?? 0.32, r = o.round ?? 0.13, hw = w / 2, cl = THREE.MathUtils.clamp;
    const pt = (u, v, y) => { const iu = cl(u, r, l - r), iv = cl(v, -hw + r, hw - r), iy = Math.min(y, h - r), d = unit([u - iu, y - iy, v - iv]), f = Math.hypot(u - iu, y - iy, v - iv) > 1e-6 ? 1 : 0, U = f ? iu + d[0] * r : u, Y = f ? iy + d[1] * r : y, V = f ? iv + d[2] * r : v, E = e0 + t[0] * U + s[0] * V, N = n0 + t[1] * U + s[1] * V, k = (o.amp ?? 0.05), a = E * 2.6, b = N * 2.6, c = Y * 2.6, big = noise(E * 0.8, 3, N * 0.8) * k * 1.4 * Y / h; return [E + noise(a, c, b) * k * 1.6, at(E, N) + Y + (Y > 0.05 ? noise(a + 30, c, b) * k + big : -0.06), -N + noise(a, c + 50, b) * k * 1.6]; };
    const nu = Math.max(2, Math.round(l / st)), nv = Math.max(2, Math.round(w / st)), ny = Math.max(2, Math.round(h / st)), mid = [e0 + (e1 - e0) / 2, 0, -(n0 + n1) / 2];
    const face = (a, b, f, side) => { for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const A = f(i / a, j / b), B = f((i + 1) / a, j / b), Q = f((i + 1) / a, (j + 1) / b), R = f(i / a, (j + 1) / b), g = side(i / a), y0 = at(e0, n0); if ((i + j) & 1) { skin(A, B, Q, g, o, y0, h); skin(A, Q, R, g, o, y0, h); } else { skin(A, B, R, g, o, y0, h); skin(B, Q, R, g, o, y0, h); } } };
    const on = (u, v) => [e0 + t[0] * u * l + s[0] * v, at(e0, n0) + h * 0.5, -(n0 + t[1] * u * l + s[1] * v)];
    for (const k of [1, -1]) { face(nu, ny, (a, b) => pt(a * l, k * hw, b * h), (a) => on(a, 0)); face(nv, ny, (a, b) => pt(k > 0 ? l : 0, (a - 0.5) * w, b * h), (a) => on(k > 0 ? 1 - hw / l : hw / l, (a - 0.5) * w * 0.6)); }
    face(nu, nv, (a, b) => pt(a * l, (b - 0.5) * w, h), (a) => { const q = on(a, 0); q[1] -= h * 2; return q; });
    box4(e0, n0, e1, n1, hw);
  };

  // ---- 木石陶（一個面一個顏色）
  const tube = (pts, rs, col, seg = 7, cap = true) => { // 一段一段接起來的管子；col 給函數就是一格一格的顏色
    const rings = pts.map((p, i) => { const d = unit(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])), u = unit(cross(Math.abs(d[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], d)), v = cross(d, u); return Array.from({ length: seg }, (_, k) => { const a = k / seg * 6.28319, r = rs[i] * (1 + (H(k + i * 7, 55) - 0.5) * 0.18); return p.map((q, j) => q + (u[j] * Math.cos(a) + v[j] * Math.sin(a)) * r); }); });
    for (let i = 0; i + 1 < rings.length; i++) for (let k = 0; k < seg; k++) { const K = (k + 1) % seg; S.quad(rings[i][k], rings[i][K], rings[i + 1][K], rings[i + 1][k], dim(col, 0.8 + H(k * 13 + i, seg + 5) * 0.4)); }
    if (cap) { const e = rings.at(-1), c = pts.at(-1); for (let k = 0; k < seg; k++) S.tri(c, e[k], e[(k + 1) % seg], dim(col, 1.1)); }
  };
  const lathe = (e, n, prof, seg, col, y = at(e, n)) => { for (let i = 0; i + 1 < prof.length; i++) for (let k = 0; k < seg; k++) { const f = (j, q) => { const a = q / seg * 6.28319; return [e + Math.sin(a) * prof[j][0], y + prof[j][1], -n + Math.cos(a) * prof[j][0]]; }, v = [f(i, k), f(i, k + 1), f(i + 1, k + 1), f(i + 1, k)], c = dim(col, (prof[i][2] ?? 1) * (0.93 + H(k + i * 50, e | 0) * 0.14)); if (prof[i + 1][0] < 1e-4) S.tri(v[0], v[1], v[2], c); else if (prof[i][0] < 1e-4) S.tri(v[0], v[2], v[3], c); else S.quad(...v, c); } };
  const box = (e, n, y0, y1, a, b, rot, col, tilt = 0) => { const co = Math.cos(rot), si = Math.sin(rot), P = (x, y, z) => { const Y = y * Math.cos(tilt) - z * Math.sin(tilt), Z = y * Math.sin(tilt) + z * Math.cos(tilt); return [e + x * co + Z * si, Y + y0, -n - x * si + Z * co]; }, h = y1 - y0, v = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b], [-a, h, b], [a, h, b], [a, h, -b], [-a, h, -b]].map((q) => P(...q)); for (const [i, j, k, l, s] of [[0, 1, 5, 4, 1], [1, 2, 6, 5, 0.9], [2, 3, 7, 6, 0.95], [3, 0, 4, 7, 0.88], [4, 5, 6, 7, 1.12]]) S.quad(v[i], v[j], v[k], v[l], dim(col, s)); };
  const SOIL = C(0x4b3a2a), WOOD = C(0x6a4a34), MULCH = C(0x5d4c33);
  const mound = (e, n, r, col = SOIL) => { const y = at(e, n), k = 11, P = (i, q, h) => { const a = i / k * 6.28319, R = r * q * (0.86 + H(i % k, Math.round(e * 10)) * 0.3); return [e + Math.cos(a) * R, y + h, -n - Math.sin(a) * R]; }; for (let i = 0; i < k; i++) { S.tri([e, y + 0.05, -n], P(i, 0.7, 0.035), P(i + 1, 0.7, 0.035), dim(col, 0.9 + H(i, 3) * 0.2)); S.quad(P(i, 0.7, 0.035), P(i, 1, -0.02), P(i + 1, 1, -0.02), P(i + 1, 0.7, 0.035), dim(col, 0.8 + H(i, 4) * 0.25)); } };
  // 一根木樁：六角、頂上微斜、高低不齊
  const log = (e, n, h, r = 0.062) => { const y = at(e, n), k = H(Math.round(e * 97), Math.round(n * 89)), c = mix(WOOD, C(0x8a7a62), k * 0.6), hh = h * (0.86 + k * 0.28), P = (i, R, Y) => { const a = i * 1.0472 + k * 3; return [e + Math.cos(a) * R, y + Y, -n - Math.sin(a) * R]; }; for (let i = 0; i < 6; i++) { S.quad(P(i, r, -0.05), P(i + 1, r, -0.05), P(i + 1, r * 0.94, hh), P(i, r * 0.94, hh), dim(c, 0.62 + H(i, Math.round(e * 50)) * 0.55)); if (i < 4) S.tri(P(0, r * 0.94, hh), P(i + 1, r * 0.94, hh), P(i + 2, r * 0.94, hh), dim(c, 1.45)); } };
  const logs = (pts, h) => { for (let i = 0; i + 1 < pts.length; i++) { const [a, b] = [pts[i], pts[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(l / 0.128); for (let j = 0; j < k; j++) log(a[0] + (b[0] - a[0]) * j / k, a[1] + (b[1] - a[1]) * j / k, h); } };

  const blade = (p, a, len, w, rise, fall, col, col2, n = 5) => { const c = Math.cos(a), s = Math.sin(a), f = (t) => { const o = len * t * (0.5 + 0.35 * t); return [p[0] + c * o, p[1] + len * (rise * t - fall * t * t), p[2] - s * o]; }, W = (t) => w * Math.sin(Math.PI * (0.1 + 0.9 * t) ** 0.85) + (t < 0.05 ? w * 0.05 : 0); let L0, C0, R0; for (let i = 0; i <= n; i++) { const t = i / n, m = f(t), k = W(t), y = k * 0.35, l = [m[0] - s * k, m[1] + y, m[2] - c * k], r = [m[0] + s * k, m[1] + y, m[2] + c * k], q = mix(col, col2, t * 0.7), up = unit([c * 0.35, 1, -s * 0.35]); if (i) { const b = 0.88 + rnd() * 0.2; L.quad(C0, m, l, L0, dim(q, b), up); L.quad(R0, r, m, C0, dim(q, b * 0.8), up); } [L0, C0, R0] = [l, m, r]; } };
  const cage = (e, n, rot, s = 0.3) => { const y = at(e, n), I = C(0x2b2724), h = 0.56, co = Math.cos(rot), si = Math.sin(rot), P = (x, z) => [e + x * co - z * si, n + x * si + z * co], b = 0.011;
    for (let i = -3; i <= 3; i++) for (const q of [-1, 1]) { box(...P(i * s / 3, q * s), y - 0.03, y + h, b, b, rot, I); if (Math.abs(i) < 3) box(...P(q * s, i * s / 3), y - 0.03, y + h, b, b, rot, I); }
    for (const Y of [0.03, h - 0.02]) for (const q of [-1, 1]) { box(...P(0, q * s), y + Y, y + Y + 0.022, s, b * 1.2, rot, I); box(...P(q * s, 0), y + Y, y + Y + 0.022, b * 1.2, s, rot, I); }
    for (let i = -2; i <= 2; i++) box(...P(i * s / 3, 0), y + h - 0.012, y + h, b * 0.8, s, rot, I);
    box(...P(0, 0), y - 0.02, y + 0.1, 0.05, 0.05, rot, I); box(...P(0, 0.03), y + 0.12, y + 0.36, 0.17, 0.045, rot, C(0x35383c), 0.5); box(...P(0, -0.035), y + 0.14, y + 0.35, 0.145, 0.012, rot, C(0x9aa4a8), 0.5); world.addCircle(e, -n, s + 0.04); };
  const G = new Bag(); { const c0 = [0.24, 0.34, 0.2], c1 = [1.05, 1.0, 0.62]; for (let i = 0; i < 68; i++) { const a = i * 2.39996 + H(i, 21) * 0.5, q = (i + 0.5) / 68, r0 = 0.3 * Math.sqrt(q), len = 0.66 + H(i, 22) * 0.36, lean = 0.3 + q * 0.62, w = 0.016 + H(i, 23) * 0.008, k = 0.72 + H(i, 24) * 0.5, c = Math.cos(a), s = Math.sin(a), f = (t) => { const o = r0 + len * lean * t * (0.62 + 0.38 * t); return [c * o, len * ((1.55 - q * 0.15) * t - (0.95 + q * 0.72) * t * t), s * o]; }; let A0, B0; for (let j = 0; j <= 3; j++) { const t = j / 3, m = f(t * (0.98 + 0.02)), z = w * (1 - t * t * 0.4), col = dim(mix(c0, c1, Math.min(1, t * 1.6)), k), n = unit([c * 0.5, 1, s * 0.5]), l = [m[0] - s * z, m[1], m[2] + c * z], r = [m[0] + s * z, m[1], m[2] - c * z]; if (j === 3) G.tri(A0, B0, m, dim(c1, k), n); else if (j) G.quad(A0, B0, r, l, col, n); [A0, B0] = [l, r]; } } }
  const clumps = []; const grass = (e, n, s, h = 1) => clumps.push([e, n, s, h]);
  const leafMat = (o) => { const m = mat(0xffffff, { vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, ...o }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal *= faceDirection;\n#endif').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * 0.08;'); }; return m; }; // 葉子兩面一樣亮、背光面稍微提亮
  const clumpMesh = () => { const im = new THREE.InstancedMesh(G.geo(), leafMat(), clumps.length), M = new THREE.Matrix4(), q4 = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), cc = new THREE.Color();
    clumps.forEach(([e, n, s, h], i) => { const g = H(i, 31); im.setMatrixAt(i, M.compose(new THREE.Vector3(e, at(e, n) - 0.02, -n), q4.setFromAxisAngle(Y, g * 6.28), new THREE.Vector3(s * 1.12, 1.1 * s * h * (0.92 + H(i, 32) * 0.2), s * 1.12))); im.setColorAt(i, cc.set(g > 0.6 ? 0x7c7f1c : g > 0.3 ? 0x6c791b : 0x5c7019)); mound(e, n, 0.36 * s); });
    return im; };
  return { L, S, D, T, at, C, dim, rnd, box4, leaf, bloom, blob, bush, hedge, tube, lathe, box, SOIL, WOOD, MULCH, mound, log, logs, ico, blade, cage, grass, clumpMesh, leafMat };
}

export function buildGarden(scene, world) {
  const { L, S, D, T, at, C, dim, rnd, bloom, blob, bush, hedge, tube, lathe, box, SOIL, MULCH, mound, log, logs, ico, blade, cage, grass, clumpMesh, leafMat } = plants(world);
  // ---- 雲片盆景：樹幹＋幾枝＋幾團扁球，外面一圈木樁
  const bonsai = (e, n, h, ring, o, pads) => {
    const y = at(e, n), k = 0.3, bark = C(0x64574a), base = [e, y + 0.05, -n], f = [e + 0.1, y + h * 0.3, -n + 0.05], top = pads[0], tp = [e + top[0], y + top[1] - top[3] * 0.4, -n - top[2]];
    tube([[e, y - 0.05, -n], [e - 0.04, y + 0.22, -n + 0.02], [e + 0.07, y + h * 0.17, -n], f], [0.17, 0.115, 0.1, 0.105], bark, 8, false); tube([base.map((q, i) => q + [0.12, 0, 0.06][i]), [e + 0.1, y + 0.3, -n + 0.08], [e + 0.02, y + h * 0.2, -n + 0.06]], [0.09, 0.055, 0.05], dim(bark, 0.85), 6, false);
    tube([mix(f, [e + 0.07, y + h * 0.17, -n], 0.35), mix(f, tp, 0.5).map((q, i) => q + [0.1, 0, -0.08][i]), tp], [0.1, 0.075, 0.05], bark, 7);
    for (const [i, p] of pads.entries()) { const c = [e + p[0], y + p[1], -n - p[2]]; if (i) { const s = mix(f, tp, k * (p[1] / h)); tube([s, [(s[0] + c[0]) / 2, Math.min(s[1], c[1]) + 0.05 + Math.abs(s[1] - c[1]) * 0.25, (s[2] + c[2]) / 2], [c[0], c[1] - p[3] * 0.3, c[2]]], [0.065, 0.05, 0.03], bark, 6); } blob(c[0], c[1], -c[2], p[4], p[3] * 1.4, p[4] * 0.94, { under: 0.5, amp: 0.2, freq: 2.1, ...o }, p[4] > 0.6 ? 3 : 2); }
    const m = Math.round(ring * 6.283 / 0.128); for (let i = 0; i < m; i++) { const a = i / m * 6.28319; log(e + Math.cos(a) * ring, n + Math.sin(a) * ring, 0.3); }
    lathe(e, n, [[ring - 0.03, 0.2, 1], [ring * 0.55, 0.255, 1.1], [0, 0.28, 0.9]], 14, MULCH); world.addCircle(e, -n, ring + 0.06);
  };

  // ================================================================ 鋪石廣場（八角形）、邊上的磚條、灰石板小路
  const PC = [1029.75, -672.3], R = 2.95, rad = (a) => { const q = Math.abs(((a / (Math.PI / 4)) % 1 + 1) % 1 - 0.5) * Math.PI / 4; return R / Math.cos(Math.PI / 8 - Math.abs(Math.PI / 8 - q)); };
  const oct = Array.from({ length: 8 }, (_, i) => { const a = (i + 0.5) * Math.PI / 4, r = R / Math.cos(Math.PI / 8); return [PC[0] + Math.cos(a) * r, PC[1] + Math.sin(a) * r]; }), pav = (e, n) => [e, at(e, n) + 0.018, -n], puv = (e, n) => [e / 2.6, n / 2.6];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { // 每一瓣切四圈，跟著地面走
    const a = oct[i], b = oct[(i + 1) % 8], P = (p, t) => [PC[0] + (p[0] - PC[0]) * t, PC[1] + (p[1] - PC[1]) * t], v = [P(a, j / 4), P(a, (j + 1) / 4), P(b, (j + 1) / 4), P(b, j / 4)], c = [0, 1, 2, 3].map((q) => { const s = 0.92 + 0.16 * H(i * 4 + j + (q > 1 ? 4 : 0), 71); return [s, s, s]; }), w = v.map((q) => pav(...q)), u = v.map((q) => puv(...q)), up = [0, 1, 0];
    if (j) D.quad(w[0], w[1], w[2], w[3], c, up, u); else D.tri(w[0], w[1], w[2], c.slice(0, 3), up, u.slice(0, 3));
  }
  for (let i = 0; i < 8; i++) { const a = oct[i], b = oct[(i + 1) % 8], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.round(l / 0.4), rot = Math.atan2(b[1] - a[1], b[0] - a[0]); for (let j = 0; j < k; j++) { const t = (j + 0.5) / k, e = a[0] + (b[0] - a[0]) * t, n = a[1] + (b[1] - a[1]) * t; box(e, n, at(e, n) - 0.04, at(e, n) + 0.028 + H(i * 9 + j, 2) * 0.008, l / k / 2 - 0.008, 0.05, rot, dim(C(0x7d6551), 0.85 + H(i * 9 + j, 5) * 0.3)); } }
  // 小路：兩排石板，從廣場東南角沿著島的東邊往南到路緣（cat_NE 的左邊、east_farther 的右邊都看得到）
  for (const [A, B] of [[[1033.0, -674.9], [1032.75, -682.0]], [[1006.43, -668.33], [1009.09, -662.85]]]) { const pl = Math.hypot(B[0] - A[0], B[1] - A[1]), pt = [(B[0] - A[0]) / pl, (B[1] - A[1]) / pl], ps = [-pt[1], pt[0]], pn = Math.round(pl / 0.74);
  for (let i = 0; i < pn; i++) for (const s of [-1, 1]) {
    const j = i * 2 + (s > 0 ? 1 : 0), u0 = i * pl / pn + 0.015, u1 = (i + 1) * pl / pn - 0.015, v0 = s > 0 ? 0.015 : -0.74, v1 = s > 0 ? 0.74 : -0.015, y = 0.016 + H(j, 40) * 0.008, k = Math.floor(H(j, 41) * 4), U = (k & 1) / 2, V = (k >> 1) / 2, c = dim([1, 1, 1], 0.86 + H(j, 42) * 0.26);
    const w = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([a, b]) => { const e = A[0] + pt[0] * a + ps[0] * b, n = A[1] + pt[1] * a + ps[1] * b; return [e, at(e, n) + y, -n]; }), lo = w.map((q) => [q[0], q[1] - 0.06, q[2]]), uv = [[U + 0.01, V + 0.01], [U + 0.49, V + 0.01], [U + 0.49, V + 0.49], [U + 0.01, V + 0.49]];
    T.quad(...w, c, [0, 1, 0], uv); for (let q = 0; q < 4; q++) { const z = (q + 1) % 4; T.quad(lo[q], lo[z], w[z], w[q], dim(c, 0.7), null, [uv[q], uv[z], uv[z], uv[q]]); }
  } }

  // ================================================================ 貓的兩側、後面：方形綠籬＋龍船花、木樁矮圍
  const RED = C(0xe2431c), MAG = C(0xc23a9a), ixora = { col: C(0x2c4a18), col2: C(0x587a25), leaf: 58, size: 0.115, bloom: 9, br: 0.055, bcol: RED, amp: 0.05 };
  hedge(1024.4, -669.35, 1028.85, -669.35, 0.95, 0.98, ixora); hedge(1024.4, -673.62, 1028.65, -673.62, 0.85, 0.98, ixora); hedge(1024.75, -669.95, 1024.75, -673.1, 0.8, 0.9, { ...ixora, bloom: 3 });
  logs([[1026.2, -668.74], [1029.02, -668.74], [1029.02, -669.94]], 0.34); logs([[1028.82, -673.12], [1028.82, -674.14], [1027.9, -674.14]], 0.34);
  const cream = { col: C(0x7d8a4c), col2: C(0xc4c48a), leaf: 90, size: 0.13, amp: 0.2 }; bush(1028, -668.12, 0.36, 0.62, cream, 2); bush(1027.05, -668.1, 0.4, 0.7, cream, 2); bush(1026, -668.2, 0.34, 0.58, cream, 2);
  // ================================================================ 盆景樹
  const pine = { col: C(0x35501a), col2: C(0x6f8a2c), leaf: 67, size: 0.135 };
  bonsai(1030.9, -666.65, 3.05, 0.85, pine, [[0.0, 2.72, 0.05, 0.34, 0.6], [0.12, 1.95, -0.1, 0.5, 0.86], [-0.95, 1.86, 0.15, 0.3, 0.5], [0.98, 1.62, 0.2, 0.3, 0.52], [-0.62, 1.42, -0.55, 0.26, 0.44], [0.5, 2.4, 0.5, 0.26, 0.4]]);
  bonsai(1026.8, -674.77, 2.95, 0.7, { ...pine, col2: C(0x7d8d2e) }, [[0.1, 2.35, 0.05, 0.55, 0.84], [0.95, 1.75, -0.1, 0.3, 0.46], [-0.85, 1.7, 0.1, 0.32, 0.52], [-0.1, 1.45, -0.45, 0.26, 0.4]]);
  bonsai(1021.6, -671.4, 2.6, 0.7, { ...pine, col2: C(0x55802a) }, [[0.05, 2.25, 0, 0.34, 0.56], [-0.6, 1.72, 0.2, 0.28, 0.46], [0.66, 1.6, -0.12, 0.3, 0.5], [0.05, 1.42, 0.5, 0.26, 0.42]]);
  // ================================================================ 圓灌木
  const grey = { col: C(0x3f4029), col2: C(0x6c7044), leaf: 67, size: 0.13, bloom: 3, br: 0.035, bcol: C(0xc58fb8) }, green = { col: C(0x2f531c), col2: C(0x55812b), leaf: 67, size: 0.135 }, olive = { col: C(0x3c4a20), col2: C(0x6d7a34), leaf: 67, size: 0.13 }, mauve = { col: C(0x2c421b), col2: C(0x4f6c2b), leaf: 67, size: 0.13, bloom: 13, br: 0.045, bcol: MAG, amp: 0.3 };
  bush(1028, -665.85, 0.9, 1.25, grey); bush(1026, -666.45, 0.68, 1.0, green); bush(1024.75, -667.5, 0.75, 1.12, olive); bush(1023.3, -666.75, 0.7, 0.92, grey); bush(1021.5, -667.1, 0.62, 0.8, { ...green, bloom: 3, br: 0.04, bcol: MAG });
  bush(1031.4, -665.4, 0.5, 0.8, mauve); bush(1031.0, -664.3, 0.55, 0.78, mauve); bush(1032.0, -666.9, 0.5, 0.95, olive);
  bush(1030.2, -677.3, 0.78, 1.12, olive); bush(1029.7, -676.45, 0.5, 0.68, mauve); bush(1022.3, -672.55, 0.6, 0.8, grey); bush(1018.9, -667.1, 0.55, 0.72, olive); bush(1016.5, -665.7, 0.5, 0.62, green);
  // ================================================================ 牌坊東側：紫褐矮籬＋龍船花（沿著島的南邊）、後面一段綠籬、兩叢深紅朱蕉。u = 從牌坊往東、v = 往北
  const Q = (u, v) => [1004.7 + 0.9 * u + 0.436 * v, -664.0 - 0.436 * u + 0.9 * v], row = (u0, v0, u1, v1, w, h, o) => hedge(...Q(u0, v0), ...Q(u1, v1), w, h, o);
  const purple = { col: C(0x3a2830), col2: C(0x584340), leaf: 58, size: 0.12, amp: 0.1, step: 0.34, round: 0.2 }, low = { ...ixora, bloom: 20, br: 0.062, amp: 0.08, step: 0.34, round: 0.18, leaf: 58 };
  row(4.5, -1.9, 13.4, -2.0, 1.0, 0.62, purple); row(5.4, -0.65, 13.6, -0.7, 1.2, 0.66, low); row(4.6, 1.75, 9.2, 2.1, 0.8, 0.72, { ...ixora, bloom: 0.8, step: 0.34, leaf: 58, amp: 0.08 });
  // 長葉：一片沿著中線往外彎、中間寬兩頭尖；n 段；美人蕉、朱蕉用
  for (const [u, v] of [[6.2, 0.65], [8.6, 0.75]]) { const [e, n] = Q(u, v), y = at(e, n); mound(e, n, 0.5); for (let k = 0; k < 4; k++) { const E = e + (H(k, 81) - 0.5) * 0.4, N = n + (H(k, 82) - 0.5) * 0.4, h = 0.7 + H(k, 83) * 0.75; tube([[E, y - 0.03, -N], [E, y + h, -N]], [0.025, 0.018], C(0x5a4038), 5); for (let i = 0; i < 13; i++) blade([E, y + h - 0.02 * i, -N], i * 2.4 + k, 0.42 + H(i, k + 84) * 0.22, 0.045, 1.15 - i * 0.06, 0.55 + i * 0.03, C(0x5c1c2a), C(0x8f2b40), 3); } }
  // ================================================================ 牌坊西側：大陶盆種美人蕉
  const TERRA = C(0x9c5539), CANNA = C(0x274d1e), CANNA2 = C(0x4a7a2c);
  for (const [p, [e, n, r]] of [[993.0, -659.7, 0.66], [990.0, -658.25, 0.7]].entries()) {
    const y = at(e, n); lathe(e, n, [[r * 0.6, -0.04, 0.7], [r * 0.64, 0.06, 0.8], [r * 0.78, 0.2, 0.92], [r * 0.9, 0.36, 1], [r * 0.93, 0.4, 0.8], [r * 0.93, 0.42, 1.05], [r * 1.0, 0.44, 1.1], [r * 1.0, 0.54, 1.18], [r * 0.9, 0.55, 0.9], [r * 0.86, 0.46, 1]], 26, TERRA); lathe(e, n, [[r * 0.88, 0.47, 1], [r * 0.4, 0.51, 1.1], [0, 0.52, 1]], 12, SOIL); world.addCircle(e, -n, r + 0.04);
    for (let k = 0; k < 15; k++) { const a = k * 2.4, d = r * 0.68 * Math.sqrt((k + 0.5) / 15), E = e + Math.cos(a) * d, N = n + Math.sin(a) * d, h = 0.75 + H(k, p + 90) * 0.75, tx = Math.cos(a) * 0.16 * d / r, tz = Math.sin(a) * 0.16 * d / r, P = (t) => [E + tx * t, y + 0.48 + h * t, -N - tz * t]; tube([P(0), P(1)], [0.026, 0.014], C(0x5f8a3c), 5, false);
      for (let i = 0; i < 6; i++) blade(P(0.18 + i * 0.16), a + i * 2.5 + H(k, i) * 0.8, 0.62 + H(k, i + 20) * 0.3, 0.072 + H(k, i + 40) * 0.028, 1.2 + i * 0.09, 0.62, CANNA, CANNA2, 4);
      if (k % 5 === 2) for (let i = 0; i < 4; i++) { const q = P(1.06 + i * 0.05); q[0] += (H(k, i + 60) - 0.5) * 0.12; q[2] += (H(k, i + 64) - 0.5) * 0.12; bloom(q, unit([H(k, i + 68) - 0.5, 0.8, H(k, i + 72) - 0.5]), 0.06, C(0xe8552a)); } }
  }
  // ================================================================ 黑色鐵籠地燈、幾塊石頭
  cage(1033.3, -673.9, 0.5); cage(1002.9, -662.0, -0.45); cage(1001.6, -664.3, -0.45); cage(1006.7, -665.5, -0.45);
  for (const [e, n, r] of [[1029.2, -665.05, 0.16], [1027.05, -665.45, 0.13], [1032.05, -667.85, 0.14], [1029.85, -667.7, 0.17], [1031.9, -675.9, 0.15]]) { const p = ico(1), y = at(e, n); for (let i = 0; i < p.length; i += 9) { const f = (j) => { const k = r * (1 + 0.35 * noise(p[j] * 1.7 + e, p[j + 1] * 1.7, p[j + 2] * 1.7)); return [e + p[j] * k * 1.35, y + r * 0.35 + p[j + 1] * k * 0.8, -n + p[j + 2] * k]; }; S.tri(f(i), f(i + 3), f(i + 6), dim(C(0x7a6d5c), 0.85 + H(i, 7) * 0.3)); } }

  // ================================================================ 長葉草：一叢 68 片，往外彎下去；每叢換大小、方向、深淺
  for (const q of [[1032.16, -664.6, 1.15, 1.05], [1031.95, -664.0, 1.0], [1031.78, -664.85, 1.1], [1032.17, -665.4, 1.05], [1032.28, -666.2, 0.8], [1031.53, -664.1, 0.85], [1031.70, -664.4, 0.7], [1030.80, -664.95, 0.8], [1029.50, -665.25, 0.75], [1029.30, -666.4, 0.8], [1028.90, -667.2, 0.75], [1031.97, -667.0, 0.6],       // 北側
    [1031.50, -676.1, 1.15, 1.05], [1030.60, -675.7, 0.95], [1031.80, -677.2, 1.0], [1030.80, -678.3, 0.95], [1031.70, -676.25, 0.85], [1030.80, -676.85, 0.85], [1030.60, -675.85, 0.75], [1029.20, -675.55, 0.7], [1028.60, -675.9, 0.62], [1023.70, -672.8, 0.62], [1023.20, -673.2, 0.58],                                 // 南側
    [1020.50, -667.8, 0.7], [1020.00, -666.1, 0.65], [1017.70, -665.5, 0.65]]) grass(...q);
  const im = clumpMesh();

  const add = (m) => { m.castShadow = m.receiveShadow = true; scene.add(m); return m; }, vc = { vertexColors: true };
  add(new THREE.Mesh(L.geo(), leafMat())); add(im); add(new THREE.Mesh(S.geo(), mat(0xffffff, { ...vc, roughness: 0.9 })));
  const pm = paverMap(); pm.wrapS = pm.wrapT = THREE.RepeatWrapping; pm.anisotropy = 8; add(new THREE.Mesh(D.geo(), mat(0xffffff, { ...vc, map: pm, roughness: 0.92 }))).castShadow = false;
  add(new THREE.Mesh(T.geo(), mat(0xffffff, { ...vc, map: slabMap(), roughness: 0.92 }))).castShadow = false;
}
