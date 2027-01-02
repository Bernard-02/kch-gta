// 浮羅岸附近整棟整棟的樓（第 52 版，使用者：「把padungan附近的白色區塊都幫我做出來」）：一棟一份資料（js/lm/blocks_data.js），這裡照資料蓋。
// 外框：地圖資料的多邊形（逆時針）；站在外面看，每一條邊由左到右。資料的寫法：
//   { H 女兒牆頂, lv 樓上幾層, gh 一樓高 = 3.9, fh 樓上一層高 = 3.2, col 牆色, roof: 'flat' | { k: 'hip' | 'gable', col, rise, over, dir }, top 平屋頂的顏色,
//     sides: [[朝向（度，北 0 東 90）, 牆], …], rest: 其他的牆, extra(B) 整棟另外加的 }
//   牆：上面那些都可以各自改，再加 { segs: [{ w 寬（公尺；不給 = 平分剩下的）, …牆 }, …]：一排不同的店，由左到右, n 幾個開間, win 樓上的窗（見 WIN）, g 一樓（見 GROUND）, pil 直柱 { c, w, d }, bands: [[y0, y1, 顏色, 凸多少]], rects: [[x0, x1, y0, y1, 顏色, 凸多少]],
//     signs: [[x0, x1, y0, y1, 底色, [[字, x, y, 大小, 顏色, 選項], …], 凸多少]], flags: [[x, y0, y1, 伸多遠, 底色, 字]], awn: [牆上高, 外緣高, 伸多遠, 顏色, 'zinc' | 'flat' | 'stripe'], ac 幾台冷氣, old 髒的程度 0～1, more(T, w) }
// 寬度的 x：負數 = 從右邊數回來；0～1 之間的小數不特別處理（都是公尺）
import { C, paint, shade, panel, fan, rod, cyl, disc, hipRoof, gableRoof, curtainUV, Frame, PARTS, partUV } from '../lmkit.js';
export { C, paint, shade, panel, fan, rod, cyl, disc, Frame, curtainUV };
const FONT = { cjk: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif', kai: '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", serif', serif: 'Georgia, "Times New Roman", "Noto Serif", serif', sans: '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif', wide: 'Arial, Helvetica, "Noto Sans", sans-serif' };
const P = (h, k = 1.3) => (typeof h === 'string' ? paint(h, k) : h), GL0 = C('#39454b'), FLO = 0.14, AR = 2.0;
const same = new Map();   // 一樣的牌子只畫一次（後排的房子共用）

// 一排後排的店屋：每 5.6 公尺一間
const segsOf = (D, l) => Array.from({ length: Math.max(1, Math.round(l / 5.6)) }, (_, i) => D.segsN(i));
const near = (poly, x, y, m) => poly.some((a, i) => { const b = poly[(i + 1) % poly.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < m; });

export function buildBlock(site, kit, D) {
  if (D.hall) return market(site, kit, D);
  const poly = site.poly, n = poly.length, WD = kit.world, base = kit.baseY || 0;
  let seed = (site.b.id * 7919) % 2147483647 || 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const K = (m) => site.K(m), N = (m) => site.N(m), W = K('lwall'), Q = K('prop'), GL = K('glass'), L = K('parts'), S = K('lsign'), A = K('awn'), FT = K('floor'), CU = K('curtain'), nq = N('prop'), nw = N('lwall'), na = N('awn'), nl = N('parts');
  const art = (w, h, bg, list, px = D.px || 36, pre) => { const key = pre ? null : [w.toFixed(1), h.toFixed(1), bg, JSON.stringify(list)].join('|') + (kit.world.__k = kit.world.__k || Math.random()); if (key && same.has(key)) return same.get(key); const uv = kit.art(w * px, h * px, (g, X, Y) => { g.fillStyle = bg; g.fillRect(0, 0, X, Y); if (pre) pre(g, X, Y); g.textBaseline = 'middle'; for (const [s, x, y, sz, col, q = {}] of list || []) { let e = sz * Y; g.textAlign = q.al || 'center'; do { g.font = `${q.it ? 'italic ' : ''}${q.wt || 700} ${e}px ${FONT[q.f || 'sans']}`; e -= 0.5; } while (e > 4 && g.measureText(s).width > (q.max || 0.94) * X); g.fillStyle = col; g.fillText(s, x * X, y * Y); } }); if (key) same.set(key, uv); return uv; };
  const E = poly.map((a, i) => { const b = poly[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6, tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; return { a, b, l, hd: (Math.atan2(ty, -tx) * 180 / Math.PI + 360) % 360, G: new Frame(a[0], -a[1], tx, -ty, ty, tx), tx, ty }; });
  const sideOf = (e) => { let best = null; for (const [h, s] of D.sides || []) { const d = Math.abs(((e.hd - h) % 360 + 540) % 360 - 180); if (d < (D.tol || 38) && (!best || d < best[0])) best = [d, s]; } return best ? best[1] : D.rest || {}; };
  const H0 = D.H; if (WD.addKeepOut) WD.addKeepOut((x, z, r = 0) => near(poly, x, -z, 1.9 + r));

  // ---- 一面牆（一段）
  const face = (e, x0, w, s, first, last) => {
    const f = e.G.p(x0, 0, 0), G = new Frame(f[0], f[2], e.G.tx, e.G.tz, e.G.nx, e.G.nz), H = s.H, gh = s.gh ?? 3.9, fh = s.fh ?? 3.2, lv = s.lv ?? 2, col = P(s.col || '#e9e5da'), ns = Math.max(1, s.n || Math.round(w / (s.bay || 5))), u = w / ns, X = (v) => (v < 0 ? w + v : v);
    const bx = (B, a, b, y0, y1, z0, z1, c, fc = 'flrtd', k = 1) => G.box(B, a, b, y0, y1, z0, z1, c, fc, 0, k);
    const T = { G, w, W, Q, GL, L, S, A, CU, nq, nw, na, nl, K, N, rnd, bx, P, C, shade, panel, fan, rod, cyl, disc, art, kit, gh, H, u, ns, at: (x, z) => G.p(x, 0, z), FLO, F: Frame };
    T.cuvAt = (a, b, y0, y1, p, f) => curtainUV(e.off + x0 + a, e.off + x0 + b, y0, y1, p, f);
    T.sign = (a, b, y0, y1, bg, list, d = 0.14, px, pre) => { a = X(a); b = X(b); if (!pre && !(list || []).length) { bx(Q, a, b, y0, y1, 0.02, d, C(bg), 'flrtd'); return; } bx(Q, a, b, y0, y1, 0.02, d, C(bg), 'lrtd'); panel(S, G, a, b, y0, y1, d, art(b - a, y1 - y0, bg, list, px, pre)); };
    T.flag = (x, y0, y1, out, bg, list, px) => { x = X(x); const uv = art(out, y1 - y0, bg, list, px); for (const k of [1, -1]) { const p = G.p(x + (k > 0 ? 0.07 : -0.07), 0, k > 0 ? 0.1 + out : 0.1), F = new Frame(p[0], p[2], -G.nx * k, -G.nz * k, G.tx * k, G.tz * k); panel(S, F, 0, out, y0, y1, 0, uv); } bx(Q, x - 0.065, x + 0.065, y0, y1, 0.1, 0.1 + out, C(bg), 'fbtd'); };
    T.ac = (x, y, z = 0) => { bx(nq, x, x + 0.8, y, y + 0.55, z + 0.04, z + 0.36, C('#dcdcd6')); disc(nq, G, x + 0.31, y + 0.28, 0.2, z + 0.372, C('#4a4f52'), { seg: 7 }); };
    T.awn = (a, b, yw, yo, d, c, kind = 'flat', z0 = 0.01) => { const m = kind === 'zinc' ? Math.round((b - a) / 0.26) : kind === 'stripe' ? Math.round((b - a) / 0.35) : 1, g = (b - a) / m; c = P(c, 1.1); for (let i = 0; i < m; i++) { const q = kind === 'stripe' && i % 2 ? C('#f2f0ea') : c, p = a + g * i; fan(A, [G.p(p, yo, z0 + d), G.p(p + g, yo, z0 + d), G.p(p + g, yw, z0), G.p(p, yw, z0)], q, kind === 'zinc' ? (i % 2 ? 1.12 : 0.86) : 1); } bx(nq, a, b, yo - 0.1, yo, z0 + d - 0.04, z0 + d, shade(c, 0.7), 'f'); };
    T.glassRow = (a, b, y0, y1, k, z = 0.03, fr = C('#d8d9d6'), gl = GL0, t = 0.05) => { panel(Q, G, a, b, y0, y1, z, null, fr); const g = (b - a - t) / k; for (let i = 0; i < k; i++) panel(GL, G, a + t + g * i, a + g * (i + 1), y0 + t, y1 - t, z + 0.014, null, gl, 0.86 + 0.28 * rnd()); };
    T.curtain = (a, b, y0, y1, c = '#3a6f9a', pane = 1.3, fl = 1.7, z = 0.02, u0 = e.off + x0) => { const [p, q, r, v] = curtainUV(u0 + a, u0 + b, y0, y1, pane, fl); panel(CU, G, a, b, y0, y1, z, [p, q, r, v], C(c)); };
    const zone = (s.win !== 'none' && lv > 0) ? Array.from({ length: lv }, (_, i) => gh + 0.35 + fh * i) : [];

    // 牆：一樓有騎樓就從 gh 起
    const g = s.g || 'shops', open = g === 'shops' || g === 'arc' || g === 'work', y0 = open ? gh : -0.6;
    if (s.win !== 'curtain' || !s.full) fan(W, [G.p(0, y0, 0), G.p(w, y0, 0), G.p(w, H, 0), G.p(0, H, 0)], col, 1);
    // ---- 樓上的窗
    const wn = s.win || 'strip', wy = s.wy || [0.95, 1.4], np = s.np || 4, fr = C(s.fr || '#d5d6d2'), gl = C(s.gl || '#39454b'), pc = s.pier ? P(s.pier) : shade(col, 0.94);
    for (const [fi, y] of zone.entries()) {
      const a = y + wy[0], b = a + wy[1];
      if (wn === 'curtain') continue;
      for (let i = 0; i < ns; i++) { const p = u * i, m = s.mg ?? 0.35;
        if (wn === 'strip') T.glassRow(p + m, p + u - m, a, b, np, 0.03, fr, gl);
        else if (wn === 'pair') for (const q of [0, 1]) { const c = p + u * (0.27 + 0.46 * q), h = s.ww ? s.ww / 2 : u * 0.17; T.glassRow(c - h, c + h, a, b, np > 3 ? 3 : np, 0.03, fr, gl); if (s.hood) bx(nw, c - h - 0.12, c + h + 0.12, b + 0.02, b + 0.12, 0, 0.32, P(s.hood, 1.2)); if (s.box) { const k = P(s.box, 1.15); bx(W, c - h - 0.16, c + h + 0.16, b, b + 0.14, 0, 0.22, k); bx(W, c - h - 0.16, c + h + 0.16, a - 0.14, a, 0, 0.22, k); bx(W, c - h - 0.16, c - h, a, b, 0, 0.22, k, 'flr'); bx(W, c + h, c + h + 0.16, a, b, 0, 0.22, k, 'flr'); } }
        else if (wn === 'one') { const c = p + u / 2, h = (s.ww || u * 0.5) / 2; T.glassRow(c - h, c + h, a, b, np, 0.03, fr, gl); if (s.hood) bx(nw, c - h - 0.12, c + h + 0.12, b + 0.02, b + 0.12, 0, 0.32, P(s.hood, 1.2)); }
        else if (wn === 'fins') { const k = np, q = (u - 0.1) / k; for (let j = 0; j < k; j++) { const c = p + 0.05 + q * (j + 0.5), h = q * 0.34; T.glassRow(c - h, c + h, a, b, 2, 0.03, fr, gl); } for (let j = 0; j <= k; j++) bx(nw, p + 0.05 + q * j - 0.08, p + 0.05 + q * j + 0.08, a - 0.25, b + 0.15, 0, 0.3, pc, 'flrt'); bx(W, p, p + u, b + 0.1, b + 0.25, 0, 0.34, pc, 'ftd'); bx(W, p, p + u, a - 0.35, a - 0.2, 0, 0.34, pc, 'ftd'); }
        else if (wn === 'balc') { const k = y + 1.0, t = y + fh - 0.45; panel(Q, G, p + 0.15, p + u - 0.15, k, t, 0.012, null, C(s.inner || '#4b5149')); T.glassRow(p + u * 0.12, p + u * 0.5, k + 0.05, t - 0.45, 3, 0.03, C('#5c6b7a'), C('#4a6a74')); T.ac(p + u * 0.55, t - 0.7, 0.02); bx(nq, p + 0.1, p + u - 0.1, k + 0.16, k + 0.2, 0.05, 0.09, C(s.rail || '#3f5a4c')); for (let j = 0; j < 9; j++) { const q = p + 0.15 + (u - 0.3) * j / 8; bx(nq, q - 0.012, q + 0.012, k, k + 0.18, 0.055, 0.085, C(s.rail || '#3f5a4c'), 'flr'); } }
        else if (wn === 'flat') { const c = p + u / 2; T.glassRow(p + u * 0.08, p + u * 0.3, a, b, 3, 0.03, C('#7f8a8c'), gl); T.glassRow(p + u * 0.7, p + u * 0.92, a, b, 3, 0.03, C('#7f8a8c'), gl); panel(Q, G, c - u * 0.15, c + u * 0.15, y + 0.95, y + fh - 0.35, 0.02, null, C('#3c3a35')); bx(W, c - u * 0.17, c + u * 0.17, y + 0.05, y + 0.98, 0, 0.5, P(s.balc || '#cbb89a', 1.2), 'flrt'); } }
      if (s.slab) bx(W, 0, w, y - 0.12, y + 0.08, 0, s.slabD || 0.35, P(s.slab, 1.2), 'ftdlr');
    }
    if (wn === 'curtain') T.curtain(0, w, s.cy0 ?? gh + 0.3, H - (s.cap ?? 0.6), s.gl || '#3a6f9a', s.pane || 1.35, s.pfl || 1.75);
    // 直柱、橫帶、色塊
    if (s.pil) { const q = s.pil, c = P(q.c || s.col), h = (q.w || 0.35) / 2; for (let i = 0; i <= ns; i++) { const x = Math.min(Math.max(u * i, h), w - h); bx(W, x - h, x + h, q.y0 ?? y0, q.y1 ?? H, 0, q.d || 0.16, c, 'flr'); } }
    for (const [a, b, c, d = 0.1] of s.bands || []) bx(d > 0.03 ? W : Q, 0, w, a, b, 0, d, P(c), 'flrtd');
    for (const [a, b, c0, d0, c, d = 0.04] of s.rects || []) bx(d > 0.03 ? W : Q, X(a), Math.min(w, X(b)), c0, d0, 0, d, P(c), 'flrtd');
    if (s.lip !== 0) bx(W, -0.02, w + 0.02, H - 0.02, H + 0.08, -0.25, s.lipD ?? 0.1, P(s.lip || shade(col, 0.9)), 'fblrtd');
    bx(W, 0, w, H - 0.7, H, -0.22, 0, col, 'b', 0.8);
    // ---- 一樓
    const dr = s.d || null, kinds = ['roller', 'gate', 'glass', 'open', 'roller', 'gate'];
    const door = (k, a, b, z, yt) => { const y = z < -0.5 || open ? FLO : 0.05;
      if (k === 'roller') { const c = shade(C(s.dc || ['#a9abaa', '#9aa3a8', '#b5b0a4'][Math.floor(rnd() * 3)]), 1.35), m = 9, v = (yt - y) / m; for (let i = 0; i < m; i++) fan(W, [G.p(a, y + v * i, z + 0.05), G.p(b, y + v * i, z + 0.05), G.p(b, y + v * (i + 1), z + 0.01), G.p(a, y + v * (i + 1), z + 0.01)], c, 1 - (i % 2) * 0.13); }
      else if (k === 'gate') { panel(Q, G, a, b, y, yt, z, null, C('#1f1e1c')); const m = Math.max(1, Math.round((b - a) / 1.1)), q = (b - a) / m, c = shade(C(s.dc || ['#8f9a9c', '#7a8f9c', '#a09a8c'][Math.floor(rnd() * 3)]), 2.3); for (let i = 0; i < m; i++) panel(L, G, a + q * i, a + q * (i + 1), y, yt, z + 0.03, partUV(PARTS.GATE), c); }
      else if (k === 'glass') T.glassRow(a, b, y, yt, Math.max(2, Math.round((b - a) / 1.3)), z, C(s.gfr || '#2c3032'), C(s.ggl || '#4f5d61'), 0.07);
      else if (k === 'wood') { const m = Math.max(2, Math.round((b - a) / 0.7)), q = (b - a) / m, c = C(s.dc || '#6f8fa0'); panel(Q, G, a, b, y, yt, z, null, shade(c, 0.45)); for (let i = 0; i < m; i++) panel(W, G, a + q * i + 0.02, a + q * (i + 1) - 0.02, y + 0.02, yt - 0.03, z + 0.02, null, shade(c, 1.35), 0.94 + 0.1 * rnd()); }
      else if (k === 'wall') { panel(W, G, a, b, -0.6, yt, z, null, shade(col, 0.95)); T.glassRow(a + 0.3, b - 0.3, 1.1, yt - 0.35, 4, z + 0.01, fr, gl); }
      else { panel(Q, G, a, b, y, yt, z, null, C(k === 'work' ? '#22211f' : '#37302a')); const cs = s.cs || ['#8a6a48', '#7f8a86', '#b08a5a', '#a04a3a', '#3f6f7a', '#c8a23a'], m = Math.max(2, Math.round((b - a) / 0.8)), q = (b - a) / m; for (let i = 0; i < m; i++) { const hh = 0.6 + 1.1 * rnd(), c = C(cs[Math.floor(rnd() * cs.length)]); bx(nq, a + q * i + 0.04, a + q * (i + 1) - 0.04, y, y + hh, z + 0.01, z + 0.14, c, 'flrt', 0.75); for (let j = 0; j < 3; j++) panel(nq, G, a + q * (i + 0.12 + j * 0.28), a + q * (i + 0.34 + j * 0.28), y + hh * 0.35, y + hh * 0.35 + 0.25 + 0.2 * rnd(), z + 0.15, null, C(cs[Math.floor(rnd() * cs.length)]), 1); } panel(K('light'), G, a + 0.3, b - 0.3, yt - 0.12, yt - 0.07, z + 0.02, null, C('#ffffff')); } };
    if (open) { // 騎樓
      const pr = P(s.gp || s.pier || s.col || '#e9e5da'), ad = s.ad || AR, yt = gh - 0.55, inn = P(s.gi || '#cfcabd', 1.05);
      bx(W, 0, w, gh - 0.35, gh + 0.02, -0.35, 0.02, P(s.beam || pr), 'fbd');
      panel(W, G, 0, w, yt - 0.02, gh - 0.3, -ad + 0.02, null, inn, 0.75); panel(W, G, 0, w, -0.6, yt, -ad - 0.03, null, inn, 0.7);
      for (let i = 0; i <= ns; i++) { const x = Math.min(Math.max(u * i, 0.2), w - 0.2); bx(W, x - 0.2, x + 0.2, -0.6, gh - 0.33, -0.4, 0.01, pr, 'fblr'); const p = T.at(x, -0.2); WD.addCircle(p[0], p[2], 0.25); }
      for (let i = 0; i < ns; i++) door((dr && dr[i % dr.length]) || (g === 'work' ? 'work' : kinds[Math.floor(rnd() * 6)]), u * i + 0.28, u * (i + 1) - 0.28, -ad, yt);
      const q = [[0, 0.01], [w, 0.01], [w, -ad], [0, -ad]].map(([x, z]) => G.p(x, FLO, z)); fan(FT, q, P(s.fl || '#b5a697', 1.15), 1, q.map((p) => [p[0] / 1.2, p[2] / 1.2])); bx(nw, 0, w, -0.6, FLO, -0.2, 0.02, P('#b7b3a8', 1.1), 'f'); fan(W, q.slice().reverse().map((p) => [p[0], gh - 0.3, p[2]]), P('#d9d5c9', 1.1), 0.5);
      for (const [x, on] of [[0, first], [w, last]]) if (on && (s.ends === undefined || s.ends === (x ? 'r' : 'l'))) { const a = G.p(x, 0, -ad), b = G.p(x, 0, -0.35), c = x ? [b, a] : [a, b]; fan(W, [[c[0][0], -0.6, c[0][2]], [c[1][0], -0.6, c[1][2]], [c[1][0], gh, c[1][2]], [c[0][0], gh, c[0][2]]], col, 0.9); fan(W, [[c[1][0], -0.6, c[1][2]], [c[0][0], -0.6, c[0][2]], [c[0][0], gh, c[0][2]], [c[1][0], gh, c[1][2]]], col, 0.7); WD.addSeg(a[0], a[2], b[0], b[2], true); }
      { const a = T.at(0, -ad + 0.05), b = T.at(w, -ad + 0.05); WD.addSeg(a[0], a[2], b[0], b[2], true); if (WD.addArcade) WD.addArcade(q.map((p) => [p[0], p[2]]), base + FLO); }
    } else { const a = T.at(0, 0.02), b = T.at(w, 0.02); WD.addSeg(a[0], a[2], b[0], b[2], true);
      const yt = gh - 0.6; if (g === 'glass') for (let i = 0; i < ns; i++) door('glass', u * i + 0.12, u * (i + 1) - 0.12, 0.03, yt); else if (g === 'doors') for (let i = 0; i < ns; i++) door((dr && dr[i % dr.length]) || kinds[Math.floor(rnd() * 6)], u * i + 0.3, u * (i + 1) - 0.3, 0.03, yt); else if (g === 'win') for (let i = 0; i < ns; i++) T.glassRow(u * i + u * 0.22, u * (i + 1) - u * 0.22, 1.2, Math.min(yt, 2.6), np, 0.03, fr, gl); }
    // 雨遮、招牌、冷氣、水痕
    if (s.awn) { const [a, b, d, c, k] = s.awn; T.awn(-0.05, w + 0.05, a, b, d, c, k); }
    for (const [a, b, c, d, bg, list, dp, px] of s.signs || []) T.sign(a, b, c, d, bg, list, dp, px);
    for (const q of s.flags || []) T.flag(...q);
    for (let i = 0, k = 0; i < (s.ac || 0) && k < 30; k++) { const y = (zone[Math.floor(rnd() * zone.length)] || gh) + 0.3, x = 0.4 + (w - 1.6) * rnd(); if ((s.signs || []).some(([a, b, c, d]) => x + 0.9 > X(a) && x < X(b) && y + 0.6 > c && y < d)) continue; T.ac(x, y); i++; }
    if (s.old) { const m = Math.round(w / 0.55), q = w / m, v = Array.from({ length: m + 1 }, () => [1 - s.old * (0.25 + 0.5 * rnd()), 0.3 + (s.old * 2.4) * rnd() ** 2]); for (const top of [H - 0.03, ...(s.old > 0.5 ? zone.slice(1) : [])]) for (let i = 0; i < m; i++) fan(nw, [G.p(q * i, top - v[i][1], 0.011), G.p(q * (i + 1), top - v[i + 1][1], 0.011), G.p(q * (i + 1), top, 0.011), G.p(q * i, top, 0.011)], col, [1, 1, v[i + 1][0], v[i][0]]); }
    if (s.more) s.more(T, w);
    // 比別人高的那一段：往後長成一個盒子
    if (H > H0 + 0.3) { const d = s.dep || Math.min(14, D.dep || 14), yr = H0 - 0.6; for (const [x, k] of [[0, 1], [w, -1]]) { const a = G.p(x, 0, k > 0 ? -d : 0), b = G.p(x, 0, k > 0 ? 0 : -d); fan(W, [[a[0], yr, a[2]], [b[0], yr, b[2]], [b[0], H, b[2]], [a[0], H, a[2]]], col, 0.92); } const a = G.p(w, 0, -d), b = G.p(0, 0, -d); fan(W, [[a[0], yr, a[2]], [b[0], yr, b[2]], [b[0], H, b[2]], [a[0], H, a[2]]], col, 0.85); fan(Q, [[0, 0], [w, 0], [w, -d], [0, -d]].map(([x, z]) => G.p(x, H - 0.4, z)), C(s.top || D.top || '#9b9a93'), 0.95); }
  };

  let off = 0; for (const e of E) { e.off = off; off += e.l; }
  E.forEach((e) => { const s = { ...D, ...sideOf(e) }; delete s.sides; delete s.rest; if (e.l < 0.3) return; if (D.segsN && e.l > 13) { s.segs = segsOf(D, e.l); s.g = 'shops'; }
    if (!s.segs || e.l < (s.min || 9)) { const q = { ...s }; if (e.l < 9 && s.segs) { Object.assign(q, { signs: null, flags: null, rects: null, more: null }, s.segs[0]); } if (e.l < 3) { q.n = 1; if (!q.keep) { q.signs = q.flags = q.rects = q.more = null; if (q.win !== 'curtain') q.win = 'none'; if (q.g === 'shops' || q.g === 'work') q.g = 'plain'; } } face(e, 0, e.l, q, true, true); return; }
    const fix = s.segs.reduce((a, q) => a + (q.w || 0), 0), fr = s.segs.filter((q) => !q.w).length, k = fr ? 1 : e.l / fix, each = fr ? Math.max(3, (e.l - fix) / fr) : 0; let x = 0;
    s.segs.forEach((q, i) => { const w = Math.min((q.w || each) * k, e.l - x); if (w > 0.4) face(e, x, w, { ...s, n: 0, segs: null, ...q }, i === 0, i === s.segs.length - 1); x += w; }); });

  // ---- 屋頂
  const R = D.roof || 'flat', ring = poly.map((p) => [p[0], -p[1]]);
  if (R === 'flat') { const y = H0 - (D.back ?? 0.6), tri = window.THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new window.THREE.Vector2(x, -z)), []), c = C(D.top || '#9b9a93'); for (const t of tri) { const q = t.map((i) => [ring[i][0], y, ring[i][1]]), cr = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]); fan(Q, cr > 0 ? [q[0], q[2], q[1]] : q, c, 0.95); } }
  else { // 沿著最長的那條邊擺的長方形屋頂
    const m = E.reduce((a, e) => (e.l > a.l ? e : a)), xs = poly.map((p) => (p[0] - m.a[0]) * m.tx + (p[1] - m.a[1]) * m.ty), zs = poly.map((p) => (p[0] - m.a[0]) * m.ty - (p[1] - m.a[1]) * m.tx), F = new Frame(m.a[0], -m.a[1], m.tx, -m.ty, m.ty, m.tx), B = K(R.zinc ? 'prop' : 'tile'), q = { ridge: R.dir, SB: W, soffit: P('#cfcabd', 1.1), fascia: P(R.fas || '#8a7a68', 1.1), gable: { B: W, col: P(D.col || '#e9e5da') } };
    (R.k === 'gable' ? gableRoof : hipRoof)(B, F, Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs), H0, R.rise ?? 2.2, R.over ?? 0.7, C(R.col || '#6f6a66'), q); }
  if (D.extra) { D.extra({ site, kit, E, K, N, W, Q, GL, S, A, CU, nq, nw, na, nl, P, C, shade, panel, fan, rod, cyl, disc, art, rnd, poly, Frame, curtainUV }); }
}

// 兩層開放的小販中心：棕色柱子、樓板、欄杆，樓上一圈攤位
function market(site, kit, D) {
  const poly = site.poly, K = (m) => site.K(m), W = K('lwall'), Q = K('prop'), nq = site.N('prop'), WD = kit.world, P = (h) => paint(h, 1.25), br = P('#6e4a44'), cr = P('#d9dabb'), V = window.THREE, tri = V.ShapeUtils.triangulateShape(poly.map((p) => new V.Vector2(p[0], p[1])), []);
  const flat = (y, c, up, k = 1) => { for (const t of tri) { let q = t.map((i) => [poly[i][0], y, -poly[i][1]]); const cr2 = (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]) - (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]); if ((cr2 > 0) === up) q = [q[0], q[2], q[1]]; fan(Q, q, c, k); } };
  flat(0.2, C('#8f8b84'), true); flat(3.0, C('#6a6863'), false, 0.6); flat(3.3, C('#b5a99a'), true); flat(6.5, C('#c9cabf'), false, 0.75); flat(7.5, C('#a59a82'), true);
  const cs = ['#c8402c', '#d9a21e', '#2f6a43', '#2f5fa8', '#e9e4d6'];
  poly.forEach((a, i) => { const b = poly[(i + 1) % poly.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l, G = new Frame(a[0], -a[1], tx, -ty, ty, tx), m = Math.max(1, Math.round(l / 9)), u = l / m, bx = (B, x0, x1, y0, y1, z0, z1, c, f = 'flrtdb') => G.box(B, x0, x1, y0, y1, z0, z1, c, f, 0);
    bx(W, -0.05, l + 0.05, 3.0, 4.0, -0.35, 0.06, br); bx(W, -0.1, l + 0.1, 6.5, 8.2, -0.35, 0.12, cr); if (i) { bx(W, 0, l, -0.3, 0.42, 1.55, 1.75, P('#cfc0aa'), 'fbt'); bx(W, 0, l, -0.3, 0.16, 0.36, 1.55, P('#6b5138'), 't'); }
    for (const y of [5.0, 4.5]) bx(nq, 0, l, y, y + 0.05, -0.06, -0.01, C('#a9adae')); for (let j = 0; j < l / 0.35; j++) bx(nq, j * 0.35, j * 0.35 + 0.025, 4.0, 5.0, -0.05, -0.02, C('#a9adae'), 'f');
    for (let j = 0; j <= m; j++) { const x = Math.min(Math.max(u * j, 0.35), l - 0.35); for (const [y0, y1, c] of [[-0.3, 1.5, br], [1.5, 4.9, cr], [4.9, 6.6, br]]) bx(W, x - 0.35, x + 0.35, y0, y1, -0.75, 0.0, c, 'fblr'); }
    for (let j = 0; j < l / 4 - 1; j++) { const x = 1 + j * 4, c = C(cs[(i * 3 + j) % 5]); if (l > 12 && i % 2) { bx(Q, x, x + 3.6, 3.3, 4.3, -5.2, -4.4, C('#d5d2c8')); bx(Q, x, x + 3.6, 5.5, 6.1, -5.3, -5.2, c, 'f'); bx(Q, x, x + 3.6, 3.3, 5.5, -6.6, -6.5, C('#5a5650'), 'f'); } }
    if (i) { for (const y of [0.55, 1.0]) bx(nq, 0, l, y, y + 0.06, 0.3, 0.36, C('#7a5a50')); for (let j = 0; j <= l / 2.4; j++) bx(nq, Math.min(j * 2.4, l - 0.06), Math.min(j * 2.4, l - 0.06) + 0.06, 0, 1.0, 0.3, 0.36, C('#7a5a50'), 'flr'); } else { bx(W, 0, l, -0.2, 1.1, -0.1, 0.1, P('#7d4f48'), 'f'); bx(W, 0, l, 1.1, 3.0, -0.1, 0.06, P('#d9cf9a'), 'f'); }
    { const hh = (j) => 0.25 + 1.0 * (((j * 37 + i * 11) % 17) / 17); for (let j = 0; j < l / 0.7; j++) { const a0 = j * 0.7, b0 = Math.min(a0 + 0.7, l), k = 0.66 + 0.2 * (((j * 13) % 7) / 7); fan(site.N('lwall'), [G.p(a0, 8.18 - hh(j), 0.13), G.p(b0, 8.18 - hh(j + 1), 0.13), G.p(b0, 8.18, 0.13), G.p(a0, 8.18, 0.13)], P('#cfd0b4'), [1, 1, k, k]); } }
    WD.addSeg(a[0], -a[1], b[0], -b[1], true); });
}
