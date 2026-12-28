// 露天市場（Open Air Market）的白塔和紅瓦小吃棚：17 公尺高、往上微收的白色方塔（每面兩欄兩段灰藍百葉，頂上挑出去的平台、斜撐、白欄杆），
// 從一座兩層紅瓦亭子的中間穿出來：上層攢尖、下面開高窗，外圍一圈更低的披簷，灰褐色矮牆、紅柱子。整個在玩家走得到的範圍外 10 公尺，只當背景。
// 參考：/home/claude/refs/landmarks/open_market_tower_sv1.jpg（驗收角度）、electra_house_sv1.jpg 左邊、saujana_sv1.jpg（空拍）
//
// 塔和亭子是斜的：正面朝 155°（東南偏南）。座標 M：原點 = 塔的中心，x 往右、z 往正面外頭。披簷是轉了角度的正方形，再用外框切掉四個角。
import { C, paint, shade, fan, rod, cyl, Frame } from '../lmkit.js';

export default function build(site) {
  const P = site.K('lwall'), T = site.K('tile'), A = site.K('awn'), Q = site.K('prop');
  const n = site.N('prop'), np = site.N('lwall');
  const u0 = [P, np].map((B) => B.u.length);
  const white = paint('#ecedf2', 1.7), grey = paint('#938680', 1.15), cap = paint('#5f5a58', 1), louv = shade(C('#94a0b4'), 1.35), slat = C('#7c889b'), roofC = shade(C('#a94a44'), 1.2), red = C('#b4553a'), cave = C('#3a332e'), steel = C('#e9ebea');

  const bx = [-789, -773], by = [-61, -45], cx = -781, cy = -53; // 外框、塔的中心（遊戲座標）
  const az = 155 * Math.PI / 180, nx = Math.sin(az), nz = -Math.cos(az), M = new Frame(cx, -cy, nz, -nx, nx, nz), p = (x, y, z) => M.p(x, y, z);
  const FACES = [0, 1, 2, 3].map((k) => { const a = az - k * Math.PI / 2, u = Math.sin(a), v = -Math.cos(a); return new Frame(cx, -cy, v, -u, u, v); }); // 塔的四面：正面、右、後、左（原點都在中心，z = 離中心多遠）

  // ================================================================ 亭子
  const H = 7.85, LO = 3.45, IN = 5.3, YI = 4.15, UO = 6.05, UY = 5.05, TOP = 6.75; // 披簷半寬、簷高；上層的牆、簷、頂
  let oct = [[-H, H], [H, H], [H, -H], [-H, -H]]; // 逆時針（從上面看），用外框切角
  for (const [a, b, c] of [[1, 0, bx[1]], [-1, 0, -bx[0]], [0, 1, by[1]], [0, -1, -by[0]]]) {
    const f = ([x, z]) => { const q = p(x, 0, z); return a * q[0] - b * q[2] - (c - 0.06); }, out = []; // ≤ 0 = 在外框裡
    oct.forEach((s, i) => { const e = oct[(i + 1) % oct.length], fs = f(s), fe = f(e); if (fs <= 0) out.push(s); if ((fs < 0) !== (fe < 0)) { const t = fs / (fs - fe); out.push([s[0] + (e[0] - s[0]) * t, s[1] + (e[1] - s[1]) * t]); } });
    oct = out.filter((s, i) => { const e = out[(i + 1) % out.length]; return Math.hypot(s[0] - e[0], s[1] - e[1]) > 0.05; });
  }
  const cl = (s, r) => [Math.max(-r, Math.min(r, s[0])), Math.max(-r, Math.min(r, s[1]))], sc = (s, d) => { const l = Math.hypot(...s); return [s[0] * (1 - d / l), s[1] * (1 - d / l)]; };
  const loop = (ps, f) => ps.forEach((a, i) => { const b = ps[(i + 1) % ps.length]; f(a, b, Math.hypot(b[0] - a[0], b[1] - a[1]), i); });
  const strip = (B, a, b, ya, c, d, yc, col, k, uv) => { const same = Math.hypot(c[0] - d[0], c[1] - d[1]) < 0.02, q = [p(a[0], ya, a[1]), p(b[0], ya, b[1]), p(c[0], yc, c[1])], t = uv ? [uv[0], uv[1], uv[2]] : null; if (!same) { q.push(p(d[0], yc, d[1])); if (t) t.push(uv[3]); } fan(B, q, col, k, t); }; // a、b 在外（下）、c、d 在裡（上）
  const wallQ = (B, a, b, y0, y1, col, k = 1) => fan(B, [p(a[0], y0, a[1]), p(b[0], y0, b[1]), p(b[0], y1, b[1]), p(a[0], y1, a[1])], col, k);
  loop(oct, (a, b, w) => {
    const c = cl(b, IN), d = cl(a, IN), sl = Math.hypot(H - IN, YI - LO) / 2.4; strip(T, a, b, LO, c, d, YI, roofC, 1, [[0, 0], [w / 2.4, 0], [w / 2.4 * 0.85, sl], [w / 2.4 * 0.15, sl]]); // 披簷
    strip(A, a, b, LO - 0.05, c, d, YI - 0.05, C('#6d3f34'), 0.7); wallQ(P, a, b, LO - 0.24, LO + 0.02, white); // 簷下、白色的天溝
  });
  const lowW = oct.map((s) => sc(s, 0.95)), lowI = oct.map((s) => sc(s, 1.25));
  loop(lowW, (a, b, w, i) => { const j = (i + 1) % lowW.length; wallQ(P, a, b, -1.2, 1.1, grey); fan(P, [p(a[0], 1.1, a[1]), p(b[0], 1.1, b[1]), p(lowI[j][0], 1.1, lowI[j][1]), p(lowI[i][0], 1.1, lowI[i][1])], cap); const m = Math.max(1, Math.round(w / 4)); for (let k = 0; k < m; k++) { const x = a[0] + (b[0] - a[0]) * k / m, z = a[1] + (b[1] - a[1]) * k / m; M.box(k || i % 2 ? Q : P, x - 0.09, x + 0.09, 1.1, LO, z - 0.09, z + 0.09, k || i % 2 ? red : white, 'fblr', 0); } });
  fan(Q, oct.map((s) => { const q = sc(s, 1.2); return p(q[0], 0.05, q[1]); }), C('#4a4441')); // 棚子裡的地
  for (const G of FACES) {
    G.box(Q, -4.6, 4.6, 0, 4.3, 4.3, 4.6, cave, 'f', 0); G.box(P, -3.6, 3.4, 0.05, 1.0, 4.6, 5.3, paint('#c9c3b8', 1.2), 'flrt'); // 攤位：暗的背牆、檯面
    for (const [x, c] of [[-2.8, '#c9a23a'], [0.2, '#a33a30'], [2.4, '#3f6f5a']]) G.box(n, x - 1, x + 1, 2.35, 2.9, 4.6, 4.68, C(c), 'fd', 0); for (const x of [-2.2, 1.4]) G.box(n, x - 0.5, x + 0.5, 3.0, 3.06, 4.75, 4.82, C('#fbfaf0'), 'fd', 0); // 素色的小招牌、日光燈
    // 上層：高窗（暗）、紅色的樑、短柱
    fan(Q, [G.p(-4.95, YI - 0.15, 4.95), G.p(4.95, YI - 0.15, 4.95), G.p(4.95, UY, 4.95), G.p(-4.95, UY, 4.95)], cave); G.box(Q, -5.0, 5.0, UY - 0.32, UY - 0.02, 4.95, 5.06, red, 'fd', 0); for (let k = 0; k <= 4; k++) G.box(k % 4 ? n : Q, -4.95 + k * 2.475 - 0.07, -4.95 + k * 2.475 + 0.07, YI - 0.15, UY - 0.3, 4.95, 5.05, red, 'flr', 0);
    const r = 1.95, sl = Math.hypot(UO - r, TOP - UY) / 2.4; fan(T, [G.p(-UO, UY, UO), G.p(UO, UY, UO), G.p(r, TOP, r), G.p(-r, TOP, r)], roofC, 1, [[0, 0], [UO / 1.2, 0], [(UO + r) / 2.4, sl], [(UO - r) / 2.4, sl]]); // 攢尖頂
    fan(A, [G.p(-UO, UY - 0.05, UO), G.p(UO, UY - 0.05, UO), G.p(4.95, UY - 0.02, 4.95), G.p(-4.95, UY - 0.02, 4.95)], C('#6d3f34'), 0.7); G.box(P, -UO, UO, UY - 0.2, UY + 0.02, UO - 0.03, UO, white, 'f');
  }
  for (const [x, z] of [[5.4, 6.2], [-6.2, 3.4], [-3, -6.3]]) { M.box(P, x - 0.32, x + 0.32, 3.4, 5.0, z - 0.32, z + 0.32, grey, 'fblr'); M.box(Q, x - 0.45, x + 0.45, 5.0, 5.12, z - 0.45, z + 0.45, red, 'fblrtd', 0); } // 排油煙的小煙囪
  { const [a, b] = [oct[0], oct[1]], at = (t, y, d = 0.02) => p(a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t + d); for (const [t0, t1, c] of [[0.12, 0.34, '#e2c33c'], [0.6, 0.86, '#d9b63a']]) fan(A, [at(t0, 2.35), at(t1, 2.45), at(t1, 3.2), at(t0, 3.2)], C(c)); } // 簷邊掛的黃帆布（素面）
  loop(oct, (a, b, w) => { const m = Math.floor(w / 2.6); for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; cyl(n, M, x * 0.99, z * 0.99, 0.1, 0.19, 2.72, 2.88, C('#cf2a22'), { seg: 6, m: 0 }); cyl(n, M, x * 0.99, z * 0.99, 0.19, 0.1, 2.88, 3.06, C('#cf2a22'), { seg: 6, m: 0 }); } }); // 紅燈籠

  // ================================================================ 白塔
  const Y0 = 0, Y1 = 15.7, half = (y) => 2.3 + (1.32 - 2.3) * (y - Y0) / (Y1 - Y0);
  for (const G of FACES) {
    const s = (x, y, o = 0) => G.p(x, y, half(y) + o);
    fan(P, [s(-half(4), 4), s(half(4), 4), s(half(Y1), Y1), s(-half(Y1), Y1)], white);
    for (const [a, b, i0, i1] of [[8.1, 10.65, 0.24, 1.02], [11.75, 14.25, 0.2, 0.88]]) for (const d of [-1, 1]) { // 百葉：兩欄、兩段
      const l = d < 0 ? -i1 : i0, r = d < 0 ? -i0 : i1; fan(Q, [s(l, a, 0.035), s(r, a, 0.035), s(r, b, 0.035), s(l, b, 0.035)], louv); for (let k = 1; k < 9; k++) { const y = a + (b - a) * k / 9; fan(n, [s(l, y - 0.045, 0.05), s(r, y - 0.045, 0.05), s(r, y + 0.045, 0.05), s(l, y + 0.045, 0.05)], slat); }
      fan(np, [s(l - 0.05, a - 0.1, 0.06), s(r + 0.05, a - 0.1, 0.06), s(r + 0.05, a, 0.06), s(l - 0.05, a, 0.06)], white, 0.85);
    }
    // 挑出去的平台、斜撐、欄杆
    const R = 2.15; G.box(P, -R, R, 15.75, 16.02, R - 0.2, R, white, 'f'); fan(P, [G.p(-1.3, 15.45, 1.3), G.p(1.3, 15.45, 1.3), G.p(R, 15.75, R), G.p(-R, 15.75, R)], white, 0.62); fan(P, [G.p(-R, 16.02, R), G.p(R, 16.02, R), G.p(0, 16.02, 0)], white, 0.9);
    for (const x of [-1.05, 1.05]) rod(P, G.p(x, 14.5, half(14.5) - 0.05), G.p(x, 15.72, R - 0.12), 0.1, 0.1, white, { seg: 4 });
    for (const y of [16.55, 17.12]) G.box(Q, -R, R, y, y + 0.09, R - 0.11, R - 0.02, steel, 'fbt', 0); for (const x of [-R + 0.07, 0]) G.box(Q, x - 0.06, x + 0.06, 15.6, 17.2, R - 0.12, R + 0.0, steel, 'fblr', 0);
  }
  { const G = FACES[3]; G.box(n, -0.25, 0.25, 7.2, 7.45, half(7) + 0.05, half(7) + 0.45, C('#33363a'), 'fblrtd', 0); }
  rod(Q, p(-4.6, 4.6, 3.4), p(-4.6, 11.2, 3.4), 0.05, 0.035, C('#a9adaf'), { seg: 4 }); // 旁邊的避雷針

  [P, np].forEach((B, k) => { for (let i = u0[k]; i < B.u.length; i++) B.u[i] *= 0.0008; }); // 素面的油漆牆（只動自己加進去的那一段）
  site.solidPoly([[bx[0], by[0]], [bx[1], by[0]], [bx[1], by[1]], [bx[0], by[1]]]);
}
