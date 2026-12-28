// Plaza Aurora（Jalan McDougall，Merdeka Palace 隔壁；砂拉越旅遊局在裡面）：平頂的長條白盒子，上半截是一格一格的白色金屬板、沒有窗，
// 正面和西邊側面的白板上爬滿紅、黑、藍的捲草紋；下半截退進去：白方柱、綠色玻璃，中間一片平的灰雨棚；門前寬台階，東邊一座橄欖綠花台，上面立著 PLAZA AURORA 立體字。
// 捲草紋是自己設計的（蕨類嫩芽捲起來的樣子，用三角形一段一段拼），不是原本那幅圖；STB 的商標、廣告都沒有放。
// 參考：/home/claude/refs/landmarks/plaza_aurora_sv2.jpg（驗收角度）、sv1（西北角）、merdeka_palace_sv5.jpg（屋頂）。高度和格子大小是用 sv2 反算的。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 外框頂點 1（正面東端），x 沿正面往西北、z 往外（東北，馬路），建築在 z < 0。
import { C, WHITE, paint, shade, panel, cyl, rod, fan, lathe, Frame } from '../lmkit.js';

// 一筆一筆的大寫字母：[字寬, 筆畫（一串 [x, y]）…]
const GLYPH = {
  P: [0.62, [[0.08, 0], [0.08, 0.96], [0.38, 0.96], [0.52, 0.86], [0.52, 0.58], [0.38, 0.47], [0.08, 0.47]]], L: [0.56, [[0.08, 1], [0.08, 0.05], [0.52, 0.05]]],
  A: [0.72, [[0.05, 0], [0.36, 0.98], [0.67, 0]], [[0.17, 0.3], [0.55, 0.3]]], Z: [0.62, [[0.06, 0.95], [0.54, 0.95], [0.07, 0.05], [0.57, 0.05]]],
  U: [0.68, [[0.08, 1], [0.08, 0.28], [0.18, 0.09], [0.34, 0.04], [0.5, 0.09], [0.6, 0.28], [0.6, 1]]], ' ': [0.42],
  R: [0.66, [[0.08, 0], [0.08, 0.96], [0.4, 0.96], [0.54, 0.86], [0.54, 0.6], [0.4, 0.5], [0.08, 0.5]], [[0.33, 0.5], [0.58, 0]]],
  O: [0.8, [[0.4, 0.96], [0.17, 0.86], [0.07, 0.5], [0.17, 0.14], [0.4, 0.04], [0.63, 0.14], [0.73, 0.5], [0.63, 0.86], [0.4, 0.96]]],
};

export default function build(site, kit) {
  const P = site.K('lwall'), K = site.K('curtain'), A = site.K('awn'), Q = site.K('prop'), GL = site.K('glass'), S = site.K('lsign'), FL = site.K('floor');
  const np = site.N('lwall'), n = site.N('prop'), ns = site.N('lsign');
  const u0 = [P, np].map((B) => B.u.length);
  const white = paint('#eceeee', 1.5), soff = paint('#bfc2c3', 1.15), green = shade(C('#3fbf74'), 1.25), greenD = shade(C('#35a56c'), 1.15), glassC = C('#5a6163'), dark = C('#23272a'), canopy = C('#7f878c'), roofC = C('#aeb3b7'), olive = paint('#6e7257', 1.15), step = paint('#8f9295', 1.15), steel = C('#aeb3b5'), alu = { r: 1.12, g: 1.14, b: 1.16 }, mull = { r: 0.6, g: 0.63, b: 0.66 };
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 座標
  const O = [-531, -378], T = [-0.8472, 0.5325];                                // 資料座標：外框頂點 1、沿正面往西北的方向
  const F = new Frame(O[0], -O[1], T[0], -T[1], T[1], T[0]);
  // ---- 高度、平面
  const LO = -1.5, FH = 0.9, G1 = 4.75, CY = 5.05, W0 = 5.8, W1 = 7.82, PB = 7.92, PT = 16.84, DK = 16.3; // 牆腳、門口平台、一樓玻璃頂、雨棚、二樓窗、白板的底和頂、屋面
  const E = 4.6, W = 39.4, ZF = -0.1, ZC = -0.75, ZG = -2.8, BK = -21, N = 6, C0 = 5.95, CS = (38.05 - C0) / N;     // 盒子東西兩端、白板面、柱子前緣、一樓玻璃、前段的深度、柱子

  const edge = (a, b) => {
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const plain = (G, x0, x1, y0, y1, col = white, z = 0, k = 1, B = P) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (B, pts, y, col, k = 1) => fan(B, pts.map((p) => F.p(p[0], y, p[1])), col, k, pts.map((p) => [p[0] / 3, p[1] / 3])); // 凸的水平面（左前、右前、右後、左後＝朝上）
  const rect = (x0, x1, z0, z1) => [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], down = (p) => p.slice().reverse();

  // ---- 字和白板用同一格貼圖：左邊是名字，角落一塊空白拿來鋪整面白板（顏色才會一樣）
  const text = kit.art(560, 84, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b2c4e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 40px "Barlow Condensed", "Arial Narrow", sans-serif'; const m = g.measureText('SARAWAK TOURISM BOARD').width; g.save(); g.translate(w / 2, h * 0.53); g.scale(w * 0.9 / m, 1.35); g.fillText('SARAWAK TOURISM BOARD', 0, 0); g.restore(); });
  const bl = [text[0] + 0.0006, text[1] + 0.0006], blank = [bl[0], bl[1], bl[0], bl[1]], bu = [bl, bl, bl, bl];
  const board = (G, x0, x1, y0, y1, z = 0, k = 1) => panel(S, G, x0, x1, y0, y1, z, blank, alu, k);
  const lines = (G, w, x0, pitch) => { // 白板的金屬框：直的、橫的，蓋在圖案外面
    for (let x = x0; x < w - 0.02; x += pitch) panel(ns, G, x - 0.022, x + 0.022, PB, PT, 0.11, blank, mull); for (const y of [9.45, 10.9, 12.21, 13.63, 15.2]) panel(ns, G, 0, w, y - 0.022, y + 0.022, 0.112, blank, mull);
    G.box(P, 0, w, PT - 0.12, PT + 0.06, 0, 0.12, white, 'ftd'); G.box(P, 0, w, PB - 0.1, PB + 0.06, 0, 0.13, white, 'ftd');
  };

  // ---- 捲草紋：一條一條會捲起來的帶子，沿路一段紅、一段黑、一段藍
  const red = C('#c23a45'), black = C('#26282e'), blue = C('#3f79b8'), teal = C('#2d8380'), PAL = [red, black, blue, black, red, teal, black];
  const ribbon = (G, pts, wid, off = 0, z = 0.014) => {
    const blk = 2, m = pts.length, V = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = wid(i / (m - 1)), nx = -(b[1] - a[1]) / l * w, ny = (b[0] - a[0]) / l * w; return [[p[0] + nx, p[1] + ny], [p[0] - nx, p[1] - ny]]; });
    for (let i = 0; i < m - 1; i++) fan(S, [V[i][1], V[i + 1][1], V[i + 1][0], V[i][0]].map(([x, y]) => G.p(x, y, z)), PAL[(Math.floor(i / blk) + off) % PAL.length], 1, bu);
  };
  // 從 (x0, y0) 長出來、捲成以 (cx, cy) 為中心的漩渦。dir 1 逆時針、−1 順時針；a0 從哪個角度接進漩渦；w 粗細
  const curl = (G, x0, y0, cx, cy, R, dir, a0, w, o = {}) => {
    const sx = cx + R * Math.cos(a0), sy = cy + R * Math.sin(a0), tx = -Math.sin(a0) * dir, ty = Math.cos(a0) * dir, L = Math.hypot(sx - x0, sy - y0), h = o.h ?? 0.45, [hx, hy] = o.d || [0, 1], pts = [], ns2 = o.ns ?? Math.max(4, Math.round(L * 1.5)), sp = o.sp ?? Math.round(12 + R * 5), turn = o.turn ?? 1.7;
    for (let i = 0; i < ns2; i++) { const t = i / ns2, u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t; pts.push([a * x0 + b * (x0 + hx * L * h) + c * (sx - tx * L * h) + d * sx, a * y0 + b * (y0 + hy * L * h) + c * (sy - ty * L * h) + d * sy]); }
    for (let i = 0; i <= sp; i++) { const t = i / sp, a = a0 + dir * t * turn * Math.PI * 2, r = R * (1 - 0.84 * Math.pow(t, 0.85)); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    const lz = o.z || 0.026, z = lz + 0.01, r = Math.max(w * 0.7, R * 0.2); ribbon(G, pts, (t) => w * (1 - 0.68 * t), o.off || 0, lz); fan(S, Array.from({ length: 6 }, (_, i) => G.p(cx + r * Math.cos(i * 1.0472), cy + r * Math.sin(i * 1.0472), z)), o.eye || red, 1, [...bu, bl, bl]);
  };
  const leaf = (G, x, y, len, wd, ang, col) => { const z = 0.086, c = Math.cos(ang), s = Math.sin(ang), q = (a, b) => G.p(x + a * c - b * s, y + a * s + b * c, z); fan(S, [q(0, 0), q(len * 0.35, -wd), q(len, 0), q(len * 0.35, wd)], col, 1, bu); fan(S, [[0.12, 0], [0.4, -0.035], [0.86, 0], [0.4, 0.035]].map(([a, b]) => { const p = q(a * len, b * len * 0.5); return p; }).map((p, i, l) => { const e = G.p(0, 0, 0.01), o = G.p(0, 0, 0); return [p[0] + e[0] - o[0], p[1], p[2] + e[2] - o[2]]; }), { r: 1.05, g: 1.06, b: 1.08 }, 1, bu); };
  // 一整條捲草紋：x0 到 x1、lobes 個彎，first = 1 第一個彎往上拱
  const vine = (G, x0, x1, lobes, first, seed = 0, o = {}) => {
    const H = PT - PB, mid = PB + H / 2, half = (x1 - x0) / lobes, amp = 2.75, Y = (x) => mid + first * amp * Math.sin(Math.PI * (x - x0) / half), sl = amp * Math.PI / half, l = Math.hypot(1, sl), M = lobes * 11;
    ribbon(G, Array.from({ length: M + 1 }, (_, i) => { const x = x0 + (x1 - x0) * i / M; return [x, Y(x)]; }), (t) => (0.4 + 0.07 * Math.sin(t * lobes * 6.28)) * (o.tip ? Math.min(1, 0.12 + t * lobes * 3) : 1) * (o.end ? Math.min(1, 0.12 + (1 - t) * lobes * 3) : 1), seed);
    for (let i = 0; i < lobes; i++) {
      const s = i % 2 ? -first : first, xa = x0 + half * i, xc = xa + half * 0.53, q = (v) => mid + s * v, c = (i + seed) % 3; // s 1：往上拱的彎，漩渦在拱底下
      curl(G, xa + 0.28, q(-0.05), xc, q(-1.02), half * 0.375, -s, s * 2.75, 0.33, { off: i * 2 + seed + 1, d: [1 / l, s * sl / l], h: 0.35, ns: 5, sp: 24, turn: 1.75, eye: [red, blue, black][c] });
      curl(G, xa + half * 0.62, Y(xa + half * 0.62), xa + half * 0.93, q(3.45), 0.62, s, s * -2.2, 0.17, { off: i + 2, d: [0.8, s * 0.6], ns: 4, sp: 14, turn: 1.4, eye: teal, z: 0.046 });
      curl(G, xa + half * 0.36, Y(xa + half * 0.36), xa + half * 0.08, q(3.3), 0.7, -s, s * 0.9, 0.18, { off: i + 4, d: [-0.7, s * 0.7], ns: 4, sp: 14, turn: 1.4, eye: red, z: 0.066 });
      leaf(G, xa + half * 0.5, q(amp + 0.3), 1.35, 0.3, s * 1.35, [black, teal, blue][c]); leaf(G, xa + half * 0.14, q(-0.9), 1.5, 0.3, s * -2.0, [teal, black, red][c]); leaf(G, xa + half * 0.9, q(-1.5), 1.7, 0.33, s * -1.75, black); leaf(G, xc + 0.2, q(-3.25), 1.5, 0.26, s * -0.12, [red, blue, black][c]); leaf(G, xc + 0.1, q(-3.25), 1.3, 0.24, Math.PI + s * 0.12, [black, teal, blue][c]);
      drop(G, xa + half * 0.36, q(-3.9), 0.22, blue); drop(G, xc, q(3.95), 0.2, red); drop(G, xa + half * 0.98, q(-4.0), 0.2, red);
    }
  };
  const drop = (G, x, y, r, col) => { const z = 0.096; fan(S, [[0, -r], [r * 0.6, 0], [0, r], [-r * 0.6, 0]].map(([a, b]) => G.p(x + a, y + b, z)), col, 1, bu); };

  // ================================================================ 上半截：白色金屬板的盒子
  const front = edge([E, ZF], [W, ZF]), west = edge([W, ZF], [W, BK]), east = edge([E, BK], [E, ZF]);
  {
    const G = front.G, w = front.w; board(G, 0, w, PB, PT); lines(G, w, 1.365, 1.365);
    // 名字：一排板子的高度、七格寬
    panel(S, G, 4.1, 13.65, 12.21, 13.63, 0.02, text, alu);
    vine(G, 14.35, 34.75, 4, 1, 0, { tip: true });
  }
  { // 西面：前段 14.6 公尺是圖案，後面素白牆＋幾道細長的窗
    const G = west.G, w = west.w, MW = 14.6; board(G, 0, MW, PB, PT, 0, 0.98); lines(G, MW, 1.33, 1.33); plain(G, MW, w, PB, PT + 0.06, white, 0, 0.97); G.box(P, MW - 0.1, MW + 0.1, PB, PT, 0, 0.13, white, 'flr');
    vine(G, 0.05, MW - 0.1, 3, 1, 3, { end: true });
    for (const [x, v] of [[15.6, 13.9], [18.3, 13.9], [15.6, 11.3], [18.3, 11.3], [18.3, 9.2]]) { G.box(np, x - 0.1, x + 2, v + 0.5, v + 0.62, 0, 0.22, white, 'ftdlr'); panel(GL, G, x, x + 1.9, v, v + 0.5, 0.03, null, dark); }
  }
  { // 東面：白板（圖案只有正面和西面）、前端的綠
    board(east.G, 0, east.w, PB, PT, 0, 0.98); lines(east.G, east.w, 1.3, 1.33);
  }

  // ================================================================ 下半截：柱子、玻璃、平台
  const col = (i) => C0 + CS * i, HW = 0.42;
  {
    const e = edge([C0, ZC - 0.55], [col(N), ZC - 0.55]), G = e.G; flat(P, down(rect(E, W, BK, ZF)), PB - 0.1, soff, 0.7);         // 白板底下那一圈
    plain(G, -HW, e.w + HW, G1 - 0.2, W0, white, 0.02);
    for (let i = 0; i < N; i++) { const a = CS * i + HW, b = CS * (i + 1) - HW; panel(K, G, a, b, W0, W1, 0, [0, 0.3, 3, 1], i < 2 ? glassC : green, 0.95 + 0.15 * rnd(i, 1)); for (const q of [1 / 3, 2 / 3]) panel(np, G, a + (b - a) * q - 0.035, a + (b - a) * q + 0.035, W0, W1, 0.03, null, white); }
    plain(G, -HW, e.w + HW, W1, PB, white, 0.02);
    for (let i = 0; i <= N; i++) { const x = col(i); F.box(P, x - HW, x + HW, i === 0 || i === N ? LO : FH, PB - 0.05, ZC - 0.8, ZC, white, 'flrb'); site.solid(x - HW, x + HW, ZC - 0.8, ZC, undefined, undefined, F); }
    // 一樓：退進去的玻璃，中間兩格是門
    const g = edge([C0, ZG], [col(N), ZG]), H = g.G; plain(H, -HW, g.w + HW, G1 - 0.02, CY + 0.3, white, 0);
    for (let i = 0; i < N; i++) {
      const a = CS * i + 0.3, b = CS * (i + 1) - 0.3, door = i === 2 || i === 3; H.box(P, CS * i - 0.3, a, FH, G1, -0.2, 0.05, white, 'flr');
      if (door) { panel(K, H, a, b, FH, G1, -0.1, [0, 0.3, 4, 1], C('#3b4246'), 1); H.box(n, a, b, 3.1, 3.2, -0.1, 0, steel, 'ftd', 0); for (const q of [0.25, 0.5, 0.75]) for (const s of [-0.1, 0.1]) H.box(n, a + (b - a) * q + s - 0.025, a + (b - a) * q + s + 0.025, FH + 0.7, FH + 1.6, -0.1, 0.02, steel, 'flr', 0); }
      else { H.box(P, a, b, FH, FH + 0.75, -0.2, 0, white, 'ft'); panel(K, H, a, b, FH + 0.75, G1, -0.1, [0, 0.3, 3, 1], i < 2 ? glassC : greenD, 1); for (const q of [1 / 3, 2 / 3]) panel(np, H, a + (b - a) * q - 0.03, a + (b - a) * q + 0.03, FH + 0.75, G1, -0.07, null, white); }
    }
    H.box(P, g.w - 0.3, g.w + 0.3, FH, G1, -0.2, 0.05, white, 'flr'); flat(P, down(rect(E + 0.8, W - 0.8, ZG, ZC - 0.55)), G1 - 0.05, soff, 0.62);
    // 平的灰雨棚
    const A0 = E - 0.1, A1 = W - 1.7, Z1 = 3.6; F.box(GL, A0, A1, CY, CY + 0.14, ZC, Z1, canopy, 'flrtd', 0); F.box(Q, A0 - 0.05, A1 + 0.05, CY - 0.06, CY + 0.22, Z1 - 0.02, Z1 + 0.06, C('#666e72'), 'fblrtd', 0); for (const x of [A0, A1]) F.box(Q, x - 0.05, x + 0.05, CY - 0.06, CY + 0.22, ZC, Z1 - 0.02, C('#666e72'), 'lrtd', 0);
    for (let i = 0; i < 6; i++) F.box(n, 8 + i * 5.2, 8.3 + i * 5.2, CY + 0.14, CY + 0.42, 3.0, 3.3, C('#3a3f43'), 'fblrt', 0);
    // 兩側面：西面三格綠玻璃（樓上、樓下），後面素牆；東面一排窗
    const wy = [[1.5, 4.6], [W0 - 0.1, W1 - 0.1]], X0 = E + 0.85, X1 = W - 0.85;
    for (const [p, q, west2] of [[[X1, ZG + 1.2], [X1, BK], true], [[X0, BK], [X0, ZG + 1.2], false]]) {
      const s = edge(p, q), M = s.G; plain(M, 0, s.w, LO, wy[0][0], white); plain(M, 0, s.w, wy[0][1], wy[1][0], white); plain(M, 0, s.w, wy[1][1], PB, white); for (const [a, b] of wy) { M.box(P, 0, s.w, b, b, -0.3, 0, white, 'd'); M.box(P, 0, s.w, a, a, -0.3, 0, white, 't'); }
      const cs = west2 ? [[0.5, 4.3], [5.0, 8.8], [9.5, 12.2]] : [[1, 4.8], [5.6, 9.4], [10.2, 14], [14.8, s.w - 0.5]]; let x = 0;
      for (const [a, b] of [...cs, [s.w, s.w]]) { for (const [y0, y1] of wy) { M.box(P, x, a, y0, y1, -0.3, 0, white, 'f' + (west2 || x > 0 ? 'l' : '') + (!west2 || a < s.w ? 'r' : '')); if (b > a) panel(K, M, a, b, y0, y1, -0.28, [0, 0.3, 3, 1], west2 ? (y0 < 3 ? greenD : green) : glassC, 1); } x = b; }
      if (west2) { panel(GL, M, 14.6, 16.6, 0, 2.6, 0.03, null, dark); panel(GL, M, 13.4, 15.2, 6.7, 7.2, 0.03, null, dark); panel(GL, M, 16.2, 17.8, 6.7, 7.2, 0.03, null, dark); }
      site.seg(...p, ...q, undefined, undefined, F);
    }
    site.seg(X0, ZG, X1, ZG, undefined, undefined, F);
  }

  // ================================================================ 門口：平台、寬台階（走得上去）、旗桿、橄欖綠花台
  const SX0 = 14.6, SX1 = W - 0.85, SZ = 1.3, TR = 0.8, NS = 6, RI = FH / NS;
  {
    flat(FL, rect(E + 0.85, W - 0.85, ZG, SZ), FH, C('#9a9c9d')); F.box(P, E + 0.85, SX0, LO, FH, ZG + 1.2, SZ, white, 'fl'); F.box(P, W - 0.85, W - 0.85, LO, FH, ZG + 1.2, SZ, white, 'r'); F.box(P, SX0, SX1, FH - RI, FH, ZG, SZ, step, 'f');
    for (let i = 1; i < NS; i++) F.box(P, SX0, SX1, LO, FH - RI * i, SZ + TR * (i - 1), SZ + TR * i, step, 'flrt', 3, i % 2 ? 0.94 : 1);
    if (kit.world.addGround) { const base = kit.baseY || 0; kit.world.addGround((x, z, py, st) => { // 台階：一階一階（steps）或一片斜坡給高度
      const dx = x - F.ax, dz = z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz; if (u < E + 0.85 || u > SX1 || v < ZG || v > SZ + TR * (NS - 1) + 0.1 || (u < SX0 && v > SZ)) return -1e9;
      const k = (v - SZ) / TR, h = base + (v <= SZ ? FH : st ? FH - RI * (1 + Math.floor(k)) : Math.min(FH, FH - RI * (k + 0.5))); return h <= py + 1.3 ? h : -1e9; }); }
    // 台階西邊的欄杆（隔開車道）、旗桿（素面旗）
    const r = (x, z0, y0, z1, y1) => { for (const h of [0.55, 1.0]) rod(n, F.p(x, y0 + h, z0), F.p(x, y1 + h, z1), 0.028, 0.028, steel, { seg: 4 }); const m = Math.max(1, Math.round(Math.abs(z1 - z0) / 1.6)); for (let i = 0; i <= m; i++) { const t = i / m, zc = z0 + (z1 - z0) * t, yc = y0 + (y1 - y0) * t; rod(n, F.p(x, yc, zc), F.p(x, yc + 1.0, zc), 0.028, 0.028, steel, { seg: 4 }); } };
    r(SX1 - 0.06, ZC + 0.1, FH, SZ, FH); r(SX1 - 0.06, SZ, FH, SZ + TR * 5, 0.12); site.seg(SX1, ZG, SX1, SZ + TR * 5, undefined, undefined, F); site.seg(SX0, SZ, SX0, SZ + TR * 5, undefined, undefined, F); site.seg(E + 0.85, ZG + 1.2, E + 0.85, SZ, undefined, undefined, F);
    [[18.5, '#2f4c9c'], [25.5, '#d8b92c'], [32.5, '#c03a40']].forEach(([x, c]) => { const z = SZ + TR * 4.4; cyl(n, F, x, z, 0.05, 0.04, 0, 4.7, steel, { seg: 6, m: 0 }); const cl = paint(c, 1.35), q = [[0.06, 2.6, 0], [0.62, 2.75, 0.14], [0.62, 4.45, 0.14], [0.06, 4.55, 0]].map(([a, y, d]) => F.p(x + a, y, z + d)); fan(np, q, cl); fan(np, q.slice().reverse(), cl, 0.75); site.post(x, z, 0.08, F); });
  }
  { // 橄欖綠花台：矮牆圍著一叢一叢的綠，前緣立體字
    const X0 = 4.6, X1 = 14.4, Z0 = SZ, Z1 = 11.5, H = 1.5; F.box(P, X0, X1, LO, H, Z1 - 0.3, Z1, olive, 'bt'); F.box(P, X0, X0 + 0.25, LO, H, Z0, Z1, olive, 'lt'); F.box(P, X1 - 0.25, X1, LO, H, Z0, Z1, olive, 'rt'); F.box(P, X0 - 0.15, X1 + 0.15, LO, 0.4, Z1, Z1 + 0.9, olive, 'flrt', 3, 1.12);
    flat(A, rect(X0 + 0.25, X1 - 0.25, Z0, Z1 - 0.3), H - 0.15, C('#5a4a38')); site.solid(X0, X1, Z0, Z1 + 0.9, undefined, undefined, F);
    const leafs = ['#4f7a35', '#6b8f3c', '#3f6630', '#8a9a3e'].map(C);
    const bush = (B, x, z, s, h, sd) => { // 不規則的一叢：每個頂點推進推出一點，一面一面平塗
      const c = leafs[sd % 4], R = [[0.75, 0], [1, 0.38], [0.72, 0.78], [0.12, 1]].map(([r, t], j) => Array.from({ length: 6 }, (_, k) => { const a = k * 1.0472 + sd + j * 0.4, q = r * s * (0.78 + 0.45 * rnd(k + sd * 7, j)); return F.p(x + Math.cos(a) * q, H - 0.2 + h * (t + 0.12 * (rnd(j + sd, k) - 0.5)), z + Math.sin(a) * q); }));
      for (let j = 0; j < 3; j++) for (let k = 0; k < 6; k++) { const m = (k + 1) % 6; fan(B, [R[j][m], R[j][k], R[j + 1][k], R[j + 1][m]], c, [0.62, 0.95, 1.15][j]); }
    };
    F.box(Q, X0 + 0.45, X1 - 0.45, H - 0.2, H + 0.42, Z1 - 1.15, Z1 - 0.5, C('#3f5f2c'), 'fblrt', 0, 1);
    for (let i = 0; i < 15; i++) { const f = i < 8, x = f ? X0 + 0.9 + i * 1.15 + 0.3 * rnd(i, 3) : X0 + 1.1 + (i - 8) * 1.3 + 0.4 * rnd(i, 3); bush(i % 3 ? n : Q, x, f ? Z1 - 1.5 - 0.7 * rnd(i, 1) : Z0 + 1.6 + rnd(i, 4) * 4.5, (f ? 0.55 : 0.8) + 0.3 * rnd(i, 7), f ? 0.9 + 0.5 * rnd(i, 5) : 1.1 + 0.6 * rnd(i, 5), i + 1); }
    // 立體字
    const g = edge([X0, Z1], [X1, Z1]).G; { const ol = shade(C('#6e7257'), 1.12), tw = X1 - X0; for (const [a, b, c, d] of [[0, tw, 0.4, 0.44], [0, tw, 1.42, H], [0, 0.45, 0.44, 1.42], [6.6, tw, 0.44, 1.42]]) panel(S, g, a, b, c, d, 0, blank, ol); }
    const word = (str, x, y, h, z, colr) => { const t = 0.085 * h; for (const ch of str) { const [w, ...ls] = GLYPH[ch]; for (const ln of ls) for (let i = 0; i < ln.length - 1; i++) { const p = [x + ln[i][0] * h, y + ln[i][1] * h], q = [x + ln[i + 1][0] * h, y + ln[i + 1][1] * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, e = ln.length > 3 ? 0.028 * h : 0, R = (c, s, d, zc) => g.p(c[0] - uy * t * s + ux * d, c[1] + ux * t * s + uy * d, zc); fan(S, [R(p, -1, -e, z), R(q, -1, e, z), R(q, 1, e, z), R(p, 1, -e, z)], colr, 1, bu); fan(ns, [R(p, -1, -e, z - 0.1), R(q, -1, e, z - 0.1), R(q, -1, e, z), R(p, -1, -e, z)], C('#3c4660'), 1, bu); fan(ns, [R(q, -1, e, z - 0.1), R(p, -1, -e, z - 0.1), R(p, 1, -e, z - 0.1), R(q, 1, e, z - 0.1)], C('#3c4660'), 1, bu); } x += (w + 0.18) * h; } };
    word('PLAZA AURORA', 0.55, 2.42, 0.62, 0.02, { r: 0.2, g: 0.33, b: 1.75 }); g.box(n, 0.4, 7.2, 2.28, 2.38, -0.1, 0, C('#3a3d40'), 'fbtdlr', 0); for (const x of [0.6, 3.8, 7.0]) g.box(n, x - 0.04, x + 0.04, H, 2.3, -0.09, -0.01, C('#3a3d40'), 'fblr', 0);
    panel(S, g, 0.45, 6.6, 0.44, 1.42, 0, kit.art(610, 97, (q, w, h) => { q.fillStyle = '#6e7257'; q.fillRect(0, 0, w, h); q.fillStyle = '#eef0ea'; q.textBaseline = 'alphabetic'; q.font = '700 52px "Barlow Condensed", "Arial Narrow", sans-serif'; for (const [t, y, f] of [['SARAWAK', 0.46, 0.55], ['TOURISM BOARD', 0.95, 0.98]]) { q.save(); q.translate(4, h * y); q.scale(w * f * 0.98 / q.measureText(t).width, 1.12); q.fillText(t, 0, 0); q.restore(); } }), WHITE, 1.12);
  }

  // ================================================================ 後段（往西南一路進去，大半在玩家走不到的地方）
  const R0 = 6.7, R1 = 36.4, RB = -82.4;
  {
    const w = edge([R1, BK], [R1, RB]), e = edge([R0, RB], [R0, BK]), b = edge([R1, RB], [R0, RB]), M = w.G;
    plain(M, 0, w.w, LO, 1.4); plain(M, 0, w.w, 3.9, 5.7); plain(M, 0, w.w, 7.6, PB); for (const [y0, y1] of [[1.4, 3.9], [5.7, 7.6]]) { for (let i = 0; i <= 11; i++) { const x = Math.min(w.w - 0.6, i * w.w / 11 - (i ? 0.3 : 0)); M.box(P, x, x + 0.6, y0, y1, -0.3, 0, white, i < 11 ? 'flr' : 'fl'); } panel(K, M, 0, w.w, y0, y1, -0.28, [0, 0.3, 40, 1], glassC, 1); M.box(P, 0, w.w, y0, y0, -0.3, 0, white, 't'); M.box(P, 0, w.w, y1, y1, -0.3, 0, white, 'd'); }
    plain(M, 0, 4.6, PB, PT); panel(K, M, 4.6, 31, PB + 0.4, PT - 0.5, 0.12, [0, 0, 18, 4], C('#5f9b86'), 1); M.box(P, 4.6, 31, PB, PB + 0.4, 0, 0.14, white, 'ftdlr'); M.box(P, 4.6, 31, PT - 0.5, PT, 0, 0.14, white, 'ftdlr'); plain(M, 31, w.w, PB, PT); for (let i = 0; i < 5; i++) panel(GL, M, 34 + i * 5, 37.4 + i * 5, 11.6, 13.2, 0.03, null, dark);
    plain(e.G, 0, e.w, LO, PT); for (let i = 0; i < 9; i++) for (const y of [1.6, 5.8]) panel(GL, e.G, 2 + i * 6.6, 6.8 + i * 6.6, y, y + 2, 0.03, null, dark); plain(b.G, 0, b.w, LO, PT); for (let i = 0; i < 5; i++) panel(GL, b.G, 2 + i * 5.6, 6 + i * 5.6, 5.8, 7.6, 0.03, null, dark);
    for (const s of [edge([W, BK], [R1, BK]), edge([R0, BK], [E, BK])]) plain(s.G, 0, s.w, PB - 0.1, PT + 0.06, white); { const s = edge([W - 0.85, BK], [R1, BK]), t = edge([R0, BK], [E + 0.85, BK]); plain(s.G, 0, s.w, LO, PB - 0.1); plain(t.G, 0, t.w, LO, PB - 0.1); }
    site.seg(R1, BK, R1, RB, undefined, undefined, F); site.seg(R0, RB, R0, BK, undefined, undefined, F); site.seg(W - 0.85, BK, R1, BK, undefined, undefined, F); site.seg(R0, BK, E + 0.85, BK, undefined, undefined, F);
    // 屋頂：淺灰、一圈矮邊、一格一格的小通風管、機房和四個藍水塔
    const o = [[E, ZF], [W, ZF], [W, BK], [R1, BK], [R1, RB], [R0, RB], [R0, BK], [E, BK]], t = 0.3, i = [[E + t, ZF - t], [W - t, ZF - t], [W - t, BK + t], [R1 - t, BK + t], [R1 - t, RB + t], [R0 + t, RB + t], [R0 + t, BK + t], [E + t, BK + t]], top = PT + 0.06;
    flat(P, rect(E + t, W - t, BK + t, ZF - t), DK, roofC); flat(P, rect(R0 + t, R1 - t, RB + t, BK + t), DK, roofC, 0.97);
    o.forEach((a, k) => { const j = (k + 1) % 8, y = k > 2 && k < 6 ? PT : top; fan(P, [a, o[j], i[j], i[k]].map((p) => F.p(p[0], y, p[1])), white); const g = edge(i[j], i[k]); plain(g.G, 0, g.w, DK, y, white, 0, 0.8); });
    for (let a = 0; a < 6; a++) for (let c = 0; c < 4; c++) { const x = 8 + a * 5.2, z = -3 - c * 4.4; if (x < 19 && z < -10) continue; F.box(n, x, x + 0.5, DK, DK + 0.7, z - 0.5, z, C('#5d6367'), 'fblrt', 0); }
    F.box(P, 8.5, 18, DK, DK + 2.6, -17, -12.4, white, 'fblr'); F.box(Q, 8.2, 18.3, DK + 2.6, DK + 2.85, -17.3, -12.1, C('#7d8286'), 'fblrtd', 0); F.box(P, 9, 14.6, DK, DK + 0.7, -22.4, -17.6, white, 'fblrt'); for (const [x, z] of [[10.4, -18.9], [13.2, -18.9], [10.4, -21.3], [13.2, -21.3]]) cyl(Q, F, x, z, 1.1, 1.05, DK + 0.7, DK + 2.5, C('#2f6fc0'), { seg: 10, m: 0, top: true });
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
