// 瑪格烈達堡（Fort Margherita，1879）：砂拉越河北岸的白色堡壘。
// 左後方是三層樓的方形主樓（城垛、後角一座八角樓梯塔），前面一圈 4.5 公尺高的白牆圍著院子；
// 左前角是圓碉樓（一圈木柱撐著尖錐木瓦頂），右側另一座小圓塔。
// 參考：/home/claude/refs/landmarks/fortmargherita_overview.jpg、fortmargherita_tower.jpg
import { C, LIME, Frame, shade, wall, row, shutters, panel, hood, crenels, band, rectWalls, cyl, disc, fan, hipRoof } from '../lmkit.js';
const THREE = window.THREE, TAU = Math.PI * 2;

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), L = site.K('parts'), Q = site.K('prop'), R = site.K('tile'), A = site.K('awn'), S = site.K('lsign');
  const n = site.N('prop'), nt = site.N('lwall');
  const white = LIME, base = shade(LIME, 0.8), stain = shade(LIME, 0.74), brown = C('#93624a'), timber = C('#6e645b'), dark = C('#221d19');
  const shingle = shade(C('#5d5048'), 1.2), post = C('#6f665c'), under = C('#3a322c');

  // 從 F0 裡的一點 (x, z) 開一道牆的牆面座標：沿 (tx, tz) 往右，外側是 (−tz, tx)
  const wallFrame = (F0, x, z, tx, tz) => {
    const p = F0.p(x, 0, z), l = Math.hypot(tx, tz); tx /= l; tz /= l;
    return new Frame(p[0], p[2], F0.tx * tx + F0.nx * tz, F0.tz * tx + F0.nz * tz, F0.nx * tx - F0.tx * tz, F0.nz * tx - F0.tz * tz);
  };
  // 朝向決定的明暗：正面最亮、背面最暗（跟方塔同一套）
  const face = (nx, nz) => { const l = Math.hypot(nx, nz) || 1; return 0.91 + 0.09 * nz / l; };
  // 十字形箭孔：深色的細縫，上下各一條短橫（塔上的「工」字形），外圍一圈淺淺的線腳
  const cross = (G, x, y, s = 1) => {
    const b = (x0, x1, y0, y1) => G.box(n, x0, x1, y0, y1, -0.02, 0.014, dark, 'f', 0);
    b(x - 0.05 * s, x + 0.05 * s, y - 0.5 * s, y + 0.5 * s); b(x - 0.34 * s, x - 0.05 * s, y - 0.05 * s, y + 0.05 * s); b(x + 0.05 * s, x + 0.34 * s, y - 0.05 * s, y + 0.05 * s);
    G.box(nt, x - 0.22 * s, x + 0.22 * s, y + 0.56 * s, y + 0.66 * s, 0, 0.06, white, 'flrtd', 0); G.box(nt, x - 0.22 * s, x + 0.22 * s, y - 0.66 * s, y - 0.56 * s, 0, 0.06, white, 'flrtd', 0);
  };
  const slot = (G, x, y0, y1) => G.box(n, x - 0.06, x + 0.06, y0, y1, -0.02, 0.014, dark, 'f', 0);

  // ================================================================ 主樓
  // 主樓比院子歪十四度左右，自己開一個座標 KF（原點在主樓中心）
  const KF = (() => { const p = F.p(-9.3, 0, -13.85), c = 0.971, s = -0.239; return new Frame(p[0], p[2], F.tx * c + F.nx * s, F.tz * c + F.nz * s, F.nx * c - F.tx * s, F.nz * c - F.tz * s); })();
  const kx0 = -4.1, kx1 = 4.1, kz0 = -3.55, kz1 = 4.05, B1 = 3.2, B2 = 7.0, PT = 12.3;
  // 窗：褐色百葉、兩旁鋸齒狀的隅石、上面一道厚厚的半圓拱
  const keepWin = (G, h, k) => {
    const c = (h.x0 + h.x1) / 2, r = (h.x1 - h.x0) / 2;
    shutters(L, G, h.x0, h.x1, h.y0, h.y1, -0.24, brown, 2, 0.95);
    G.box(P, h.x0 - 0.18, h.x1 + 0.18, h.y0 - 0.14, h.y0, 0, 0.13, white, 'flrtd', 0, k);
    hood(P, G, c, h.y1 + 0.02, r + 0.06, 0.2, 0.12, shade(white, k), { seg: 8 });
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) { const wd = i % 2 ? 0.16 : 0.34, a = c + s * (r + 0.05), b = a + s * wd, y = h.y0 + 0.06 + i * 0.42; G.box(nt, Math.min(a, b), Math.max(a, b), y, y + 0.36, 0, 0.08, white, 'flrtd', 0, k); }
    }
    G.box(nt, c - 0.13, c + 0.13, h.y1 + r + 0.02, h.y1 + r + 0.42, 0, 0.17, white, 'flrtd', 0, k);           // 拱心石
    disc(n, G, c, h.y1 + 0.26, 0.13, 0.02, C('#c9b26a'), { seg: 8 }); disc(n, G, c, h.y1 + 0.26, 0.07, 0.03, C('#a8322a'), { seg: 6 });
  };
  for (const { G, w, side } of rectWalls(KF, kx0, kx1, kz0, kz1)) {
    const k = { front: 1, back: 0.84, left: 0.94, right: 0.92 }[side], one = (cx, ww, y0, y1) => ({ x0: cx - ww / 2, x1: cx + ww / 2, y0, y1, cx });
    // 樓梯塔在後右角：背面的左端、右面的右端要讓開
    const a = side === 'back' ? 2.5 : 0.4, b = side === 'right' ? w - 2.5 : w - 0.4, m = (a + b) / 2;
    const topW = side === 'left' || side === 'back' ? row(a, b, { n: 2, w: 1.1, y0: 8.45, y1: 10.1 }) : [one(m, 1.1, 8.45, 10.1)];
    const midW = [one(m, 1.1, 4.5, 6.05)];
    const small = side === 'back' ? [one(a + 0.55, 0.7, 4.0, 4.75), one(b - 0.55, 0.7, 4.0, 4.75)] : [];
    const door = side === 'left' ? [one(m - 0.3, 1.6, 0.12, 2.35)] : [];
    wall(P, G, 0, w, 0, B1, door, white, { k, depth: 0.4 });
    wall(P, G, 0, w, B1, B2, [...midW, ...small], white, { k, depth: 0.26 });
    wall(P, G, 0, w, B2, PT, topW, white, { k, depth: 0.26 });
    for (const h of [...topW, ...midW]) keepWin(G, h, k);
    for (const h of small) { panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.24, null, dark); G.box(n, h.cx - 0.03, h.cx + 0.03, h.y0, h.y1, -0.23, -0.2, timber, 'flr', 0); G.box(nt, h.x0 - 0.08, h.x1 + 0.08, h.y0 - 0.1, h.y0, 0, 0.08, white, 'flrtd', 0, k); }
    G.box(P, -0.08, w + 0.08, 0, 0.45, 0, 0.08, base, door.length ? '' : 'ft', 3, k);
    for (const h of door) {
      G.box(P, -0.08, h.x0 - 0.2, 0, 0.45, 0, 0.08, base, 'frt', 3, k); G.box(P, h.x1 + 0.2, w + 0.08, 0, 0.45, 0, 0.08, base, 'flt', 3, k);
      // 厚木板門：直板、橫檔、門環
      panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.36, null, C('#7d6552'));
      for (let i = 0; i <= 6; i++) { const x = h.x0 + (h.x1 - h.x0) * i / 6; G.box(n, Math.max(h.x0, x - 0.015), Math.min(h.x1, x + 0.015), h.y0, h.y1, -0.36, i === 3 ? -0.31 : -0.345, C('#40332a'), 'flr', 0); }
      for (const y of [0.55, 1.25, 1.95]) G.box(n, h.x0 + 0.05, h.x1 - 0.05, y, y + 0.12, -0.36, -0.32, C('#5c493b'), 'ftd', 0);
      G.box(P, h.x0 - 0.3, h.x1 + 0.3, 0, 0.12, 0, 0.55, base, 'flrt');
      // 年份、盾徽、上面一道拱
      const c = h.cx;
      panel(S, G, c - 0.42, c + 0.42, 2.5, 2.84, 0.015, kit.label('1880', { w: 0.84, h: 0.34, bg: '#f1efe6', fg: '#1d1a18', font: 'serif', px: 130 }), shade(LIME, 1));
      hood(P, G, c, 3.34, 0.62, 0.17, 0.13, shade(white, k), { seg: 10 });
      G.box(P, c - 0.95, c - 0.6, 3.18, 3.36, 0, 0.13, white, 'flrtd', 0, k); G.box(P, c + 0.6, c + 0.95, 3.18, 3.36, 0, 0.13, white, 'flrtd', 0, k);
      panel(S, G, c - 0.38, c + 0.38, 3.08, 3.9, 0.12, kit.art(110, 118, arms));
      G.box(P, c - 0.42, c + 0.42, 3.04, 3.94, 0, 0.1, white, 'flrtd', 0, k);
      // 門楣燈
      G.box(n, h.x1 + 0.35, h.x1 + 0.6, 2.75, 2.95, 0, 0.3, C('#55524c'), 'flrtd', 0);
    }
    // 腰線：門上面那一段讓給拱
    const cut = door.length ? [[-0.08, door[0].cx - 0.95], [door[0].cx + 0.95, w + 0.08]] : [[-0.08, w + 0.08]];
    for (const [x0, x1] of cut) { band(P, G, x0, x1, B1 - 0.1, 0.2, 0.1, white, 'flrtd', k); }
    band(P, G, -0.08, w + 0.08, B2 - 0.1, 0.2, 0.1, white, 'ftd', k);
    // 地面層的射擊孔
    const s0 = side === 'left' ? [m + 1.3, m + 2.1, m + 2.9, a + 0.6] : side === 'front' || side === 'right' ? [m - 1.4, m, m + 1.4] : [m - 1.8, m - 0.6, m + 0.6, m + 1.8];
    for (const x of s0) slot(G, x, 1.1, 1.75);
    if (topW.length === 2) cross(G, m, 9.3, 0.75); else { cross(G, m - 1.75, 9.3, 0.75); cross(G, m + 1.75, 9.3, 0.75); }
    // 牆頂線腳和城垛
    band(P, G, -0.12, w + 0.12, 11.55, 0.14, 0.1, white, 'ftd', k); band(P, G, -0.16, w + 0.16, 11.69, 0.14, 0.16, white, 'ftd', k);
    G.box(P, 0, w, 11.6, PT, -0.45, -0.449, white, 'b', 3, 1.2);
    fan(P, [G.p(0, PT, 0), G.p(w, PT, 0), G.p(w, PT, -0.45), G.p(0, PT, -0.45)], white, 0.95);
    { const e = side === 'left' || side === 'right' ? 0.91 : 0; crenels(P, G, e, w - e, PT, shade(white, k), { w: 0.72, gap: 0.46, h: 0.72, t: 0.45 }); }   // 轉角那一塊由前後兩面畫，不重疊
  }
  fan(A, [KF.p(kx0, 11.6, kz1), KF.p(kx1, 11.6, kz1), KF.p(kx1, 11.6, kz0), KF.p(kx0, 11.6, kz0)], C('#8f8f8a'));
  // 轉角的落水管
  cyl(n, KF, kx0 - 0.09, kz1 - 0.35, 0.06, 0.06, 0, 11.5, shade(LIME, 0.6), { seg: 6, m: 0 });

  // 八角樓梯塔（後右角，比主樓高四公尺）
  const tx = 3.2, tz = -2.6, ap = 1.42, TT = 16.1;
  const oct = (a, i) => { const t = TAU * i / 8, nx = Math.cos(t), nz = Math.sin(t), h = a * Math.tan(Math.PI / 8); return { G: wallFrame(KF, tx + nx * a - nz * h, tz + nz * a + nx * h, nz, -nx), w: h * 2, nx, nz }; };
  for (let i = 0; i < 8; i++) {
    const { G, w, nx, nz } = oct(ap, i), o = oct(ap + 0.2, i), k = face(nx, nz), out = nx > -0.1 && nz < 0.1;
    wall(P, G, 0, w, 0, 14.9, null, white, { k });
    fan(P, [G.p(0, 14.6, 0), G.p(w, 14.6, 0), o.G.p(o.w, 14.95, 0), o.G.p(0, 14.95, 0)], white, k * 0.72);     // 往外挑出的一圈
    wall(P, o.G, 0, o.w, 14.95, TT, null, white, { k });
    band(P, o.G, -0.03, o.w + 0.03, 15.3, 0.12, 0.07, white, 'ftd', k);
    o.G.box(P, o.w / 2 - 0.36, o.w / 2 + 0.36, TT, TT + 0.72, -0.34, 0, white, 'fblrt', 3, k);
    fan(P, [o.G.p(0, TT, 0), o.G.p(o.w, TT, 0), o.G.p(o.w - 0.14, TT, -0.34), o.G.p(0.14, TT, -0.34)], white, 0.95);
    fan(P, [o.G.p(o.w - 0.14, 15.4, -0.34), o.G.p(0.14, 15.4, -0.34), o.G.p(0.14, TT, -0.34), o.G.p(o.w - 0.14, TT, -0.34)], white, 0.75);
    if (out) {
      band(P, G, -0.03, w + 0.03, B1 - 0.1, 0.2, 0.1, white, 'ftd', k); band(P, G, -0.03, w + 0.03, B2 - 0.1, 0.2, 0.1, white, 'ftd', k); band(P, G, -0.03, w + 0.03, 11.62, 0.2, 0.12, white, 'ftd', k);
      G.box(P, -0.03, w + 0.03, 0, 0.45, 0, 0.08, base, 'ft', 3, k);
      for (const y of [1.7, 4.3, 5.9, 8.2, 10.2]) cross(G, w / 2, y, 0.85);
    }
    cross(G, w / 2, 13.4, 0.95);
  }
  { const pts = []; for (let i = 7; i >= 0; i--) { const t = TAU * (i + 0.5) / 8, r = (ap + 0.1) / Math.cos(Math.PI / 8); pts.push(KF.p(tx + Math.cos(t) * r, 15.4, tz + Math.sin(t) * r)); } fan(A, pts, C('#8f8f8a')); }
  // 旗桿：主樓屋頂上三根，正中掛砂拉越州旗的紅黑黃
  for (const [x, z, h] of [[-1.9, 1.2, 15.6], [-0.7, 1.2, 16.6], [0.5, 1.2, 15.6]]) { cyl(Q, KF, x, z, 0.05, 0.03, 11.6, h, C('#e9e7df'), { seg: 6, m: 0 }); cyl(n, KF, x, z, 0.07, 0.07, h, h + 0.12, C('#e0a11b'), { seg: 6, m: 0, top: true }); }
  { const G = wallFrame(KF, -0.7, 1.2, 1, 0), q = (pts, c) => fan(A, pts.map(([x, y]) => G.p(x, y, 0)), c); // 黃底、黑紅斜帶
    q([[0.05, 15.25], [1.75, 15.25], [1.75, 16.4], [0.05, 16.4]], C('#f2c41d'));
    for (const z of [0.015, -0.015]) { const d = (pts, c) => fan(A, (z > 0 ? pts : pts.slice().reverse()).map(([x, y]) => G.p(x, y, z)), c); d([[1.35, 15.25], [1.75, 15.25], [1.75, 15.52], [0.45, 16.4], [0.05, 16.4], [0.05, 16.13]], C('#1a1a1a')); }
    for (const z of [0.03, -0.03]) { const d = (pts, c) => fan(A, (z > 0 ? pts : pts.slice().reverse()).map(([x, y]) => G.p(x, y, z)), c); d([[1.55, 15.25], [1.75, 15.25], [1.75, 15.385], [0.25, 16.4], [0.05, 16.4], [0.05, 16.265]], C('#c0251f')); } }

  // ================================================================ 圍牆
  const WH = 4.5, TK = 0.6, DR = [-13.6, 15.6], TR = [13.9, 8.7];
  const line = [[-9.6, -10.4], [-7.0, -0.9], [-15.8, 6.3], [-15.1, 13.5], [-13.6, 15.87], [-4.6, 18.8], [7.4, 15.4], [11.5, 11.4], TR, [12.2, -0.2], [0.3, -3.4]];
  // 折線往內推 d 公尺（負的往外），轉角接好
  const inset = (pl, d) => pl.map((p, i) => {
    const e = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z); return [z / l, -x / l]; };       // 往內的法線
    const u = i ? e(pl[i - 1], p) : null, v = i < pl.length - 1 ? e(p, pl[i + 1]) : null;
    if (!u || !v) { const q = u || v; return [p[0] + q[0] * d, p[1] + q[1] * d]; }
    const c = 1 + u[0] * v[0] + u[1] * v[1]; return [p[0] + (u[0] + v[0]) * d / c, p[1] + (u[1] + v[1]) * d / c];
  });
  // 沿著折線的一條：外緣往內 d0、內緣往內 d1，高度 y0..y1
  const strip = (B, pl, d0, d1, y0, y1, col, f) => {
    const a = inset(pl, d0), b = inset(pl, d1), v = (p, y) => F.p(p[0], y, p[1]);
    for (let i = 0; i < pl.length - 1; i++) {
      const L2 = Math.hypot(a[i + 1][0] - a[i][0], a[i + 1][1] - a[i][1]) / 3, t = [[0, y0 / 3], [L2, y0 / 3], [L2, y1 / 3], [0, y1 / 3]], ks = face(-(a[i + 1][1] - a[i][1]), a[i + 1][0] - a[i][0]);
      if (f.includes('o')) fan(B, [v(a[i], y0), v(a[i + 1], y0), v(a[i + 1], y1), v(a[i], y1)], col, ks, t);
      if (f.includes('i')) fan(B, [v(b[i + 1], y0), v(b[i], y0), v(b[i], y1), v(b[i + 1], y1)], col, 0.88, t);
      if (f.includes('t')) fan(B, [v(a[i], y1), v(a[i + 1], y1), v(b[i + 1], y1), v(b[i], y1)], col, 1);
      if (f.includes('d')) fan(B, [v(b[i], y0), v(b[i + 1], y0), v(a[i + 1], y0), v(a[i], y0)], col, 0.55);
    }
  };
  // 每一段牆開什麼：[牆的起點終點各讓開多少, 上排小方孔幾個, 下排窗的位置（0..1）]
  const spec = [[2, 0.6, 3, []], [0.6, 0.4, 5, [0.3, 0.7]], [0.4, 1.2, 4, [0.3, 0.74]], null, [2.4, 0.3, 4, [0.3, 0.76]], [0.3, 0.3, 6, [0.17, 0.5, 0.83]], [0.3, 0.3, 3, [0.5]], null, [2.2, 0.4, 4, [0.55]], [0.5, 0.6, 6, [0.25]]];
  const curtain = (F0, a, b, sp, k) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), G = wallFrame(F0, a[0], a[1], b[0] - a[0], b[1] - a[1]); let up = [], lo = [];
    if (sp) { up = row(sp[0], len - sp[1], { n: sp[2], w: 0.46, y0: 3.25, y1: 3.95 }); lo = sp[3].map((t) => { const cx = sp[0] + (len - sp[0] - sp[1]) * t; return { x0: cx - 0.72, x1: cx + 0.72, y0: 0.55, y1: 1.85, cx }; }); }
    if (sp && sp[4]) lo.push(sp[4]);
    wall(P, G, 0, len, 0, 2.6, lo, white, { k, depth: 0.42, kr: 0.8 });
    wall(P, G, 0, len, 2.6, WH, up, white, { k, depth: 0.42, kr: 0.78 });
    for (const h of up) panel(P, G, h.x0, h.x1, h.y0, h.y1, -0.42, null, shade(C('#8d8a82'), 0.5));
    for (const h of lo) {
      if (h.gate) { panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.4, null, C('#6d5847')); for (let i = 1; i < 8; i++) { const x = h.x0 + (h.x1 - h.x0) * i / 8; G.box(n, x - 0.015, x + 0.015, h.y0, h.y1, -0.4, i === 4 ? -0.34 : -0.38, C('#3b2f27'), 'flr', 0); } continue; }
      // 深色厚木窗：外框、直板、鐵條
      const fr = C('#8a8178'); panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.41, null, C('#453e38'));
      G.box(n, h.x0, h.x1, h.y1 - 0.1, h.y1, -0.41, -0.3, fr, 'fd', 0); G.box(n, h.x0, h.x1, h.y0, h.y0 + 0.08, -0.41, -0.3, fr, 'ft', 0);
      G.box(n, h.x0, h.x0 + 0.09, h.y0, h.y1, -0.41, -0.3, fr, 'fr', 0); G.box(n, h.x1 - 0.09, h.x1, h.y0, h.y1, -0.41, -0.3, fr, 'fl', 0);
      for (const t of [0.27, 0.5, 0.73]) { const x = h.x0 + (h.x1 - h.x0) * t; G.box(n, x - 0.025, x + 0.025, h.y0, h.y1, -0.41, -0.36, timber, 'flr', 0); }
      for (const y of [h.y0 + 0.36, h.y1 - 0.42]) G.box(n, h.x0 + 0.09, h.x1 - 0.09, y, y + 0.07, -0.41, -0.35, timber, 'ftd', 0);
    }
  };
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], sp = spec[i] && spec[i].slice(), k = face(-(b[1] - a[1]), b[0] - a[0]);
    if (i === 9) sp[4] = { x0: 5.2, x1: 7.4, y0: 0, y1: 2.5, gate: true };                              // 後面的院門
    curtain(F, a, b, sp, k);
    site.seg(a[0], a[1], b[0], b[1]);
  }
  strip(P, line, TK, TK, 0, WH, white, 'i');                                    // 牆的內側
  strip(P, line, -0.08, TK + 0.06, WH, WH + 0.13, stain, 'oitd');               // 牆頂壓條
  strip(P, line.slice(1, 10), TK, TK + 1.3, 2.75, 2.95, shade(LIME, 0.72), 'itd');  // 牆內的走道
  { const pl = inset(line.slice(1, 10), TK + 1.15); for (let i = 0; i < pl.length - 1; i++) { const l = Math.hypot(pl[i + 1][0] - pl[i][0], pl[i + 1][1] - pl[i][1]), m = Math.max(1, Math.round(l / 3)); for (let j = 0; j < m; j++) { const x = pl[i][0] + (pl[i + 1][0] - pl[i][0]) * (j + 0.5) / m, z = pl[i][1] + (pl[i + 1][1] - pl[i][1]) * (j + 0.5) / m; F.box(P, x - 0.15, x + 0.15, 0, 2.75, z - 0.15, z + 0.15, white, 'fblr'); } } }
  // 院子的地面（草地）
  { const pl = [...inset(line, 0.3), [-3.4, -8.2], [-5, -11.2]], tri = THREE.ShapeUtils.triangulateShape(pl.map((p) => new THREE.Vector2(p[0], p[1])), []);
    for (const t of tri) { let q = t.map((i) => pl[i]); const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]); if (ar > 0) q = [q[0], q[2], q[1]]; fan(A, q.map((p) => F.p(p[0], 0.06, p[1])), C('#7f9150')); } }

  // ================================================================ 圓塔
  // 稍微內彎的尖錐木瓦頂：[半徑, 高度] 由下往上一圈一圈接
  const shingles = (x, z, prof, seg = 20) => {
    let v = 0;
    for (let j = 0; j < prof.length - 1; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], sl = Math.hypot(r0 - r1, y1 - y0) / 2.4;
      for (let i = 0; i < seg; i++) {
        const a0 = TAU * i / seg, a1 = TAU * (i + 1) / seg, q = (a, r, y) => F.p(x + Math.cos(a) * r, y, z + Math.sin(a) * r), u = (a, r) => -a * r / 2.4, k = (0.88 + 0.12 * Math.sin((a0 + a1) / 2)) * (i % 2 ? 0.95 : 1.03);
        if (r1 > 0.01) fan(R, [q(a1, r0, y0), q(a0, r0, y0), q(a0, r1, y1), q(a1, r1, y1)], shingle, k, [[u(a1, r0), v], [u(a0, r0), v], [u(a0, r1), v + sl], [u(a1, r1), v + sl]]);
        else fan(R, [q(a1, r0, y0), q(a0, r0, y0), q(a0, 0, y1)], shingle, k, [[u(a1, r0), v], [u(a0, r0), v], [u((a0 + a1) / 2, r0), v + sl]]);
      }
      v += sl;
    }
    const [r, y] = prof[0]; cyl(Q, F, x, z, r - 0.03, r, y - 0.14, y, under, { seg, m: 0, bottom: true, k0: 0.9 });   // 簷口和簷下
  };
  const radial = (c, r, a) => wallFrame(F, c[0] + Math.cos(a) * r, c[1] + Math.sin(a) * r, Math.sin(a), -Math.cos(a));
  // 大圓碉樓：實心圓筒 + 八根木柱 + 尖頂
  {
    const [x, z] = DR, r = 2.4, H = 6.5;
    cyl(P, F, x, z, r + 0.04, r, 0, H, white, { seg: 28, k0: 0.93 }); cyl(P, F, x, z, r + 0.07, r + 0.07, H, H + 0.12, stain, { seg: 28, top: true, bottom: true });
    for (let i = 0; i < 6; i++) { const G = radial(DR, r + 0.035, Math.PI * (0.32 + i * 0.19)); slot(G, 0, 1.9, 2.65); }
    for (let i = 0; i < 8; i++) { const a = TAU * (i + 0.5) / 8; cyl(Q, F, x + Math.cos(a) * 2.02, z + Math.sin(a) * 2.02, 0.1, 0.09, H + 0.12, 8.5, post, { seg: 6, m: 0 }); }
    cyl(Q, F, x, z, 2.14, 2.14, 8.22, 8.4, under, { seg: 16, m: 0 });                                    // 柱頂一圈橫樑
    cyl(n, F, x, z, 0.16, 0.12, H + 0.12, H + 0.85, dark, { seg: 8, m: 0, top: true });                  // 中間的小台座
    shingles(x, z, [[2.8, 8.45], [1.9, 9.1], [0.95, 10.35], [0, 11.75]]);
    site.post(x, z, r + 0.05);
  }
  // 右側的小圓塔：圓筒直接頂著尖錐頂
  {
    const [x, z] = TR, r = 1.95, H = 5.75;
    cyl(P, F, x, z, r + 0.03, r, 0, H, white, { seg: 24, k0: 0.93 });
    for (let i = 0; i < 6; i++) { const G = radial(TR, r + 0.02, -0.75 + i * 0.5); slot(G, 0, 1.9, 2.65); G.box(n, -0.2, 0.2, 4.95, 5.4, -0.06, 0.02, dark, 'f', 0); G.box(nt, -0.28, 0.28, 4.85, 4.95, -0.06, 0.07, white, 'flrtd', 0); }
    shingles(x, z, [[2.5, 5.75], [1.6, 6.35], [0.8, 7.4], [0, 8.6]], 18);
    site.post(x, z, r + 0.05);
  }

  // ================================================================ 後面的附屬小屋（四坡木瓦頂），和接回主樓的一小段牆
  {
    const x0 = 5.2, x1 = 10.7, z0 = 6.45, z1 = 12.2, y = 3.3;
    for (const { G, w, side } of rectWalls(KF, x0, x1, z0, z1)) {
      const k = side === 'front' ? 1 : side === 'back' ? 0.84 : 0.92, hs = side === 'left' ? [{ x0: w / 2 - 0.5, x1: w / 2 + 0.5, y0: 0, y1: 2.3, d: 1 }] : row(0.6, w - 0.6, { n: 2, w: 0.95, y0: 1.15, y1: 2.35 });
      wall(P, G, 0, w, 0, y, hs, white, { k, depth: 0.2 });
      for (const h of hs) { shutters(L, G, h.x0, h.x1, h.y0, h.y1, -0.18, brown, h.d ? 1 : 2, 0.95); if (!h.d) G.box(nt, h.x0 - 0.08, h.x1 + 0.08, h.y0 - 0.09, h.y0, 0, 0.08, white, 'flrtd', 0, k); }
      G.box(P, 0, w, 0, 0.3, 0, 0.05, base, side === 'left' ? '' : 'ft', 3, k);
      for (let x = 0.4; x < w; x += 0.72) G.box(nt, x, x + 0.14, y - 0.4, y - 0.12, 0, 0.12, shade(C('#6b4636'), 1), 'flrtd', 0);
    }
    hipRoof(R, KF, x0, x1, z0, z1, y, 1.9, 0.5, shade(shingle, 1.1), { soffit: under, SB: Q, fascia: under });
    site.solid(x0, x1, z0, z1, undefined, undefined, KF);
    const a = [5.45, 6.6], b = [3.7, 2.9], G = wallFrame(KF, a[0], a[1], b[0] - a[0], b[1] - a[1]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    curtain(KF, a, b, [0.4, 0.5, 2, []], 0.9);
    G.box(P, 0, len, 0, WH, -TK, -TK + 0.01, white, 'bl', 3, 1.3); G.box(P, -0.05, len, WH, WH + 0.13, -TK - 0.06, 0.08, stain, 'fbltd');
    site.seg(a[0], a[1], b[0], b[1], undefined, undefined, KF);
  }

  // ---- 碰撞：主樓、樓梯塔
  site.solid(kx0, kx1, kz0, kz1, undefined, undefined, KF);
  site.post(tx, tz, ap + 0.1, KF);
}

// 門上的盾徽（布魯克家族：黃底、黑紅十字、上面一頂冠）
function arms(g, w, h) {
  g.fillStyle = '#f1efe6'; g.fillRect(0, 0, w, h);
  const path = () => { g.beginPath(); g.moveTo(w * 0.16, h * 0.26); g.lineTo(w * 0.84, h * 0.26); g.lineTo(w * 0.84, h * 0.6); g.quadraticCurveTo(w * 0.8, h * 0.85, w * 0.5, h * 0.98); g.quadraticCurveTo(w * 0.2, h * 0.85, w * 0.16, h * 0.6); g.closePath(); };
  g.save(); path(); g.clip(); g.fillStyle = '#e9ae22'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#b3261e'; g.fillRect(w * 0.4, 0, w * 0.1, h); g.fillRect(0, h * 0.46, w, h * 0.08); g.fillStyle = '#1d1a18'; g.fillRect(w * 0.5, 0, w * 0.1, h); g.fillRect(0, h * 0.54, w, h * 0.08); g.restore();
  g.strokeStyle = '#1d1a18'; g.lineWidth = w * 0.035; path(); g.stroke();
  g.fillStyle = '#d99a1c'; g.beginPath(); g.moveTo(w * 0.32, h * 0.22); g.lineTo(w * 0.28, h * 0.04); g.lineTo(w * 0.41, h * 0.13); g.lineTo(w * 0.5, h * 0.02); g.lineTo(w * 0.59, h * 0.13); g.lineTo(w * 0.72, h * 0.04); g.lineTo(w * 0.68, h * 0.22); g.closePath(); g.fill();
}
