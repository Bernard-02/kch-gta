// Songket & Keringkam Gallery（Jalan Barrack 旁的小丘上）：一層樓的白色展館，四塊拼起來——
// 後面一大片灰藍浪板屋頂（中間微微拱起）、左前方水泥平屋頂（白色矮牆折一折）、正中間一座一端圓弧的白色門廳（比旁邊高一公尺，圓弧那面一排窄直窗）、
// 門廳右邊黑鋼架的車棚。前面是灰地磚的庭院，嵌四朵黃色花磚（花紋是自己設計的菱形＋勾，不是照抄），白矮牆、黑色橫條格柵圍籬、入口一座小警衛亭。
// 參考：/home/claude/refs/landmarks/songket_gallery_sv3.jpg（驗收：空拍）、sv2（驗收：從 Jalan Barrack 看）、sat。平面是用空拍的相機位置反算的，誤差半公尺左右。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 外框頂點 5（西北角），x 往東南東（朝 Jalan Barrack），z 往南南西。
// 庭院鋪在外框外面（遊戲裡那裡是小路的迴轉圈）：整片做成 0.14 高的地板，人和車都上得去。
import { C, paint, panel, fan, rod, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), A = site.K('awn'), GL = site.K('glass'), S = site.K('lsign');
  const np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完把灰泥貼圖放大
  const white = paint('#eceded', 1.5), roofC = C('#46566c'), conc = paint('#5d626b', 1.0), concL = paint('#98a0a9', 1.12), base = C('#343a42'), black = C('#26292e'), sheet = C('#1b1f25'), glass = C('#3d4a52'), grey = paint('#6a727b', 1.0), paver = paint('#77767a', 1.0), joint = paint('#5a595c', 0.95), yellow = C('#bd8a30'), leaf = ['#3f6230', '#4c7037', '#34522a'].map(C), hall = paint('#e2e6e8', 1.45);
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 座標和小工具：X(東, 北) → [x, z]
  const O = [-761.1, -298.6], U = [0.909, -0.4168], F = new Frame(O[0], -O[1], U[0], -U[1], U[1], U[0]), LO = -1.5, FY = 0.14;
  const X = (e, m) => { const a = e - O[0], b = m - O[1]; return [a * U[0] + b * U[1], a * U[1] - b * U[0]]; };
  const p3 = (x, y, z) => F.p(x, y, z);
  const E = (a, b) => { // 兩點 [x, z] 之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (B, poly, y, col, k = 1, m = 3, down = false) => { for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) { let [a, b, c] = t.map((i) => poly[i]); if (((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0) !== down) [b, c] = [c, b]; fan(B, [a, b, c].map((p) => p3(p[0], y, p[1])), col, k, [a, b, c].map((p) => [p[0] / m, p[1] / m])); } };
  const seg = (a, b) => site.seg(a[0], a[1], b[0], b[1], undefined, undefined, F);
  const wallAt = (B, a, b, y0, y1, col, k = 1) => { const e = E(a, b); face(B, e.G, 0, e.w, y0, y1, col, 0, k); return e; };

  // ================================================================ 後面的大屋頂：沿 z 方向微微拱起，一條一條浪板
  const hb = (z) => 4 + 1.55 * Math.sin(Math.PI * Math.min(1, Math.max(0, z / 25))) ** 0.8, ZN = 15.55, ZE = 22.9; // z 處的屋頂高度；後面缺一角的位置
  {
    const zs = [-0.3, 3, 6.5, 10.5, ZN, 19.5, ZE], XE = 13.3;
    for (let i = 0; i < zs.length - 1; i++) {
      const a = zs[i], b = zs[i + 1], xw = b <= ZN + 0.01 ? -1.8 : 1.3, m = Math.round((b - a) / 0.55); // 浪板的條紋跟著 x 走
      for (let j = 0; j < m; j++) { const c = a + (b - a) * j / m, d = a + (b - a) * (j + 1) / m; fan(A, [p3(xw, hb(d), d), p3(XE, hb(d), d), p3(XE, hb(c), c), p3(xw, hb(c), c)], roofC, j % 2 ? 0.86 : 1.08); }
      for (const [x, s] of [[13, 1], [xw + 0.3, -1]]) { const q = [p3(x, LO, a), p3(x, LO, b), p3(x, hb(b) - 0.04, b), p3(x, hb(a) - 0.04, a)]; if (i === 0) { q[0] = p3(x, LO, 0); q[3] = p3(x, hb(0) - 0.04, 0); } if (i === zs.length - 2) { q[1] = p3(x, LO, 22.7); q[2] = p3(x, hb(22.7) - 0.04, 22.7); } fan(P, s > 0 ? [q[1], q[0], q[3], q[2]] : q, white, s > 0 ? 1 : 0.92); const f = [p3(x + s * 0.3, hb(a) - 0.2, a), p3(x + s * 0.3, hb(b) - 0.2, b), p3(x + s * 0.3, hb(b), b), p3(x + s * 0.3, hb(a), a)]; fan(A, f, white, 0.7); } // 東、西兩面牆＋簷板
    }
    wallAt(P, [13, 0], [-1.5, 0], LO, hb(0) - 0.04, white); wallAt(P, [1.6, 22.7], [13, 22.7], LO, hb(22.7) - 0.04, white); wallAt(P, [-1.5, ZN], [1.6, ZN], LO, hb(ZN) - 0.04, white, 0.9);
    const e = E([13.3, -0.3], [-1.8, -0.3]); face(A, e.G, 0, e.w, hb(0) - 0.24, hb(0), C('#d5d8d9'), 0); for (const x of [2.5, 6, 9.5]) { const g = E([13, 0], [-1.5, 0]).G; panel(Q, g, x - 0.9, x + 0.9, 2.1, 3.1, 0.03, null, glass); } // 北面一排高窗
  }

  // ================================================================ 左前方的水泥平屋頂：後半是房間，前面一段是有頂的入口
  const HX = 11.6, HZ0 = 3.5, HZ1 = 11; // 門廳：x 從哪裡開始、兩側牆的 z
  {
    const y = 3.75, r = [[13.05, HZ1 + 0.02], [23.2, HZ1 + 0.02], [23.9, 21.9], [13.05, 22.9]], up = [[13.05, 22.9], [23.9, 21.9], [23.2, HZ1 + 0.02]];
    flat(P, r, y, conc); flat(P, r, y - 0.35, conc, 0.55, 3, true); for (let i = 0; i < 2; i++) wallAt(P, up[i], up[i + 1], y - 0.35, y + 0.1, conc, 0.85);
    const pp = [X(-757.2, -322.1), X(-754.3, -323.3), X(-752.5, -317.7), X(-747.8, -319.9), X(-747.1, -318.5)]; // 屋頂上折一折的白色矮牆
    for (let i = 0; i < pp.length - 1; i++) { const e = E(pp[i], pp[i + 1]); e.G.box(P, -0.12, e.w + 0.12, y, y + 0.55 + 0.004 * i, -0.13, 0.13, white, 'fblrt', 3, i % 2 ? 0.97 : 1); }
    const bk = 18.6; wallAt(P, [bk, 22.1], [bk, HZ1], LO, y - 0.35, white, 0.95); wallAt(P, [13, 22.5], [bk, 22.1], LO, y - 0.35, white); const g = E([bk, 22.1], [bk, HZ1]).G; panel(GL, g, 1, 4.6, FY + 0.6, 2.9, 0.04, null, glass); panel(GL, g, 6.2, 10.4, FY, 2.9, 0.04, null, glass); for (const x of [2.8, 7.6, 9]) panel(n, g, x - 0.04, x + 0.04, FY, 2.9, 0.07, null, black);
    for (const [x, z] of [[23, 21.3], [22.7, 16.4]]) { F.box(P, x - 0.18, x + 0.18, LO, y - 0.35, z - 0.18, z + 0.18, white, 'fblr'); site.post(x, z, 0.24, F); }
  }

  // ================================================================ 門廳：長方形＋圓弧的一端，屋頂微拱、一圈白邊
  {
    const zc = (HZ0 + HZ1) / 2, hw = (HZ1 - HZ0) / 2, xs = 22.6, bulge = 2.7, K = 10, H = 4.85, arc = (o) => Array.from({ length: K + 1 }, (_, i) => { const a = Math.PI / 2 - Math.PI * i / K; return [xs + (bulge + o) * Math.cos(a), zc + (hw + o) * Math.sin(a)]; });
    const w = arc(0), rim = arc(0.55); // 從左（z 大）到右
    wallAt(P, [HX, HZ1], w[0], LO, H, hall); wallAt(P, w[K], [HX, HZ0], LO, H, hall);
    for (let i = 0; i < K; i++) { const e = E(w[i], w[i + 1]), m = e.w / 2; face(P, e.G, 0, e.w, LO, H, hall, 0, 0.94 + 0.012 * i); panel(Q, e.G, -0.012, e.w + 0.012, LO, 0.62, 0.03, null, base); if (i > 0 && i < K - 1 && i !== 5) { panel(Q, e.G, m - 0.2, m + 0.2, 1.35, 3.05, 0.035, null, black); panel(GL, e.G, m - 0.14, m + 0.14, 1.42, 2.98, 0.05, null, glass); } }
    const n1 = E(w[K], [HX, HZ0]); panel(GL, n1.G, 3.4, 5.8, FY, 2.5, 0.04, null, glass); for (const x of [3.4, 4.6, 5.8]) panel(n, n1.G, x - 0.05, x + 0.05, FY, 2.55, 0.07, null, black); // 車棚底下的玻璃門
    // 屋簷板（髒髒的水泥色）、白邊、微拱的頂
    const slab = [[HX - 0.2, HZ1 + 0.45], ...rim, [HX - 0.2, HZ0 - 0.45]]; flat(P, slab, H + 0.22, conc, 1.15); flat(P, slab, H, white, 0.55, 3, true); for (let i = 0; i < slab.length - 1; i++) wallAt(P, slab[i], slab[i + 1], H, H + 0.22, conc, 1.05); wallAt(P, slab[slab.length - 1], slab[0], H - 0.3, H + 0.22, conc);
    const x0 = HX + 0.1, x1 = 23, z0 = HZ0 + 0.35, z1 = HZ1 - 0.35, yt = H + 0.5, m = 4, cr = (i) => yt - 0.12 + 0.62 * Math.sin(Math.PI * i / m), zz = (i) => z0 + (z1 - z0) * i / m;
    F.box(P, x0, x1, H + 0.2, yt, z0, z1, white, 'fblr'); for (let i = 0; i < m; i++) fan(P, [p3(x0 + 0.2, cr(i + 1), zz(i + 1)), p3(x1 - 0.2, cr(i + 1), zz(i + 1)), p3(x1 - 0.2, cr(i), zz(i)), p3(x0 + 0.2, cr(i), zz(i))], concL, 0.95 + 0.03 * i);
    for (const x of [x0 + 0.2, x1 - 0.2]) fan(P, (x > 20 ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4]).map((i) => p3(x, cr(i), zz(i))), white, 0.95);
    F.box(P, x0, x1, yt, yt + 0.06, z0, z0 + 0.25, white, 'fbt'); F.box(P, x0, x1, yt, yt + 0.06, z1 - 0.25, z1, white, 'fbt'); F.box(P, x1 - 0.25, x1, yt, yt + 0.06, z0 + 0.25, z1 - 0.25, white, 'rt');
    fan(Q, Array.from({ length: 12 }, (_, i) => { const a = -i / 12 * 6.283; return p3(x1 + 0.95 + 0.42 * Math.cos(a), H + 0.235, zc + 0.8 + 0.75 * Math.sin(a)); }), C('#8f979c')); // 圓的天窗
    w.forEach((p, i) => { if (i < K) seg(p, w[i + 1]); });
  }

  // ================================================================ 車棚：黑鋼架、深色板、白色壓條
  {
    const a = 13.4, b = 23.9, z0 = -0.2, z1 = HZ0 - 0.5, y0 = 2.85, y1 = 3.2, m = 7; // 往外（北）低一點
    for (let i = 0; i < m; i++) { const p = a + (b - a) * i / m, q = a + (b - a) * (i + 1) / m; fan(A, [p3(p, y1, z1), p3(q - 0.09, y1, z1), p3(q - 0.09, y0, z0), p3(p, y0, z0)], sheet, 1.1); if (i < m - 1) fan(A, [p3(q - 0.09, y1 + 0.02, z1), p3(q, y1 + 0.02, z1), p3(q, y0 + 0.02, z0), p3(q - 0.09, y0 + 0.02, z0)], white, 0.6); }
    F.box(Q, a, b, y0 - 0.18, y0 - 0.02, z0, z0 + 0.1, black, 'fblrtd', 0); F.box(Q, a, b, y1 - 0.2, y1 - 0.04, z1 - 0.12, z1, black, 'fblrtd', 0);
    for (let i = 0; i <= m; i += 1) { const x = Math.min(b - 0.06, a + 0.06 + (b - a) * i / m); if (i % 2 && x < 22.4) rod(na, p3(x, 4.5, HZ0), p3(x, 3.06, z0 + 1.6), 0.025, 0.025, black, { seg: 3 }); rod(n, p3(x, y0 - 0.1, z0), p3(x, y1 - 0.12, z1), 0.05, 0.05, black, { seg: 4 }); }
    for (const x of [a + 0.3, (a + b) / 2, b - 0.3]) { F.box(Q, x - 0.07, x + 0.07, LO, y0 - 0.1, z0 + 0.02, z0 + 0.16, black, 'fblr', 0); site.post(x, z0 + 0.1, 0.14, F); }
  }

  // ================================================================ 庭院
  const Wa = X(-740.3, -331.6), Wb = X(-733.2, -313.4), Wc = X(-732.4, -305.6), Ga = X(-737.9, -302.3), Gb = X(-744.8, -299.4), Gc = [13, -0.6]; // 東邊白牆的南端、轉折、北端（車道口右）；車道口左、北邊圍籬的轉折
  const yard = [Gc, [13, 22.6], [23.9, 21.9], Wa, Wb, Wc, Ga, Gb];
  flat(P, yard, FY, paver);
  for (const ax of [0, 1]) { // 地磚縫：兩個方向各一排細線，照庭院的外框裁
    const lo = Math.min(...yard.map((p) => p[ax])), hi = Math.max(...yard.map((p) => p[ax])); for (let v = lo + 0.6; v < hi; v += 1.25) { const hit = []; yard.forEach((a, i) => { const b = yard[(i + 1) % yard.length]; if ((a[ax] > v) !== (b[ax] > v)) hit.push(a[1 - ax] + (b[1 - ax] - a[1 - ax]) * (v - a[ax]) / (b[ax] - a[ax])); }); hit.sort((a, b) => a - b); for (let i = 0; i + 1 < hit.length; i += 2) { const [c, d] = [hit[i], hit[i + 1]], q = ax ? [[c, v + 0.03], [d, v + 0.03], [d, v - 0.03], [c, v - 0.03]] : [[v - 0.03, d], [v + 0.03, d], [v + 0.03, c], [v - 0.03, c]]; fan(np, q.map(([x, z]) => p3(x, FY + 0.006 - ax * 0.002, z)), joint); } }
  }
   wallAt(P, Ga, Wc, LO, FY, concL, 0.9);
  { const q = [X(-741.4, -328.4), X(-742.9, -319.4), X(-746.2, -321.2), X(-746.9, -324.4)]; flat(P, q, FY + 0.014, concL, 1.05); const e = E(q[0], X(-746.9, -324.6)); e.G.box(P, 0, e.w, FY, 0.75, -0.2, 0, white, 'fblrt'); } // 入口前一塊淺色水泥地＋矮牆
  // 地板（走得上去）：整片庭院一個多邊形（world.addArcade 是用「點在不在多邊形裡」判斷的，幾個頂點都可以）；建築本體那幾塊由碰撞擋住
  if (kit.world.addArcade) kit.world.addArcade([...yard.slice(0, 1), [13, HZ0], [13, HZ1], [18.6, HZ1], [18.6, 22.1], ...yard.slice(2)].map((p) => { const w = p3(p[0], 0, p[1]); return [w[0], w[2]]; }), (kit.baseY || 0) + FY);
  // 四朵黃色花磚：自己設計的圖案（菱形＋四個方向的勾＋四個角的小階梯），一格 0.3 公尺，左右對稱
  const M = ['......#......', '..##.###.##..', '..#...#...#..', '..##.###.##..', '.#..#####..#.', '.##.##.##.##.', '#.####.####.#'], rows = [...M, ...M.slice(0, 6).reverse()];
  for (const [e, m, t, k] of [[-739.4, -318.4, 0.35, 0.3], [-735.9, -310.6, 0.2, 0.28], [-738.9, -305.2, 0.6, 0.27], [-744.9, -303.2, 0.15, 0.24]]) {
    const [cx, cz] = X(e, m), c = Math.cos(t), s = Math.sin(t), at = (i, j) => { const x = (i - 6.5) * k, z = (j - 6.5) * k; return p3(cx + x * c - z * s, FY + 0.016, cz + x * s + z * c); };
    rows.forEach((r, j) => { for (let i = 0; i < 13;) { if (r[i] !== '#') { i++; continue; } let q = i; while (r[q] === '#') q++; fan(na, [at(i, j + 1), at(q, j + 1), at(q, j), at(i, j)], yellow, 0.92 + 0.16 * rnd(i + cx, j)); i = q; } });
  }
  // 東邊的白矮牆：牆上館名；牆裡一排小樹
  {
    const uv = kit.label('SONGKET AND KERINGKAM GALLERY', { w: 5.2, h: 0.55, bg: '#eceded', fg: '#2b3036', px: 80 });
    for (const [a, b] of [[Wa, Wb], [Wb, Wc]]) { const e = E(a, b); e.G.box(P, 0, e.w, LO, 0.95, -0.2, 0, white, 'fblrt'); seg(a, b); }
    const e = E(Wa, Wb), g = e.G; panel(S, g, e.w - 7, e.w - 1.8, 0.28, 0.83, 0.02, uv, { r: 1.5, g: 1.5, b: 1.5 });
    for (let i = 0; i < 15; i++) { const x = 0.9 + i * 1.25, h = 1.5 + 0.7 * rnd(i, 1), r = 0.46, z = -0.75; for (let k = 0; k < 4; k++) { const a = k * 1.571 + 0.4, b = a + 1.571, q = (t, rr, y) => g.p(x + Math.cos(t) * rr, y, z + Math.sin(t) * rr); fan(na, [q(b, r, 0.5), q(a, r, 0.5), q(a + 0.3, r * 0.75, h * 0.75 + 0.3), q(b + 0.3, r * 0.75, h * 0.75 + 0.3)], leaf[(i + k) % 3], 0.8); fan(na, [q(b + 0.3, r * 0.75, h * 0.75 + 0.3), q(a + 0.3, r * 0.75, h * 0.75 + 0.3), g.p(x, h + 0.7, z)], leaf[(i + k) % 3], 1.05); } }
    const c = E([23.9, 21.9], Wa); c.G.box(P, 0, c.w, LO, 0.95, -0.2, 0, white, 'fblrt'); seg([23.9, 21.9], Wa);
  }
  // 黑色橫條格柵圍籬（北邊）：白色矮牆座＋黑柱＋橫條；車道口的拉門推開停在圍籬前面
  const slats = (a, b, y0, y1, z = 0) => { const e = E(a, b), m = Math.max(1, Math.round(e.w / 2.2)); for (let i = 0; i <= m; i++) { const x = Math.min(e.w - 0.05, Math.max(0.05, e.w * i / m)); e.G.box(Q, x - 0.05, x + 0.05, y0, y1 + 0.05, z - 0.1, z, black, 'fblrt', 0); } const k = Math.round((y1 - y0) / 0.24); for (let i = 0; i < k; i++) { const y = y0 + (y1 - y0) * (i + 0.5) / k; panel(A, e.G, 0, e.w, y - 0.065, y + 0.065, z - 0.05, null, black); } return e; };
  for (const [a, b] of [[Ga, Gb], [Gb, Gc]]) { const e = slats(a, b, 0.5, 2.3); e.G.box(P, 0, e.w, LO, 0.5, -0.2, 0.02, white, 'fblrt'); seg(a, b); }
  { const d = E(Ga, Gb), at = (x) => { const w = d.G.p(x, 0, -0.45); const dx = w[0] - F.ax, dz = w[2] - F.az; return [dx * F.tx + dz * F.tz, dx * F.nx + dz * F.nz]; }; slats(at(0.3), at(4.8), FY + 0.1, 1.95); }
  // 小警衛亭：白牆、轉角窗、深灰平屋頂挑出去
  {
    const g = X(-731.3, -308.9), b = (B, x0, x1, y0, y1, z0, z1, c, f = 'fblrt', k = 1) => F.box(B, g[0] + x0, g[0] + x1, y0, y1, g[1] + z0, g[1] + z1, c, f, 3, k), h = 1.25;
    b(P, -h, h, LO, 2.95, -h, h, white, 'fblr'); b(Q, -h - 0.03, h + 0.03, LO, 0.5, -h - 0.03, h + 0.03, base, 'fblrt'); b(GL, -h - 0.02, h + 0.02, 1.25, 2.45, -0.75, 0.75, glass, 'lr'); b(GL, -0.7, 0.7, 1.25, 2.45, -h - 0.02, h + 0.02, glass, 'fb'); b(P, -h - 0.25, h + 0.25, 2.5, 2.62, -h - 0.25, h + 0.25, paint('#8c949b', 1.1), 'fblrtd'); b(P, -h - 1, h + 1, 2.95, 3.2, -h - 1, h + 1, grey, 'fblrtd'); b(Q, -h - 1.02, h + 1.02, 2.93, 2.99, -h - 1.02, h + 1.02, base, 'fblr');
    site.solid(g[0] - h, g[0] + h, g[1] - h, g[1] + h, undefined, undefined, F);
  }

  // ---- 碰撞：建築本體
  { const pts = [[13, 0], [-1.5, 0], [-1.5, ZN], [1.6, ZN], [1.6, 22.7], [13, 22.7], [18.6, 22.1], [18.6, HZ1], [22.6, HZ1]]; for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1]); seg([13, 0], [13, HZ0]); seg([13, HZ0], [22.6, HZ0]); }
  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
