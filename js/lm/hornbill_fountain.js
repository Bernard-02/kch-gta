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
  // ---- 水（第 46 版重做；使用者 2026-12-31：「有沒有更省效能的做法，但同時在某個角度下它不會穿幫，本身是有體積的…流下去的水跟水池差很多」）
  // 水池、四格水道、四道小瀑布是同一個網格、同一種材質：水面四周往下折（有厚度、從石縫看不到底下是空的），瀑布是從水面一路彎下去的一塊水。
  // 波紋在顯示卡上用公式算（wave()），網格不更新、不重傳，每一格只改一個時間。
  const wp = [], wn = [], wl = [], wk = [], wi = [];   // 位置、法線、[u, v]、[哪一格, 瀑布 0~1, 起伏 0~1, 從哪裡落下來]
  const vert = (u, v, h, n, id, fall, amp, v0) => { wp.push(...W(u, v, h)); wn.push(ay * n[0] + ax * n[1], n[2], ax * n[0] - ay * n[1]); wl.push(u, v); wk.push(id, fall, amp, v0); return wp.length / 3 - 1; };
  const pond = (map, nu, nv, h, id, v0) => {
    const g = [], up = [0, 0, 1], D = 0.55;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const [u, v] = map(i / nu, j / nv); g.push(vert(u, v, h, up, id, 0, i && j && i < nu && j < nv ? 1 : 0, v0)); }
    const at2 = (i, j) => g[j * (nu + 1) + i];
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) wi.push(at2(i, j), at2(i + 1, j), at2(i + 1, j + 1), at2(i, j), at2(i + 1, j + 1), at2(i, j + 1));
    const rim = []; for (let i = 0; i < nu; i++) rim.push([i, 0]); for (let j = 0; j < nv; j++) rim.push([nu, j]); for (let i = nu; i > 0; i--) rim.push([i, nv]); for (let j = nv; j > 0; j--) rim.push([0, j]);
    rim.forEach((p, k) => { const q = rim[(k + 1) % rim.length], a = map(p[0] / nu, p[1] / nv), b = map(q[0] / nu, q[1] / nv), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L, 0], c = [vert(...a, h, n, id, 0, 0, v0), vert(...b, h, n, id, 0, 0, v0), vert(...b, h - D, n, id, 0, 0, v0), vert(...a, h - D, n, id, 0, 0, v0)]; wi.push(c[0], c[2], c[1], c[0], c[3], c[2]); });
  };
  const spill = (m, v, h1, h0, id) => { // 從石堰上漫過去、彎下來、鑽進下一格水裡；v＝石堰靠下游的那一面
    const d = h1 - h0, X = [[-0.4, 0], [-0.12, 0], [0, 0.012], [0.07, 0.05], [0.115, 0.05 + d * 0.25], [0.14, 0.05 + d * 0.55], [0.155, d + 0.02], [0.16, d + 0.12]], n = X.length, N = 10;
    const nor = X.map((p, i) => { const a = X[Math.max(0, i - 1)], b = X[Math.min(n - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], L = Math.hypot(x, y) || 1; return i < 2 ? [0, 0, 1] : [0, y / L, x / L]; }), rows = X.map((p, i) => { const r = []; for (let k = 0; k <= N; k++) r.push(vert((k / N * 2 - 1) * m, v + p[0], h1 - p[1], nor[i], id, Math.min(1, i < 2 ? i * 0.04 : 0.1 + p[1] / d * 0.9), 0, v - 0.4)); return r; });
    for (let i = 0; i + 1 < n; i++) for (let k = 0; k < N; k++) wi.push(rows[i][k], rows[i][k + 1], rows[i + 1][k + 1], rows[i][k], rows[i + 1][k + 1], rows[i + 1][k]);
    for (const e of [-1, 1]) for (let i = 1; i + 1 < n; i++) { const q = [X[i], X[i + 1]], c = [vert(e * m, v + q[0][0], h1 - q[0][1], [e, 0, 0], id, 0.5, 0, v), vert(e * m, v + q[1][0], h1 - q[1][1], [e, 0, 0], id, 0.7, 0, v), vert(e * m, v - 0.14, h1 - q[1][1], [e, 0, 0], id, 0.7, 0, v), vert(e * m, v - 0.14, h1 - q[0][1], [e, 0, 0], id, 0.5, 0, v)]; e > 0 ? wi.push(c[0], c[1], c[2], c[0], c[2], c[3]) : wi.push(c[0], c[2], c[1], c[0], c[3], c[2]); }   // 兩側封起來
  };
  // ---- 水池：前面一道圓弧，兩邊往水道收
  const arc = []; const R = 13.2; for (let i = 0; i <= 18; i++) { const u = -7.45 + 14.9 * i / 18; arc.push([u, R - 2.35 - Math.sqrt(R * R - u * u)]); }
  const E = 9.2, hw = 3.1, top = base + 0.82, wat = base + 0.6, lo = base - 0.8;
  wall('stone', arc, 0.55, lo, top); wall('stone', arc.map(([u, v]) => [u * 1.035, v - 0.34]), 0.4, lo, base + 0.36);
  block([7.45, 0], [hw, E], lo, top); block([hw, E], [2.5, E], lo, top - 0.06); block([-2.5, E], [-hw, E], lo, top - 0.06); box('dark', -2.5, 2.5, E, E + 0.4, lo, wat - 0.005); block([-hw, E], [-7.45, 0], lo, top);
  pond((s, t) => { const k = s * 18, i = Math.min(17, Math.floor(k)), f = k - i, u = arc[i][0] + (arc[i + 1][0] - arc[i][0]) * f, v0 = arc[i][1] + (arc[i + 1][1] - arc[i][1]) * f + 0.2; return [(u + (u / 7.45 * hw - u) * t) * 0.965, v0 + (E - v0) * t]; }, 36, 20, wat, 0, 0);
  // ---- 水道：四格，一格比一格低、也窄一點
  const V = [E + 0.4, 15.4, 21.4, 27.4, 33.2]; let prev = base, lastW = 0; 
  for (let i = 0; i < 4; i++) {
    const v0 = V[i], v1 = V[i + 1], w0 = i ? 2.15 : 3.1, w1 = 2.15, g = Math.min(prev, Math.max(gy(...at(0, v0)), gy(...at(0, v1)), gy(...at(-2.6, v1)), gy(...at(2.6, v1)))), T = g + 0.5 - i * 0.03, w = g + 0.38 - i * 0.085; prev = g; spill(i ? w0 - 0.2 : 2.5, v0, i ? lastW : wat, w, i + 1); lastW = w;
    block([w0, v0], [w1, v1], g - 0.9, T); block([-w1, v1], [-w0, v0], g - 0.9, T);
    wall('stone', [[w0 + 0.42, v0], [w1 + 0.42, v1]], 0.42, g - 0.9, T - 0.2); wall('stone', [[-w1 - 0.42, v1], [-w0 - 0.42, v0]], 0.42, g - 0.9, T - 0.2);
    if (i < 3) box('stone', -w1, w1, v1 - 0.4, v1, g - 0.9, w - 0.02); else { const e = []; for (let j = 0; j <= 10; j++) { const a = Math.PI * j / 10; e.push([Math.cos(a) * 2.55, v1 + Math.sin(a) * 1.1]); } wall('stone', e, 0.5, g - 0.9, T); }
    pond((s, t) => { const x = s * 2 - 1, v = v0 + (v1 + (i < 3 ? -0.4 : Math.sqrt(1 - x * x * 0.7) * 1.1) - v0) * t, m = w0 + (w1 - w0) * Math.min(1, (v - v0) / (v1 - v0)) - 0.2; return [x * m, v]; }, 8, 12, w, i + 1, v0);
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
  const M = { stone: mat(0x8b8a84, { roughness: 0.85 }), dark: mat(0x45484a, { roughness: 0.55 }), steel: mat(0xb9bcbb, { roughness: 0.3, metalness: 0.88, side: THREE.DoubleSide }), hedge: mat(0xffffff, { vertexColors: true, roughness: 0.95, side: THREE.DoubleSide }), black: mat(0x29292b, { roughness: 0.7 }), cream: mat(0xcabd9c, { roughness: 0.8 }), soil: mat(0x54412f, { roughness: 1 }), bark: mat(0x6b5a48, { roughness: 1 }) };
  for (const k in bag) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bag[k], 3)); g.computeVertexNormals();
    if (k === 'hedge') { const c = [], a = new THREE.Color(0x35571f), b = new THREE.Color(0x7d9c40), e = new THREE.Color(); for (let i = 0; i < bag[k].length / 9; i++) { e.copy(a).lerp(b, rnd(i, 3) * 0.75); for (let j = 0; j < 3; j++) c.push(e.r, e.g, e.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); }
    const m = new THREE.Mesh(g, M[k]); m.name = 'hornbill-' + k; m.castShadow = true; m.receiveShadow = true; scene.add(m); }
  // ---- 水的材質：高低和斜度都從 wave() 來；近噴水、近瀑布的地方泛白，瀑布上是往下流的白絲
  const J = [[-2.2, 3.4, 1.7], [-1.2, 2.4, 1.2], [-3.3, 2.6, 1.2], [0.6, 5.2, 1.4], [3.0, 3.0, 1.1]], time = { value: 0 }, vec = (a) => `vec3(${a.map((x) => x.toFixed(2)).join(',')})`;
  // 圈圈的來源：五個噴水＋池壁的倒影（倒影傳過來的就是撞到池壁彈回來的那一圈）
  const SRC = [...J.map(([u, v, h]) => [u, v, h * 0.62]), [-1.2, -6.2, 0.95], [-10.2, 6.6, 0.75], [9.6, 7.0, 0.65]];
  const GLSL = `uniform float uT; const vec3 SRC[${SRC.length}] = vec3[${SRC.length}](${SRC.map(vec).join(',')});
    float hs(vec2 p){ p = fract(p * vec2(0.1031, 0.1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
    float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hs(i), hs(i + vec2(1, 0)), f.x), mix(hs(i + vec2(0, 1)), hs(i + vec2(1, 1)), f.x), f.y); }
    vec3 wave(vec2 p, vec4 k){ // x、y：斜度；z：高低（公尺）
      vec3 r = vec3(0.0);
      if (k.x < 0.5) for (int i = 0; i < ${SRC.length}; i++) { vec2 d = p - SRC[i].xy; float l = length(d) + 0.05, a = SRC[i].z * 0.021 * exp(-l * 0.16) / (0.55 + l * 0.45), q = l * 7.5 - uT * 7.0 + float(i) * 1.7; r += vec3(d / l * cos(q) * 7.5 * a, sin(q) * a); }
      else { float l = max(p.y - k.w, 0.0), a = 0.02 * exp(-l * 0.42), q = l * 8.0 - uT * 7.5 + 1.1 * sin(p.x * 1.9 + uT * 0.7); r += vec3(cos(q) * a * 2.1 * cos(p.x * 1.9 + uT * 0.7), cos(q) * a * 8.0, sin(q) * a); }
      vec2 w1 = vec2(2.3, 1.1), w2 = vec2(-1.4, 2.7), w3 = vec2(4.1, -3.3); float c1 = dot(p, w1) - uT * 1.9, c2 = dot(p, w2) - uT * 2.3, c3 = dot(p, w3) + uT * 3.1;   // 風吹的小起伏
      r += vec3(w1 * cos(c1) * 0.007 + w2 * cos(c2) * 0.006 + w3 * cos(c3) * 0.0035, sin(c1) * 0.007 + sin(c2) * 0.006 + sin(c3) * 0.0035); return r; }
`;
  const wm = new THREE.MeshStandardMaterial({ color: 0x43584c, roughness: 0.16, metalness: 0.58, envMapIntensity: 0.8 });
  wm.onBeforeCompile = (o) => {
    o.uniforms.uT = time;
    o.vertexShader = 'attribute vec2 aL; attribute vec4 aK; varying vec2 vL; varying vec4 vK;\n' + GLSL + o.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vL = aL; vK = aK; if (aK.z > 0.0) transformed.y += wave(aL, aK).z * aK.z;');
    o.fragmentShader = 'varying vec2 vL; varying vec4 vK;\n' + GLSL + o.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 wv = wave(vL, vK); float fall = vK.y, foam = 0.0;
        if (vK.x < 0.5) { for (int i = 0; i < ${J.length}; i++) foam += smoothstep(0.8, 0.1, length(vL - SRC[i].xy)); if (foam > 0.0) foam *= 0.1 + 0.9 * ns(vL * 7.0 + uT * vec2(1.7, -2.3)); }
        else if (vL.y - vK.w < 1.0) foam = smoothstep(1.0, 0.12, vL.y - vK.w) * smoothstep(0.3, 0.75, ns(vec2(vL.x * 5.0, vL.y * 4.0 - uT * 3.2)) * 0.65 + 0.35 * ns(vL * 11.0 + uT));
        foam *= 1.0 - fall;
        float st = 0.5; if (fall > 0.0) st = ns(vec2(vL.x * 9.0, fall * 1.6 - uT * 3.4)) * 0.6 + ns(vec2(vL.x * 23.0, fall * 2.4 - uT * 5.2)) * 0.4;   // 瀑布的白絲：越往下越多，底色還是水的顏色
        foam += smoothstep(0.04, 0.9, fall) * smoothstep(0.42, 0.82, st) * 0.5;
        diffuseColor.rgb *= clamp(1.0 + wv.z * 14.0 * (1.0 - fall) + 0.35 * (ns(vL * 0.7) - 0.5), 0.6, 1.6);
        foam = clamp(foam * 0.8, 0.0, 0.6); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.7, 0.68), foam);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix(roughnessFactor, 0.7, foam);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor *= 1.0 - foam;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        { vec2 g = wv.xy * 1.5 * (1.0 - fall) + vec2(st - 0.5, 0.0) * fall * 0.5; normal = normalize(normal - (viewMatrix * vec4(g.x * vec3(${ay.toFixed(5)}, 0.0, ${ax.toFixed(5)}) + g.y * vec3(${ax.toFixed(5)}, 0.0, ${(-ay).toFixed(5)}), 0.0)).xyz); }`);
  };
  wm.customProgramCacheKey = () => 'hornbill-water';
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(wn, 3)); wg.setAttribute('aL', new THREE.Float32BufferAttribute(wl, 2)); wg.setAttribute('aK', new THREE.Float32BufferAttribute(wk, 4)); wg.setIndex(wi);
  const wm1 = new THREE.Mesh(wg, wm); wm1.name = 'hornbill-water'; wm1.receiveShadow = true; scene.add(wm1);
  // ---- 噴水：水珠的拋物線也在顯示卡上算
  const n = 100, dg = new THREE.InstancedBufferGeometry(), oct = new THREE.OctahedronGeometry(0.027), ja = new Float32Array(J.length * n * 4), jb = new Float32Array(J.length * n * 3); dg.setAttribute('position', oct.attributes.position); dg.instanceCount = J.length * n;
  J.forEach(([u, v, hh], j) => { for (let i = 0; i < n; i++) { const k = j * n + i, a = i * 2.4 + j, r = 0.05 + 0.6 * ((i * 0.37) % 1), p = at(u, v), q = at(u + Math.cos(a) * r, v + Math.sin(a) * r); ja.set([p[0], -p[1], q[0] - p[0], -(q[1] - p[1])], k * 4); jb.set([(i * 0.618 + j * 0.31) % 1, 4 * hh * (0.65 + 0.35 * ((i * 0.71) % 1)), 0.7 + ((i * 0.53) % 1) * 0.7], k * 3); } });
  dg.setAttribute('aA', new THREE.InstancedBufferAttribute(ja, 4)); dg.setAttribute('aB', new THREE.InstancedBufferAttribute(jb, 3)); { const p = at(0, 3.6); dg.boundingSphere = new THREE.Sphere(new THREE.Vector3(p[0], wat + 1, -p[1]), 5); }
  const dm = new THREE.MeshBasicMaterial({ color: 0xf4f9fa, transparent: true, opacity: 0.62, depthWrite: false });
  dm.onBeforeCompile = (o) => { o.uniforms.uT = time; o.vertexShader = 'uniform float uT; attribute vec4 aA; attribute vec3 aB;\n' + o.vertexShader.replace('#include <begin_vertex>', `float T = fract(uT * 0.95 + aB.x); vec3 transformed = position * aB.z * vec3(1.0, 1.2 + 1.5 * abs(1.0 - 2.0 * T), 1.0) + vec3(aA.x + aA.z * T, ${wat.toFixed(3)} + aB.y * T * (1.0 - T), aA.y + aA.w * T);`); };
  dm.customProgramCacheKey = () => 'hornbill-jets';
  const jm = new THREE.Mesh(dg, dm); jm.name = 'hornbill-jets'; scene.add(jm);
  world.anim.push((t) => { time.value = t % 3600; });
}
