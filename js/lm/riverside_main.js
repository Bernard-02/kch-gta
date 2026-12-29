// Riverside Majestic 酒店主樓＋Riverside Shopping Complex 裙樓（Jalan Tunku Abdul Rahman，Riverbank Suites 對面；西邊緊鄰 Astana Wing）：
// 白色高樓架在裙樓上面（底下看得到深色的底和大方柱），南北兩面是一格一格凹進去的寬窗，兩端是藍玻璃＋深藍樓板帶、頂上彎進屋頂，東端中間一條白色直帶、一排小窗。
// 前面是折面的白色裙樓：兩條金色花紋腰帶夾著藍色立體字 RIVERSIDE MAJESTIC，下面一排玻璃、一排深藍板，最底下凹進去是車道門廳；右邊接深色玻璃盒子（白頂上寫 Riverside Shopping Complex）。
// 後面（南）是素白的商場，屋頂有網球場；西邊是停車樓。牆上原本的商店廣告、商標都留素面。
// 參考：/home/claude/refs/landmarks/riverside_main_sv1.jpg（驗收角度）、sv2、sv3、sat，wisma_hasil_sv1.jpg、wisma_bukit_mata_sv1.jpg（南面、東端的全貌）
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 高樓東北角，x 沿高樓往西、z 往北（馬路）。尺寸是用 sv1、sv2 兩個已知位置的相機交會量出來的。
import { C, WHITE, paint, shade, wall, panel, cyl, rod, fan, lathe, Frame } from '../lmkit.js';
const THREE = window.THREE;

// ---------------------------------------------------------------- 立體字（有襯線的大寫）：[字寬, 筆畫, 襯線的位置]。筆畫 = [粗細 0～1（不給 = 看方向：直的粗、橫的細）, 點…]
const arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const GLYPH = {
  R: [0.78, [[1, [0.18, 0], [0.18, 1]], [null, [0.18, 0.96], [0.36, 0.96], ...arc(0.38, 0.73, 0.21, 0.23, 60, -60, 4), [0.34, 0.5], [0.18, 0.5]], [0.95, [0.36, 0.52], [0.68, 0]]], [[0.18, 0], [0.18, 1], [0.7, 0]]],
  I: [0.36, [[1, [0.18, 0], [0.18, 1]]], [[0.18, 0], [0.18, 1]]],
  V: [0.76, [[1, [0.12, 1], [0.39, 0.02]], [0, [0.39, 0.02], [0.66, 1]]], [[0.12, 1], [0.66, 1]]],
  E: [0.68, [[1, [0.18, 0], [0.18, 1]], [0, [0.1, 0.965], [0.58, 0.965]], [0, [0.2, 0.52], [0.46, 0.52]], [0, [0.1, 0.035], [0.62, 0.035]], [0.2, [0.58, 0.8], [0.58, 1]], [0.2, [0.62, 0], [0.62, 0.23]]], []],
  S: [0.6, [[null, [0.5, 0.78], ...arc(0.3, 0.76, 0.2, 0.21, 45, 230, 4), ...arc(0.3, 0.25, 0.23, 0.22, 50, -130, 5), [0.07, 0.24]]], []],
  D: [0.84, [[1, [0.18, 0], [0.18, 1]], [null, [0.1, 0.965], [0.36, 0.965], ...arc(0.4, 0.5, 0.34, 0.45, 62, -62, 5), [0.36, 0.035], [0.1, 0.035]]], []],
  M: [1.0, [[0.15, [0.16, 0], [0.16, 1]], [1, [0.18, 1], [0.48, 0.05]], [0, [0.48, 0.05], [0.8, 1]], [1, [0.82, 0], [0.82, 1]]], [[0.16, 0], [0.12, 1], [0.82, 0], [0.86, 1]]],
  A: [0.78, [[0, [0.12, 0], [0.39, 1]], [1, [0.39, 1], [0.66, 0]], [0, [0.22, 0.32], [0.56, 0.32]]], [[0.12, 0], [0.66, 0]]],
  J: [0.5, [[1, [0.3, 1], [0.3, 0.05]], [0.5, [0.3, 0.08], [0.2, -0.14], [0.03, -0.14]]], [[0.3, 1]]],
  T: [0.72, [[1, [0.36, 0], [0.36, 1]], [0, [0.06, 0.965], [0.66, 0.965]], [0.2, [0.07, 0.78], [0.07, 1]], [0.2, [0.65, 0.78], [0.65, 1]]], [[0.36, 0]]],
  C: [0.8, [[null, [0.68, 0.74], ...arc(0.42, 0.5, 0.33, 0.47, 42, 318, 7), [0.7, 0.24]]], []], ' ': [0.34, [], []],
};

export default function build(site, kit) {
  const P = site.K('lwall'), CU = site.K('curtain'), GL = site.K('glass'), A = site.K('awn'), Q = site.K('prop'), S = site.K('lsign');
  const np = site.N('lwall'), n = site.N('prop'), ng = site.N('glass'), na = site.N('awn'), ns = site.N('lsign');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大 = 素面的油漆牆（大片白牆才不會像大理石）
  const white = paint('#f4f6f9'), pale = paint('#dfe2e6'), beige = paint('#b9a58c', 1.35), wood = paint('#94765a', 1.25);
  const blue = C('#5686b6'), sky = C('#7ba3c4'), pane = C('#4a78ae'), navy = C('#27398c'), tile = C('#2344a4'), teal = C('#7fa6a8'), teal2 = C('#6e989c'), brown = C('#6b5a4d'), dark = C('#23282d'), cave = C('#3a3f45'), mull = C('#dfe3e4'), steel = C('#b9bdbf'), gold = C('#c8a95c'), letter = C('#3248b8');
  const roofC = C('#a9aaa8'), roofR = C('#8a5648'), deckC = C('#bdb6a8'), leafs = ['#4e7d38', '#5d8c3f', '#3f6d33', '#6f9a48'].map(C);
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 座標
  const O = [292.05, -200.43], U = [-0.97656, 0.21525];                       // 資料座標：高樓東北角、往西的方向
  const F = new Frame(O[0], -O[1], U[0], -U[1], U[1], U[0]);
  // ---- 高度
  const LO = -1, DK = 1.1, OPEN = 3.35, YN = 4.85, YG = 6.9, YW = 12.6, YR = 14.2, PAR = 17.0, DECK = 15.9;  // 裙樓：平台地面（第 36 版：前面是架高的停車平台，majestic_front.js）、門廳口、深藍板、玻璃、白牆、長縫、欄板
  const MD = 18.9, MT = 21.2, WT = 17.4, BC0 = 3.3, BC1 = 4.35;                                                          // 商場屋頂、女兒牆；停車樓；酒店門口的藍色雨遮
  const TB = 22.4, FH = 2.95, NF = 15, YS = TB + 2.0, YC = YS + FH * (NF - 1) + 2.0, R = 4, TT = YC + R, TP = TT + 0.5; // 高樓：底、層高、層數、玻璃圓角、頂
  const L = 48, DP = 19.5, XE = 7.3, XW = 41;

  // ---- 小工具
  const edge = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, a, b, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz), at: (x, z = 0) => [a[0] + tx * x + nx * z, a[1] + tz * x + nz * z] };
  };
  const plain = (G, x0, x1, y0, y1, col = white, z = 0, k = 1, B = P) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const flat = (B, poly, y, col, k = 1, down = false, m = 3) => { // 任意多邊形的水平面（預設朝上）
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const q = t.map((i) => poly[i]); if ((area(q) > 0) !== down) q.reverse();
      fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k, q.map((p) => [p[0] / m, p[1] / m]));
    }
  };
  // 折線往外平移（d 負的 = 往裡）；closed = 封閉的多邊形
  const off = (ps, d, closed) => ps.map((p, i) => {
    const m = ps.length, a = closed ? ps[(i + m - 1) % m] : ps[Math.max(0, i - 1)], b = closed ? ps[(i + 1) % m] : ps[Math.min(m - 1, i + 1)], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return l < 1e-6 ? null : [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; };
    const n0 = nr(a, p) || nr(p, b), n1 = nr(p, b) || n0, k = 1 + n0[0] * n1[0] + n0[1] * n1[1]; return [p[0] + (n0[0] + n1[0]) / k * d, p[1] + (n0[1] + n1[1]) / k * d];
  });
  const strip = (ps, f) => { let s = 0; for (let i = 0; i < ps.length - 1; i++) { const e = edge(ps[i], ps[i + 1]); f(e.G, e.w, i, s, e); s += e.w; } };
  const walls = (B, ps, y0, y1, col, k = 1) => strip(ps, (G, w) => plain(G, 0, w, y0, y1, col, 0, k, B));
  const ledge = (B, out, inn, y, col, k = 1, down = false) => { for (let i = 0; i < out.length - 1; i++) { const q = [out[i], out[i + 1], inn[i + 1], inn[i]]; if (down) q.reverse(); fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k); } };
  // 平屋頂＋女兒牆（壓頂、朝裡的那一面）。多邊形的順序：東北 → 西北 → 西南 → 東南
  const roof = (poly, deck, top, col = roofC, skip = []) => {
    const r = off(poly, -0.35, true); flat(A, r, deck, col);
    poly.forEach((a, i) => { if (skip.includes(i)) return; const j = (i + 1) % poly.length; fan(P, [a, poly[j], r[j], r[i]].map((p) => F.p(p[0], top, p[1])), white); const e = edge(r[j], r[i]); plain(e.G, 0, e.w, deck, top, white, 0, 0.85); });
  };
  const glz = (G, x0, x1, y0, y1, z, col, k, m, B = CU) => panel(B, G, x0, x1, y0, y1, z, [0, 0.28, m, 1], col, k);

  // ---- 立體字：正面永遠畫、厚度只在近處畫。G 只要有 p(x, y, z)（可以是彎的牆）
  const word = (G, text, cx, y, h, z0, z1, col, sx = 1) => { // sx：左右拉寬
    const W = [...text].reduce((s, c) => s + GLYPH[c][0], 0) * h * sx; let x = cx - W / 2;
    for (const ch of text) {
      const [gw, st, sf] = GLYPH[ch];
      for (const [wt, ...ps] of st) {
        const q = ps.map(([a, b]) => [x + a * h * sx, y + b * h]), m = q.length, dir = (i, j) => { const l = Math.hypot(q[j][0] - q[i][0], q[j][1] - q[i][1]) || 1; return [(q[j][0] - q[i][0]) / l, (q[j][1] - q[i][1]) / l]; };
        const V = q.map((p, i) => { const a = dir(Math.max(0, i - 1), Math.max(1, i)), b = dir(Math.min(m - 2, i), Math.min(m - 1, i + 1)), vx = a[0] + b[0], vy = a[1] + b[1], l = Math.hypot(vx, vy) || 1, t = (0.019 + 0.045 * (wt ?? Math.abs(vy / l) ** 1.5)) * h; return [[p[0] + vy / l * t, p[1] - vx / l * t], [p[0] - vy / l * t, p[1] + vx / l * t]]; }); // [右邊, 左邊]
        for (let i = 0; i < m - 1; i++) {
          const [a, b] = V[i], [c, d] = V[i + 1], f = (p, z) => G.p(p[0], p[1], z);
          fan(GL, [f(a, z1), f(c, z1), f(d, z1), f(b, z1)], col); fan(n, [f(a, z0), f(c, z0), f(c, z1), f(a, z1)], col, 0.55); fan(n, [f(d, z0), f(b, z0), f(b, z1), f(d, z1)], col, 0.8);
        }
      }
      for (const [a, b] of sf) { const px = x + a * h * sx, py = y + (b ? 1 - 0.038 : 0) * h; fan(GL, [[-0.13, 0], [0.13, 0], [0.13, 0.038], [-0.13, 0.038]].map(([u, v]) => G.p(px + u * h * sx, py + v * h, z1 + 0.012)), col); }
      x += gw * h * sx;
    }
  };

  // ---- 圖：上面一條金色花紋（橫向 16 個一樣的圖案，可以一直接下去），下面是商場的字
  const AW = 640, AH = 112, BH = 46, PN = 16;
  const art = kit.art(AW, AH, (g) => {
    const p = AW / PN; g.fillStyle = '#efe7d2'; g.fillRect(0, 0, AW, BH + 2);
    g.strokeStyle = '#b8985a'; g.fillStyle = '#c4a566'; g.fillRect(0, 0, AW, 5); g.fillRect(0, BH - 5, AW, 5);
    const c = BH / 2, r = c - 6;
    for (let i = -1; i <= PN; i++) { // 菱形套菱形，兩兩之間一個小圓
      const x = p * (i + 0.5), dia = (a, b) => { g.beginPath(); g.moveTo(x, c - b); g.lineTo(x + a, c); g.lineTo(x, c + b); g.lineTo(x - a, c); g.closePath(); };
      g.lineWidth = 2.6; dia(p * 0.5, r); g.stroke(); g.lineWidth = 2; dia(p * 0.27, r * 0.55); g.stroke(); dia(p * 0.1, r * 0.2); g.fill();
      for (const s of [-1, 1]) { g.beginPath(); g.arc(x + p / 2, c + s * r * 0.95, 5, 0, 7); g.stroke(); }
      g.beginPath(); g.moveTo(x + p / 2 - 5, c); g.lineTo(x + p / 2 + 5, c); g.stroke();
    }
    g.fillStyle = '#f3f5f7'; g.fillRect(0, BH + 2, AW, AH); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const put = (t, font, y, w) => { g.font = font; const k = Math.min(1.5, w / g.measureText(t).width); g.save(); g.translate(AW / 2, y); g.scale(k, 1); g.fillStyle = 'rgba(60,66,80,0.35)'; g.fillText(t, 1.5, 1.5); g.fillStyle = '#1f2a4d'; g.fillText(t, 0, 0); g.restore(); };
    put('Riverside', '700 46px "Barlow Condensed", "Arial Narrow", Arial, sans-serif', BH + 38, 250); put('shopping complex', '700 22px "Barlow Condensed", "Arial Narrow", Arial, sans-serif', BH + 60, 235);
  });
  const au = (x) => art[0] + (art[2] - art[0]) * x / AW, av = (y) => art[3] - (art[3] - art[1]) * y / AH;
  const uvBelt = (cnt) => [au(1), av(BH - 0.5), au(1 + (AW / PN) * cnt), av(0.5)], uvText = [au(170), av(AH - 1), au(470), av(BH + 3)], blank = [au(20), av(AH - 20), au(20.1), av(AH - 20.1)];
  const signK = { r: 1.3, g: 1.31, b: 1.33 };

  // ================================================================ 高樓
  const YH = TB + 2.1; // 第一排窗的窗台
  const bands = (G, x0, x1, m, seed) => { // 藍玻璃＋深藍樓板帶
    plain(G, x0, x1, TB, YS, navy, 0, 1, GL); panel(ng, G, x0, x1, TB + 0.98, TB + 1.03, 0.012, null, C('#7f93cf'));
    for (let j = 0; j < NF; j++) { const y = YS + FH * j; glz(G, x0, x1, y, y + 2.0, 0, j % 4 === 1 ? sky : blue, 0.85 + 0.3 * rnd(seed, j), m); if (j < NF - 1) plain(G, x0, x1, y + 2.0, y + FH, navy, 0, 0.9 + 0.2 * rnd(j, seed), GL); }
  };
  const grid = (G, a, b) => { // 白色格子窗：直的牆墩＋每層一道窗間牆，玻璃退在後面
    const mg = 1.6, pw = 1.5, ww = (b - a - mg * 2 - pw * 3) / 4, Z = -0.8, xs = [0, 1, 2, 3].map((i) => a + mg + i * (ww + pw)), YT = YH + FH * (NF - 2) + 2.05;
    plain(G, a, b, TB, YH); G.box(P, a + mg, b - mg, YH, YH, Z, 0, white, 't');
    for (let i = 0; i <= 4; i++) G.box(P, i ? xs[i - 1] + ww : a, i < 4 ? xs[i] : b, YH, YT, Z, 0, white, i === 0 ? 'fr' : i === 4 ? 'fl' : 'flr');
    xs.forEach((x, i) => {
      for (let j = 0; j < NF - 1; j++) {
        const y = YH + FH * j; glz(G, x, x + ww, y, y + 2.05, Z, rnd(i + a, j) > 0.72 ? sky : pane, 0.95 + 0.45 * rnd(i, j + a), 4);
        panel(Q, G, x + ww / 2 - 0.07, x + ww / 2 + 0.07, y, y + 2.05, Z + 0.06, null, mull); panel(n, G, x, x + ww, y + 0.5, y + 0.57, Z + 0.04, null, mull);
        if (j < NF - 2) G.box(P, x, x + ww, y + 2.05, y + FH, Z, 0, white, 'ftd');
      }
    });
    fan(P, [G.p(a + mg, YT, Z), G.p(b - mg, YT, Z), G.p(b - mg, YT, 0), G.p(a + mg, YT, 0)], white, 0.55);
    // 最上面一排：每格兩個小方窗；再上面是一大片素牆
    const y = YT + 0.85, hs = xs.flatMap((x) => [0.62, ww - 2.62].map((d) => ({ x0: x + d, x1: x + d + 2, y0: y, y1: y + 1.7 })));
    wall(P, G, a, b, YT, y + 2.2, hs, white, { depth: 0.5 }); hs.forEach((h, i) => glz(G, h.x0, h.x1, h.y0, h.y1, -0.48, i % 3 ? pane : sky, 0.9, 2)); plain(G, a, b, y + 2.2, TP);
  };
  const vault = (G, x0, x1, m) => { const N = 5; for (let i = 0; i < N; i++) { const [a, b] = [i, i + 1].map((k) => k / N * Math.PI / 2), p = (x, t) => G.p(x, YC + R * Math.sin(t), -R + R * Math.cos(t)); fan(CU, [p(x0, a), p(x1, a), p(x1, b), p(x0, b)], sky, 1 + 0.05 * i, [[0, 0.28], [m, 0.28], [m, 1], [0, 1]]); } }; // 玻璃彎進屋頂
  const curve = Array.from({ length: 6 }, (_, i) => { const a = i / 5 * Math.PI / 2; return [-R + R * Math.cos(a), YC + R * Math.sin(a)]; }); // [z, y]
  const NO = edge([0, 0], [L, 0]), SO = edge([L, -DP], [0, -DP]);
  for (const [e, a, b] of [[NO, XE, XW], [SO, L - XW, L - XE]]) {
    const G = e.G; bands(G, 0, a, 5, a); bands(G, b, L, 5, b); grid(G, a, b); vault(G, 0, a, 5); vault(G, b, L, 5);
    for (const [x, s] of [[a, 1], [b, -1]]) { const q = [[0, TP], [-R, TP], ...curve.slice().reverse()].map(([z, y]) => G.p(x, y, z)); fan(P, s > 0 ? q : [q[0], ...q.slice(1).reverse()], white, 0.92); G.box(Q, x - 0.09, x + 0.09, TB, YC, 0, 0.07, C('#6f7f95'), 'flr', 0); }
  }
  for (const [e, front] of [[edge([0, -DP], [0, 0]), true], [edge([L, 0], [L, -DP]), false]]) { // 東端、西端
    const G = e.G, a = 6.6, b = 12.9, c = DP / 2;
    bands(G, 0, a, 4, 3); bands(G, b, DP, 4, 8); plain(G, a, b, TB, YS);
    for (let j = 0; j < NF; j++) {
      const y = YS + FH * j, h = { x0: c - 0.85, x1: c + 0.85, y0: y + 0.3, y1: y + 1.75 };
      if (front) { wall(P, G, a, b, y, j < NF - 1 ? y + FH : YC, [h], white, { depth: 0.25 }); glz(G, h.x0, h.x1, h.y0, h.y1, -0.23, blue, 0.95, 2); } else { plain(G, a, b, y, j < NF - 1 ? y + FH : YC); glz(G, h.x0, h.x1, h.y0, h.y1, 0.04, blue, 0.8, 2); }
    }
    const pf = [[0, YC], [DP, YC], ...curve.slice(1).map(([z, y]) => [DP + z, y]), ...curve.slice(1).reverse().map(([z, y]) => [-z, y])]; fan(P, pf.map(([x, y]) => G.p(x, y, 0)), white); // 頂上白色那一塊，兩肩是圓的
    for (const x of [a, b]) G.box(P, x - 0.12, x + 0.12, TB, YC, 0, 0.1, white, 'flr');
  }
  { // 屋頂
    for (const [x0, x1] of [[0, XE], [XW, L]]) flat(A, [[x0, -R], [x1, -R], [x1, -DP + R], [x0, -DP + R]], TT, C('#d5d7d8'));
    roof([[XE, 0], [XW, 0], [XW, -DP], [XE, -DP]], TT - 0.7, TP);
    for (const [a, b] of [[[XE, -DP + R], [XE, -R]], [[XW, -R], [XW, -DP + R]]]) { const e = edge(a, b); plain(e.G, 0, e.w, TT, TP); }
    F.box(P, 13, 26, TT - 0.7, TT + 1.6, -13.5, -6.5, pale); for (let i = 0; i < 3; i++) F.box(Q, 29 + i * 3.4, 31.4 + i * 3.4, TT - 0.7, TT + 0.9, -12, -8, steel, 'fblrt', 0);
  }
  flat(P, [[0, 0], [L, 0], [L, -DP], [0, -DP]], TB, paint('#8f949b', 1.2), 0.6, true);
  // 南面頂上的字（兩行）
  word(SO.G, 'RIVERSIDE', L / 2 - 2, TB + 47.75, 1.7, 0, 0.25, letter, 1.25); word(SO.G, 'MAJESTIC', L / 2 - 2, TB + 45.75, 1.7, 0, 0.25, letter, 1.25);

  // ================================================================ 前面的裙樓：白色折面 K0 → K1 → C0，玻璃盒子 C0 → V7 → V8
  const bow = (a, b, m, d) => Array.from({ length: m + 1 }, (_, i) => { const t = i / m, w = Math.hypot(b[0] - a[0], b[1] - a[1]), h = 4 * d * t * (1 - t); return [a[0] + (b[0] - a[0]) * t - (b[1] - a[1]) / w * h, a[1] + (b[1] - a[1]) * t + (b[0] - a[0]) / w * h]; });
  const K0 = [10.2, -7], K1 = [23.1, 9.45], V7 = [42.3, 15.3], V8 = [57.7, 16.6], V9 = [62.4, 11.1], C0 = [K1[0] + (V7[0] - K1[0]) * 0.4, K1[1] + (V7[1] - K1[1]) * 0.4];
  const PA = bow(K0, K1, 4, 0.45), PW = [...PA, C0], PC = [C0, V7], PD = [V7, V8], RIM = [K0, K1, V7, V8];
  const bend = (ps) => { const cum = [0]; ps.forEach((p, i) => { if (i) cum.push(cum[i - 1] + Math.hypot(p[0] - ps[i - 1][0], p[1] - ps[i - 1][1])); }); const one = off(ps, 1); return { w: cum[cum.length - 1], p: (x, y, z) => { let i = 0; while (i < ps.length - 2 && x > cum[i + 1]) i++; const t = (x - cum[i]) / (cum[i + 1] - cum[i]), m = (k) => (ps[i][k] + (one[i][k] - ps[i][k]) * z) * (1 - t) + (ps[i + 1][k] + (one[i + 1][k] - ps[i + 1][k]) * z) * t; return F.p(m(0), y, m(1)); } }; };
  {
    walls(GL, PW, OPEN, YN, tile, 1);                                           // 深藍板
    strip(PW, (G, w, i) => { const m = Math.max(2, Math.round(w / 1.45)); glz(G, 0, w, YN, YG, 0, i > 3 ? teal2 : teal, 0.92 + 0.2 * rnd(i, 4), m); for (let q = 0; q <= m; q += 2) { const x = Math.min(w - 0.03, Math.max(0.03, w * q / m)); G.box(ng, x - 0.035, x + 0.035, OPEN, YG, 0, 0.07, C('#5c656d'), 'flr', 0); } G.box(ng, 0, w, YN - 0.05, YN + 0.06, 0, 0.08, C('#5c656d'), 'ftd', 0); });
    const o1 = off(PW, 0.16), RC = off(PW, -1.3), o2 = off(PW, 0.42);
    walls(P, o1, YG, YW, white); ledge(P, o1, PW, YG, white, 0.6, true); ledge(P, o1, RC, YW, white); // 白牆
    strip(RC, (G, w, i) => glz(G, 0, w, YW, YR, 0, C('#4f86c6'), 1 + 0.2 * rnd(i, 7), Math.round(w / 1.3)));  // 上面那道長縫裡的窗
    walls(P, o2, YR, PAR, white); ledge(P, o2, RC, YR, white, 0.55, true);       // 欄板
    const o3 = off(PW, 0.1); ledge(P, o2, o3, PAR, white); strip(o3.slice().reverse(), (G, w) => plain(G, 0, w, DECK, PAR, white, 0, 0.85));
    // 兩條金色花紋腰帶
    for (const y of [7.75, 11.0]) { strip(off(PW, 0.2), (G, w) => { const c = Math.max(1, Math.round(w / 0.68)); panel(S, G, 0, w, y, y + 0.78, 0, uvBelt(c), { r: 1.12, g: 1.1, b: 1.04 }); for (const [a, b] of [[y - 0.05, y + 0.05], [y + 0.73, y + 0.83]]) G.box(np, 0, w, a, b, -0.04, 0.05, paint('#d9bd80', 1.2), 'ftd', 3); }); }
    word(bend(PA), 'RIVERSIDE MAJESTIC', 10.9, 8.95, 1.62, 0.17, 0.34, letter);
    // 左端收尾
    { const e = edge([K0[0] - 0.6, K0[1] - 0.6], o1[0]); plain(e.G, 0, e.w, YG, YW, white, 0, 0.9); const f = edge([K0[0] - 0.6, K0[1] - 0.6], o2[0]); plain(f.G, 0, f.w, YR, PAR, white, 0, 0.9); const m = PW.length - 1; for (const [p, q] of [[o2[0], RC[0]], [RC[m], o2[m]]]) { const g = edge(p, q); plain(g.G, 0, g.w, YW, YR, white, 0, 0.8); } for (const [p, y0, y1] of [[o1[m], YG, YW], [o2[m], YR, PAR]]) { const g = edge(p, off(PW, -0.3)[m]); plain(g.G, 0, g.w, y0, y1, white, 0, 0.9); } }
  }
  { // 玻璃盒子：左半是咖啡色玻璃夾深藍帶，右半是整片藍綠玻璃
    const rows = [[OPEN, YN, 1], [YN, 7.3, 0], [7.3, 8.65, 1], [8.65, 11, 0], [11, 12.3, 1], [12.3, 14.8, 0]], top = [C0, V7, V8], ot = off(top, 0.15);
    for (const [ps, cs, th, m] of [[PC, [C('#4f86b4'), navy], 0, 8], [PD, [C('#6a9db8'), navy], 0, 16]]) strip(ps, (G, w) => {
      rows.forEach(([a, b, d], j) => { const lo = d && j ? a + th : a, hi = d && j ? b - th : b, a1 = !d && j > 1 ? a - th : a, b1 = !d && j < 5 ? b + (j > 0 ? th : 0) : b; if (d) plain(G, 0, w, lo, hi, cs[1], 0, 0.9 + 0.15 * rnd(j, m), GL); else for (let q = 0; q < m; q++) glz(G, w * q / m, w * (q + 1) / m, a1, b1, 0, cs[0], 0.85 + 0.35 * rnd(q + m, j), 1); });
      for (let q = 1; q < m; q++) G.box(ng, w * q / m - 0.035, w * q / m + 0.035, OPEN, 14.8, 0, 0.06, C('#4d555c'), 'flr', 0);
    });
    strip(PD, (G) => { // 玻璃面上的大圓窗：外圈灰綠、裡面亮藍，窗框的直線照樣穿過去
      const cx = 8.0, cy = 8.95, ro = 3.85, ri = 2.5, m = 40, at = (a, r, z) => G.p(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z);
      for (let i = 0; i < m; i++) { const a = i / m * Math.PI * 2, b = (i + 1) / m * Math.PI * 2; fan(GL, [at(a, ri, 0.09), at(a, ro, 0.09), at(b, ro, 0.09), at(b, ri, 0.09)], C('#7d9c98'), 0.95); fan(ng, [at(a, ro, 0.105), at(a, ro + 0.09, 0.105), at(b, ro + 0.09, 0.105), at(b, ro, 0.105)], mull, 0.9); fan(ng, [at(a, ri - 0.05, 0.105), at(a, ri + 0.03, 0.105), at(b, ri + 0.03, 0.105), at(b, ri - 0.05, 0.105)], mull, 0.8); }
      fan(GL, Array.from({ length: m }, (_, i) => at(i / m * Math.PI * 2, ri, 0.075)), C('#79b6dc'), 1.15);
      const w = Math.hypot(PD[1][0] - PD[0][0], PD[1][1] - PD[0][1]); for (let q = 1; q < 16; q++) { const x = w * q / 16, d = Math.abs(x - cx); if (d < ro) { const h = Math.sqrt(ro * ro - d * d); panel(ng, G, x - 0.03, x + 0.03, cy - h, cy + h, 0.12, null, C('#4d555c')); } }
      for (const y of [7.3, 11]) { const h = Math.sqrt(ro * ro - (y - cy) ** 2); panel(ng, G, cx - h, cx + h, y - 0.025, y + 0.025, 0.121, null, C('#4d555c')); }
    });
    F.box(Q, V7[0] - 0.12, V7[0] + 0.12, OPEN, 14.8, V7[1] - 0.12, V7[1] + 0.07, C('#5a626a'), 'flr', 0);
    walls(P, ot, 14.8, PAR + 0.6, white); ledge(P, ot, off(top, -0.3), 14.8, white, 0.6, true); ledge(P, ot, off(top, -0.2), PAR + 0.6, white); strip(off(top, -0.2).reverse(), (G, w) => plain(G, 0, w, DECK, PAR + 0.6, white, 0, 0.85));
    strip(off(PD, 0.17), (G) => panel(S, G, 4.3, 12.1, 15.15, 17.3, 0, uvText, signK));
    { const e = edge(off(top, -0.4)[0], ot[0]); plain(e.G, 0, e.w, 14.8, PAR + 0.6, white, 0, 0.9); }
    // 右端：接到停車樓的斜面
    const e = edge(V8, V9), G = e.G; plain(G, 0, e.w, LO, PAR + 0.6); for (const [a, b] of [[5, 7], [8.8, 10.8], [12.4, 14.4]]) { panel(GL, G, 1.2, e.w - 0.8, a, b, 0.04, null, cave); }
  }
  // ---- 底層：凹進去的車道門廳
  {
    const IN = off(RIM, -6.5), poly = [...RIM, [V8[0], IN[3][1]], IN[2], IN[1], IN[0]];
    flat(P, off(poly, -0.06, true), DK + 0.03, paint('#b9b2a4', 1.15));
    strip(RIM, (G, w) => { for (let x = 1.2; x < w; x += 1.2) fan(n, [G.p(x - 0.015, DK + 0.044, -0.35), G.p(x + 0.015, DK + 0.044, -0.35), G.p(x + 0.015, DK + 0.044, -6.3), G.p(x - 0.015, DK + 0.044, -6.3)], C('#8d877b')); fan(np, [G.p(0, DK + 0.043, -0.35), G.p(w, DK + 0.043, -0.35), G.p(w, DK + 0.043, -0.95), G.p(0, DK + 0.043, -0.95)], paint('#7d776d', 1.2)); });
    strip(RIM, (G, w) => { G.box(P, 0, w, LO, DK + 0.03, -0.3, 0, pale, 'f'); }); flat(P, poly, OPEN, paint('#e9e3d6', 1.55), 1.25, true);
    IN[3] = [V8[0] - 0.3, IN[3][1]];
    strip(IN, (G, w, i) => { // 大廳：石材牆、銅框玻璃門
      const m = Math.max(2, Math.round(w / 4.4)), bw = w / m;
      for (let q = 0; q < m; q++) { const x = bw * q; G.box(P, x, x + 0.9, 0, OPEN, -0.14, 0, beige, 'flr'); glz(G, x + 0.9, x + bw, DK, OPEN - 0.2, -0.12, C('#59605f'), 0.9 + 0.3 * rnd(q, i), 3); G.box(P, x + 0.9, x + bw, OPEN - 0.2, OPEN, -0.14, 0, wood, 'fd'); G.box(n, x + 0.9, x + bw, OPEN - 0.27, OPEN - 0.17, -0.12, 0.05, C('#8a6a3c'), 'ftd', 0); for (const f of [0.33, 0.66]) { const c = x + 0.9 + (bw - 0.9) * f; G.box(n, c - 0.04, c + 0.04, DK + 0.03, OPEN - 0.25, -0.12, 0, C('#8a6a3c'), 'flr', 0); } }
      site.seg(...IN[i], ...IN[i + 1], undefined, undefined, F);
    });
    { const e = edge(K0, IN[0]); plain(e.G, 0, e.w, 0, OPEN, beige, 0, 0.9); site.seg(...K0, ...IN[0], undefined, undefined, F); }
    { const a = [V8[0] - 0.3, IN[3][1]], b = [V8[0] - 0.3, V8[1]], e = edge(b, a); plain(e.G, 0, e.w, 0, OPEN, beige); F.box(P, V8[0] - 0.3, V8[0], LO, OPEN, IN[3][1], V8[1], beige, 'fl'); site.seg(...a, ...b, undefined, undefined, F); }
    // 鏡面圓柱（底下包一圈石材）和天花板的燈
    const col = (e, x, big) => { const [cx, cz] = e.at(x, big ? -0.75 : -1.15); if (big) cyl(GL, F, cx, cz, 0.62, 0.62, DK, OPEN, C('#b4b7ba'), { seg: 14, m: 0 }); else { cyl(GL, F, cx, cz, 0.5, 0.5, DK + 0.7, OPEN, C('#c3bfb8'), { seg: 14, m: 0 }); cyl(P, F, cx, cz, 0.66, 0.66, DK, DK + 0.7, beige, { seg: 8, top: true }); } site.post(cx, cz, 0.68, F); };
    [[0, [3.6, 10.6, 17.4]], [1, [2.4, 8.2, 14.2]], [2, [0.5, 7.9, 14.6]]].forEach(([i, xs]) => { const e = edge(RIM[i], RIM[i + 1]); xs.forEach((x) => col(e, x, i === 2)); for (let x = 2; x < e.w - 1; x += 3.4) fan(ns, [[x, -3.9], [x + 1.3, -3.9], [x + 1.3, -3.4], [x, -3.4]].map(([u, v]) => e.G.p(u, OPEN - 0.02, v)), C('#fff2d2'), 3.2, [0, 1, 2, 3].map(() => [blank[0], blank[1]]));  });   // 地板的高度就是地勢（build_terrain.py 的 majestic()），不用另外登記
  }

  // ================================================================ 高樓底下：左邊一格一格橫窗的白牆、東端高起來的白角，後面的樓身
  const RT = 18.6, rp = [[-3.1, -5.2], [7.6, -5.2], [8.6, -5.6], [9.1, -6.5]], KX = K0[0] - 0.05, tp = TB - 0.06;
  {
    const wins = [[5.6, 7.1], [9.6, 11.2], [13.7, 15.2]]; let y = BC1;
    const wp = [[-1.6, -5.2], ...rp.slice(1)], wi = off(wp, -0.3);
    for (const [a, b] of wins) { walls(P, wp, y, a, white); strip(wi, (G, w) => glz(G, 0, w, a, b, 0, brown, 0.9 + 0.3 * rnd(a, w), Math.max(1, Math.round(w / 1.5)))); ledge(P, wp, wi, a, white); ledge(P, wp, wi, b, white, 0.55, true); { const e = edge(wi[wi.length - 1], wp[wp.length - 1]); plain(e.G, -0.35, e.w, a, b, white, 0, 0.8); } y = b; } walls(P, wp, y, RT, white);
    { const e = edge(rp[0], wp[0]); plain(e.G, 0, e.w, LO, tp); plain(e.G, e.w, e.w + 0.4, RT, tp); const f = edge(wp[0], [-1.6, -5.06]); plain(f.G, 0, f.w, BC0, BC1, tile, 0, 1, GL); F.box(P, -1.62, -1.6, 5.6, 15.2, -5.5, -5.2, white, 'r'); }
    // 右端白色的收邊牆，一路到樓底
    { const e = edge(rp[3], [KX + 0.6, -7.4]); plain(e.G, 0, e.w, LO, TB, white, 0, 0.96); }
    // 深藍的簷板、底下退進去的木板牆
    const fp = off([[-1.6, -5.2], ...rp.slice(1)], 0.42), fp2 = off([[-1.6, -5.2], ...rp.slice(1)], 0.12); walls(GL, fp, BC0, BC0 + 0.55, tile); strip(fp, (G, w, i) => { const e = edge(fp2[i], fp2[i + 1]); fan(GL, [G.p(0, BC0 + 0.55, 0), G.p(w, BC0 + 0.55, 0), e.G.p(e.w, BC1, 0), e.G.p(0, BC1, 0)], tile, 1.25); }); { const g = edge([-1.6, -5.2], fp[0]); fan(GL, [g.G.p(0, BC0, 0), g.G.p(g.w, BC0, 0), g.G.p(g.w, BC0 + 0.55, 0), g.G.p(0, BC1, 0)], tile, 0.8); } ledge(P, fp, [[-1.6, -6.6], [7.6, -6.6], [8.6, -6.6], [9.1, -6.6]], BC0, white, 0.6, true); ledge(GL, fp2, [[-1.6, -5.2], ...rp.slice(1)], BC1, tile);
    { const e = edge([-1.6, -6.6], [9.6, -6.6]); plain(e.G, 0, e.w, LO, BC0, wood); for (let x = 0.7; x < 11; x += 2.4) plain(e.G, x, x + 1.1, LO, BC0, paint('#c9a980', 1.3), 0.02); for (let x = 1.2; x < 11; x += 1.2) e.G.box(n, x - 0.02, x + 0.02, 0, BC0, 0, 0.034, C('#5b4636'), 'f', 0); const g = edge([-1.6, -5.2], [-1.6, -6.6]); plain(g.G, 0, g.w, LO, BC0, white, 0, 0.85); site.seg(-1.6, -5.2, -1.6, -6.6, undefined, undefined, F); site.seg(-1.6, -6.6, 9.6, -6.6, undefined, undefined, F); site.seg(9.6, -6.6, ...K0, undefined, undefined, F); }
    // 長窗上面退一點的深色玻璃
    { const w = edge([-1.2, -6.4], [2.6, -6.4]), e = edge([2.6, -6.4], [8.8, -6.4]); plain(w.G, 0, w.w, RT, tp); glz(e.G, 0, e.w, RT, TB, 0, C('#39424a'), 0.9, 5); e.G.box(Q, 0, e.w, (RT + TB) / 2 - 0.04, (RT + TB) / 2 + 0.04, 0, 0.06, C('#8b8472'), 'ftd', 0); flat(P, [[-1.2, -5.2], ...rp.slice(1), [8.8, -6.5], [-1.2, -6.5]], RT, white); }
    // 東端的白角：比長窗那一段高，頂到高樓底下
    const c1 = [-3.1, -11.8], c2 = [2.6, -18.6];
    for (const [a, b] of [[c1, rp[0]], [c2, c1]]) { const e = edge(a, b); plain(e.G, 0, e.w, LO, tp, white, 0, a === c2 ? 0.94 : 1); for (const y of [4.6, 9.2, 13.8, 18.4]) panel(n, e.G, 0, e.w, y - 0.02, y + 0.02, 0.013, null, C('#b7babd')); }
    { const e = edge([-1.2, -5.2], [-1.2, -6.4]); plain(e.G, 0, e.w, RT, tp); } flat(P, [rp[0], [-1.2, -5.2], [-1.2, -6.4], [3, -6.4], [3, -18.6], c2, c1], tp, white);
    site.seg(...rp[0], -1.6, -5.2, undefined, undefined, F); site.seg(...c1, ...rp[0], undefined, undefined, F); site.seg(-3, -14.8, ...c1, undefined, undefined, F);
    // 樓身
    const N = edge([KX, -7.4], [L, -7.4]), X = (x) => x - KX;
    plain(N.G, 0, X(19), DECK - 0.1, TB); plain(N.G, X(19), X(46), DECK - 0.1, 16.1); plain(N.G, X(19), X(46), 20.6, TB); plain(N.G, X(46), X(L), DECK - 0.1, TB); glz(N.G, X(19), X(46), 16.1, 20.6, 0, C('#46525c'), 1, 14);
    for (const x of [19, 25.75, 32.5, 39.25, 46]) N.G.box(P, X(x) - 0.3, X(x) + 0.3, DECK - 0.1, TB, 0, 0.35, white, 'flr');
    { const w = edge([L, -7.4], [L, -DP]); plain(w.G, 0, w.w, DECK - 0.1, TB); const s = edge([L, -DP], [0, -DP]); plain(s.G, 0, s.w, MD - 0.1, TB, white, 0, 0.92); for (let i = 0; i < 7; i++) panel(GL, s.G, 3 + i * 6, 7 + i * 6, MD + 0.4, TB - 0.7, 0.04, null, cave); const o = edge([0, -DP], [0, -14]); plain(o.G, 0, o.w, MD - 0.1, TB); }
    // 撐著高樓的大方柱：東北角那根一路落到地面，其他落在平台上
    F.box(P, 0.5, 2.2, LO, TB, -2.2, -0.5, white, 'fblr'); site.solid(0.5, 2.2, -2.2, -0.5, undefined, undefined, F);
    for (const x of [18, 32.5, 46]) F.box(P, x - 0.6, x + 0.6, DECK, TB, -1.9, -0.7, white, 'fblr');
  }

  // ================================================================ 平台：泳池、棕櫚、欄杆
  const palm = (B, T, x, y, z, h, i, stems = 3) => { // 一叢叢生的棕櫚：細桿子＋往外垂的葉子
    for (let s = 0; s < stems; s++) {
      const a = i * 2.1 + s * 2.2, hh = h * (1 - 0.22 * s), px = x + Math.cos(a) * 0.35 * s, pz = z + Math.sin(a) * 0.35 * s, tx = px + Math.cos(a) * hh * 0.14, tz = pz + Math.sin(a) * hh * 0.14, r = 0.7 + hh * 0.34; rod(T, F.p(px, y, pz), F.p(tx, y + hh * 0.72, tz), 0.07, 0.05, C('#8f8a5f'), { seg: 4 });
      for (let q = 0; q < 8; q++) { const b = a + q * 0.7854 + 0.4 * rnd(i, q), up = 0.3 + 0.3 * rnd(q, i + s), cb = Math.cos(b), sb = Math.sin(b), w = 0.085 * r, V = (d, yy, e) => F.p(tx + cb * d * r - sb * e * w, y + hh * 0.72 + yy * r, tz + sb * d * r + cb * e * w), c = leafs[(i + q) % 4]; fan(B, [V(0, 0, -0.4), V(0.5, up, -1), V(0.5, up, 1), V(0, 0, 0.4)], c, 1.15); fan(B, [V(0.5, up, -1), V(1.05, up - 0.5, -0.2), V(1.05, up - 0.5, 0.2), V(0.5, up, 1)], c, 0.95); }
    }
  };
  const bush = (B, x, y, z, s, i) => lathe(B, F, x, z, [[0.5 * s, y], [0.68 * s, y + 0.4 * s], [0.45 * s, y + 0.8 * s], [0.01, y + s]], leafs[i % 4], { seg: 6, k: (q) => [0.55, 0.8, 1, 1.05][q] });
  {
    flat(A, [...off(PW, 0), ...PC.slice(1), V8, V9, [62.6, -33], [52.4, -33], [52.4, -DP], [L, -DP], [L, -7.4], K0], DECK, deckC);
    const W = [[41.5, 11.9], [55.8, 12.9], [58.6, 9.2], [58.2, 2.2], [45, 2.2], [38.6, 7.6]]; // 泳池：白邊、藍水
    const wo = off(W, 0.7, true); flat(P, wo, DECK + 0.1, white); wo.forEach((a, i) => { const e = edge(a, wo[(i + 1) % 6]); plain(e.G, 0, e.w, DECK, DECK + 0.1); }); flat(A, W, DECK + 0.13, C('#3fb4d2'), 1.25);
    for (let i = 0; i < 6; i++) { const x = 44 + i * 2.3; F.box(n, x, x + 0.7, DECK + 0.25, DECK + 0.4, 13.2 + i * 0.1, 14.6 + i * 0.1, WHITE, 'fblrt', 0); }
    // 白牆後面的花槽、棕櫚，一道鐵欄杆
    const E1 = edge(K0, K1), E2 = edge(K1, V7), E3 = edge(V7, V8), at = (e, x, d) => e.at(x, -d);
    [[E1, 4.4, 2.2], [E1, 7.6, 2.0], [E1, 11.2, 3.0], [E1, 13.6, 4.4], [E1, 16.6, 3.2], [E1, 19.4, 2.4], [E2, 9.6, 2.4], [E2, 13, 2.8], [E2, 17.6, 2.6], [E3, 3, 2.6], [E3, 7.4, 2.4], [E3, 11, 2.8], [E3, 14, 2.2]].forEach(([e, x, h], i) => { const p = at(e, x, 1.5); palm(i % 2 ? na : A, i % 2 ? n : Q, p[0], DECK + 0.5, p[1], h * 1.55, i, h > 2.7 ? 4 : 3); });
    for (const [e, a, b] of [[E1, 2.6, 20], [E2, 9, 19.6], [E3, 1, 15]]) { e.G.box(P, a, b, DECK, DECK + 0.6, -2.1, -0.9, pale, 'fblrt'); for (let x = a + 0.8, i = 0; x < b - 0.4; x += 1.7, i++) { const p = at(e, x, 1.5); bush(n, p[0], DECK + 0.45, p[1], 1 + 0.6 * rnd(i, a), i); } }
    for (let i = 0; i < 5; i++) { const p = at(E3, 5 + i * 2.1, 0.8); bush(Q, p[0], PAR + 0.2, p[1], 1.1 + 0.6 * rnd(i, 5), i); } // 玻璃盒子頂上長出來的一片綠
    for (const y of [PAR + 0.4, PAR + 0.8]) { const r = off(PW, 0.05); r.slice(1).forEach((p, i) => rod(n, F.p(r[i][0], y, r[i][1]), F.p(p[0], y, p[1]), 0.03, 0.03, steel, { seg: 4 })); if (y > PAR + 0.5) r.forEach((p) => rod(n, F.p(p[0], PAR, p[1]), F.p(p[0], y, p[1]), 0.03, 0.03, steel, { seg: 4 })); }
  }
  { // 高樓西端接到停車樓的走廊、後面紅褐色的平屋頂
    const r = [[L, -1.5], [62.6, -1.5], [62.6, -9], [L, -9]]; for (const i of [0, 2]) { const e = edge(r[i], r[i + 1]); plain(e.G, 0, e.w, DECK, 20.2); glz(e.G, 0.8, e.w - 0.8, 17.2, 19.2, 0.04, pane, 0.9, 9); } roof(r, 20, 20.4, C('#c3c5c6'));
    flat(A, [[L + 0.1, -9.1], [62.5, -9.1], [62.5, -32.6], [52.5, -32.6], [52.5, -DP], [L + 0.1, -DP]], DECK + 0.06, roofR);
  }

  // ================================================================ 南邊的商場：大片素白牆，屋頂有網球場
  {
    const M = [[-2.9, -14.8], [52.4, -14.8], [52, -66.6], [-1.6, -66]], [a, b, c, d] = M;
    { const e = edge(d, a), t = (z) => (z - d[1]) * e.w / (a[1] - d[1]), H = (z0, z1, y0, y1) => ({ x0: t(z0), x1: t(z1), y0, y1 }); // 東面（從貓雕像看過來那一大片白牆）：三個卸貨口、三個窗，中段比較高（屋頂花園）
      const bays = [H(-46.5, -38.6, LO, 5.3), H(-36, -28.6, LO, 5.3), H(-24.6, -15.8, LO, 6.6)], w = [H(-22.6, -20.0, 7.8, 10.1)], up = [H(-47.6, -46.6, 15.7, 17.4), H(-41.2, -37.3, 15.6, 18)];
      wall(P, e.G, 0, e.w, LO, 7.4, bays, white, { depth: 1.4 }); bays.forEach((h) => { panel(Q, e.G, h.x0, h.x1, LO, h.y1, -1.38, null, C('#777d82')); e.G.box(Q, h.x0, h.x1, h.y1 - 1.5, h.y1 - 1.2, -1.38, -1.2, steel, 'ftd', 0); }); { const h = bays[2]; for (let x = h.x0 + 0.3; x < h.x1 - 3; x += 0.22) e.G.box(n, x, x + 0.03, 0.6, 2.5, -0.5, -0.47, dark, 'flr', 0); for (const y of [0.8, 2.4]) e.G.box(n, h.x0 + 0.2, h.x1 - 3, y, y + 0.06, -0.52, -0.45, dark, 'ftd', 0); }
      wall(P, e.G, 0, e.w, 7.4, 11.6, w, white, { depth: 0.6 }); panel(GL, e.G, w[0].x0, w[0].x1, 7.8, 10.1, -0.58, null, cave); for (const f of [0.33, 0.66]) e.G.box(n, w[0].x0 + 2.6 * f, w[0].x0 + 2.6 * f + 0.05, 7.8, 10.1, -0.1, -0.05, steel, 'flr', 0);
      wall(P, e.G, 0, e.w, 11.6, MT, up, white, { depth: 0.5 }); up.forEach((h) => panel(GL, e.G, h.x0, h.x1, h.y0, h.y1, -0.48, null, dark)); panel(n, e.G, up[0].x0 - 0.8, up[0].x1 + 0.9, 15, 18, 0.012, null, C('#d3d3d0'));
      for (const y of [7.4, 14.6]) panel(n, e.G, 0, e.w, y - 0.02, y + 0.02, 0.013, null, C('#c6c9cb')); }
    { // 屋頂花園那一段
      const q = [[-2.67, -22.8], [7, -22.8], [7, -48.2], [-2.05, -48.2]]; roof(q, 24.7, 25.5, roofC); { const e = edge(q[3], q[0]); plain(e.G, 0, e.w, MT, 25.5); } for (const [i, j] of [[0, 1], [1, 2], [2, 3]]) { const e = edge(q[i], q[j]); plain(e.G, 0, e.w, MD, 25.5, white, 0, i === 1 ? 0.95 : 1); }
      const v = (z) => -2.67 + (z + 22.8) * -0.0244 + 0.2; for (let i = 0; i < 6; i++) { const z0 = -23.2 - i * 4.15, z1 = z0 - 4.15; for (const y of [26, 26.5]) rod(n, F.p(v(z0), y, z0), F.p(v(z1), y, z1), 0.03, 0.03, steel, { seg: 4 }); rod(n, F.p(v(z0), 25.4, z0), F.p(v(z0), 26.5, z0), 0.03, 0.03, steel, { seg: 4 }); }
    }
    { const e = edge(c, d), hs = [[5, 8], [19, 22], [33.5, 36]].map(([x0, x1]) => ({ x0, x1, y0: 12.4, y1: 14 })), up = [0, 1, 2, 3].map((i) => ({ x0: 1.4 + i * 4.6, x1: 5.4 + i * 4.6, y0: 16.2, y1: 18.7 })); // 南面
      plain(e.G, 0, e.w, LO, 11.6); wall(P, e.G, 0, e.w, 11.6, 15.2, hs, white, { depth: 0.3 }); hs.forEach((h) => panel(GL, e.G, h.x0, h.x1, h.y0, h.y1, -0.28, null, cave)); wall(P, e.G, 0, e.w, 15.2, MT, up, white, { depth: 0.6 }); up.forEach((h) => panel(GL, e.G, h.x0, h.x1, h.y0, h.y1, -0.58, null, dark)); for (let x = 6.7; x < e.w; x += 6.7) panel(n, e.G, x - 0.02, x + 0.02, 0, 15.8, 0.013, null, C('#b7babd')); for (const y of [7.8, 15.8]) panel(n, e.G, 0, e.w, y - 0.02, y + 0.02, 0.014, null, C('#b7babd')); }
    { const e = edge([52.4, -33], c), hs = [4, 12, 20, 28].map((x) => ({ x0: x - 1.2, x1: x + 1.2, y0: 12, y1: 14 })); plain(e.G, 0, e.w, LO, 11.2); wall(P, e.G, 0, e.w, 11.2, MT, hs, white, { depth: 0.3 }); hs.forEach((h) => panel(GL, e.G, h.x0, h.x1, h.y0, h.y1, -0.28, null, cave)); }
    { const e = edge([52.4, -DP], [52.4, -33]); plain(e.G, 0, e.w, DECK, MT); const f = edge([L, -DP], [52.4, -DP]); plain(f.G, 0, f.w, DECK, MT); const g = edge(a, [2.6, -14.8]); plain(g.G, 0, g.w, LO, MT, white, 0, 0.8); }
    roof([a, [0, -14.8], [0, -DP], [52.4, -DP], c, d], MD, MT, roofC, [1, 2]);
    // 網球場：紅褐色的場地、兩面球場、白線、鐵網柱子
    const x0 = 9, x1 = 48.5, z0 = -46.5, z1 = -24, y = MD + 0.05; flat(A, [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], y, roofR, 1.05);
    for (const cx of [19.5, 37]) { const q = (hx, hz, yy, c, B = A) => flat(B, [[cx - hx, z1 - 11.2 + hz], [cx + hx, z1 - 11.2 + hz], [cx + hx, z1 - 11.2 - hz], [cx - hx, z1 - 11.2 - hz]], yy, c); q(6.3, 10.2, y + 0.05, C('#5f8f86')); q(4.2, 9.2, y + 0.1, C('#5d7fa6')); for (const s of [-1, 1]) { F.box(na, cx + s * 4.2 - 0.06, cx + s * 4.2 + 0.06, y + 0.13, y + 0.13, z1 - 20.4, z1 - 2, WHITE, 't', 0); F.box(na, cx - 4.2, cx + 4.2, y + 0.13, y + 0.13, z1 - 11.26 + s * 9.2, z1 - 11.14 + s * 9.2, WHITE, 't', 0); } F.box(na, cx - 5, cx + 5, y, y + 1, z1 - 11.22, z1 - 11.18, C('#3c4a44'), 'fb', 0); }
    for (const [p, q] of [[[x0, z1], [x1, z1]], [[x1, z1], [x1, z0]], [[x0, z0], [x0, z1]]]) { const m = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 5.6), v = (i, yy) => F.p(p[0] + (q[0] - p[0]) * i / m, yy, p[1] + (q[1] - p[1]) * i / m); for (let i = 0; i < m; i++) rod(n, v(i, MD), v(i, MD + 3.4), 0.05, 0.05, C('#59655f'), { seg: 4 }); for (const yy of [MD + 1.7, MD + 3.4]) rod(n, v(0, yy), v(m, yy), 0.035, 0.035, C('#59655f'), { seg: 4 }); }
    // 後半的鐵皮屋頂
    { const X0 = 2, X1 = 46.5, Z0 = -64.8, Z1 = -48, y0 = 20.6, zr = (Z0 + Z1) / 2, yr = 22.2, f = edge([X0, Z1], [X1, Z1]), k = edge([X1, Z0], [X0, Z0]); plain(f.G, 0, f.w, MD, y0); plain(k.G, 0, k.w, MD, y0); const m = C('#b4b9bb');
      fan(A, [[X0 - 0.4, y0 - 0.05, Z1 + 0.5], [X1 + 0.4, y0 - 0.05, Z1 + 0.5], [X1 + 0.4, yr, zr], [X0 - 0.4, yr, zr]].map((p) => F.p(...p)), m, 1.1); fan(A, [[X1 + 0.4, y0 - 0.05, Z0 - 0.5], [X0 - 0.4, y0 - 0.05, Z0 - 0.5], [X0 - 0.4, yr, zr], [X1 + 0.4, yr, zr]].map((p) => F.p(...p)), m);
      for (const [x, p, q] of [[X0, Z0, Z1], [X1, Z1, Z0]]) { const e = edge([x, p], [x, q]); fan(P, [e.G.p(0, MD, 0), e.G.p(e.w, MD, 0), e.G.p(e.w, y0, 0), e.G.p(e.w / 2, yr - 0.05, 0), e.G.p(0, y0, 0)], white); } }
    F.box(P, 47.6, 51, MD, 21.4, -60, -40, pale); for (let i = 0; i < 4; i++) cyl(Q, F, 49.3, -42.5 - i * 4.6, 1.3, 1.3, 21.4, 22.3, steel, { seg: 10, m: 0, top: true });
    // 東邊屋頂花園：從下面看得到的一排樹（左邊一棵枝葉散開的大的，往右是松柏、棕櫚、灌木）、一把白傘
    { const X = (z) => -2.2 + (z + 22.8) * -0.0244 + 1.1, Y = 24.7;
      const spray = (x, z, h, i) => { rod(Q, F.p(x, Y, z), F.p(x + 0.2, Y + h * 0.55, z), 0.12, 0.06, C('#6b5d48'), { seg: 5 }); for (let q = 0; q < 34; q++) { const a = q * 2.4 + i, t = 0.3 + 0.7 * rnd(q, i), r = h * 0.42 * Math.sin(Math.min(1, t * 1.15) * Math.PI) ** 0.7 * (0.6 + 0.5 * rnd(i, q)), y = Y + h * t, cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r, s2 = 0.35 + 0.3 * rnd(q + 7, i); if (q < 14) rod(n, F.p(x + 0.1, Y + h * 0.4 * t + 0.6, z), F.p(cx, y, cz), 0.04, 0.02, C('#6b5d48'), { seg: 3 }); for (let j = 0; j < 3; j++) { const b2 = a + j * 1.05, u = Math.cos(b2) * s2, w2 = Math.sin(b2) * s2; fan(j ? na : A, [F.p(cx - u, y - s2 * 0.35, cz - w2), F.p(cx + u, y - s2 * 0.1, cz + w2), F.p(cx + u * 0.6, y + s2 * 0.6, cz + w2 * 0.6), F.p(cx - u * 0.7, y + s2 * 0.45, cz - w2 * 0.7)], leafs[(q + j) % 4], 0.8 + 0.4 * rnd(q, j)); } } };
      spray(X(-46), -46, 6.2, 1); spray(X(-41.5), -41.5, 5.4, 2); spray(X(-33), -33, 3.6, 3); spray(X(-30.6), -30.6, 4.4, 4); [-38.4, -36, -28.6].forEach((z, i) => bush(Q, X(z), Y, z, 2.2 + rnd(i, 3), i)); palm(A, Q, X(-26.5), Y, -26.5, 3.6, 5, 3); palm(na, n, X(-24), Y, -24, 2.6, 7, 3);
      for (let i = 0; i < 9; i++) { const z = -24 - i * 2.8; bush(n, X(z) - 0.3, Y + 0.5, z, 1 + 0.5 * rnd(i, 9), i); } lathe(A, F, 4.2, -30, [[1.9, Y + 2.5], [0.05, Y + 3.2]], C('#eceeec'), { seg: 10 }); rod(n, F.p(4.2, Y, -30), F.p(4.2, Y + 3, -30), 0.04, 0.04, steel, { seg: 5 }); palm(na, n, 0.4, MD + 0.4, -19.5, 3.8, 3, 3); bush(n, 0.6, MD, -17, 2.4, 2); }
    for (const [p, q] of [[d, a], [c, d], [b, c]]) site.seg(...(p === b ? [52.4, -33] : p), ...q, undefined, undefined, F);
  }

  // ================================================================ 西邊的停車樓（最西邊貼著 Astana Wing）
  {
    const W = [V9, [99.9, 10.4], [102.7, -32], [62.6, -33]], hs = [[3.6, 5.1], [6.9, 8.4], [10.2, 11.7], [13.5, 15]];
    for (const [i, x0, m] of [[2, 0.8, 7]]) { // 南面：一層一層的長橫縫
      const { G, w } = edge(W[i], W[i + 1]), x1 = w - 0.6, y0 = hs[0][0], y1 = hs[3][1], Z = -1; plain(G, 0, w, LO, y0); plain(G, 0, w, y1, WT); plain(G, 0, x0, y0, y1); plain(G, x1, w, y0, y1); plain(G, x0, x1, y0, y1, cave, Z, 0.9, GL);
      for (let j = 0; j < 4; j++) { G.box(P, x0, x1, j < 3 ? hs[j][1] : y1, j < 3 ? hs[j + 1][0] : y1, Z, 0, white, j < 3 ? 'ftd' : 'd'); } G.box(P, x0, x1, y0, y0, Z, 0, white, 't'); G.box(P, x0, x0, y0, y1, Z, 0, white, 'r'); G.box(P, x1, x1, y0, y1, Z, 0, white, 'l');
      for (let q = 1; q < m; q++) { const x = x0 + (x1 - x0) * q / m; for (const [a, b] of hs) G.box(P, x - 0.3, x + 0.3, a, b, Z + 0.3, -0.25, pale, 'flr'); }
    }
    { // 北面（臨街）：左右兩疊橫縫錯開半層、中間一大片白牆，最上面突出來的欄板
      const { G, w } = edge(W[0], W[1]), L1 = [[2.5, 3.3], [4.75, 5.6], [6.95, 7.85], [9.35, 10.2], [11.65, 12.5]], L2 = [[3.5, 4.4], [5.85, 6.7], [8.2, 9.05], [10.55, 11.4], [12.9, 13.8]];
      const Z = [[0.4, 9.4, L1], [16.6, 24.8, L2]]; plain(G, 0, w, LO, 2.2);
      plain(G, 0, 0.4, 2.2, 15); plain(G, 9.4, 16.6, 2.2, 15); plain(G, 24.8, w, 2.2, 15); plain(G, 0, w, 15, 15.9); plain(G, 24.8, w, 15.9, 16.6); plain(G, 0.4, 24.8, 15.9, 16.6, cave, -0.6, 0.9, GL); G.box(P, 0.4, 24.8, 15.9, 15.9, -0.6, 0, white, 't');
      for (const [x0, x1, hs] of Z) { wall(P, G, x0, x1, 2.2, 15, hs.map(([y0, y1]) => ({ x0, x1: x1 - 0.7, y0, y1 })).slice(0, 0), white, { depth: 0 }); let y = 2.2;
        [...hs, [15, 15]].forEach(([p, q], j) => { G.box(P, x0 - 0.25, x1 + 0.15, y, p, 0, 0.42, white, 'flrtd'); if (q > p) { panel(GL, G, x0, x1, p, q, 0.014, null, cave); G.box(P, x1 - 0.7, x1, p, q, 0.014, 0.3, white, 'fl'); for (let c = x0 + 2.6; c < x1 - 1; c += 2.9) G.box(np, c, c + 0.5, p, q, 0.014, 0.1, C('#8b9094'), 'flr', 0); } y = q; void j; }); }
      G.box(P, 0, w, 16.6, 18.5, -0.4, 0.4, white, 'flrtdb'); for (const x of [8.7, 9.1, 15.8]) G.box(n, x, x + 0.07, 4, 15, 0, 0.07, C('#b9bdbf'), 'flr', 0); for (const y of [2.35, 8.4]) for (let x = 9.6; x < 16.4; x += 1.4) { G.box(n, x, x + 1.4, y, y + 0.05, 0.02, 0.08, C('#a4a8aa'), 'ftd', 0); }
      for (let x = 27; x < 35; x += 2.6) { G.box(n, x, x + 1.1, DK, DK + 2.1, 0, 0.03, C('#6f767b'), 'flrt', 0); }
      // 屋頂上一排弧形的白罩子：白肋從欄板直直往上、再往後彎；肋和肋中間退進去的弧面淋得灰灰的
      const x0 = 2.4, bay = 3.84, nb = 7, rw = 0.55, prof = (d) => { const R0 = 3.0 - d, o = [[0.35 - d, 18.4]]; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; o.push([-2.65 + R0 * Math.cos(a), 21.2 + R0 * Math.sin(a)]); } o.push([-4.4, 21.2 + R0]); return o; }, out = prof(0), inn = prof(1.15), last = out.length - 1, grime = paint('#b3aca6', 1.2);
      for (let i = 0; i <= nb; i++) { const a = x0 + i * bay - rw / 2, b2 = a + rw; for (let k = 0; k < last; k++) { const [p, q, r, s2] = [out[k], out[k + 1], inn[k + 1], inn[k]]; fan(P, [G.p(a, p[1], p[0]), G.p(b2, p[1], p[0]), G.p(b2, q[1], q[0]), G.p(a, q[1], q[0])], white, 1); fan(P, [G.p(b2, p[1], p[0]), G.p(b2, s2[1], s2[0]), G.p(b2, r[1], r[0]), G.p(b2, q[1], q[0])], white, 0.86); fan(P, [G.p(a, s2[1], s2[0]), G.p(a, p[1], p[0]), G.p(a, q[1], q[0]), G.p(a, r[1], r[0])], white, 0.86); } }
      for (let i = 0; i < nb; i++) { const a = x0 + i * bay + rw / 2, b2 = a + bay - rw; for (let k = 0; k < last; k++) { const [p, q] = [inn[k], inn[k + 1]]; fan(P, [G.p(a, p[1], p[0]), G.p(b2, p[1], p[0]), G.p(b2, q[1], q[0]), G.p(a, q[1], q[0])], grime, 1.05 - 0.05 * k); } panel(GL, G, a + 0.2, b2 - 0.2, 18.55, 19.2, -0.78, null, cave); }
      { const a = x0 - rw / 2, b2 = x0 + nb * bay + rw / 2, z = -4.4, k = edge([W[0][0], W[0][1]], [W[1][0], W[1][1]]).G; for (const [x, s2] of [[a, -1], [b2, 1]]) { const q = [k.p(x, WT - 0.8, z), k.p(x, WT - 0.8, 0.2), ...inn.map(([z1, y]) => k.p(x, y, z1)), k.p(x, inn[last][1], z)]; fan(P, s2 < 0 ? q : q.slice().reverse(), white, 0.9); } fan(P, [k.p(b2, WT - 0.8, z), k.p(a, WT - 0.8, z), k.p(a, out[last][1], z), k.p(b2, out[last][1], z)], white, 0.8); }
    }
    { const e = edge(W[1], W[2]); plain(e.G, 0, e.w, LO, WT, pale); const f = edge([62.6, -33], [52.4, -33]); plain(f.G, 0, f.w, LO, DECK + 1); fan(P, [f.G.p(0, DECK + 1, 0), f.G.p(f.w, DECK + 1, 0), f.G.p(f.w, DECK + 1, -0.35), f.G.p(0, DECK + 1, -0.35)], white); const g = edge([52.4, -32.65], [62.6, -32.65]); plain(g.G, 0, g.w, DECK, DECK + 1, white, 0, 0.85); const h = edge(W[3], W[0]); plain(h.G, 0, h.w, DECK, WT); }
    roof(W, WT - 0.8, WT);
    F.box(P, 72, 98, WT - 0.8, 21.4, -13, 2.6, white, 'fblr'); { const r = [[72, 2.6], [98, 2.6], [98, -13], [72, -13]]; roof(r, 21, 21.4, C('#d8c8a8')); const G = edge(r[0], r[1]).G; for (let i = 0; i < 5; i++) panel(GL, G, 1.2 + i * 5, 5 + i * 5, 18.4, 20.2, 0.04, null, cave); }
    F.box(GL, 73, 90, WT - 0.8, 18.6, -23, -14, C('#7e8f8a'), 'fblrt', 0); for (let i = 0; i < 8; i++) { const x = 74 + (i % 4) * 5.6, z = i < 4 ? -25 : -29; F.box(Q, x, x + 3.6, WT - 0.8, WT + 0.9, z - 2.4, z, steel, 'fblrt', 0); }
    for (const [p, q] of [[W[0], W[1]], [W[1], W[2]], [W[2], W[3]], [W[3], [52.4, -33]], [V8, V9]]) site.seg(...p, ...q, undefined, undefined, F);
  }

  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
