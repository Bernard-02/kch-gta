// Menara Tun Jugah ＋ Tun Jugah Mall（Jalan Tunku Abdul Rahman，Sheraton 隔壁的街角）：
// 五層的米褐色石板裙樓，扁石柱夾著直的大窗，頂上一圈柱廊撐著灰色平簷，簷子往街角一階一階升高；
// 西北轉角一個圓弧玻璃體（上下各一圈灰白腰帶、兩根白方柱、底下是大門）；正面中段另有一個弧形的次入口，寫 TUN JUGAH。
// 後面十二層的主樓：往外鼓的深藍玻璃弧面、成對的方窗、側面一塊金色反光玻璃的多角凸窗，最高處一座灰白直條塔柱加避雷針。
// 第 36 版（使用者：「tun jugah的另外一側你也沒有做好，裏面不是長這樣的」）：朝浮羅岸的南翼整個重做——灰色金屬板的入口塔樓（上面一片微微拱起的大屋簷、金字 TUN JUGAH、底下車子開得過去）、
// 柱子後面退進去的走廊、高起來的露台、往地下停車場的斜坡口、沿車道和後巷的大窗；主樓照街景＋衛星圖往東南挪、拉高（以前是從一張照片猜的，偏了十公尺），南面重畫。外面的車道、花槽、停車牌在 tj_lane.js。
// 參考：/home/claude/refs/landmarks/tun_jugah_user.png（街景）、tun_jugah_sat.jpg。尺寸是用街景反推的（相機大約在場地的局部座標 60, 2.4, 45.7）。
import { C, paint, shade, wall, panel, fan, box, rod, cyl, curtainUV, Frame, WHITE } from '../lmkit.js';
import { TJ, face, flatPoly, ribbon, wallSeg, planter, ladyPalm, rails } from './tj_lane.js';
import { ball } from './cat_column.js';
const THREE = window.THREE, RAD = Math.PI / 180;

export default function build(site, kit) {
  const P = site.K('lwall'), GL = site.K('glass'), CU = site.K('curtain'), A = site.K('awn'), S = site.K('lsign');
  const n = site.N('prop'), np = site.N('lwall'), ns = site.N('lsign');
  const mark = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大，不然整片石牆會像大理石
  const stone = paint('#a39b94', 1.28), stoneHi = shade(stone, 1.07), stoneLo = shade(stone, 0.86), joint = C('#857a6d');
  const metal = C('#b9c3cc'), metalLo = C('#98a2ab'), frame = C('#9ba5ad'), dark = C('#2b3032'), roofC = C('#b3aca0'), white = C('#d3d9de'), tileC = paint('#a7a49f', 1.2);
  const gBlue = C('#8fa6bd'), gPale = C('#aebdba'), gMid = C('#7f9091'), gDark = C('#39444a'), navy = C('#48627e'), gold = C('#b5a78c');

  // ---- 自己的座標 T：正面剛好對齊馬路。x 往右（往西北角）、z 往外；原點在外框正面的右端。房子在 x < 4、z < 0
  const T = TJ;

  // ---- 高度
  const G1 = 5.4, W0 = 6.9, W1 = 14.9, CP = 16.6, RF = 16.2;               // 騎樓頂、大窗、女兒牆頂、裙樓屋頂
  const seq = (a, b, st) => { const r = []; for (let v = a; v < b - 1e-3; v += st) r.push(v); return r; };
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 小工具
  const edge = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / w, uz = (b[1] - a[1]) / w, p = T.p(a[0], 0, a[1]);
    return { w, a, b, G: new Frame(p[0], p[2], T.tx * ux + T.nx * uz, T.tz * ux + T.nz * uz, -T.tx * uz + T.nx * ux, -T.tz * uz + T.nz * ux) };
  };
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const flat = (B, poly, y, col, k = 1, down = false) => { // 任意多邊形的水平面（預設朝上）
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const q = t.map((i) => poly[i]); if ((area(q) > 0) !== down) q.reverse();
      fan(B, q.map((p) => T.p(p[0], y, p[1])), col, k, B === S ? q.map(() => blank) : q.map((p) => [p[0] / 1.2, p[1] / 1.2]));
    }
  };
  const plain = (G, x0, x1, y0, y1, z = 0, col = stone, k = 1) => panel(P, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const jh = (G, x0, x1, ys, z = 0.015) => { for (const y of ys) panel(n, G, x0, x1, y - 0.022, y + 0.022, z, null, joint); };
  const jv = (G, xs, y0, y1, z = 0.015) => { for (const x of xs) panel(n, G, x - 0.022, x + 0.022, y0, y1, z, null, joint); };
  // 灰白金屬：用字牌圖集裡的一塊底色（灰泥貼圖會有斑駁）。招牌跟腰帶用同一個底色，所以看不出是貼上去的
  const sign = kit.art(420, 64, (g, W, H) => {
    g.fillStyle = '#e8e8e4'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.font = '700 50px Georgia, "Times New Roman", "Noto Serif", serif'; const k = (W * 0.93) / g.measureText('TUN JUGAH').width;
    for (const [c, d] of [['#6f6248', 2.5], ['#b08d4a', 0]]) { g.save(); g.translate(W / 2 + d, H * 0.79 + d); g.scale(k, 1); g.fillStyle = c; g.fillText('TUN JUGAH', 0, 0); g.restore(); }
  });
  const bu = sign[0] + (sign[2] - sign[0]) * 0.006, bv = sign[3] - (sign[3] - sign[1]) * 0.05, blank = [bu, bv], blank4 = [bu, bv, bu + 1e-5, bv + 1e-5];
  const mbox = (G, x0, x1, y0, y1, z0, z1, col = metal, f = 'flrtd', B = S) => G.box(B, x0, x1, y0, y1, z0, z1, col, f, 0, 1, blank4);
  // 沿著圓弧掃出來的輪廓（腰帶、簷板）：prof 是由下到上的 [半徑, 高度]，沿弧的方向法線是平滑的。角度：0 = +x、90 = +z
  const sweep = (B, cx, cz, prof, a0, a1, seg, col, uv = null) => {
    for (let j = 0; j < prof.length - 1; j++) {
      const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], l = Math.hypot(r1 - r0, y1 - y0) || 1, nr = (y1 - y0) / l, ny = -(r1 - r0) / l, k = ny < -0.7 ? 0.6 : nr < -0.7 ? 0.75 : 1, s = B.p.length / 3;
      for (let i = 0; i <= seg; i++) {
        const a = (a0 + (a1 - a0) * i / seg) * RAD, c = Math.cos(a), sn = Math.sin(a), p = T.p(cx + c * r0, y0, cz + sn * r0), q = T.p(cx + c * r1, y1, cz + sn * r1), nx = (T.tx * c + T.nx * sn) * nr, nz = (T.tz * c + T.nz * sn) * nr;
        B.p.push(...p, ...q); B.n.push(nx, ny, nz, nx, ny, nz); for (let e = 0; e < 2; e++) { B.c.push(col.r * k, col.g * k, col.b * k); B.u.push(...(uv || [i, e])); }
      }
      for (let i = 0; i < seg; i++) { const q = s + i * 2; if (a1 > a0) B.i.push(q + 2, q, q + 1, q + 2, q + 1, q + 3); else B.i.push(q, q + 2, q + 3, q, q + 3, q + 1); }
    }
  };
  const on = (c, r, a) => [c[0] + r * Math.cos(a * RAD), c[1] + r * Math.sin(a * RAD)];

  // 裙樓的直大窗：上下各一片高玻璃，中間三排矮的；銀灰窗框
  const RW = [0, 0.09, 0.40, 0.49, 0.58, 0.67, 0.93, 1];
  const tall = (G, a, b, y0, y1, z, tint, id = 0, louvre = false) => {
    const w = b - a, m = w > 2.4 ? 2 : 1, H = y1 - y0, zs = [[0, 0.4], [0.4, 0.67], [0.67, 1]];
    for (let i = 0; i < m; i++) zs.forEach(([p, q], j) => panel(GL, G, a + w * i / m, a + w * (i + 1) / m, y0 + H * p, y0 + H * q, z, null, louvre ? metalLo : j === 1 ? shade(tint, 0.85) : tint, 0.86 + 0.28 * rnd(id * 5 + i, j)));
    for (const x of [a + 0.05, b - 0.05]) G.box(n, x - 0.05, x + 0.05, y0, y1, z, z + 0.14, frame, 'flr', 0);
    for (let i = 1; i < (m === 2 ? 4 : 2); i++) { const x = a + w * i / (m === 2 ? 4 : 2), t = m === 1 || i === 2 ? 0.08 : 0.025; G.box(n, x - t, x + t, y0, y1, z, z + (t > 0.05 ? 0.16 : 0.06), frame, 'flr', 0); }
    for (const r of louvre ? seq(0, 1.001, 0.0555) : RW) { const y = Math.min(y1 - 0.09, y0 + H * r); G.box(n, a, b, y, y + 0.09, z, z + 0.12, frame, 'fd', 0); }
  };
  // 小格子窗（騎樓門洞上面的氣窗、後院的窗）
  const small = (G, a, b, y0, y1, z, tint, nx = 3, ny = 2) => {
    panel(GL, G, a, b, y0, y1, z, null, tint);
    for (let i = 0; i <= nx; i++) { const x = Math.min(b - 0.04, Math.max(a + 0.04, a + (b - a) * i / nx)); G.box(n, x - 0.04, x + 0.04, y0, y1, z, z + 0.1, frame, 'flr', 0); }
    for (let i = 0; i <= ny; i++) { const y = Math.min(y1 - 0.08, y0 + (y1 - y0) * i / ny); G.box(n, a, b, y, y + 0.08, z, z + 0.08, frame, 'fd', 0); }
  };
  // 有窗格的牆（便宜）：直的牆墩＋橫的窗間牆，後面一欄一欄玻璃。cols：窗的 [x0, x1]；rows：窗的 [窗台高, 窗頂高]
  const grid = (G, w, y0, y1, cols, rows, op = {}) => {
    const d = op.d ?? 0.35, L = cols[0][0], R = cols[cols.length - 1][1];
    let px = 0; for (const [i, c] of [...cols, [w, w]].entries()) { G.box(P, px, c[0], y0, y1, -d, 0, stone, i === 0 ? 'fr' : i === cols.length ? 'fl' : 'flr'); px = c[1]; }
    let py = y0; for (const r of [...rows, [y1, y1]]) { if (r[0] - py > 0.01) G.box(P, L, R, py, r[0], -d, -0.03, op.span || stoneLo, 'ftd'); py = r[1]; }
    cols.forEach(([a, b], i) => rows.forEach(([s, h], j) => { panel(GL, G, a, b, s, h, -d + 0.03, null, rnd(i * 7 + 3, j + w) > 0.6 ? gMid : gDark, 0.85 + 0.4 * rnd(i, j)); G.box(n, (a + b) / 2 - 0.05, (a + b) / 2 + 0.05, s, h, -d + 0.03, -d + 0.12, frame, 'flr', 0); }));
    if (op.sill !== false) for (const [s] of rows) G.box(np, L - 0.1, R + 0.1, s - 0.22, s, -0.03, 0.12, stoneHi, 'flrtd');
  };
  const even = (w, bay, ww, mg = 1.2) => { const N = Math.max(1, Math.round((w - mg * 2) / bay)), s = (w - mg * 2) / N; return Array.from({ length: N }, (_, i) => [mg + s * (i + 0.5) - ww / 2, mg + s * (i + 0.5) + ww / 2]); };
  // 女兒牆的壓頂
  const coping = (G, x0, x1, y = CP, f = 'fbtd') => G.box(P, x0, x1, y - 0.42, y, -0.42, 0.12, stoneHi, f);
  // 柱廊：y0 女兒牆頂、y1 簷板底；cols 柱子中心；slab [x0, x1] 簷板的範圍，out 出挑、back 往裡多深
  const eave = (G, x0, x1, y1, out = 0.93, back = 2.6, f = 'fblrtd', th = 0.55) => {
    mbox(G, x0, x1, y1, y1 + th - 0.24, -back, out - 0.22, metalLo, f.replace('t', '')); mbox(G, x0 - (f.includes('l') ? 0.12 : 0), x1 + (f.includes('r') ? 0.12 : 0), y1 + th - 0.24, y1 + th, -back - 0.05, out, metal, f);
  };
  const posts = (G, xs, y0, y1, w = 0.55, d = 1.15) => { for (const x of xs) G.box(P, x - w / 2, x + w / 2, y0, y1, -d, -0.02, stone, 'fblr'); };
  const rail = (G, x0, x1, y0) => { for (const h of [0.28, 0.58]) G.box(n, x0, x1, y0 + h, y0 + h + 0.07, -0.3, -0.22, metalLo, 'fbtd', 0); };
  const pipe = (G, x, y0, y1) => G.box(n, x - 0.04, x + 0.04, y0, y1, 0, 0.08, metalLo, 'flrd', 0);
  const PJ = [6.25, 7.6, 8.95, 10.3, 11.65, 13, 14.35, 15.6];
  const seg = (a, b) => site.seg(a[0], a[1], b[0], b[1], undefined, undefined, T);

  // ================================================================ 正面的兩段裙樓：騎樓 + 直大窗 + 柱廊
  const FZ = -1, SZ = -4.2, DP = 1;                                        // 牆面、店面玻璃、石柱深
  const frontWing = (x0, x1, wins, op) => {
    const { G, w } = edge([x0, FZ], [x1, FZ]), hs = wins.map(([a, b]) => ({ x0: a - x0, x1: b - x0, y0: W0, y1: W1 }));
    wall(P, G, 0, w, G1, CP - 0.4, hs, stone, { depth: 0.4 });
    hs.forEach((h, i) => tall(G, h.x0, h.x1, W0, W1, -0.38, gBlue, i + x0));
    G.box(P, 0, w, G1 + 0.3, G1 + 0.42, 0, 0.05, stoneHi, 'ftd');
    // 騎樓：石柱、門洞上面的氣窗、裡面的店面
    let px = 0; for (const h of [...hs, { x0: w, x1: w }]) {
      G.box(P, px, h.x0, -0.8, G1, -DP, 0, stone, px === 0 ? 'fbr' : h.x0 === w && op.end ? 'fbl' : 'fblr'); G.box(np, px - 0.02, h.x0 + 0.02, -0.8, 0.7, -DP - 0.06, 0.09, stoneLo, 'fblrt');
      site.solid(x0 + px, x0 + h.x0, FZ - DP, FZ, undefined, undefined, T);
      jh(G, px, h.x0, [2.1, 3.5, 4.9]); jh(G, px, h.x0, PJ); if (h.x0 - px > 1.6) { jv(G, [(px + h.x0) / 2], 0.7, G1); pipe(G, (px + h.x0) / 2, 14.6, 16.1); pipe(G, (px + h.x0) / 2, 5.9, 8); }
      px = h.x1;
    }
    jh(G, 0, w, [G1 + 0.28]);
    hs.forEach((h, i) => small(G, h.x0, h.x1, 3.75, G1, -0.45, gDark, h.x1 - h.x0 > 2 ? 4 : 2, 2));
    flat(P, [[x0, FZ], [x1, FZ], [x1, SZ], [x0, SZ]], G1, white, 0.9, true);
    const B = edge([x0, SZ], [x1, SZ]); plain(B.G, 0, B.w, 3.3, G1, 0, stoneLo); panel(GL, B.G, 0, B.w, 0.1, 3.3, 0, null, gDark, 1.1);
    B.G.box(n, 0, B.w, 3.2, 3.42, 0, 0.12, metalLo, 'fd', 0); for (const x of seq(0.9, B.w, 1.9)) B.G.box(n, x - 0.05, x + 0.05, 0.14, 3.25, 0, 0.1, frame, 'flr', 0); B.G.box(n, 0, B.w, 0.14, 0.5, 0, 0.12, dark, 'ft', 0);
    box(P, T, x0, x1, -0.3, 0.14, SZ, FZ + 0.12, tileC, 't'); box(P, T, x0, x1, -0.5, 0.14, SZ, FZ + 0.12, stoneLo, 'f'); site.floor(x0, x1, SZ, FZ + 0.12, T); seg([x0, SZ], [x1, SZ]);
    for (const [a, b] of [[[x0 + 0.04, FZ - DP], [x0 + 0.04, SZ]], ...(op.end ? [[[x1 - 0.04, SZ], [x1 - 0.04, FZ - DP]]] : [])]) { const e = edge(a, b); plain(e.G, 0, e.w, 0.1, G1); seg(a, b); } // 騎樓兩頭的牆
    // 深色布雨遮
    for (const i of op.awn || []) {
      const a = hs[i].x0 + 0.05, b = hs[i].x1 - 0.05, y = 3.85, y2 = 2.95, z = 0.93, c = C('#30363e');
      fan(A, [G.p(a, y2, z), G.p(b, y2, z), G.p(b, y, 0.02), G.p(a, y, 0.02)], c); fan(A, [G.p(a, y2 - 0.22, z), G.p(b, y2 - 0.22, z), G.p(b, y2, z), G.p(a, y2, z)], c, 0.85);
      for (const x of [a, b]) fan(A, [G.p(x, y2, z), G.p(x, y, 0.02), G.p(x, y2, 0.02)], c, 0.7);
    }
    return { G, w };
  };
  {
    // 右段（靠轉角）
    const X0 = -31.2, X1 = -7.5, { G, w } = frontWing(X0, X1, [[-29.4, -25.5], [-23.5, -19.6], [-17.6, -13.6], [-11.8, -10.2]], { awn: [1, 2] }), g = (x) => x - X0;
    coping(G, 0, w); rail(G, 0, w, CP);
    posts(G, seq(g(-30.8), g(-15), 2.25), CP, 20.0); posts(G, [g(-14.7), g(-12.6)], CP, 20.45); posts(G, [g(-10.4), g(-7.95)], CP, 20.9, 0.8, 1.2);
    eave(G, g(-31.5), g(-14.5), 20.0); eave(G, g(-14.5), g(-10.7), 20.45); eave(G, g(-10.7), g(-4.2), 20.9);
    // 左段
    const Y0 = -64.2, Y1 = -42.5, L = frontWing(Y0, Y1, [[-63.45, -59.95], [-58.85, -55.35], [-54.25, -50.75], [-49.65, -46.15]], { end: true }), l = (x) => x - Y0;
    coping(L.G, 0, L.w); rail(L.G, 0, L.w, CP); posts(L.G, seq(0.35, L.w, 2.35), CP, 19.1); eave(L.G, -0.5, l(-42.2), 19.1);
  }

  // ================================================================ 西北轉角的圓弧玻璃體
  const SX = 2.0, SX2 = 0.5, ZJ = -21;                                             // 側面兩段的牆面
  const DC = [-2.9, -5.55], A0 = 151, A1 = -61, DN = 18, st = (A1 - A0) / DN, DA = [-8.5, SZ], DB = [-2.7, -10];
  {
    const ring = (prof, a0 = 148, a1 = A1, sg = DN * 2, col = metal) => sweep(S, ...DC, prof, a0, a1, sg, col, blank);
    ring([[5.2, 4.72], [5.5, 4.72], [5.5, 5.3], [5.42, 5.34], [5.42, 7.0], [5.55, 7.05], [5.55, 7.62], [5.05, 7.7]]);
    ring([[5.05, 15.9], [5.4, 15.9], [5.4, 16.3], [5.3, 16.34], [5.3, 18.05], [5.45, 18.1], [5.45, 18.55], [5.0, 18.55], [5.0, RF]]);
    for (const [r, y] of [[5.515, 5.0], [5.565, 7.3], [5.315, 17.1]]) sweep(ns, ...DC, [[r, y], [r, y + 0.04]], 148, A1, DN * 2, shade(metal, 0.45), blank); // 金屬板的接縫
    // 玻璃：18 片，每四片一根粗的直框；中間五條橫框
    const rows = [[7.7, 10.4], [10.4, 13.2], [13.2, 15.9]];
    for (let i = 0; i < DN; i++) {
      const a = A0 + st * i, e = edge(on(DC, 5.12, a), on(DC, 5.12, a + st)), G = e.G, big = i % 4 === 0;
      rows.forEach(([y0, y1], j) => panel(GL, G, 0, e.w, y0, y1, 0, null, j === 1 ? gMid : rnd(i, j) > 0.35 ? gPale : C('#93a3a2'), 0.9 + 0.25 * rnd(i + 3, j)));
      if (big) mbox(G, -0.13, 0.13, 7.7, 15.9, -0.05, 0.28, metal, 'flr'); else G.box(n, -0.045, 0.045, 7.7, 15.9, 0, 0.1, C('#7c8486'), 'flr', 0);
      for (const y of [10.4, 11.1, 11.8, 12.5, 13.2]) G.box(n, 0, e.w, y - 0.055, y + 0.055, 0, 0.16, metal, 'ftd', 0);
      if (big && i) for (const [y0, y1, r] of [[5.3, 7.05, 5.42], [16.3, 18.1, 5.3]]) { const q = edge(on(DC, r, a - 1), on(DC, r, a + 1)); mbox(q.G, q.w / 2 - 0.09, q.w / 2 + 0.09, y0, y1, -0.05, 0.08, white, 'flr', ns); }
    }
    // 頂上：三根石柱、欄杆、弧形平簷
    for (const a of [92, 52, 12]) { const q = edge(on(DC, 4.95, a + 4.6), on(DC, 4.95, a - 4.6)); q.G.box(P, 0, q.w, 18.5, 21.45, -0.8, 0, stone, 'fblr'); jh(q.G, 0, q.w, [19.9]); }
    for (const h of [18.85, 19.2]) sweep(n, ...DC, [[5.1, h], [5.18, h], [5.18, h + 0.07], [5.1, h + 0.07]], 140, -50, 24, metalLo);
    const s0 = 104, s1 = 0, sp = [[2.7, 21.45], [5.2, 21.45], [5.2, 21.78], [5.52, 21.8], [5.52, 22.25], [2.7, 22.3]];
    ring([...sp, sp[0]], s0, s1, 22);
    for (const [a, s] of [[s0, 1], [s1, -1]]) { const p = sp.map(([r, y]) => { const q = on(DC, r, a); return T.p(q[0], y, q[1]); }); fan(S, s > 0 ? p.reverse() : p, metal, 0.85, p.map(() => blank)); }
    for (let x = -7; x < 2; x += 1.2) { const z1 = DC[1] + Math.sqrt(Math.max(0, 5.35 ** 2 - (x - DC[0]) ** 2)), z0 = Math.max(-10, SZ - (x + 8.5)); fan(n, [T.p(x - 0.02, 0.152, z1), T.p(x + 0.02, 0.152, z1), T.p(x + 0.02, 0.152, z0), T.p(x - 0.02, 0.152, z0)], joint); } // 地磚縫
    for (let z = -9.2; z < -0.6; z += 1.2) { const h = Math.sqrt(Math.max(0, 5.35 ** 2 - (z - DC[1]) ** 2)), xa = Math.max(DC[0] - h, SZ - z - 8.5), xb = Math.min(DC[0] + h, SX); fan(n, [T.p(xa, 0.154, z + 0.02), T.p(xb, 0.154, z + 0.02), T.p(xb, 0.154, z - 0.02), T.p(xa, 0.154, z - 0.02)], joint); }
    // 兩側石柱的側壁（接到圓弧後面）
    for (const [a, b] of [[[-7.5, FZ], [-7.5, -3.4]], [[-2.1, -10], [SX, -10]]]) { const e = edge(a, b); plain(e.G, 0, e.w, G1, CP - 0.4); plain(e.G, a[1] === FZ ? DP : 0, e.w, G1 - 0.7, G1); e.G.box(P, 0, e.w, CP - 0.42, CP, -0.4, 0.03, stoneHi, 'ft'); jh(e.G, 0, e.w, PJ); }

    // 底下的大門：兩根白方柱、斜斜的玻璃門、地板
    const pts = Array.from({ length: DN + 1 }, (_, i) => on(DC, 5.4, A0 + st * i));
    flat(P, [[-7.5, -2], on(DC, 5.4, 138.9), ...pts.slice(2, 18), on(DC, 5.4, -55.5), DB, DA, [-8.5, -2]], 4.75, white, 0.75, true);
    const fa = 122.6, fb = -31.6, rim = Array.from({ length: 15 }, (_, i) => on(DC, 5.4, fa + (fb - fa) * i / 14));
    flat(P, [[-7.5, FZ], ...rim, [SX, -10], DB, DA, [-8.5, -2], [-7.5, -2]], 0.14, tileC); sweep(P, ...DC, [[5.4, -0.4], [5.4, 0.14]], fa, fb, 14, stoneLo);
    for (const [a, b] of [[[-7.5, FZ], rim[0]], [rim[14], [SX, -10]]]) { const e = edge(a, b); plain(e.G, 0, e.w, -0.4, 0.14, 0, stoneLo); }
    { const e = edge([-8.5, SZ], [-8.5, -2]); plain(e.G, 0, e.w, 4.75, G1 + 0.05, 0, stoneLo); }
    for (const a of [114, -6]) {
      const p = on(DC, 4.62, a); box(S, T, p[0] - 0.58, p[0] + 0.58, -0.6, 4.75, p[1] - 0.58, p[1] + 0.58, white, 'fblr', 0); // 貼圖座標在下面補
      for (let i = S.u.length - 32; i < S.u.length; i += 2) { S.u[i] = bu; S.u[i + 1] = bv; }
      for (const f of [edge([p[0] - 0.58, p[1] + 0.58], [p[0] + 0.58, p[1] + 0.58]), edge([p[0] + 0.58, p[1] + 0.58], [p[0] + 0.58, p[1] - 0.58])]) jh(f.G, 0, f.w, [1.2, 2.4, 3.6]);
      site.post(p[0], p[1], 0.65, T);
    }
    const D = edge(DA, DB), G = D.G; panel(GL, G, 0, D.w, 0.14, 4.75, 0, null, gDark, 1.15);
    for (const x of [0.06, 1.3, 2.6, 3.4, 4.1, 4.8, 5.6, 6.9, D.w - 0.06]) G.box(n, x - 0.06, x + 0.06, 0.14, x > 2.5 && x < 5.7 && Math.abs(x - 4.1) < 0.9 && x !== 2.6 ? 2.7 : 4.75, 0, 0.12, frame, 'flr', 0);
    G.box(n, 0, D.w, 2.65, 2.8, 0, 0.14, frame, 'ftd', 0); G.box(n, 0, D.w, 0.14, 0.4, 0, 0.1, metalLo, 'ft', 0); for (const x of [3.95, 4.25]) G.box(n, x - 0.03, x + 0.03, 0.9, 1.6, 0.12, 0.2, C('#d8c089'), 'flr', 0);
    { const e = edge([-2.7, -10], [SX, -10]); plain(e.G, 0, e.w, -0.6, 4.7); jh(e.G, 0, e.w, [2.1, 3.5]); jv(e.G, [2.2], 0, 4.75); }
    site.floor(-8.5, 1.9, -10, -0.9, T); site.floor(-6, 0, -0.9, -0.3, T); seg(DA, DB); seg(DB, [SX, -10]);
  }

  // ================================================================ 正面中段的次入口：弧形的牆，灰白腰帶上寫 TUN JUGAH
  {
    const xa = -42.5, xb = -31.2, zc = -3.8, sag = 2.2, h = (xb - xa) / 2, R = (h * h + sag * sag) / (2 * sag), c = [(xa + xb) / 2, zc + sag - R], ha = Math.asin(h / R) / RAD, a0 = 90 + ha, a1 = 90 - ha, N = 10, sa = (a1 - a0) / N;
    const pt = (i, r = R) => on(c, r, a0 + sa * i);
    // 地面層：中間四格是門洞
    for (let i = 0; i < N; i++) {
      const e = edge(pt(i), pt(i + 1)), open = i >= 3 && i < 7; plain(e.G, 0, e.w, open ? 4.6 : -0.6, 9.0, 0); if (!open) { seg(pt(i), pt(i + 1)); e.G.box(np, 0, e.w, -0.6, 0.7, 0, 0.08, stoneLo, 'ft'); }
      if (!open) jh(e.G, 0, e.w, [2.1, 3.5, 4.9, 6.2, 7.6]);
      if (open) { panel(GL, e.G, 0.1, e.w - 0.1, 5.75, 8.7, 0.02, null, gDark); for (const x of [0.12, e.w - 0.12]) e.G.box(n, x - 0.05, x + 0.05, 5.75, 8.7, 0, 0.1, frame, 'flr', 0); e.G.box(n, 0, e.w, 7.2, 7.3, 0, 0.1, frame, 'fd', 0); }
      // 腰帶上面：一排小窗、淺色石帶
      plain(e.G, 0, e.w, 11.9, 14.8, 0); if (i > 0 && i < N - 1) { panel(GL, e.G, 0.14, e.w - 0.14, 12.35, 14.3, 0.02, null, gBlue, 0.9 + 0.3 * rnd(i, 4)); }
      e.G.box(n, 0, e.w, 14.3, 14.42, 0, 0.12, stoneHi, 'fd', 0);
      // 頂上退一點的玻璃
      const u = edge(pt(i, R - 0.35), pt(i + 1, R - 0.35)); panel(CU, u.G, 0, u.w, 17.2, 21, 0, [0, 0, 1, 2], gBlue, 0.9 + 0.2 * rnd(i, 8));
    }
    const SW = (prof, col = metal) => sweep(S, ...c, prof, a0, a1, 20, col, blank);
    SW([[R, 11.75], [R + 0.05, 11.75], [R + 0.05, 11.95], [R, 11.98]]); SW([[R, 9.0], [R + 0.3, 9.0], [R + 0.3, 9.4], [R + 0.16, 9.45]]); SW([[R - 0.35, 21], [R + 0.05, 21], [R + 0.05, 21.45], [R - 0.8, 21.5]]);
    SW([[R - 0.02, 14.75], [R + 0.32, 14.8], [R + 0.32, 17.0], [R - 0.4, 17.2]], stoneHi);
    // 腰帶本體＋字：兩端用底色，字佔中間十二段
    const M = 20, t0 = 4, tn = 12, da = (a1 - a0) / M, du = (sign[2] - sign[0]) / tn;
    for (let i = 0; i < M; i++) { const e = edge(on(c, R + 0.16, a0 + da * i), on(c, R + 0.16, a0 + da * (i + 1))), k = i - t0, put = (y0, y1, uv) => panel(S, e.G, 0, e.w, y0, y1, 0, uv, metal); if (k >= 0 && k < tn) { put(9.45, 9.95, blank4); put(9.95, 11.35, [sign[0] + du * k, sign[1], sign[0] + du * (k + 1), sign[3]]); put(11.35, 11.8, blank4); } else put(9.45, 11.8, blank4); }
    // 門：玻璃門、雨庇
    const e = edge([pt(3)[0], SZ], [pt(7)[0], SZ]), G = e.G, w = e.w; panel(GL, G, 0, w, 0.14, 4.6, 0, null, gDark, 1.15); for (let i = 0; i <= 4; i++) G.box(n, Math.max(0, w * i / 4 - 0.06), Math.min(w, w * i / 4 + 0.06), 0.14, 4.6, 0, 0.12, frame, 'flr', 0); G.box(n, 0, w, 2.7, 2.85, 0, 0.14, frame, 'ftd', 0);
    for (const [a, b] of [[pt(3), [pt(3)[0], SZ]], [[pt(7)[0], SZ], pt(7)]]) { const q = edge(a, b); plain(q.G, 0, q.w, -0.6, 4.6, 0, stoneLo); seg(a, b); } seg([pt(3)[0], SZ], [pt(7)[0], SZ]);
    flat(P, [pt(3), pt(4), pt(5), pt(6), pt(7), [pt(7)[0], SZ], [pt(3)[0], SZ]], 4.6, white, 0.8, true);
    const x0 = pt(3)[0], x1 = pt(7)[0]; box(P, T, x0, x1, -0.3, 0.14, SZ, -1.2, tileC, 't'); box(P, T, x0, x1, -0.5, 0.14, SZ, -1.2, stoneLo, 'f'); site.floor(x0, x1, SZ, -1.2, T);
    { const q = edge([x0 - 0.5, -2.2], [x1 + 0.5, -2.2]); mbox(q.G, 0, q.w, 4.75, 5.05, 0, 2.0, metalLo, 'flrd'); mbox(q.G, -0.08, q.w + 0.08, 5.05, 5.45, 0, 2.12, metal, 'flrtd'); }
    // 兩段裙樓露出來的側壁
    for (const [a, b] of [[[xa, FZ], [xa, zc]], [[xb, zc], [xb, FZ]]]) { const q = edge(a, b); plain(q.G, 0, q.w, -0.6, CP); jh(q.G, 0, q.w, [2.1, 3.5, 4.9, ...PJ]); seg(a, b); q.G.box(P, 0, q.w, CP - 0.42, CP + 0.01, -0.4, 0.06, stoneHi, 'ftbd'); }
    // 玻璃房的後面和屋頂
    const back = -9.5, bk = edge([xb, back], [xa, back]); plain(bk.G, 0, bk.w, RF, 21.45, 0, stoneLo); for (const [a, b] of [[[xb, zc - 0.2], [xb, back]], [[xa, back], [xa, zc - 0.2]]]) { const q = edge(a, b); plain(q.G, 0, q.w, RF, 21.45); }
    flat(A, [...Array.from({ length: N + 1 }, (_, i) => pt(i, R - 0.3)), [xb, back], [xa, back]], 21.45, roofC);
  }

  // ================================================================ 側面（短的那一邊，朝小街）
  {
    const cp2 = 15.6;
    { // 靠轉角的那一段
      const a = [SX, -10], b = [SX, ZJ], { G, w } = edge(a, b), N = [1.7, 3.2], WD = [4.6, 9.3];
      wall(P, G, 0, w, G1 + 0.3, CP - 0.4, [{ x0: N[0], x1: N[1], y0: W0, y1: W1 }, { x0: WD[0], x1: WD[1] + 0.4, y0: W0, y1: W1 }], stone, { depth: 0.4 });
      wall(P, G, 0, w, -0.8, G1 + 0.3, [{ x0: N[0], x1: N[1], y0: 0.1, y1: 5.2 }, { x0: WD[0], x1: WD[1], y0: 1, y1: 5.2 }], stone, { depth: 0.55 });
      tall(G, ...N, W0, W1, -0.38, gPale, 21); tall(G, ...WD, W0, W1, -0.38, gPale, 22); G.box(P, WD[1], WD[1] + 0.4, W0, W1, -0.38, -0.16, stoneLo, 'fl'); small(G, ...N, 3.4, 5.2, -0.5, gMid, 2, 2); plain(G, ...N, 0.1, 3.4, -0.52, stoneLo); small(G, ...WD, 1, 5.2, -0.5, gDark, 4, 3);
      G.box(np, 0, w, -0.8, 0.7, 0, 0.09, stoneLo, 'ft'); G.box(P, 0, w, G1 + 0.3, G1 + 0.42, 0, 0.05, stoneHi, 'ftd');
      for (const [p, q] of [[0, N[0]], [N[1], WD[0]], [WD[1], w]]) { jh(G, p, q, [2.1, 3.5, 4.9]); jh(G, p, q, PJ); pipe(G, (p + q) / 2, 14.6, 16.1); pipe(G, (p + q) / 2, 5.9, 7.6); }
      coping(G, 0, w, CP, 'fbtdr'); rail(G, 0, w, CP);
      posts(G, [0.45], CP, 20.9, 0.8, 1.2); posts(G, [3.1, 4.6], CP, 20.45, 0.7); posts(G, [6.8, 8.9, 10.7], CP, 20.0);
      eave(G, -6.4, 2.5, 20.9); eave(G, 2.5, 5, 20.45); eave(G, 5, w + 0.4, 20.0); seg(a, b);
      const q = edge(b, [SX2, ZJ]); plain(q.G, 0, q.w, -0.6, 18.75); seg(b, [SX2, ZJ]);
    }
    { // 後面那一段：退進去一點、矮一點，柱廊的前半段是實牆
      const a = [SX2, ZJ], b = [SX2, -43.5], { G, w } = edge(a, b), H = [[0.9, 2.6], [5.5, 11.5], [14.6, 20.6]];
      wall(P, G, 0, w, G1 + 0.2, cp2 - 0.4, H.map(([p, q], i) => ({ x0: p, x1: q + (i ? 0.4 : 0), y0: 6.5, y1: 14.2 })), stone, { depth: 0.4 });
      wall(P, G, 0, w, -0.8, G1 + 0.2, [{ x0: 5.9, x1: 11.1, y0: 0, y1: 4.7 }, { x0: 14.9, x1: 20.5, y0: 0.9, y1: 5 }], stone, { depth: 0.5 });
      H.forEach(([p, q], i) => { tall(G, p, q, 6.5, 14.2, -0.38, gPale, 30 + i, i === 1); if (i) G.box(P, q, q + 0.4, 6.5, 14.2, -0.38, -0.16, stoneLo, 'fl'); }); small(G, 14.9, 20.5, 0.9, 5, -0.46, gPale, 5, 4);
      panel(n, G, 5.9, 11.1, 0, 1.5, -0.47, null, C('#191b1c')); G.box(n, 5.9, 11.1, 1.4, 1.5, -0.46, -0.4, C('#5c6266'), 'fd', 0); panel(S, G, 5.9, 11.1, 1.5, 4.7, -0.46, blank4, metalLo, 0.85); for (const y of seq(1.6, 4.7, 0.36)) panel(n, G, 5.9, 11.1, y, y + 0.06, -0.44, null, C('#7f8486'));
      G.box(np, 0, w, -0.8, 0.7, 0, 0.09, stoneLo, 'ft'); G.box(P, 0, w, G1 + 0.2, G1 + 0.32, 0, 0.05, stoneHi, 'ftd');
      for (const [p, q] of [[0, 0.9], [2.6, 5.5], [11.9, 14.6], [21, w]]) { jh(G, p, q, [6.2, 7.6, 9, 10.4, 11.8, 13.2]); if (q - p > 2) pipe(G, (p + q) / 2, 13.4, 15.1); }
      for (const [p, q] of [[0, 5.9], [11.1, 14.9], [20.5, w]]) jh(G, p, q, [2.1, 3.5, 4.9]);
      jh(G, 0, w, [14.7]); coping(G, 0, w, cp2);
      G.box(P, 0.03, 8, cp2, 18.75, -1.1, -0.1, stone, 'fblr'); jh(G, 0, 8, [17.2], -0.085); jv(G, [2.6, 5.4], cp2, 18.7, -0.085);
      posts(G, seq(10, w, 2.33), cp2, 18.75, 0.6); eave(G, 0.05, w, 18.75, 0.93, 2.4); rail(G, 8, w, cp2); seg(a, b);
    }
  }

  // ================================================================ 東端（跟正面一樣的直大窗、柱廊）和屋頂
  const CS = 15.6, RS = 15.2, U0 = 6.5, U1 = 14.2, SB = 5.6, TF = 0.45, SZ1 = -25.65, EX = -24.7, SF = -54.05, stoneS = paint('#aaa196', 1.62), stoneSH = shade(stoneS, 1.06), stoneSL = shade(stoneS, 0.88), jointS = C('#94897c'); // 南翼：女兒牆頂、屋頂、樓上大窗、一二樓交界、走廊和露台的地板；南牆、東牆、最南面的牆
  {
    const Q = [[-75.6, SZ1], [-78, -22.9], [-74.2, -10.4], [-64.2, -10.4], [-64.2, FZ]];
    Q.slice(0, -1).forEach((a, i) => {
      const b = Q[i + 1], { G, w } = edge(a, b);
      if (w > 7) {
        const cs = even(w, 4.7, 3.2, 0.7); wall(P, G, 0, w, G1, CP - 0.4, cs.map(([p, q]) => ({ x0: p, x1: q, y0: W0, y1: W1 })), stone, { depth: 0.4 }); cs.forEach(([p, q], j) => tall(G, p, q, W0, W1, -0.38, gBlue, 50 + (i + 10) * 4 + j));
        grid(G, w, -0.8, G1, cs, [[0.7, 4.6]], { sill: false }); G.box(P, 0, w, G1 + 0.3, G1 + 0.42, 0, 0.05, stoneHi, 'ftd'); jh(G, 0, w, [6.4, 15.4]);
        posts(G, seq(0.35, w, 2.5), CP, 19.1); eave(G, i === 2 ? 0.5 : i === 1 ? -0.6 : 0, w + (i === 0 ? 0.15 : 0), 19.1, i === 2 ? 0.55 : 0.8, 2.2);
      } else { plain(G, 0, w, -0.8, CP - 0.4); jh(G, 0, w, [2.1, 5.6, 9, 12.4, 14.8]); }
      G.box(np, 0, w, -0.8, 0.6, 0, 0.08, stoneLo, 'ft'); coping(G, 0, w); seg(a, b);
    });
    const arc = Array.from({ length: DN + 1 }, (_, i) => on(DC, 5.05, A0 + st * i));
    flat(A, [[-64.2, FZ - 0.3], [-42.5, FZ - 0.3], [-42.5, -3.8], [-31.2, -3.8], [-31.2, FZ - 0.3], [-7.6, FZ - 0.3], ...arc, [SX - 0.3, -10.2], [SX - 0.3, ZJ + 0.05], [-3, ZJ + 0.05], [-3, SZ1 + 0.05], ...Q.slice(0, -1).map((p) => [p[0], p[1]])], RF, roofC);
    flat(A, [[SX2 - 0.3, ZJ], [SX2 - 0.3, -43.2], [-2.3, -43.2], [-2.3, SF + 0.3], [EX + 0.3, SF + 0.3], [EX + 0.3, SZ1], [-3, SZ1], [-3, ZJ]], RS, roofC);
    for (const [a, b] of [[[SX, ZJ], [-3, ZJ]], [[-3, ZJ], [-3, SZ1]], [[-3, SZ1], [-12.7, SZ1]]]) { const e = edge(a, b); plain(e.G, a[1] === ZJ && b[1] === ZJ ? 1.55 : 0, e.w, RS - 0.2, CP - 0.4); coping(e.G, 0, e.w); }
    for (let i = 0; i < 4; i++) box(n, T, -7.6, -4.4, RS, RS + 1.7, -40.6 + i * 3.1, -38.2 + i * 3.1, metalLo, 'fblrt', 0);
    for (let i = 0; i < 3; i++) { cyl(n, T, -6 + 0.2 * (i % 2), -39.4 + i * 3.1, 0.7, 0.7, RS + 1.7, RS + 1.95, C('#4a4e50'), { seg: 12, m: 0, top: true }); }
    box(P, T, -62.4, -54.2, RF, 19.3, -21, -9.5, stone, 'fblr', 3); box(P, T, -62.55, -54.05, 19.2, 19.6, -21.15, -9.35, stoneHi, 'fblrd'); flat(A, [[-62.4, -21], [-54.2, -21], [-54.2, -9.5], [-62.4, -9.5]], 19.6, roofC);
  }

  // ================================================================ 南面：沿車道、後巷的大窗牆
  const stones = (G, x0, x1, y0, y1, z = 0.015, jc = jointS) => { const ys = seq(y0 + 1.3, y1 - 0.25, 1.3); for (const y of ys) panel(n, G, x0, x1, y - 0.017, y + 0.017, z, null, jc); if (x1 - x0 > 0.95) ys.forEach((y, i) => { if (i % 2) { const x = x0 + (x1 - x0) * (0.32 + 0.36 * ((i >> 1) % 2)); panel(n, G, x - 0.015, x + 0.015, y, Math.min(y1, y + 1.3), z, null, jc); } }); };
  // 一樓的大窗：下面兩片大玻璃、上面四排矮的（vent：上面改成百葉）
  const low = (G, a, b, y0, y1, z, tint, id, vent) => {
    const w = b - a, m = w > 2.4 ? 2 : 1, H = y1 - y0, ym = y0 + H * 0.55, qs = [a + w * 0.2, b - w * 0.2];
    for (let i = 0; i < m; i++) { panel(GL, G, a + w * i / m, a + w * (i + 1) / m, y0, ym, z, null, tint, 0.82 + 0.3 * rnd(id, i)); panel(GL, G, a + w * i / m, a + w * (i + 1) / m, ym, y1, z, null, vent ? C('#4d5455') : tint, 0.7 + 0.25 * rnd(id + 3, i)); }
    for (const x of [a + 0.05, b - 0.05]) G.box(n, x - 0.05, x + 0.05, y0, y1, z, z + 0.14, frame, 'flr', 0);
    if (m === 2) { for (const d of [-0.06, 0.06]) G.box(n, (a + b) / 2 + d - 0.045, (a + b) / 2 + d + 0.045, y0, y1, z, z + 0.17, frame, 'flr', 0); if (!vent) for (const x of qs) G.box(n, x - 0.025, x + 0.025, y0, y1, z, z + 0.07, frame, 'flr', 0); }
    if (vent) { for (const y of seq(ym + 0.12, y1 - 0.05, 0.16)) G.box(n, a, b, y, y + 0.07, z + 0.01, z + 0.1, frame, 'ftd', 0); G.box(n, a, b, y0 + 0.02, y0 + 0.42, z, z + 0.05, C('#d3d6d6'), 'ft', 0); }
    for (const y of [y0, y0 + (vent ? 0.42 : 0.3), ym, ...(vent ? [] : [ym + (y1 - ym) / 3, ym + (y1 - ym) * 2 / 3]), y1 - 0.08]) G.box(n, a, b, y, y + 0.08, z, z + 0.12, frame, 'fd', 0);
  };
  // bays：{ a, b 窗的左右, lo: [窗台, 窗頂]（沒有 = 一樓是別的東西）, vent, v: [底下通風百葉的下、上] }；hole：一樓牆上另外的洞；from：一樓牆從哪裡開始
  const bigWall = (p0, p1, bays, o = {}) => {
    const { G, w } = edge(p0, p1), RZ = -0.2, mg = (q) => (q.b - q.a > 2 ? 0.42 : 0), sc = o.col || stoneS, rec = bays.map((q) => ({ x0: q.a - mg(q), x1: q.b + mg(q), q })), pier = [];
    wall(P, G, 0, w, SB, CS - 0.4, rec.map((r) => ({ x0: r.x0, x1: r.x1, y0: SB, y1: 14.75 })), sc, { depth: 0.2 });
    wall(P, G, o.from || 0, w, B0, SB, [...rec.filter((r) => r.q.lo).map((r) => ({ x0: r.x0, x1: r.x1, y0: B0, y1: SB })), ...(o.hole || [])], sc, { depth: 0.2 });
    rec.forEach((r, i) => {
      const { a, b, lo, vent, v } = r.q, cx = (a + b) / 2, id = (o.id || 0) + i;
      wall(P, G, r.x0, r.x1, SB, 14.75, [{ x0: a, x1: b, y0: U0, y1: U1 }], sc, { z: RZ, depth: 0.22, k: 0.96 }); tall(G, a, b, U0, U1, RZ - 0.2, rnd(id, 7) > 0.45 ? gPale : C('#c3cccb'), id);
      if (lo) { wall(P, G, r.x0, r.x1, B0, SB, [{ x0: a, x1: b, y0: lo[0], y1: lo[1] }], sc, { z: RZ, depth: 0.22, k: 0.96 }); low(G, a, b, ...lo, RZ - 0.2, vent ? C('#8fa09e') : rnd(id, 9) > 0.4 ? C('#aab6b6') : gMid, id, vent); G.box(n, a - 0.05, b + 0.05, lo[0] - 0.1, lo[0], RZ, RZ + 0.07, (o.col ? stoneHi : stoneSH), 'ftd', 0); }
      if (b - a > 2) for (const [y0, y1] of [[lo ? lo[1] : SB, U0], [U1, 15.05]]) G.box(n, cx - 0.045, cx + 0.045, y0, y1, RZ, RZ + 0.1, metalLo, 'flr', 0);
      if (v) { G.box(n, a, b, ...v, RZ, RZ + 0.03, C('#2a2d2e'), 'f', 0); for (const y of seq(v[0] + 0.04, v[1] - 0.04, 0.11)) G.box(n, a, b, y, y + 0.055, RZ + 0.03, RZ + 0.07, metalLo, 'ftd', 0); G.box(n, cx - 0.03, cx + 0.03, ...v, RZ + 0.03, RZ + 0.09, metalLo, 'flr', 0); }
    });
    let px = 0; for (const r of [...rec, { x0: w }]) { pier.push([px, r.x0]); px = r.x1; }
    for (const [a, b] of pier) if (b - a > 0.3) { stones(G, a, b, SB - 0.1, CS - 0.4); if (b > (o.from || 0) + 0.2) stones(G, Math.max(a, o.from || 0), b, 0, SB); }
    jh(G, o.from || 0, w, [SB]); G.box(P, 0, w, CS - 0.42, CS, -0.42, 0.1, (o.col ? stoneHi : stoneSH), o.cap || 'fbtd');
    return { G, w };
  };
  const B0 = -0.6;
  {
    // ---- 後巷、內院的南牆：最西邊牆角一條細窗、底下是停車場的入口；往東七格大窗，靠東的四格上半是百葉
    const bays = [{ a: 0.7, b: 2.0 }, { a: 4.45, b: 8.05, lo: [1.55, 5.0] }, { a: 9.7, b: 13.4, lo: [2.75, 5.0] }, { a: 15.6, b: 19.3, lo: [1.6, 5.3], vent: 1, v: [0.42, 0.8] }, { a: 21.4, b: 25.1, lo: [1.6, 5.3], vent: 1, v: [0.42, 0.8] }, { a: 28.9, b: 32.8, lo: [1.6, 5.3], vent: 1, v: [0.42, 0.8] }, { a: 36.4, b: 40.4, lo: [1.6, 5.3], vent: 1 }, { a: 43.4, b: 48.2, lo: [1.6, 5.3], vent: 1 }];
    const { G, w } = bigWall([EX, SZ1], [-75.6, SZ1], bays, { hole: [{ x0: 0.85, x1: 3.85, y0: B0, y1: 2.35 }], id: 60 });
    small(G, 0.7, 2.0, 3.15, 5.0, 0.02, gMid, 2, 3);
    G.box(P, 24.8, w, CS - 0.05, CP - 0.4, -0.38, 0.03, stoneS, 'fbl'); G.box(P, 24.75, w, CP - 0.4, CP, -0.42, 0.12, stoneSH, 'fbtdl'); // 主樓東邊：跟北邊的屋頂一樣高，高起來的那一截女兒牆
    // 雙開的白鐵門（送貨）
    G.box(n, 9.75, 13.35, 0, 2.55, -0.2, -0.17, C('#b9bcb8'), 'ftlr', 0); for (const [a, b] of [[10.35, 11.45], [11.6, 12.7]]) G.box(n, a, b, 0.05, 2.25, -0.17, -0.13, C('#d3d0c6'), 'flrt', 0); jv(G, [11.52], 0.05, 2.25, -0.12);
    // 往地下停車場的門洞：樑、限高牌、裡面一截暗的隧道
    const gz = -5, dk = C('#26282a'), hole = edge([EX - 0.85, SZ1], [EX - 3.85, SZ1]).G;
    for (const [x, f] of [[0, 1], [3, -1]]) face(n, [hole.p(x, -0.3, -0.2), hole.p(x, -0.3, gz), hole.p(x, 2.35, gz), hole.p(x, 2.35, -0.2)], [hole.tx * f, 0, hole.tz * f], dk, [1.4, 0.5, 0.5, 1.4]);
    panel(n, hole, 0, 3, -0.3, 2.35, gz, null, dk, 0.45); face(n, [hole.p(0, 2.35, -0.2), hole.p(3, 2.35, -0.2), hole.p(3, 2.35, gz), hole.p(0, 2.35, gz)], [0, -1, 0], dk, [1, 1, 0.4, 0.4]); face(n, [hole.p(0, -0.14, 0), hole.p(3, -0.14, 0), hole.p(3, -0.14, gz), hole.p(0, -0.14, gz)], [0, 1, 0], dk, [1.5, 1.5, 0.5, 0.5]);
    G.box(S, 0.7, 4.0, 2.37, 2.87, 0, 0.55, metal, 'fblrtd', 0, 1, blank4);
    { const uv = kit.label('B1', { w: 0.9, h: 0.36, bg: '#f0c419', fg: '#1b1b1b' }); panel(ns, G, 1.95, 2.75, 2.42, 2.78, 0.565, uv); }
    for (let i = 0; i < 10; i++) G.box(n, 0.95 + i * 0.28, 0.95 + (i + 1) * 0.28, 2.02, 2.16, 0.2, 0.26, i % 2 ? C('#e8b81c') : C('#1f1f1f'), 'fblrtd', 0); for (const x of [1.1, 3.6]) rod(n, G.p(x, 2.14, 0.23), G.p(x, 2.36, 0.23), 0.012, 0.012, metalLo, { seg: 3 });
    seg([EX, SZ1], [EX - 0.85, SZ1]); seg([EX - 0.85, SZ1], [EX - 0.85, SZ1 + 4]); seg([EX - 3.85, SZ1 + 4], [EX - 3.85, SZ1]); seg([EX - 0.85, SZ1 + 4], [EX - 3.85, SZ1 + 4]); seg([EX - 3.85, SZ1], [-75.6, SZ1]);
  }
  {
    // ---- 南翼的東牆（朝車道）：最南邊一格是走廊的側口，往北三格大窗，底下是通風百葉（斜坡旁邊看得到）
    const { G, w } = bigWall([EX, SF], [EX, SZ1], [{ a: 1.35, b: 2.95 }, { a: 5.3, b: 11.0, lo: [1.3, 5.0] }, { a: 13.75, b: 19.3, lo: [1.45, 5.0], v: [0.12, 1.0] }, { a: 22.3, b: 26.9, lo: [1.45, 5.0], v: [0.12, 1.0] }], { from: 2.95, id: 80 });
    // 中間那一格大窗貼著店家的字：金輝燕窩（直寫，只有字；旁邊的商標不畫，畫一條黃點的花邊）
    { const uv = kit.art(104, 150, (c, W, H) => { c.fillStyle = '#dcdcd6'; c.fillRect(0, 0, W, H); c.fillStyle = '#1d4a63'; c.fillRect(W * 0.72, 0, W * 0.28, H); c.fillStyle = '#e8b93a'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(W * 0.86, H * (0.08 + i * 0.14), W * 0.05, 0, 7); c.fill(); } c.fillStyle = '#17364a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 34px "Noto Serif TC","Songti TC","PMingLiU","Noto Serif CJK TC","Noto Sans TC",serif'; [...'金輝燕窩'].forEach((t, i) => c.fillText(t, W * 0.36, H * (0.14 + 0.24 * i))); });
      const lsn = site.N('lsign'); panel(lsn, G, 14.95, 16.35, 1.78, 3.25, -0.375, uv); panel(lsn, G, 16.7, 18.1, 1.78, 3.25, -0.375, uv, WHITE, 0.6); }
    small(G, 1.35, 2.95, 3.9, SB - 0.05, -0.4, gMid, 2, 3); G.box(P, 1.35, 2.95, SB - 0.06, SB, -0.4, -0.2, stoneS, 'fd');
    G.box(P, 2.95, 3.6, B0, SB, -0.7, -0.001, stoneS, 'lb'); seg([EX, SF + 2.95], [EX, SZ1]);
    for (const [x, y] of [[4.1, 3.2], [12.4, 3.1], [20.8, 3.1]]) { G.box(n, x - 0.17, x + 0.17, y, y + 0.24, 0, 0.26, metal, 'fblrtd', 0); }
  }
  {
    // ---- 西南角那一段：西牆、朝南的小側牆（上面有平簷）
    const { G } = bigWall([-2.1, -43.5], [-2.1, SF], [{ a: 1.5, b: 5.6, lo: [1.2, 5.0] }, { a: 7.6, b: 9.2 }], { hole: [{ x0: 7.6, x1: 10.55, y0: B0, y1: SB }], id: 90, col: stone });
    small(G, 7.6, 9.2, 3.9, SB - 0.05, -0.4, gMid, 2, 3); G.box(P, 6.95, 7.6, B0, SB, -0.7, -0.2, stone, 'rb'); seg([-2.1, -43.5], [-2.1, SF + 2.95]);
    const e = edge([SX2, -43.5], [-2.1, -43.5]); wall(P, e.G, 0, e.w, SB, CS - 0.4, [{ x0: 0.5, x1: 2.1, y0: U0, y1: U1 }], stoneS, { depth: 0.35 }); tall(e.G, 0.5, 2.1, U0, U1, -0.33, gPale, 95); wall(P, e.G, 0, e.w, B0, SB, [{ x0: 0.5, x1: 2.1, y0: 1.2, y1: 4.8 }], stoneS, { depth: 0.35 }); low(e.G, 0.5, 2.1, 1.2, 4.8, -0.33, gMid, 96);
    coping(e.G, 0, e.w, CS); e.G.box(P, 0, e.w, CS, 18.75, -1.1, -0.1, stoneS, 'fblr'); for (const y of seq(16.1, 18.4, 0.3)) e.G.box(n, 0.45, 2.15, y, y + 0.14, -0.1, -0.02, metalLo, 'ftd', 0); eave(e.G, -0.9, e.w + 0.3, 18.75, 0.9, 2.0); seg([SX2, -43.5], [-2.1, -43.5]);
    for (const y of [3.3]) G.box(n, 6.3, 6.64, y, y + 0.24, 0, 0.26, metal, 'fblrtd', 0);
  }
  // ---- 最南面：柱子落地、後面退進去的走廊
  const southFace = (X0, X1, ups, piers) => { // ups：樓上的窗（跟底下的門洞同寬）；piers：柱子
    const { G, w } = edge([X0, SF], [X1, SF]);
    wall(P, G, 0, w, SB, CS - 0.4, ups.map(([a, b]) => ({ x0: a, x1: b, y0: SB, y1: 14.75 })), stoneS, { depth: 0.2 });
    ups.forEach(([a, b], i) => { wall(P, G, a, b, SB, 14.75, [{ x0: a + 0.06, x1: b - 0.06, y0: U0, y1: U1 }], stoneS, { z: -0.2, depth: 0.2, k: 0.96 }); tall(G, a + 0.06, b - 0.06, U0, U1, -0.38, i % 2 ? gPale : gMid, 100 + i + X0); G.box(n, (a + b) / 2 - 0.045, (a + b) / 2 + 0.045, SB, U0, -0.2, -0.1, metalLo, 'flr', 0); G.box(P, a, b, SB - 0.12, SB, -1.05, -0.2, stoneS, 'fdb'); small(G, a, b, 3.9, SB - 0.12, -0.42, gDark, b - a > 2 ? 4 : 2, 3); });
    for (const [a, b, d] of piers) { G.box(P, a, b, B0, SB, -(d || 1.05), 0, stoneS, 'fblr'); stones(G, a, b, 0, SB); G.box(np, a - 0.02, b + 0.02, B0, 0.75, -(d || 1.05) - 0.04, 0.05, stoneSL, 'fblrt'); site.solid(X0 - b, X0 - a, SF - (0), SF + (d || 1.05), undefined, undefined, T); G.box(n, (a + b) / 2 - 0.17, (a + b) / 2 + 0.17, 3.15, 3.39, 0, 0.27, metal, 'fblrtd', 0); }
    let px = 0; for (const [a, b] of [...ups, [w, w]]) { if (a - px > 0.3) stones(G, px, a, SB - 0.1, CS - 0.4); px = b; } jh(G, 0, w, [SB]); G.box(P, 0, w, CS - 0.42, CS, -0.42, 0.1, stoneSH, 'fbtdlr');
    return G;
  };
  southFace(-2.1, -9.45, [[1.4, 2.8], [4.4, 7.2]], [[0, 1.4, 1.35], [2.8, 4.4]]);
  southFace(-18.75, EX, [[0.1, 1.75], [3.35, 4.65]], [[1.75, 3.35], [4.65, 5.95, 1.35]]);
  {
    // ---- 走廊：地板（深淺相間的石板帶）、天花、後牆的店面和大門、門牌 18、紅燈籠
    const BZ = -50.5, fl = tileC, poly = [[-2.1, BZ], [-2.1, SF], [-9.45, SF], [-9.45, -53.0], [-18.75, -53.0], [-18.75, SF], [EX, SF], [EX, BZ]];
    flatPoly(P, T, poly, TF, fl); for (const x of seq(-23.6, -2.6, 2.1)) flatPoly(n, T, [[x, BZ + -0.35], [x + 0.5, BZ - 0.35], [x + 0.5, -52.7], [x, -52.7]], TF + 0.014, C('#5c5e5d')); flatPoly(n, T, [[EX + 0.2, -52.75], [-2.3, -52.75], [-2.3, -52.95], [EX + 0.2, -52.95]], TF + 0.014, C('#5c5e5d'));
    for (const [a, b] of [[[-9.45, SF], [-9.45, -53.0]], [[-9.45, -53.0], [-18.75, -53.0]], [[-18.75, -53.0], [-18.75, SF]], [[-2.1, SF], [-9.45, SF]], [[-18.75, SF], [-23.4, SF]]]) { const e = edge(a, b); e.G.box(P, 0, e.w, B0, TF, -0.3, 0, stoneSL, 'f'); if (a[1] === b[1]) { e.G.box(P, 0, e.w, B0, 0.23, 0, 0.32, tileC, 'flrt'); } }
    { const e = edge([-2.1, SF + 2.95], [-2.1, SF + 1.35]); e.G.box(P, 0, e.w, B0, TF, -0.3, 0, stoneSL, 'f'); e.G.box(P, 0, e.w, B0, 0.23, 0, 0.32, tileC, 'flrt'); }
    flat(P, [[-2.1, BZ], [-2.1, SF + 0.4], [-9.45, SF + 0.4], [-9.45, BZ]], 3.92, white, 0.8, true); flat(P, [[-18.75, BZ], [-18.75, SF + 0.4], [EX, SF + 0.4], [EX, BZ]], 3.92, white, 0.8, true);
    const { G, w } = edge([-2.1, BZ], [EX, BZ]), g = (X) => -2.1 - X; plain(G, 0, w, 3.0, 5.0, 0, stoneSL); panel(GL, G, 0, w, TF, 3.0, -0.12, null, gDark, 1.2);
    for (const [a, b] of [[-2.1, -3.0], [-6.2, -7.1], [-9.2, -10.9], [-17.2, -18.7], [-21.0, -22.0], [-23.9, EX]]) { G.box(P, g(a), g(b), 0, 3.05, -0.2, 0.18, stoneS, 'flr'); jh(G, g(a), g(b), [1.4, 2.3], 0.195); }
    G.box(n, 0, w, 2.9, 3.05, -0.12, 0.06, metalLo, 'fd', 0); for (const X of [-4.6, -8.1, -11.0, -12.5, -14.0, -15.5, -17.1, -19.9, -23]) G.box(n, g(X) - 0.05, g(X) + 0.05, TF, 2.95, -0.12, 0.02, frame, 'flr', 0); G.box(n, g(-11), g(-17.1), 2.45, 2.55, -0.12, 0.04, frame, 'ftd', 0); G.box(n, 0, w, TF, TF + 0.25, -0.12, 0, dark, 'ft', 0);
    for (const X of [-13.85, -14.15]) G.box(n, g(X) - 0.025, g(X) + 0.025, 1.2, 1.9, 0, 0.07, C('#d8c089'), 'flrtb', 0);
    { const uv = kit.art(64, 44, (c, W, H) => { c.fillStyle = '#a89c8f'; c.fillRect(0, 0, W, H); c.font = '700 40px Georgia, "Times New Roman", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#6d5a35'; c.fillText('18', W / 2 + 1.5, H / 2 + 3.5); c.fillStyle = '#c9a95a'; c.fillText('18', W / 2, H / 2 + 2); }); panel(ns, G, g(-9.7), g(-10.4), 2.35, 2.83, 0.2, uv, WHITE, 1.35); }
    seg([-2.1, BZ], [EX, BZ]);
    const red = C('#c9201a'), au = C('#d3a53a'); for (const [X, z, y] of [[-10.9, -52.6, 3.4], [-13.2, -52.6, 3.4], [-16.0, -52.6, 3.4], [-19.6, -53.3, 3.82], [-22.7, -52.0, 3.82]]) { cyl(n, T, X, z, 0.008, 0.008, y - 0.2, y + 0.1, C('#332'), { seg: 3, m: 0 }); ball(n, T, X, y - 0.42, z, 0.24, 0.2, 0.24, red, 9, 6); for (const d of [-0.2, 0.19]) cyl(n, T, X, z, 0.1, 0.1, y - 0.44 + d, y - 0.4 + d, au, { seg: 7, m: 0, top: true, bottom: true }); cyl(n, T, X, z, 0.03, 0.045, y - 1.0, y - 0.64, red, { seg: 5, m: 0 }); }
  }
  // ---- 入口塔樓：兩根灰柱、中間整面橫格柵的玻璃、TUN JUGAH、底下可以開車進去
  {
    const xa = -9.6, xb = -18.6, zs = -58.6, { G, w } = edge([xa, zs], [xb, zs]), cw = 2.35, d = 1.2, top = 18.3, a = cw, b = w - cw, m = w / 2, lit = paint('#b7bcc2', 1.62), slab = (H, x0, x1, y0, y1, z0, z1, col, f) => H.box(P, x0, x1, y0, y1, z0, z1, col, f), jg = C('#8b9097'), jh = (H, x0, x1, ys, z = 0.013) => { for (const y of ys) panel(n, H, x0, x1, y - 0.016, y + 0.016, z, null, jg); }, jv = (H, xs, y0, y1, z = 0.013) => { for (const x of xs) panel(n, H, x - 0.014, x + 0.014, y0, y1, z, null, jg); };
    for (const [p, q] of [[0, cw], [b, w]]) {
      slab(G, p, q, -0.6, top, -d, 0, lit, 'fblr'); jh(G, p, q, seq(1.25, top - 0.4, 1.5)); seq(1.25, top - 0.4, 1.5).forEach((y, i) => { if (i % 2) jv(G, [p + (q - p) * (i % 4 === 1 ? 0.35 : 0.65)], y, y + 1.5); });
      for (const X of [xa - p, xa - q]) { const f = X === xa - p ? 1 : -1, e = f > 0 ? edge([X, zs + d], [X, zs]) : edge([X, zs], [X, zs + d]); jh(e.G, 0, e.w, seq(1.25, top - 0.4, 1.5)); }
      site.solid(xa - q, xa - p, zs, zs + d, undefined, undefined, T); G.box(n, (p + q) / 2 - 0.19, (p + q) / 2 + 0.19, 3.1, 3.38, 0, 0.3, metal, 'fblrtd', 0);
    }
    const fins = (H, x0, x1, y0, y1, z, st2 = 0.46) => { panel(GL, H, x0, x1, y0, y1, z, null, C('#56676c'), 1.1); for (const y of seq(y0 + 0.12, y1 - 0.1, st2)) mbox(H, x0, x1, y, y + 0.1, z, z + 0.22, metal, 'ftd', n); };
    fins(G, a, b, 6.1, 17.25, -0.42); slab(G, m - 0.13, m + 0.13, 3.5, 17.25, -0.45, -0.1, lit, 'flrd');
    slab(G, a, b, 4.35, 6.1, -0.5, -0.14, shade(lit, 1.12), 'ftd'); panel(GL, G, a, b, 3.5, 4.35, -0.4, null, gDark, 1.3); for (const y of [3.5, 3.9, 4.28]) G.box(n, a, b, y, y + 0.08, -0.4, -0.25, frame, 'fd', 0); mbox(G, a, b, 17.25, top, -0.5, -0.12, metal, 'fd');
    // 金色立體字
    { const stem = (x, k = 0.17) => [[x, 0], [x + k, 0], [x + k, 1], [x, 1]], bar = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
      const bend = (cx, cy, rx, ry, a0, a1, k, ex = 0.5) => { const q = []; for (let i = 0; i < k; i++) { const f = (t, o) => { const r = (a0 + (a1 - a0) * t) * RAD, c = Math.cos(r), s0 = Math.sin(r), th = 0.05 + 0.055 * Math.abs(c) ** ex; return [cx + c * (rx + o * th), cy + s0 * (ry + o * 0.055)]; }; q.push([f(i / k, 1), f((i + 1) / k, 1), f((i + 1) / k, -1), f(i / k, -1)]); } return q; };
      const LT = {
        T: [0.86, [stem(0.345), bar(0.02, 0.84, 0.9, 1), bar(0.02, 0.09, 0.76, 0.92), bar(0.77, 0.84, 0.76, 0.92), bar(0.24, 0.62, 0, 0.055)]],
        U: [0.92, [bar(0.12, 0.29, 0.3, 1), bar(0.69, 0.77, 0.3, 1), ...bend(0.47, 0.32, 0.27, 0.27, 180, 360, 9), bar(0.02, 0.39, 0.945, 1), bar(0.6, 0.86, 0.945, 1)]],
        N: [0.98, [bar(0.12, 0.2, 0, 1), bar(0.76, 0.84, 0, 1), [[0.12, 1], [0.7, 0], [0.84, 0], [0.31, 1]], bar(0.02, 0.3, 0, 0.055), bar(0.64, 0.96, 0.945, 1), bar(0.02, 0.3, 0.945, 1)]],
        J: [0.62, [bar(0.3, 0.47, 0.22, 1), ...bend(0.24, 0.22, 0.17, 0.19, 0, -165, 7), bar(0.18, 0.59, 0.945, 1)]],
        G: [0.96, [...bend(0.5, 0.5, 0.38, 0.45, 48, 312, 14), bar(0.7, 0.86, 0.1, 0.44), bar(0.56, 0.96, 0.39, 0.445), bar(0.76, 0.83, 0.72, 0.95)]],
        A: [0.96, [[[0.12, 0], [0.2, 0], [0.52, 1], [0.42, 1]], [[0.66, 0], [0.85, 0], [0.54, 1], [0.4, 1]], bar(0.26, 0.7, 0.31, 0.37), bar(0.02, 0.32, 0, 0.055), bar(0.56, 0.95, 0, 0.055)]],
        H: [1.0, [stem(0.12), stem(0.71), bar(0.25, 0.75, 0.47, 0.54), bar(0.02, 0.4, 0, 0.055), bar(0.6, 0.98, 0, 0.055), bar(0.02, 0.4, 0.945, 1), bar(0.6, 0.98, 0.945, 1)]],
      };
      const word = 'TUN JUGAH', W1 = [...word].reduce((s, c) => s + (c === ' ' ? 0.55 : LT[c][0] + 0.05), 0), hh = 0.74, kx = (b - a - 0.35) / (W1 * hh), y0 = 4.86; let x = a + 0.18;
      const au = C('#c39a45'), auD = C('#8a6a2c');
      for (const c of word) { if (c === ' ') { x += 0.55 * hh * kx; continue; } for (const q0 of LT[c][1]) { let ar = 0; q0.forEach((p, i) => { const e = q0[(i + 1) % q0.length]; ar += p[0] * e[1] - e[0] * p[1]; }); const q = (ar < 0 ? q0.slice().reverse() : q0).map(([u, v]) => [x + u * hh * kx, y0 + v * hh]); fan(n, q.map(([u, v]) => G.p(u, v, -0.05)), au, 1.25); q.forEach((p, i) => { const e = q[(i + 1) % q.length]; fan(n, [G.p(p[0], p[1], -0.05), G.p(p[0], p[1], -0.14), G.p(e[0], e[1], -0.14), G.p(e[0], e[1], -0.05)], auD); }); } x += (LT[c][0] + 0.05) * hh * kx; } }
    // 兩側：灰板的樑、上面整面格柵玻璃
    for (const [p, q] of [[[xb, zs + d], [xb, SF]], [[xa, SF], [xa, zs + d]]]) { const e = edge(p, q); slab(e.G, 0, e.w, 3.5, 5.1, -0.35, -0.02, lit, 'fd'); jh(e.G, 0, e.w, [4.3], -0.005); fins(e.G, 0, e.w, 5.1, 17.25, -0.25); slab(e.G, e.w / 2 - 0.08, e.w / 2 + 0.08, 5.1, 17.25, -0.25, 0, lit, 'flr'); mbox(e.G, 0, e.w, 17.25, top, -0.3, -0.02, metal, 'fd'); }
    // 門廊的天花（嵌燈）、跟走廊天花中間的一道小立面
    flat(S, [[xa, zs + 0.1], [xb, zs + 0.1], [xb, -53.0], [xb, -50.5], [xa, -50.5], [xa, -53.0]], 3.48, white, 0.82, true); for (const [x, f] of [[-9.45, 1], [-18.75, -1]]) face(P, [T.p(x, 3.45, -50.5), T.p(x, 3.45, SF), T.p(x, 3.95, SF), T.p(x, 3.95, -50.5)], [T.tx * f, 0, T.tz * f], white, 0.8);
    for (const X of [-11.4, -14.1, -16.8]) for (const z of [-55.0, -57.0]) { const q = []; for (let i = 0; i < 10; i++) { const t = i * Math.PI / 5; q.push(T.p(X + Math.cos(t) * 0.16, 3.465, z + Math.sin(t) * 0.16)); } face(n, q, [0, -1, 0], C('#fff3d2'), 1.6); }
    // 屋頂上一圈百葉和石柱，撐著微微拱起的大屋簷
    { const cz0 = -38.4, cz1 = SF - 0.1, Y1 = 18.85; for (const [p, q] of [[[-10.0, cz0], [-10.0, cz1]], [[-19.0, cz1], [-19.0, cz0]], [[-19.0, cz0], [-10.0, cz0]]]) { const e = edge(p, q); mbox(e.G, 0, e.w, RS, Y1, -0.2, 0, metalLo, 'f'); for (const y of seq(16.2, 18.3, 0.34)) mbox(e.G, 0.3, e.w - 0.3, y, y + 0.16, 0, 0.09, metal, 'ftd', n); }
      for (const X of [-20.1, -8.95]) for (let i = 0; i < 5; i++) { const z = -40 - i * 3.4; box(P, T, X - 0.33, X + 0.33, RS, 18.45, z - 0.33, z + 0.33, stoneS, 'fblr'); }
      const X0 = -8.1, X1 = -21.0, z0 = -60.9, z1 = -37.2, K = 10, yt = (u) => 18.8 + 0.95 * (1 - (2 * u - 1) ** 2), th = 0.5, nb = blank;
      for (let i = 0; i < K; i++) { const u = i / K, v = (i + 1) / K, xu = X0 + (X1 - X0) * u, xv = X0 + (X1 - X0) * v, q4 = (y0, y1, z) => [T.p(xu, y0 + yt(u), z), T.p(xv, y0 + yt(v), z), T.p(xv, y1 + yt(v), z), T.p(xu, y1 + yt(u), z)], nn = [nb, nb, nb, nb];
        face(S, [T.p(xu, yt(u), z0), T.p(xv, yt(v), z0), T.p(xv, yt(v), z1), T.p(xu, yt(u), z1)], [0, 1, 0], roofC, 1.02, nn); face(S, [T.p(xu, yt(u) - th, z0), T.p(xv, yt(v) - th, z0), T.p(xv, yt(v) - th, z1), T.p(xu, yt(u) - th, z1)], [0, -1, 0], metalLo, 0.72, nn);
        face(S, q4(-th, 0, z0), [-T.nx, 0, -T.nz], metal, 0.95, nn); face(S, q4(-th, 0, z1), [T.nx, 0, T.nz], metal, 0.95, nn); face(S, q4(-0.16, -0.06, z0 - 0.02), [-T.nx, 0, -T.nz], metalLo, 0.8, nn); }
      for (const [X, f] of [[X0, 1], [X1, -1]]) face(S, [T.p(X, 18.8 - th, z0), T.p(X, 18.8 - th, z1), T.p(X, 18.8, z1), T.p(X, 18.8, z0)], [T.tx * f, 0, T.tz * f], metal, 0.95, [nb, nb, nb, nb]);
      // 簷下的肋
      for (const z of seq(z0 + 1.2, SF, 1.75)) T.box(S, X1 + 0.5, X0 - 0.5, 17.95, 18.37, z - 0.07, z + 0.07, metalLo, 'fblrd', 0, 0.8, blank4); }
    // 屋簷底下露出來的塔頂
    flat(A, [[xa, SF], [xa, zs], [xb, zs], [xb, SF]], top, roofC);
    // 島上兩盆尖尖的盆栽
    for (const X of [-12.7, -15.6]) { const z = -58.9; cyl(n, T, X, z, 0.2, 0.27, 0, 0.42, C('#4b3a33'), { seg: 9, m: 0, top: true }); const hg = site.K('hedge'); for (const [r0, r1, y0, y1] of [[0.4, 0.34, 0.5, 0.95], [0.36, 0.22, 0.95, 1.45], [0.24, 0.03, 1.45, 2.05]]) cyl(hg, T, X, z, r0, r1, y0, y1, WHITE, { seg: 8, m: 0.8, bottom: true }); site.post(X, z, 0.3, T); }
  }
  {
    // ---- 地面：米色石板的人行道、長島；門廊的車道是白色小方磚
    const slab = C('#aba598'), J = C('#77726a'), KA = [[1.0, -50.0], [0.75, -52.5], [-0.35, -57.0], [-1.0, -59.2], [-1.8, -60.75], [-2.9, -61.4], [-4.1, -61.05], [-4.95, -60.1], [-5.35, -58.6], [-5.95, -56.55], [-7.4, -54.75], [-9.45, -53.65], [-9.45, -50], [-2.0, -50]], KB = [[-18.75, -50], [-18.75, -53.95], [-20.3, -54.65], [-21.65, -55.7], [-22.65, -57.05], [-23.15, -58.45], [-24.0, -59.25], [-25.6, -59.65], [-27.35, -59.25], [-28.9, -58.1], [-29.75, -56.35], [-30.15, -54.0], [-30.35, -51.65], [-29.9, -50.5], [-28.8, -49.5], [-27.3, -48.1], [-26.35, -46.0], [EX + 0.2, -46.0], [EX + 0.2, -50]], IS = [[-9.5, -57.25], [-9.05, -57.95], [-9.15, -58.95], [-9.95, -59.55], [-18.25, -59.55], [-19.15, -59.0], [-19.35, -58.05], [-18.85, -57.25], [-14, -57.15]];
    const W1 = [[-2.0, -43.4], [-2.0, -50], [1.0, -50], [2.2, -46.6], [3.0, -42.3], [3.0, -37], [2.8, -32], [4.3, -22], [5.4, -17.5], [5.9, -3], [2.5, -3], [2.1, -10], [2.05, -21], [0.55, -21], [0.55, -43.4]];
    for (const q of [KA, KB, IS, W1]) flatPoly(P, T, q, 0.022, slab, 1.12);
    // 縫：0.6 公尺一格，剪到多邊形裡面
    const cut = (poly, x0, z0, x1, z1) => { const ts = []; for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length], dx = x1 - x0, dz = z1 - z0, ex = b[0] - a[0], ez = b[1] - a[1], den = dx * ez - dz * ex; if (Math.abs(den) < 1e-9) continue; const t = ((a[0] - x0) * ez - (a[1] - z0) * ex) / den, u = ((a[0] - x0) * dz - (a[1] - z0) * dx) / den; if (u >= 0 && u < 1 && t >= 0 && t <= 1) ts.push(t); } return ts.sort((p, q) => p - q); };
    const joints = (poly, st3, y, col, wd = 0.014) => { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of poly) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
      for (let x = Math.ceil(a0 / st3) * st3 + 0.007; x < a1; x += st3) { const t = cut(poly, x, b0 - 1, x, b1 + 1), L = b1 - b0 + 2; for (let i = 0; i + 1 < t.length; i += 2) face(n, [T.p(x - wd / 2, y, b0 - 1 + L * t[i]), T.p(x + wd / 2, y, b0 - 1 + L * t[i]), T.p(x + wd / 2, y, b0 - 1 + L * t[i + 1]), T.p(x - wd / 2, y, b0 - 1 + L * t[i + 1])], [0, 1, 0], col); }
      for (let z = Math.ceil(b0 / st3) * st3 + 0.007; z < b1; z += st3) { const t = cut(poly, a0 - 1, z, a1 + 1, z), L = a1 - a0 + 2; for (let i = 0; i + 1 < t.length; i += 2) face(n, [T.p(a0 - 1 + L * t[i], y, z - wd / 2), T.p(a0 - 1 + L * t[i + 1], y, z - wd / 2), T.p(a0 - 1 + L * t[i + 1], y, z + wd / 2), T.p(a0 - 1 + L * t[i], y, z + wd / 2)], [0, 1, 0], col); } };
    for (const q of [KA, KB, IS, W1]) joints(q, 0.6, 0.035, J);
    const DR = [[-5.6, -59.6], [-6.15, -56.95], [-7.6, -55.15], [-9.55, -53.98], [-12, -53.6], [-16, -53.6], [-18.6, -54.0], [-20.25, -54.75], [-21.6, -55.85], [-22.5, -57.2], [-23.0, -58.6], [-23.4, -59.6], [-19.45, -59.6], [-19.7, -58.0], [-19.05, -56.95], [-14, -56.85], [-9.35, -56.95], [-8.75, -57.8], [-8.8, -59.1], [-9.2, -59.6]];
    flatPoly(P, T, DR, -0.15 + 0.022, C('#c4c0b6'), 1.15); joints(DR, 0.3, -0.15 + 0.036, C('#8d8980'), 0.012); for (const [x0, x1] of [[-14.2, -14.0]]) flatPoly(n, T, [[x0, -56.7], [x1, -56.7], [x1, -53.75], [x0, -53.75]], -0.15 + 0.036, C('#4c4a46'));

    // ---- 高起來的露台：深灰石矮牆、扁鐵欄杆、三級台階
    const gr = C('#5a5a63'), TR = [[-23.4, SF], [-23.4, -57.1], [-24.2, -57.9], [-25.6, -58.15], [-26.75, -57.9], [-28.15, -56.15], [-28.9, -54.2], [-29.05, -52.2], [-28.7, -50.75], [-27.75, -49.9], [EX, -49.9], [EX, SF]];
    flatPoly(P, T, TR, TF, tileC); joints(TR, 0.45, TF + 0.013, J);
    const S1 = [[-23.45, SF - 0.15], [-23.45, -57.1], [-24.22, -57.88], [-25.6, -58.13], [-26.7, -57.9]], S2 = [[-28.12, -56.12], [-28.88, -54.2], [-29.03, -52.2], [-28.68, -50.78], [-27.8, -49.95]], np2 = site.N('prop'), K2 = site.K('prop');
    ribbon(K2, T, S1, 0.26, -0.3, 0.74, gr); ribbon(K2, T, S2, 0.26, -0.3, 0.78, gr); rails(np2, T, S1, 0.74); rails(np2, T, S2, 0.78); wallSeg(kit, T, S1, false, -1, 1.4); wallSeg(kit, T, S2, false, -1, 1.4);
    for (let i = 0; i < 3; i++) { const h = TF - 0.12 * (i + 1), o0 = 0.3 * i, o1 = 0.3 * (i + 1), nx = -0.78, nz = -0.62, a = [-26.78, -57.86], b = [-28.12, -56.18], q = (p, d) => [p[0] + nx * d, p[1] + nz * d]; flatPoly(P, T, [q(a, o0), q(b, o0), q(b, o1), q(a, o1)], h, tileC); const f = (p) => T.p(p[0], h, p[1]), g2 = (p) => T.p(p[0], h - 0.3, p[1]); face(P, [g2(q(a, o1)), g2(q(b, o1)), f(q(b, o1)), f(q(a, o1))], [T.tx * nx + T.nx * nz, 0, T.tz * nx + T.nz * nz], stoneLo, 0.95); }
    { const f = (p, y) => T.p(p[0], y, p[1]), a = [-26.78, -57.86], b = [-28.12, -56.18]; face(P, [f(a, 0), f(b, 0), f(b, TF), f(a, TF)], [T.tx * -0.78 + T.nx * -0.62, 0, T.tz * -0.78 + T.nz * -0.62], stoneLo, 0.95); wallSeg(kit, T, [a, b], 2); }
    const walk = (poly) => kit.world.addArcade && kit.world.addArcade(poly.map((p) => { const q = T.p(p[0], 0, p[1]); return [q[0], q[2]]; }), (kit.baseY || 0) + TF);
    walk([[-2.1, -50.5], [-2.1, SF], [-9.45, SF], [-9.45, -53.0], [-18.75, -53.0], [-18.75, SF], [EX, SF], [EX, -50.5]]); walk(TR);
    wallSeg(kit, T, [[-2.1, SF + 2.95], [-2.1, SF], [-9.45, SF], [-9.45, -53.05], [-18.75, -53.05], [-18.75, SF], [-23.4, SF]], 2); // 車子上不去走廊
    // 露台北邊、斜坡旁邊的花槽
    planter(kit, T, [[EX, -49.8], [-27.7, -49.72], [-26.95, -48.15], [-26.5, -46.55], [-26.3, -44.5], [-26.3, -43.3], [EX, -43.3]], 0.92, 0.3, 11, { open: [6] }); rails(np2, T, [[-24.9, -49.92], [-27.7, -49.86]], 0.92, 0.35);
    // 背對著我們的八角停止牌（給開上來的車看的），黑白桿子
    { const X = -28.75, z = -50.2; for (let i = 0; i < 6; i++) cyl(np2, T, X, z, 0.045, 0.045, i * 0.4, (i + 1) * 0.4, i % 2 ? C('#1f1f20') : C('#ecebe6'), { seg: 7, m: 0 }); const o = T.p(X, 0, z), G = new Frame(o[0], o[2], T.tx, T.tz, T.nx, T.nz), oct = (r) => Array.from({ length: 8 }, (_, i) => { const t = (i + 0.5) * Math.PI / 4; return [Math.cos(t) * r, 2.35 + Math.sin(t) * r]; }); fan(np2, oct(0.36).map(([a, b]) => G.p(a, b, 0.055)), C('#eceae4')); fan(np2, oct(0.33).map(([a, b]) => G.p(a, b, 0.068)), C('#b5201c')); fan(np2, oct(0.36).reverse().map(([a, b]) => G.p(a, b, 0.045)), C('#c9cac7'));
      const uv = kit.label('BERHENTI', { w: 0.56, h: 0.16, bg: '#a81f1b', fg: '#f3f1ea' }); panel(ns, G, -0.26, 0.26, 2.28, 2.43, 0.082, uv); site.post(X, z, 0.12, T); }

    // ---- 往地下停車場的斜坡口：深色水泥地（人字紋）、黃黑減速墊、水溝柵、黃箭頭、柵欄機
    const dkc = C('#4f4d49'), RP = [[-29.05, -49.35], [-27.5, -47.95], [-26.6, -46.0], [-26.4, -43.0], [-26.4, -27.55], [-29.3, -27.55], [-29.3, -44.4], [-29.8, -45.8], [-30.5, -46.55]], y = -0.15;
    flatPoly(np2, T, RP, y + 0.02, dkc); for (let i = 0; i < 30; i++) { const z = -44.6 + i * 0.55; for (const s of [-1, 1]) { const a = T.p(-27.85, y + 0.028, z + 0.4), b = T.p(-27.85 + s * 1.35, y + 0.028, z - 0.3); rod(np2, a, b, 0.011, 0.011, C('#2c2b28'), { seg: 3 }); } }
    { const a = [-29.35, -49.6], b = [-30.7, -46.95], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, nx = uz, nz = -ux, m = 8, prof = [[-0.24, 0.015], [-0.13, 0.05], [0.13, 0.05], [0.24, 0.015]], q = (s, o, h) => T.p(a[0] + ux * s + nx * o, y + h, a[1] + uz * s + nz * o); // 減速墊橫在斜坡口
      for (let i = 0; i < m; i++) for (let j = 0; j < 3; j++) { const k = (o) => o * 0.55, s0 = L * i / m, s1 = L * (i + 1) / m; face(np2, [q(s0 + k(prof[j][0]), ...prof[j]), q(s1 + k(prof[j][0]), ...prof[j]), q(s1 + k(prof[j + 1][0]), ...prof[j + 1]), q(s0 + k(prof[j + 1][0]), ...prof[j + 1])], [0, 1, 0], i % 2 ? C('#d9a51d') : C('#1d1d1c'), j === 1 ? 1.1 : 0.9); }
      const side = 1; for (let i = 0; i < 26; i++) { const s = L * (i + 0.2) / 26; face(np2, [q(s, side * 0.34, 0.022), q(s + 0.05, side * 0.34, 0.022), q(s + 0.05, side * 0.78, 0.022), q(s, side * 0.78, 0.022)], [0, 1, 0], C('#1b1a19')); } }
    for (const z of [-41.2, -34.5]) { const yl = C('#d2a01f'), Y = y + 0.034; flatPoly(np2, T, [[-27.6, z - 1.0], [-27.4, z - 1.0], [-27.4, z + 0.2], [-27.6, z + 0.2]], Y, yl); flatPoly(np2, T, [[-27.9, z + 0.2], [-27.1, z + 0.2], [-27.5, z + 1.0]], Y, yl); }
    { const X = -29.0, z = -31.2; box(np2, T, X - 0.17, X + 0.17, y, 0.95, z - 0.2, z + 0.2, C('#d8641f'), 'fblrt', 0); box(np2, T, X - 0.19, X + 0.19, 0.95, 1.03, z - 0.22, z + 0.22, C('#efeee9'), 'fblrt', 0); for (let i = 0; i < 7; i++) box(np2, T, X + 0.17 + i * 0.32, X + 0.17 + (i + 1) * 0.32, 0.78, 0.86, z - 0.03, z + 0.03, i % 2 ? C('#c4231d') : C('#f1efe9'), 'fbtd', 0); box(np2, T, X + 0.05, X + 0.33, y, 1.1, z - 1.5, z - 1.2, C('#d9b21c'), 'fblrt', 0); site.post(X, z, 0.25, T); wallSeg(kit, T, [[X, z], [-26.4, z]], false, -1, 1.1); }

    // ---- 西面、轉角的花槽
    planter(kit, T, [[SX2, -35.3], [1.25, -35.3], [1.7, -36.2], [1.82, -38.5], [1.75, -42.4], [1.05, -43.4], [SX2, -43.4]], 0.7, 0.32, 21, { open: [6], den: 14 });
    ribbon(K2, T, [[SX2 + 0.02, -34.2], [2.0, -34.2]], 0.22, -0.3, 0.98, C('#8f8f90')); wallSeg(kit, T, [[SX2, -34.2], [2.0, -34.2]], false, -1, 1.2); rails(np2, T, [[SX2 + 0.1, -35.15], [1.9, -35.15]], 0.35, 0.6);
    const DG = { r: 0.95, g: 1.1, b: 0.8 }, P2 = [[2.02, -20.7], [3.8, -20.5], [4.1, -17.4], [4.35, -12.5], [4.2, -9.4], [3.6, -8.7], [2.02, -8.7]]; planter(kit, T, P2, 0.7, 0.5, 31, { open: [6], den: 16, tint: DG }); [[3.0, -19.6, 1.8], [2.9, -18.2, 2.1], [3.1, -14.7, 1.9], [2.9, -13.3, 2.2], [3.3, -12.3, 1.7], [3.0, -9.9, 1.9]].forEach(([x, z, h], i) => ladyPalm(kit, T, x, z, 0.6, 0.85, h, 30 + i, 20));
    const PE = Array.from({ length: 16 }, (_, i) => [-2.95 + 1.5 * Math.cos(i * Math.PI / 8), -58.55 + 1.65 * Math.sin(i * Math.PI / 8)]); planter(kit, T, PE, 0.72, 0.55, 51, { den: 26, side: 9, tint: DG }); [[-2.4, -57.8], [-3.6, -57.9], [-2.4, -59.3], [-3.5, -59.3], [-2.95, -58.5]].forEach(([x, z], i) => ladyPalm(kit, T, x, z, 0.62, 0.95, 1.55 + 0.2 * (i % 3), 60 + i, 22));
    { const X = 1.6, z = -33.0, uv = kit.label('B1', { w: 0.7, h: 0.3, bg: '#e9e6df', fg: '#b3231c' }), o = T.p(X, 0, z), H = new Frame(o[0], o[2], -T.tx, -T.tz, -T.nx, -T.nz); H.box(np2, -0.36, 0.36, 1.35, 1.7, -0.02, 0, C('#c9c7c0'), 'blrtd', 0); panel(ns, H, -0.34, 0.34, 1.37, 1.68, 0.012, uv); cyl(np2, T, X, z + 0.05, 0.03, 0.03, 0, 1.6, metalLo, { seg: 5, m: 0 }); }
  }

  // ================================================================ 主樓
  const FY = 17.9, FH = 3.7, X1 = -7.7, X0 = -36.5, X00 = -38.5, Z1 = -6.5, Z0 = -24.6, TOP = 45.6, fy = (k) => FY + FH * k, LO = fy(6);
  // 主樓照原本的比例蓋，蓋完整批挪到衛星圖和南邊街景對出來的位置：西牆 -12.7、東牆 -49.7、南牆貼著裙樓的南牆，再拉高一成（頂到 48.9 公尺）
  const all = [P, GL, CU, A, S, n, np, ns], from = all.map((B) => B.p.length);
  {
    const winB = (G, a, b, k, z, tint = gBlue, h0 = 1.5, h1 = 3.5) => { const y = fy(k); panel(GL, G, a, b, y + h0, y + h1, z, null, tint, 0.85 + 0.35 * rnd(a * 3, k)); for (const x of [a + 0.05, (a + b) / 2, b - 0.05]) G.box(n, x - 0.05, x + 0.05, y + h0, y + h1, z, z + 0.1, frame, 'flr', 0); G.box(n, a, b, y + h1 - 0.1, y + h1, z, z + 0.1, frame, 'fd', 0); };
    // ---- 正面右端：石柱轉角、往外凸的方窗、一欄方窗
    const { G } = edge([X0, Z1], [X1, Z1]), g = (x) => x - X0;
    { const hs = [5, 6].map((k) => ({ x0: g(-10.8), x1: g(-9.5), y0: fy(k) + 1.5, y1: fy(k) + 3.4 }));
      for (const h of hs) { wall(P, G, g(-11.4), g(X1), h.y0 - 1.5, h.y1 + 0.3, [h], stone, { depth: 0.3 }); panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.28, null, gBlue); G.box(n, (h.x0 + h.x1) / 2 - 0.04, (h.x0 + h.x1) / 2 + 0.04, h.y0, h.y1, -0.28, -0.18, frame, 'flr', 0); }
      plain(G, g(-11.4), g(X1), RF, fy(5)); plain(G, g(-11.4), g(X1), fy(6) + 3.7, TOP); jh(G, g(-11.4), g(X1), seq(fy(0), 44, FH / 2)); }
    const bay = (G2, a, b, k0, k1, out, tint2) => { // 一疊凸窗：淺色窗台、石板窗間牆、三面玻璃
      G2.box(P, a, b, RF, fy(k0) + 1.3, 0, out, stone, 'flr');
      for (let k = k0; k <= k1; k++) {
        const y = fy(k); G2.box(GL, a + 0.06, b - 0.06, y + 1.3, y + 3.45, 0, out - 0.06, tint2, 'flr', 0, 0.9 + 0.3 * rnd(k, a));
        for (const x of [a, (a + b) / 2, b]) G2.box(n, x - (x === a ? 0 : 0.07), x + (x === b ? 0 : 0.07), y + 1.35, y + 3.4, out - 0.12, out, frame, 'flr', 0);
        mbox(G2, a - 0.05, b + 0.05, y + 1.15, y + 1.35, 0, out + 0.06, metal, 'flrtd'); mbox(G2, a, b, y + 3.4, y + 3.55, 0, out + 0.02, metal, 'flrd');
        G2.box(P, a, b, y + 3.55, k === k1 ? y + 5.0 : y + 4.85, 0, out, stone, k === k1 ? 'flrt' : 'flr');
      }
    };
    bay(G, g(-13.6), g(-11.3), 0, 5, 1.25, gBlue);
    { const a = g(-17), b = g(-13.6), h = [g(-16.3), g(-14.2)]; for (let k = -1; k < 6; k++) { const y = k < 0 ? RF : fy(k), y2 = fy(k + 1); if (k < 0) { plain(G, a, b, y, y2); continue; } wall(P, G, a, b, y, y2, [{ x0: h[0], x1: h[1], y0: y + 1.4, y1: y + 3.5 }], stone, { depth: 0.3 }); winB(G, h[0], h[1], k, -0.28, gBlue, 1.4, 3.5); mbox(G, h[0] - 0.1, h[1] + 0.1, y + 1.2, y + 1.4, 0, 0.12, metal, 'flrtd', ns); } }

    // ---- 往外鼓的深藍玻璃弧面
    const ca = -36.9, cb = -16.9, cz = -5.5, sag = 2.6, h = (cb - ca) / 2, R = (h * h + sag * sag) / (2 * sag), c = [(ca + cb) / 2, cz + sag - R], ha = Math.asin(h / R) / RAD, N = 12, CT = 37.1, arc = Array.from({ length: N + 1 }, (_, i) => on(c, R, 90 + ha - 2 * ha * i / N));
    for (let i = 0; i < N; i++) {
      const e = edge(arc[i], arc[i + 1]); panel(CU, e.G, 0, e.w, RF, CT, 0, curtainUV(0, 1, RF - fy(0), CT - fy(0), 1, FH), [C('#a9b9c4'), C('#8fa4b5'), C('#6c859c'), C('#58728c')][i] || navy, 0.9 + 0.15 * rnd(i, 2));
      e.G.box(n, -0.04, 0.04, RF, CT, 0, 0.07, C('#aeb7bd'), 'flr', 0); for (const y of seq(fy(0) - 0.7, CT, FH / 2)) e.G.box(n, 0, e.w, y - 0.03, y + 0.03, 0, 0.05, C('#aeb7bd'), 'fd', 0);
    }
    sweep(S, ...c, [[R, CT], [R + 0.12, CT], [R + 0.12, CT + 0.4], [R - 0.3, CT + 0.4]], 90 + ha, 90 - ha, 24, metal, blank);
    for (const [a, b] of [[arc[N], [cb, Z1]], [[ca, Z1 - 1.5], arc[0]]]) { const e = edge(a, b); panel(CU, e.G, 0, e.w, RF, CT + 0.4, 0, [0, 0, 1, 6], C('#4a4a48')); }
    flat(A, [...arc, [cb, Z1], [ca, Z1]], CT + 0.38, roofC);
    // 弧面上面的牆：一排方窗 → 退進去的柱廊 → 出挑的平簷
    const hs = [-34.6, -31.2, -27.8, -18.4].map((x) => ({ x0: g(x - 0.9), x1: g(x + 0.9), y0: fy(5) + 1.5, y1: fy(5) + 3.3 })); wall(P, G, 0, g(-17), CT, LO + 0.9, hs, stone, { depth: 0.3 }); hs.forEach((q) => winB(G, q.x0, q.x1, 5, -0.28, gBlue, 1.5, 3.3)); plain(G, g(-17), g(-11.4), LO, LO + 0.9); jh(G, 0, g(-13.6), [LO - 0.1, LO + 0.88]);
    { const e = edge([X0, Z1 - 1.4], [-11.4, Z1 - 1.4]), xs = even(e.w, 2.3, 1.3, 0.3); grid(e.G, e.w, LO, 44.2, xs, [[LO + 1, LO + 3]], { sill: false, d: 0.2 }); G.box(P, 0, g(-11.4), LO + 0.88, LO + 0.9, -1.4, 0, stone, 't'); posts(G, seq(0.3, g(-11.4), 2.3), LO + 0.9, 43.5, 0.5, 0.7);
      eave(G, g(-20.2), g(-11.1), 43.5, 0.95, 1.5, 'flrtd', 0.5); eave(G, -0.1, g(-24.4), 43.2, 0.95, 1.5, 'flrtd', 0.5); G.box(P, 0, g(-11.4), 44, TOP, -1.7, -1.35, stone, 'fb'); mbox(G, 0, g(-11.2), TOP - 0.15, TOP + 0.2, -1.75, -1.1, metal, 'fbrtd'); }

    // ---- 側面（朝西）：凸窗、直鰭片、三對細長窗
    const w = edge([X1, Z1], [X1, Z0]), H = w.G, wz = (z) => Z1 - z;
    { const ps = [-13.55, -17.05, -20.65], cs = ps.flatMap((z) => [[wz(z) - 1.05, wz(z) - 0.25], [wz(z) + 0.25, wz(z) + 1.05]]);
      plain(H, 0, w.w, RF, fy(4)); for (const k of [4, 5, 6]) { const y = fy(k); wall(P, H, 0, w.w, y, y + FH, cs.map(([a, b]) => ({ x0: a, x1: b, y0: y + 0.7, y1: y + 3.4 })), stone, { depth: 0.35 }); cs.forEach(([a, b], i) => { panel(GL, H, a, b, y + 0.7, y + 3.4, -0.33, null, i % 2 ? gold : C('#e2cfa4'), 0.8 + 0.3 * rnd(i, k)); H.box(n, a, b, y + 1.5, y + 1.6, -0.33, -0.24, frame, 'fd', 0); }); }
      for (const z of ps) mbox(H, wz(z) - 0.2, wz(z) + 0.2, fy(4), fy(6) + 3.5, 0, 0.16, metal, 'flrt');
      plain(H, 0, w.w, fy(7), TOP); jh(H, wz(-10.4), w.w, [fy(5), fy(6), fy(7) - 0.15]); jh(H, 0, 0.6, seq(fy(0), 44, FH / 2)); mbox(H, wz(-11.6), wz(-18), 44.3, 44.95, 0, 0.08, white, 'flrtd'); }
    bay(H, wz(-7.1), wz(-9.3), 0, 6, 1.05, C('#8f8368')); H.box(P, wz(-10), wz(-10.3), RF, 44.9, 0, 1.05, stone, 'fblrt');
    // 金色反光玻璃的多角凸窗
    { const q = [[X1, -10.45], [-6.3, -10.45], [-4.4, -17.4], [-6.1, -24.2], [X1, -24.2]], GT = 37.9;
      [[1, 6], [2, 6]].forEach(([i, m]) => {
        const e = edge(q[i], q[i + 1]), pw = e.w / m; for (let k = 0; k < 6; k++) for (let j = 0; j < m; j++) { const y0 = k ? fy(k) - 0.65 : RF, y1 = Math.min(GT, fy(k + 1) - 0.65); panel(GL, e.G, pw * j, pw * (j + 1), y0, y1, 0, null, rnd(j + i * 7, k * 3) > 0.72 ? C('#8d8674') : gold, (i === 1 ? 0.85 : 1.2) + 0.06 * k * (i === 1 ? 1 : 0.5) + 0.22 * rnd(j + i * 9, k)); }
        for (let j = 0; j <= m; j++) e.G.box(n, pw * j - 0.04, pw * j + 0.04, RF, GT, 0, 0.07, C('#d9d3c0'), 'flr', 0); for (let k = 0; k < 6; k++) for (const d of [-0.65, 0.35]) if (fy(k) + d > RF) e.G.box(n, 0, e.w, fy(k) + d - 0.035, fy(k) + d + 0.035, 0, 0.06, C('#d9d3c0'), 'fd', 0);
        mbox(e.G, -0.05, e.w + 0.05, GT, GT + 0.35, -0.3, 0.1, metal, 'ftd');
      });
      for (const [a, b] of [[q[0], q[1]], [q[3], q[4]]]) { const e = edge(a, b); mbox(e.G, 0, e.w, RF, GT + 0.35, -0.1, 0, metal, 'f'); } { const e = edge(q[1], q[2]); mbox(e.G, 0, 0.55, RF, GT, 0, 0.1, metal, 'flr'); }
      flat(A, q, GT + 0.33, roofC); }

    // ---- 背面、東面、矮一截的東肩
    { const r = [0, 1, 2, 3, 4, 5, 6].map((k) => [fy(k) + 1.4, fy(k) + 3.3]);
      const E = edge([X0, Z0], [X0, Z1]); plain(E.G, 0, E.w, 38.5, TOP); jh(E.G, 0, E.w, [40.1, 42, 43.8]); mbox(E.G, 0, E.w, TOP - 0.1, TOP + 0.2, -0.5, 0.15, metal, 'fbtdr');
      const sT = 39.4, z1 = Z1 - 1, f = edge([X00, z1], [X0, z1]), l = edge([X00, Z0], [X00, z1]), b = edge([X0, Z0], [X00, Z0]), r5 = r.slice(0, 6);
      grid(f.G, f.w, RF, sT, [[0.4, 1.7]], r5); grid(l.G, l.w, RF, sT, even(l.w, 4, 2.2, 1.2), r5); grid(b.G, b.w, RF, sT, [[0.4, 1.7]], r5); for (const q of [f, l, b]) coping(q.G, 0, q.w, sT + 0.3);
      flat(A, [[X00, z1], [X0, z1], [X0, Z0], [X00, Z0]], sT - 0.2, roofC); }
    mbox(H, 0.02, w.w, TOP - 0.1, TOP + 0.2, -0.5, 0.12, metal, 'fbtdl');
    flat(A, [[X0, Z1 - 1.5], [-11.4, Z1 - 1.5], [-11.4, Z1], [X1, Z1], [X1, Z0], [X0, Z0]], TOP - 0.6, roofC);
    { const e = edge([-11.4, Z1 - 1.6], [-11.4, Z1]); plain(e.G, 0, e.w, 40, TOP - 0.1); mbox(G, g(-11.4), g(X1), TOP - 0.1, TOP + 0.2, -0.5, 0.12, metal, 'fbltd'); }
    box(P, T, -34, -15, TOP - 0.7, TOP + 2, -20.5, -13.5, stone, 'fblr'); flat(A, [[-34, -20.5], [-15, -20.5], [-15, -13.5], [-34, -13.5]], TOP + 2, roofC);

    // ---- 塔柱：灰白的直條一階一階升高，後面是石牆，頂上小尖頂加避雷針
    const ribs = [[-24.9, -24.1, 52.2, 0.75], [-24.1, -23.2, 53.0, 1.0], [-23.2, -22.2, 53.8, 1.25], [-22.2, -21.2, 54.6, 1.0], [-21.2, -20.3, 55.1, 0.75]];
    for (const [a, b, y, d] of ribs) { mbox(G, g(a), g(b), CT - 0.5, y, -0.8, d, metal, 'flrt'); mbox(G, g(a) + 0.28, g(b) - 0.28, CT, y + 0.25, d - 0.3, d + 0.16, white, 'flrt'); G.box(n, g(b) - 0.05, g(b) + 0.05, CT, y - 0.3, d - 0.8, d - 0.7 + 0.12, metalLo, 'f', 0); }
    box(P, T, -24.7, -20.2, LO, 54.4, Z1 - 7.2, Z1 - 0.7, stone, 'fblr'); { const e = edge([-20.2, Z1 - 0.7], [-20.2, Z1 - 7.2]); jh(e.G, 0, e.w, seq(45.5, 54, 1.4)); jv(e.G, [2.2, 4.4], 45, 54.4); mbox(e.G, 0, e.w - 0.03, 54.3, 54.6, -0.4, 0.1, metal, 'fbrtd'); }
    flat(A, [[-24.7, Z1 - 7.2], [-20.2, Z1 - 7.2], [-20.2, Z1 - 0.7], [-24.7, Z1 - 0.7]], 54.35, roofC);
    { const cx = -22.4, cz2 = Z1 - 2.1, y0 = 54.5, y1 = 58.4, tip = T.p(cx, y1, cz2), k = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([a, b]) => T.p(cx + a * 1.7, y0, cz2 + b * 1.7)); k.forEach((p, i) => fan(S, [p, k[(i + 1) % 4], tip], shade(metalLo, 0.9), 1, [blank, blank, blank])); rod(S, T.p(cx, y1 - 0.5, cz2), T.p(cx, 62.6, cz2), 0.1, 0.03, metalLo, { seg: 5 }); rod(n, T.p(cx, 60, cz2), T.p(cx, 60.35, cz2), 0.2, 0.2, metalLo, { seg: 6 }); }
  }

  {
    const kx = 37 / 28.8, ky = (48.9 - RF) / (TOP - RF), kz = (-9.5 - SZ1) / (Z1 - Z0);
    all.forEach((B, j) => { for (let i = from[j]; i < B.p.length; i += 3) {
      const dx = B.p[i] - T.ax, dz = B.p[i + 2] - T.az, q = T.p(-12.7 + (dx * T.tx + dz * T.tz + 7.7) * kx, RF + (B.p[i + 1] - RF) * ky, -9.5 + (dx * T.nx + dz * T.nz - Z1) * kz); B.p[i] = q[0]; B.p[i + 1] = q[1]; B.p[i + 2] = q[2];
      const a = B.n[i] * T.tx + B.n[i + 2] * T.tz, b = B.n[i] * T.nx + B.n[i + 2] * T.nz, u = a / kx, v = B.n[i + 1] / ky, w = b / kz, l = Math.hypot(u, v, w) || 1; B.n[i] = (T.tx * u + T.nx * w) / l; B.n[i + 1] = v / l; B.n[i + 2] = (T.tz * u + T.nz * w) / l;
    } });
    // ---- 南面（朝浮羅岸）：左邊五欄、右邊五欄對開的小方窗，中間一條金色玻璃＋一條橫線玻璃，左上角兩組凹進去的陽台窗
    const XW = -12.7, XE = -49.7, TP = 48.9, N8 = 8, FH2 = 3.95, yc = (k) => 17.2 + FH2 * k, { G, w } = edge([XW, SZ1], [XE, SZ1]), cL = [1.9, 5.0, 7.5, 10.4, 13.0], cR = [21.6, 24.3, 27.2, 30.1, 32.9], sA = 15.2, sB = 19.7, hw = 0.8, dk = C('#4a4c4b'), js2 = (a, b, ys) => { for (const y of ys) panel(n, G, a, b, y - 0.016, y + 0.016, 0.015, null, jointS); }, jv2 = (xs, a, b) => { for (const x of xs) panel(n, G, x - 0.015, x + 0.015, a, b, 0.015, null, jointS); };
    const win = (x, y, z, tint) => { panel(GL, G, x - hw, x + hw, y - 1.0, y + 1.0, z, null, tint, 0.85 + 0.35 * rnd(x * 3.1, y)); for (const d of [-hw + 0.05, 0, hw - 0.05]) G.box(n, x + d - 0.045, x + d + 0.045, y - 1.0, y + 1.0, z, z + 0.09, frame, 'flr', 0); for (const d of [-1.0, 0.92]) G.box(n, x - hw, x + hw, y + d, y + d + 0.08, z, z + 0.09, frame, 'fd', 0); };
    for (let k = 0; k < N8; k++) {
      const y0 = k ? yc(k) - 1.95 : CS - 0.1, y1 = k === N8 - 1 ? TP : yc(k) + 2.0, y = yc(k), deep = k > 4;
      const hl = deep ? [{ x0: cL[0] - hw, x1: cL[0] + hw, y0: y - 1, y1: y + 1 }, { x0: cL[1] - hw - 0.2, x1: cL[2] + hw + 0.2, y0: y - 1.2, y1: y + 1.25 }, { x0: cL[3] - hw - 0.2, x1: cL[4] + hw + 0.2, y0: y - 1.2, y1: y + 1.25 }] : cL.map((x) => ({ x0: x - hw, x1: x + hw, y0: y - 1, y1: y + 1 }));
      wall(P, G, 0, sA, y0, y1, hl, stoneS, { depth: deep ? 0.5 : 0.24 }); wall(P, G, sB, w, y0, y1, cR.map((x) => ({ x0: x - hw, x1: x + hw, y0: y - 1, y1: y + 1 })), stoneS, { depth: 0.24 });
      if (deep) for (const [a, b] of [[cL[1], cL[2]], [cL[3], cL[4]]]) panel(P, G, a - hw - 0.2, b + hw + 0.2, y - 1.2, y + 1.25, -0.5, null, dk);
      cL.forEach((x, i) => win(x, y, deep && i ? -0.48 : -0.22, rnd(i, k + 5) > 0.35 ? C('#cdb98a') : C('#a9a08c'))); cR.forEach((x, i) => win(x, y, -0.22, rnd(i + 9, k) > 0.55 ? C('#8b9596') : C('#4f585b')));
      js2(0, sA, [y0, y - 1.02, y + 1.02].filter((v) => v > CS)); js2(sB, w, [y0, y - 1.02, y + 1.02].filter((v) => v > CS)); jv2([3.45, 9.0, 14.3, 20.5, 25.75, 31.5, 34.9], y0, y1);
      // 中間的玻璃直帶
      const m = (sA + sB) / 2 - 0.15, yt = Math.min(y1, 47.4); for (let j = 0; j < 3; j++) { const a = y0 + (yt - y0) * j / 3, b = y0 + (yt - y0) * (j + 1) / 3; for (let q = 0; q < 2; q++) panel(GL, G, sA + (m - sA) * q / 2, sA + (m - sA) * (q + 1) / 2, a, b, -0.28, null, C('#c9b27c'), 0.75 + 0.5 * rnd(k * 3 + j, q)); panel(GL, G, m, sB, a, b, -0.32, null, C('#454d50'), 0.9 + 0.4 * rnd(k + j, 4)); G.box(n, sA, m, a - 0.03, a + 0.03, -0.28, -0.22, C('#d9d3c0'), 'fd', 0); }
      for (const v of seq(y0 + 0.2, yt, 0.42)) G.box(n, m, sB, v, v + 0.07, -0.32, -0.2, frame, 'ftd', 0);
    }
    { const m = (sA + sB) / 2 - 0.15; mbox(G, m - 0.12, m + 0.12, CS - 0.1, 47.4, -0.35, 0.05, metal, 'flr'); for (const x of [sA + 0.05, (sA + m) / 2, sB - 0.05]) mbox(G, x - 0.05, x + 0.05, CS - 0.1, 47.4, -0.32, -0.16, metal, 'flr', n); G.box(P, sA, sB, 47.4, TP, -0.34, 0, stoneS, 'fd'); for (const [x, f] of [[sA, 1], [sB, -1]]) face(P, [G.p(x, CS - 0.1, -0.34), G.p(x, CS - 0.1, 0), G.p(x, 47.4, 0), G.p(x, 47.4, -0.34)], [G.tx * f, 0, G.tz * f], stoneS, 0.8); }
    mbox(G, -0.05, w + 0.05, TP - 0.12, TP + 0.2, -0.5, 0.15, metal, 'fbtd'); G.box(P, 0, w, CS - 0.1, CS + 0.2, 0, 0.12, stoneSH, 'ftdlr');
    { const e = edge([XW, -20.8], [XW, SZ1]); plain(e.G, 0, e.w, RS - 0.2, RF + 0.1); }
    // 兩邊牆角一疊一疊往外伸的小凸窗
    for (const [X, f] of [[XW, 1], [XE, -1]]) for (let k = 0; k < N8; k++) { const y = yc(k), a = f > 0 ? X : X - 1.2, b = f > 0 ? X + 1.2 : X; box(P, T, a, b, y - 1.75, y - 0.7, SZ1 + 0.35, SZ1 + 2.6, stoneS, f > 0 ? 'fbrtd' : 'fbltd', 3); box(GL, T, a + (f > 0 ? 0 : 0.12), b - (f > 0 ? 0.12 : 0), y - 0.7, y + 1.1, SZ1 + 0.47, SZ1 + 2.48, gDark, f > 0 ? 'fbr' : 'fbl', 0, 1.2); T.box(S, a - (f > 0 ? 0 : 0.06), b + (f > 0 ? 0.06 : 0), y + 1.1, y + 1.3, SZ1 + 0.3, SZ1 + 2.65, metal, f > 0 ? 'fbrtd' : 'fbltd', 0, 1, blank4); }
  }

  [P, np].forEach((B, j) => { for (let i = mark[j]; i < B.u.length; i++) B.u[i] *= 0.0008; });
}
