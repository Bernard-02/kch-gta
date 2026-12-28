// Menara Tun Jugah ＋ Tun Jugah Mall（Jalan Tunku Abdul Rahman，Sheraton 隔壁的街角）：
// 五層的米褐色石板裙樓，扁石柱夾著直的大窗，頂上一圈柱廊撐著灰色平簷，簷子往街角一階一階升高；
// 西北轉角一個圓弧玻璃體（上下各一圈灰白腰帶、兩根白方柱、底下是大門）；正面中段另有一個弧形的次入口，寫 TUN JUGAH。
// 後面十二層的主樓：往外鼓的深藍玻璃弧面、成對的方窗、側面一塊金色反光玻璃的多角凸窗，最高處一座灰白直條塔柱加避雷針。
// 參考：/home/claude/refs/landmarks/tun_jugah_user.png（街景）、tun_jugah_sat.jpg。尺寸是用街景反推的（相機大約在場地的局部座標 60, 2.4, 45.7）。
import { C, paint, shade, wall, panel, fan, box, rod, curtainUV, Frame } from '../lmkit.js';
const THREE = window.THREE, RAD = Math.PI / 180;

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), GL = site.K('glass'), CU = site.K('curtain'), A = site.K('awn'), S = site.K('lsign');
  const n = site.N('prop'), np = site.N('lwall'), ns = site.N('lsign');
  const mark = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大，不然整片石牆會像大理石
  const stone = paint('#a39b94', 1.28), stoneHi = shade(stone, 1.07), stoneLo = shade(stone, 0.86), joint = C('#857a6d');
  const metal = C('#b9c3cc'), metalLo = C('#98a2ab'), frame = C('#9ba5ad'), dark = C('#2b3032'), roofC = C('#b3aca0'), white = C('#d3d9de'), tileC = paint('#a7a49f', 1.2);
  const gBlue = C('#8fa6bd'), gPale = C('#aebdba'), gMid = C('#7f9091'), gDark = C('#39444a'), navy = C('#48627e'), gold = C('#b5a78c');

  // ---- 自己的座標 T：正面剛好對齊馬路。x 往右（往西北角）、z 往外；原點在外框正面的右端。房子在 x < 4、z < 0
  const pa = site.local[14], pb = site.local[13], pl = Math.hypot(pa[0] - pb[0], pa[1] - pb[1]), tx = (pa[0] - pb[0]) / pl, tz = (pa[1] - pb[1]) / pl, o = F.p(pa[0], 0, pa[1]);
  const T = new Frame(o[0], o[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, -F.tx * tz + F.nx * tx, -F.tz * tz + F.nz * tx);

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
  const SX = 2.0, SX2 = 2.6, ZJ = -21;                                             // 側面兩段的牆面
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
      const a = [SX2, ZJ], b = [SX2, -43.1], { G, w } = edge(a, b), H = [[0.9, 2.6], [5.5, 11.5], [14.6, 20.6]];
      wall(P, G, 0, w, G1 + 0.2, cp2 - 0.4, H.map(([p, q], i) => ({ x0: p, x1: q + (i ? 0.4 : 0), y0: 6.5, y1: 14.2 })), stone, { depth: 0.4 });
      wall(P, G, 0, w, -0.8, G1 + 0.2, [{ x0: 5.9, x1: 11.1, y0: 0, y1: 4.7 }, { x0: 14.9, x1: 20.5, y0: 0.9, y1: 5 }], stone, { depth: 0.5 });
      H.forEach(([p, q], i) => { tall(G, p, q, 6.5, 14.2, -0.38, gPale, 30 + i, i === 1); if (i) G.box(P, q, q + 0.4, 6.5, 14.2, -0.38, -0.16, stoneLo, 'fl'); }); small(G, 14.9, 20.5, 0.9, 5, -0.46, gPale, 5, 4);
      panel(S, G, 5.9, 11.1, 0, 4.7, -0.46, blank4, metalLo, 0.85); for (const y of seq(0.35, 4.7, 0.36)) panel(n, G, 5.9, 11.1, y, y + 0.06, -0.44, null, C('#7f8486'));
      G.box(np, 0, w, -0.8, 0.7, 0, 0.09, stoneLo, 'ft'); G.box(P, 0, w, G1 + 0.2, G1 + 0.32, 0, 0.05, stoneHi, 'ftd');
      for (const [p, q] of [[0, 0.9], [2.6, 5.5], [11.9, 14.6], [21, w]]) { jh(G, p, q, [6.2, 7.6, 9, 10.4, 11.8, 13.2]); if (q - p > 2) pipe(G, (p + q) / 2, 13.4, 15.1); }
      for (const [p, q] of [[0, 5.9], [11.1, 14.9], [20.5, w]]) jh(G, p, q, [2.1, 3.5, 4.9]);
      jh(G, 0, w, [14.7]); coping(G, 0, w, cp2);
      G.box(P, 0.03, 8, cp2, 18.75, -1.1, -0.1, stone, 'fblr'); jh(G, 0, 8, [17.2], -0.085); jv(G, [2.6, 5.4], cp2, 18.7, -0.085);
      posts(G, seq(10, w, 2.33), cp2, 18.75, 0.6); eave(G, 0.05, w, 18.75, 0.93, 2.4); rail(G, 8, w, cp2); seg(a, b);
    }
  }

  // ================================================================ 背面、後院、東端（簡單）
  {
    const Q = [[SX2, -43.1], [-3.4, -43.1], [-3.4, -51.4], [-10.9, -51.4], [-10.9, -57.3], [-15.7, -57.3], [-15.7, -51], [-22.4, -51], [-22.4, -25.7], [-75.6, -25.7], [-78, -22.9], [-74.2, -10.4], [-64.2, -10.4], [-64.2, FZ]];
    Q.slice(0, -1).forEach((a, i) => {
      const b = Q[i + 1], { G, w } = edge(a, b), east = i >= 10, long = w > 20;
      if (east && w > 7) { // 東端：跟正面一樣的直大窗、柱廊
        const cs = even(w, 4.7, 3.2, 0.7); wall(P, G, 0, w, G1, CP - 0.4, cs.map(([p, q]) => ({ x0: p, x1: q, y0: W0, y1: W1 })), stone, { depth: 0.4 }); cs.forEach(([p, q], j) => tall(G, p, q, W0, W1, -0.38, gBlue, 50 + i * 4 + j));
        grid(G, w, -0.8, G1, cs, [[0.7, 4.6]], { sill: false }); G.box(P, 0, w, G1 + 0.3, G1 + 0.42, 0, 0.05, stoneHi, 'ftd'); jh(G, 0, w, [6.4, 15.4]);
        posts(G, seq(0.35, w, 2.5), CP, 19.1); eave(G, i === 12 ? 0.5 : i === 11 ? -0.6 : 0, w + (i === 10 ? 0.15 : 0), 19.1, i === 12 ? 0.55 : 0.8, 2.2);
      } else if (w > 7) {
        const cs = even(w, long ? 5.2 : 4.4, 2.6, 0.9); grid(G, w, 5.6, CP - 0.42, cs, [[7, 9], [10.8, 12.8]]); plain(G, 0, w, 13.6, 13.62);
        // 地面層：實牆、幾個卸貨的捲門和百葉
        wall(P, G, 0, w, -0.8, 5.6, cs.filter((_, j) => j % 3 === 1).map(([p, q]) => ({ x0: p - 0.3, x1: q + 0.3, y0: 0, y1: 3.8 })), stone, { depth: 0.4 });
        cs.forEach(([p, q], j) => {
          if (j % 3 === 1) { panel(S, G, p - 0.3, q + 0.3, 0, 3.8, -0.37, blank4, metalLo, 0.75); for (const y of seq(0.4, 3.8, 0.5)) panel(n, G, p - 0.3, q + 0.3, y, y + 0.05, -0.35, null, C('#74797b')); }
          else { G.box(n, p, q, 3, 4.3, 0, 0.08, metalLo, 'flrtd', 0); for (const y of [3.25, 3.55, 3.85]) panel(n, G, p + 0.1, q - 0.1, y, y + 0.14, 0.095, null, dark); }
        });
        jh(G, 0, w, [1.6, 5.6, 14.8]); G.box(P, 0, w, 5.5, 5.7, 0, 0.1, stoneHi, 'ftd');
      } else { plain(G, 0, w, -0.8, CP - 0.4); jh(G, 0, w, [2.1, 5.6, 9, 12.4, 14.8]); }
      G.box(np, 0, w, -0.8, 0.6, 0, 0.08, stoneLo, 'ft'); coping(G, 0, w); seg(a, b);
    });
    // 屋頂
    const arc = Array.from({ length: DN + 1 }, (_, i) => on(DC, 5.05, A0 + st * i));
    flat(A, [[-64.2, FZ - 0.3], [-42.5, FZ - 0.3], [-42.5, -3.8], [-31.2, -3.8], [-31.2, FZ - 0.3], [-7.6, FZ - 0.3], ...arc, [SX - 0.3, -10.2], [SX - 0.3, ZJ], [SX2 - 0.3, ZJ], ...Q.slice(0, -1).map((p) => [p[0], p[1]])], RF, roofC);
    // 後棟（電影院那一塊）比裙樓高一截；冷氣機、天窗、露台上的矮房子
    const blk = (x0, x1, z0, z1, y1, col = stone, B = P) => { box(B, T, x0, x1, RF, y1, z0, z1, col, 'fblr', B === P ? 3 : 0); box(P, T, x0 - 0.15, x1 + 0.15, y1 - 0.1, y1 + 0.35, z0 - 0.15, z1 + 0.15, stoneHi, 'fblrd'); flat(A, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y1 + 0.35, roofC); };
    blk(-20.6, -8.6, -50.6, -32, 24.6); { const e = edge([-8.6, -32], [-8.6, -50.6]); e.G.box(n, 2, 16.6, 20.6, 22.4, 0, 0.1, metalLo, 'flrtd', 0); for (const y of seq(20.8, 22.3, 0.32)) panel(n, e.G, 2.1, 16.5, y, y + 0.16, 0.115, null, dark); const f = edge([-20.6, -50.6], [-20.6, -32]); f.G.box(n, 2, 16.6, 20.6, 22.4, 0, 0.1, metalLo, 'flrtd', 0); jh(e.G, 0, e.w, [19]); jh(f.G, 0, f.w, [19]); }
    blk(-61, -47, -21, -9.5, 19.3);
    for (let i = 0; i < 4; i++) box(n, T, -6, -2.2, RF, RF + 1.7, -39 + i * 3.1, -36.6 + i * 3.1, metalLo, 'fblrt', 0);
  }

  // ================================================================ 主樓
  const FY = 17.9, FH = 3.7, X1 = -7.7, X0 = -36.5, X00 = -40.6, Z1 = -6.5, Z0 = -24.6, TOP = 45.6, fy = (k) => FY + FH * k, LO = fy(6);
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
    { const e = edge([X1, Z0], [X0, Z0]), r = [0, 1, 2, 3, 4, 5, 6].map((k) => [fy(k) + 1.4, fy(k) + 3.3]); grid(e.G, e.w, RF, TOP, even(e.w, 3.9, 2.4, 1), r); jh(e.G, 0, e.w, [44.4]); mbox(e.G, -0.05, e.w + 0.05, TOP - 0.1, TOP + 0.2, -0.5, 0.15, metal, 'fbtd');
      const E = edge([X0, Z0], [X0, Z1]); plain(E.G, 0, E.w, 38.5, TOP); jh(E.G, 0, E.w, [40.1, 42, 43.8]); mbox(E.G, 0, E.w, TOP - 0.1, TOP + 0.2, -0.5, 0.15, metal, 'fbtdr');
      const sT = 39.4, z1 = Z1 - 1, f = edge([X00, z1], [X0, z1]), l = edge([X00, Z0], [X00, z1]), b = edge([X0, Z0], [X00, Z0]), r5 = r.slice(0, 6);
      grid(f.G, f.w, RF, sT, [[0.8, 3.1]], r5); grid(l.G, l.w, RF, sT, even(l.w, 4, 2.2, 1.2), r5); grid(b.G, b.w, RF, sT, [[0.8, 3.1]], r5); for (const q of [f, l, b]) coping(q.G, 0, q.w, sT + 0.3);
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

  [P, np].forEach((B, j) => { for (let i = mark[j]; i < B.u.length; i++) B.u[i] *= 0.0008; });
}
