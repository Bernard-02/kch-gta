// Wisma Empire（Jalan Khoo Hun Yeang，獨立廣場西北邊路口）：五層樓的米黃色圓角樓。
// 樓上每個開間一扇窗，兩邊各一條細長的磚粉色線條從二樓拉到頂、在最上一排的圓拱窗上彎成拱；西南面中央一條磚粉色直板，上面直排「WISMA EMPIRE」；
// 西南、東南（和推測的西北）面中央各一座磚粉色小三角山牆；一樓是磚紅方柱的騎樓，走得進去。淺藍色平屋頂，東北側後段高一截。
// 一樓賣場的招牌沒有照做，留一塊素面板。西北、東北面沒有照片，是推測的。
// 參考：/home/claude/refs/landmarks/wisma_empire_sv2.jpg（驗收）、sv1（空拍）、sv3（窗和線腳）、sat
//
// 平面座標 (s, t)：s 沿西南面從西角往東南、t 往建築裡面（東北），公尺；原點在外框的頂點 1。南角（外框頂點 2）是圓的。
import { C, paint, shade, panel, wall, fan, hood, disc, glazing, PARTS, partUV, Frame } from '../lmkit.js';

const GLYPH = { // 大寫字母的筆畫（高 1）：[字寬, 折線…]
  W: [0.86, [[0, 1], [0.21, 0], [0.43, 0.8], [0.65, 0], [0.86, 1]]], I: [0.1, [[0.05, 0], [0.05, 1]]], S: [0.56, [[0.54, 0.84], [0.4, 0.98], [0.16, 0.98], [0.03, 0.8], [0.12, 0.58], [0.44, 0.44], [0.54, 0.22], [0.4, 0.02], [0.14, 0.02], [0, 0.18]]],
  M: [0.76, [[0.05, 0], [0.05, 1], [0.38, 0.3], [0.71, 1], [0.71, 0]]], A: [0.72, [[0, 0], [0.36, 1], [0.72, 0]], [[0.14, 0.34], [0.58, 0.34]]], E: [0.52, [[0.5, 0.95], [0.05, 0.95], [0.05, 0.05], [0.5, 0.05]], [[0.05, 0.51], [0.44, 0.51]]],
  P: [0.56, [[0.05, 0], [0.05, 0.95], [0.4, 0.95], [0.54, 0.8], [0.54, 0.6], [0.4, 0.45], [0.05, 0.45]]], R: [0.58, [[0.05, 0], [0.05, 0.95], [0.4, 0.95], [0.54, 0.8], [0.54, 0.62], [0.4, 0.48], [0.05, 0.48]], [[0.3, 0.48], [0.57, 0]]],
};

export default function build(site) {
  const P = site.K('lwall'), GL = site.K('glass'), PT = site.K('parts'), A = site.K('awn'), FL = site.K('floor'), np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length);
  const cream = paint('#e4d2b6', 1.45), pink = paint('#c08b78', 1.3), brick = paint('#ab6f5c', 1.25), roofC = shade(C('#5a9dbd'), 1.0), teal = shade(C('#8fc7c2'), 1.5), tealL = shade(C('#6fb3b6'), 1.25), dark = C('#2b3233'), frame = C('#eceae4'), slab = C('#b39a97'), metal = C('#e3dcd0'), ray = C('#2f5557');

  const O = [-723.8, -121.5], Q = [-706.2, -131.9], len = Math.hypot(Q[0] - O[0], Q[1] - O[1]), de = (Q[0] - O[0]) / len, dn = (Q[1] - O[1]) / len;
  const R = new Frame(O[0], -O[1], de, -dn, dn, de); // x = s、z = −t（朝西南）
  const V = (s, t, y) => R.p(s, y, -t);
  const E = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = -(b[1] - a[1]) / w, nx = -tz, nz = tx, o = V(a[0], a[1], 0);
    return { w, G: new Frame(o[0], o[2], R.tx * tx + R.nx * tz, R.tz * tx + R.nz * tz, R.tx * nx + R.nx * nz, R.tz * nx + R.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => { if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3) panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k); };
  const poly = (B, pts, y, col, k = 1, down = false) => { const l = pts.map((p) => V(p[0], p[1], y)); fan(B, down ? l.reverse() : l, col, k, (down ? pts.slice().reverse() : pts).map((p) => [p[0] / 1.2, p[1] / 1.2])); };

  // ---- 平面：A 西角 → B 圓角起點 → 圓弧 → D 圓角終點 → K 東角 → N 北角
  const A0 = [0.25, 0.25], RR = 3, cs = 17.15, ct = 3.25, N0 = [0.5, 11], K0 = [20.15, 12.2], arc = [0, 11.25, 22.5, 37.5, 52.5, 67.5, 78.75, 90].map((d) => { const a = d * Math.PI / 180; return [cs + RR * Math.sin(a), ct - RR * Math.cos(a)]; });
  const front = [A0, ...arc, K0], plan = [...front, N0];
  const LO = -1.2, H0 = 3.4, TOP = 18, FLOORS = [[H0, 8.1, 5.55, 7.15], [8.1, 11.55, 9.05, 10.65], [11.55, 15, 12.6, 14.2]], TY = [15.55, 17.2], DP = 0.2; // 一樓開口頂、女兒牆頂、每層 [牆底, 牆頂, 窗底, 窗頂]、頂樓拱窗

  // ================================================================ 樓上的窗
  const bays = (e, cols, o = {}) => { // cols：[中心, 寬, 種類]（種類 1：中間那條直板，底下三層沒有窗）
    const { G, w } = e, x0 = o.x0 || 0, x1 = o.x1 || w;
    for (const [a, b, s, h] of FLOORS) { const hs = cols.filter((c) => !c[2]).map(([c, ww]) => ({ x0: c - ww / 2, x1: c + ww / 2, y0: s, y1: h })); wall(P, G, x0, x1, a, b, hs, cream, { depth: DP }); for (const q of hs) glazing(PT, G, q.x0, q.x1, s, h, -DP, teal, o.k || 0.62); }
    const top = cols.map(([c, ww]) => ({ x0: c - ww / 2, x1: c + ww / 2, y0: TY[0], y1: Math.min(17.3, 16.42 + ww / 2), arch: true })); wall(P, G, x0, x1, 15, 17.5, top, cream, { depth: DP, seg: 6 });
    top.forEach((h, i) => lights(G, h.x0, h.x1, h.y1, Math.max(2, Math.round((h.x1 - h.x0) / 0.75))));
    for (const [c, ww] of cols) { // 磚粉色的直線條＋拱
      const r = ww / 2, t = 0.16, ys = 17.3 - r > 16.42 ? 16.42 : 17.3 - r * 0.75, y0 = 5.35; for (const s of [-1, 1]) { const x = c + s * (r + t / 2); G.box(P, x - t / 2, x + t / 2, y0, ys, 0, 0.1, pink, 'flrd'); }
      const sq = { p: (x, y, z) => G.p(x, ys + (y - ys) * Math.min(1, (17.3 - ys) / r), z) }; hood(P, sq, c, ys, r, t, 0.1, pink, { seg: 6 });
    }
  };
  const lights = (G, a, b, yt, m) => { // 頂樓拱窗：下半深色玻璃、白窗框，上半青綠色的扇形
    face(GL, G, a, b, TY[0], 16.3, dark, -DP); face(GL, G, a, b, 16.3, yt, tealL, -DP); face(n, G, a, b, 16.24, 16.36, frame, -DP + 0.05); face(n, G, a, b, TY[0], TY[0] + 0.09, frame, -DP + 0.05);
    for (let i = 0; i <= m; i++) { const x = Math.min(b - 0.045, Math.max(a + 0.045, a + (b - a) * i / m)); face(n, G, x - 0.045, x + 0.045, TY[0], 16.3, frame, -DP + 0.055); }
    const M = m > 1 ? 6 : 4; for (let i = 1; i < M; i++) { const q = Math.PI * i / M, c = (a + b) / 2, r = (b - a) / 2 - 0.05, h = yt - 16.36, u = [Math.cos(q) * r, Math.sin(q) * h], l = Math.hypot(...u), e = [-u[1] / l * 0.014, u[0] / l * 0.014]; fan(n, [G.p(c + e[0], 16.36 + e[1], -DP + 0.03), G.p(c - e[0], 16.36 - e[1], -DP + 0.03), G.p(c + u[0] - e[0], 16.36 + u[1] - e[1], -DP + 0.03), G.p(c + u[0] + e[0], 16.36 + u[1] + e[1], -DP + 0.03)], ray); }
  };
  const SW = E(A0, arc[0]), SE = E(arc[7], K0), NE = E(K0, N0), NW = E(N0, A0), mid = 9.85, W1 = 1.35;
  bays(SW, [[1.6, W1], [3.7, W1], [5.65, W1], [7.65, W1], [mid, 2.1, 1], [12, W1], [13.95, W1], [15.9, W1]]);
  bays(SE, [[1, W1], [3.6, 2.5]], { x1: 6.1 }); bays(NW, [[1.8, W1], [NW.w / 2, 2.3], [NW.w - 1.8, W1]]);
  { // 東南面右邊的樓梯間：小圓拱窗，牆高出一截，中間隔一道水管
    const G = SE.G, a = 6.1, c = 7.8, b = SE.w; for (const [y0, y1, s] of [[H0, 8.1, 5.4], [8.1, 11.55, 8.85], [11.55, 15, 12.3], [15, TOP + 1, 15.6]]) { wall(P, G, a, b, y0, y1, [{ x0: c - 0.42, x1: c + 0.42, y0: s, y1: s + 1.45, arch: true }], cream, { depth: DP, seg: 6 }); glazing(PT, G, c - 0.42, c + 0.42, s, s + 1.45, -DP, teal, 0.6); }
    G.box(P, a - 0.09, a + 0.09, H0, 17.35, 0, 0.14, shade(cream, 0.72), 'flr');
  }
  { // 東北面（後面，推測）：素牆、小窗
    const { G, w } = NE; face(P, G, 0, w, LO, 17.5, cream); for (const [, , s, h] of [...FLOORS, [0, 0, 15.6, 17]]) for (let i = 0; i < 6; i++) { const c = 2.2 + i * 3.1; glazing(PT, G, c - 0.6, c + 0.6, s, h, 0.015, teal, 0.6); G.box(np, c - 0.72, c + 0.72, s - 0.12, s, 0, 0.1, pink, 'flrtd'); }
    face(P, NW.G, 0, NW.w - 2.7, LO, H0, cream); // 西北面一樓後段
  }
  { // 圓角：一扇三格寬的窗包在圓弧上，頂樓是三個小拱
    for (let i = 0; i < 7; i++) {
      const e = E(arc[i], arc[i + 1]), G = e.G, w = e.w;
      if (i < 2 || i > 4) { face(P, G, 0, w, H0, 17.5, cream); const x = i === 1 ? w - 0.18 : 0.02; if (i === 1 || i === 5) G.box(P, x, x + 0.16, 5.35, 17.25, 0, 0.1, pink, 'flrtd'); continue; }
      for (const [a, b, s, h] of FLOORS) { wall(P, G, 0, w, a, b, [{ x0: 0, x1: w, y0: s, y1: h }], cream, { depth: DP }); glazing(PT, G, 0, w, s, h, -DP, teal, 0.75); }
      const h = { x0: 0.05, x1: w - 0.05, y0: TY[0], y1: 17.05, arch: true }; wall(P, G, 0, w, 15, 17.5, [h], cream, { depth: DP, seg: 6 }); lights(G, h.x0, h.x1, h.y1, 1);
      hood(P, G, w / 2, h.y1 - (w - 0.1) / 2, (w - 0.1) / 2, 0.05, 0.09, pink, { seg: 6 });
    }
  }

  // ================================================================ 簷口、山牆、屋頂
  const sweep = (path, prof, col) => { // 沿著一條路徑（外側在右手邊）拉出一條線腳。prof：[往外多少, 高度]
    const N = path.length, nr = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / l, -(b[0] - a[0]) / l]; };
    const off = (i, d) => { const n1 = i < N - 1 ? nr(path[i], path[i + 1]) : nr(path[i - 1], path[i]), n0 = i ? nr(path[i - 1], path[i]) : n1, k = d / (1 + n0[0] * n1[0] + n0[1] * n1[1]); return [path[i][0] + (n0[0] + n1[0]) * k, path[i][1] + (n0[1] + n1[1]) * k]; };
    for (let j = 0; j < prof.length - 1; j++) { const [d0, y0] = prof[j], [d1, y1] = prof[j + 1], k = Math.abs(y1 - y0) < 0.02 ? 1 : d1 > d0 + 0.01 ? 0.62 : d0 < -0.1 ? 0.8 : 1; for (let i = 0; i < N - 1; i++) { const a = off(i, d0), b = off(i + 1, d0), c = off(i + 1, d1), d = off(i, d1); fan(P, [V(...a, y0), V(...b, y0), V(...c, y1), V(...d, y1)], col, k); } }
    for (const i of [0, N - 1]) { const l = prof.map(([d, y]) => V(...off(i, d), y)); fan(P, i ? l.reverse() : l, col, 0.9); }
  };
  const corn = [[0, 17.4], [0.16, 17.46], [0.16, 17.66], [0.42, 17.74], [0.42, TOP], [-0.3, TOP], [-0.3, 17.4]], stairs = [20.15, 9.35];
  sweep([N0, ...front.slice(0, 9), stairs], corn, pink);
  { // 後段高起來的那一塊（樓梯間到後面）：兩道線腳、淺粉灰的平頂，前面有一道陰影
    const s0 = 9, up = [[0, 18.5], [0.14, 18.56], [0.14, 18.68], [0.36, 18.74], [0.36, 19.02], [-0.02, 19.02]], tb = (s) => 11 + (s - 0.5) * 0.0611, back = [s0, tb(s0)];
    sweep([[20.15, 9.37], K0], [[0, 17.4], [0.14, 17.46], [0.14, 17.6], [0.34, 17.68], [0.34, 17.92], [0, 17.94]], pink); sweep([[s0, 9.35], stairs, K0, back], up, pink);
    const f = E([s0, 9.35], stairs), l = E(back, [s0, 9.35]), b = E(K0, back); face(P, f.G, 0, f.w, 17.5, 19, cream, 0, 0.9); face(GL, f.G, 0.4, f.w - 1.2, 17.6, 18.4, dark, 0.014); face(P, l.G, 0, l.w, 17.5, 19, cream); face(P, b.G, 0, b.w, 17.5, 19, cream);
    poly(A, [[s0, 9.35], stairs, K0, back], 19, slab); sweep([back, N0], corn, pink);
  }
  poly(A, plan, 17.5, roofC);
  const gable = (G, c, hw) => { // 磚粉色的小三角山牆：底座線腳、米黃三角、兩道斜的線腳
    const y0 = TOP, y1 = 18.5, y2 = 20.7, t = 0.4, zf = 0.52, zb = -0.5, sl = (y2 - y1) / hw, q = (x, y, z) => G.p(x, y, z);
    G.box(P, c - hw, c + hw, y0, y1 - 0.18, zb, 0.34, pink, 'fblrd'); G.box(P, c - hw - 0.12, c + hw + 0.12, y1 - 0.18, y1, zb, zf, pink, 'fblrtd');
    fan(P, [q(c - hw + 0.3, y1, 0.12), q(c + hw - 0.3, y1, 0.12), q(c, y2 - 0.25, 0.12)], cream); fan(P, [q(c + hw, y1, zb), q(c - hw, y1, zb), q(c, y2, zb)], cream, 0.85);
    for (const s of [-1, 1]) {
      const a = [c + s * (hw + 0.12), y1], b = [c, y2 + 0.06], d = (p, dy, z) => q(p[0], p[1] + dy, z), a2 = [c + s * (hw + 0.12 - t / sl), y1], b2 = [c, y2 + 0.06 - t], l = (L, k) => fan(P, s < 0 ? L : L.slice().reverse(), pink, k);
      l([d(a, 0, zf), d(a2, 0, zf), d(b2, 0, zf), d(b, 0, zf)], 1); l([d(a, 0, zf), d(b, 0, zf), d(b, 0, zb - 0.06), d(a, 0, zb - 0.06)], 1); l([d(a2, 0, 0.12), d(b2, 0, 0.12), d(b2, 0, zf), d(a2, 0, zf)], 0.62); l([d(a2, 0, zb - 0.06), d(a, 0, zb - 0.06), d(b, 0, zb - 0.06), d(b2, 0, zb - 0.06)], 0.85);
    }
  };
  gable(SW.G, mid, 4.15); gable(SE.G, 3.5, 2.5); gable(NW.G, NW.w / 2, 2.6);

  { // 西南面中央的磚粉色直板，直排的大樓名字
    const G = SW.G, a = mid - 1.05, b = mid + 1.05; G.box(P, a, b, 5.35, 15.3, 0, 0.07, pink, 'fd');
    const h = 0.56, st = 0.76; let y = 14.2; for (const ch of 'WISMA EMPIRE') {
      if (ch === ' ') { y -= st * 0.75; continue; } const [w, ...ls] = GLYPH[ch], x = mid - w * h / 2, t = 0.085 * h;
      for (const ln of ls) for (let i = 0; i < ln.length - 1; i++) { const p = [x + ln[i][0] * h, y + ln[i][1] * h], q = [x + ln[i + 1][0] * h, y + ln[i + 1][1] * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, e = 0.03 * h, Z = (c, s, d, z) => G.p(c[0] - uy * t * s + ux * d, c[1] + ux * t * s + uy * d, z); fan(GL, [Z(p, -1, -e, 0.16), Z(q, -1, e, 0.16), Z(q, 1, e, 0.16), Z(p, 1, -e, 0.16)], metal); fan(n, [Z(p, -1, -e, 0.08), Z(q, -1, e, 0.08), Z(q, -1, e, 0.16), Z(p, -1, -e, 0.16)], metal, 0.5); }
      y -= st;
    }
    G.box(P, 10.7, 14.9, 3.6, 4.65, 0, 0.22, pink, 'flrtd'); face(P, G, 10.82, 14.78, 3.7, 4.55, paint('#f1ece2', 1.5), 0.235); // 賣場招牌的位置：素面板
  }

  // ================================================================ 騎樓（地板 0.14，走得進去）
  const S0 = [0.35, 2.95], S1 = [16.2, 2.95], S2 = [17.4, 4.15], S3 = [17.4, 9.3], S4 = [20.15, 9.3];
  poly(FL, [A0, ...arc, S4, S3, S2], 0.14, C('#c9b8a4')); poly(FL, [A0, S2, S1, S0], 0.14, C('#c9b8a4'));
  poly(P, [A0, ...arc, S4, S3, S2], H0, cream, 0.55, true); poly(P, [A0, S2, S1, S0], H0, cream, 0.55, true);
  for (let i = 0; i < front.length - 1; i++) { const e = E(front[i], front[i + 1]); face(P, e.G, 0, i === front.length - 2 ? 6.05 : e.w, LO, 0.14, shade(brick, 0.9)); } { const e = E(S0, A0); face(P, e.G, 0, e.w, LO, 0.14, shade(brick, 0.9)); }
  { // 店面：玻璃、捲門、白牆輪流
    const gate = partUV(PARTS.GATE), shop = (e, k) => {
      const { G, w } = e, m = Math.max(1, Math.round(w / 3.1)), p = w / m; face(P, G, 0, w, 0.1, H0, cream, 0, 0.92);
      for (let i = 0; i < m; i++) { const a = p * i + 0.2, b = p * (i + 1) - 0.2; if ((i + k) % 3 === 1) panel(PT, G, a, b, 0.14, 2.8, 0.02, gate, C('#cfd2d0')); else { face(GL, G, a, b, 0.14, 2.8, dark, 0.02); for (let j = 0; j <= 3; j++) { const x = Math.min(b - 0.03, Math.max(a + 0.03, a + (b - a) * j / 3)); face(n, G, x - 0.03, x + 0.03, 0.14, 2.8, frame, 0.035); } face(n, G, a, b, 2.14, 2.2, frame, 0.04); } G.box(np, a - 0.06, b + 0.06, 2.8, 3.1, 0, 0.1, paint('#e9e2d6', 1.4), 'flrtd'); }
    };
    shop(E(S0, S1), 0); shop(E(S1, S2), 0); shop(E(S2, S3), 2);
    const j = E(S4, S3); face(P, E(S3, S4).G, 0, E(S3, S4).w, 0.1, H0, cream, 0, 0.8);                                                                   // 騎樓東端的牆
    const G = SE.G, x0 = 7.3, x1 = 8.05, q = (x, y, z) => G.p(x, y, z); wall(P, G, 6.1, SE.w, LO, H0, [{ x0, x1, y0: LO, y1: 2.75 }], cream, { depth: 0.9 }); face(GL, G, x0, x1, LO, 2.75, C('#4a3b32'), -0.88); // 樓梯間的門
  }
  const col = (G, x0, x1, d = 1.05, o = {}) => { // 磚紅方柱：微微凸出牆面、比開口高一點，淺色磚縫，頂上一盞圓燈
    const z = 0.1; G.box(P, x0, x1, LO, 3.75, o.flat ? 0 : -d, z, brick, o.flat ? 'flrt' : 'flrt'); if (!o.flat) G.box(P, x0, x1, 0.1, H0, -d, z - 0.02, brick, 'b');
    for (const y of [0.95, 1.75, 2.55]) { face(n, G, x0, x1, y, y + 0.035, C('#cfa08c'), z + 0.012); } disc(n, G, (x0 + x1) / 2, 3.4, 0.2, z + 0.03, frame, { seg: 10 });
  };
  const post = (G, x0, x1, d = 1.05) => { col(G, x0, x1, d); site.solid(x0, x1, -d, 0.1, undefined, undefined, G); };
  for (const [a, b] of [[0, 1.1], [4.45, 5.55], [9.4, 10.5], [15, 16.1]]) post(SW.G, a, b); post(SE.G, 2.2, 3.2); post(SE.G, 5.2, 6.05);
  { const a = arc[3], b = arc[4], e = E(a, b); post(e.G, e.w / 2 - 0.5, e.w / 2 + 0.5); const c = E(arc[6], arc[7]); post(c.G, c.w - 0.75, c.w + 0.25, 1); }
  col(SE.G, 6.2, 7.1, 0, { flat: true }); col(SE.G, 8.15, SE.w, 0, { flat: true });

  // ---- 碰撞
  const seg = (a, b) => site.seg(a[0], -a[1], b[0], -b[1], undefined, undefined, R);
  for (const [a, b] of [[S0, S1], [S1, S2], [S2, S3], [S3, S4], [S4, K0], [K0, N0], [N0, S0]]) seg(a, b);
  site.floor(A0[0], cs, -S0[1], -A0[1], R); site.floor(S1[0], 20.15, -9.3, -ct, R); { const o = V(cs, ct, 0), f = Math.SQRT1_2; site.floor(-1.6, 1.6, -0.9, RR * Math.cos(Math.PI / 8), new Frame(o[0], o[2], (R.tx - R.nx) * f, (R.tz - R.nz) * f, (R.nx + R.tx) * f, (R.nz + R.tz) * f)); }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
