// 小一點的植物（第 61 版）：檳榔樹、紅桿椰子、香蕉、扇葉棕櫚、朱蕉、灌木、九重葛、黃蟬、雜草、蔓草。照街景上的古晉路邊做的，形狀都是程式長出來的。
// 每一種兩三個造型、近的和遠的兩版；用 world.nearInst 只畫附近看得到的。位置在 outer.json 的 plants：[x, y, 種類, 大小, 高度倍數, …]（tools/pad_blocks.py 的 PLANTS）。
const THREE = window.THREE;
export const KIND = { areca: 0, lipstick: 1, banana: 2, fan: 3, cordyline: 4, shrub: 5, pink: 6, yellow: 7, weed: 8, tall: 9, creeper: 10, conifer: 11, bismarck: 12 };
const rng = (s) => { let a = s * 7919 + 13; return () => { a = (a * 16807) % 2147483647; return a / 2147483647; }; };
const C = (h, k = 1) => { const c = new THREE.Color(h).convertSRGBToLinear(); return [c.r * k, c.g * k, c.b * k]; };
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// 網格：三角形一片一片加；葉子的法線往上、往外偏，整叢看起來才是一團
function soup() {
  const p = [], n = [], c = [], w = [];
  const tri = (a, b, d, col, sway = 0, up = 0.55, mid = null) => {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
    let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; if (y < 0) { x = -x; y = -y; z = -z; }
    if (mid) { const mx = (a[0] + b[0] + d[0]) / 3 - mid[0], my = (a[1] + b[1] + d[1]) / 3 - mid[1], mz = (a[2] + b[2] + d[2]) / 3 - mid[2], q = Math.hypot(mx, my, mz) || 1; x = x * 0.3 + mx / q; y = y * 0.3 + my / q + 0.35; z = z * 0.3 + mz / q; }
    y += up; const m = Math.hypot(x, y, z) || 1; x /= m; y /= m; z /= m;
    const cs = Array.isArray(col[0]) ? col : [col, col, col], ws = Array.isArray(sway) ? sway : [sway, sway, sway];
    [a, b, d].forEach((q, i) => { p.push(q[0], q[1], q[2]); n.push(x, y, z); c.push(...cs[i]); w.push(ws[i]); });
  };
  const quad = (a, b, d, e, col, sway, up, mid) => { tri(a, b, d, Array.isArray(col[0]) ? [col[0], col[1], col[2]] : col, Array.isArray(sway) ? [sway[0], sway[1], sway[2]] : sway, up, mid); tri(a, d, e, Array.isArray(col[0]) ? [col[0], col[2], col[3]] : col, Array.isArray(sway) ? [sway[0], sway[2], sway[3]] : sway, up, mid); };
  // 圓柱：沿著一串點，法線朝外
  const tube = (pts, rs, cols, seg = 6) => { for (let i = 0; i + 1 < pts.length; i++) for (let k = 0; k < seg; k++) { const a = k / seg * 6.2832, b = (k + 1) / seg * 6.2832, q = (j, t) => [pts[j][0] + Math.cos(t) * rs[j], pts[j][1], pts[j][2] + Math.sin(t) * rs[j]], v = [q(i, a), q(i, b), q(i + 1, b), q(i + 1, a)], N = [a, b, b, a].map((t) => [Math.cos(t), 0.1, Math.sin(t)]), co = [cols[i], cols[i], cols[i + 1], cols[i + 1]]; for (const t of [[0, 2, 1], [0, 3, 2]]) for (const j of t) { p.push(...v[j]); n.push(...N[j]); c.push(...co[j]); w.push(0); } } };
  const done = () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(p), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(c), 3)); g.setAttribute('sway', new THREE.BufferAttribute(new Float32Array(w), 1)); return g; };
  return { tri, quad, tube, done };
}
// 羽狀葉：從 o 往方位 az 長出去，起始仰角 el、一路往下彎 droop，長 L、小葉長 W；lo = 遠的版本（整片帶子）
function frond(S, r, o, az, el, droop, L, W, col, lo, hang = 0.45) {
  const n = lo ? 3 : 9, P = [], step = L / n; let p = o.slice(), a = el; const cx = Math.cos(az), cz = Math.sin(az);
  for (let i = 0; i <= n; i++) { P.push(p.slice()); p = [p[0] + cx * Math.cos(a) * step, p[1] + Math.sin(a) * step, p[2] + cz * Math.cos(a) * step]; a -= droop / n * (0.6 + 0.8 * i / n); }
  const side = [-cz, 0, cx], ww = (t) => W * Math.sin(Math.PI * Math.min(1, 0.16 + 0.8 * t)), dk = mul(col, 0.62), lt = mix(col, [col[0] * 1.5, col[1] * 1.3, col[2]], 0.5);
  for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, a0 = P[i], a1 = P[i + 1];
    for (const s of [-1, 1]) { const tip = (q, t, f) => { const w = ww(t); return [q[0] + side[0] * s * w * 0.9 + cx * w * f, q[1] - w * hang, q[2] + side[2] * s * w * 0.9 + cz * w * f]; };
      if (lo) S.quad(a0, a1, tip(a1, t1, 0.3), tip(a0, t0, 0.3), [dk, dk, lt, lt], [t0, t1, t1, t0].map((v) => v * 0.9), 0.5);
      else { const m = [(a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, (a0[2] + a1[2]) / 2], j = 0.85 + 0.3 * r(); S.tri(a0, m, tip(a0, t0 * j, 0.45), [dk, dk, lt], [t0, t0, t0 + 0.2], 0.5); S.tri(m, a1, tip(m, (t0 + t1) / 2 * j, 0.5), [dk, dk, lt], [t0, t1, t1 + 0.2], 0.5); } } }
  if (!lo) for (let i = 0; i + 1 < P.length; i += 3) { const q = P[Math.min(i + 3, n)], h = 0.018 * (1 - i / n) + 0.006; S.quad([P[i][0] + side[0] * h, P[i][1] + 0.01, P[i][2] + side[2] * h], [P[i][0] - side[0] * h, P[i][1] + 0.01, P[i][2] - side[2] * h], [q[0] - side[0] * h, q[1] + 0.01, q[2] - side[2] * h], [q[0] + side[0] * h, q[1] + 0.01, q[2] + side[2] * h], C('#9aa05a'), i / n, 0.5); }
}
const G = ['#4a7230', '#588036', '#40682a', '#68893c'].map((h) => C(h));
const SHAPES = {
  // 檳榔樹（Jalan Ban Hock 路邊那種）：又細又高、灰綠色有環紋的桿子、一截綠色的鞘、上面八九片葉子
  areca: (S, r, lo) => { const H = 7.6 + 1.6 * r(), b = (r() - 0.5) * 0.7, n = lo ? 2 : 9, at = (t) => [b * t * t, H * t, b * 0.5 * t], P = [], R = [], K = []; for (let i = 0; i <= n; i++) { P.push(at(i / n)); R.push(0.13 - 0.045 * i / n); K.push(C(i % 2 ? '#b9b8a6' : '#98998a')); } S.tube(P, R, K, lo ? 4 : 7); const t = at(1), g = [t[0], t[1] + 0.95, t[2]]; S.tube([t, [t[0], t[1] + 0.35, t[2]], g], [0.1, 0.12, 0.06], [C('#6f9a4a'), C('#5f8f42'), C('#5f8f42')], lo ? 4 : 7); const m = lo ? 9 : 11; for (let i = 0; i < m; i++) { const k = i / m, el = 1.15 - 0.95 * ((i * 4) % m) / m; frond(S, r, g, k * 6.2832 + r() * 0.4, el, 1.5 + 0.5 * r(), 1.9 + 0.5 * r(), 0.72, G[i % 4], lo, 0.5); } if (!lo) for (let i = 0; i < 12; i++) { const a = r() * 6.3, q = [t[0] + Math.cos(a) * 0.22, t[1] - 0.1 - 0.35 * r(), t[2] + Math.sin(a) * 0.22]; S.tri(q, [q[0] + 0.07, q[1] - 0.1, q[2]], [q[0] - 0.02, q[1] - 0.12, q[2] + 0.07], C(i % 2 ? '#c8803a' : '#a8a04a'), 0.1); } },
  // 紅桿椰子：一叢細細的桿子，鞘是紅的，葉子往上站
  lipstick: (S, r, lo) => { const m = lo ? 6 : 9; for (let i = 0; i < m; i++) { const a = i * 2.4, d = 0.12 + 0.55 * Math.sqrt(i / m), h = 1.6 + 4.0 * r() * (1 - 0.35 * i / m) + (i < 3 ? 1.6 : 0), x = Math.cos(a) * d, z = Math.sin(a) * d, lx = x * 1.9, lz = z * 1.9, T = [lx, h, lz]; S.tube([[x, 0, z], T], [0.05, 0.04], [C('#9aa070'), C('#b0aa72')], lo ? 3 : 5); const c = [lx, h + 0.85, lz]; S.tube([T, c], [0.055, 0.03], [C('#d0402e'), C('#dc5a38')], lo ? 3 : 5); const k = lo ? 4 : 5; for (let j = 0; j < k; j++) frond(S, r, c, j / k * 6.2832 + a, 1.25 - 0.35 * r(), 0.9 + 0.4 * r(), 1.5 + 0.4 * r(), 0.42, G[(i + j) % 4], lo, 0.35); } },
  // 香蕉：三四根，寬寬的葉子、葉緣裂開
  banana: (S, r, lo) => { const m = 4; for (let i = 0; i < m; i++) { const a = i * 2.1, d = i ? 0.45 + 0.3 * r() : 0, h = (i ? 1.3 : 2.1) + 0.5 * r(), x = Math.cos(a) * d, z = Math.sin(a) * d, T = [x * 1.2, h, z * 1.2]; S.tube([[x, 0, z], T], [0.14, 0.08], [C('#a8a468'), C('#a8b468')], lo ? 4 : 7); const k = lo ? 5 : 7; for (let j = 0; j < k; j++) { const az = j / k * 6.2832 + a + r() * 0.5, L = 1.5 + 0.6 * r(), W = 0.3, n = lo ? 3 : 6, cx = Math.cos(az), cz = Math.sin(az); let p = T.slice(), e = 1.2 - 0.7 * r(); const P = []; for (let q = 0; q <= n; q++) { P.push(p.slice()); p = [p[0] + cx * Math.cos(e) * L / n, p[1] + Math.sin(e) * L / n, p[2] + cz * Math.cos(e) * L / n]; e -= 1.5 / n; } const c0 = C(j % 3 ? '#7a9a42' : '#93aa4c'), c1 = mul(c0, 0.72); for (let q = 0; q < n; q++) for (const s of [-1, 1]) { const w = (t) => W * Math.sin(Math.PI * Math.min(0.97, 0.12 + 0.86 * t)), e0 = (u, t) => [u[0] - cz * s * w(t), u[1] - 0.06 - 0.1 * r(), u[2] + cx * s * w(t)], t0 = q / n + 0.02, t1 = (q + 1) / n - (lo ? 0 : 0.03); S.quad(P[q], P[q + 1], e0(P[q + 1], t1), e0(P[q], t0), [c1, c1, c0, c0], [t0, t1, t1, t0], 0.6); } } } },
  // 扇葉棕櫚
  fan: (S, r, lo) => { const H = 3.6 + r(); S.tube([[0, 0, 0], [0.05, H * 0.5, 0], [0.1, H, 0.05]], [0.16, 0.12, 0.13], [C('#a0958a'), C('#b0a594'), C('#94836a')], lo ? 4 : 7); const m = lo ? 11 : 17; for (let i = 0; i < m; i++) { const az = i * 2.4, el = 1.2 - 1.9 * i / m, L = 0.9 + 0.2 * r(), cx = Math.cos(az), cz = Math.sin(az), b = [0.1 + cx * Math.cos(el) * L, H + 0.1 + Math.sin(el) * L, 0.05 + cz * Math.cos(el) * L]; if (!lo) S.quad([0.1, H, 0.05], [0.13, H, 0.05], [b[0] + 0.02, b[1], b[2]], [b[0], b[1], b[2]], C('#8a9a5a'), 0.2); const k = lo ? 5 : 9, R = 0.85, sx = -cz, sz = cx, ve = el - 0.5, ux = cx * Math.cos(ve), uy = Math.sin(ve), uz = cz * Math.cos(ve), col = i > m * 0.8 ? C('#a59a5a') : G[i % 4]; for (let j = 0; j < k; j++) { const t0 = -1.9 + 3.8 * j / k, t1 = -1.9 + 3.8 * (j + 1) / k, tm = (t0 + t1) / 2, f = (t, q) => [b[0] + (ux * Math.cos(t) + sx * Math.sin(t)) * q, b[1] + uy * Math.cos(t) * q - q * q * 0.12, b[2] + (uz * Math.cos(t) + sz * Math.sin(t)) * q]; S.quad(b, f(t0, R * 0.6), f(tm, R), f(t1, R * 0.6), [mul(col, 0.6), mul(col, 0.9), col, mul(col, 0.9)], [0.2, 0.5, 0.8, 0.5], 0.6); } } },
  // 霸王棕（總督府門口那條路）：矮矮粗粗的桿子，銀灰藍色的大扇子
  bismarck: (S, r, lo) => { const H = 2.7 + 1.3 * r(), B = ['#8fa8a4', '#9db3ac', '#7d9a92', '#a9bab2'].map((h) => C(h, 1.3)); S.tube([[0, 0, 0], [0.05, H * 0.5, 0], [0.1, H, 0.05]], [0.3, 0.24, 0.26], [C('#a08e7c'), C('#ab9882'), C('#94826c')], lo ? 4 : 7); const m = lo ? 11 : 17; for (let i = 0; i < m; i++) { const az = i * 2.4, el = 1.35 - 1.75 * i / m, L = 1.5 + 0.3 * r(), cx = Math.cos(az), cz = Math.sin(az), b = [0.1 + cx * Math.cos(el) * L, H + 0.1 + Math.sin(el) * L, 0.05 + cz * Math.cos(el) * L]; if (!lo) S.quad([0.1, H, 0.05], [0.16, H, 0.05], [b[0] + 0.02, b[1], b[2]], [b[0], b[1], b[2]], C('#a8b5a8'), 0.2); const k = lo ? 5 : 9, R = 1.75, sx = -cz, sz = cx, ve = el - 0.5, ux = cx * Math.cos(ve), uy = Math.sin(ve), uz = cz * Math.cos(ve), col = i > m * 0.88 ? C('#a8936c') : B[i % 4]; for (let j = 0; j < k; j++) { const t0 = -1.9 + 3.8 * j / k, t1 = -1.9 + 3.8 * (j + 1) / k, tm = (t0 + t1) / 2, f = (t, q) => [b[0] + (ux * Math.cos(t) + sx * Math.sin(t)) * q, b[1] + uy * Math.cos(t) * q - q * q * 0.05, b[2] + (uz * Math.cos(t) + sz * Math.sin(t)) * q]; S.quad(b, f(t0, R * 0.6), f(tm, R), f(t1, R * 0.6), [mul(col, 0.6), mul(col, 0.9), col, mul(col, 0.9)], [0.2, 0.5, 0.8, 0.5], 0.6); } } },
  // 朱蕉：紅紫色的長葉，一叢三四根桿子
  cordyline: (S, r, lo) => { const m = lo ? 3 : 5; for (let i = 0; i < m; i++) { const a = i * 2.3, d = 0.1 + 0.28 * Math.sqrt(i), h = 0.5 + 1.0 * r(), x = Math.cos(a) * d, z = Math.sin(a) * d; S.tube([[x, 0, z], [x * 1.3, h, z * 1.3]], [0.025, 0.02], [C('#a08c78'), C('#a88a78')], 3); const k = lo ? 7 : 13; for (let j = 0; j < k; j++) { const az = j * 2.4, el = 1.35 - 1.3 * j / k, L = 0.42 + 0.16 * r(), y = h + 0.1 - 0.3 * j / k, cx = Math.cos(az), cz = Math.sin(az), o = [x * 1.3, y, z * 1.3], f = (t, s) => [o[0] + cx * Math.cos(el) * L * t - cz * s, o[1] + Math.sin(el) * L * t - 0.3 * L * t * t, o[2] + cz * Math.cos(el) * L * t + cx * s], col = C(['#a8284a', '#8a2340', '#c04464', '#6f2436', '#7a5a3a'][(i + j) % 5]); S.quad(f(0, 0), f(0.55, 0.055), f(1, 0), f(0.55, -0.055), [mul(col, 0.7), col, mul(col, 1.25), col], [0, 0.4, 0.8, 0.4], 0.5); } } },
  // 圓圓的灌木：一團葉片，裡面墊一個暗的核；花另外點上去
  shrub: (S, r, lo, o = {}) => { const mid = [0, 0.5, 0], n = lo ? 46 : 190, col = o.col || G, core = mul(col[2], 0.35); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832; S.quad([Math.cos(a) * 0.62, 0, Math.sin(a) * 0.62], [Math.cos(b) * 0.62, 0, Math.sin(b) * 0.62], [Math.cos(b) * 0.5, 0.62, Math.sin(b) * 0.5], [Math.cos(a) * 0.5, 0.62, Math.sin(a) * 0.5], core, 0, 0, mid); S.tri([Math.cos(a) * 0.5, 0.62, Math.sin(a) * 0.5], [Math.cos(b) * 0.5, 0.62, Math.sin(b) * 0.5], [0, 0.86, 0], core, 0, 0, mid); }
    for (let i = 0; i < n; i++) { const a = i * 2.39996, t = (i + 0.5) / n, el = Math.asin(Math.max(-0.35, 1 - 1.45 * t)), q = 0.86 + 0.3 * r() * (0.6 + Math.abs(Math.sin(a * 3))), ce = Math.cos(el), p = [Math.cos(a) * ce * 0.78 * q, 0.46 + Math.sin(el) * 0.56 * q, Math.sin(a) * ce * 0.78 * q]; if (p[1] < 0.04) p[1] = 0.05 + 0.1 * r(); const s = (lo ? 0.3 : 0.15) * (0.8 + 0.5 * r()), u = r() * 6.28, v = r() * 1.2 - 0.3, d = [Math.cos(u) * Math.cos(v) * s, Math.sin(v) * s + 0.02, Math.sin(u) * Math.cos(v) * s], e = [-Math.sin(u) * s * 0.42, s * 0.15, Math.cos(u) * s * 0.42], fl = o.flower && r() < o.dens, c = fl ? mul(o.flower[Math.floor(r() * o.flower.length)], 1) : mul(col[Math.floor(r() * col.length)], 0.62 + 0.5 * p[1] + 0.25 * r()); S.quad([p[0] - d[0], p[1] - d[1], p[2] - d[2]], [p[0] + e[0], p[1] + e[1], p[2] + e[2]], [p[0] + d[0], p[1] + d[1], p[2] + d[2]], [p[0] - e[0], p[1] - e[1], p[2] - e[2]], [mul(c, 0.72), c, mul(c, 1.12), c], 0.25, 0, mid); } },
  pink: (S, r, lo) => SHAPES.shrub(S, r, lo, { flower: [C('#d2457a'), C('#c23a6a'), C('#e07a9f')], dens: 0.42 }),
  yellow: (S, r, lo) => SHAPES.shrub(S, r, lo, { flower: [C('#e6c22a'), C('#dcae1e')], dens: 0.16 }),
  // 雜草、長草
  weed: (S, r, lo) => { const n = lo ? 9 : 26; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 0.34 * Math.sqrt(r()), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.16 + 0.34 * r(), b = a + (r() - 0.5) * 1.5, l = 0.1 + 0.22 * r(), w = lo ? 0.035 : 0.014, c = mul(G[i % 4], 0.9 + 0.5 * r()); S.tri([x - Math.sin(b) * w, 0, z + Math.cos(b) * w], [x + Math.sin(b) * w, 0, z - Math.cos(b) * w], [x + Math.cos(b) * l, h, z + Math.sin(b) * l], [mul(c, 0.55), mul(c, 0.55), mul(c, 1.25)], [0, 0, 0.5], 1.2); } for (let i = 0; i < (lo ? 3 : 7); i++) { const a = r() * 6.28, d = 0.3 * r(), x = Math.cos(a) * d, z = Math.sin(a) * d, s = 0.09 + 0.06 * r(), y = 0.05 + 0.1 * r(), c = mul(G[i % 4], 0.9); S.quad([x, y, z], [x + s, y + 0.05, z + s * 0.5], [x + s * 1.5, y + 0.02, z + s * 1.5], [x + s * 0.5, y + 0.05, z + s], c, 0.1, 1); } },
  tall: (S, r, lo) => { const n = lo ? 16 : 52; for (let i = 0; i < n; i++) { const a = r() * 6.28, d = 0.75 * Math.sqrt(r()), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.45 + 0.5 * r(), b = r() * 6.28, l = 0.12 + 0.3 * r(), w = lo ? 0.05 : 0.018, c = mix(mul(G[1], 1.25), C('#a8a84a'), 0.35 * r()); S.tri([x - Math.sin(b) * w, 0, z + Math.cos(b) * w], [x + Math.sin(b) * w, 0, z - Math.cos(b) * w], [x + Math.cos(b) * l, h, z + Math.sin(b) * l], [mul(c, 0.5), mul(c, 0.5), mul(c, 1.3)], [0, 0, 0.8], 1.4); } },
  // 蔓草：貼著地、大片葉子一層一層
  creeper: (S, r, lo) => { const n = lo ? 40 : 165; for (let i = 0; i < n; i++) { const a = i * 2.39996, d = 1.35 * Math.sqrt((i + 0.5) / n), x = Math.cos(a) * d, z = Math.sin(a) * d, y = 0.06 + (0.32 + 0.3 * r()) * (1 - d * d / 2.0), s = (lo ? 0.3 : 0.135) * (0.8 + 0.5 * r()), u = r() * 6.28, c = mul(G[i % 4], 0.5 + 0.55 * r()), q = (k, m, h) => [x + Math.cos(u + k) * s * m, y + h, z + Math.sin(u + k) * s * m]; S.quad(q(0, 1, -0.03), q(1.5, 0.75, 0.03), q(3.1, 1, 0.05), q(4.7, 0.75, 0.03), [mul(c, 1.1), c, mul(c, 0.7), c], 0.12, 0.9); } },
  // 柏樹一樣的深綠色尖塔
  conifer: (S, r, lo) => { const n = lo ? 90 : 430, mid = [0, 1.5, 0], k = C('#4f8048'); S.tube([[0, 0, 0], [0, 3.4, 0]], [0.5, 0.05], [mul(k, 0.45), mul(k, 0.45)], 7); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, a = i * 2.39996, R = 0.95 * (1 - t) ** 0.6 * (0.85 + 0.3 * r()), y = 0.15 + 3.7 * t, x = Math.cos(a) * R, z = Math.sin(a) * R, s = (lo ? 0.5 : 0.3) * (0.8 + 0.4 * r()), c = mul(k, 0.75 + 0.7 * r()); S.tri([x - Math.sin(a) * s * 0.4, y - s * 0.3, z + Math.cos(a) * s * 0.4], [x + Math.sin(a) * s * 0.4, y - s * 0.3, z - Math.cos(a) * s * 0.4], [x + Math.cos(a) * s * 0.35, y + s, z + Math.sin(a) * s * 0.35], [mul(c, 0.7), mul(c, 0.7), mul(c, 1.25)], 0.15, 0.55, mid); } },
};
const NAMES = Object.keys(KIND), VAR = [3, 2, 2, 2, 2, 3, 2, 2, 3, 2, 2, 2, 3];
// 近的畫到幾公尺、遠的畫到幾公尺、樹幹碰撞半徑、要不要投影子
const R1 = [55, 45, 45, 50, 30, 34, 34, 34, 22, 28, 34, 45, 60], R2 = [300, 220, 190, 220, 110, 150, 150, 150, 60, 90, 130, 240, 280], HIT = [0.16, 0.45, 0.4, 0.2, 0, 0, 0, 0, 0, 0, 0, 0.5, 0.4], CAST = [1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1];

export function plantMaterial(world) {
  const u = { uTime: { value: 0 } }, m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.5 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float sway; uniform float uTime; varying float vTone;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vec3 kI = instanceMatrix[3].xyz; float kP = dot(kI.xz, vec2(0.37, 0.53)), kG = 0.6 + 0.4 * sin(uTime * 0.41 + kP * 0.2);
        transformed += sway * kG * vec3(0.05 * sin(uTime * 1.7 + kP + position.y), 0.045 * sin(uTime * 2.1 + kP * 2.0 + position.x * 3.0), 0.05 * cos(uTime * 1.4 + kP + position.x));
        vTone = 0.5 + 0.5 * sin(kP * 5.1);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTone;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= mix(vec3(0.9, 0.95, 0.95), vec3(1.14, 1.06, 0.92), vTone);')
      .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 geometryNormal = normal; float faceDirection = 1.0;')   // 葉子兩面同一個法線
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n reflectedLight.indirectDiffuse *= vec3(1.15, 1.2, 1.0);');
  };
  m.customProgramCacheKey = () => 'plants'; world.anim.push((t) => { u.uTime.value = t % 3600; });
  return m;
}
const geos = new Map();
export const plantGeometry = (k, v, lo) => { const id = k + '/' + v + '/' + lo; if (!geos.has(id)) { const S = soup(); SHAPES[NAMES[k]](S, rng(k * 31 + v * 7 + 3), !!lo); geos.set(id, S.done()); } return geos.get(id); };

// L：[x, y, 種類, 大小, 高度倍數, …]
export function buildPlants(scene, world, L, { addCircle }) {
  const M = plantMaterial(world), sets = new Map(), o = new THREE.Object3D();
  for (let i = 0, n = 0; i < L.length; i += 5, n++) {
    const x = L[i], z = -L[i + 1], k = L[i + 2], s = L[i + 3], sy = L[i + 4], h = ((Math.imul(n + 1, 2654435761) >>> 0) % 9973) / 9973, v = Math.floor(h * 997) % VAR[k], y = (world.hAt ? world.hAt(x, z) : 0) - 0.03;
    o.position.set(x, y, z); o.rotation.set(0, h * 6.2832, 0); o.scale.set(s * (0.92 + 0.16 * h), s * sy * (0.94 + 0.12 * ((h * 13) % 1)), s * (0.92 + 0.16 * h)); o.updateMatrix();
    const id = k * 10 + v; if (!sets.has(id)) sets.set(id, []); sets.get(id).push([x, z, o.matrix.clone()]); if (HIT[k]) addCircle(x, z, HIT[k] * s);
  }
  for (const [id, list] of sets) { const k = Math.floor(id / 10), v = id % 10; for (const lo of [0, 1]) { const im = new THREE.InstancedMesh(plantGeometry(k, v, lo), M, list.length); im.castShadow = !lo && !!CAST[k]; im.receiveShadow = !lo; im.name = 'plant-' + NAMES[k]; scene.add(im); world.nearInst(im, list, lo ? R2[k] : R1[k], lo ? R1[k] : 0); } }
  world.plants = { n: L.length / 5, kinds: sets.size };
}
