// Tune Hotel 那一棟（Jalan Borneo，Hilton 對面往上坡的地方，建築 37280）：五層白色長條樓，一格一格的對開窗、每個窗下面一個灰色橫條的冷氣籠；
// 靠南邊一道從一樓到頂的深灰百葉塔（掛紅字），旁邊是黑色圓拱遮雨棚的大門；最南端一樓是有露台的餐廳；北段一樓彩色的底。
// 參考：Google 街景 2024-09，相機 (143.7,-218.1) 朝 110 度、(136,-262.1) 朝 55 度。北段一樓真的那一面是別人畫的壁畫，這裡只放自己配的色塊和雲。
import { C, LIME, Frame, wall, panel, fan, rod, cyl, shade, paint, disc } from '../lmkit.js';
export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), GL = site.K('glass'), A = site.K('awn'), n = site.N('prop'), np = site.N('lwall'), S = site.K('lsign');
  const V = [[154.9, -207], [147.7, -232], [140.9, -265.3], [159.5, -268.5], [166.7, -235], [174.8, -211.6]];
  const E = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = -(b[1] - a[1]) / L; return { G: new Frame(a[0], -a[1], tx, tz, -tz, tx), w: L }; };
  const G0 = 4.3, FH = 3.15, TOP = G0 + 4 * FH, H = TOP + 0.9, white = LIME, pane = C('#33454b'), frame = C('#cfd4d4'), bar = C('#8b9092'), dark = C('#3b3f42');
  const cage = (G, c, y) => {                                                            // 窗下的冷氣籠：底板＋四條橫條
    const h = 0.72, d = 0.72, w = 1.0; G.box(Q, c - w, c + w, y - h, y - h + 0.06, 0.02, d, bar, 'flrtd', 0);
    for (let i = 1; i < 5; i++) { const yy = y - h + 0.06 + i * 0.14; G.box(i % 2 ? Q : n, c - w, c + w, yy, yy + 0.07, d - 0.04, d, bar, 'fbtd', 0); for (const s of [-1, 1]) G.box(n, c + s * (w - 0.02) - 0.02, c + s * (w - 0.02) + 0.02, yy, yy + 0.07, 0.02, d - 0.04, bar, 'lrtd', 0); }
    G.box(n, c - 0.75, c + 0.1, y - h + 0.07, y - 0.12, 0.12, 0.52, C('#d9dad4'), 'flrt', 0);
  };
  const win = (G, h) => { panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.2, null, pane); const c = (h.x0 + h.x1) / 2; for (const x of [h.x0, c, h.x1]) G.box(Q, x - 0.035, x + 0.035, h.y0, h.y1, -0.2, -0.13, frame, 'flr', 0); G.box(n, h.x0, h.x1, h.y1 - 0.06, h.y1, -0.2, -0.13, frame, 'fd', 0); G.box(n, h.x0 - 0.05, h.x1 + 0.05, h.y0 - 0.07, h.y0, 0, 0.07, frame, 'fblrtd', 0); };
  const facade = (G, x0, x1, bay, cages) => {
    const m = Math.max(1, Math.round((x1 - x0) / bay)), bw = (x1 - x0) / m;
    for (let f = 0; f < 4; f++) { const y0 = G0 + f * FH, hs = []; for (let i = 0; i < m; i++) { const c = x0 + bw * (i + 0.5); hs.push({ x0: c - 0.92, x1: c + 0.92, y0: y0 + 1.0, y1: y0 + 2.6, c }); }
      wall(P, G, x0, x1, y0, y0 + FH, hs, white, { depth: 0.2 }); for (const h of hs) { win(G, h); if (cages) cage(G, h.c, h.y0 - 0.1); } }
    G.box(P, x0, x1, TOP, H, -0.25, 0, white, 'fbt');
    G.box(np, x0, x1, TOP - 0.05, TOP + 0.1, 0, 0.09, white, 'ftd');
  };
  // ---- 臨街（西）面：兩段微微折角。x 從北往南
  const a = E(V[0], V[1]), b = E(V[1], V[2]);
  facade(a.G, 0, a.w, 3.1, true);
  const T0 = 17.4, T1 = 24.6;                                                            // 百葉塔在第二段的位置
  facade(b.G, 0, T0, 3.1, true); facade(b.G, T1, b.w, 3.1, true);
  // 牆腳往下伸到 −4：北端的地比門口低將近三公尺，只伸 1.5 公尺會懸空、從底下看穿整棟
  // 北段一樓：最北邊素白牆；再來自己配的色塊（天藍底、幾朵雲、粉和薄荷綠的框）
  wall(P, a.G, 0, 9.6, -4, G0, [{ x0: 2.2, x1: 4.6, y0: 1.9, y1: 3.6 }], white, { depth: 0.2 }); panel(GL, a.G, 2.2, 4.6, 1.9, 3.6, -0.2, null, C('#2d5a3c'));
  a.G.box(P, 9.6, a.w, -4, G0, -0.2, 0.0, paint('#4f8fd0', 1.25), 'f'); for (const [x, y, s] of [[11.2, 1.2, 1], [14.6, 2.3, 0.8], [18.2, 1.0, 1.15], [22.4, 1.9, 0.9]]) for (const [dx, dy, r] of [[-0.55, 0, 0.34], [0, 0.12, 0.46], [0.6, -0.02, 0.32]]) disc(np, a.G, x + dx * s, y + dy * s, r * s, 0.015 + (dx + 0.6) * 0.006, paint('#f2f6fa', 1.4), { seg: 9 });
  for (const [x0, c] of [[13, '#e6b9bd'], [19.6, '#b9dcc6']]) { a.G.box(np, x0, x0 + 3.2, 2.95, 4.05, 0, 0.05, paint(c, 1.3), 'flrtd'); a.G.box(n, x0 + 0.2, x0 + 3.0, 3.08, 3.92, 0.05, 0.07, dark, 'flrtd', 0); }
  // 第二段一樓：灰白牆、黑色圓拱遮雨棚的大門、百葉塔、餐廳
  const door = [{ x0: 9.2, x1: 14.8, y0: -0.2, y1: 3.2 }];
  wall(P, b.G, 0, T0, -4, G0, [{ x0: 1.4, x1: 3.6, y0: 1.5, y1: 3.1 }, { x0: 5, x1: 7.2, y0: 1.5, y1: 3.1 }, ...door], white, { depth: 0.5 });
  for (const x of [1.4, 5]) panel(GL, b.G, x, x + 2.2, 1.5, 3.1, -0.5, null, pane);
  panel(GL, b.G, 9.2, 14.8, -0.2, 3.2, -0.5, null, C('#28353a')); for (let i = 1; i < 4; i++) b.G.box(Q, 9.2 + 1.4 * i - 0.04, 9.2 + 1.4 * i + 0.04, -0.2, 3.2, -0.5, -0.42, bar, 'flr', 0);
  { const seg = 9, R = 1.9, xa = 8.6, xb = 15.4, y = 2.75, black = C('#26282b'), at = (i, x) => { const t = Math.PI / 2 * i / seg; return b.G.p(x, y + Math.sin(t) * 1.35, Math.cos(t) * R + 0.02); };
    for (let i = 0; i < seg; i++) for (let k = 0; k < 6; k++) { const u = xa + (xb - xa) * k / 6, v = xa + (xb - xa) * (k + 1) / 6; fan(A, [at(i, u), at(i, v), at(i + 1, v), at(i + 1, u)], black, k % 2 ? 1.25 : 1); }
    for (const x of [xa, xb]) { const q = [b.G.p(x, y, 0.02)]; for (let i = 0; i <= seg; i++) q.push(at(i, x)); fan(A, q, black, 0.8); }
    for (const x of [xa + 0.1, xb - 0.1]) rod(Q, b.G.p(x, y - 0.6, 0.02), b.G.p(x, y, R - 0.1), 0.03, 0.03, bar, { seg: 4 }); }
  { b.G.box(Q, T0, T1, -4, H + 0.5, -0.6, 0.1, dark, 'flrt', 0); const m = 62; for (let i = 0; i < m; i++) { const y = 0.3 + (H - 0.1) * i / m; b.G.box(Q, T0 - 0.05, T1 + 0.05, y, y + 0.13, 0.2, 0.3, bar, 'fd', 0, 0.8); }
    for (const x of [T0 + 0.05, (T0 + T1) / 2, T1 - 0.05]) b.G.box(Q, x - 0.05, x + 0.05, 0, H + 0.4, 0.1, 0.2, dark, 'flr', 0);
    b.G.box(Q, T0 + 0.7, T1 - 0.7, G0 + 6.5, G0 + 9.5, 0.32, 0.36, dark, 'fblrtd', 0);
    panel(S, b.G, T0 + 0.75, T1 - 0.75, G0 + 6.55, G0 + 9.45, 0.375, kit.art(190, 96, (g, W, h) => { g.fillStyle = '#3b3f42'; g.fillRect(0, 0, W, h); g.fillStyle = '#d5342b'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 52px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('TUNE', W / 2, 34); g.font = '700 30px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('HOTELS', W / 2, 73); })); }
  wall(P, b.G, T1, b.w, -4, G0, [{ x0: T1 + 0.9, x1: T1 + 3.0, y0: 0.6, y1: 3.4 }, { x0: T1 + 4.2, x1: b.w - 0.5, y0: 0.9, y1: 3.6 }], white, { depth: 1.2 });
  panel(GL, b.G, T1 + 0.9, T1 + 3.0, 0.6, 3.4, -0.3, null, C('#2f7d57')); panel(GL, b.G, T1 + 4.2, b.w - 0.5, 0.9, 3.6, -1.2, null, C('#2a2422'));
  { const x0 = T1 + 4.0, x1 = b.w - 0.3, rail = C('#5b2f26'); b.G.box(Q, x0, x1, 1.7, 1.78, 0.02, 0.1, rail, 'fblrtd', 0); b.G.box(Q, x0, x1, 1.0, 1.06, 0.02, 0.1, rail, 'fblrtd', 0); for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / 4) b.G.box(Q, x - 0.04, x + 0.04, 0.9, 1.78, 0.02, 0.1, rail, 'flr', 0); for (let x = x0 + 0.2; x < x1; x += 0.2) b.G.box(n, x - 0.012, x + 0.012, 1.06, 1.7, 0.05, 0.07, rail, 'flr', 0);
    fan(A, [b.G.p(x0 - 0.6, 3.75, 1.3), b.G.p(x1 + 0.2, 3.75, 1.3), b.G.p(x1 + 0.2, 4.15, 0.02), b.G.p(x0 - 0.6, 4.15, 0.02)], C('#bdb9a4')); }
  // ---- 其他三面：後面（東）兩段有窗，南北兩頭素牆
  for (const [i, j, w] of [[2, 3, 0], [3, 4, 1], [4, 5, 1], [5, 0, 0]]) { const e = E(V[i], V[j]); if (w) facade(e.G, 0, e.w, 4.2, false); else { wall(P, e.G, 0, e.w, G0, TOP, [], white); e.G.box(P, 0, e.w, TOP, H, -0.25, 0, white, 'fbt'); } wall(P, e.G, 0, e.w, -4, G0, [], shade(white, 0.96)); }
  // 屋頂：平頂，幾座水箱和機房
  { const q = V.map((p) => [p[0], TOP + 0.02, -p[1]]); fan(Q, [q[0], q[1], q[4], q[5]], C('#a3a29b')); fan(Q, [q[1], q[2], q[3], q[4]], C('#a3a29b'));
    const F = b.G; F.box(P, 14.2, 19.6, TOP, TOP + 2.6, -11, -6, white, 'fblrt'); for (const x of [5, 8, 24, 27]) { cyl(Q, F, x, -8, 0.9, 0.9, TOP, TOP + 1.7, C('#c9c6ba'), { seg: 10, top: true }); } }
  site.solidPoly(V);
}
