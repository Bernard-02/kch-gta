// 華商大廈（Jalan Tunku Abdul Rahman 東側、UTC 西南邊）：方形高樓戴一頂兩重簷的青綠色中式大屋頂。
// 四個角是整面灰鋁板的大方柱，中間整片藍玻璃；玻璃頂上每面挑出一座白石欄杆的陽台，底下一排斗拱狀的水泥托臂；
// 再上去一圈白石欄杆的迴廊、一層白牆樓閣，下簷四角翹起，上簷更陡，頂上寶頂。西邊、北邊圍著三層附樓，屋頂也有白石欄杆；南面一座白色大圓拱門廊。
// 參考：/home/claude/refs/landmarks/china_roof_building_sv1.jpg、sv2.jpg（驗收角度）、the_hills_sv2.jpg（遠景：屋頂的顏色和比例）。尺寸是用照片的相機位置反算的。
//
// 平面直接用資料座標 [東, 北]（不吃場地的方向）；y 從場地地面算起。
import { C, paint, shade, panel, fan, rod, lathe, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), T = site.K('tile'), GL = site.K('glass'), Q = site.K('prop'), S = site.K('lsign'), np = site.N('lwall'), nq = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length); // 蓋完再把灰泥貼圖放大（素面才不會像大理石）
  const stone = paint('#e2e3df', 1.42), wallC = paint('#d3dbd9', 1.4), soff = paint('#c3cdcc', 1.35), annexC = paint('#828da0', 1.1), alu = [[1.3, 1.3, 1.3], [1.25, 1.25, 1.25], [0.78, 0.86, 0.97], [0.88, 0.95, 1.04]].map(([r, g, b]) => ({ r, g, b })), joint = C('#737a84');
  const blue = C('#7fa3bd'), dark = C('#22282e'), mull = C('#2c343c'), tile = shade(C('#22687f'), 1.0), ridge = C('#174a52'), red = '#a8261d';
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 平面、高度
  const X0 = 254.5, X1 = 275, S0 = -457, N0 = -437.5, CX = (X0 + X1) / 2, CZ = -(S0 + N0) / 2, HX = (X1 - X0) / 2, HZ = (N0 - S0) / 2, PR = 4.2; // 主塔、中心、半寬、角柱多寬
  const AX = 250, AN = -431, AH = 10.8, LO = -1.2, PL = 1.2;                                 // 附樓：西緣、北緣、高度；牆腳、台基
  const BY = 28.2, GY = 30.5, WT = 40.1;                                                       // 陽台樓板、迴廊樓板、樓閣牆頂
  const F = new Frame(0, 0, 1, 0, 0, 1), O = new Frame(CX, CZ, 1, 0, 0, 1);                    // 世界（x 東、z 南）；以塔中心為原點

  // ---- 小工具
  const E = (a, b) => { const dx = b[0] - a[0], dz = a[1] - b[1], w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w; return { w, G: new Frame(a[0], -a[1], tx, tz, -tz, tx) }; }; // 兩點 [東, 北] 之間的牆（從外面看左 → 右）
  // 以塔中心為準、半寬 hx × hz 的長方形四面牆：x 從牆的中線算；half = 這一面的半寬
  const four = (hx, hz) => [[0, 1, hx, hz], [1, 0, hz, hx], [0, -1, hx, hz], [-1, 0, hz, hx]].map(([nx, nz, half, d], i) => ({ i, half, G: new Frame(CX + nx * d, CZ + nz * d, nz, -nx, nx, nz) })); // 南、東、北、西
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const grid = (G, xa, xb, y0, y1, cols, rows, col, d = 0.35) => { // 有窗的牆：直的牆墩通到頂、橫的窗間牆往裡 5 公分
    let x = xa; [...cols, [xb, xb]].forEach(([a, b], i) => { G.box(P, x, a, y0, y1, -d, 0, col, i === 0 ? 'fr' : i === cols.length ? 'fl' : 'flr'); x = b; });
    const L = cols[0][0], M = cols[cols.length - 1][1]; let y = y0; for (const r of [...rows, [y1, y1]]) { if (r[0] - y > 0.01) G.box(P, L, M, y, r[0], -d, -0.05, col, 'ftd'); y = r[1]; }
  };
  const even = (a, b, n, w) => Array.from({ length: n }, (_, i) => { const s = (b - a) / n, c = a + s * (i + 0.5); return [c - w / 2, c + w / 2]; });
  // 白石欄杆：望柱＋扶手＋欄板
  const balus = (G, a, b, y, n, B = P, h = 1.45) => {
    G.box(P, a, b, y, y + 0.72, -0.16, 0, stone, 'fb'); G.box(P, a, b, y + 1.0, y + 1.2, -0.2, 0.04, stone, 'fbtd');
    for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; G.box(B, x - 0.17, x + 0.17, y, y + h, -0.25, 0.09, stone, 'flrt'); }
  };
  // 灰鋁板：用字圖集裡的一塊素色（跟紅字的底同一張，才不會有色差）
  const aluC = '#a6b1c1', blank = kit.art(20, 20, (g, w, h) => { g.fillStyle = aluC; g.fillRect(0, 0, w, h); });
  const word = kit.art(448, 80, (g, w, h) => { // 直排的字，躺著畫（省圖集）
    g.fillStyle = aluC; g.fillRect(0, 0, w, h); g.fillStyle = red; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 72px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif';
    [...'華商大廈'].forEach((c, i) => { g.save(); g.translate(w * (i + 0.5) / 4, h / 2); g.rotate(-Math.PI / 2); g.fillText(c, 0, 0); g.restore(); });
  });
  const plate = (G, a, b, y0, y1, k) => panel(S, G, a, b, y0, y1, 0, blank, k);

  // ================================================================ 塔身：四個大角柱、藍玻璃、陽台
  F.box(P, X0 - 0.4, X1 + 0.4, LO, PL, -N0 - 0.4, -S0 + 0.4, stone, 'fblrt');
  for (const { G, half, i } of four(HX, HZ)) {
    const g = half - PR, rows = 12, y0 = PL, RH = (BY - y0) / rows, zg = -0.6, ak = alu[i]; // 鋁板：背光的南面、東面調亮，太陽照得到的北面、西面壓暗、調藍（不然會曬成米白色）
    for (const s of [-1, 1]) {
      const a = s < 0 ? -half : g, b = s < 0 ? -g : half, signed = s > 0 && (i === 0 || i === 2);
      if (signed) { // 南面右邊、北面右邊的角柱：紅字
        const c = (a + b) / 2, w = 1, yb = 14.2, yt = 25.4; plate(G, a, b, y0, yb, ak); plate(G, a, b, yt, GY, ak); plate(G, a, c - w, yb, yt, ak); plate(G, c + w, b, yb, yt, ak);
        const [ua, va, ub, vb] = word; fan(S, [G.p(c - w, yb, 0), G.p(c + w, yb, 0), G.p(c + w, yt, 0), G.p(c - w, yt, 0)], ak, 1, [[ub, va], [ub, vb], [ua, vb], [ua, va]]);
      } else plate(G, a, b, y0, GY, ak);
      const e = s < 0 ? [G.p(b, y0, 0), G.p(b, y0, zg), G.p(b, GY, zg), G.p(b, GY, 0)] : [G.p(a, y0, zg), G.p(a, y0, 0), G.p(a, GY, 0), G.p(a, GY, zg)]; fan(S, e, ak, 0.8, // 角柱朝玻璃那一側（往裡退 0.6）
        [[blank[0], blank[1]], [blank[2], blank[1]], [blank[2], blank[3]], [blank[0], blank[3]]]);
      for (let y = y0 + 2.7; y < GY - 1; y += 2.7) face(nq, G, a, signed ? (y > 14 && y < 25.6 ? (a + b) / 2 - 1.05 : b) : b, y - 0.035, y + 0.035, joint, 0.015);
      for (const x of [a + PR / 3, a + PR * 2 / 3]) face(nq, G, x - 0.03, x + 0.03, y0, signed && x > (a + b) / 2 ? 14 : GY, joint, 0.012);
    }
    for (let j = 0; j < rows; j++) for (let c = 0; c < 4; c++) panel(GL, G, -g + g * c / 2, -g + g * (c + 1) / 2, y0 + j * RH, y0 + (j + 1) * RH, zg, null, blue, 0.78 + 0.2 * rnd(c + i * 5, j) + 0.02 * j);
    for (let c = 1; c < 8; c++) face(Q, G, -g + g * c / 4 - 0.045, -g + g * c / 4 + 0.045, y0, BY, mull, zg + 0.2);
    for (let j = 1; j < rows; j++) face(Q, G, -g, g, y0 + j * RH - 0.05, y0 + j * RH + 0.05, mull, zg + 0.2);
    face(Q, G, -g, g, BY, GY, dark, zg);
    // 陽台：樓板、欄杆、一排斗拱狀托臂
    const bw = g + 1.55, pr = 1.9; G.box(P, -bw, bw, BY, BY + 0.55, 0, pr, stone, 'flrtd');
    const fr = new Frame(...[G.p(0, 0, pr - 0.12)].flatMap((p) => [p[0], p[2]]), G.tx, G.tz, G.nx, G.nz); balus(fr, -bw + 0.15, bw - 0.15, BY + 0.55, 7);
    for (const s of [-1, 1]) G.box(P, s * (bw - 0.15) - 0.1, s * (bw - 0.15) + 0.1, BY + 0.55, BY + 1.75, 0, pr - 0.2, stone, 'lrt');
    for (let c = 0; c < 9; c++) {
      const x = -bw + 0.75 + (bw * 2 - 1.5) * c / 8, w = 0.36, pf = [[pr - 0.25, BY], [pr - 0.2, BY - 0.55], [pr - 0.75, BY - 1.35], [0.75, BY - 2.2], [-0.05, BY - 2.6]]; // 側面的輪廓：前面圓鼓鼓的往下收
      for (let q = 0; q < 4; q++) fan(P, [G.p(x - w, pf[q + 1][1], pf[q + 1][0]), G.p(x + w, pf[q + 1][1], pf[q + 1][0]), G.p(x + w, pf[q][1], pf[q][0]), G.p(x - w, pf[q][1], pf[q][0])], stone, [0.72, 0.72, 0.95, 0.95]);
      const side = [[-0.05, BY], ...[...pf].reverse()]; fan(P, side.map(([z, y]) => G.p(x + w, y, z)).reverse(), stone, 0.72); fan(P, side.map(([z, y]) => G.p(x - w, y, z)), stone, 0.72);
    }
  }

  // ================================================================ 迴廊、樓閣
  const gx = HX + 1.45, gz = HZ + 1.45, wi = 1.2;
  O.box(P, -gx, gx, GY, GY + 0.75, -gz, gz, stone, 'fblrtd');
  for (const { G, half, i } of four(gx - 0.1, gz - 0.1)) balus(G, -half, half, GY + 0.75, 9, P, 1.6);
  for (const { G, half, i } of four(HX - wi, HZ - wi)) {
    const cs = even(-half + 0.4, half - 0.4, 8, 1.55); grid(G, -half, half, GY + 0.75, WT, cs, [[GY + 1.3, 36.4], [37.3, 38.5]], wallC);
    panel(GL, G, -half + 0.4, half - 0.4, GY + 1.3, 36.4, -0.33, null, C('#4c5b66'), 1); face(P, G, -half + 0.4, half - 0.4, 37.2, 38.6, soff, -0.3, 0.75);
    G.box(P, -half - 0.12, half + 0.12, 39.3, 39.7, 0, 0.14, stone, 'ftd');
  }

  // ================================================================ 屋頂。一重簷：ex、ez 簷口半寬，tx、tz 上緣半寬，ye 簷口（中段）、yt 上緣；sag 凹多少、lift 四角翹多高、fl 四角往外伸多少；wx、wz、wy 簷下的牆
  const roof = (o) => {
    const { ex, ez, tx, tz, ye, yt, sag, lift, fl, nt } = o, nx = 10, SG = Array.from({ length: nx + 1 }, (_, i) => { const u = -1 + 2 * i / nx; return Math.sign(u) * Math.pow(Math.abs(u), 0.8); });
    const pt = (side, s, t) => { // side 0 南 1 東 2 北 3 西
      const a = Math.pow(Math.abs(s), 6) * fl * (1 - t) * (1 - t), hx = ex + (tx - ex) * t + a, hz = ez + (tz - ez) * t + a, y = ye + (yt - ye) * ((1 - sag) * t + sag * t * t) + lift * Math.pow(Math.abs(s), 3.6) * (1 - t) * (1 - t);
      return side === 0 ? [s * hx, y, hz] : side === 1 ? [hx, y, -s * hz] : side === 2 ? [-s * hx, y, -hz] : [-hx, y, s * hz];
    };
    const v = (p, dy = 0) => O.p(p[0], p[1] + dy, p[2]), along = (side, p) => (side % 2 ? p[2] : p[0]) / 2.4;
    for (let d = 0; d < 4; d++) for (let i = 0; i < nx; i++) {
      const a = SG[i], b = SG[i + 1]; let len = 0;
      for (let j = 0; j < nt; j++) {
        const q = [pt(d, a, j / nt), pt(d, b, j / nt), pt(d, b, (j + 1) / nt), pt(d, a, (j + 1) / nt)], m0 = pt(d, 0, j / nt), m1 = pt(d, 0, (j + 1) / nt), l1 = len + Math.hypot(m1[0] - m0[0], m1[1] - m0[1], m1[2] - m0[2]) / 2.4;
        fan(T, q.map((p) => v(p)), tile, 1, [[along(d, q[0]), len], [along(d, q[1]), len], [along(d, q[2]), l1], [along(d, q[3]), l1]]); len = l1;
      }
      const p = pt(d, a, 0), q = pt(d, b, 0), th = 0.42, wp = (s) => (d === 0 ? [s * o.wx, o.wy, o.wz] : d === 1 ? [o.wx, o.wy, -s * o.wz] : d === 2 ? [-s * o.wx, o.wy, -o.wz] : [-o.wx, o.wy, s * o.wz]);
      fan(Q, [v(p, -0.18), v(q, -0.18), v(q), v(p)], ridge, 1); fan(P, [v(p, -th), v(q, -th), v(q, -0.18), v(p, -0.18)], stone, 0.95);        // 瓦邊、封簷板
      fan(P, [v(wp(a)), v(wp(b)), v(q, -th), v(p, -th)], soff, [0.62, 0.62, 0.8, 0.8]);                                                // 簷下
    }
    for (let d = 0; d < 4; d++) { // 垂脊＋翹角上的小獸
      const m = nt + 1; for (let j = 0; j < m; j++) rod(Q, v(pt(d, 1, j / m), 0.08), v(pt(d, 1, (j + 1) / m), 0.08), 0.26, 0.24, ridge, { seg: 4 });
      const e = pt(d, 1, 0), c = [e[0] / ex, e[2] / ez]; rod(Q, v(e, 0), O.p(e[0] + c[0] * 0.5, e[1] + 0.85, e[2] + c[1] * 0.5), 0.26, 0.09, ridge, { seg: 4 });
      for (const t of [0.07, 0.15]) { const b = pt(d, 1, t); rod(Q, v(b, 0.1), v(b, 1.0), 0.2, 0.08, ridge, { seg: 3 }); }
    }
  };
  const ux = 7.75, uz = 7.35; // 上層樓閣的半寬
  roof({ ex: HX + 2.25, ez: HZ + 2.25, tx: ux - 0.05, tz: uz - 0.05, ye: 40.1, yt: 43.6, sag: 0.25, lift: 1.25, fl: 0.35, nt: 2, wx: HX - wi, wz: HZ - wi, wy: WT });
  for (const { G, half } of four(ux, uz)) { face(P, G, -half, half, 42.8, 46.4, wallC); for (const [a, b] of even(-half + 0.5, half - 0.5, 6, 1.7)) face(Q, G, a, b, 44.2, 45.1, C('#5d6a70'), 0.16); }
  roof({ ex: HX + 0.85, ez: HZ + 0.85, tx: 0.42, tz: 0.42, ye: 45.3, yt: 54.4, sag: 0.3, lift: 1.25, fl: 0.3, nt: 5, wx: ux, wz: uz, wy: 46.2 });
  lathe(Q, O, 0, 0, [[0.95, 54.2], [0.8, 54.9], [0.42, 55.2], [0.72, 55.9], [0.62, 56.5], [0.3, 56.9], [0.36, 57.4], [0.02, 58.2]], ridge, { seg: 8 }); // 寶頂

  // ================================================================ 附樓：三層，西邊一條、北邊一條
  const ring = [[X0, -455.5], [AX, -455.5], [AX, AN], [276, AN], [276, N0], [X0, N0]], rows = [[0.5, 3], [4.5, 6.3], [7.4, 9.9]];
  {
    const w = E(ring[2], ring[1]), n = E(ring[3], ring[2]), e = E(ring[4], ring[3]), s = E(ring[1], ring[0]), s2 = E([X1, N0], [276, N0]);
    for (const [q, m] of [[w, 6], [n, 6]]) { const cs = even(0.3, q.w - 0.3, m, (q.w - 0.6) / m - 0.6); grid(q.G, 0, q.w, LO, AH, cs, rows, annexC); cs.forEach(([a, b], i) => rows.forEach(([y0, y1], r) => panel(GL, q.G, a, b, y0, y1, -0.33, null, r ? C('#51626e') : dark, 0.85 + 0.3 * rnd(i, r)))); }
    face(P, e.G, 0, e.w, LO, AH, annexC); face(P, s2.G, 0, s2.w, LO, AH, annexC); face(P, s.G, 0, s.w, LO, AH, annexC);
    // 簷板、屋頂、欄杆
    const t = 0.55; F.box(P, AX - t, X0, AH, AH + 0.7, -N0, 455.5 + t, stone, 'flrtd'); F.box(P, AX - t, 276 + t, AH, AH + 0.7, -AN - t, -N0, stone, 'blrtd');
    F.box(P, X1, 276 + t, AH, AH + 0.7, -AN, -N0, stone, 'f');
    balus(E([AX - 0.35, AN + 0.35], [AX - 0.35, -455.85]).G, 0, 24.85, AH + 0.7, 10, np); balus(E([276.35, AN + 0.35], [AX - 0.35, AN + 0.35]).G, 0, 26.7, AH + 0.7, 11, np); balus(E([AX - 0.35, -455.85], [X0, -455.85]).G, 0, X0 - AX + 0.35, AH + 0.7, 2, np);
  }

  // ================================================================ 南面：白色大圓拱門廊、小圓拱、台階；西邊附樓南牆上大小兩個拱
  const arch = (G, cx, ro, ri, y0, sp, z0, z1, back = dark, m = 10) => { // 拱：正面一圈、裡外側面、洞裡深色
    const p = (r, i, z) => { const a = Math.PI * (1 - i / m); return G.p(cx + Math.cos(a) * r, sp + Math.sin(a) * r, z); }, q = (x, y, z) => G.p(cx + x, y, z);
    for (let i = 0; i < m; i++) { fan(P, [p(ri, i, z1), p(ri, i + 1, z1), p(ro, i + 1, z1), p(ro, i, z1)], stone); fan(P, [p(ro, i, z1), p(ro, i + 1, z1), p(ro, i + 1, z0), p(ro, i, z0)], stone, 0.95); fan(P, [p(ri, i, z0), p(ri, i + 1, z0), p(ri, i + 1, z1), p(ri, i, z1)], stone, 0.65); }
    for (const s of [-1, 1]) { const a = s < 0 ? -ro : ri, b = s < 0 ? -ri : ro; fan(P, [q(a, y0, z1), q(b, y0, z1), q(b, sp, z1), q(a, sp, z1)], stone); fan(P, [q(-ro, y0, z0), q(-ro, y0, z1), q(-ro, sp, z1), q(-ro, sp, z0)].map((c, i) => (s < 0 ? c : [q(ro, y0, z1), q(ro, y0, z0), q(ro, sp, z0), q(ro, sp, z1)][i])), stone, 0.9); fan(P, s < 0 ? [q(-ri, y0, z1), q(-ri, y0, z0), q(-ri, sp, z0), q(-ri, sp, z1)] : [q(ri, y0, z0), q(ri, y0, z1), q(ri, sp, z1), q(ri, sp, z0)], stone, 0.7); }
    fan(GL, [q(-ri, y0, z0 + 0.32), q(ri, y0, z0 + 0.32), ...Array.from({ length: m + 1 }, (_, i) => p(ri, m - i, z0 + 0.32))], back, 1);
  };
  {
    const s = E([X0, S0], [X1, S0]); arch(s.G, 7, 4, 3.3, LO, 6.7, -0.56, 2.1, C('#5a7484')); arch(s.G, 14.9, 1.9, 1.45, LO, 5, -0.56, 1.5, C('#3c4a54'), 8);
    for (let i = 0; i < 4; i++) F.box(np, X0 + 1.5, X1, LO, PL - 0.3 * i - 0.02, -S0 + 0.4, -S0 + 4.2 + i * 0.6, soff, 'flrt');
    const a = E(ring[1], ring[0]); arch(a.G, 2.25, 2.05, 1.6, LO, 7.8, 0, 0.7, C('#4d6270'), 8); arch(a.G, 2.25, 1.3, 0.95, LO, 3.9, 0.75, 1.5, dark, 6);
  }

  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
  site.solidPoly();
}
