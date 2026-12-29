// 達魯哈納橋（Jambatan Darul Hana）：S 形人行橋。中心線、高度、觀景台和塔的位置在 D.bridge（tools/build_bridge.py 對著衛星圖量的）。
// 外觀照使用者 2026-12-28 給的四張照片：桁架橋面、兩座往外倒的 A 字塔（頂上是犀鳥頭）、兩座橢圓觀景台和金色拱頂、
// 迴圈底下九根斜柱、南岸的落地平台。兩頭都是坡道、沒有樓梯（使用者 2026-12-28 晚上：「不應該是有樓梯的，應該是一個完整的坡道」；街景 2023-03 也是）：
// 橋面從河濱步道一路緩緩升上去，落地平台只比步道高三十公分，靠陸地那一側是一片扇形的水泥斜面，跟步道接平。createBridge 算「踩得到的地面」，buildBridge 蓋外觀和碰撞。
import { canvasTexture, clamp, lerp } from './util.js';
const THREE = window.THREE;

const RAIL = 1.2;                       // 欄杆高
const EA = 15, EB = 5.3, CONN = 6.5;    // 觀景台橢圓的半長軸、半短軸；接到橋面那一塊的半寬
const LAND = { a1: 7.2, r0: -2.4, r1: 3.2, run: 2.7, s0: 0.5, s1: 6.7 }; // 南岸落地平台（a 沿著橋往岸上、r 往陸地那一側）；s0–s1 是開口，外面 run 公尺的扇形斜面降到步道

export function createBridge(D, TR) {
  const B = D.bridge, n = B.h.length - 1, W = B.w, H = W / 2;
  const S = [];
  for (let i = 0; i <= n; i++) S.push({ x: B.p[i * 2], z: -B.p[i * 2 + 1], y: B.h[i], s: 0 });
  for (let i = 1; i <= n; i++) S[i].s = S[i - 1].s + Math.hypot(S[i].x - S[i - 1].x, S[i].z - S[i - 1].z);
  const len = S[n].s;
  // 北端剛好落在那裡的地面上（地勢的格子跟資料差幾公分）
  const fix = TR.h(S[n].x, S[n].z) - S[n].y;
  for (const p of S) { const t = clamp((p.s - len + 45) / 45, 0, 1); p.y += fix * t * t * (3 - 2 * t); }
  S.forEach((p, i) => {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(n, i + 1)], dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    p.tx = dx / l; p.tz = dz / l; p.nx = -dz / l; p.nz = dx / l;
  });
  const bridge = { samples: S, n, len, w: W, data: B };
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
  for (const p of S) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  bridge.at = (s) => { // 沿橋 s 公尺的那一點
    s = clamp(s, 0, len);
    let i = Math.min(n - 1, Math.floor((s / len) * n));
    while (i > 0 && S[i].s > s) i--;
    while (i < n - 1 && S[i + 1].s < s) i++;
    const a = S[i], b = S[i + 1], t = (s - a.s) / (b.s - a.s || 1), o = { s };
    for (const k of ['x', 'y', 'z', 'tx', 'tz', 'nx', 'nz']) o[k] = lerp(a[k], b[k], t);
    return o;
  };
  // 觀景台的座標：原點在橋面中心線上，u 沿著橋、v 往觀景台那一側（塔往反方向倒）
  const frame = (k) => {
    const d = B[k], o = S[d.at], c = [d.plat[0] - o.x, -d.plat[1] - o.z];
    let vx = o.nx, vz = o.nz;
    if (c[0] * vx + c[1] * vz < 0) { vx = -vx; vz = -vz; }
    const f = { x: o.x, z: o.z, y: o.y, s: o.s, ux: o.tx, uz: o.tz, vx, vz, v0: c[0] * vx + c[1] * vz };
    f.p = (u, y, v) => [f.x + f.ux * u + f.vx * v, y, f.z + f.uz * u + f.vz * v];
    f.uv = (x, z) => [(x - f.x) * f.ux + (z - f.z) * f.uz, (x - f.x) * f.vx + (z - f.z) * f.vz];
    f.vEdge = f.v0 - EB * Math.sqrt(1 - (CONN / EA) ** 2); // 接橋那一塊碰到橢圓的地方
    return f;
  };
  const F = bridge.frames = [frame('s'), frame('n')];
  // 南岸落地平台
  const o = S[0], L = { x: o.x, z: o.z, y: o.y, ax: -o.tx, az: -o.tz, rx: 0, rz: 0 };
  { let rx = o.nx, rz = o.nz; const c = [B.land[0] - o.x, -B.land[1] - o.z]; if (c[0] * rx + c[1] * rz < 0) { rx = -rx; rz = -rz; } L.rx = rx; L.rz = rz; }
  L.p = (a, y, r) => [L.x + L.ax * a + L.rx * r, y, L.z + L.az * a + L.rz * r];
  L.rEnd = LAND.r1 + LAND.run;
  L.apron = (a, r) => (r <= LAND.r1 ? 9 : Math.hypot(Math.max(0, LAND.s0 - a, a - LAND.s1), r - LAND.r1) / LAND.run); // 扇形斜面上的位置：0 = 平台邊、1 = 步道
  bridge.land = L;
  bridge.landIn = (x, z) => { const a = (x - L.x) * L.ax + (z - L.z) * L.az, r = (x - L.x) * L.rx + (z - L.z) * L.rz; return a > (Math.abs(r) < H + 0.15 ? -4 : -0.3) && a < LAND.a1 + 0.05 && r > LAND.r0 - 0.1 && r < LAND.r1 + 0.05; }; // 在落地平台上（河岸的矮牆在這裡開口）

  bridge.near = (x, z, lim) => { // 橋在南端繞一圈、上下交叉，同一個位置可能有兩層：回傳所有在 lim 公尺內的 [距離, 高度]
    const out = [];
    if (x < x0 - lim || x > x1 + lim || z < z0 - lim || z > z1 + lim) return out;
    for (let i = 0; i < n; i++) {
      const a = S[i], b = S[i + 1];
      if (Math.abs(a.x - x) > 2.2 + lim || Math.abs(a.z - z) > 2.2 + lim) continue;
      const dx = b.x - a.x, dz = b.z - a.z, L2 = dx * dx + dz * dz, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / L2, 0, 1);
      const d = Math.hypot(x - a.x - dx * t, z - a.z - dz * t);
      if (d <= lim) out.push([d, a.y + (b.y - a.y) * t]);
    }
    return out;
  };
  // 踩得到的那一層（頭頂上的不算）
  bridge.ground = (x, z, y) => {
    let h = -1e9;
    if (x < x0 - 30 || x > x1 + 30 || z < z0 - 30 || z > z1 + 30) return h;
    for (const c of bridge.near(x, z, H + 0.3)) if (c[1] <= y + 1.3 && c[1] > h) h = c[1];
    for (const f of F) {
      if (f.y > y + 1.3 || f.y <= h) continue;
      const [u, v] = f.uv(x, z);
      if (v > 0 && ((Math.abs(u) <= CONN + 0.1 && v < f.v0) || (u / (EA + 0.1)) ** 2 + ((v - f.v0) / (EB + 0.1)) ** 2 <= 1)) h = f.y;
    }
    const a = (x - L.x) * L.ax + (z - L.z) * L.az, r = (x - L.x) * L.rx + (z - L.z) * L.rz;
    if (a > -0.3 && a < LAND.a1 + 0.1 && r > LAND.r0 - 0.1 && r <= LAND.r1) { if (L.y <= y + 1.3) h = Math.max(h, L.y); }
    else if (r > LAND.r1 && r < L.rEnd && a > LAND.s0 - LAND.run && a < LAND.s1 + LAND.run) { const q = L.apron(a, r); if (q < 1 && y < 3) h = Math.max(h, L.y * (1 - q)); }
    return h;
  };
  bridge.keepOut = (x, z, m = 0) => {
    const a = (x - L.x) * L.ax + (z - L.z) * L.az, r = (x - L.x) * L.rx + (z - L.z) * L.rz;
    if (a > -2.5 - m && a < LAND.a1 + 2.5 + m && r > LAND.r0 - 1 - m && r < L.rEnd + 2 + m) return true;
    if (Math.hypot(x - B.ring[0], z + B.ring[1]) < 8 + m) return true;
    return bridge.near(x, z, H + 0.8 + m).some((c) => c[1] < TR.h(x, z) + 5);
  };
  return bridge;
}

// ---------------------------------------------------------------- 畫的工具：頂點直接寫進陣列，管子有圓滑的法線
class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
  get k() { return this.p.length / 3; }
  v(p, n, c, u = 0, w = 0) { this.p.push(p[0], p[1], p[2]); this.n.push(n[0], n[1], n[2]); this.c.push(c.r, c.g, c.b); this.u.push(u, w); return this.k - 1; }
  // 平面：從外面看逆時針
  quad(a, b, c, d, col, uv) {
    const nr = norm(cross(sub(b, a), sub(d, a))), q = uv || [0, 0, dist(a, b) / 3.2, dist(a, d) / 3.2], k = this.k;
    this.v(a, nr, col, q[0], q[1]); this.v(b, nr, col, q[2], q[1]); this.v(c, nr, col, q[2], q[3]); this.v(d, nr, col, q[0], q[3]);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  tri(a, b, c, col) { const nr = norm(cross(sub(b, a), sub(c, a))), k = this.k; for (const p of [a, b, c]) this.v(p, nr, col, p[0] / 3.2, p[2] / 3.2); this.i.push(k, k + 1, k + 2); }
  // 沿著一串點的圓管；ref：不會跟管子平行的方向
  tube(pts, r, sides, col, ref = [0, 1, 0], closed = false, r1 = r) {
    const m = pts.length, base = this.k;
    for (let j = 0; j < m; j++) {
      const a = pts[closed ? (j - 1 + m) % m : Math.max(0, j - 1)], b = pts[closed ? (j + 1) % m : Math.min(m - 1, j + 1)];
      const t = norm(sub(b, a)), s = norm(cross(ref, t)), q = cross(t, s), rr = lerp(r, r1, j / (m - 1));
      for (let k = 0; k < sides; k++) { const f = (k / sides) * Math.PI * 2, cx = Math.cos(f), cy = Math.sin(f), nr = [s[0] * cx + q[0] * cy, s[1] * cx + q[1] * cy, s[2] * cx + q[2] * cy]; this.v([pts[j][0] + nr[0] * rr, pts[j][1] + nr[1] * rr, pts[j][2] + nr[2] * rr], nr, col); }
    }
    for (let j = 0; j < (closed ? m : m - 1); j++) for (let k = 0; k < sides; k++) {
      const a = base + j * sides + k, b = base + j * sides + (k + 1) % sides, c = base + ((j + 1) % m) * sides + (k + 1) % sides, d = base + ((j + 1) % m) * sides + k;
      this.i.push(a, b, c, a, c, d);
    }
  }
  // 兩個四邊形斷面之間的柱體（斷面都從同一頭看逆時針，A 在尾、B 在頭）
  prism(A, B, col, capA = false, capB = false) {
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; this.quad(A[k], A[j], B[j], B[k], col); }
    if (capB) this.quad(B[0], B[1], B[2], B[3], col);
    if (capA) this.quad(A[3], A[2], A[1], A[0], col);
  }
  // 外框往上長的柱體（pts：[x, z]，從上面看逆時針）
  block(pts, y0, y1, col, colTop = col, colLow = null, yMid = 0) {
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k], b = pts[(k + 1) % pts.length];
      if (colLow) { this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], yMid, b[1]], [a[0], yMid, a[1]], colLow); this.quad([a[0], yMid, a[1]], [b[0], yMid, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col); }
      else this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], col);
    }
    for (let k = 1; k < pts.length - 1; k++) this.tri([pts[0][0], y1, pts[0][1]], [pts[k][0], y1, pts[k][1]], [pts[k + 1][0], y1, pts[k + 1][1]], colTop);
  }
  mesh(material, cast = true) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i);
    const m = new THREE.Mesh(g, material); m.castShadow = cast; m.receiveShadow = true; return m;
  }
}
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
const ccw = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s < 0 ? pts : pts.slice().reverse(); }; // [x, z]：z 朝南，所以從上面看逆時針是負的

export function buildBridge(scene, world, bridge, concrete) {
  const C = (h) => new THREE.Color(h);
  const steel = C('#f7f4e8'), slab = C('#c9c8c2'), plates = [C('#cfcec9'), C('#bfbeb9'), C('#dcdbd6'), C('#c7c5bf')], under = C('#a8a69e');
  const conc = C('#d3cfc4'), concD = C('#8d826c'), concT = C('#c4bba3'), railC = C('#c9ccce'), postC = C('#a9adb0'), rust = C('#6d5038'), dark = C('#2a2b2d'), roofIn = C('#bdbcb8');
  const S = bridge.samples, n = bridge.n, L = bridge.len, H = bridge.w / 2, TR = world.terrain, A = new Mesher(), K = new Mesher(), T = new Mesher(), R = new Mesher(), G = new Mesher(), P = new Mesher();
  // A：鋼的（塔、管子、拱）；K：混凝土（橋面、觀景台的板、墩子、斜柱、落地平台）；T：桁架的斜桿、立柱這些小件（離遠就不畫）；R：扶手下面的欄杆網；G：金色屋頂；P：扶手
  const off = (p, d, dy) => [p.x + p.nx * d, p.y + dy, p.z + p.nz * d];

  // ---------- 橋面：混凝土板、兩側的圓管、底下的三角桁架
  for (let i = 0; i < n; i++) {
    const a = S[i], b = S[i + 1], col = plates[(i * 7 + ((i * i) % 5)) % 4];
    K.quad(off(a, H, 0), off(b, H, 0), off(b, -H, 0), off(a, -H, 0), col);
    K.quad(off(a, -H, -0.26), off(b, -H, -0.26), off(b, H, -0.26), off(a, H, -0.26), under);
    for (const s of [1, -1]) { const q = [off(a, s * H, -0.26), off(b, s * H, -0.26), off(b, s * H, 0), off(a, s * H, 0)]; if (s > 0) K.quad(q[0], q[1], q[2], q[3], slab); else K.quad(q[1], q[0], q[3], q[2], slab); }
  }
  const TE = H + 0.16, TY = -0.2, DEEP = -1.72; // 上弦（板邊）、下弦（正中間）
  for (const s of [1, -1]) A.tube(S.map((p) => off(p, s * TE, TY)), 0.13, 6, steel);
  {
    const s0 = 4, s1 = L - 9, k = Math.round((s1 - s0) / 3.1), low = [];
    for (let i = 0; i <= k; i++) { const s = lerp(s0, s1, i / k), p = bridge.at(s), e = Math.min(1, (s - s0) / 5, (s1 - s) / 5); low.push([p, lerp(-0.55, DEEP, clamp(e, 0, 1))]); }
    A.tube(low.map(([p, d]) => off(p, 0, d)), 0.11, 6, steel);
    for (let i = 0; i < k; i++) {
      const mid = bridge.at(lerp(s0, s1, (i + 0.5) / k));
      for (const s of [1, -1]) { const m = off(mid, s * TE, TY - 0.05); T.tube([off(low[i][0], 0, low[i][1]), m], 0.062, 4, steel, [mid.nx, 0.1, mid.nz]); T.tube([m, off(low[i + 1][0], 0, low[i + 1][1])], 0.062, 4, steel, [mid.nx, 0.1, mid.nz]); }
      T.tube([off(mid, TE, TY), off(mid, -TE, TY)], 0.06, 4, steel);
    }
  }
  // ---------- 欄杆：立柱、兩根管子、中間的細橫桿（半透明的一片）；同時登記碰撞
  const rail = (line, { closed = false, step = 2, seg = true, tall = 0.6 } = {}) => {
    let run = 0, next = 0.02;
    const m = line.length;
    P.tube(line.map((p) => add3(p, [0, RAIL, 0])), 0.035, 5, railC, [0, 1, 0], closed);
    for (let i = 0; i < (closed ? m : m - 1); i++) {
      const a = line[i], b = line[(i + 1) % m], l = Math.hypot(b[0] - a[0], b[2] - a[2]);
      R.quad(add3(a, [0, 0.06, 0]), add3(b, [0, 0.06, 0]), add3(b, [0, RAIL - 0.02, 0]), add3(a, [0, RAIL - 0.02, 0]), railC, [run / 2, 0, (run + l) / 2, 1]);
      while (next <= run + l) {
        const t = (next - run) / (l || 1), p = mix(a, b, t), dx = (b[0] - a[0]) / (l || 1) * 0.025, dz = (b[2] - a[2]) / (l || 1) * 0.025, ox = -dz * 1.6, oz = dx * 1.6;
        const q = (sx, so, y) => [p[0] + dx * sx + ox * so, p[1] + y, p[2] + dz * sx + oz * so];
        T.prism([q(-1, -1, -0.2), q(1, -1, -0.2), q(1, 1, -0.2), q(-1, 1, -0.2)].reverse(), [q(-1, -1, RAIL), q(1, -1, RAIL), q(1, 1, RAIL), q(-1, 1, RAIL)].reverse(), postC);
        next += step;
      }
      if (seg) world.addSeg(a[0], a[2], b[0], b[2], false, Math.min(a[1], b[1]) - tall, Math.max(a[1], b[1]) + 1.7);
      run += l;
    }
  };
  for (const s of [1, -1]) {
    let cur = [];
    const flush = () => { if (cur.length > 1) rail(cur); cur = []; };
    for (let i = 0; i <= n; i++) {
      const p = S[i], q = off(p, s * (H + 0.04), 0);
      // 接觀景台的那一段沒有欄杆
      const f = bridge.frames.find((g) => { const [u, v] = g.uv(q[0], q[2]); return Math.abs(u) < CONN && v > 0.5 && v < 4 && Math.abs(p.s - g.s) < 12; });
      if (f) {
        // 缺口的邊剛好收在 ±CONN
        const prev = cur[cur.length - 1];
        if (prev) { const [u0, v0] = f.uv(prev[0], prev[2]), [u1, v1] = f.uv(q[0], q[2]), e = u0 < 0 ? -CONN : CONN, t = (e - u0) / (u1 - u0); cur.push(f.p(e, f.y, lerp(v0, v1, t))); f['e' + (e < 0 ? 0 : 1)] = lerp(v0, v1, t); }
        flush();
        continue;
      }
      if (!cur.length && i) { const g = bridge.frames.find((g) => { const o = off(S[i - 1], s * (H + 0.04), 0), [u, v] = g.uv(o[0], o[2]); return Math.abs(u) < CONN && v > 0.5 && v < 4 && Math.abs(p.s - g.s) < 14; }); if (g) { const o = off(S[i - 1], s * (H + 0.04), 0), [u0, v0] = g.uv(o[0], o[2]), [u1, v1] = g.uv(q[0], q[2]), e = u1 < 0 ? -CONN : CONN, t = (e - u0) / (u1 - u0); cur.push(g.p(e, g.y, lerp(v0, v1, t))); g['e' + (e < 0 ? 0 : 1)] = lerp(v0, v1, t); } }
      cur.push(q);
    }
    flush();
  }

  for (const f of bridge.frames) {
    const Y = f.y, E = (th, k = 1, dy = 0) => f.p(EA * k * Math.cos(th), Y + dy, f.v0 + EB * k * Math.sin(th));
    // ---------- 觀景台：橢圓的板＋接到橋面的一塊
    const N = 48, up = f.ux * f.vz - f.uz * f.vx; // u × v 朝上還是朝下（兩座觀景台左右相反）
    const face = (a, b, c, col, down) => { ((up < 0) !== !!down) ? K.tri(a, b, c, col) : K.tri(a, c, b, col); };
    const mid = f.p(0, Y, f.v0), midL = f.p(0, Y - 0.3, f.v0);
    for (let k = 0; k < N; k++) {
      const a = (k / N) * Math.PI * 2, b = ((k + 1) / N) * Math.PI * 2;
      face(mid, E(a), E(b), plates[0]); face(midL, E(a, 1, -0.3), E(b, 1, -0.3), under, true);
      const q = [E(a, 1, -0.3), E(b, 1, -0.3), E(b), E(a)];
      if (up < 0) K.quad(q[0], q[1], q[2], q[3], slab); else K.quad(q[1], q[0], q[3], q[2], slab);
    }
    const e0 = f.e0 || H, e1 = f.e1 || H, deckV = 0.6; // 接橋的那一塊：從橋面底下一路鋪到橢圓裡面
    { const c = [f.p(-CONN, Y - 0.006, deckV), f.p(CONN, Y - 0.006, deckV), f.p(CONN, Y - 0.006, f.vEdge + 0.3), f.p(-CONN, Y - 0.006, f.vEdge + 0.3)]; face(c[0], c[1], c[2], plates[0]); face(c[0], c[2], c[3], plates[0]);
      const d = c.map((p) => add3(p, [0, -0.29, 0])); face(d[0], d[1], d[2], under, true); face(d[0], d[2], d[3], under, true);
      for (const [i, j] of [[1, 2], [3, 0]]) { const q = [d[i], d[j], c[j], c[i]]; if (up < 0) A.quad(q[0], q[1], q[2], q[3], steel); else A.quad(q[1], q[0], q[3], q[2], steel); }
      A.tube([f.p(-CONN - 0.1, Y - 0.22, H), f.p(-CONN - 0.1, Y - 0.22, f.vEdge)], 0.13, 6, steel); A.tube([f.p(CONN + 0.1, Y - 0.22, H), f.p(CONN + 0.1, Y - 0.22, f.vEdge)], 0.13, 6, steel); }
    // 邊上的粗管、底下往內收的桁架
    const ring = (k, dy, m) => Array.from({ length: m }, (_, i) => E((i / m) * Math.PI * 2, k, dy));
    A.tube(ring(1.008, -0.2, N), 0.19, 6, steel, [0, 1, 0], true);
    const m2 = 16, lo = ring(0.56, -2.35, m2);
    A.tube(ring(0.56, -2.35, 32), 0.14, 6, steel, [0, 1, 0], true);
    for (let k = 0; k < m2; k++) {
      const p = lo[k];
      for (const d of [-0.5, 0.5]) T.tube([E(((k + d) / m2) * Math.PI * 2, 1, -0.25), p], 0.085, 4, steel, [0.3, 0.1, 0.9]);
      T.tube([E((k / m2) * Math.PI * 2, 0.62, -0.3), p], 0.07, 4, steel, [1, 0, 0.2]);
    }
    for (const u of [-6, -2, 2, 6]) T.tube([f.p(u, Y - 2.35, f.v0 - EB * 0.5), f.p(u, Y - 2.35, f.v0 + EB * 0.5)], 0.09, 4, steel);
    // 欄杆：橢圓朝橋的那一段開口，開口兩邊各一道接回橋面
    {
      const th = Math.asin(-(f.v0 - f.vEdge) / EB), a0 = Math.PI - th - Math.PI * 2, line = []; // 從 +CONN 那一側繞外面一圈到 −CONN
      const M = 44; for (let i = 0; i <= M; i++) line.push(E(lerp(th, a0 + Math.PI * 2, i / M), 0.985));
      rail([f.p(CONN, Y, e1), f.p(CONN, Y, f.vEdge)].concat(line.slice(1, -1), [f.p(-CONN, Y, f.vEdge), f.p(-CONN, Y, e0)]));
    }
    // ---------- 金色拱頂：兩根白色大圓拱，中間三分之二蒙上金色的板
    const U0 = 14.0, HA = 4.5, arch = (u, side) => { const t = clamp(1 - Math.abs(u / U0) ** 2.3, 0, 1); return [u, HA * t ** 0.56, side * (1.7 + 1.2 * t ** 0.8)]; };
    for (const side of [1, -1]) {
      const pts = [];
      for (let k = 0; k <= 26; k++) { const [u, y, v] = arch(-U0 * Math.cos((k / 26) * Math.PI), side); pts.push(f.p(u, Y + y, f.v0 + v)); }
      const tail = (s) => [[8.0, -2.36, 0.9], [10.8, -2.4, 1.1], [13.1, -1.95, 1.4], [14.4, -1.0, 1.65]].map(([u, y, v]) => f.p(s * u, Y + y, f.v0 + side * v)); // 拱腳繼續往下繞到板子底下
      A.tube(tail(-1).concat(pts, tail(1).reverse()), 0.17, 7, steel, [f.vx, 0, f.vz]);
    }
    const RU = 10.2, nu = 18, nv = 7, g0 = G.k, a0 = A.k;
    for (const [M, dy, sg] of [[G, 0.1, 1], [A, 0.02, -1]]) {
      const base = M === G ? g0 : a0, pt = (i, j) => { const u = lerp(-RU, RU, i / nu), a = arch(u, 1), b = arch(u, -1), t = j / nv; return f.p(u, Y + a[1] + dy + 0.95 * Math.sin(Math.PI * t) * (a[1] / HA), f.v0 + lerp(b[2], a[2], t)); };
      for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) {
        const nr = norm(cross(sub(pt(i, j + 0.1), pt(i, j - 0.1)), sub(pt(i + 0.1, j), pt(i - 0.1, j)))), k = (nr[1] < 0 ? -1 : 1) * sg;
        M.v(pt(i, j), [nr[0] * k, nr[1] * k, nr[2] * k], sg > 0 ? C('#ffffff') : roofIn, (i / nu) * RU * 2 / 0.72, j / nv);
      }
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = base + i * (nv + 1) + j, b = a + 1, c = a + nv + 2, d = a + nv + 1; (up * sg < 0) ? M.i.push(a, d, c, a, c, b) : M.i.push(a, c, d, a, b, c); }
    }

    // ---------- 塔：兩條腿從水裡的墩子往外倒 45 度，中間一塊橫板，上面併成一根，頂上是犀鳥的頭
    const KK = 0.933, NECK = 44.2, MERGE = 36.4, V = (y) => -(3.05 + (y - Y) * KK); // v 座標（負的是塔倒的那一側）
    const ml = Math.hypot(KK, 1), mv = 1 / ml, my = KK / ml;                         // 塔身厚度的方向
    const depth = (y) => lerp(2.4, 1.3, clamp((y - 0) / NECK, 0, 1)), ctr = (y) => lerp(3.7, 0.52, (y - Y) / (MERGE - Y));
    const sec = (y, u0, u1, d = depth(y)) => [[u0, -1], [u1, -1], [u1, 1], [u0, 1]].map(([u, s]) => f.p(u, y + s * my * d / 2, V(y) + s * mv * d / 2));
    const order = (q) => (up < 0 ? q : q.slice().reverse());
    const beam = (y0, y1, a, b, capB) => A.prism(order(sec(y0, ...a)), order(sec(y1, ...b)), steel, false, capB);
    for (const s of [1, -1]) {
      const w = (y) => { const c = s * ctr(y); return [c - 0.52, c + 0.52]; };
      beam(-1.2, Y, w(-1.2), w(Y)); beam(Y, MERGE, w(Y), w(MERGE));
    }
    beam(MERGE, NECK + 0.4, [-1.04, 1.04], [-0.56, 0.56], true);
    { // 橫板：下面的開口是拱形、上面的開口底是圓的
      const M = 8, d = 1.25, gap = (y) => ctr(y) - 0.5, lo2 = (x) => 25.2 - 2.6 * (1 - Math.sqrt(1 - x * x)), hi = (x) => 26.9 + 1.8 * (1 - Math.sqrt(1 - x * x));
      const q = (x, y, s) => f.p(x * gap(y), y + s * my * d / 2, V(y) + s * mv * d / 2);
      const Q = (a, b, c, e) => (up < 0 ? A.quad(a, b, c, e, steel) : A.quad(b, a, e, c, steel));
      for (let i = 0; i < M; i++) {
        const a = -1 + (2 * i) / M, b = -1 + (2 * (i + 1)) / M;
        Q(q(a, lo2(a), -1), q(b, lo2(b), -1), q(b, hi(b), -1), q(a, hi(a), -1)); Q(q(b, lo2(b), 1), q(a, lo2(a), 1), q(a, hi(a), 1), q(b, hi(b), 1));
        Q(q(a, lo2(a), 1), q(b, lo2(b), 1), q(b, lo2(b), -1), q(a, lo2(a), -1)); Q(q(a, hi(a), -1), q(b, hi(b), -1), q(b, hi(b), 1), q(a, hi(a), 1));
      }
    }
    { // 犀鳥頭：側面的輪廓（照片量的，單位公尺：x 往外、y 往上），厚 1.1 公尺
      const prof = [[-0.72, 0.62], [-1.05, 1.95], [-1.5, 2.75], [-1.2, 3.6], [-0.72, 4.15], [0.42, 4.4], [0.95, 3.85], [2.15, 3.25], [3.8, 2.6], [5.1, 1.95], [5.25, 1.1], [2.7, 1.05], [1.75, 0.75], [1.1, 0.2], [0.72, -0.76]].map(([x, y]) => (y < 0.7 && x < 1.2 ? [x * 0.92, y * 0.92] : [x * 0.72, y * 0.66]));
      const w = 0.55, at = ([x, y], u) => f.p(u, NECK + y, V(NECK) - x);
      const faces = THREE.ShapeUtils.triangulateShape(prof.map((p) => new THREE.Vector2(p[0], p[1])), []);
      for (const [a, b, c] of faces) for (const u of [w, -w]) { const q = [at(prof[a], u), at(prof[b], u), at(prof[c], u)], nr = cross(sub(q[1], q[0]), sub(q[2], q[0])), out = nr[0] * f.ux * u + nr[2] * f.uz * u; out > 0 ? A.tri(q[0], q[1], q[2], steel) : A.tri(q[0], q[2], q[1], steel); }
      for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], b = prof[i + 1], q = [at(a, -w), at(b, -w), at(b, w), at(a, w)], nr = cross(sub(q[1], q[0]), sub(q[3], q[0])), ox = b[1] - a[1], oy = -(b[0] - a[0]); // 輪廓是順時針：外側在行進方向的左邊
        const out = -(nr[0] * f.vx + nr[2] * f.vz) * -ox + nr[1] * -oy; out > 0 ? A.quad(q[0], q[1], q[2], q[3], steel) : A.quad(q[3], q[2], q[1], q[0], steel); }
      const cx = 0.98, cy = 2.72; // 頭上那個捲起來的盔突
      const ringA = [], ringB = [];
      for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; ringA.push(at([cx + 0.42 * Math.cos(t), cy + 0.42 * Math.sin(t)], -0.75)); ringB.push(at([cx + 0.42 * Math.cos(t), cy + 0.42 * Math.sin(t)], 0.75)); }
      A.tube([at([cx, cy], -0.75), at([cx, cy], 0.75)], 0.42, 14, steel, [0, 1, 0]);
      for (const [rg, u] of [[ringA, -0.75], [ringB, 0.75]]) for (let k = 0; k < 14; k++) { const c = at([cx, cy], u), a = rg[k], b = rg[(k + 1) % 14], nr = cross(sub(a, c), sub(b, c)), o = (nr[0] * f.ux + nr[2] * f.uz) * u; o > 0 ? A.tri(c, a, b, steel) : A.tri(c, b, a, steel); }
      for (const u of [w + 0.012, -w - 0.012]) { const c = at([0.42, 2.0], u); for (let k = 0; k < 10; k++) { const e = (t) => at([0.42 + 0.17 * Math.cos(t), 2.0 + 0.17 * Math.sin(t)], u), a = e((k / 10) * Math.PI * 2), b = e(((k + 1) / 10) * Math.PI * 2), nr = cross(sub(a, c), sub(b, c)), o = (nr[0] * f.ux + nr[2] * f.uz) * u; o > 0 ? A.tri(c, a, b, dark) : A.tri(c, b, a, dark); } }
    }
    // ---------- 鋼索：每條腿七根，越高的拉到橋面越遠的地方
    const lines = [];
    [0.15, 0.3, 0.44, 0.575, 0.7, 0.81, 0.915].forEach((t, i) => {
      for (const s of [1, -1]) {
        const y = lerp(Y, NECK, t), c = y < MERGE ? ctr(y) + 0.5 : lerp(1.04, 0.56, (y - MERGE) / (NECK - MERGE)), a = f.p(s * c, y, V(y)), p = bridge.at(f.s + s * (9 + i * 8.6)), side = p.nx * f.vx + p.nz * f.vz > 0 ? -1 : 1, b = off(p, side * (TE + 0.08), TY);
        T.tube([a, b], 0.035, 3, railC, [0.4, 0.2, 0.9]); lines.push(...a, ...b);
        T.tube([f.p(s * (c - 0.1), y, V(y)), f.p(s * (c + 0.28), y - 0.1, V(y))], 0.16, 5, steel);
      }
    });
    const lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
    scene.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xd9dadb })));

    // ---------- 水裡的墩子、半圓的塔腳、撐觀景台的兩根斜柱
    const cap = [[-5, 1.6], [5, 1.6], [8.2, 6.6], [6, 13.2], [-6, 13.2], [-8.2, 6.6]].map(([u, v]) => { const p = f.p(u, 0, v); return [p[0], p[2]]; });
    K.block(ccw(cap), -5, 0.35, concT, conc, concD, -1.1);
    for (const s of [1, -1]) {
      const u = s * (ctr(0) + 0.1), v0 = -V(0.3) * -1, w = 0.85, R0 = 2.3, arc = [];
      for (let k = 0; k <= 10; k++) { const t = (k / 10) * Math.PI; arc.push([v0 + 0.4 + Math.cos(t) * R0, 0.3 + Math.sin(t) * R0]); }
      const pt = ([v, y], du) => f.p(u + du, y, v);
      for (let k = 0; k < 10; k++) {
        const q = [pt(arc[k], -w), pt(arc[k + 1], -w), pt(arc[k + 1], w), pt(arc[k], w)], nr = cross(sub(q[1], q[0]), sub(q[3], q[0]));
        nr[1] >= 0 ? K.quad(q[0], q[1], q[2], q[3], conc) : K.quad(q[3], q[2], q[1], q[0], conc);
        for (const du of [w, -w]) { const c = f.p(u + du, 0.3, v0 + 0.4), a = pt(arc[k], du), b = pt(arc[k + 1], du), m = cross(sub(a, c), sub(b, c)), o = (m[0] * f.ux + m[2] * f.uz) * du; o > 0 ? K.tri(c, a, b, conc) : K.tri(c, b, a, conc); }
      }
      const c = (y, v, uu, d, ww) => order([[uu - ww, v - d], [uu + ww, v - d], [uu + ww, v + d], [uu - ww, v + d]].map(([a, b]) => f.p(a, y, b)));
      K.prism(c(0.2, v0 + 1.3, s * 4.9, 1.15, 0.8), c(Y - 2.2, f.v0 + 1.1, s * 5.4, 1.5, 0.8), conc);
    }
  }

  // ---------- 迴圈：中央的墩子、九根往外撐的斜柱；引道的鋼管樁；北岸跨過步道的一根柱子
  {
    const c = [bridge.data.loop[0], -bridge.data.loop[1]], poly = Array.from({ length: 10 }, (_, k) => [c[0] + 4.7 * Math.cos((k / 10) * Math.PI * 2 + 0.3), c[1] + 4.7 * Math.sin((k / 10) * Math.PI * 2 + 0.3)]);
    K.block(ccw(poly), -5, 0.4, concT, conc, concD, -1.1);
    const near = S.filter((p) => p.s < 100 && Math.hypot(p.x - c[0], p.z - c[1]) < 13.5), a = near[0].s, b = near[near.length - 1].s;
    for (let k = 0; k < 9; k++) {
      const p = bridge.at(lerp(a, b, k / 8)), dx = p.x - c[0], dz = p.z - c[1], l = Math.hypot(dx, dz), ex = dx / l, ez = dz / l;
      const q = (r, y, d, w) => [[-w, -d], [w, -d], [w, d], [-w, d]].map(([s, o]) => [c[0] + ex * (r + o) - ez * s, y, c[1] + ez * (r + o) + ex * s]);
      K.prism(q(2.4, 0.2, 0.95, 0.3), q(l - 0.2, p.y - 1.25, 0.6, 0.42), conc, false, true);
    }
    const p = bridge.at(12); A.tube([[p.x, -4, p.z], [p.x, p.y - 1.4, p.z]], 0.42, 10, rust, [1, 0, 0]);
    const q = bridge.at(L - 27), g = TR.h(q.x, q.z), w = (y, k) => [[-1, -0.4], [1, -0.4], [1, 0.4], [-1, 0.4]].map(([s, o]) => [q.x + q.nx * s * k + q.tx * o, y, q.z + q.nz * s * k + q.tz * o]);
    K.prism(w(g - 1.5, 0.6), w(q.y - 1.0, 1.5), conc); for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const e = w(0, 1), a = e[i], b = e[j]; world.addSeg(a[0], a[2], b[0], b[2], false, -9, q.y - 1.5); } // 只擋橋下的人
    // 北端的橋台：最後幾公尺底下是實心的
    let prev = null;
    for (let s = L - 9; s <= L + 0.01; s += 1.5) {
      const e = bridge.at(s), row = [-1, 1].map((k) => { const x = off(e, k * (H + 0.02), -0.2); return [x, [x[0], Math.min(TR.h(x[0], x[2]) - 0.6, x[1] - 0.1), x[2]]]; });
      if (prev) { K.quad(prev[1][1], row[1][1], row[1][0], prev[1][0], conc); K.quad(row[0][1], prev[0][1], prev[0][0], row[0][0], conc); for (const i of [0, 1]) world.addSeg(prev[i][0][0], prev[i][0][2], row[i][0][0], row[i][0][2], false, -2, e.y - 0.6); } // 兩側也擋：裡面是空心的，不能走進去
      else { K.quad(row[1][1], row[0][1], row[0][0], row[1][0], conc); world.addSeg(row[0][0][0], row[0][0][2], row[1][0][0], row[1][0][2], false, -2, e.y - 1.0); }
      prev = row;
    }
  }

  // ---------- 南岸的落地平台：比步道高三十公分的混凝土平台，朝陸地那一側是一片扇形的水泥斜面（沒有樓梯），開口立一排不鏽鋼短柱（汽車上不去）
  {
    const l = bridge.land, Y = l.y, { a1, r0, r1, run, s0, s1 } = LAND, xz = (a, r) => { const p = l.p(a, 0, r); return [p[0], p[2]]; };
    K.block(ccw([xz(-0.25, r0), xz(a1, r0), xz(a1, r1), xz(-0.25, r1)]), -4, Y - 0.004, conc, plates[0], concD, -1.1);
    // 扇形：平台邊 → 兩個轉角各四分之一圓 → 外緣稍微埋進步道裡
    const inner = [], outer = [], N = 7, E = 1.04;
    for (let k = 0; k <= N; k++) { const t = Math.PI - (k / N) * Math.PI / 2; inner.push([s0, r1]); outer.push([s0 + Math.cos(t) * run * E, r1 + Math.sin(t) * run * E]); }
    for (let k = 1; k < 6; k++) { const a = lerp(s0, s1, k / 6); inner.push([a, r1]); outer.push([a, r1 + run * E]); }
    for (let k = 0; k <= N; k++) { const t = Math.PI / 2 - (k / N) * Math.PI / 2; inner.push([s1, r1]); outer.push([s1 + Math.cos(t) * run * E, r1 + Math.sin(t) * run * E]); }
    const up = l.ax * l.rz - l.az * l.rx < 0, P3 = ([a, r], y) => l.p(a, y, r), face = (a, b, c, col) => (up ? K.tri(a, b, c, col) : K.tri(a, c, b, col));
    for (let k = 0; k < outer.length - 1; k++) {
      const a = P3(inner[k], Y - 0.004), b = P3(inner[k + 1], Y - 0.004), c = P3(outer[k + 1], Y * (1 - E)), d = P3(outer[k], Y * (1 - E)), col = plates[k > N && k < N + 6 ? 2 : 0];
      face(a, c, d, col); if (inner[k][0] !== inner[k + 1][0]) face(a, b, c, col);
    }
    const pt = (a, r, y = Y) => l.p(a, y, r);
    rail([pt(-0.1, -H - 0.04), pt(0, r0 + 0.1), pt(a1 - 0.1, r0 + 0.1), pt(a1 - 0.1, r1), pt(s1, r1)], { step: 1.6 });
    rail([pt(-0.1, H + 0.04), pt(-0.1, r1), pt(s0, r1)], { step: 1.2 });
    for (let k = 1; k < 5; k++) { const p = pt(lerp(s0, s1, k / 5), r1 - 0.12); A.tube([[p[0], Y - 0.05, p[2]], [p[0], Y + 0.86, p[2]]], 0.075, 10, postC, [1, 0, 0]); A.tube([[p[0], Y + 0.86, p[2]], [p[0], Y + 0.9, p[2]]], 0.075, 10, railC, [1, 0, 0], false, 0.01); world.addCircle && world.addCircle(p[0], p[2], 0.08); }
  }

  // ---------- 給船看的標誌（紅、紅白、綠），掛在河中央那一段的兩側
  for (const [s, k] of [[L * 0.47, 0], [L * 0.5, 1], [L * 0.555, 2], [L * 0.6, 1], [L * 0.635, 0], [L * 0.665, 3]]) for (const side of [1, -1]) {
    const p = bridge.at(s), w = k === 0 ? 0.32 : 0.62, y1 = -0.1, y0 = -1.45, d = TE + 0.2, col = [C('#c8201f'), C('#c8201f'), C('#d9622a'), C('#1f7d4a')][k];
    const q = (a, y, o) => [p.x + p.nx * side * (d + o) + p.tx * a, p.y + y, p.z + p.nz * side * (d + o) + p.tz * a];
    const bx = (wa, ya, yb, o, c) => { const v = [q(-wa * side, ya, o), q(wa * side, ya, o), q(wa * side, yb, o), q(-wa * side, yb, o)]; A.quad(v[1], v[0], v[3], v[2], c); };
    bx(w, y0, y1, 0.02, col); if (k === 1) bx(w * 0.42, y0 + 0.2, y1 - 0.2, 0.035, C('#f2f0ea'));
    { const v = [q(-w * side, y0, 0), q(w * side, y0, 0), q(w * side, y1, 0), q(-w * side, y1, 0)]; A.quad(v[0], v[1], v[2], v[3], postC); }
  }

  // ---------- 材質、放進場景
  const white = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, envMapIntensity: 2.1 });
  const gold = new THREE.MeshStandardMaterial({ map: canvasTexture(64, 64, (g, w, h) => { g.fillStyle = '#d99a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#eeb63a'; g.fillRect(0, 0, 5, h); g.fillStyle = '#a86f10'; g.fillRect(5, 0, 4, h); }), roughness: 0.42, metalness: 0.35, envMapIntensity: 1.2 });
  gold.map.wrapS = THREE.RepeatWrapping;
  const net = canvasTexture(8, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = '#c4c8ca'; for (let k = 0; k < 6; k++) g.fillRect(0, 10 + k * 20, w, 4); });
  net.wrapS = THREE.RepeatWrapping; net.generateMipmaps = true;
  const wires = new THREE.MeshStandardMaterial({ map: net, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.5 });
  const body = A.mesh(white), hard = K.mesh(concrete), small = T.mesh(white), rails = P.mesh(white, false), mesh = R.mesh(wires, false), roof = G.mesh(gold);
  small.castShadow = false;
  mesh.renderOrder = 2; mesh.receiveShadow = false;
  scene.add(body, hard, small, rails, mesh, roof);
  // 離遠（四百多公尺外看不出來）就不畫小件；用上一格的鏡頭位置決定
  const cx = (S[0].x + S[n].x) / 2, cz = (S[0].z + S[n].z) / 2;
  let near = true;
  body.onBeforeRender = (r, sc, cam) => { const d = Math.hypot(cam.position.x - cx, cam.position.z - cz); if (near ? d > 520 : d < 490) near = !near; small.visible = mesh.visible = near; };
  bridge.stats = { body: A.i.length / 3, concrete: K.i.length / 3, small: T.i.length / 3, rails: P.i.length / 3, wires: R.i.length / 3, roof: G.i.length / 3 };
  return bridge;
}
