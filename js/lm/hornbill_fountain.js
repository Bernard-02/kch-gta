// 犀鳥噴泉（河濱公園、James Brooke 餐廳前面）：扇形黑石水池裡三隻不鏽鋼板拼的犀鳥，後面一條一階一階往河邊退的水道，兩旁花台、樹籬、長椅。
// 位置用 2026-02 三張街景交叉量的。u：沿著水池的弦（往東），v：中線往河邊，h：離地
import { mat } from '../util.js';
const THREE = window.THREE;
export function buildHornbill(scene, world, H) {
  const [cx, cy] = H.c, [ax, ay] = H.a, at = (u, v) => [cx + ay * u + ax * v, cy - ax * u + ay * v], gy = (x, y) => world.hAt(x, -y);
  const bag = {}, B = (k) => bag[k] || (bag[k] = []);
  const tri = (k, a, b, c) => B(k).push(...a, ...b, ...c), quad = (k, a, b, c, d) => { tri(k, a, b, c); tri(k, a, c, d); };
  const base = Math.max(gy(...at(-7, 0)), gy(...at(7, 0)), gy(...at(0, -2.3)), gy(...at(0, 9))) + 0.0;
  const W = (u, v, h) => { const [x, y] = at(u, v); return [x, h, -y]; };
  // 直立的牆：line = [[u, v]…]，厚 t（往左邊長），從 h0 到 h1
  const wall = (k, line, t, h0, h1) => {
    const n = line.length, off = line.map((p, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / L * t, p[1] + (b[0] - a[0]) / L * t]; });
    for (let i = 0; i + 1 < n; i++) {
      const a = line[i], b = line[i + 1], c = off[i + 1], d = off[i];
      quad(k, W(...a, h0), W(...b, h0), W(...b, h1), W(...a, h1)); quad(k, W(...c, h0), W(...d, h0), W(...d, h1), W(...c, h1)); quad(k, W(...a, h1), W(...b, h1), W(...c, h1), W(...d, h1));
    }
    for (const [p, q, s] of [[line[0], off[0], 1], [line[n - 1], off[n - 1], 0]]) s ? quad(k, W(...q, h0), W(...p, h0), W(...p, h1), W(...q, h1)) : quad(k, W(...p, h0), W(...q, h0), W(...q, h1), W(...p, h1));
  };
  const box = (k, u0, u1, v0, v1, h0, h1, t0 = 0) => { const q = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], T = [h1, h1, h1 + t0, h1 + t0]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad(k, W(...q[i], h0), W(...q[j], h0), W(...q[j], T[j]), W(...q[i], T[i])); } quad(k, ...q.map((p, i) => W(...p, T[i]))); };
  const block = (p, q, h0, h1) => { // 池邊一塊一塊、頂面斜斜的黑石
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 0.62)), d = [(q[0] - p[0]) / n, (q[1] - p[1]) / n], m = [-d[1] / (L / n) * 0.42, d[0] / (L / n) * 0.42];
    for (let i = 0; i < n; i++) {
      const a = [p[0] + d[0] * (i + 0.03), p[1] + d[1] * (i + 0.03)], b = [p[0] + d[0] * (i + 0.97), p[1] + d[1] * (i + 0.97)], c = [b[0] + m[0], b[1] + m[1]], e = [a[0] + m[0], a[1] + m[1]], P = [a, b, c, e], T = [h1, h1 + 0.1, h1 + 0.1, h1];
      for (let j = 0; j < 4; j++) { const g = (j + 1) % 4; quad('dark', W(...P[j], h0), W(...P[g], h0), W(...P[g], T[g]), W(...P[j], T[j])); } quad('dark', ...P.map((r, j) => W(...r, T[j])));
    }
  };
  // ---- 會動的水面（使用者 2026-12-31：「水池應該要有一些浮動，模擬水的物理效果」）：每一格水是一張小網格，照波動方程式算高低：
  // 水柱落下的地方一直往下敲，圈圈往外跑、碰到池邊彈回來、慢慢消掉；波峰和落水的地方泛白
  const ponds = [], pond = (map, nu, nv, h, src = []) => {
    const w = nu + 1, n = w * (nv + 1), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = [], du = new Float32Array(n * 2), dv = new Float32Array(n * 2);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * w + i, p = W(...map(i / nu, j / nv), h); pos.set(p, k * 3); uv[k * 2] = p[0] / 5; uv[k * 2 + 1] = p[2] / 5; if (i < nu && j < nv) idx.push(k, k + 1, k + w + 1, k, k + w + 1, k + w); }
    // 每一點附近往 +i、+j 走一格是哪個方向、多少公尺（算斜度用）
    const g = (a, b, o, k) => { const dx = pos[b * 3] - pos[a * 3], dz = pos[b * 3 + 2] - pos[a * 3 + 2], q = dx * dx + dz * dz || 1; o[k * 2] = dx / q; o[k * 2 + 1] = dz / q; };
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * w + i; g(i ? k - 1 : k, i < nu ? k + 1 : k, du, k); g(j ? k - w : k, j < nv ? k + w : k, dv, k); }
    const G = new THREE.BufferGeometry(), nor = new Float32Array(n * 3), cl = new Float32Array(n * 3).fill(1), A = (a) => { const q = new THREE.BufferAttribute(a, 3); q.usage = THREE.DynamicDrawUsage; return q; };
    G.setAttribute('position', A(pos)); G.setAttribute('normal', A(nor)); G.setAttribute('color', A(cl)); G.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); G.setIndex(idx);
    ponds.push({ G, map, nu, nv, h, src, pos, nor, cl, du, dv, a: new Float32Array(n), v: new Float32Array(n), foam: new Float32Array(n) });
  };
  const near = (P, u, v) => { let b = 0, d = 1e9; for (let j = 1; j < P.nv; j++) for (let i = 1; i < P.nu; i++) { const q = P.map(i / P.nu, j / P.nv), e = (q[0] - u) ** 2 + (q[1] - v) ** 2; if (e < d) { d = e; b = j * (P.nu + 1) + i; } } return b; };
  let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const step = (P) => { // 1/60 秒
    const { a, v, foam, nu, nv } = P, w = nu + 1, n = a.length, hit = (k, f) => { v[k] -= f; v[k - 1] -= f * 0.5; v[k + 1] -= f * 0.5; v[k - w] -= f * 0.5; v[k + w] -= f * 0.5; };
    for (const [k, f] of P.src) if (rng() < 0.3) { const e = k + Math.round((rng() - 0.5) * 3) + w * Math.round((rng() - 0.5) * 3), x = e % w, y = (e / w) | 0; if (x > 0 && x < nu && y > 0 && y < nv) { hit(e, f * (0.4 + rng() * 0.8)); foam[e] = Math.min(1, foam[e] + 0.5); } }
    if (rng() < 0.05) hit((1 + ((rng() * (nv - 1)) | 0)) * w + 1 + ((rng() * (nu - 1)) | 0), 0.006);          // 風、落葉
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * w + i, c = a[k]; v[k] += 0.17 * ((i ? a[k - 1] : c) + (i < nu ? a[k + 1] : c) + (j ? a[k - w] : c) + (j < nv ? a[k + w] : c) - 4 * c); }
    let m = 0; for (let k = 0; k < n; k++) { v[k] *= 0.991; a[k] += v[k]; m += a[k]; foam[k] *= 0.965; } m /= n; for (let k = 0; k < n; k++) a[k] -= m;   // 水量不變
  };
  const show = (P) => {
    const { a, pos, nor, cl, du, dv, foam, nu, nv, h } = P, w = nu + 1;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
      const k = j * w + i, x = a[i < nu ? k + 1 : k] - a[i ? k - 1 : k], z = a[j < nv ? k + w : k] - a[j ? k - w : k], nx = -(x * du[k * 2] + z * dv[k * 2]) * 3.2, nz = -(x * du[k * 2 + 1] + z * dv[k * 2 + 1]) * 3.2, l = 1 / Math.sqrt(nx * nx + nz * nz + 1), f = Math.max(0.55, 1 + foam[k] * 4.5 + a[k] * 16);
      pos[k * 3 + 1] = h + Math.max(-0.09, Math.min(0.09, a[k])); nor[k * 3] = nx * l; nor[k * 3 + 1] = l; nor[k * 3 + 2] = nz * l; cl[k * 3] = cl[k * 3 + 1] = f; cl[k * 3 + 2] = f * 0.97;
    }
    for (const q of ['position', 'normal', 'color']) P.G.attributes[q].needsUpdate = true;
  };
  // ---- 水池：前面一道圓弧，兩邊往水道收
  const arc = []; const R = 13.2; for (let i = 0; i <= 18; i++) { const u = -7.45 + 14.9 * i / 18; arc.push([u, R - 2.35 - Math.sqrt(R * R - u * u)]); }
  const E = 9.2, hw = 3.1, top = base + 0.82, wat = base + 0.6, lo = base - 0.8;
  wall('stone', arc, 0.55, lo, top); wall('stone', arc.map(([u, v]) => [u * 1.035, v - 0.34]), 0.4, lo, base + 0.36);
  block([7.45, 0], [hw, E], lo, top); block([hw, E], [2.5, E], lo, top - 0.06); block([-2.5, E], [-hw, E], lo, top - 0.06); box('dark', -2.5, 2.5, E, E + 0.4, lo, wat - 0.005); block([-hw, E], [-7.45, 0], lo, top);
  pond((s, t) => { const k = s * 18, i = Math.min(17, Math.floor(k)), f = k - i, u = arc[i][0] + (arc[i + 1][0] - arc[i][0]) * f, v0 = arc[i][1] + (arc[i + 1][1] - arc[i][1]) * f + 0.2; return [(u + (u / 7.45 * hw - u) * t) * 0.965, v0 + (E - v0) * t]; }, 72, 52, wat);
  // ---- 水道：四格，一格比一格低、也窄一點
  const V = [E + 0.4, 15.4, 21.4, 27.4, 33.2]; let prev = base, lastW = 0; const sheets = [];
  for (let i = 0; i < 4; i++) {
    const v0 = V[i], v1 = V[i + 1], w0 = i ? 2.15 : 3.1, w1 = 2.15, g = Math.min(prev, Math.max(gy(...at(0, v0)), gy(...at(0, v1)), gy(...at(-2.6, v1)), gy(...at(2.6, v1)))), T = g + 0.5 - i * 0.03, w = g + 0.38 - i * 0.085; prev = g; sheets.push([i ? 1.75 : 2.5, v0, (i ? lastW : wat) + 0.015, w]); lastW = w;
    block([w0, v0], [w1, v1], g - 0.9, T); block([-w1, v1], [-w0, v0], g - 0.9, T);
    wall('stone', [[w0 + 0.42, v0], [w1 + 0.42, v1]], 0.42, g - 0.9, T - 0.2); wall('stone', [[-w1 - 0.42, v1], [-w0 - 0.42, v0]], 0.42, g - 0.9, T - 0.2);
    if (i < 3) box('stone', -w1, w1, v1 - 0.4, v1, g - 0.9, w - 0.02); else { const e = []; for (let j = 0; j <= 10; j++) { const a = Math.PI * j / 10; e.push([Math.cos(a) * 2.55, v1 + Math.sin(a) * 1.1]); } wall('stone', e, 0.5, g - 0.9, T); }
    pond((s, t) => { const x = s * 2 - 1, v = v0 + (v1 + (i < 3 ? 0 : Math.sqrt(1 - x * x * 0.7) * 1.1) - v0) * t, m = w0 + (w1 - w0) * Math.min(1, (v - v0) / (v1 - v0)); return [x * m, v]; }, 16, 24, w, [2, 5, 8, 11, 14].map((q) => [17 * 2 + q, 0.016]));
  }
  // 碰撞：外圈
  const ring = [...arc.map(([u, v]) => [u * 1.035, v - 0.34]), [hw + 0.4, E], [2.6, 15.4], [2.6, 33.2], [1.7, 34.3], [-1.7, 34.3], [-2.6, 33.2], [-2.6, 15.4], [-hw - 0.4, E]];
  ring.forEach((p, i) => { const a = at(...p), b = at(...ring[(i + 1) % ring.length]); world.addSeg(a[0], -a[1], b[0], -b[1], 0); });
  // ---- 花台、樹籬、長椅
  const rnd = (a, b) => { const s = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return s - Math.floor(s); };
  const hedge = (p, q, h0, hh) => { // 修平的樹籬：表面凹凹凸凸的小葉叢，每一小片深淺不同
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.ceil(L / 0.16), d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], X = [[0, -0.1], [0, 0.34], [0, 0.72], [0.06, 1], [0.3, 1.04], [0.58, 1.04], [0.8, 1], [0.86, 0.6], [0.86, -0.1]];
    const pt = (i, j) => { const s = i / n * L, k = p[0] * 7 + p[1] * 3 + i, r = (rnd(k, j) - 0.5) * 0.17, r2 = (rnd(j + 9, k) - 0.5) * 0.17, o = X[j][0] + r; return W(p[0] + d[0] * s - d[1] * o, p[1] + d[1] * s + d[0] * o, h0 + X[j][1] * hh + r2); };
    for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) quad('hedge', pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1));
  };
  const bed = (p, q) => { // 從 p 到 q，靠走道那一面是矮石牆
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 2.4));
    for (let i = 0; i < n; i++) { const f = (t) => [p[0] + (q[0] - p[0]) * t / n, p[1] + (q[1] - p[1]) * t / n], a = f(i), b = f(i + 1), g = Math.min(gy(...at(...a)), gy(...at(...b))), g1 = Math.max(gy(...at(...a)), gy(...at(...b))); wall('stone', [a, b], 0.3, g - 0.4, g1 + 0.42); const m = [-(b[1] - a[1]) / (L / n) * 0.3, (b[0] - a[0]) / (L / n) * 0.3]; hedge([a[0] + m[0], a[1] + m[1]], [b[0] + m[0], b[1] + m[1]], g1 + 0.36, 0.5 + 0.05 * (i % 3)); }
    const a = at(...p), b = at(...q); world.addSeg(a[0], -a[1], b[0], -b[1], 0);
  };
  const inv = (x, y) => [ay * (x - cx) - ax * (y - cy), ax * (x - cx) + ay * (y - cy)];
  bed([6.2, 13.5], [6.2, 22]); bed([6.2, 24], [6.2, 33]); bed([-6.2, 33], [-6.2, 24]); bed([-6.2, 22], [-6.2, 15]); bed(inv(-55.8, -212.7), inv(-65.2, -221.6)); bed(inv(-29.6, -213.2), [6.6, 13.2]);
  for (const v of [16, 20, 26.5, 30.5]) for (const s of [1, -1]) { const g = gy(...at(5.6 * s, v)), u0 = Math.min(5.35 * s, 5.9 * s), u1 = Math.max(5.35 * s, 5.9 * s); box('dark', u0, u1, v - 0.95, v + 0.95, g + 0.38, g + 0.46); for (const d of [-0.7, 0.7]) box('dark', u0 + 0.08, u1 - 0.08, v + d - 0.07, v + d + 0.07, g - 0.1, g + 0.38); }
  // ---- 三隻犀鳥。每一隻自己的座標：w 沿著翅膀、f 往前、h 離水面；d = 翅膀的方向（u, v）
  const bird = (u0, v0, dir, S, fn) => { const c = Math.cos(dir), s = Math.sin(dir), P = (w, f, h) => W(u0 + (w * c - f * s) * S, v0 + (w * s + f * c) * S, wat + h * S); fn(P); };
  const rod = (P, a, b, r) => { const q = (e, i) => P(e[0] + [r, 0, -r, 0][i], e[1] + [0, r, 0, -r][i], e[2]); for (let i = 0; i < 4; i++) quad('steel', q(a, i), q(a, (i + 1) % 4), q(b, (i + 1) % 4), q(b, i)); };
  const arch = (N) => (P) => { // 兩片翅膀像拱門一樣垂下來，一層一層往後疊
    for (let i = 0; i < N; i++) {
      const f = 0.4 - i * 0.44, k = 1 - i * 0.05, dn = i * 0.2, L = [[-2.75, 0.35], [-2.35, 1.35], [-1.5, 2.5], [-0.62, 2.9], [0, 2.62], [0.62, 2.9], [1.5, 2.5], [2.35, 1.35], [2.75, 0.35]].map(([w, h]) => [w * k, h - dn * (h > 1 ? 1 : 0.3)]);
      for (let j = 0; j < 8; j++) {
        const a = L[j], b = L[j + 1], m = j < 4 ? 1 : -1, tip = 0.42 + 0.12 * Math.abs(3.5 - j);
        quad('steel', P(a[0], f + 0.32, a[1]), P(b[0], f + 0.32, b[1]), P(b[0], f - 0.02, b[1] + 0.05), P(a[0], f - 0.02, a[1] + 0.05));
        const inA = [a[0] + m * 0.12, a[1] - tip], inB = [b[0] + m * 0.12, b[1] - tip]; quad('steel', P(a[0], f + 0.32, a[1]), P(b[0], f + 0.32, b[1]), P(inB[0], f + 0.22, inB[1]), P(inA[0], f + 0.22, inA[1]));
      }
      for (const s of [-1, 1]) { rod(P, [s * 2.62 * k, f, 0.6], [s * 2.62 * k, f, -0.7], 0.045); rod(P, [s * 2.2 * k, f - 0.1, 1.1], [s * 2.2 * k, f - 0.1, -0.7], 0.04); }
    }
    const n = [0, 1.25, 3.0]; for (const s of [-1, 1]) { tri('steel', P(s * 0.62, 0.32, 2.9), P(0, 0.1, 3.5), P(...n)); tri('steel', P(s * 0.62, 0.32, 2.9), P(0, 0.32, 2.5), P(...n)); tri('steel', P(s * 0.62, 0.32, 2.9), P(0, -0.9, 3.05), P(0, 0.1, 3.5)); }
  };
  const tall = (P) => { // 高的那一隻：三根長柱、頭上的冠、往後斜下來的一排羽毛
    for (let i = 0; i < 3; i++) {
      const w = (i - 1) * 0.42, f = i * 0.12, q = [[w, f + 0.2, -0.7], [w, f + 0.34, 2.7], [w, f - 0.05, 3.3 + i * 0.12], [w, f - 0.12, 2.5], [w, f - 0.02, -0.7]];
      for (const e of [-0.05, 0.05]) { const p = q.map((c) => P(c[0] + e, c[1], c[2])); tri('steel', p[0], p[1], p[2]); tri('steel', p[0], p[2], p[3]); tri('steel', p[0], p[3], p[4]); } quad('steel', P(w - 0.05, f + 0.2, -0.7), P(w + 0.05, f + 0.2, -0.7), P(w + 0.05, f + 0.34, 2.7), P(w - 0.05, f + 0.34, 2.7));
      tri('steel', P(w - 0.05, f + 0.34, 2.75), P(w + 0.05, f + 0.34, 3.0), P(w, f + 1.0, 2.62)); tri('steel', P(w - 0.04, f - 0.05, 3.2), P(w + 0.04, f - 0.05, 3.2), P(w, f - 0.32, 4.0 + i * 0.1)); rod(P, [w, f - 0.45, 1.9], [w, f - 0.3, -0.7], 0.04);
    }
    for (let i = 0; i < 9; i++) { const f = -0.1 - i * 0.24, h = 3.05 - i * 0.17, k = 0.62 - i * 0.035; quad('steel', P(-k, f, h), P(k, f, h), P(k, f - 0.34, h - 0.02), P(-k, f - 0.34, h - 0.02)); quad('steel', P(-k, f, h), P(k, f, h), P(k, f + 0.06, h - 0.24), P(-k, f + 0.06, h - 0.24)); }
    rod(P, [0, 0, 3.0], [0, -2.3, 1.5], 0.06);
  };
  bird(-2.3, 3.0, -0.35, 1.08, arch(5)); bird(0.4, 5.6, -0.55, 0.78, arch(6)); bird(3.4, 1.5, -1.2, 1.12, tall);
  // ---- 廣場上的盆栽：馬路邊的黑盆、餐廳那一側的大白盆
  const C = Math.cos, Sn = Math.sin, pot = (k, x, y, r, h, leaf, tallTree) => {
    const g = gy(x, y) - 0.03, ringP = (rr, hh, i, n = 12) => [x + C(i / n * 6.2832) * rr, g + hh, -y + Sn(i / n * 6.2832) * rr];
    for (let i = 0; i < 12; i++) { quad(k, ringP(r * 0.72, 0, i + 1), ringP(r * 0.72, 0, i), ringP(r, h, i), ringP(r, h, i + 1)); tri('soil', ringP(0, h - 0.04, 0), ringP(r, h - 0.04, i + 1), ringP(r, h - 0.04, i)); }
    const blob = (X, Y, Z, q, sd) => { const N = 7, M = 5, pt = (i, j) => { const a = i / N * 6.2832, b = j / M * Math.PI, s = Math.sin((i % N) * 12.9 + j * 78.2 + sd) * 43758.5, e = q * (0.8 + 0.4 * (s - Math.floor(s))); return [X + C(a) * Sn(b) * e, Y + C(b) * e * 0.8, Z + Sn(a) * Sn(b) * e]; }; for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) quad(leaf, pt(i, j), pt(i + 1, j), pt(i + 1, j + 1), pt(i, j + 1)); };
    if (tallTree) { rodW(x, g + h - 0.1, -y, x + 0.12, g + h + 0.75, -y + 0.05); blob(x, g + h + 0.12, -y, 0.34, 1); blob(x + 0.12, g + h + 1.0, -y, 0.36, 2); blob(x - 0.22, g + h + 0.72, -y + 0.1, 0.25, 3); blob(x + 0.36, g + h + 0.62, -y - 0.12, 0.24, 4); } else { blob(x, g + h + 0.25, -y, r * 1.25, 5); blob(x + r * 0.7, g + h + 0.16, -y + 0.1, r * 0.8, 6); blob(x - r * 0.7, g + h + 0.18, -y - 0.12, r * 0.85, 7); }
    world.addCircle(x, -y, r);
  };
  const rodW = (x0, y0, z0, x1, y1, z1) => { const r = 0.035; for (let i = 0; i < 4; i++) { const o = (j) => [[r, r], [-r, r], [-r, -r], [r, -r]][j % 4], a = o(i), b = o(i + 1); quad('bark', [x0 + b[0], y0, z0 + b[1]], [x0 + a[0], y0, z0 + a[1]], [x1 + a[0], y1, z1 + a[1]], [x1 + b[0], y1, z1 + b[1]]); } };
  for (const [x, y, t] of [[-58.4, -230.2, 0], [-54.6, -231.2, 1], [-51.0, -231.9, 1], [-46.9, -232.6, 1], [-41.6, -233.6, 1], [-35.8, -234.6, 1], [-30.4, -235.8, 1]]) pot('black', x, y, 0.42, 0.62, 'hedge', t);
  for (const [x, y] of [[-32.3, -226.4], [-30.6, -227.4], [-29.3, -224.6], [-31, -222]]) pot('cream', x, y, 0.45, 0.55, 'hedge', 0);
  // ---- 收成一個材質一個網格
  const M = { stone: mat(0x8b8a84, { roughness: 0.85 }), dark: mat(0x45484a, { roughness: 0.55 }), water: (() => { const m = world.waterMat ? world.waterMat.clone() : mat(0x3a4438, { roughness: 0.15, metalness: 0.6 }).clone(); m.color.set(0x3c4638); m.envMapIntensity = 0.75; m.normalScale?.set(0.35, 0.35); return m; })(), steel: mat(0xb9bcbb, { roughness: 0.3, metalness: 0.88, side: THREE.DoubleSide }), hedge: mat(0xffffff, { vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), black: mat(0x29292b, { roughness: 0.7 }), cream: mat(0xcabd9c, { roughness: 0.8 }), soil: mat(0x54412f, { roughness: 1 }), bark: mat(0x6b5a48, { roughness: 1 }) };
  for (const k in bag) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bag[k], 3)); g.computeVertexNormals(); if (k === 'water') { const p = bag[k], uv = []; for (let i = 0; i < p.length; i += 3) uv.push(p[i] / 5, p[i + 2] / 5); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }
    if (k === 'hedge') { const c = [], a = new THREE.Color(0x35571f), b = new THREE.Color(0x7d9c40), e = new THREE.Color(); for (let i = 0; i < bag[k].length / 9; i++) { e.copy(a).lerp(b, rnd(i, 3) * 0.75); for (let j = 0; j < 3; j++) c.push(e.r, e.g, e.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    const m = new THREE.Mesh(g, M[k]); m.name = 'hornbill-' + k; m.castShadow = k !== 'water'; m.receiveShadow = true; scene.add(m); }
  // ---- 水面、漫過堰的水簾、噴水。沒看到、離得遠就停下來不算
  M.water.vertexColors = true; M.water.color.set(0x43584c); M.water.normalScale?.set(0.22, 0.22);
  const c0 = at(0, 12), mid = new THREE.Vector3(c0[0], wat, -c0[1]), eye = { d: 1e9, seen: false }, look = (r, sn, cam) => { eye.seen = true; eye.d = cam.position.distanceToSquared(mid); };
  for (const P of ponds) { const m = new THREE.Mesh(P.G, M.water); m.name = 'hornbill-pond'; m.receiveShadow = true; m.onBeforeRender = look; P.G.computeBoundingSphere(); P.G.boundingSphere.radius += 0.2; scene.add(m); }
  const fall = new THREE.BufferGeometry(), fp = [], fu = [], fi = [], L = 5;
  sheets.forEach(([m, v, h1, h0]) => { for (let j = 0; j <= L; j++) { const t = j / L, k = fp.length / 3; for (const sd of [-1, 1]) { fp.push(...W(sd * m, v + (j ? 0.02 + 0.12 * t : -0.4), h1 - (h1 - h0 + 0.02) * t * t)); fu.push(sd * m / 1.2, t * 0.6); } if (j < L) fi.push(k, k + 2, k + 3, k, k + 3, k + 1); } });
  fall.setAttribute('position', new THREE.Float32BufferAttribute(fp, 3)); fall.setAttribute('uv', new THREE.Float32BufferAttribute(fu, 2)); fall.setIndex(fi); fall.computeVertexNormals();
  let streak = null; if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = 128; c.height = 64; const g = c.getContext('2d'); for (let i = 0; i < 110; i++) { g.fillStyle = `rgba(255,255,255,${0.1 + rnd(i, 1) * 0.3})`; const x = rnd(i, 4) * 128, y = rnd(i, 2) * 64, w = 1 + rnd(i, 5) * 3, l = 8 + rnd(i, 3) * 30; g.fillRect(x, y, w, l); g.fillRect(x, y - 64, w, l); } streak = new THREE.CanvasTexture(c); streak.wrapS = streak.wrapT = THREE.RepeatWrapping; }
  const fm = new THREE.Mesh(fall, new THREE.MeshStandardMaterial({ color: 0xdfeaec, map: streak, transparent: true, opacity: 0.85, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false })); fm.name = 'hornbill-fall'; scene.add(fm);
  const J = [[-2.2, 3.4, 1.7], [-1.2, 2.4, 1.2], [-3.3, 2.6, 1.2], [0.6, 5.2, 1.4], [3.0, 3.0, 1.1]], n = 120, big = ponds[0]; big.src = J.map(([u, v, hh]) => [near(big, u, v), 0.024 * hh]);
  const q = new THREE.InstancedMesh(new THREE.OctahedronGeometry(0.027), new THREE.MeshBasicMaterial({ color: 0xf4f9fa, transparent: true, opacity: 0.62, depthWrite: false }), J.length * n), o = new THREE.Object3D();
  q.name = 'hornbill-jets'; q.frustumCulled = false; scene.add(q);
  const drops = (t) => {
    J.forEach(([u, v, hh], j) => { for (let i = 0; i < n; i++) { const a = (i * 0.618 + j * 0.31) % 1, T = (t * 0.95 + a) % 1, w = i * 2.4 + j, r = (0.05 + 0.6 * ((i * 0.37) % 1)) * T, p = at(u + C(w) * r, v + Sn(w) * r), k = 0.7 + ((i * 0.53) % 1) * 0.7; o.position.set(p[0], wat + 4 * hh * T * (1 - T) * (0.65 + 0.35 * ((i * 0.71) % 1)), -p[1]); o.scale.set(k, k * (1.2 + 1.5 * Math.abs(1 - 2 * T)), k); o.updateMatrix(); q.setMatrixAt(j * n + i, o.matrix); } }); q.instanceMatrix.needsUpdate = true;
  };
  for (const P of ponds) { for (let i = 0; i < 150; i++) step(P); show(P); }
  let last = 0, owe = 0; drops(0);
  world.anim.push((t) => {
    owe = Math.min(0.05, owe + Math.max(0, t - last)); last = t; const on = eye.seen && eye.d < 10000; q.visible = eye.seen && eye.d < 22500; eye.seen = false; if (!on) return;       // 100 公尺外看不出來
    drops(t); if (streak) streak.offset.y = (t * 1.1) % 1; const N = Math.floor(owe * 60); if (!N) return; owe -= N / 60; for (const P of ponds) { for (let i = 0; i < N; i++) step(P); show(P); }
  });
}
