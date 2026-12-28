// Jalan Wawasan 爬坡那一段（鳳山寺後面；使用者 2026-12-28：「我記得鳳山寺後面那邊的坡度沒有很低，是偏高的」）：
//   南邊：爬滿藤蔓的水泥擋土牆，從 The Granary 前面的院子開始越來越高，到 The Marian 底下比馬路高六、七公尺，過了坡頂又慢慢變矮，最後剩一道矮牆；牆頂是水泥柱＋鐵欄杆，牆腳一排蜘蛛蘭。
//   牆的內側：有頂的長斜坡走廊，從院子爬上 The Marian 的門樓（走得上去）。
//   北邊：人行道外面掉下去是店屋的後巷，一道水泥牆，牆頂一排灰色鍍鋅欄杆。
// 兩道牆的位置和兩邊的高度都來自地勢資料（js/data/terrain.json 的 win，tools/build_terrain.py 的 window()）：這裡只負責把地面斷開的地方補上立面。
// 參考：2024-09 街景（只當參考）。牆上的犀鳥是自己畫的簡單剪影。座標直接用資料座標 [東, 北]。
import { C, Frame, rod, fan, shade, WHITE, PARTS, partUV, box } from '../lmkit.js';
const rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 9.7) * 43758.5453; return v - Math.floor(v); };
const ROAD = 0, LANE = 1, HILL = 2;

export default function build(site, kit) {
  const w = kit.world, TR = w.terrain, win = TR && TR.win;
  if (!win) return;
  const base = kit.baseY || 0, B = (p, n) => kit.core.get(p[0], -p[1], n), N = (p, n) => kit.fine.get(p[0], -p[1], n);
  const V = (p, h) => [p[0], h - base, -p[1]], hs = (k, p) => TR.sheetAt(k, p[0], p[1]);
  const conc = C('#a7a092'), wet = C('#6f6a5e'), cap = C('#b9b2a4'), post = C('#b8ad9c'), iron = C('#2c3032'), steel = C('#a3a9ab'), under = [C('#2f4a22'), C('#38562a'), C('#29421e'), C('#41602e')], su = partUV(PARTS.SHRUB), leaf = [0.9, 1.05, 0.75, 1.2], ivy = { r: 0.55, g: 0.8, b: 0.34 }, lily = { r: 0.8, g: 1.08, b: 0.5 };
  // 折線切成一小段一小段（每段不超過 step），帶累計長度
  const cut = (L, step, x0 = -1e9, x1 = 1e9) => {
    const out = [];
    let s = 0;
    for (let i = 0; i < L.length - 1; i++) {
      const [a, b] = [L[i], L[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(l / step));
      for (let k = 0; k < m + (i === L.length - 2 ? 1 : 0); k++) { const t = k / m, x = a[0] + (b[0] - a[0]) * t; if (x >= x0 - 1e-6 && x <= x1 + 1e-6) out.push([x, a[1] + (b[1] - a[1]) * t, s + l * t]); }
      s += l;
    }
    return out;
  };
  const lin = (T, x) => { const Q = T.slice().sort((a, b) => a[0] - b[0]); if (x <= Q[0][0]) return Q[0][1]; for (let i = 1; i < Q.length; i++) if (x <= Q[i][0]) return Q[i - 1][1] + (Q[i][1] - Q[i - 1][1]) * (x - Q[i - 1][0]) / (Q[i][0] - Q[i - 1][0]); return Q[Q.length - 1][1]; };
  // 一片葉叢（立著貼在牆面上、往外翹一點）：p 牆面上的點、h 底部高度、(tx, ty) 牆的方向、(ox, oy) 朝外的方向
  const tuft = (p, h, r, hh, tx, ty, ox, oy, k, B0, out = 0.12) => {
    const q = (s, o, y) => V([p[0] + tx * s + ox * o, p[1] + ty * s + oy * o], y);
    // 從外面看：左邊是 −t 還是 +t 看朝外的方向
    const s = tx * oy - ty * ox > 0 ? -1 : 1; // 外 = 北、方向 = 東時，外面的人看到的左邊是東
    B0.quad(q(-r * s, 0.05, h), q(r * s, 0.05, h), q(r * s, out, h + hh), q(-r * s, out, h + hh), su, ivy, [k * 0.7, k * 0.7, k, k], [ox * 0.97, 0.12, -oy * 0.97]);
  };

  // ================================================================ 南邊的擋土牆
  const ramp = win.ramp, rx0 = Math.max(...ramp.map((q) => q[0])), rx1 = Math.min(...ramp.map((q) => q[0])), rampH = (x) => (x > rx0 || x < rx1 ? -9 : lin(ramp, x));
  const S = cut(win.W, 1.6), T = 0.34; // 牆厚
  const nrm = (i, L) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const P = S.map((p, i) => {
    const t = nrm(i, S), lo = hs(ROAD, p), inn = [p[0] + t[1] * 0.5, p[1] - t[0] * 0.5], hi = hs(HILL, p); // 內側 = 南
    const top = Math.max(hi, hs(HILL, inn), rampH(p[0])) + (Math.max(hi, rampH(p[0])) - lo > 0.3 ? 0.2 : 0.1);
    return { p, t, lo, hi, top: Math.max(top, lo + 0.14), n: [-t[1], t[0]], q: [p[0] + t[1] * T, p[1] - t[0] * T] }; // n：朝外（北）；q：牆的內側
  });
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], w0 = B(a.p, 'plaster'), u0 = a.p[2] / 2.6, u1 = b.p[2] / 2.6, damp = 0.86 + 0.14 * rnd(i, 3);
    // 正面朝北：從馬路上看，左 = 東（b）、右 = 西（a）；分兩截，下半潮濕發黑
    const ma = a.lo + (a.top - a.lo) * 0.45, mb = b.lo + (b.top - b.lo) * 0.45;
    fan(w0, [V(b.p, b.lo - 0.5), V(a.p, a.lo - 0.5), V(a.p, ma), V(b.p, mb)], wet, damp, [[u1, -0.1], [u0, -0.1], [u0, (ma - a.lo) / 2.6], [u1, (mb - b.lo) / 2.6]]);
    fan(w0, [V(b.p, mb), V(a.p, ma), V(a.p, a.top), V(b.p, b.top)], conc, damp * 0.95, [[u1, (mb - b.lo) / 2.6], [u0, (ma - a.lo) / 2.6], [u0, (a.top - a.lo) / 2.6], [u1, (b.top - b.lo) / 2.6]]);
    fan(w0, [V(b.p, b.top), V(a.p, a.top), V(a.q, a.top), V(b.q, b.top)], cap, 1);
    fan(w0, [V(a.q, a.hi - 0.9), V(b.q, b.hi - 0.9), V(b.q, b.top), V(a.q, a.top)], conc, 0.9);
    w.addSeg(a.p[0], -a.p[1], b.p[0], -b.p[1], true); w.addSeg(a.q[0], -a.q[1], b.q[0], -b.q[1], true);
  }
  // 藤蔓：高的那一段幾乎蓋滿（底色一片深綠＋一叢一叢往外翹的葉子），其他地方零零落落
  const cover = (x) => (x > -207 ? 0 : x > -214 ? 0.25 : x > -266 ? 1 : x > -276 ? 0.45 : x > -300 ? 0.15 : 0);
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1], c = cover(a.p[0]), H = Math.min(a.top - a.lo, b.top - b.lo), l = Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]);
    if (c <= 0 || H < 0.7) continue;
    const o = (e, d) => [e.p[0] + e.n[0] * d, e.p[1] + e.n[1] * d], bot = (e, j) => (c === 1 ? e.lo + 0.25 + 0.5 * rnd(j, 5) + (e.p[0] > -222 ? (e.top - e.lo) * 0.42 * (0.6 + 0.4 * Math.sin(j * 1.3)) : 0) : e.top - (e.top - e.lo) * c * (0.5 + rnd(j, 6)));
    const ba = bot(a, i), bb = bot(b, i + 1);
    fan(B(a.p, 'awn'), [V(o(b, 0.05), bb), V(o(a, 0.05), ba), V(o(a, 0.09), a.top + 0.06), V(o(b, 0.09), b.top + 0.06)], under[i % 4], 0.9 + 0.2 * rnd(i, 8));
    const Bf = B(a.p, 'partsA'), Nf = N(a.p, 'partsA'), m = Math.round(l * (H - (ba - a.lo)) * 4.2);
    for (let j = 0; j < m; j++) { const t = rnd(i * 31 + j, 1), f = rnd(j, i + 2), lo = ba + (bb - ba) * t, hi = a.top + (b.top - a.top) * t, h = lo + (hi - lo) * f - 0.25; tuft([a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t], h, 0.3 + 0.14 * rnd(j, 3 + i), 0.44 + 0.2 * rnd(j, 4 + i), a.t[0], a.t[1], a.n[0], a.n[1], (0.6 + 0.5 * rnd(j, i + 9) + 0.25 * f) * leaf[(i + j) % 4], j % 3 ? Bf : Nf, 0.16 + 0.12 * rnd(i, j)); }
    // 牆頂垂下來的蕨葉
    if (c === 1) for (let j = 0; j < Math.round(l * 2.4); j++) { const t = rnd(j, i + 60), h = a.top + (b.top - a.top) * t; tuft([a.p[0] + (b.p[0] - a.p[0]) * t, a.p[1] + (b.p[1] - a.p[1]) * t], h - 0.3, 0.5, 0.75 + 0.3 * rnd(i, j + 5), a.t[0], a.t[1], a.n[0], a.n[1], 1.0 + 0.5 * rnd(j, i + 61), Bf, 0.42); }
  }
  // 牆頂：水泥柱、鐵欄杆。沿著長度每 4 公尺一根柱子
  const at = (L, s) => { let i = 0; while (i < L.length - 2 && L[i + 1].p[2] < s) i++; const a = L[i], b = L[i + 1], t = Math.max(0, Math.min(1, (s - a.p[2]) / (b.p[2] - a.p[2] || 1))), m = (k) => a[k].map((v, j) => v + (b[k][j] - v) * t); return { p: m('p'), q: m('q'), t: a.t, n: a.n, top: a.top + (b.top - a.top) * t, lo: a.lo + (b.lo - a.lo) * t }; };
  const len = P[P.length - 1].p[2], s0 = P.find((e) => e.p[0] > -409).p[2], s1 = P.findIndex((e) => e.p[0] > -204) > 0 ? P[P.findIndex((e) => e.p[0] > -204)].p[2] : len;
  const F0 = (e, y) => { const c = [(e.p[0] + e.q[0]) / 2, (e.p[1] + e.q[1]) / 2]; return new Frame(c[0], -c[1], e.t[0], -e.t[1], e.n[0], -e.n[1]); };
  for (let s = s0, k = 0; s < s1; s += 4, k++) {
    const e = at(P, s), f = at(P, Math.min(s1, s + 4)), Fr = F0(e);
    box(B(e.p, 'plaster'), Fr, -0.13, 0.13, e.top - 0.1 - base, e.top + 1.6 - base, -0.15, 0.15, post, 'fblrt', 3, 0.85 + 0.2 * rnd(k, 2));
    const m = [e, f].map((g) => [(g.p[0] + g.q[0]) / 2, (g.p[1] + g.q[1]) / 2]);
    for (const h of [0.2, 1.25]) rod(B(e.p, 'prop'), V(m[0], e.top + h), V(m[1], f.top + h), 0.03, 0.03, iron, { seg: 4 });
    for (let j = 1; j < 26; j++) { const t = j / 26, p = [m[0][0] + (m[1][0] - m[0][0]) * t, m[0][1] + (m[1][1] - m[0][1]) * t], y = e.top + (f.top - e.top) * t; rod(N(e.p, 'prop'), V(p, y), V(p, y + 1.45 + (j % 2) * 0.08), 0.012, 0.012, iron, { seg: 3 }); }
  }
  // 牆後的綠籬（坡頂以西那一段）：修成一長條的紅芽赤楠
  for (let i = 0; i < P.length - 1; i++) {
    const a = P[i], b = P[i + 1];
    if (a.p[0] < -384 || b.p[0] > -302) continue;
    const o = (e, d) => [e.q[0] - e.n[0] * d, e.q[1] - e.n[1] * d], H = 1.75, col = under[(i * 3) % 4], hot = C(['#7d5a34', '#5f6a30', '#8a5a36'][i % 3]), g = B(a.p, 'awn'), Bf = B(a.p, 'partsA');
    const f = (d) => [V(o(b, d), b.hi), V(o(a, d), a.hi), V(o(a, d), a.hi + H), V(o(b, d), b.hi + H)];
    fan(g, f(0.15), col, 0.85); fan(g, f(0.95).reverse(), col, 0.8); fan(g, [V(o(b, 0.15), b.hi + H), V(o(a, 0.15), a.hi + H), V(o(a, 0.95), a.hi + H), V(o(b, 0.95), b.hi + H)], hot, 1);
    for (let j = 0; j < 7; j++) { const t = rnd(i, j + 70), p = [0, 1].map((k) => o(a, 0.15)[k] + (o(b, 0.15)[k] - o(a, 0.15)[k]) * t); tuft(p, a.hi + (H - 0.45) * rnd(j, i + 71), 0.36, 0.52, a.t[0], a.t[1], a.n[0], a.n[1], 0.8 + 0.5 * rnd(i, j + 72), Bf, 0.18); }
  }
  // 牆腳的蜘蛛蘭：一叢一叢往外散的長葉子
  for (let s = 18, k = 0; s < len - 4; s += 0.62, k++) {
    const e = at(P, s), x = e.p[0];
    if (rnd(k, 90) < 0.12 || (x < -292 && x > -300)) continue;
    const c = [e.p[0] + e.n[0] * (0.34 + 0.12 * rnd(k, 91)), e.p[1] + e.n[1] * (0.34 + 0.12 * rnd(k, 91))], g = N(c, 'partsA'), hh = 0.55 + 0.25 * rnd(k, 92), y = e.lo - 0.08;
    for (let j = 0; j < 2; j++) { const a = 0.35 + j * 1.45 + rnd(k, j) * 0.5, g0 = Math.cos(a) * e.n[1] - Math.sin(a) * e.n[0] > 0 ? -0.42 : 0.42, tx = Math.cos(a) * g0, ty = Math.sin(a) * g0, q = (m, h) => V([c[0] + tx * m, c[1] + ty * m], y + h), kk = 0.8 + 0.4 * rnd(k, j + 93); g.quad(q(-1, 0), q(1, 0), q(1, hh), q(-1, hh), su, lily, [kk * 0.6, kk * 0.6, kk, kk], [0, 1, 0]); }
  }
  // 牆上的犀鳥剪影（自己畫的）：翅膀展開往上飛
  const bird = (s, up, sz, tilt) => {
    const e = at(P, s), Fr = new Frame(e.p[0] + e.n[0] * 0.46, -(e.p[1] + e.n[1] * 0.46), -e.t[0], e.t[1], e.n[0], -e.n[1]), y0 = e.lo + (e.top - e.lo) * up - base, ct = Math.cos(tilt), st = Math.sin(tilt), g = B(e.p, 'prop');
    const q = (pts, col, z = 0) => { const v = pts.map(([x, y]) => Fr.p((x * ct - y * st) * sz, y0 + (x * st + y * ct) * sz, z)); fan(g, v, col); fan(g, v.slice().reverse(), col, 0.7); };
    const dk = C('#3b4148'), wh = C('#d9dbd6'), ye = C('#d79a2c');
    q([[-0.62, -0.1], [-0.1, -0.2], [0.42, -0.06], [0.5, 0.08], [0.1, 0.12]], dk);                                                          // 身體
    q([[-1.15, -0.28], [-0.62, -0.13], [-0.55, 0.02], [-1.2, -0.05]], wh); q([[-1.02, -0.22], [-0.88, -0.2], [-0.92, -0.08], [-1.05, -0.08]], dk, 0.01); // 白尾巴、黑橫帶
    q([[-0.28, 0.04], [0.2, 0.06], [-0.1, 0.72], [-0.5, 1.12], [-0.52, 0.62]], dk); q([[-0.5, 1.12], [-0.72, 0.98], [-0.62, 0.52], [-0.42, 0.42], [-0.52, 0.62]], wh, 0.005); // 上面的翅膀
    q([[-0.2, -0.12], [0.22, -0.1], [0.42, -0.62], [0.3, -1.05], [-0.02, -0.62]], dk); q([[0.3, -1.05], [0.1, -0.98], [-0.14, -0.55], [-0.02, -0.62]], wh, 0.005);              // 下面的翅膀
    q([[0.42, -0.06], [0.66, 0.06], [0.72, 0.2], [0.5, 0.2], [0.5, 0.08]], dk); q([[0.68, 0.06], [1.02, 0.06], [0.72, 0.2]], ye, 0.01); q([[0.52, 0.2], [0.74, 0.21], [0.8, 0.32], [0.58, 0.29]], ye, 0.01); // 頭、嘴、頭盔
  };
  const sAt = (x) => { const i = P.findIndex((e) => e.p[0] > x); return P[Math.max(0, i)].p[2]; };
  bird(sAt(-221.5), 0.66, 1.05, 0.25); bird(sAt(-230.5), 0.62, 1.1, 0.05); bird(sAt(-239), 0.7, 1.0, 0.35); bird(sAt(-248.5), 0.58, 1.1, -0.1); bird(sAt(-257), 0.66, 1.0, 0.2);

  // ================================================================ 有頂的斜坡走廊：在牆的內側
  {
    const R0 = P.filter((e) => e.p[0] <= rx0 + 0.01 && e.p[0] >= rx1 - 0.01).reverse(), W0 = 0.42, W1 = 3.0, stone = C('#8d8c88'), dark = C('#56616e'), blk = C('#26292b');
    const o = (e, d) => [e.p[0] - e.n[0] * d, e.p[1] - e.n[1] * d], Y = (e) => rampH(e.p[0]);
    for (let i = 0; i < R0.length - 1; i++) {
      const a = R0[i], b = R0[i + 1], g = B(a.p, 'plaster'), ya = Y(a), yb = Y(b), ta = hs(HILL, o(a, W1)), tb = hs(HILL, o(b, W1)); // a 在東、b 在西
      fan(g, [V(o(a, W1), ya + 0.03), V(o(a, W0 - 0.1), ya + 0.03), V(o(b, W0 - 0.1), yb + 0.03), V(o(b, W1), yb + 0.03)], stone, 1, [[0, a.p[2] / 3], [0.8, a.p[2] / 3], [0.8, b.p[2] / 3], [0, b.p[2] / 3]]);
      if (Math.max(ya - ta, yb - tb) > 0.02) fan(g, [V(o(b, W1), Math.min(tb, yb) - 0.4), V(o(a, W1), Math.min(ta, ya) - 0.4), V(o(a, W1), ya + 0.03), V(o(b, W1), yb + 0.03)], conc, 0.85);
      if (a.p[0] < -205.5 && ya - ta > 0.35) { w.addSeg(o(a, W1)[0], -o(a, W1)[1], o(b, W1)[0], -o(b, W1)[1], true); }
    }
    // 屋頂一段一段往下降：每段 6.6 公尺
    const L0 = R0[0].p[2], L1 = R0[R0.length - 1].p[2], Q = R0.slice().reverse(), n = Math.round(Math.abs(L1 - L0) / 6.4);
    for (let k = 0; k < n; k++) {
      const e = at(Q, L0 + (L1 - L0) * (k + 0.02) / n), f = at(Q, L0 + (L1 - L0) * (k + 1.02) / n), ya = Math.max(0, rampH(e.p[0])), yb = Math.max(0, rampH(Math.max(rx1, f.p[0]))), top = Math.max(ya, yb * 0.75 + ya * 0.25) + 2.5, g = B(e.p, 'awn'), d = (yb - ya) * 0.55, c = dark;
      const ea = o(e, 0.1), eb = o(f, 0.1), ia = o(e, W1 + 0.45), ib = o(f, W1 + 0.45);
      const m = 12; for (let j = 0; j < m; j++) { const l = (u, v2, t) => u.map((x, i) => x + (v2[i] - x) * t), t0 = j / m, t1 = (j + 1) / m; fan(g, [V(l(ia, ib, t0), top + d * t0 + 0.35), V(l(ea, eb, t0), top + d * t0), V(l(ea, eb, t1), top + d * t1), V(l(ia, ib, t1), top + d * t1 + 0.35)], c, j % 2 ? 0.8 : 1.12); fan(g, [V(l(ia, ib, t1), top + d * t1 + 0.33), V(l(ea, eb, t1), top + d * t1 - 0.02), V(l(ea, eb, t0), top + d * t0 - 0.02), V(l(ia, ib, t0), top + d * t0 + 0.33)], c, 0.95); }
      for (const [p, q] of [[ea, eb], [ib, ia]]) fan(g, [V(p, top + (p === ib ? d + 0.35 : 0) - 0.16), V(q, top + (q === eb ? d : 0.35) - 0.16), V(q, top + (q === eb ? d : 0.35)), V(p, top + (p === ib ? d + 0.35 : 0))], blk, 1);
      for (const t of [0.12, 0.88]) for (const D of [W0 + 0.1, W1 - 0.12]) { const a2 = o(e, D), b2 = o(f, D), p = [a2[0] + (b2[0] - a2[0]) * t, a2[1] + (b2[1] - a2[1]) * t], Fr = new Frame(p[0], -p[1], 1, 0, 0, 1), yl = ya + (yb - ya) * t; box(B(e.p, 'prop'), Fr, -0.05, 0.05, yl - 0.05 - base, top + d * t + 0.1 - base, -0.05, 0.05, blk, 'fblr', 0); }
      { const a2 = o(e, W1 - 0.12), b2 = o(f, W1 - 0.12); for (const h of [0.5, 1.0]) rod(B(e.p, 'prop'), V(a2, ya + h), V(b2, yb + h), 0.025, 0.025, blk, { seg: 4 }); }
    }
    // 走得上去：牆內側這一條的地面高度
    const line = win.W, yW = (x) => lin(line, x);
    w.addGround((x, z, y) => {
      if (x > rx0 + 0.3 || x < rx1 - 0.2) return -1e9;
      const dy = yW(x) + z;                                             // 牆線往南幾公尺（z = −北）
      if (dy < 0.3 || dy > 3.3) return -1e9;
      const h = rampH(Math.min(rx0, Math.max(rx1, x))) + 0.03;
      return y > h - 1.3 ? h : -1e9;
    });
  }

  // ================================================================ 北邊：人行道外面掉下去的那道牆，牆頂灰色欄杆
  const A = cut(win.F, 1.6).map((p, i, L) => { const t = nrm(i, L); return { p, t, n: [-t[1], t[0]], q: [p[0] + t[1] * 0.26, p[1] - t[0] * 0.26], lo: hs(LANE, p), top: Math.max(hs(ROAD, p), hs(LANE, p)) + 0.09, hi: hs(ROAD, p) }; });
  for (let i = 0; i < A.length - 1; i++) {
    const a = A[i], b = A[i + 1], g = B(a.p, 'plaster'), u0 = a.p[2] / 2.6, u1 = b.p[2] / 2.6, k = 0.86 + 0.16 * rnd(i, 40);
    fan(g, [V(b.p, b.lo - 0.5), V(a.p, a.lo - 0.5), V(a.p, a.top), V(b.p, b.top)], conc, k * 0.9, [[u1, -0.1], [u0, -0.1], [u0, (a.top - a.lo) / 2.6], [u1, (b.top - b.lo) / 2.6]]);
    fan(g, [V(b.p, b.top), V(a.p, a.top), V(a.q, a.top), V(b.q, b.top)], cap, 1);
    fan(g, [V(a.q, a.hi - 0.5), V(b.q, b.hi - 0.5), V(b.q, b.top), V(a.q, a.top)], conc, 0.95);
  }
  const r0 = A.findIndex((e) => e.top - e.lo > 0.35), r1 = A.length - 1 - A.slice().reverse().findIndex((e) => e.top - e.lo > 0.35);
  if (r0 >= 0) {
    const sa = A[r0].p[2], sb = A[r1].p[2], m = Math.round((sb - sa) / 2.1);
    for (let k = 0; k < m; k++) {
      const e = at(A, sa + (sb - sa) * k / m), f = at(A, sa + (sb - sa) * (k + 1) / m), c = [e, f].map((g) => [(g.p[0] + g.q[0]) / 2, (g.p[1] + g.q[1]) / 2]), Fr = new Frame(c[0][0], -c[0][1], e.t[0], -e.t[1], e.n[0], -e.n[1]), Q = B(e.p, 'prop');
      box(Q, Fr, -0.04, 0.04, e.top - 0.1 - base, e.top + 1.12 - base, -0.04, 0.04, shade(steel, 0.85), 'fblrt', 0);
      for (const [h, r] of [[0.12, 0.022], [1.04, 0.03]]) rod(Q, V(c[0], e.top + h), V(c[1], f.top + h), r, r, steel, { seg: 4 });
      for (let j = 1; j < 15; j++) { const t = j / 15, p = [c[0][0] + (c[1][0] - c[0][0]) * t, c[0][1] + (c[1][1] - c[0][1]) * t], y = e.top + (f.top - e.top) * t; rod(N(e.p, 'prop'), V(p, y + 0.13), V(p, y + 1.03), 0.011, 0.011, steel, { seg: 3 }); }
      w.addSeg(e.p[0], -e.p[1], f.p[0], -f.p[1], true); w.addSeg(e.q[0], -e.q[1], f.q[0], -f.q[1], true);
    }
  }
  // 路燈、護柱、花槽不要長在牆上和走廊裡
  w.addKeepOut((x, z, r = 0) => { const y = -z; if (x < win.box[0] || x > win.box[2]) return false; const d = lin(win.W, x) - y; if (d > -0.5 - r && d < (x > rx1 && x < rx0 ? 3.6 : 0.9) + r) return true; return x > -350 && x < -230 && Math.abs(lin(win.F, x) - y) < 0.5 + r; });
}
