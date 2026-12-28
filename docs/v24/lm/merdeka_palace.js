// Merdeka Palace Hotel & Suites（獨立廣場南邊，Jalan Tun Abang Haji Openg）：白色的長條裙樓，中段高到 25 公尺（中間一道灰藍色的凹口、上面退一階的灰藍樓層），
// 後面立著一座方形塔樓：四面中央都是往外弧出去的灰藍弧面、一層一圈細欄杆；往上退縮兩次，最上面一圈橫長的高窗、深褐色的攢尖大屋頂（尖頂 78 公尺）。
// 北角一座圓柱小角塔；塔樓左右各一塊素白的高牆（樓梯間）；後面（東南）是一層一層白色護牆的停車樓，西南邊屋頂有游泳池。
// 參考：/home/claude/refs/landmarks/merdeka_palace_sv2.jpg（驗收角度，空拍）、sv1（東北）、sv3（正門）、sv5（塔頂）、plaza_aurora_sv1.jpg（東北角）。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 外框頂點 1，x 沿正面往西南、z 往外（西北，Padang Merdeka），所以建築在 z < 0。
// 尺寸是把 sv2 的相機位置重新解過（窗列要水平、柱腳要落在地面）之後量出來的，再跟 sv1、sv3、衛星圖對過。
import { C, WHITE, paint, shade, panel, cyl, rod, fan, lathe, disc, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const P = site.K('lwall'), K = site.K('curtain'), A = site.K('awn'), Q = site.K('prop'), GL = site.K('glass'), T = site.K('tile'), S = site.K('lsign');
  const np = site.N('lwall'), n = site.N('prop'), ng = site.N('glass');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放大（素面的油漆牆才不會像大理石）
  const white = paint('#eef0f0', 1.42), pale = paint('#d3d6d6', 1.35), blue = paint('#6b7f9e', 1.1), blueD = paint('#5b6d8b', 1.05), soff = paint('#c9cbcb', 1.2);
  const glassC = C('#5b5d64'), glassB = C('#4a525c'), dark = C('#1f2226'), cave = C('#2b2e33'), deck = C('#4d5056'), deckL = C('#8d8b87'), steel = C('#c3c7c9'), frame = C('#23262a'), louv = C('#3a3f46'), brass = C('#c9a25c');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 座標
  const O = [-613.7, -332.3], U = [-0.51174, -0.85915];                        // 資料座標：外框頂點 1、沿正面往西南的方向
  const F = new Frame(O[0], -O[1], U[0], -U[1], U[1], U[0]);
  // ---- 高度（公尺）
  const LO = -1.5, GF = 0.14, B0 = 5.15, B1 = 6.15, CB = 11.7, CT = 12.55, LW = 16.1, MID = 25.2, UP = 28.0, TER = 25.6, STAIR = 38; // 牆腳、騎樓地板、灰藍腰帶、白色線腳、左右翼頂、中段頂、退縮層頂、露台、樓梯間
  const W1 = [6.3, 8.05], W2 = [9.2, 11.1], W3 = [12.75, 14.15], W4 = [15.5, 17.35], W5 = [18.55, 20.4], W6 = [21.6, 23.45], GUT = 23.75;
  const ZF = -0.35;                                                               // 正面牆（線腳往外凸也不超出外框）
  const BAY = 7.85, WP = BAY / 2, X0 = 22.9, XM = 38.6, X1 = X0 + BAY * 4;        // 騎樓柱距、窗距、中段左端、正中央、中段右端

  // ---- 小工具
  const edge = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, a, b, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const plain = (G, x0, x1, y0, y1, col = white, z = 0, k = 1, B = P) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const flat = (B, poly, y, col, k = 1, down = false) => { // 任意多邊形的水平面（預設朝上）
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const q = t.map((i) => poly[i]); if ((area(q) > 0) !== down) q.reverse();
      fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k, q.map((p) => [p[0] / 3, p[1] / 3]));
    }
  };
  const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];      // 正面左 → 正面右 → 後右 → 後左
  const inset = (poly, d) => poly.map((p, i) => {
    const m = poly.length, a = poly[(i + m - 1) % m], b = poly[(i + 1) % m], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; };
    const n0 = nr(a, p), n1 = nr(p, b), k = 1 + n0[0] * n1[0] + n0[1] * n1[1]; return [p[0] - (n0[0] + n1[0]) / k * d, p[1] - (n0[1] + n1[1]) / k * d];
  });
  const walls = (poly, y0, y1, col = white, skip = []) => poly.forEach((a, i) => { if (skip.includes(i)) return; const e = edge(a, poly[(i + 1) % poly.length]); plain(e.G, 0, e.w, y0, y1, col); });
  // 平屋頂：屋面、女兒牆的頂、朝裡的那一面
  const roof = (poly, dk, top, col = deck, t = 0.35, skip = []) => {
    const r = inset(poly, t); flat(A, r, dk, col);
    poly.forEach((a, i) => { if (skip.includes(i)) return; const j = (i + 1) % poly.length; fan(P, [a, poly[j], r[j], r[i]].map((p) => F.p(p[0], top, p[1])), white); const e = edge(r[j], r[i]); plain(e.G, 0, e.w, dk, top, white, 0, 0.8); });
  };
  // 一面窗格牆：直的牆墩＋橫的窗間牆，後面每一欄一整條深色玻璃（窗框是貼圖：每 fh 公尺一格，窗頂對齊格線）
  // cols：[x0, x1]；rows：[窗台高, 窗頂高]。o：{ d 退多深, col 牆色, sp 窗間牆退多少, m 每扇窗幾片玻璃, fh, sill 窗台要不要畫, gc 玻璃色 }
  const grid = (G, x0, x1, y0, y1, cols, rows, o = {}) => {
    const d = o.d ?? 0.35, col = o.col || white, sp = o.sp ?? 0.02, fh = o.fh || 3, top = rows[rows.length - 1][1], bot = rows[0][0];
    let px = x0; const L = [...cols, [x1, x1]];
    L.forEach((c, i) => { if (c[0] - px > 0.01) G.box(P, px, c[0], y0, y1, -d, 0, col, i === 0 ? 'fr' : i === cols.length ? 'fl' : 'flr'); px = c[1]; });
    const a0 = cols[0][0], a1 = cols[cols.length - 1][1]; let py = y0;
    for (const r of [...rows, [y1, y1]]) { if (r[0] - py > 0.01) G.box(P, a0, a1, py, r[0], -d, -sp, col, (py > y0 ? 'd' : '') + 'f' + (o.sill && r[0] < y1 ? 't' : ''), 3, o.ks ?? 1); py = r[1]; }
    cols.forEach(([a, b], i) => {
      if (o.each) { rows.forEach(([s, h], j) => panel(K, G, a, b, s, h, -d + 0.02, [0, 0.3, o.m || 2, 1], o.gc || glassC, 0.8 + 0.5 * rnd(i + (o.seed || 0), j)));
      if (o.bar) rows.forEach(([s, h]) => panel(n, G, a, b, s + (h - s) * 0.34, s + (h - s) * 0.34 + 0.07, -d + 0.045, null, frame)); }
      else panel(K, G, a, b, bot, top, -d + 0.02, [0, 1 - (top - bot) / fh, o.m || 2, 1], o.gc || glassC, 0.85 + 0.3 * rnd(i + (o.seed || 0), 3));
    });
  };
  const at = (cs, w) => cs.map((c) => [c - w / 2, c + w / 2]);
  const belt = (B, G, x0, x1, y, h, z, col, f = 'ftdlr', z0 = -0.05) => G.box(B, x0, x1, y, y + h, z0, z, col, f);

  // ================================================================ 塔樓
  const TX = XM + 1.7, TW = 16.2, TZ1 = -10.8, TZ0 = -43.2, TC = (TZ1 + TZ0) / 2, FH = 3.0, NR = 10, R0 = 26.75, WH = 1.9, BODY = 57.0, S1 = 65.0, S2 = 68.5, EV = 70.2, TIP = 78.6; // 半寬、前後、層高、排數、最下排窗台、各段的頂
  const sq = (h) => rect(TX - h, TX + h, TC - h, TC + h), arcPts = (x0, x1, s, m) => { // 弦 x0..x1（z = 0）、拱高 s 的圓弧，回傳 [x, z]
    const c = (x1 - x0) / 2, r = (c * c + s * s) / (2 * s), a = Math.asin(c / r); return Array.from({ length: m + 1 }, (_, i) => { const t = -a + 2 * a * i / m; return [(x0 + x1) / 2 + r * Math.sin(t), r * Math.cos(t) - (r - s)]; });
  };
  const rows = Array.from({ length: NR }, (_, j) => [R0 + FH * j, R0 + FH * j + WH]);
  sq(TW).forEach((a, i, sh) => {
    const e = edge(a, sh[(i + 1) % 4]), G = e.G, w = e.w, c = w / 2, HC = 8.7, y0 = i === 0 ? TER - 0.4 : i === 3 || i === 1 ? 15 : 27.2, sub = (p, q) => { const s = G.p(p[0], 0, p[1]), t = G.p(q[0], 0, q[1]), l = Math.hypot(t[0] - s[0], t[2] - s[2]), tx = (t[0] - s[0]) / l, tz = (t[2] - s[2]) / l; return { w: l, G: new Frame(s[0], s[2], tx, tz, -tz, tx) }; };
    // 兩邊的白牆：各三欄窗
    const cs = [1.95, 4.45, 6.6];
    if (y0 < R0 - 2) { plain(G, 0, c - HC, y0, 24.6); plain(G, c + HC, w, y0, 24.6); }
    const yb = Math.max(y0, 24.6);
    grid(G, 0, c - HC, yb, BODY, at(cs, 1.5), rows, { fh: FH, seed: i * 9 });
    grid(G, c + HC, w, yb, BODY, at(cs.map((x) => w - x).reverse(), 1.5), rows, { fh: FH, seed: i * 9 + 4 });
    // 中央的灰藍弧面：八格，直的肋條凸出、窗間牆退一點，窗腳一圈欄杆
    const deep = i === 2 ? 2.0 : 2.9, arc = arcPts(c - HC, c + HC, deep, 8), top = BODY + 0.35;
    for (let k = 0; k < 8; k++) {
      const s = sub(arc[k], arc[k + 1]); grid(s.G, 0, s.w, yb, top, [[0.4, s.w - 0.4]], rows, { fh: FH, col: blue, sp: 0.16, ks: 0.94, d: 0.45, seed: i * 20 + k, m: 2 });
      if (y0 < 24.6) plain(s.G, 0, s.w, y0, 24.6, blue);
      if (i === 0 || i === 3) for (const [a2] of rows) for (const h of [0.28, 0.62]) panel(n, s.G, 0.3, s.w - 0.3, a2 + h, a2 + h + 0.06, 0.02, null, steel);
      else for (const [a2] of rows) panel(n, s.G, 0.3, s.w - 0.3, a2 + 0.5, a2 + 0.58, 0.02, null, steel);
      // 弧頂：壓頂、屋面
      fan(P, [G.p(arc[k][0], top, arc[k][1]), G.p(arc[k + 1][0], top, arc[k + 1][1]), G.p(arc[k + 1][0], top, 0), G.p(arc[k][0], top, 0)].filter((p, q, l) => !l.some((r, t) => t < q && Math.hypot(r[0] - p[0], r[2] - p[2]) < 0.01)), blue, 0.8);
      belt(np, s.G, -0.03, s.w + 0.03, top - 0.35, 0.4, 0.14, blueD, 'ftd');
      // 上面退一點的第二層弧面
      if (i === 2) fan(P, [G.p(arc[k][0], y0, 0), G.p(arc[k + 1][0], y0, 0), G.p(arc[k + 1][0], y0, arc[k + 1][1]), G.p(arc[k][0], y0, arc[k][1])].filter((p, q, l) => !l.some((r, t) => t < q && Math.hypot(r[0] - p[0], r[2] - p[2]) < 0.01)), blue, 0.6);
      const t2 = arcPts(c - 7.6, c + 7.6, deep - 0.95, 8), q = sub(t2[k], t2[k + 1]), T0 = top, T1 = 61.0; plain(q.G, 0, q.w, T0, T1, blue); if (k % 2) q.G.box(K, 0.35, q.w - 0.35, T0 + 0.3, T0 + 2.5, 0, 0.03, glassB, 'f', 0); else q.G.box(n, q.w / 2 - 0.25, q.w / 2 + 0.25, T0 + 1.6, T0 + 2.1, 0, 0.03, dark, 'f', 0);
      belt(np, q.G, -0.03, q.w + 0.03, T1 - 0.45, 0.35, 0.16, white, 'ftd');
      fan(P, [G.p(t2[k][0], T1, t2[k][1]), G.p(t2[k + 1][0], T1, t2[k + 1][1]), G.p(t2[k + 1][0], T1, -1), G.p(t2[k][0], T1, -1)], blue, 0.85);
    }
    belt(P, G, -0.12, c - HC, BODY - 0.45, 0.45, 0.12, white, 'fd'); belt(P, G, c + HC, w + 0.12, BODY - 0.45, 0.45, 0.12, white, 'fd');
    // 第一次退縮：兩排窄窗
    const a1 = sq(TW - 0.8), e1 = edge(a1[i], a1[(i + 1) % 4]), g1 = e1.G, w1 = e1.w, c1 = Array.from({ length: 15 }, (_, k) => w1 / 2 + (k - 7) * 1.75);
    grid(g1, 0, w1, BODY, S1, at(c1, 1.0), [[57.9, 59.7], [60.9, 62.5]], { fh: 3, m: 1, d: 0.3, seed: i });
    belt(P, g1, -0.3, w1 + 0.3, S1 - 0.55, 0.55, 0.3, white, 'fd'); belt(np, g1, w1 / 2 - 13.4, w1 / 2 + 13.4, 63.2, 0.22, 0.1, white, 'ftdlr');
    fan(P, [[a[0], a[1]], sh[(i + 1) % 4], a1[(i + 1) % 4], a1[i]].map((p) => F.p(p[0], BODY, p[1])), pale);
    // 第二次退縮：一排直窗，四個角各一道缺口
    const h2 = TW - 2.7, a2 = sq(h2), e2 = edge(a2[i], a2[(i + 1) % 4]), g2 = e2.G, w2 = e2.w, r1 = sq(TW - 0.5);
    fan(A, [r1[i], r1[(i + 1) % 4], a2[(i + 1) % 4], a2[i]].map((p) => F.p(p[0], S1, p[1])), deck, 1);
    grid(g2, 0, w2, S1, S2, at([1.1, 4.3, 6.4, 8.5, 10.6, 12.7, 14.8, 18.4, 20.5, 22.6, 25.9], 0.95), [[S1 + 0.35, S1 + 2.35]], { m: 1, d: 0.3, seed: i + 5, gc: cave });
    belt(P, g2, -0.12, w2 + 0.12, S2 - 0.35, 0.35, 0.12, white, 'fd'); fan(P, [a2[i], a2[(i + 1) % 4], ...[1, 0].map((q) => sq(TW - 4.9)[(i + q) % 4])].map((p) => F.p(p[0], S2, p[1])), pale);
    // 一圈橫長的高窗
    const h3 = TW - 4.9, a3 = sq(h3), e3 = edge(a3[i], a3[(i + 1) % 4]), w3 = e3.w, pw = w3 / 4;
    grid(e3.G, 0, w3, S2, EV, at([0, 1, 2, 3].map((k) => pw * (k + 0.5)), pw - 0.7), [[S2 + 0.65, EV - 0.25]], { m: 4, d: 0.25, gc: cave });
    // 屋頂：深褐色的大斜面、上面四分之一是淺一點的金屬帽，簷口白邊
    const ov = 0.55, h4 = h3 + ov, y4 = EV, k0 = 0.24, a4 = sq(h4), cut = 0.75, hc = h4 * (1 - cut), a5 = sq(hc), yc = y4 + (TIP - y4) * cut, tip = [TX, TC], hcp = hc + 0.12, a6 = sq(hcp), sl = Math.hypot(h4 * cut, yc - y4), kk = [1.05, 0.95, 0.82, 0.98][i];
    fan(T, [F.p(a4[i][0], y4, a4[i][1]), F.p(a4[(i + 1) % 4][0], y4, a4[(i + 1) % 4][1]), F.p(a5[(i + 1) % 4][0], yc, a5[(i + 1) % 4][1]), F.p(a5[i][0], yc, a5[i][1])], C('#33292c'), kk, [[0, 0], [h4 * 2 / 2.4, 0], [(h4 + hc) / 2.4, sl / 2.4], [(h4 - hc) / 2.4, sl / 2.4]]);
    fan(A, [F.p(a6[i][0], yc - 0.02, a6[i][1]), F.p(a6[(i + 1) % 4][0], yc - 0.02, a6[(i + 1) % 4][1]), F.p(tip[0], TIP, tip[1])], C('#6f6658'), kk);
    { const g4 = edge(a4[i], a4[(i + 1) % 4]).G; g4.box(P, 0, h4 * 2, y4 - k0, y4, 0, 0.02, white, 'f'); fan(P, [a3[i], a3[(i + 1) % 4], a4[(i + 1) % 4], a4[i]].map((p) => F.p(p[0], y4 - k0, p[1])), white, 0.6); }
    rod(n, F.p(a4[i][0], y4 + 0.05, a4[i][1]), F.p(a5[i][0], yc + 0.05, a5[i][1]), 0.13, 0.13, C('#8a8078'), { seg: 4 }); // 屋脊
  });
  rod(n, F.p(TX, TIP - 0.1, TC), F.p(TX, TIP + 2.2, TC), 0.05, 0.03, steel, { seg: 4 });

  // ================================================================ 樓梯間：塔樓左右兩塊素白的高牆
  for (const [x0, x1, wx] of [[15.6, X0, 3.2], [55.0, 61.8, 3.7]]) {
    const p = rect(x0, x1, -13, -1.6), right = x0 > TX; walls(p, right ? 15 : LW - 1, STAIR); roof(p, STAIR - 0.6, STAIR);
    const g = edge(p[0], p[1]).G; for (let j = 0; j < 5; j++) panel(GL, g, wx, wx + 1.0, 17.6 + j * 3.05, 18.7 + j * 3.05, 0.03, null, dark);
    if (!right) { const l = edge(p[3], p[0]).G; for (let j = 0; j < 3; j++) for (const x of [6.4, 9]) panel(GL, l, x, x + 0.9, 23.6 + j * 3.1, 25.2 + j * 3.1, 0.03, null, dark); }
  }

  // ================================================================ 正面
  const f = edge([-1.2, ZF], [85.2, ZF]), G = f.G, X = (x) => x + 1.2, FZ = -6.5, XE = X0 + BAY * 6; // XE：騎樓的右端（再過去玩家走不到）
  const mids = (x0, k, c = WP) => Array.from({ length: k }, (_, i) => X(x0 + c * (i + 0.5)));
  const leftC = [X(1.4), X(5.4), X(9.6), X(13.8), X(17.7), X(20.6)], leftW = leftC.map((c, i) => [c - (i > 3 ? 0.6 : 0.95), c + (i > 3 ? 0.6 : 0.95)]);
  const mold = (g, a, b, y, zz = 0.3) => { belt(P, g, a, b, y, 0.24, zz, white); belt(np, g, a, b, y - 0.26, 0.26, zz * 0.55, white, 'fdlr'); }; // 兩階的線腳
  { // 左翼：三排窗，頂上厚線腳
    const a = 0, b = X(X0); grid(G, a, b, B1, CT, leftW, [W1, W2], { fh: 2.95, bar: true, sill: true, each: true, seed: 3 }); grid(G, a, b, CT, LW, leftW, [W3], { fh: 2, sill: true, each: true, seed: 7 });
    mold(G, a - 0.2, b, CT - 0.24); mold(G, a - 0.3, b, LW - 0.22, 0.35); belt(np, G, a, b, 14.75, 0.2, 0.14, white, 'ftd');
  }
  { // 中段和右翼：下面兩排窗貫通，柱位上是有橫溝的壁柱
    const a = X(X0), b = f.w, m = 16; grid(G, a, b, B1, CB, at(mids(X0, m), 1.95), [W1, W2], { fh: 2.95, bar: true, sill: true, each: true, seed: 11 });
    G.box(P, a, b, CB, CT, -0.06, 0, white, 'fd'); mold(G, a, b, CT - 0.24, 0.34);
    for (let i = 0; i < 8; i++) { const p = X(X0 + BAY * i) + 0.75, q = p + BAY - 1.5; if (p < f.w - 9) belt(np, G, p, q, W1[1] + 0.12, 0.2, 0.16, white); belt(np, G, p, q, W2[0] - 0.2, 0.14, 0.2, white); }
    for (let i = 0; i <= 8; i++) { const x = Math.min(b - 0.55, X(X0 + BAY * i)); belt(np, G, x - 0.6, x + 0.6, B1, CB - B1 - 0.3, 0.16, white, 'flr'); for (let y = 6.8; y < 11.2; y += 0.75) panel(np, G, x - 0.6, x + 0.6, y, y + 0.05, 0.172, [0, 0, 1, 0.1], shade(white, 0.62)); }
    // 右翼第三排、頂
    const c = X(X1); grid(G, c, b, CT, LW, at(mids(X1, 8), 1.9), [W3], { fh: 2, sill: true, seed: 19 }); mold(G, c, b + 0.2, LW - 0.22, 0.35);
  }
  // 灰藍腰帶：整條，每一開間中間再凸出來一塊、中央一個圓環
  const bandOn = (g, w, cs, hw, z1 = 0.22) => { belt(P, g, 0, w, B0, B1 - B0, 0.1, blue); belt(np, g, 0, w, B1 - 0.16, 0.2, z1, blue); for (const c of cs) { g.box(np, c - hw, c + hw, B0 + 0.1, B1 - 0.16, 0.1, 0.24, blue, 'flrd'); g.box(np, c - hw - 0.08, c + hw + 0.08, B1 - 0.2, B1 + 0.08, 0.1, 0.35, blue, 'flrtd'); disc(np, g, c, B0 + 0.47, 0.27, 0.255, blueD, { seg: 10 }); disc(np, g, c, B0 + 0.47, 0.17, 0.268, blue, { seg: 8 }); } };
  bandOn(G, f.w, [X(3.4), X(11.7), X(19.2), ...Array.from({ length: 8 }, (_, i) => X(X0 + BAY * (i + 0.5)))].filter((x) => x < f.w - 2), 3.1);
  { // 中段的高樓層（12.5 → 25.2）：兩塊白牆，中間是灰藍凹口
    const NL = XM - 3.55, NR2 = XM + 3.55, D = -1.5;
    for (const [a, b, s] of [[X0, NL, 0], [NR2, X1, 1]]) {
      const c = [0, 1, 2].map((i) => X(s ? X1 - WP * (2.5 - i) : X0 + WP * (i + 0.5))); grid(G, X(a), X(b), CT, MID, at(c, 1.9), [W3, W4, W5, W6], { fh: 3.05, sill: true, seed: 23 + s * 5, each: true });
      mold(G, X(a) - 0.02, X(b) + 0.02, MID - 0.22, 0.32);
    }
    // 凹口下半（到 18 公尺）：灰藍壁柱夾著兩欄白窗；上半退 1.5 公尺，灰藍牆
    const a = X(NL), b = X(NR2), y = 18.0, cs = [X(XM - WP / 2), X(XM + WP / 2)];
    grid(G, a, b, CT, y, at(cs, 1.9), [W3, W4], { fh: 3.05, sill: true, seed: 31, each: true });
    for (const [p, q] of [[a - 0.9, a + 0.35], [X(XM) - 0.75, X(XM) + 0.75], [b - 0.35, b + 0.9]]) G.box(P, p, q, CT, y - 0.35, 0, 0.13, blue, 'flr');
    belt(P, G, a - 1.0, b + 1.0, y - 0.35, 0.35, 0.36, blue, 'ftdlr');
    const r = edge([NL, ZF + D], [NR2, ZF + D]); grid(r.G, 0, r.w, y, UP, at([r.w / 2 - WP / 2, r.w / 2 + WP / 2], 1.9), [W5, W6, [24.25, 26.2]], { fh: 3.05, col: blue, seed: 37, sill: true, each: true });
    G.box(P, a, b, y, y, D, 0, blue, 't'); G.box(P, a, a, y, MID, D, 0, white, 'r'); G.box(P, b, b, y, MID, D, 0, white, 'l');
    // 陽台欄杆
    for (const [g, x, h, z] of [[G, cs[0], W3[0], 0.3], [G, cs[1], W3[0], 0.3], [G, cs[0], W4[0], 0.3], [G, cs[1], W4[0], 0.3], [r.G, r.w / 2 - WP / 2, W5[0], 0.25], [r.G, r.w / 2 + WP / 2, W5[0], 0.25], [r.G, r.w / 2 - WP / 2, W6[0], 0.25], [r.G, r.w / 2 + WP / 2, W6[0], 0.25]]) for (const q of [0.2, 0.45, 0.7]) g.box(n, x - 1.1, x + 1.1, h + q, h + q + 0.05, 0, z, steel, 'ftlr', 0);
    // 退縮的灰藍樓層：左右兩段、頂上的線腳
    for (const [p, q, s] of [[X0, NL, 0], [NR2, X1, 1]]) { const e = edge([p, ZF + D], [q, ZF + D]), c = [0, 1, 2].map((i) => s ? e.w - WP * (2.5 - i) : WP * (i + 0.5)); grid(e.G, 0, e.w, GUT, UP, at(c, 1.9), [[24.25, 26.2]], { fh: 3.05, col: blue, seed: 41 + s, each: true }); G.box(P, X(p), X(q), GUT, GUT, D, -0.35, pale, 't'); G.box(P, X(p), X(q), GUT, MID, -0.35, 0, white, 'bt'); }
    const t = edge([X0, ZF + D], [X1, ZF + D]); mold(t.G, -0.15, t.w + 0.15, UP - 0.22, 0.3);
    for (const [p, q] of [[[X0, -20], [X0, -13]], [[X1, ZF + D], [X1, -13]]]) { const e = edge(p, q); plain(e.G, 0, e.w, 15, UP); } { const l = edge([X0, ZF + D], [X0, ZF]), k = edge([X1, ZF], [X1, ZF + D]); plain(l.G, 0, l.w, LW - 1, MID); plain(k.G, 0, k.w, LW - 1, MID); }
    // 露台：女兒牆裡側、花槽裡的綠
    const p = [[X0, ZF + D], [X1, ZF + D], [X1, -13], [TX, -13], [TX, -20], [X0, -20]]; flat(A, p, TER, C('#5f5a55')); { const e = edge([X1, ZF + D - 0.4], [X0, ZF + D - 0.4]); plain(e.G, 0, e.w, TER, UP, white, 0, 0.8); fan(P, [[X0, ZF + D], [X1, ZF + D], [X1, ZF + D - 0.4], [X0, ZF + D - 0.4]].map((q) => F.p(q[0], UP, q[1])), white); }
    for (let i = 0; i < 9; i++) { const x = i < 5 ? X0 + 1.6 + i * 1.5 : X1 - 1.6 - (i - 5) * 1.6, s = 1 + 0.6 * rnd(i, 2); lathe(i % 3 ? n : Q, F, x, -3.6 - rnd(i, 5) * 1.4, [[0.6 * s, TER], [0.95 * s, TER + 0.9 * s], [0.6 * s, TER + 1.7 * s], [0.02, TER + 2.0 * s]], C(['#4c6b34', '#5d7f3d', '#3d5a2c'][i % 3]), { seg: 6, k: (j) => [0.55, 0.85, 1.05, 1.1][j] }); }
  }
  { // 騎樓：柱子、百葉、凹進去的車道門廳
    const xs = Array.from({ length: 7 }, (_, i) => X(X0 + BAY * i)), PW = 0.72;
    xs.forEach((x, i) => {
      const c = i === 2 || i === 5 ? blue : white, a = i ? x - PW : x, b = x + PW; G.box(P, a, b, LO, B0, -1.35, 0.1, c, 'flrb'); for (let y = 0.75; y < 3.6; y += 0.75) G.box(np, a - 0.012, b + 0.012, y, y + 0.035, -1.362, 0.112, shade(c, 0.45), 'flr'); site.solid(a - 1.2, b - 1.2, ZF - 1.35, ZF + 0.1, undefined, undefined, F);
    });
    for (let i = 0; i < 6; i++) { // 柱子之間上面一截：白框、三片深色百葉
      const a = xs[i] + PW, b = xs[i + 1] - PW, y0 = 3.55, y1 = B0; G.box(P, a, b, y0, y1, -0.5, -0.12, white, 'fbd'); const w = b - a, q = [0.12, 0.42, 0.6, 0.98]; for (let k = 0; k < 3; k++) { const p0 = a + w * (k ? q[k] + 0.012 : 0.02), p1 = a + w * q[k + 1] - (k < 2 ? 0.05 : 0); panel(GL, G, p0, p1, y0 + 0.16, y1 - 0.16, -0.1, null, louv); for (let y = y0 + 0.24; y < y1 - 0.2; y += 0.17) panel(ng, G, p0 + 0.03, p1 - 0.03, y, y + 0.05, -0.085, null, C('#555c66')); }
    }
    // 地板、天花板、後牆
    const x0 = X0, x1 = XE, FL = site.K('floor'); flat(FL, [[x0, ZF], [x1, ZF], [x1, FZ], [x0, FZ]], GF, C('#8c5a4c')); G.box(P, X(x0), X(x1), LO, GF, 0, 0, soff, 'f'); G.box(P, X(x0), X(x1), B0, B0, -0.55, 0, blue, 'd'); flat(P, [[x0, ZF - 0.5], [x1, ZF - 0.5], [x1, FZ], [x0, FZ]], 4.6, soff, 0.7, true);
    { const l = edge([x0, ZF], [x0, FZ]), r = edge([x1, FZ], [x1, ZF]); plain(l.G, 0, l.w, LO, B0, white, 0, 0.9); plain(r.G, 0, r.w, LO, B0, white, 0, 0.9); }
    const e = edge([x0, FZ], [x1, FZ]), g = e.G, marble = C('#241f1e');
    for (let i = 0; i < 6; i++) {
      const a = BAY * i, b = a + BAY, c = (a + b) / 2;
      if (i === 2) { // 正門：黑色大理石、玻璃門、金色把手、門楣上的字
        plain(g, a, b, LO, 4.6, marble, 0, 1, GL); for (const [p, q] of [[a + 0.35, a + 1.5], [b - 1.5, b - 0.35]]) g.box(GL, p, q, 0, 4.6, 0, 0.35, C('#35291f'), 'flr', 0);
        g.box(GL, a + 1.5, b - 1.5, 2.95, 3.12, 0, 0.3, C('#6d5636'), 'ftdlr', 0); panel(K, g, c - 2.2, c + 2.2, GF, 2.95, 0.04, [0, 0.3, 4, 1], C('#3c4346'), 1); for (const x of [-1.15, -0.95, 0.95, 1.15]) g.box(n, c + x - 0.03, c + x + 0.03, 0.8, 2.0, 0.05, 0.13, brass, 'flr', 0); for (const x of [-2.25, 0, 2.25]) g.box(n, c + x - 0.05, c + x + 0.05, GF, 2.95, 0.04, 0.1, brass, 'flr', 0);
        const w = 4.6, h = 0.52; panel(S, g, c - w / 2, c + w / 2, 3.2, 3.2 + h, 0.05, kit.art(552, 62, (q, W, H) => { q.fillStyle = '#241f1e'; q.fillRect(0, 0, W, H); q.fillStyle = '#d9b06a'; q.textBaseline = 'alphabetic'; q.textAlign = 'left'; const serif = 'Georgia, "Times New Roman", "Noto Serif", serif', put = (t, s) => { q.font = `700 ${s}px ${serif}`; return q.measureText(t).width; }; let x = W; const parts = [['M', 48], ['ERDEKA', 38], [' ', 38], ['P', 48], ['ALACE', 38]], tot = parts.reduce((s, [t, z]) => s + put(t, z) + 1, 0), k = Math.min(1, W * 0.96 / tot); x = (W - tot * k) / 2; for (const [t, z] of parts) { const l = put(t, z * k); q.fillText(t, x, H * 0.8); x += l + k; } }), WHITE, 1.25);
      } else if (i === 1 || i === 3) { plain(g, a, b, LO, 4.6, white, 0, 0.92); g.box(P, a + 0.7, b - 0.7, 0.7, 3.4, 0, 0.1, pale, 'ftdlr'); panel(K, g, a + 0.95, b - 0.95, 0.95, 3.15, 0.115, [0, 0.3, 3, 1], glassB, 1); }
      else { plain(g, a, b, LO, 4.6, white, 0, 0.85); panel(K, g, a + 0.8, b - 0.8, GF, 3.0, 0.03, [0, 0.3, 4, 1], glassB, 0.8); g.box(P, a + 0.6, b - 0.6, 3.0, 3.2, 0, 0.12, blue, 'ftdlr'); }
      for (const x of [a + 2, b - 2]) panel(S, { face: (B, p, q, r, s, z, uv, col, k) => fan(B, [[p, r], [p, s], [q, s], [q, r]].map(([u, v]) => F.p(x0 + u, 4.585, FZ + v)), col, 2.6, [0, 0, 0, 0].map(() => [uv[0], uv[1]])) }, x - 0.6, x + 0.6, 2.4, 2.8, 0, blankUV(kit), C('#fff0d0')); // 天花板的燈
    }
    site.floor(x0, x1, FZ, ZF, F); site.seg(x0, FZ, x1, FZ, undefined, undefined, F); site.seg(x0, ZF, x0, FZ, undefined, undefined, F); site.seg(x1, FZ, x1, ZF, undefined, undefined, F);
    // 斜插的旗子（素面）
    [[1, '#f1f1ee'], [2, '#2f4c9c'], [3, '#d8b92c'], [4, '#b8323a']].forEach(([i, c]) => { const x = xs[i], a = G.p(x, 4.3, 0.1), b = G.p(x, 7.9, 1.9); G.box(n, x - 0.22, x + 0.22, 3.9, 4.5, 0.1, 0.3, steel, 'flrtd', 0); rod(n, a, b, 0.045, 0.035, steel, { seg: 5 }); const q = (t, d, y) => G.p(x + d, 4.3 + 3.6 * t - y, 0.1 + 1.8 * t), cl = paint(c, 1.35), L = [[[0.66, 0.03, 0], [0.66, 0.75, 0.85], [0.98, 0.85, 0.85], [0.98, 0.03, 0]], [[0.66, 0.75, 0.85], [0.66, 1.2, 1.25], [0.98, 1.4, 1.1], [0.98, 0.85, 0.85]]]; L.forEach((v, m) => { const w = v.map((t) => q(...t)); fan(np, w, cl, m ? 0.86 : 1); fan(np, w.reverse(), cl, m ? 0.8 : 0.72); }); });
  }
  // 一樓的店面：灰藍牆、上面一條深色橫窗、白色橫板、下面一扇一扇有淺綠石框的門
  const shops = (g, a, b, cs) => {
    plain(g, a, b, LO, B0, blue); for (let y = 0.8; y < 5; y += 0.8) panel(np, g, a, b, y, y + 0.05, 0.013, [0, 0, 1, 0.1], shade(blue, 0.72));
    for (const c of cs) { panel(K, g, c - 1.75, c + 1.75, 3.35, 4.75, 0.03, [0, 0.3, 3, 1], glassB, 0.8); g.box(P, c - 1.95, c + 1.95, 2.55, 3.3, 0, 0.12, white, 'ftdlr'); g.box(np, c - 1.2, c + 1.2, 0, 2.4, 0, 0.1, paint('#c9d3cc', 1.3), 'ftlr'); g.box(np, c - 0.95, c + 0.95, 0, 2.15, 0.1, 0.12, C('#5d7a70'), 'f', 0); panel(GL, g, c - 0.78, c + 0.78, 0.05, 2.0, 0.135, null, dark); }
  };
  shops(G, 0, X(X0), [X(3.4), X(11.7), X(18.9)]);
  plain(G, X(XE), f.w, LO, B0, white, 0, 0.9); for (let x = X(XE) + 0.8; x < f.w - 6; x += BAY) panel(GL, G, x, x + BAY - 1.6, 0.2, 3.4, 0.04, null, cave);
  for (const [a, b] of [[[-1.2, ZF], [X0, ZF]], [[XE, ZF], [85.2, ZF]], [[85.2, ZF], [85.2, -16.6]]]) site.seg(...a, ...b, undefined, undefined, F);

  // ================================================================ 左翼：L 形，圍著一個天井
  const EW = -5.0, EB = -9.2, ZB = -44.2;
  {
    const L = [[-1.2, ZF], [15.6, ZF], [15.6, -10.8], [7.3, -10.8], [7.3, ZB], [EW, ZB], [EW, -3.4], [-1.2, -3.4]];
    roof(L, LW - 0.9, LW, deck, 0.35, [1]); { const e = edge([X0, ZF - 1.3], [15.6, ZF - 1.3]); plain(e.G, 0, e.w, LW - 0.9, LW, white, 0, 0.8); flat(P, [[15.6, ZF], [X0, ZF], [X0, ZF - 1.3], [15.6, ZF - 1.3]], LW, white); }
    for (const [a, b] of [[L[6], L[7]], [L[7], L[0]]]) { const e = edge(a, b); plain(e.G, 0, e.w, LO, B1, blue); plain(e.G, 0, e.w, B1, LW); } // 角塔後面的凹角
    for (const [a, b] of [[L[2], L[3]], [L[3], L[4]]]) { const e = edge(a, b); plain(e.G, 0, e.w, 4, LW, white, 0, 0.85); if (e.w > 9) for (let i = 0; i < 3; i++) panel(GL, e.G, 1.5 + i * 2.6, 2.7 + i * 2.6, 9.6, 11.2, 0.03, null, dark); } { const e = edge([15.6, -13], [15.6, -10.8]); plain(e.G, 0, e.w, 4, LW); }
    flat(A, [[7.3, -10.8], [15.6, -10.8], [15.6, -20], [7.3, -20]], 4, cave); flat(A, [[7.3, -20], [12, -20], [12, ZB], [7.3, ZB]], 11, deck); { const e = edge([7.3, -20], [12, -20]); plain(e.G, 0, e.w, 4, 11, white, 0, 0.85); } { const e = edge([7.3, ZB + 0.35], [12, ZB + 0.35]); e.G.box(P, 0, e.w, 11, LW, -0.35, 0, white, 'ft'); }
    // 東北面：一格一格凸出來的窗框
    const e = edge([EW, -36], [EW, -3.4]), g = e.G, cs = Array.from({ length: 7 }, (_, i) => 3.2 + i * 4.65).filter((c) => c < e.w - 1.5);
    grid(g, 0, e.w, B1, CT, at(cs, 1.8), [W1, W2], { fh: 2.95, bar: true, sill: true, each: true, seed: 51 }); grid(g, 0, e.w, CT, LW, at(cs, 1.8), [W3], { fh: 2, sill: true, each: true, seed: 57 });
    mold(g, 0, e.w + 0.2, CT - 0.24); mold(g, 0, e.w + 0.2, LW - 0.22, 0.35); belt(np, g, 0, e.w, 14.75, 0.2, 0.14, white, 'ftd');
    bandOn(g, e.w, cs.filter((_, i) => i % 2 === 0), 2.2); shops(g, 0, e.w, cs.filter((_, i) => i % 2 === 0));
    const bayFrames = (gg, cc) => { for (const c of cc) { for (const s of [-1, 1]) gg.box(np, c + s * 1.28 - 0.32, c + s * 1.28 + 0.32, B1 + 0.05, 11.25, 0, 0.3, white, 'flr'); gg.box(np, c - 1.75, c + 1.75, 11.25, 11.5, 0, 0.42, white, 'ftdlr'); gg.box(np, c - 1.68, c + 1.68, 8.55, 8.75, 0, 0.36, white, 'ftdlr'); gg.box(np, c - 1.68, c + 1.68, W2[0] - 0.22, W2[0] - 0.04, 0, 0.36, white, 'ftdlr'); } };
    bayFrames(g, cs); bayFrames(G, leftC.slice(0, 4));
    site.seg(EW, -36, EW, -3.4, undefined, undefined, F);
  }
  { // 東角凸出來的一塊：樓上一欄窗，底下是灰藍柱子和柵門（通到後面停車樓）
    const R = [[EB, -36], [EW, -36], [EW, ZB], [EB, ZB]], H = 17.3; roof(R, H - 0.6, H);
    const e = edge([EB, ZB], [EB, -36]), g = e.G, w = e.w, c = 4.2; grid(g, 0, w, B1, CT, [[c - 0.95, c + 0.95]], [W1, W2], { fh: 2.95, bar: true, sill: true, each: true, seed: 61 }); grid(g, 0, w, CT, H, [[c - 0.85, c + 0.85]], [[13.0, 14.5]], { fh: 2, sill: true, each: true, seed: 67 });
    mold(g, -0.2, w + 0.2, CT - 0.24); mold(g, -0.25, w + 0.25, H - 0.22, 0.35); belt(np, g, 0, w, 15.5, 0.2, 0.14, white, 'ftdlr'); bandOn(g, w, [c], 2);
    for (const s of [-1, 1]) g.box(np, c + s * 1.35 - 0.35, c + s * 1.35 + 0.35, B1 + 0.05, 11.2, 0, 0.3, white, 'flr'); g.box(np, c - 1.85, c + 1.85, 11.2, 11.5, 0, 0.42, white, 'ftdlr'); g.box(np, c - 1.75, c + 1.75, 8.55, 8.75, 0, 0.36, white, 'ftdlr');
    { const k = edge([EB, -36], [EW, -36]); plain(k.G, 0, k.w, LO, B1, blue); plain(k.G, 0, k.w, B1, H); belt(np, k.G, 0, k.w, H - 0.22, 0.24, 0.3, white, 'ftd'); belt(np, k.G, 0, k.w, B0, 1, 0.1, blue, 'ftd'); }
    plain(g, 4.9, w, LO, B0, blue); for (let y = 0.8; y < 5; y += 0.8) panel(np, g, 4.9, w, y, y + 0.05, 0.013, [0, 0, 1, 0.1], shade(blue, 0.72));
    g.box(P, 0, 0.7, LO, B0, -0.7, 0, blue, 'flrb'); g.box(GL, 2.4, 4.9, LO, B0, -3, -3, cave, 'f', 0); { g.box(P, 4.9, 4.9, LO, B0, -3, 0, white, 'l'); g.box(P, 0, 4.9, B0 - 0.01, B0 - 0.01, -3, 0, soff, 'd'); g.box(site.K('floor'), 0, 4.9, 0.05, 0.05, -3, 0, C('#8c7a70'), 't'); }
    for (let i = 0; i <= 18; i++) { const x = 0.75 + i * 0.228; g.box(n, x - 0.02, x + 0.02, 0.1, 2.3, -0.12, -0.08, C('#5b6066'), 'flr', 0); } for (const y of [0.15, 2.25]) g.box(n, 0.7, 4.9, y, y + 0.07, -0.13, -0.07, C('#5b6066'), 'ftdb', 0);
    // 東南面：小窗、底下一排灰藍柱子
    const q = edge([12, ZB], [EB, ZB]), g2 = q.G, w2 = q.w; plain(g2, 0, w2, B0, H - 1.2); plain(g2, w2 - 4.2, w2, H - 1.2, H); mold(g2, 0, w2 + 0.2, CT - 0.24); belt(P, g2, 0, w2, B0, 1, 0.1, blue, 'ftd'); belt(np, g2, 0, w2 + 0.25, LW - 0.22, 0.24, 0.3, white, 'ftd');
    for (const [s, h] of [W1, W2, W3]) { for (const x of [3, w2 - 6.2]) panel(GL, g2, x - 0.55, x + 0.55, s, h, 0.03, null, dark); for (const x of [7.4, 9.4]) panel(GL, g2, x - 0.4, x + 0.4, s + 0.5, h - 0.2, 0.03, null, dark); }
    g2.box(GL, 0, w2 - 3, LO, B0, -2.4, -2.4, cave, 'f', 0); g2.box(P, 0, w2 - 3, B0 - 0.01, B0 - 0.01, -2.4, 0, soff, 'd'); for (let i = 0; i < 5; i++) { const x = 0.05 + i * 4.1; g2.box(P, x, x + 0.7, LO, B0, -0.7, 0, blue, 'flr'); }
    site.solid(EB, EW, ZB, -36, undefined, undefined, F);
  }
  { // 北角的圓柱小角塔：灰藍底、白身，每層一圈小窗和線腳，矮圓頂
    const cx = -3.7, cz = -2.4, r = 2.45, c = (r0, r1, y0, y1, col, o) => cyl(P, F, cx, cz, r0, r1, y0, y1, col, { seg: 16, ...o }); c(r, r, LO, B0, blue); c(r + 0.12, r + 0.12, B0, B1, blue, { top: true, bottom: true }); c(r, r, B1, 22.6, white);
    for (const y of [8.85, 12.1, 15.3, 18.7]) cyl(np, F, cx, cz, r + 0.14, r + 0.14, y, y + 0.3, white, { seg: 16, top: true, bottom: true }); c(r + 0.22, r + 0.22, 21.9, 22.6, white, { top: true, bottom: true });
    lathe(A, F, cx, cz, [[r - 0.05, 22.6], [r * 0.85, 23.35], [r * 0.5, 23.95], [0.02, 24.2]], C('#8d8f90'), { seg: 16 });
    for (const [s, h] of [[2.8, 4.4], [6.7, 8.1], [9.6, 11.2], [12.9, 14.4], [16.3, 17.7]]) for (let i = 0; i < 6; i++) { const a = 0.15 + Math.PI * (0.22 + i * 0.262), ca = Math.cos(a), sa = Math.sin(a), g = new Frame(F.p(cx, 0, cz)[0], F.p(cx, 0, cz)[2], F.tx * sa - F.nx * ca, F.tz * sa - F.nz * ca, F.tx * ca + F.nx * sa, F.tz * ca + F.nz * sa); panel(GL, g, -0.36, 0.36, s, h, r + 0.02, null, dark); }
    site.post(cx, cz, r, F);
    site.seg(-1.2, ZF, cx, cz, undefined, undefined, F); site.seg(EW, -3.4, cx, cz, undefined, undefined, F);   // 角塔兩邊的牆接到塔心，中間不要留縫
  }

  // ================================================================ 後面的停車樓：一層一層白色護牆、中間黑的空隙
  {
    const TOP = 27.2, FHp = 3.15, PZ = -44.25, decks = (g, w, m, y0) => { for (let j = 0; j < 7; j++) { const t = TOP - j * FHp; if (t < y0) break; g.box(P, 0, w, t - 1.35, t, -0.3, 0, white, 'fd'); } plain(g, 0, w, y0, TOP - 0.7, cave, -1.6, 1, GL); for (let i = 0; i <= m; i++) { const x = Math.max(0.03, Math.min(w - 0.58, w * i / m)); g.box(P, x, x + 0.55, y0, TOP - 0.7, -0.9, -0.25, pale, 'flr'); } };
    const XP = 88.8, s = edge([XP, PZ], [12, PZ]); decks(s.G, s.w, 11, LO); s.G.box(P, 0, s.w, 7.4, 7.4, -1.6, 0, white, 'd');
    { const e = edge([12, PZ], [12, -20]); decks(e.G, e.w, 3, 11); const k = edge([12, -20], [TX - TW, -20]); plain(k.G, 0, k.w, 4, TOP); for (let j = 0; j < 4; j++) panel(GL, k.G, 0.7, 4.2, 16.6 + j * 2.6, 17.7 + j * 2.6, 0.03, null, dark); }
    const D = [[12, -20], [TX + TW, -20], [TX + TW, -17], [XP, -17], [XP, PZ], [12, PZ]]; flat(A, inset(D, 0.3), TOP - 0.7, deck);
    for (const [a, b] of [[5, 0], [4, 5]]) { const i = inset(D, 0.3), e = edge(i[b], i[a]); plain(e.G, 0, e.w, TOP - 0.7, TOP, white, 0, 0.8); fan(P, [D[a], D[b], i[b], i[a]].map((p) => F.p(p[0], TOP, p[1])), white); }
    F.box(Q, 12.8, 22, TOP - 0.7, TOP + 1.8, -42.5, -41.9, C('#8e3531'), 'fblrt', 0); F.box(Q, 14.6, 17.6, TOP - 0.7, TOP + 1.3, -38, -26, C('#a8a288'), 'fblrt', 0); for (let i = 0; i < 4; i++) cyl(n, F, 16.1, -27.8 - i * 2.8, 1.1, 1.1, TOP + 1.3, TOP + 1.6, C('#3c3f3c'), { seg: 8, m: 0, top: true });
    { const e = edge([12.1, PZ + 0.1], [12.1, -20.1]); e.G.box(n, 0, e.w, TOP, TOP + 1.3, -0.05, 0, C('#34383d'), 'fbt', 0); }
    site.seg(12, ZB, 88.8, ZB, undefined, undefined, F); site.seg(EB, ZB, 12, ZB, undefined, undefined, F);
    // 右翼後面：灰色露台、游泳池那一塊
    const V = rect(X1, 85.2, -17, -2.4), e1 = edge(V[0], V[1]); plain(e1.G, 0, e1.w, LW - 1, 19.6); flat(A, V, 19, deckL); fan(P, [V[0], V[1], [85.2, -2.7], [X1, -2.7]].map((p) => F.p(p[0], 19.6, p[1])), white); { const e = edge([85.2, -2.7], [X1, -2.7]); plain(e.G, 0, e.w, 19, 19.6, white, 0, 0.8); }
    flat(A, [[X1, ZF], [85.2, ZF], [85.2, -2.4], [X1, -2.4]], LW - 0.02, pale); const sw = edge([85.2, ZF], [85.2, -17]); plain(sw.G, 0, sw.w, LO, LW); plain(sw.G, 2.05, sw.w, LW, 19.6);
    const V2 = rect(68, XP, PZ, -17), HP = 29.6; { const e = edge(V2[0], V2[1]); plain(e.G, 0, e.w, 15, HP); plain(e.G, 17.2, e.w, LO, 15); for (let j = 0; j < 3; j++) for (const x of [9, 14]) panel(GL, e.G, x, x + 4, 21 + j * 2.8, 22.2 + j * 2.8, 0.03, null, dark); const g = edge([TX + TW, -17], [68, -17]); plain(g.G, 0, g.w, 15, TOP); fan(P, [[TX + TW, -17], [68, -17], [68, -17.3], [TX + TW, -17.3]].map((p) => F.p(p[0], TOP, p[1])), white); }
    { const e = edge(V2[1], V2[2]); decks(e.G, e.w, 3, LO); plain(e.G, 0, e.w, TOP, HP); const b = edge(V2[2], V2[3]), l = edge(V2[3], V2[0]); plain(b.G, 0, b.w, TOP, HP); plain(l.G, 0, l.w, TOP - 0.7, HP); }
    roof(V2, HP - 0.8, HP, C('#b8a68c')); flat(A, [[69.5, -19], [75, -19], [75, -24], [78, -26], [78, -31], [69.5, -31]], HP - 0.72, C('#36b3cf'), 1.2); F.box(Q, 80, 87, HP - 0.8, HP + 1.6, -36, -26, C('#7a4a38'), 'fblrt', 0);
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
let blank = null;
const blankUV = (kit) => { if (!blank || blank.kit !== kit) { blank = { kit, uv: kit.art(8, 8, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); }) }; } return blank.uv; };
