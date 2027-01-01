// 擴充的地區（第 39 版以後；使用者 2026-12-30：「地圖擴張的部分，但是建築物可以先block」）。
// 資料：js/data/outer.json（tools/build_outer.py）。老街區（world.js）是中間那個長方形，進遊戲前就要有；這裡是它外面的一圈，
// 進遊戲以後由背景工人蓋好（buildOuter，只算、不碰顯示卡），畫面這邊一點一點收進來（openOuter），全部好了才一次放上去、同時打開邊界。
//   buildOuter(O, TR, Batch) → { mesh: [{ m: 材質名字, a: 頂點, x: 索引, it: 切塊 }], segs, circles, map }
//   openOuter(world, K, pk, pause)：K = world.js 交出來的零件（材質、格子、碰撞）
import { cutPieces } from './cull.js';
import { readPieces } from './pack.js';
import { canvasTexture } from './util.js';
import * as MT from './materials.js';
const THREE = window.THREE;
const un = (f) => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };
const col = (h) => new THREE.Color(h);
const RY = -0.15, KTOP = 0.03, MARK_Y = RY + 0.012, WATER = -1.6, SC = 0.5;   // SC：小地圖一公尺幾個像素

// ============================================================ 工人這邊：算形狀
export function buildOuter(O, TR, Batch, land) {
  const B = {}, bat = (k) => B[k] || (B[k] = new Batch()), segs = [], circles = [];
  const wall = (a, b, tall, y0, y1) => segs.push(a[0], -a[1], b[0], -b[1], tall ? 1 : 0, y0 === undefined ? NaN : y0, y1 === undefined ? NaN : y1);
  // 一包朝上的三角形
  const tris = (k, S, y, uv) => {
    const b = bat(k), n = b.count, { v, i } = S;
    for (let j = 0; j < v.length; j += 2) { const t = uv(v[j], v[j + 1], j / 2); b.p.push(v[j], y, -v[j + 1]); b.n.push(0, 1, 0); b.c.push(1, 1, 1); b.u.push(t[0], t[1]); }
    for (let j = 0; j < i.length; j += 3) {
      const p = i[j] * 2, q = i[j + 1] * 2, r = i[j + 2] * 2, up = (v[q] - v[p]) * (v[r + 1] - v[p + 1]) - (v[q + 1] - v[p + 1]) * (v[r] - v[p]) >= 0;
      b.i.push(n + i[j], n + i[j + (up ? 1 : 2)], n + i[j + (up ? 2 : 1)]);
    }
  };
  const flat = (s) => (x, y) => [x / s, -y / s];
  tris('hole', O.surf, 0, () => [0, 0]); tris('hole', O.lot, 0, () => [0, 0]);
  tris('road', O.surf, RY, flat(6)); tris('lot', O.lot, RY, flat(6));
  tris('green', O.green, 0.012, flat(9)); tris('green', O.park, 0.012, flat(9)); B.green.c.fill(0.94);
  tris('isle', O.isle, 0.02, flat(9)); tris('cem', O.cement, 0.02, flat(5)); tris('pond', O.pond, 0.021, flat(13));
  tris('brick', O.brick, 0.026, (x, y, k) => { const c = Math.cos(O.brick.a[k]), s = Math.sin(O.brick.a[k]); return [(x * c + y * s) / 3.2, (y * c - x * s) / 3.2]; });

  // 路緣石、水泥邊：立面、壓頂、黃線（跟 world.js 的 edgeLine 同一種做法）
  const CONC = col('#b9b4a8'), YEL = col('#e8b81a'), up = [0, 1, 0];
  const inside = (f, x, y) => { let c = false; for (let i = 0, j = f.length - 2; i < f.length; j = i, i += 2) if (f[i + 1] > y !== f[j + 1] > y && x < (f[j] - f[i]) * (y - f[i + 1]) / (f[j + 1] - f[i + 1]) + f[i]) c = !c; return c; };
  const edge = (f, stone) => {
    const P = un(f), n = P.length; if (n < 2) return;
    const closed = Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < 0.01, N = [];
    for (let i = 0; i < n; i++) {
      const a = P[closed ? (i ? i - 1 : n - 2) : Math.max(0, i - 1)], b = P[i], c = P[closed ? (i + 1 === n ? 1 : i + 1) : Math.min(n - 1, i + 1)];
      let x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1]; const l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2);
      if (l1 < 1e-6) { x1 = x2; y1 = y2; } else { x1 /= l1; y1 /= l1; } if (l2 < 1e-6) { x2 = x1; y2 = y1; } else { x2 /= l2; y2 /= l2; }
      let mx = y1 + y2, my = -(x1 + x2); const ml = Math.hypot(mx, my); if (ml < 1e-6) { mx = y1; my = -x1; } else { mx /= ml; my /= ml; }
      const k = Math.min(1.8, 1 / Math.max(0.3, mx * y1 - my * x1)); N.push([mx * k, my * k]);
    }
    const at = (i, off, y) => [P[i][0] + N[i][0] * off, y, -(P[i][1] + N[i][1] * off)], face = bat(stone ? 'kerb' : 'lip'), top = bat(stone ? 'kerbTop' : 'lipTop'), w = stone ? 0.3 : 0.14, c0 = stone ? null : CONC, mk = bat('marks');
    let d = 0;
    // 浮羅岸：黑白相間的路緣（一塊 0.75 公尺），路中間那條旁邊是白線、店家那邊沒有線
    const BW = (x, y) => (O.bw || []).some((f) => inside(f, x, y)), ISL = (x, y) => O.bwi.some((f) => inside(f, x, y)), WHT = [1.25, 1.24, 1.2], BLK = [0.13, 0.13, 0.14];
    for (let i = 0; i < n - 1; i++) {
      const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (L < 1e-4) continue;
      if (stone && BW((P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2)) {
        const A = (t, off, y) => { const p = at(i, off, y), q = at(i + 1, off, y); return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]; }; let a = 0;
        while (a < L - 1e-3) { const k = Math.floor((d + a) / 0.75 + 1e-6), b = Math.min(L, (k + 1) * 0.75 - d), t0 = a / L, t1 = b / L, c = k % 2 ? WHT : BLK, u = [(d + b) / 2, 0, (d + a) / 2, 1]; face.quad(A(t1, 0, RY), A(t0, 0, RY), A(t0, 0, KTOP), A(t1, 0, KTOP), u, c); top.quad(A(t1, 0, KTOP), A(t0, 0, KTOP), A(t0, w, KTOP), A(t1, w, KTOP), u, c, up); a = b; }
        if (ISL((P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2)) mk.quad(at(i + 1, -0.5, MARK_Y), at(i, -0.5, MARK_Y), at(i, -0.34, MARK_Y), at(i + 1, -0.34, MARK_Y), null, null, up);
        d += L; continue;
      }
      const u0 = d / 2, u1 = (d + L) / 2; d += L;
      face.quad(at(i + 1, 0, RY), at(i, 0, RY), at(i, 0, KTOP), at(i + 1, 0, KTOP), [u1, 0, u0, 1], c0);
      top.quad(at(i + 1, 0, KTOP), at(i, 0, KTOP), at(i, w, KTOP), at(i + 1, w, KTOP), [u1, 0, u0, 1], c0, up);
      if (stone) mk.quad(at(i + 1, -0.34, MARK_Y), at(i, -0.34, MARK_Y), at(i, -0.22, MARK_Y), at(i + 1, -0.22, MARK_Y), null, YEL, up);
    }
  };
  for (const f of O.kerbs) edge(f, true); for (const f of O.lips) edge(f, false);
  { const b = bat('marks'), D = O.dash; for (let i = 0; i < D.length; i += 4) { const dx = D[i + 2] - D[i], dy = D[i + 3] - D[i + 1], L = Math.hypot(dx, dy) || 1, ux = dx / L * 0.08, uy = dy / L * 0.08, V = (x, y, s) => [x + uy * s, MARK_Y, -(y - ux * s)]; b.quad(V(D[i], D[i + 1], 1), V(D[i + 2], D[i + 3], 1), V(D[i + 2], D[i + 3], -1), V(D[i], D[i + 1], -1), null, null, up); } }
  const lay = new Set(['hole', 'road', 'lot', 'green', 'isle', 'cem', 'pond', 'brick', 'kerb', 'kerbTop', 'lip', 'lipTop', 'marks']);
  for (const k of lay) if (B[k]) TR.drape(B[k]);

  // 方塊房子：外框 → 牆（一層樓一格淺淺的線）＋屋頂。坡上：牆腳往下伸到最低的地方
  const WALL = ['#ece7dc', '#e3ddd0', '#e9e4dd', '#dcd9d1', '#efe9db', '#e2dfd8'].map(col), ROOF = ['#c9c4b8', '#bfbab0', '#c2a896', '#b9b6ae', '#c6b09c', '#b7bbb8'].map(col), box = bat('block'), roof = bat('blockTop'), blocks = [];
  for (const [f, H, c, slope, far] of O.blocks) {
    const P = un(f), n = P.length; if (n < 3) continue;
    let lo = 0, hi = 0; if (!far || TR.top) { [lo, hi] = TR.minMax(P, 6); if (hi < 0.03) lo = hi = 0; }
    const y1 = hi + H, y0 = lo - 0.3; let s = 0;
    for (let i = 0; i < n; i++) {
      const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
      box.quad([a[0], y0, -a[1]], [b[0], y0, -b[1]], [b[0], y1, -b[1]], [a[0], y1, -a[1]], [s / 3.4, (y0 - hi) / 3.4, (s + L) / 3.4, H / 3.4], WALL[c]); s += L;
      if (!far) wall(a, b, true);
    }
    if (slope && n === 4) { // 斜屋頂：屋脊沿著長邊、四面斜
      const d = (i) => Math.hypot(P[(i + 1) % 4][0] - P[i][0], P[(i + 1) % 4][1] - P[i][1]), k = d(0) >= d(1) ? 0 : 1, Q = [0, 1, 2, 3].map((i) => P[(i + k) % 4]), cx = (Q[0][0] + Q[1][0] + Q[2][0] + Q[3][0]) / 4, cy = (Q[0][1] + Q[1][1] + Q[2][1] + Q[3][1]) / 4;
      const E = Q.map((q) => { const l = Math.hypot(q[0] - cx, q[1] - cy) || 1; return [q[0] + (q[0] - cx) / l * 0.7, y1 - 0.12, -(q[1] + (q[1] - cy) / l * 0.7)]; }), lx = Q[1][0] - Q[0][0], ly = Q[1][1] - Q[0][1], LL = Math.hypot(lx, ly) || 1, W2 = Math.hypot(Q[2][0] - Q[1][0], Q[2][1] - Q[1][1]) / 2, h = Math.max(0.4, LL / 2 - W2 * 0.85), yr = y1 + Math.min(2.2, W2 * 0.42);
      const r0 = [cx - lx / LL * h, yr, -(cy - ly / LL * h)], r1 = [cx + lx / LL * h, yr, -(cy + ly / LL * h)];
      roof.quad(E[0], E[1], r1, r0, null, ROOF[c]); roof.quad(E[2], E[3], r0, r1, null, ROOF[c]); roof.tri(E[1], E[2], r1, ROOF[c]); roof.tri(E[3], E[0], r0, ROOF[c]);
    } else roof.flat(P, y1, 4, ROOF[c]);
    if (!far && H > 3.5) blocks.push(P.length, y1 - 0.8, ...f);
  }

  // 河岸的矮牆（陸地在左手邊）
  { const b = bat('stone'), stone = col('#bdb6a6'), dark = col('#8f897c');
    for (const f of O.banks) { const P = un(f); for (let i = 0; i < P.length - 1; i++) {
      const p = P[i], q = P[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.02) continue;
      const nx = -(q[1] - p[1]) / L * 0.5, ny = (q[0] - p[0]) / L * 0.5, V = (e, o, y) => [e[0] + nx * o, y, -(e[1] + ny * o)]; wall(p, q, false, -9, 1.6);
      b.quad(V(p, 0, 0.42), V(q, 0, 0.42), V(q, 1, 0.42), V(p, 1, 0.42), null, stone, up); b.quad(V(q, 1, -0.02), V(p, 1, -0.02), V(p, 1, 0.42), V(q, 1, 0.42), null, stone); b.quad(V(p, 0, WATER), V(q, 0, WATER), V(q, 0, 0.42), V(p, 0, 0.42), null, dark);
    } }
    // 過溪的橋：兩側的樑和欄杆
    const beam = col('#a9a498'), white = col('#e9e6da');
    for (const f of O.bridges) { const P = un(f); for (let i = 0; i < P.length - 1; i++) {
      const p = P[i], q = P[i + 1], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 0.05) continue; const V = (e, y) => [e[0], y, -e[1]]; wall(p, q, false, -9, 1.6);
      b.quad(V(p, -1.0), V(q, -1.0), V(q, 0.04), V(p, 0.04), null, beam); for (const [y0, y1] of [[0.95, 1.05], [0.5, 0.56]]) b.quad(V(p, y0), V(q, y0), V(q, y1), V(p, y1), null, white);
      for (let d = 0; d <= L; d += 2) { const t = d / L, e = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], g = [e[0] + (q[0] - p[0]) / L * 0.09, e[1] + (q[1] - p[1]) / L * 0.09]; b.quad(V(e, 0.02), V(g, 0.02), V(g, 1.02), V(e, 1.02), null, white); }
    } } }

  // 邊界：整圈都是紐澤西護欄（照 Jalan Tun Jugah 的 ART 工地，2026-01 街景）：土黃／深灰的水泥座，上面插紅／白塑膠板，中間穿一條鋼索。擋人的是整圈的線（房子、河本來就過不去的地方不放東西）
  { const A = un(O.area); for (let i = 0; i < A.length; i++) wall(A[i], A[(i + 1) % A.length], false); }
  { const b = bat('jersey'), PIT = 1.06, S = [[0.3, -0.25, 0], [0.3, 0.09, 0.05], [0.165, 0.35, 0.19], [0.1, 0.78, 0.44]], T = [[0.125, 0.72, 0.45], [0.115, 0.86, 0.53], [0.075, 0.9, 0.55], [0.075, 1.7, 0.99]];   // [離中線, 高, 貼圖的 v]
    // 從 p 到 q 拉一段：兩面＋頂；u0、u1 是貼圖的左右
    const put = (p, q, yp, yq, prof, u0, u1, ends) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L, V = (e, y, o, h) => [e[0] + nx * o, y + h, -(e[1] + ny * o)], A = (r, sd) => V(p, yp, r[0] * sd, r[1]), B = (r, sd) => V(q, yq, r[0] * sd, r[1]), n = prof.length - 1, a = prof[n];
      for (let i = 0; i < n; i++) { const r = prof[i], t = prof[i + 1]; b.quad(A(r, -1), B(r, -1), B(t, -1), A(t, -1), [u0, r[2], u1, t[2]]); b.quad(B(r, 1), A(r, 1), A(t, 1), B(t, 1), [u0, r[2], u1, t[2]]); }
      b.quad(A(a, -1), B(a, -1), B(a, 1), A(a, 1), [u0 + 0.02, a[2] - 0.012, u1 - 0.02, a[2] - 0.004], null, up);
      if (ends) for (const [E, k] of [[A, 1], [B, -1]]) for (const [lo, hi] of prof === S ? [[1, 2], [2, 3]] : [[0, n]]) b.quad(E(prof[lo], k), E(prof[lo], -k), E(prof[hi], -k), E(prof[hi], k), [u0 + 0.04, prof[lo][2] + 0.01, u0 + 0.05, prof[hi][2] - 0.02]);
    };
    let odd = 0;
    for (const f of O.barrier) {
      const kind = f[0], P = un(f.slice(1)), dy = kind === 2 ? RY : 0, hd = (e) => TR.hd(e[0], e[1]) + dy, cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
      const len = cum[cum.length - 1]; if (len < 0.5) continue;
      const at = (s) => { let i = 1; while (i < P.length - 1 && cum[i] < s) i++; const t = (s - cum[i - 1]) / (cum[i] - cum[i - 1] || 1); return [P[i - 1][0] + (P[i][0] - P[i - 1][0]) * t, P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t]; };
      if (kind) {
        const n = Math.max(1, Math.round(len / PIT)), g = len / n; let hole = null;
        for (let i = 0; i < n; i++) {
          const u = odd++ % 2 * 0.5, j = Math.sin(odd * 12.9) * 0.02, p = at(i * g + 0.035), q = at((i + 1) * g - 0.035), p2 = at(i * g + 0.01), q2 = at((i + 1) * g - 0.01);
          put(p, q, hd(p), hd(q), S, u, u + 0.5, true); put(p2, q2, hd(p2) + j, hd(q2) + j, T, u, u + 0.5, true);
          const m = at((i + 0.5) * g), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L * 0.09, ny = (q[0] - p[0]) / L * 0.09, y = hd(m) + 1.44, now = {};   // 鋼索：一塊穿到下一塊
          for (const sd of [-1, 1]) { const c = now[sd] = [m[0] + nx * sd, y, -(m[1] + ny * sd)]; if (hole) { const o = hole[sd]; b.quad([o[0], o[1] - 0.012, o[2]], [c[0], c[1] - 0.012, c[2]], [c[0], c[1] + 0.012, c[2]], [o[0], o[1] + 0.012, o[2]], [0.6, 0.572, 0.61, 0.576]); } }
          hole = now;
        }
      } else for (let i = 0; i + 1 < P.length; i++) { const L = cum[i + 1] - cum[i], m = Math.max(1, Math.ceil(L / 8)); for (let k = 0; k < m; k++) { const s0 = cum[i] + L * k / m, s1 = cum[i] + L * (k + 1) / m, p = at(s0), q = at(s1); for (const W of [S, T]) put(p, q, hd(p), hd(q), W, s0 / PIT / 2, s1 / PIT / 2); } }
    } }
  for (const f of O.pondEdge) { const P = un(f); for (let i = 0; i < P.length - 1; i++) wall(P[i], P[i + 1], false); }
  for (let i = 0; i < O.lamps.length; i += 3) circles.push(O.lamps[i], -O.lamps[i + 1], 0.16);

  const mesh = Object.keys(B).filter((k) => B[k].i.length).map((k) => {
    const b = B[k], p = new Float32Array(b.p), c = cutPieces(p, new Uint32Array(b.i));
    return { m: k, a: { position: p, normal: new Float32Array(b.n), uv: new Float32Array(b.u), color: new Float32Array(b.c) }, x: c.index, it: Float32Array.from(c.items.flatMap((i) => [i.start, i.count, i.x0, i.x1, i.y0, i.y1, i.z0, i.z1])) };
  });
  const row = (list) => { const o = []; for (const f of list) { for (const v of f) o.push(v); o.push(NaN, NaN); } return new Float32Array(o); }, soup = (S) => ({ v: new Float32Array(S.v), i: new Uint32Array(S.i) });
  return { mesh, segs: new Float64Array(segs), circles: new Float64Array(circles), blocks: new Float64Array(blocks), map: drawMap(O, land), n: O.blocks.length, roads: O.roads, pois: O.pois, kerbs: row(O.kerbs), lips: row(O.lips), surf: soup(O.surf), lot: soup(O.lot), trees: new Float32Array(O.trees.flatMap((t) => t.slice(0, 4))), lamps: new Float32Array(O.lamps) };
}

// 小地圖：外圍這一圈（老街區另外有一張比較清楚的，疊在上面）
function drawMap(O, land) {
  const A = un(O.area), xs = A.map((p) => p[0]), ys = A.map((p) => p[1]), x0 = Math.min(...xs) - 240, x1 = Math.max(...xs) + 240, y0 = Math.min(...ys) - 240, y1 = Math.max(...ys) + 240;
  const c = document.createElement('canvas'); c.width = Math.ceil((x1 - x0) * SC); c.height = Math.ceil((y1 - y0) * SC); const g = c.getContext('2d'); g.setTransform(SC, 0, 0, -SC, -x0 * SC, y1 * SC);
  const path = (P, close) => { g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); if (close) g.closePath(); };
  const fill = (S, f) => { const { v, i } = S; g.fillStyle = f; g.beginPath(); for (let j = 0; j < i.length; j += 3) { g.moveTo(v[i[j] * 2], v[i[j] * 2 + 1]); g.lineTo(v[i[j + 1] * 2], v[i[j + 1] * 2 + 1]); g.lineTo(v[i[j + 2] * 2], v[i[j + 2] * 2 + 1]); g.closePath(); } g.fill(); };
  g.fillStyle = '#a9cbdc'; g.fillRect(x0, y0, x1 - x0, y1 - y0); land.forEach((f, i) => { path(un(f), true); g.fillStyle = i === land.length - 1 ? '#dde8da' : '#ffffff'; g.fill(); });
  fill(O.park, '#dde8da'); fill(O.pond, '#a9cbdc'); g.lineCap = g.lineJoin = 'round';
  for (const [s, e] of [['#ffffff', 2.5], ['#aeb5bb', 0]]) { g.strokeStyle = s; for (const r of O.roads) { path(un(r.p)); g.lineWidth = r.w + e; g.stroke(); } }
  g.fillStyle = '#e4e6e7'; for (const [f, , , , far] of O.blocks) if (!far) { path(un(f), true); g.fill(); }
  // 範圍外面淡掉
  g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); A.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fillStyle = 'rgba(236,238,239,0.62)'; g.fill('evenodd');
  return { c, x0, y1, k: SC };
}
export function outerBuffers(pk) { const o = [pk.segs, pk.circles, pk.blocks, pk.kerbs, pk.lips, pk.surf.v, pk.surf.i, pk.lot.v, pk.lot.i, pk.trees, pk.lamps].map((a) => a.buffer); for (const q of pk.mesh) { for (const k in q.a) o.push(q.a[k].buffer); o.push(q.x.buffer, q.it.buffer); } return o; }

// ============================================================ 畫面這邊
// 方塊牆的貼圖：一格 3.4 公尺見方，一層樓一條線、一點點窗戶的影子，看得出有幾層樓高就好
const blockTexture = () => { const t = canvasTexture(128, 128, (g, w, h) => { g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(70,66,58,0.065)'; g.fillRect(w * 0.2, h * 0.24, w * 0.6, h * 0.4); g.fillStyle = 'rgba(60,56,48,0.17)'; g.fillRect(0, h - 5, w, 5); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
// 護欄的貼圖：左半紅板＋土黃座、右半白板＋深灰座（v：0~0.45 水泥座、0.45~1 塑膠板）
const jerseyTexture = () => { const t = canvasTexture(1024, 1024, (g, W, H) => {
  const Y = (v) => H * (1 - v), rnd = (n) => { const s = Math.sin(n * 91.7) * 43758.5; return s - Math.floor(s); };
  [['#a5322c', '#822621', '#c25247', '#ad832f', '#221f1a'], ['#e2e0d9', '#b9b7b0', '#f6f5f1', '#4b5055', '#17181a']].forEach(([c, dk, lt, base, ink], k) => {
    const x = k * W / 2, w = W / 2;
    g.fillStyle = base; g.fillRect(x, Y(0.45), w, H * 0.45);
    for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${i % 2 ? '255,245,220' : '30,24,16'},${0.03 + rnd(i + k * 300) * 0.06})`; const s = 6 + rnd(i * 3) * 60; g.fillRect(x + rnd(i * 5 + k) * (w - s), Y(0.45) + rnd(i * 7 + k) * H * 0.44, s, 2 + rnd(i * 11) * 14); }
    const gr = g.createLinearGradient(0, Y(0.2), 0, Y(0)); gr.addColorStop(0, 'rgba(40,34,26,0)'); gr.addColorStop(1, 'rgba(40,34,26,0.5)'); g.fillStyle = gr; g.fillRect(x, Y(0.2), w, H * 0.2);
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x, Y(0.45), w, 10);
    g.fillStyle = ink; g.font = '900 62px Arial, Helvetica, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KUTS', x + w / 2, Y(0.375));
    g.fillStyle = c; g.fillRect(x, 0, w, Y(0.45));
    const fr = (a, b0, b1, inn) => { const X = x + w * a, X1 = x + w * (1 - a), T = Y(b1), D = Y(b0), e = 9; g.fillStyle = inn ? dk : lt; g.fillRect(X, T, X1 - X, e); g.fillRect(X, T, e, D - T); g.fillStyle = inn ? lt : dk; g.fillRect(X, D - e, X1 - X, e); g.fillRect(X1 - e, T, e, D - T); };
    fr(0.03, 0.56, 0.985, false); fr(0.15, 0.61, 0.935, true); fr(0.22, 0.645, 0.9, false); fr(0.38, 0.745, 0.8, true);
    g.fillStyle = dk; g.fillRect(x + w * 0.03, Y(0.545), w * 0.94, 7); for (const q of [0.06, 0.4, 0.74]) { g.fillRect(x + w * q, Y(0.525), w * 0.2, 6); g.fillRect(x + w * q, Y(0.48), w * 0.2, 6); }
    for (const [a, v] of [[0.27, 0.87], [0.73, 0.87], [0.27, 0.675], [0.73, 0.675]]) { g.fillStyle = '#3a3532'; g.beginPath(); g.arc(x + w * a, Y(v), 11, 0, 7); g.fill(); g.fillStyle = lt; g.beginPath(); g.arc(x + w * a - 2, Y(v) - 3, 5, 0, 7); g.fill(); }
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(60,44,30,${0.02 + rnd(i + k * 77) * 0.07})`; g.fillRect(x + rnd(i * 13 + k) * w * 0.97, rnd(i * 17 + k) * Y(0.5), 3 + rnd(i) * 7, 20 + rnd(i * 19) * 90); }
    g.fillStyle = 'rgba(18,16,14,0.75)'; g.fillRect(x, Y(0.45), 13, H * 0.45); g.fillRect(x + w - 13, Y(0.45), 13, H * 0.45); g.fillStyle = 'rgba(18,16,14,0.45)'; g.fillRect(x, 0, 4, Y(0.45)); g.fillRect(x + w - 4, 0, 4, Y(0.45));
  }); }); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
export async function openOuter(world, K, pk, pause) {
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, ...o }), own = {
    block: MT.weather(std({ map: blockTexture() }), 'wall', 0.35), blockTop: MT.weather(std({}), 'wall', 0.4), stone: std({ side: THREE.DoubleSide }), jersey: std({ map: jerseyTexture(), roughness: 0.7, side: THREE.DoubleSide }),
    marks: K.groundState(MT.weather(std({ color: 0xf2f0e8, side: THREE.DoubleSide }), 'paint'), 4, true), pond: K.groundState(new THREE.MeshStandardMaterial({ color: 0x6d8a86, roughness: 0.12, metalness: 0.55, normalMap: world.ripple }), 1.6),
  };
  const group = new THREE.Group(), list = []; group.name = 'outer'; group.matrixAutoUpdate = false;
  for (const q of pk.mesh) {
    const m0 = K.mats[q.m] || own[q.m], g = new THREE.BufferGeometry(); for (const k in q.a) g.setAttribute(k, new THREE.BufferAttribute(q.a[k], k === 'uv' ? 2 : 3));
    const m = new THREE.Mesh(g, m0); m.receiveShadow = q.m !== 'hole'; m.castShadow = ['block', 'blockTop', 'jersey'].includes(q.m); m.name = 'outer-' + q.m; if (m0.userData.order !== undefined) m.renderOrder = -9 + m0.userData.order;
    const S = world.cull.ready(m, { index: q.x, items: readPieces(q.it) }, { parent: group }); world.cull.open(S); list.push(S); group.add(m); await pause();
  }
  await K.link(group, pause); for (const S of list) await K.warm(S);                    // 著色器、形狀先送上顯示卡
  await K.roads(pk.roads, pause); await K.edges(pk.kerbs, true, pause); await K.edges(pk.lips, false, pause); await K.surface(pk.surf, pk.lot, pause);
  const C = pk.segs, nil = (v) => (Number.isNaN(v) ? undefined : v);
  for (let i = 0; i < C.length; i += 7) { K.addSeg(C[i], C[i + 1], C[i + 2], C[i + 3], C[i + 4], nil(C[i + 5]), nil(C[i + 6])); if (i % 2100 === 0) await pause(); }
  for (let i = 0; i < pk.circles.length; i += 3) K.addCircle(pk.circles[i], pk.circles[i + 1], pk.circles[i + 2]);
  await pause(); await K.trees(pk.trees); await pause(); K.lamps(pk.lamps); await pause();
  for (let i = 0; i < pk.blocks.length;) { const n = pk.blocks[i], top = pk.blocks[i + 1], P = []; for (let k = 0; k < n; k++) P.push([pk.blocks[i + 2 + k * 2], pk.blocks[i + 3 + k * 2]]); i += 2 + n * 2; world.cull.block(P, top); }
  K.scene.add(group); world.cull.swap([], list, null); world.outerMap = pk.map; K.open(pk); world.cull.dirty = true;
  world.outer = { group, blocks: pk.n, trees: pk.trees.length / 4, tris: pk.mesh.reduce((a, q) => a + q.x.length / 3, 0) };
}
