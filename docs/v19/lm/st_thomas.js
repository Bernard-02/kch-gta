// 聖多瑪斯座堂（St. Thomas' Cathedral，1956，聖公會）：又長又大的灰色兩坡頂教堂。正面山牆貼灰褐色的卵石，正中一條紅色長窗、白色十字；
// 山牆左後方一座小方墩，上面立著細細的白十字架。前面是一座又寬又矮的白色門廊（屋頂中間微微拱起，只有兩側有柱子）。
// 參考：/home/claude/refs/landmarks/stthomas_front.jpg。真的那一大段階梯改成幾道淺淺的灰色鋪面（遊戲裡的人不能爬台階）。
import { C, LIME, paint, shade, wall, row, shutters, glazing, panel, column, gableRoof, disc, fan, rectWalls } from '../lmkit.js';

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), T = site.K('tile'), L = site.K('parts'), Q = site.K('prop'), S = site.K('lsign'), A = site.K('awn'), n = site.N('prop'), nt = site.N('lwall');
  const white = LIME, cream = paint('#f3ecd9'), roofC = shade(C('#8f9596'), 1.15), base = C('#a09c94'), red = C('#a8242e'), dark = C('#1c2022'), green = C('#5f7468'), brown = C('#6d4a35'), step = C('#8b8a87');
  const cx = 1.05;                                 // 中線（外框左邊比較窄，整棟往右靠一點）
  const NW = 8, AW = 10.6;                         // 中殿、側廊的半寬
  const FZ = 22, BZ = -26, PZ = 30;                // 正面、背面、門廊前緣
  const EY = 8.2, RISE = 4.7, SL = RISE / NW;      // 中殿牆頂、屋脊高出多少、斜率
  const LT = 7.0, LE = 5.5;                        // 側廊屋頂：靠中殿那一頭、外牆頂
  const p = (u, y, z) => F.p(cx + u, y, z), roofY = (u) => EY + (NW - Math.abs(u)) * SL;
  const uvm = (pts, m = 3) => pts.map(([x, y]) => [x / m, y / m]);
  // 正面（或背面）上的一塊平面多邊形：pts 是 [u, y]，從正面看逆時針
  const face = (B, z, pts, col, k = 1, uv) => fan(B, pts.map(([u, y]) => p(u, y, z)), col, k, uv || uvm(pts));
  const faceB = (B, z, pts, col, k = 0.84) => { const r = [...pts].reverse(); fan(B, r.map(([u, y]) => p(u, y, z)), col, k, uvm(r)); };
  // 斜的長條（底邊從 (ua, ya) 到 (ub, yb)、高 h）：門廊屋頂、樑、山牆封簷板
  const slant = (B, ua, ya, ub, yb, h, z0, z1, col, f = 'fbtdlr') => {
    const q = (a, b, c, d, k) => { const w = Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]) / 3, v = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2]) / 3; fan(B, [a, b, c, d], col, k, [[0, 0], [w, 0], [w, v], [0, v]]); };
    const a = (z, t) => p(ua, ya + t, z), b = (z, t) => p(ub, yb + t, z);
    if (f.includes('f')) q(a(z1, 0), b(z1, 0), b(z1, h), a(z1, h), 1);
    if (f.includes('b')) q(b(z0, 0), a(z0, 0), a(z0, h), b(z0, h), 0.7);
    if (f.includes('t')) q(a(z1, h), b(z1, h), b(z0, h), a(z0, h), 1);
    if (f.includes('d')) q(a(z0, 0), b(z0, 0), b(z1, 0), a(z1, 0), 0.62);
    if (f.includes('l')) q(a(z0, 0), a(z1, 0), a(z1, h), a(z0, h), 0.9);
    if (f.includes('r')) q(b(z1, 0), b(z0, 0), b(z0, h), b(z1, h), 0.9);
  };

  // ---- 中殿屋頂（出簷 0.7），底下補一層白的簷板；山牆邊的白色封簷板
  const OV = 0.7, eU = NW + OV, eY = EY - OV * SL, X = (u) => cx + u;
  gableRoof(T, F, X(-NW), X(NW), BZ, FZ, EY, RISE, OV, roofC, { ridge: 'z' });
  for (const s of [-1, 1]) {
    const o = [p(s * eU, eY - 0.05, BZ - OV), p(s * eU, eY - 0.05, FZ + OV), p(0, EY + RISE - 0.05, FZ + OV), p(0, EY + RISE - 0.05, BZ - OV)];
    fan(P, s > 0 ? o : o.reverse(), white, 0.66);
    F.box(P, X(s * eU) - 0.07, X(s * eU) + 0.07, eY - 0.24, eY + 0.03, BZ - OV, FZ + OV, white, 'lrtd');       // 簷口板（天溝）
    for (const [z0, z1] of [[FZ + OV - 0.02, FZ + OV + 0.08], [BZ - OV - 0.08, BZ - OV + 0.02]]) {
      const l = s < 0 ? [-eU - 0.07, eY - 0.3, 0, EY + RISE - 0.26] : [0, EY + RISE - 0.26, eU + 0.07, eY - 0.3];
      slant(P, ...l, 0.36, z0, z1, white);
    }
    for (let i = 1; i < 15; i++) { const u = s * i * 0.56; F.box(nt, X(u) - 0.05, X(u) + 0.05, roofY(u) - 0.42, roofY(u) - 0.2, FZ, FZ + OV - 0.02, white, 'flrd', 0); } // 簷下的小樑頭
  }
  F.box(P, X(-0.16), X(0.16), EY + RISE - 0.04, EY + RISE + 0.09, BZ - OV - 0.05, FZ + OV + 0.05, shade(roofC, 1.1), 'fblrt');

  // ---- 正面山牆：卵石牆面、中間的紅窗、兩端白色直條百葉
  const Y0 = 5.02, SW = 1.45, SX = 6.75, top = (u) => roofY(u) + 0.02;
  const peb = kit.art(250, 330, (g, w, h) => { // 卵石
    let q = 7; const r = () => (q = (q * 16807) % 2147483647) / 2147483647;
    g.fillStyle = '#44403b'; g.fillRect(0, 0, w, h);
    const cs = ['#7f7a72', '#918b81', '#6a665f', '#9f988c', '#7d7061', '#5c5955', '#8b8a86'];
    for (let y = 0; y < h + 6; y += 6) for (let x = 0; x < w + 8; x += 8) { g.fillStyle = cs[Math.floor(r() * 7)]; g.beginPath(); g.ellipse(x + r() * 4, y + r() * 3, 2.7 + r() * 1.6, 2.1 + r() * 1.3, r() * 3, 0, 7); g.fill(); }
  });
  for (const s of [-1, 1]) {
    let q = [[s * SW, Y0], [s * SX, Y0], [s * SX, top(SX)], [s * SW, top(SW)]]; if (s < 0) q.reverse();
    const uv = q.map(([u, y]) => [peb[0] + (peb[2] - peb[0]) * (Math.abs(u) - SW) / (SX - SW), peb[1] + (peb[3] - peb[1]) * (y - Y0) / (top(SW) - Y0)]);
    face(S, FZ, q, paint('#f4f6fa', 1.1), 1, uv);
    let e = [[s * SX, Y0], [s * NW, Y0], [s * NW, top(NW)], [s * SX, top(SX)]]; if (s < 0) e.reverse();
    face(P, FZ, e, white, 0.8);
    for (let i = 0; i <= 5; i++) { const u = s * (SX + 0.04 + i * 0.235); F.box(P, X(u) - 0.05, X(u) + 0.05, Y0, roofY(u) - 0.02, FZ, FZ + 0.14, white, 'flr', 0); }
    // 窗洞側壁、窗框
    const a = p(s * SW, Y0, FZ), b = p(s * SW, Y0, FZ - 0.25), c = p(s * SW, top(SW), FZ - 0.25), d = p(s * SW, top(SW), FZ);
    fan(P, s < 0 ? [a, b, c, d] : [b, a, d, c], white, 0.7);
    F.box(P, X(s * SW) - 0.11, X(s * SW) + 0.11, Y0, roofY(SW) - 0.05, FZ - 0.1, FZ + 0.14, white, 'flr', 0);
    F.box(P, X(s * 0.74) - 0.04, X(s * 0.74) + 0.04, Y0, roofY(0.74) - 0.05, FZ - 0.25, FZ - 0.12, white, 'flr', 0);
  }
  const RY = 8.5, zW = FZ - 0.25;
  face(Q, zW, [[-SW, RY], [SW, RY], [SW, top(SW)], [0, top(0)], [-SW, top(SW)]], shade(red, 1.25));
  face(Q, zW, [[-SW, Y0], [SW, Y0], [SW, RY], [-SW, RY]], green, 0.7);
  F.box(P, X(-SW), X(SW), RY - 0.08, RY + 0.08, zW, FZ - 0.08, white, 'ftd', 0); F.box(P, X(-SW), X(SW), 6.6, 6.7, zW, FZ - 0.12, white, 'ftd', 0);
  F.box(P, X(-0.09), X(0.09), 9.3, 11.7, zW, FZ - 0.04, white, 'flrtd', 0); F.box(P, X(-0.56), X(0.56), 10.65, 10.83, zW, FZ - 0.045, white, 'flrtd', 0); // 白十字
  F.box(Q, X(-0.62), X(0.62), Y0, RY - 0.1, zW, zW + 0.02, brown, 'f', 0);

  // ---- 正面一樓：五格深色玻璃門（在門廊裡）
  const [front] = rectWalls(F, X(-AW), X(AW), BZ, FZ), G = front.G, hs = [[-9.7, -6.4], [-5.8, -2.35], [-1.85, 1.85], [2.35, 5.8], [6.4, 9.7]].map(([a, b]) => ({ x0: a + AW, x1: b + AW, y0: 0.14, y1: 3.35 }));
  wall(P, G, 0, AW * 2, 0, Y0, hs, white, { depth: 0.5 });
  hs.forEach((h, i) => {
    const m = i === 2 ? 4 : 3, w = (h.x1 - h.x0) / m, z = -0.48;
    panel(Q, G, h.x0, h.x1, h.y0, h.y1, z - 0.02, null, dark);
    for (let j = 0; j <= m; j++) { const x = h.x0 + w * j; G.box(Q, Math.max(h.x0, x - 0.035), Math.min(h.x1, x + 0.035), h.y0, h.y1, z, z + 0.07, C('#d9d8d2'), 'flr', 0); }
    G.box(Q, h.x0, h.x1, 2.5, 2.57, z, z + 0.065, C('#d9d8d2'), 'ftd', 0); G.box(Q, h.x0, h.x1, h.y0, h.y0 + 0.16, z, z + 0.05, C('#4b4a47'), 'ft', 0);
    for (let j = 0; j < m; j++) { const x = h.x0 + w * j + (j % 2 ? 0.14 : w - 0.14); G.box(n, x - 0.02, x + 0.02, 0.95, 1.5, z, z + 0.1, C('#c9c9c4'), 'flr', 0); }
    if (i === 1 || i === 3) { const c = (h.x0 + h.x1) / 2; G.box(Q, c - 0.6, c + 0.6, 1.25, 1.95, z + 0.07, z + 0.11, C('#ece9de'), 'flrtd', 0); }
  });
  { // 正中的門框：白色、頂上微微尖起
    const c = AW, z = -0.4; for (const s of [-1, 1]) G.box(P, c + s * 1.05 - 0.09, c + s * 1.05 + 0.09, 0.14, 2.75, -0.48, z + 0.1, white, 'flr', 0);
    slant(P, -1.25, 2.72, 0, 2.95, 0.16, FZ - 0.48, FZ - 0.28, white, 'ftdl'); slant(P, 0, 2.95, 1.25, 2.72, 0.16, FZ - 0.48, FZ - 0.28, white, 'ftdr');
  }

  // ---- 側廊：外牆一排細長窗、扶壁，單坡屋頂；上面露出一截中殿的高窗
  const LO = 0.45, ls = (LT - LE) / (AW - NW), ly = (u) => LT - (Math.abs(u) - NW) * ls;
  for (const s of [-1, 1]) {
    for (const [z, f] of [[FZ, face], [BZ, faceB]]) { // 前後兩頭的梯形
      const yb = z === FZ ? Y0 : 0, q = [[s * NW, yb], [s * AW, yb], [s * AW, LE], [s * NW, LT]]; if (s < 0) q.reverse(); f(P, z, q, z === FZ ? white : cream);
      const l = s < 0 ? [-AW - LO, ly(AW + LO) - 0.2, -NW, LT - 0.2] : [NW, LT - 0.2, AW + LO, ly(AW + LO) - 0.2];
      slant(P, ...l, 0.26, z === FZ ? FZ - 0.02 : BZ - 0.3, z === FZ ? FZ + 0.3 : BZ + 0.02, white);
    }
    const oY = ly(AW + LO), a = p(s * (AW + LO), oY, FZ + 0.25), b = p(s * (AW + LO), oY, BZ - 0.25), c = p(s * NW, LT, BZ - 0.25), d = p(s * NW, LT, FZ + 0.25), Lz = FZ - BZ + 0.5, v = Math.hypot(AW + LO - NW, LT - oY);
    fan(T, s > 0 ? [a, b, c, d] : [b, a, d, c], roofC, 0.93, [[0, 0], [Lz / 2.4, 0], [Lz / 2.4, v / 2.4], [0, v / 2.4]]);
    fan(P, (s > 0 ? [b, a, d, c] : [a, b, c, d]).map((q) => [q[0], q[1] - 0.04, q[2]]), white, 0.62);
    F.box(P, X(s * (AW + LO)) - 0.06, X(s * (AW + LO)) + 0.06, oY - 0.2, oY + 0.03, BZ - 0.3, FZ + 0.3, white, 'fblrtd');
  }
  const N = 12;
  for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const z = BZ + 0.6 + i * 1.2; F.box(nt, X(s * (AW + LO / 2)) - LO / 2, X(s * (AW + LO / 2)) + LO / 2, 5.0, 5.18, z - 0.05, z + 0.05, white, 'fbd', 0); } // 側廊簷下的小樑頭
  for (const { G: g, w, side } of rectWalls(F, X(-AW), X(AW), BZ, FZ)) {
    if (side === 'front' || side === 'back') continue;
    const k = side === 'left' ? 0.95 : 0.93, bays = row(0, w, { n: N, w: 1.15, y0: 1.15, y1: 4.55 }), di = side === 'right' ? 3 : 8;
    bays[di].y0 = 0.14; bays[di].y1 = 2.9; bays[di].x0 -= 0.35; bays[di].x1 += 0.35;
    wall(P, g, 0, w, 0, LE, bays, cream, { k, depth: 0.22 });
    bays.forEach((h, i) => {
      if (i === di) { // 側門
        shutters(L, g, h.x0, h.x1, h.y0, h.y1, -0.2, C('#8a5c42'), 2); g.box(P, h.x0 - 0.35, h.x1 + 0.35, 3.05, 3.2, 0, 0.9, white, 'flrtd');
        g.box(P, h.x0 - 0.12, h.x0, 0.14, h.y1 + 0.12, 0, 0.06, white, 'flr'); g.box(P, h.x1, h.x1 + 0.12, 0.14, h.y1 + 0.12, 0, 0.06, white, 'flr'); return;
      }
      const m = (h.y0 + h.y1) / 2; glazing(L, g, h.x0, h.x1, h.y0, m, -0.2, C('#ffffff'), k); glazing(L, g, h.x0, h.x1, m, h.y1, -0.2, C('#ffffff'), k);
      g.box(P, h.x0 - 0.1, h.x1 + 0.1, h.y0 - 0.12, h.y0, 0, 0.13, white, 'flrtd', 3, k);
      for (const x of [h.x0 - 0.1, h.x1]) g.box(P, x, x + 0.1, h.y0, h.y1, 0, 0.06, white, 'flr', 3, k); g.box(P, h.x0 - 0.1, h.x1 + 0.1, h.y1, h.y1 + 0.12, 0, 0.1, white, 'flrtd', 3, k);
    });
    for (let i = 0; i <= N; i++) { const x = Math.min(w - 0.2, Math.max(0.2, w * i / N)); g.box(P, x - 0.2, x + 0.2, 0, LE - 0.35, 0, 0.26, white, 'flrt', 3, k); }
    for (let i = 0; i < N; i++) { const h = bays[i], a = w * i / N + 0.2, b = w * (i + 1) / N - 0.2; if (i !== di) g.box(P, a, b, 0, 0.45, 0, 0.09, base, 'ft', 3, k); else { g.box(P, a, h.x0 - 0.12, 0, 0.45, 0, 0.09, base, 'frt', 3, k); g.box(P, h.x1 + 0.12, b, 0, 0.45, 0, 0.09, base, 'flt', 3, k); } }
  }
  for (const { G: g, w, side } of rectWalls(F, X(-NW), X(NW), BZ, FZ)) {
    if (side === 'front' || side === 'back') continue;
    const hi = row(0, w, { n: N, w: 2.4, y0: 7.2, y1: 7.72 });
    wall(P, g, 0, w, LT - 0.1, EY, hi, cream, { k: 0.93, depth: 0.15 }); for (const h of hi) { panel(Q, g, h.x0, h.x1, h.y0, h.y1, -0.14, null, dark); g.box(P, h.cx - 0.04, h.cx + 0.04, h.y0, h.y1, -0.14, -0.02, white, 'flr', 0); }
  }

  // ---- 背面：中殿的後山牆，接一座矮一點的聖壇
  faceB(P, BZ, [[-NW, 0], [NW, 0], [NW, EY], [0, EY + RISE], [-NW, EY]], cream);
  for (const s of [-1, 1]) { // 後山牆兩邊：牆腳、壁柱、高處的通氣百葉
    const a = s < 0 ? -AW : 4.7, b = s < 0 ? -4.7 : AW; F.box(P, X(a), X(b), 0, 0.45, BZ - 0.09, BZ, base, 'blrt');
    for (const u of [AW - 0.2, NW - 0.1]) F.box(P, X(s * u) - 0.2, X(s * u) + 0.2, 0, u > NW ? LE - 0.1 : LT - 0.1, BZ - 0.2, BZ, white, 'blrt');
  }
  { const g = rectWalls(F, X(-NW), X(NW), BZ, FZ)[2].G; for (let i = 0; i < 5; i++) g.box(P, NW - 0.7, NW + 0.7, 10.35 + i * 0.26, 10.47 + i * 0.26, 0, 0.1, white, 'flrtd', 0); panel(Q, g, NW - 0.7, NW + 0.7, 10.3, 11.6, 0.02, null, dark); }
  const CZ = -33.6, CH = 4.7, cy = 6.9, cr = 2.76;
  for (const { G: g, w, side } of rectWalls(F, X(-CH), X(CH), CZ, BZ)) {
    if (side === 'front') continue;
    const k = side === 'back' ? 0.84 : 0.93, h = side === 'back' ? [{ x0: w / 2 - 0.8, x1: w / 2 + 0.8, y0: 3, y1: 7.2 }] : row(0, w, { n: 2, w: 1.15, y0: 1.6, y1: 5 });
    if (side === 'back') { wall(P, g, 0, w, 0, cy, [{ ...h[0], y1: cy }], cream, { k, depth: 0.2 }); } else wall(P, g, 0, w, 0, cy, h, cream, { k, depth: 0.2 });
    g.box(P, 0, w, 0, 0.45, 0, 0.09, base, 'flrt', 3, k);
    for (const e of h) {
      if (side === 'back') { panel(Q, g, e.x0, e.x1, 3, cy, -0.18, null, red, 0.9); g.box(P, w / 2 - 0.06, w / 2 + 0.06, 3.5, 6.5, -0.18, -0.08, white, 'flrt', 0); g.box(P, w / 2 - 0.55, w / 2 + 0.55, 5.4, 5.52, -0.18, -0.085, white, 'fltrd', 0); }
      else for (const [a, b] of [[1.6, 3.3], [3.3, 5]]) glazing(L, g, e.x0, e.x1, a, b, -0.18);
      g.box(P, e.x0 - 0.1, e.x1 + 0.1, e.y0 - 0.12, e.y0, 0, 0.13, white, 'flrtd', 3, k); for (const x of [e.x0 - 0.1, e.x1]) g.box(P, x, x + 0.1, e.y0, Math.min(e.y1, cy), 0, 0.06, white, 'flr', 3, k);
      g.box(P, e.x0 - 0.1, e.x1 + 0.1, Math.min(e.y1, cy), Math.min(e.y1, cy) + 0.12, 0, 0.1, white, 'flrtd', 3, k);
    }
    if (side !== 'back') for (const x of [0.2, w / 2, w - 0.2]) g.box(P, x - 0.2, x + 0.2, 0, cy - 0.4, 0, 0.26, white, 'flrt', 3, k);
  }
  gableRoof(T, F, X(-CH), X(CH), CZ, BZ, cy, cr, 0.5, roofC, { ridge: 'z' });
  faceB(P, CZ, [[-CH, cy], [CH, cy], [0, cy + cr]], cream);
  for (const s of [-1, 1]) {
    const cs = cr / CH, u = CH + 0.5, y = cy - 0.5 * cs, o = [p(s * u, y - 0.04, CZ - 0.5), p(s * u, y - 0.04, BZ), p(0, cy + cr - 0.04, BZ), p(0, cy + cr - 0.04, CZ - 0.5)];
    fan(P, s > 0 ? o : o.reverse(), white, 0.62); F.box(P, X(s * u) - 0.06, X(s * u) + 0.06, y - 0.2, y + 0.03, CZ - 0.5, BZ, white, 'blrtd');
    slant(P, ...(s < 0 ? [-u - 0.06, y - 0.26, 0, cy + cr - 0.22] : [0, cy + cr - 0.22, u + 0.06, y - 0.26]), 0.3, CZ - 0.58, CZ - 0.48, white);
  }

  // ---- 屋頂左前方的小方墩和十字架
  { const u = -4.6, z = 18.6, x = X(u), t = 11.55;
    F.box(P, x - 0.95, x + 0.95, 9, t, z - 0.95, z + 0.95, white, 'fblr'); F.box(P, x - 1.03, x + 1.03, t, t + 0.14, z - 1.03, z + 1.03, white, 'fblrtd');
    for (const s of [-1, 0, 1]) F.box(P, x + s * 0.55 - 0.1, x + s * 0.55 + 0.1, 10.2, t, z + 0.95, z + 1.0, shade(white, 0.85), 'flr', 0);
    F.box(P, x - 0.09, x + 0.09, t + 0.14, t + 3.5, z - 0.09, z + 0.09, white, 'fblrt', 0); F.box(P, x - 0.8, x + 0.8, t + 2.5, t + 2.68, z - 0.085, z + 0.085, white, 'fblrtd', 0); }

  // ---- 門廊：寬寬低低的白屋頂，中間微微拱起；柱子只有兩側各三根
  const PW = AW, e0 = 3.95, pk = 0.75, zb = FZ + 0.02, zf = PZ + 0.3;
  for (const s of [-1, 1]) {
    const sl = (y0, h, z0, z1, B, col, f, ov = 0) => slant(B, ...(s < 0 ? [-PW - ov, y0 - ov * pk / PW, 0, y0 + pk] : [0, y0 + pk, PW + ov, y0 - ov * pk / PW]), h, z0, z1, col, f + (s < 0 ? 'l' : 'r'));
    sl(e0 + 0.42, 0.1, zb, zf + 0.12, P, shade(roofC, 1.25), 'ftd', 0.05);     // 薄薄的屋面
    sl(e0 + 0.3, 0.12, zb, zf - 0.1, P, white, 'd');                            // 天花
    sl(e0 - 0.2, 0.62, zf - 0.4, zf, P, white, 'fbd');                          // 前緣的大樑
    for (const z of [22.9, 25.2, 27.5]) sl(e0 + 0.02, 0.3, z - 0.14, z + 0.14, P, white, 'fbd');
    F.box(P, X(s * PW) - (s > 0 ? 0.36 : 0), X(s * PW) + (s > 0 ? 0 : 0.36), e0 - 0.2, e0 + 0.42, zb, zf, white, 'lrd'); // 側樑
    for (const z of [PZ - 0.35, 26.6, 23.6]) { const x = X(s * (PW - 0.42)); column(P, F, x, z, 0.14, e0 - 0.2, white, { r: 0.34, square: true, base: 0.12, cap: 0 }); site.post(x, z, 0.42); }
    for (const [u, z] of [[3.2, 26.3], [7, 26.3], [5, 28.6]]) { // 吊扇
      const x = X(s * u), y = e0 + pk * (1 - u / PW) - 0.3; F.box(n, x - 0.02, x + 0.02, y, y + 0.6, z - 0.02, z + 0.02, dark, 'fblr', 0); F.box(n, x - 0.09, x + 0.09, y - 0.08, y + 0.04, z - 0.09, z + 0.09, C('#d8d6cf'), 'fblrtd', 0);
      F.box(site.N('awn'), x - 0.62, x + 0.62, y - 0.03, y - 0.015, z - 0.06, z + 0.06, C('#d8d6cf'), 'td', 0); F.box(site.N('awn'), x - 0.06, x + 0.06, y - 0.045, y - 0.03, z - 0.62, z + 0.62, C('#d8d6cf'), 'td', 0);
    }
  }
  // 門廊地面：米色和灰色的大方格；前面三道淺淺的灰色鋪面代替階梯
  const nx = 10, nz = 4, fx0 = X(-AW), dx = AW * 2 / nx, dz = (PZ - FZ) / nz;
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
    const a = fx0 + dx * i, z = FZ + dz * j; P.quad(F.p(a, 0.14, z + dz), F.p(a + dx, 0.14, z + dz), F.p(a + dx, 0.14, z), F.p(a, 0.14, z), [i * 0.7, j * 0.7, i * 0.7 + 0.7, j * 0.7 + 0.7], (i + j) % 2 ? C('#85878a') : paint('#e9dfc6', 1.25));
  }
  F.box(P, fx0, X(AW), 0, 0.14, FZ, PZ, step, 'flr');
  [[0.105, 1.5], [0.07, 3.0], [0.035, 4.5]].forEach(([y, d], i) => F.box(P, fx0 + 0.2, X(AW), 0, y, PZ, PZ + d, [C('#8d8e90'), C('#65676a'), C('#8d8e90')][i], 'flrt'));

  // ---- 碰撞
  site.solid(X(-AW), X(AW), BZ, FZ);
  site.solid(X(-CH), X(CH), CZ, BZ);
  site.floor(X(-AW), X(AW), FZ, PZ);
}
