// UTC Sarawak（Jalan Bukit Mata，喜來登對面的停車樓；屋頂是 Topspot 海鮮美食中心）：
// 東北角一個深灰直條格柵的大盒子懸在細長的藍灰柱子上，頂著一片淺灰的薄平屋頂，底下是開放的樓梯平台；
// 往西是招牌、一座深灰斜切的高量塊（外包淺灰板）、低一點的淺綠玻璃格子；東、南、西面是一層一層開放的停車層。
// 屋頂平台上有白色張力膜帳篷、一圈弧形攤位、西邊一長條米白屋頂、磚紅鋪面、桌椅和小樹。
// 參考：/home/claude/refs/landmarks/utc_sv1.jpg（驗收角度）、utc_sat.jpg、wisma_hasil_sv2.jpg
// 平面直接用資料座標 [東, 北] 寫（q() 轉成場地的局部座標）。N(s, d)：沿 Jalan Bukit Mata 那條斜邊從東北角往西 s 公尺、往裡 d 公尺。
// 地勢：東北角是 0，往西、往南爬到 +6；西、南兩面的下半截埋在坡裡，牆腳都往地下多做 1 公尺。
import { inside, C, paint, shade, panel, fan, rod, curtainUV, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), GL = site.K('glass'), CU = site.K('curtain'), A = site.K('awn'), S = site.K('lsign');
  const np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大 = 素面的板材（大片的牆才不會像大理石）
  const slate = paint('#4c586b', 1.2), slateD = paint('#3b4657', 1.2), seam = paint('#313b49', 1.1), alu = paint('#8f9bac', 1.35), aluD = paint('#75808f', 1.2), tube = paint('#66768f', 1.3), monoD = paint('#373e49', 1.15);
  const beige = paint('#beb5a2', 1.22), conc = paint('#b3b1aa', 1.22), concD = paint('#8a8883', 1.2), cave = C('#3a3936'), caveF = C('#5a5750'), soffit = C('#6d675e'), brown = C('#4b3a33'), white = paint('#f3f2ee', 1.5), signBg = paint('#2a2527', 1.1);
  const roofC = C('#69727e'), paveC = C('#938d84'), brick = C('#93564c'), lawn = C('#4e7436'), leaf = C('#4c7a35'), cream = C('#ddd5c4'), steel = C('#a4a9ab'), membrane = shade(C('#f3efe8'), 1.18), glassG = shade(C('#6b9a90'), 1.05), void0 = C('#1f2427');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度（從街景那張照片反推：大屋頂 14～16、格柵盒底 5.1～6、高量塊 18～20、玻璃段屋頂 16.4，都是離東北角地面）
  const LV = [3.15, 6.3, 9.45, 12.6], DK = LV[3], RT = 15.6, RB = 14.65, BB = 6.2, MT = 21.6, HT = 17.4, HB = 16, YB = -1, BD = 0.55, BU = 0.95;

  // ---- 座標和小工具
  const q = (e, m) => { const dx = e - F.ax, dz = -m - F.az; return [dx * F.tx + dz * F.tz, dx * F.nx + dz * F.nz]; };
  const Y = (p, y) => { const l = q(p[0], p[1]); return F.p(l[0], y, l[1]); };
  const ND = Math.hypot(88.4, 29.4), ue = -88.4 / ND, un = -29.4 / ND, N = (s, d) => [370.1 + ue * s - un * d, -322.8 + un * s + ue * d];
  const E = (a, b) => { // 兩點之間的一道牆（資料座標；從外面看左 → 右，法線朝外）
    const p = q(...a), r = q(...b), w = Math.hypot(r[0] - p[0], r[1] - p[1]), tx = (r[0] - p[0]) / w, tz = (r[1] - p[1]) / w, nx = -tz, nz = tx, o = F.p(p[0], 0, p[1]);
    return { w, G: new Frame(o[0], o[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const wallAt = (B, a, b, y0, y1, col, k = 1) => { const e = E(a, b); face(B, e.G, 0, e.w, y0, y1, col, 0, k); return e; };
  const flat = (B, poly, y, col, k = 1, down = false) => { // 任意多邊形的水平面（資料座標）
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const [a, b, c] = t.map((i) => poly[i]), ccw = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) > 0;
      fan(B, (ccw !== down ? [a, b, c] : [a, c, b]).map((p) => Y(p, y)), col, k);
    }
  };
  // 折線往裡縮 d（外面在 E() 的法線那一側）；closed = false 時兩端直直地退
  const inset = (pts, d, closed = true) => pts.map((p, i) => {
    const m = pts.length, a = closed ? pts[(i + m - 1) % m] : pts[i - 1], b = closed ? pts[(i + 1) % m] : pts[i + 1], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; };
    const n0 = a ? nr(a, p) : nr(p, b), n1 = b ? nr(p, b) : n0, k = 1 + n0[0] * n1[0] + n0[1] * n1[1];
    return [p[0] + (n0[0] + n1[0]) / k * d, p[1] + (n0[1] + n1[1]) / k * d];
  });
  const slab = (B, poly, y0, y1, col, { side = col, under = 0.6, top = true } = {}) => { // 一片板：上面、下面、一圈側邊。poly 的順序跟 E() 一樣（外面在左手邊的右側）
    poly.forEach((p, i) => wallAt(B, p, poly[(i + 1) % poly.length], y0, y1, side));
    if (top) flat(B, poly, y1, col); if (under) flat(B, poly, y0, col, under, true);
  };
  const lid = (a, b, c, d, y, col, k = 1, B = P) => fan(B, [Y(a, y), Y(b, y), Y(c, y), Y(d, y)], col, k); // 水平的四邊形（a b 是外緣左 → 右）
  const ribs = (B, G, x0, x1, y0, y1, z, step, w, dep, col) => { const m = Math.round((x1 - x0) / step); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m; G.box(B, Math.max(x0, x - w / 2), Math.min(x1, x + w / 2), y0, y1, z, z + dep, col, 'flr', 3); } };
  const pipes = (p, along, y0, y1, r = 0.15, gap = 0.36, B = P) => { const e = E(p, [p[0] + along[0], p[1] + along[1]]); for (const s of gap ? [-gap, gap] : [0]) e.G.box(B, s - r, s + r, y0, y1, -r, r, tube, 'fblr', 3); return e.G; };

  // ================================================================ 停車層：混凝土欄板、柱子、深色的裡面（東、南、西、西北四面）
  const PK = [N(67.3, 0.35), [282.15, -352.45], [281.3, -427.95], [368.85, -426.95], [369.2, -367], [369.35, -337.32]], IN = inset(PK, 4.6, false), RM = inset(PK, 0.2, false), FRM = [1, 1, 0, 0, 0], BAY = [6.6, 7.6, 8, 7.5, 7.45];
  PK.slice(0, -1).forEach((a, i) => {
    const b = PK[i + 1], { G, w } = E(a, b), m = Math.round(w / BAY[i]), under = i === 4, ls = LV.slice(FRM[i], under ? 2 : 4), i2 = E(IN[i], IN[i + 1]);
    ls.forEach((yf, k) => {
      const lo = under && k === 0 ? yf + 0.1 : yf + BU, y0 = yf - BD, open = k ? ls[k - 1] : null; // 照片裡東北段下面那一道只有樓板、沒有欄板
      face(P, G, 0, w, y0, lo, conc); inside(P, G, 0, w, y0, lo, 0.18, conc, 0.7); lid(RM[i], RM[i + 1], b, a, lo, conc, 1.05);
      lid(b, a, IN[i], IN[i + 1], y0, soffit, 0.62);
      if (yf < DK) lid(a, b, IN[i + 1], IN[i], yf, caveF, 0.8);
      { const r = E(RM[i + 1], RM[i]); face(P, r.G, 0, r.w, yf, lo, conc, 0, 0.8); }
      if (open !== null) { face(P, i2.G, 0, i2.w, open, y0, cave); for (let c = 0; c <= m; c++) { const x = Math.min(w - 0.3, Math.max(0.3, w * c / m)); G.box(P, x - 0.26, x + 0.26, open, y0, -1.0, -0.45, concD, 'flr', 3); } }
    });
    const bt = ls[0] - BD;
    if (i < 3) face(P, G, 0, w, YB, bt, concD, -0.05); // 坡裡的牆腳
    else { // 東面一樓：退進去的門面、柱子
      const zb = -1.5; G.box(P, 0, w, YB, 0.14, zb, -0.05, concD, 'ft', 3, 0.9); face(P, G, 0, w, 0.14, bt, cave, zb, 1.15);
      for (let c = 0; c <= m; c++) { const x = Math.min(w - 0.3, Math.max(0.3, w * c / m)); G.box(P, x - 0.28, x + 0.28, 0.14, bt, -0.65, -0.1, conc, 'flr', 3, 0.9); }
      for (let c = 0; c < m; c++) if (i === 4 || c > 3) { const x = w * (c + 0.5) / m; G.box(n, x - 1.9, x + 1.9, 0.14, 2.45, zb, zb + 0.08, [brown, C('#6e3a33'), C('#54626b')][c % 3], 'flrt', 0); G.box(n, x - 0.04, x + 0.04, 0.14, 2.45, zb + 0.08, zb + 0.13, steel, 'flr', 0); }
    }
  });
  for (const i of [1, 2, 3]) for (let k = i === 1 ? 1 : 0; k < 3; k++) { const o = [PK[i][0] + (IN[i][0] - PK[i][0]) * 0.2, PK[i][1] + (IN[i][1] - PK[i][1]) * 0.2]; wallAt(P, o, IN[i], LV[k], LV[k + 1] - BD, cave); wallAt(P, IN[i], o, LV[k], LV[k + 1] - BD, cave); } // 轉角裡一道斜的隔牆，不會從一面看穿到另一面
  wallAt(P, [364.6, -337.26], [369.39, -337.26], 0, LV[1], conc, 0.85); wallAt(P, [369.4, -337.36], [369.4, -337.19], YB, 6.2, beige, 0.85);
  // 直條格柵：幾個開間（近處才畫，遠看是深色的開口）
  for (const [i, bay, lv] of [[3, 0, 0], [3, 1, 1], [3, 3, 0], [3, 5, 1], [3, 6, 1], [3, 6, 0], [2, 9, 0], [2, 6, 1], [2, 3, 1], [1, 2, 1], [0, 1, 1]]) {
    const { G, w } = E(PK[i], PK[i + 1]), m = Math.round(w / BAY[i]), x0 = w * bay / m + 0.45, x1 = w * (bay + 1) / m - 0.45, y0 = LV[lv] + BU, y1 = LV[lv + 1] - BD;
    for (let k = 0; k <= 11; k++) { const x = x0 + (x1 - x0) * k / 11; G.box(n, x - 0.06, x + 0.06, y0, y1, -0.3, -0.12, C('#596470'), 'fl', 0); }
  }

  // ================================================================ 東北角：格柵大盒子＋樓梯平台
  const bx = 368.55, c0 = [bx, -(322.8 + 1.3 * ND / 88.4 + (370.1 - bx) * 29.4 / 88.4)], bS = -337.2, bW = 15; // 盒子的轉角、南端、西端（沿 N 線）
  const b1 = N(bW, 1.3), cY = RB; // 盒子頂到屋頂底
  {
    const eN = E(c0, b1), eE = E([bx, bS], c0);
    for (const [e, step] of [[eN, 0.4], [eE, 0.4]]) {
      face(P, e.G, 0, e.w, BB, cY, slateD);
      ribs(P, e.G, 0, e.w, BB, cY - 0.35, 0, step, 0.17, 0.16, slate);
      e.G.box(P, 0, e.w, 9.95, 10.1, 0, 0.175, seam, 'f', 3); e.G.box(P, 0, e.w, cY - 0.35, cY, 0, 0.2, seam, 'fd', 3);
    }
    wallAt(P, [bx - 4, bS], [bx, bS], LV[1], RB, slateD, 0.9);           // 盒子南面露出來的那一小段
    flat(P, [c0, N(16.6, 1.3), N(16.6, 9.65), [bx, -337.2]], BB, soffit, 0.72, true);
    for (const k of [0.25, 0.55, 0.85]) { const a = N(1.6 + 12 * k, 1.5), b = [a[0] + 1.2, -337]; const e = E(a, b); e.G.box(P, 0, e.w, BB - 0.3, BB, -0.12, 0.12, soffit, 'fbd', 3, 0.8); }
  }
  // 平台：地板、寬台階、後牆、往上的樓梯
  const D0 = 3; // 第一階離馬路那條線幾公尺
  const FN = [[369.6, -323.35], N(10.3, 0.4), N(10.3, D0), [369.6, -326.13]], SX = 366, sL = (d) => { const s = (370.1 - un * d - SX) / -ue; return N(s, d); };
  {
    const stone = paint('#a59d90', 1.15), wn = -337.2;
    flat(P, [[369.6, -323.35], N(10.3, 0.4), N(10.3, D0), sL(D0), [SX, wn], [369.6, wn]], 0.14, stone, 0.95);
    wallAt(P, FN[0], FN[1], YB, 0.14, concD); wallAt(P, [369.6, wn], FN[0], YB, 0.14, concD);
    const R = 8, rise = 0.17, tr = 0.33; // 台階平行於馬路
    for (let i = 0; i < R; i++) { const d = D0 + tr * i, y = 0.14 + rise * (i + 1), a = sL(d), b = N(16.5, d), c = N(16.5, i === R - 1 ? 13 : d + tr), e = sL(i === R - 1 ? 8.4 : d + tr); wallAt(P, a, b, y - rise, y, stone, 0.78); wallAt(P, i === R - 1 ? [SX, wn] : e, a, 0.14, y, beige, 0.8); if (i < R - 1) lid(a, b, c, e, y, stone, 1); }
    const ly = 0.14 + rise * R, dl = D0 + tr * (R - 1); flat(P, [sL(dl), N(16.5, dl), [354, wn], [SX, wn]], ly, stone, 0.95);
    wallAt(P, [369.4, wn], [350, wn], YB, BB, beige); { const e = E([368.6, wn], [361.4, wn]); e.G.box(P, 0, e.w, 1.7, 4.75, 0, 0.07, shade(brown, 1.15), 'flrt', 3); for (let k = 1; k < 4; k++) e.G.box(np, e.w * k / 4 - 0.03, e.w * k / 4 + 0.03, 1.7, 4.75, 0.07, 0.1, brown, 'flr', 3); } // 後牆和深褐色的大板子
    { const e = E(N(8.9, 10.2), N(16.5, 10.2)), m = 12; for (let i = 0; i < m; i++) e.G.box(P, e.w * i / m, e.w * (i + 1) / m, ly, ly + 0.29 * (i + 1), -2.2, 0, stone, 'flt', 3, 0.82); // 第二段樓梯，往西爬
      rod(n, e.G.p(0, ly + 1, 0.05), e.G.p(e.w, ly + 4.3, 0.05), 0.05, 0.05, steel, { seg: 4 }); for (let k = 0; k < 4; k++) rod(n, e.G.p(e.w * k / 4, ly + 3.4 * k / 4, 0.05), e.G.p(e.w * k / 4, ly + 1 + 3.4 * k / 4, 0.05), 0.04, 0.04, steel, { seg: 4 }); }
    wallAt(P, N(16.5, 14), N(16.5, 0.9), 0, BB, cave); wallAt(P, [SX - 12, wn + 0.03], [SX - 16, wn + 0.03], ly, BB, cave);
    wallAt(P, N(10.3, D0), N(10.3, 0.7), 0, 2.95, beige, 0.92); wallAt(P, N(16.5, D0), N(10.3, D0), 0, 2.95, beige, 0.8); flat(P, [N(10.3, 0.7), N(16.5, 0.7), N(16.5, D0), N(10.3, D0)], 2.95, beige, 0.95); // 台階旁邊的矮台（招牌牆前面那一塊）
    // 不鏽鋼扶手
    for (const s of [4.9, 9.9]) { const a = s < 6 ? sL(D0 + 0.1) : N(s, D0 + 0.1), b = s < 6 ? sL(D0 + 2.6) : N(s, D0 + 2.6), pa = Y(a, 1.1), pb = Y(b, ly + 0.95); rod(n, pa, pb, 0.05, 0.05, steel, { seg: 5 }); rod(n, Y(a, 0.14), pa, 0.05, 0.05, steel, { seg: 4 }); rod(n, Y(b, ly), pb, 0.05, 0.05, steel, { seg: 4 }); }
  }
  // 細長的藍灰柱子（一對一對，從地面直通屋頂底，站在格柵外面）
  const dirN = [ue, un], dirE = [0, 1], posts = [];
  for (const [s, g, r] of [[4.4, 0.36, 0.12], [14.75, 0, 0.14], [23.7, 0.34, 0.12], [30.55, 0, 0.2]]) { const p = N(s, 0.72); pipes(p, dirN, YB, RB, r, g); posts.push([p, g + r]); }
  { const p = N(4.4, 1.12), g = pipes(p, dirN, YB, BB, 0.12, 0); g.box(n, -0.4, 0.4, 3, 3.1, -0.05, 0.4, tube, 'ftd', 0); }
  for (const m of [-327.9, -337.9, -345.2, -352.6, -360, -366.6]) { pipes([369.42, m], dirE, YB, RB, 0.115, 0.32); if (m > -330) posts.push([[369.42, m], 0.5]); else { const e = E([369.42, m - 0.36], [369.42, m + 0.36]); for (const y of [7.8, 10.3, 12.8]) e.G.box(np, 0, e.w, y, y + 0.12, -0.06, 0.06, tube, 'fbtd', 3); } }
  // 東面大屋頂底下那一段：上半是挑高的露台，裡面深色的玻璃和一根一根的柱子
  {
    const e = E([IN[4][0], -367], [IN[5][0], bS]); face(P, e.G, 0, e.w, LV[1], RB, C('#46484a')); face(GL, e.G, 0.6, e.w - 0.6, 7.2, 10.2, C('#3b4c55'), 0.03); face(GL, e.G, 0.6, e.w - 0.6, 11.2, 13.9, C('#33434b'), 0.03);
    for (let k = 0; k <= 8; k++) e.G.box(P, e.w * k / 8 - 0.12, e.w * k / 8 + 0.12, LV[1], RB, 0, 0.25, concD, 'flr', 3); e.G.box(P, 0, e.w, 10.3, 10.75, 0, 0.5, conc, 'ftd', 3);
    wallAt(P, [369.1, -366.95], [364.6, -366.95], LV[2] - BD, RB, conc, 0.9); wallAt(P, [364.6, -367.1], [369.1, -367.1], LV[2] - BD, RB, conc, 0.8); // 南端的隔牆（兩面）
    rod(n, Y([369.35, -345.2], 13.6), Y([369.35, -352.6], 11.4), 0.06, 0.06, tube, { seg: 4 }); rod(n, Y([369.35, -337.9], 13.9), Y([369.35, -345.2], 12.2), 0.06, 0.06, tube, { seg: 4 });
  }

  // ================================================================ 北面往西：招牌、白板、台座
  {
    const e = E(N(bW, 1.3), N(31, 1.3)), G = e.G, X = (s) => s - bW;
    face(P, G, 0, e.w, BB, RB, slateD, 0, 0.9);
    const lb = kit.label('SARAWAK', { w: 7.8, h: 1.8, px: 48, bg: '#2a2527', fg: '#f1f0ec' }), lu = (lb[2] - lb[0]) * 0.02, lv = (lb[3] - lb[1]) * 0.05;
    G.box(P, X(15.35), X(23.15), 6.3, 14.2, 0, 0.35, signBg, 'lrtd', 3); panel(S, G, X(15.35), X(23.15), 8.1, 14.2, 0.35, [lb[0] + lu, lb[1] + lv, lb[0] + lu * 2, lb[1] + lv * 2]); // 底色借字牌的一塊空白，上下才是同一個黑
    G.box(P, X(24.35), X(29.95), 7.6, 13.9, 0, 0.3, paint('#c9ccd0', 1.35), 'flrtd', 3); G.box(P, X(24.35), X(29.95), 7.35, 7.6, 0, 0.34, C('#8f3a34'), 'fdt', 3);
    face(GL, G, X(24.35), X(29.95), 6.2, 7.35, C('#3d5158'), 0.02); for (let k = 0; k < 9; k++) { const x = X(24.6 + k * 1.28); if (k < 5) G.box(n, x - 0.03, x + 0.03, 6.1, 13.8, 0.3, 0.33, aluD, 'f', 0); }
    // UTC 三個大字（照字形一段一段的粗體，沒有用原本的標誌）
    const H = 4.1, t = 0.86, y0 = 9.15, z = 0.36, zf = 0.62, wt = paint('#f4f4f2', 1.5), arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
    const w = 2.15, o = t / 2, L = {
      U: [[o, H], ...arc(w / 2, w / 2, w / 2 - o, w / 2 - o, 180, 360, 7), [w - o, H]], T1: [[w / 2, 0], [w / 2, H - t]], T2: [[0, H - o], [w, H - o]],
      C: [...arc(w / 2, H - w / 2, w / 2 - o, w / 2 - o, 12, 180, 6), ...arc(w / 2, w / 2, w / 2 - o, w / 2 - o, 180, 348, 6)],
    };
    [['U', 15.95], ['T1', 18.25], ['T2', 18.25], ['C', 20.55]].forEach(([c, s]) => {
      const ln = L[c], off = ln.map((p, i) => { const a = ln[Math.max(0, i - 1)], b = ln[Math.min(ln.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l * o, (b[0] - a[0]) / l * o]; }), V = (i, sg, zz) => G.p(X(s) + ln[i][0] + off[i][0] * sg, y0 + ln[i][1] + off[i][1] * sg, zz);
      for (let i = 0; i < ln.length - 1; i++) { fan(P, [V(i, -1, zf), V(i + 1, -1, zf), V(i + 1, 1, zf), V(i, 1, zf)], wt); fan(np, [V(i, -1, z), V(i + 1, -1, z), V(i + 1, -1, zf), V(i, -1, zf)], wt, 0.55); fan(np, [V(i + 1, 1, z), V(i, 1, z), V(i, 1, zf), V(i + 1, 1, zf)], wt, 0.7); }
    });
    G.box(P, X(15.9), X(22.65), 8.4, 8.54, 0.35, 0.42, C('#b5463c'), 'ftd', 3);
    panel(S, G, X(15.35), X(23.15), 6.3, 8.1, 0.35, lb);
    // 底下：米色的台座牆、深色的開口、一道米色的橫樑
    const g = E(N(10.3, 0.75), N(31, 0.75)), Z = (s) => s - 10.3;
    g.G.box(P, 0, g.w, YB, 2.95, -0.3, 0, beige, 'ftl', 3); g.G.box(P, Z(16.35), g.w, 5.45, 6.2, -0.6, 0.1, beige, 'ftdl', 3); face(GL, g.G, Z(16.4), g.w, 2.6, 5.5, void0, -0.55);
    for (const s of [16.6, 23.5, 30.4]) g.G.box(P, Z(s), Z(s) + 0.55, 2.95, 5.45, -0.55, -0.02, beige, 'flr', 3); for (const s of [13.4, 20, 27]) g.G.box(np, Z(s) - 0.02, Z(s) + 0.02, 0, 2.95, 0, 0.014, concD, 'f', 3);
    G.box(n, X(26.6), X(28.1), 0, 2.3, 0.55, 0.64, C('#8f9499'), 'flrt', 0); // 機房的灰色鐵門
  }
  // ---- 大屋頂（薄平板、大挑簷）
  const AC = [325, -377], ring = (R, deg) => [AC[0] + R * Math.cos(deg * Math.PI / 180), AC[1] + R * Math.sin(deg * Math.PI / 180)];
  {
    const arcs = [28.5, 42, 56, 70].map((a) => ring(20.6, a));
    const RO = [[369.95, -322.95], N(31.3, 0.08), [340.95, -352.2], [331.2, -352.2], [331.2, -357.2], ...arcs.reverse(), [343.2, -367.3], [369.6, -367.3]];
    slab(P, RO, RB, RT, alu, { side: alu, top: false, under: 0.4 }); flat(A, RO, RT, roofC);
    const jn = (a, b) => { const e = E(a, b), m = Math.round(e.w / 2.45); for (let i = 1; i < m; i++) e.G.box(np, e.w * i / m - 0.015, e.w * i / m + 0.015, RB, RT, 0, 0.014, aluD, 'f', 3); }; jn(RO[0], RO[1]); jn(RO[RO.length - 1], RO[0]);
    for (const [a, b] of [[[343.4, -347], [369.5, -347]], [[343.4, -366], [343.4, -334.6]]]) { const e = E(a, b); e.G.box(np, 0, e.w, RT, RT + 0.06, -0.08, 0.08, aluD, 'fbt', 3); } // 屋面的接縫
    // 屋頂底下朝美食中心那一面的牆
    const w2 = [[331.2, -356.7], ...arcs.map((p) => p), [343.2, -366.7], [364.6, -366.7]]; for (let i = 0; i < w2.length - 1; i++) { const a = w2[w2.length - 1 - i], b = w2[w2.length - 2 - i]; wallAt(P, a, b, DK, RB, conc, 0.8); }
  }

  // ================================================================ 高量塊：外包淺灰板、正面一片深灰直紋的斜切面
  const M0 = N(31, 0.6), M1 = [M0[0] - 0.906 * 13.4, M0[1] - 0.4226 * 13.4], MS = -352.3;
  {
    const f = E(M0, M1), w = f.w, G = f.G, tl = MT - 2.4, tr = MT - 0.6, xb = w - 1.05, xt = w - 0.2, V = (x, y, z) => G.p(x, y, z), dp = -0.45;
    fan(P, [V(0, tl, 0), V(xt, tr, 0), V(w, MT, 0), V(0, MT, 0)], alu); fan(P, [V(xb, YB, 0), V(w, YB, 0), V(w, MT, 0), V(xt, tr, 0)], alu, 0.97);
    fan(P, [V(xt, tr, dp), V(xt, tr, 0), V(0, tl, 0), V(0, tl, dp)], alu, 0.5); fan(P, [V(xb, YB, dp), V(xb, YB, 0), V(xt, tr, 0), V(xt, tr, dp)], alu, 0.72);
    const xr = (y) => xb + (xt - xb) * (y - YB) / (tr - YB), yt = (x) => tl + (tr - tl) * x / xt;
    fan(P, [V(0, 5.2, dp), V(xr(5.2), 5.2, dp), V(xt, tr, dp), V(0, tl, dp)], monoD);
    for (let i = 0, x = 0.15; x < xb; i++) { const ww = 0.16 + 0.2 * rnd(i, 5); G.box(P, x, x + ww, 5.2, Math.min(yt(x), yt(x + ww)) - 0.02, dp, dp + 0.1 + 0.06 * rnd(i, 9), shade(monoD, 0.85 + 0.5 * rnd(i, 2)), 'flr', 3); x += ww + 0.16 + 0.24 * rnd(i, 7); }
    fan(P, [V(0, 5.2, 0), V(0, 5.2, dp), V(0, tl, dp), V(0, tl, 0)], alu, 0.7); wallAt(P, [M0[0], M0[1] - 2.5], M0, YB, RT, alu, 0.85);
    // 底下：橫樑、深色的開口、深褐色的門
    G.box(P, 0, xr(5), 4.55, 5.2, -1.2, 0.02, beige, 'ftd', 3); face(GL, G, 0, xr(4), YB, 4.6, void0, -1.1); G.box(P, 0, 5.6, YB, 3.0, -1.1, -0.1, beige, 'ftr', 3); G.box(P, 5.35, 5.8, 3, 4.55, -0.9, -0.1, beige, 'flr', 3); G.box(P, 6.9, 10.6, 1.0, 4.2, -1.1, -1.0, brown, 'flrt', 0);
    // 四面的淺灰板：一塊一塊錯開、深淺不一
    const clad = (a, b, y0, y1, k) => { const e = E(a, b), rows = Math.max(1, Math.round((y1 - y0) / 1.75)), h = (y1 - y0) / rows; for (let j = 0; j < rows; j++) { let x = 0; for (let i = 0; x < e.w - 0.01; i++) { const x1 = i === 0 && j % 2 ? 1.9 : x + 3.4 + rnd(i, j), xe = x1 > e.w - 1.2 ? e.w : x1; face(P, e.G, x, xe, y0 + h * j, y0 + h * (j + 1), alu, 0, k * (0.88 + 0.2 * rnd(i * 5 + 3, j + (y0 | 0)))); x = xe; } } };
    clad([M0[0], MS], M0, RT - 0.1, MT, 0.95); clad(M1, [M1[0], MS], YB, MT, 0.97); clad([M1[0], MS], [M0[0], MS], DK, MT, 0.86);
    const top = [M0, M1, [M1[0], MS], [M0[0], MS]], ti = inset(top, 0.35); flat(A, ti, MT - 0.7, roofC, 0.9);
    top.forEach((p, i) => { const j = (i + 1) % 4; lid(p, top[j], ti[j], ti[i], MT, alu, 1.03); wallAt(P, ti[j], ti[i], MT - 0.7, MT, alu, 0.7); });
  }

  // ================================================================ 西段：淺綠玻璃格子、淺灰的平屋頂，底下退進去、一排彩色直條
  {
    const x1 = M1[0], nG = -345.2, nR = -348.6, W0 = 306.9, W1 = 310.4, a = (e, m = nG) => [e, m], S0 = -356.6;
    const e = E(a(x1), a(W0)), G = e.G, w = e.w, wU = x1 - W1, fr = 0.22;
    const pane = (xa, xb, y0, y1, nx, ny) => { panel(CU, G, xa, xb, y0, y1, 0, curtainUV(0, nx * 1.5, 0, ny * 3.6, 1.5, 3.6), glassG); for (const x of [xa, xb - fr]) G.box(P, x, x + fr, y0, y1, 0, 0.28, white, 'flr', 3); };
    pane(0, wU, 11.35, 15.3, 13, 2); pane(0, w, 8.5, 11.1, 15, 1);
    for (let k = 1; k < 13; k++) face(P, G, wU * k / 13 - 0.045, wU * k / 13 + 0.045, 11.35, 15.1, white, 0.03); for (let k = 1; k < 15; k++) face(P, G, w * k / 15 - 0.045, w * k / 15 + 0.045, 8.5, 11.05, white, 0.03); face(P, G, fr, wU - fr, 13.2, 13.3, white, 0.045); face(P, G, fr, w - fr, 9.75, 9.85, white, 0.045); // 白色的窗框
    G.box(P, 0, wU, 15.1, 15.35, 0, 0.3, white, 'ftd', 3); G.box(P, 0, w, 11.05, 11.35, 0, 0.3, white, 'ftd', 3); G.box(P, 0, w, 8.3, 8.52, 0, 0.3, white, 'ftd', 3);
    face(P, G, 0, w, 15.3, HB, slateD, -0.1); wallAt(P, a(W1, nG - 0.5), a(W0, nG - 0.5), 11.35, HB, alu, 0.8); wallAt(P, a(W1), a(W1, nG - 0.5), 11.35, HB, alu, 0.8); lid(a(W1), a(W0), a(W0, nG - 0.5), a(W1, nG - 0.5), 11.35, white);
    // 側牆、南牆、屋頂
    { const e = wallAt(P, a(W0), a(W0, S0), YB, HB, alu, 0.85); inside(P, e.G, 0, e.w, YB, HB, 0.15, alu, 0.6); } wallAt(P, a(W0, S0), a(x1, S0), DK, HB, conc, 0.8); wallAt(P, a(x1, S0), a(x1, MS), DK, HB, conc, 0.8);
    const RO = [[x1, -344.05], [306.75, -344.05], [306.6, S0 - 0.5], [x1 + 0.1, S0 - 0.5]]; slab(P, RO, HB, HT, alu, { top: false, under: 0.55 }); flat(A, RO, HT, C('#a2a4a5'));
    // 底下
    lid(a(W0), a(x1), a(x1, nR), a(W0, nR), 8.3, soffit, 0.7); wallAt(P, a(x1, nR), a(W0, nR), YB, 8.3, C('#4a4240')); G.box(P, 0, w, YB, 3.9, -0.5, -0.2, aluD, 'ft', 3); lid(a(x1, nG - 0.45), a(W0, nG - 0.45), a(W0, nR), a(x1, nR), 3.6, caveF, 0.8);
    const cs = ['#d9822b', '#5b4a9b', '#3f73c4', '#a23a3a', '#e0b13a', '#6d5aa8'].map(C); for (let k = 0; k < 14; k++) { const x = 1 + (w - 2) * k / 13; G.box(k % 2 ? P : np, x - 0.11, x + 0.11, 4.2 + 0.6 * rnd(k, 3), 7.5 - 0.7 * rnd(k, 6), -0.75, -0.55, cs[(k * 5) % 6], 'flr', 3); }
    for (let k = 0; k < 5; k++) { const x = 2.4 + (w - 3.2) * k / 4; G.box(P, x - 0.25, x + 0.25, 3.6, 8.3, -1.8, -1.3, conc, 'flr', 3); }
    wallAt(P, a(W0 - 0.5, nR - 1), [W0 - 0.5, PK[0][1]], YB, DK, conc, 0.85); wallAt(P, [W0 - 0.6, PK[0][1]], a(W0 - 0.6, nR - 1), YB, DK, conc, 0.6); // 停車層東端的封牆，兩面（從停車層裡看得到背面）
  }

  // ================================================================ 屋頂的美食中心
  flat(A, [[282, -357], [306.8, -344.8], [306.8, -350], [331.2, -350], [332, -355], [346, -367.08], [368.9, -367.08], [368.65, -426.75], [281.5, -427.75], [282.35, -352.6]].filter((_, i) => i !== 0), DK, paveC);
  flat(A, [[300.5, -363.2], [318.5, -363.2], [320, -371.5], [327, -376], [333, -392], [326, -399.5], [303, -399.5], [300.5, -392]], DK + 0.03, brick);
  flat(A, [[320, -364], [329.5, -364.5], [330, -370.5], [321.5, -371.2]], DK + 0.05, lawn); flat(A, [[335, -381], [344, -381.5], [343.5, -385.5], [335.5, -384.5]], DK + 0.05, lawn);
  // 攤位（灰色浪板屋頂、深色的攤子裡面、素色的檐板）。st：一格一格的隔牆 [外側的點, 內側的點]，從中庭看是左 → 右
  const FC = ['#c7583f', '#d8a23c', '#5f8f7a', '#4f7ea6'].map((h) => paint(h, 1.2)), mix = (s, t) => [s[0][0] + (s[1][0] - s[0][0]) * t, s[0][1] + (s[1][1] - s[0][1]) * t];
  const stalls = (st, c0) => {
    const yo = DK + 2.75, yi = DK + 2.45, z = st[st.length - 1], z0 = st[0];
    for (let k = 0; k < st.length - 1; k++) {
      const a = st[k], b = st[k + 1], c = E(mix(a, 0.9), mix(b, 0.9));
      fan(A, [Y(mix(a, 1.08), yi), Y(mix(b, 1.08), yi), Y(mix(b, 0), yo), Y(mix(a, 0), yo)], k % 2 ? C('#737a80') : C('#80878d'));
      wallAt(P, mix(b, 0.02), mix(a, 0.02), DK, yo - 0.02, conc, 0.75); wallAt(P, mix(a, 0.5), mix(b, 0.5), DK, yi, cave); wallAt(P, mix(a, 1.08), mix(b, 1.08), yi - 0.42, yi, FC[(k + c0) % 4]);
      c.G.box(P, 0.15, c.w - 0.15, DK, DK + 1.0, -0.6, 0, white, 'fblrt', 3, 0.9); if (k) { wallAt(P, mix(a, 0.5), mix(a, 1), DK, yi, conc, 0.7); wallAt(P, mix(a, 1), mix(a, 0.5), DK, yi, conc, 0.7); } // 櫃台、攤子之間的隔牆（兩面）
    }
    for (const [p, i] of [[z, 1], [z0, 0]]) for (const f of [0, 1]) wallAt(P, mix(p, f ? 1 : 0), mix(p, f ? 0 : 1), DK, DK + 2.45, conc, f === i ? 0.85 : 0.7);
  };
  { const st = [308.5, 316.8, 325].map((e) => [[e, -357.5], [e, -362.4]]); for (let k = 1; k <= 7; k++) st.push([ring(19.5, 90 - 13.2 * k), ring(14.6, 90 - 13.2 * k)]); stalls(st, 0); } // 北面一排直的，接四分之一圈弧形的
  stalls([340, 332.5, 325, 317.5, 310].map((e) => [[e, -427.2], [e, -422.6]]), 1); // 南面一排（衛星圖外，照一般美食中心的樣子補的）
  // 西邊那一長條米白色的平屋頂（開口朝中庭），前面接一片帆布
  {
    const x0 = 282.7, xm = 290.5, x1 = 298.4, y0 = -423.5, y1 = -358.6, ye = DK + 3.0, yr = DK + 3.75, a = (e, m) => [e, m];
    fan(A, [Y(a(x0 - 0.3, y1 + 0.3), ye), Y(a(x0 - 0.3, y0 - 0.3), ye), Y(a(xm, y0 - 0.3), yr), Y(a(xm, y1 + 0.3), yr)], cream); fan(A, [Y(a(x1 + 0.3, y0 - 0.3), ye), Y(a(x1 + 0.3, y1 + 0.3), ye), Y(a(xm, y1 + 0.3), yr), Y(a(xm, y0 - 0.3), yr)], cream, 0.97);
    wallAt(P, a(x0, y1), a(x0, y0), DK, ye, conc, 0.95); for (const [p, r, s] of [[a(x1, y1), a(x0, y1), 1], [a(x0, y0), a(x1, y0), 0.85]]) { const e = E(p, r); face(P, e.G, 0, e.w, DK, ye, conc, 0, s); fan(P, [e.G.p(0, ye, 0), e.G.p(e.w, ye, 0), e.G.p(e.w / 2, yr, 0)], conc, s); }
    const e = E(a(x1, y0), a(x1, y1)), m = 9; face(P, e.G, 0, e.w, DK, ye, cave, -3); e.G.box(P, 0, e.w, ye - 0.45, ye, -0.1, 0, conc, 'fd', 3); e.G.box(P, 0.4, e.w - 0.4, DK, DK + 1, -1.3, -0.7, white, 'ft', 3, 0.85); for (let i = 0; i <= m; i++) { const x = 0.2 + (e.w - 0.4) * i / m; e.G.box(P, x - 0.13, x + 0.13, DK, ye - 0.4, -0.3, -0.04, conc, 'flr', 3); }
    fan(A, [Y(a(302.4, -391), DK + 2.35), Y(a(301.6, y1 - 1), DK + 2.35), Y(a(x1, y1 - 0.2), ye - 0.1), Y(a(x1, -391), ye - 0.1)], membrane, 0.94); for (const m2 of [-360, -370.5, -380.5, -390.6]) rod(n, Y(a(301.9, m2), DK), Y(a(301.9, m2), DK + 2.4), 0.05, 0.05, steel, { seg: 4 });
  }
  // 白色的張力膜帳篷：四個角綁低、中間一根桿子撐尖，四邊往裡收
  const tent = (cs, peak, off = [0, 0], sag = 0.2) => {
    const m = cs.length, c = [cs.reduce((s, p) => s + p[0], 0) / m + off[0], cs.reduce((s, p) => s + p[1], 0) / m + off[1]], M = 4, rim = [];
    cs.forEach((p, i) => { const r = cs[(i + 1) % m]; for (let j = 0; j < M; j++) { const t = j / M, k = sag * 4 * t * (1 - t), e = p[0] + (r[0] - p[0]) * t, o = p[1] + (r[1] - p[1]) * t; rim.push([e + (c[0] - e) * k, o + (c[1] - o) * k, p[2] + (r[2] - p[2]) * t + 0.9 * k]); } });
    const T = [1, 0.7, 0.42, 0.2, 0.05], V = (p, j) => { const r = T[j]; return Y([c[0] + (p[0] - c[0]) * r, c[1] + (p[1] - c[1]) * r], DK + p[2] + (peak - p[2]) * Math.pow(1 - r, 1.75)); };
    for (let i = 0; i < rim.length; i++) { const p = rim[i], r = rim[(i + 1) % rim.length], kk = i % M === 0 || i % M === 3 ? 0.97 : 1; for (let j = 0; j < T.length - 1; j++) fan(A, [V(p, j), V(r, j), V(r, j + 1), V(p, j + 1)], membrane, kk); }
    rod(P, Y(c, DK), Y(c, DK + peak + 0.7), 0.13, 0.08, white, { seg: 6 });
    cs.forEach((p) => { const o = [c[0] + (p[0] - c[0]) * 1.045, c[1] + (p[1] - c[1]) * 1.045]; rod(P, Y(o, DK), Y(p, DK + p[2]), 0.1, 0.08, white, { seg: 5 }); });
  };
  tent([[309, -393, 3.1], [327.5, -391.5, 3.1], [328.5, -375, 3.4], [309.5, -374, 3.4]].map((p) => p), 8.2);
  tent([[330, -379.5, 3.3], [344.5, -379.8, 3.2], [343.2, -369.5, 3.5], [332.5, -367.8, 3.6]], 6.8, [1.2, -0.4], 0.17);
  tent([[322.5, -418, 3.1], [341.5, -417, 3.1], [341, -400, 3.4], [324, -400.5, 3.4]], 7.8);
  tent([[295.2, -356.6, 2.9], [305.4, -356, 2.9], [305.2, -349.6, 3.1], [295.6, -351, 3.1]], 5.2, [0, 0], 0.14);
  // 陽傘桌、東南邊的木棚架
  [[334, -389.5], [338.6, -391.4], [343, -389.8], [336.4, -395.4], [341.2, -396.2], [306.5, -403.5], [310.8, -407.5], [306.2, -411.6]].forEach(([e, m], i) => {
    const o = q(e, m), y = DK + 2.15, col = [C('#e0a63a'), C('#d9743a'), C('#efe6d2')][i % 3]; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3, b = a + Math.PI / 3; fan(A, [F.p(o[0] + Math.cos(b) * 1.5, y, o[1] + Math.sin(b) * 1.5), F.p(o[0] + Math.cos(a) * 1.5, y, o[1] + Math.sin(a) * 1.5), F.p(o[0], y + 0.6, o[1])], col, k % 2 ? 0.92 : 1); }
    rod(n, F.p(o[0], DK, o[1]), F.p(o[0], y + 0.5, o[1]), 0.04, 0.04, steel, { seg: 4 }); F.box(n, o[0] - 0.5, o[0] + 0.5, DK + 0.7, DK + 0.76, o[1] - 0.5, o[1] + 0.5, C('#e9e4d8'), 'fblrt', 0);
  });
  { const e = E([356, -380], [356, -396]), wd = C('#7a5a42'); for (const x of [0, e.w / 2, e.w]) for (const z of [-4, 0]) e.G.box(P, x - 0.1, x + 0.1, DK, DK + 2.6, z - 0.1, z + 0.1, concD, 'fblr', 3); for (const z of [-4, 0]) e.G.box(A, -0.4, e.w + 0.4, DK + 2.6, DK + 2.8, z - 0.08, z + 0.08, wd, 'fbtd', 0); for (let k = 0; k <= 16; k++) { const x = e.w * k / 16; e.G.box(k % 4 ? na : A, x - 0.05, x + 0.05, DK + 2.8, DK + 2.94, -4.5, 0.5, wd, 'lrt', 0); } }
  // 屋頂樓梯間、花槽、小樹
  { const b = [[349, -420.5], [349, -413.5], [357, -413.5], [357, -420.5]].reverse(); slab(P, b, DK, DK + 3.1, conc, { under: 0 }); const e = E([357, -413.5], [349, -413.5]); e.G.box(P, 5.2, 6.4, DK, DK + 2.2, 0, 0.05, brown, 'flrt', 3); }
  const ICO = (() => { const t = (1 + Math.sqrt(5)) / 2, v = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((p) => p.map((c) => c / Math.hypot(1, t))); return { v, f: [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]] }; })();
  [[304, -359.3, 1.5], [332.6, -366.4, 1.7], [328.4, -371, 1.4], [306.4, -391, 1.6], [346.8, -384.5, 1.8], [349.5, -390, 1.6], [347, -397, 1.4], [312.5, -404, 1.4], [305, -412, 1.6], [359.5, -400, 1.5]].forEach(([e, m, r], i) => {
    const o = q(e, m), y = DK + 1.5 + r, a = rnd(i, 4) * 6.28; rod(P, F.p(o[0], DK, o[1]), F.p(o[0], y, o[1]), 0.13, 0.08, C('#6b5442'), { seg: 4 });
    const V = ICO.v.map((p, j) => { const k = r * (0.85 + 0.35 * rnd(i, j)); return F.p(o[0] + (p[0] * Math.cos(a) - p[2] * Math.sin(a)) * k, y + p[1] * k * 0.78, o[1] + (p[0] * Math.sin(a) + p[2] * Math.cos(a)) * k); }); for (const f of ICO.f) fan(A, f.map((j) => V[j]), leaf, 0.8 + 0.35 * (ICO.v[f[0]][1] + ICO.v[f[1]][1] + ICO.v[f[2]][1] + 3) / 6);
    F.box(np, o[0] - 0.7, o[0] + 0.7, DK, DK + 0.5, o[1] - 0.7, o[1] + 0.7, concD, 'fblrt', 3);
  });
  // 桌椅：一張桌面、四張紅椅子（只在近處畫）
  {
    const top = C('#e9e4d8'), red = C('#b8402f'), spots = []; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) spots.push([304.4 + i * 4 + (j % 2) * 1.2, -364.6 - j * 3.1]); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) spots.push([311.8 + i * 4.3, -379.2 - j * 4.6]); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) spots.push([326 + i * 4, -404.6 - j * 6.2]);
    for (const [e, m] of spots) { if (Math.hypot(e - 318.6, m + 383.4) < 1.4 || (e > 319 && m > -372)) continue; const o = q(e, m), y = DK; F.box(A, o[0] - 0.55, o[0] + 0.55, y + 0.7, y + 0.76, o[1] - 0.55, o[1] + 0.55, top, 't', 0); F.box(n, o[0] - 0.55, o[0] + 0.55, y + 0.68, y + 0.76, o[1] - 0.55, o[1] + 0.55, top, 'fblr', 0); for (const [dx, dz] of [[0.95, 0], [-0.95, 0], [0, 0.95], [0, -0.95]]) F.box(n, o[0] + dx - 0.2, o[0] + dx + 0.2, y + 0.05, y + 0.46, o[1] + dz - 0.2, o[1] + dz + 0.2, red, 'ftl', 0); }
  }
  // ---- TOPSPOT：東面（喜來登那條小路）、西北面欄板上各一塊，東面露台裡一塊小的朝北
  {
    const uv = kit.label('TOPSPOT', { w: 10, h: 2, px: 46, bg: '#1d4b94', fg: '#fdfbf3' }), blue = C('#1d4b94');
    const board = (G, x0, w, y0, z, t = 0.25) => { panel(S, G, x0, x0 + w, y0, y0 + w / 5, z, uv); G.box(P, x0, x0 + w, y0, y0 + w / 5, z - t, z, blue, 'blrtd', 3); };
    { const e = E(PK[3], PK[4]); board(e.G, e.w - 14.2, 12, DK + 1.15, 0.06); for (const x of [e.w - 13, e.w - 8.2, e.w - 3.4]) e.G.box(np, x, x + 0.12, DK + 0.9, DK + 3.2, -0.45, -0.3, aluD, 'fblr', 3); }
    { const e = E(PK[0], PK[1]); board(e.G, 9.5, 11, DK + 1.1, 0.06); }
    { const e = E([369.05, -356.4], [365.2, -356.4]); e.G.box(P, 0, e.w, 7.6, 9.6, -0.15, 0, blue, 'fblrtd', 3); panel(S, e.G, 0.1, e.w - 0.1, 8.23, 8.23 + (e.w - 0.2) / 5, 0.014, uv); }
  }

  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });

  // ================================================================ 碰撞：東北角的平台走得進去，其他整圈擋住
  const seg = (a, b) => { const p = q(...a), r = q(...b); site.seg(p[0], p[1], r[0], r[1]); }, chain = (pts) => { for (let i = 0; i < pts.length - 1; i++) seg(pts[i], pts[i + 1]); };
  chain([[369.6, -337.1], ...PK.slice(1, 5).reverse(), PK[0], [306.6, -345.1], [M1[0], -345.1], M1, M0, N(30.8, 0.7), N(10.3, 0.7), N(10.3, D0), sL(D0), [SX, -337.1], [369.6, -337.1]]);
  for (const [p, g] of posts) { const l = q(...p); site.post(l[0], l[1], g); }
  const quad = (a, b, c, d) => { const v = [a, b, c, d].map((p) => q(...p)); site.floor(0, 1, 0, 1, { p: (x, _, z) => { const l = v[z ? (x ? 2 : 3) : x ? 1 : 0]; return F.p(l[0], 0, l[1]); } }); }; // 不是長方形的地板：借 site.floor 的四個角
  quad(...FN); quad(FN[3], sL(D0), [SX, -337.1], [369.6, -337.1]);
}
