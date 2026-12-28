// 老爺宮口（Lau Ya Keng）：亞答街上帝廟正對面、古晉潮州公會的半開放小吃中心。
// 右邊十公尺寬、沒有牆的大棚：紅褐鋼柱、門楣上一條彩繪橫樑（臺春陽）、底下一整排竹簾；裡面是拱形的棚頂和桁架，盡頭是潮州戲台「陽春臺」（兩層翹角的黑瓦頂）。
// 左邊六公尺是一間兩層樓的舊店面，樓下是廚房，裡面有門通到大棚。
// 參考：Google 街景 2024-09（相機在亞答街上，離正面 5.6 公尺）、2026-08 的室內照。量法：兩個相機交會；高度是用相機高 2.5 公尺推的。
// 座標：u = 從左邊界往右（0～15.9 公尺）、y 向上、d = 從正面往裡走幾公尺（0～28.6）。S 是這個座標的 Frame（z = −d）。
// 橫樑、竹簾、菜單的圖都是自己畫的；真的竹簾上是廠商廣告，沒有照做。
import { C, paint, shade, wall, panel, fan, cyl, rod, lathe, glazing, WHITE } from '../lmkit.js';
import { begin, H, rnd, LAMP, INK, turn, card, bottle, can, crate, tub, gas, stack, basket, plate, redStool } from './wf_parts.js';
import { ribbon, tube, spike, blob } from './hong_san_si.js';

const DP = 28.55, HL = 5.9, WL = 6.05, WR = 15.68, XC = 10.9;   // 深度；大棚左緣；大棚左牆、右牆的牆面；棚頂正中央
const RISE = 2.25, SPR = 6.1, RR = (25 + RISE * RISE) / (2 * RISE); // 拱頂：起拱高度、拱高、半徑（跨距 10 公尺）
const FL = 0.14, ST = 1.5;                                       // 地板、戲台檯面

export default function build(site, kit) {
  const T = begin(site, kit), { A, a, S: LS, s: ls, art } = T;
  const S = site.sub(-site.W / 2, site.D / 2), Q = site.K('prop'), n = site.N('prop'), W2 = site.K('awn'), w2 = site.N('awn'), TL = site.K('tile'), FLR = site.K('floor'), GP = site.K('parts');
  const bx = (B, u0, u1, y0, y1, d0, d1, col, f = 'fblrt', k = 1, m = 0) => S.box(B, u0, u1, y0, y1, -d1, -d0, col, f, m, k);
  const P = (u, y, d) => S.p(u, y, -d), V = (u, y, d) => [u, y, -d];
  const solid = (u0, u1, d0, d1) => site.solid(u0, u1, -d1, -d0, undefined, undefined, S), seg = (u0, d0, u1, d1) => site.seg(u0, -d0, u1, -d1, undefined, undefined, S), post = (u, d, r) => site.post(u, -d, r, S);
  const right = (u, d0) => site.sub(-site.W / 2 + u, site.D / 2 - d0, 1), left = (u, d1) => site.sub(-site.W / 2 + u, site.D / 2 - d1, 3); // 牆面座標：朝右（x = 從 d0 往裡）、朝左（x = 從 d1 往外）
  const cream = H('#e2d5b8', 1.35), white = H('#eceae2', 1.5), old = H('#d9d8d2', 1.42), brown = H('#a4745f', 1.3), steelR = C('#7d2f26'), maroon = C('#5b2a2b'), ss = H('#aeb4b6', 1.3), ssD = H('#7e8587', 1.2), black = C('#1b1918'), wood = C('#d6b27c'), tim = C('#241a17'), timL = C('#3b2622'), gold = C('#d9a53a'), red = C('#cf2219');
  const X = sheet(kit), pic = (B, G, x0, x1, y0, y1, z, c, k = 1.25) => panel(B, G, x0, x1, y0, y1, z, c, WHITE, k);
  const arc = (u, r = RISE, base = SPR) => { const q = (25 + r * r) / (2 * r); return base + Math.sqrt(Math.max(0, q * q - (u - XC) ** 2)) - (q - r); };
  const US = Array.from({ length: 11 }, (_, i) => XC - 5 + i);

  // ================================================================ 屋頂
  const roofY = (d) => 6.28 + (d + 0.55) * 0.243, RT = 7.5, ribs = X.ribs, ribUV = (u0, u1, v0 = 0, v1 = 1) => [ribs[0] + (ribs[2] - ribs[0]) * u0, ribs[1] + (ribs[3] - ribs[1]) * v0, ribs[0] + (ribs[2] - ribs[0]) * u1, ribs[1] + (ribs[3] - ribs[1]) * v1];
  const rq = (B, q, col, k, uv, flip) => { const t = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]; fan(B, flip ? q.slice().reverse() : q, col, k, flip ? t.slice().reverse() : t); };
  const zincR = shade(C('#8a5049'), 1.35), zincG = shade(C('#8f9390'), 1.5);
  // 前面那一段：斜斜的紅鐵皮，從街上往裡面升高。左邊店面的低 20 公分，跟它接在一起
  for (const [u0, u1, dy] of [[HL - 0.05, 15.95, 0], [0, HL - 0.05, -0.2]]) {
    const v0 = u0 / 16, v1 = u1 / 16;
    rq(LS, [P(u0, roofY(-0.55) + dy, -0.55), P(u1, roofY(-0.55) + dy, -0.55), P(u1, roofY(RT) + dy, RT), P(u0, roofY(RT) + dy, RT)], zincR, 1, ribUV(0, 0.12 + v1 - v0));
    bx(Q, u0, u1, roofY(-0.55) + dy - 0.2, roofY(-0.55) + dy + 0.03, -0.63, -0.52, maroon, 'fblrtd');                           // 天溝
    fan(A, [P(u1, roofY(-0.5) + dy - 0.14, -0.5), P(u0, roofY(-0.5) + dy - 0.14, -0.5), P(u0, roofY(RT) + dy - 0.14, RT), P(u1, roofY(RT) + dy - 0.14, RT)], H('#e9e6dd', 1.75)); // 簷下的白板
    if (!u0) fan(A, [P(u1, 5.8, RT + 0.02), P(u0, 5.8, RT + 0.02), P(u0, roofY(RT) + dy, RT + 0.02), P(u1, roofY(RT) + dy, RT + 0.02)], old, 0.85); // 後面露出來的那一截
  }
  fan(Q, [P(HL - 0.05, roofY(-0.55) - 0.4, -0.55), P(HL - 0.05, roofY(-0.55), -0.55), P(HL - 0.05, roofY(RT), RT), P(HL - 0.05, roofY(RT) - 0.4, RT)], maroon, 0.9);
  for (const d of [1.9, 3.8, 5.7]) bx(Q, WL, WR, roofY(d) - 0.28, roofY(d) - 0.14, d, d + 0.09, steelR, 'fbd');                  // 檁條
  for (const u of [7.6, 9.25, 10.9, 12.55, 14.2]) bx(n, u - 0.03, u + 0.03, 6.18, 6.34, -0.5, 0.3, steelR, 'flrd');             // 挑簷的小托架
  // 中段的拱頂：外面灰鐵皮，裡面釘白色天花板；後段（戲台上面）外面紅鐵皮，裡面露出浪板
  for (let i = 0; i < 10; i++) {
    const p = US[i], q = US[i + 1], Yp = arc(p), Yq = arc(q), kk = 0.9 + 0.1 * Math.sin((i + 0.5) / 10 * Math.PI), v = [i / 10, (i + 1) / 10];
    const span = (d0, d1, dy, B, col, k, uv, flip) => rq(B, [P(q, Yq + dy, d0), P(q, Yq + dy, d1), P(p, Yp + dy, d1), P(p, Yp + dy, d0)], col, k, uv, flip);
    span(RT, 16.6, 0.02, LS, zincG, kk, ribUV(0, 0.6, ...v)); span(16.6, DP, 0.14, LS, zincR, kk, ribUV(0, 0.8, ...v));
    span(RT, 14, -0.1, LS, WHITE, 1.45 * kk, [X.ceil[0], X.ceil[1] + (X.ceil[3] - X.ceil[1]) * v[0], X.ceil[2], X.ceil[1] + (X.ceil[3] - X.ceil[1]) * v[1]], true); span(14, DP, -0.04, LS, C('#e6e8e2'), 2.1 * kk, ribUV(0, 1, ...v), true);
    fan(A, [P(p, Yp - 0.1, RT), P(q, Yq - 0.1, RT), P(q, roofY(RT) - 0.14, RT), P(p, roofY(RT) - 0.14, RT)], H('#e9e6dd', 1.6));   // 斜頂和拱頂接起來的那一片
    fan(A, [P(q, Yq - 0.1, RT + 0.02), P(p, Yp - 0.1, RT + 0.02), P(p, roofY(RT), RT + 0.02), P(q, roofY(RT), RT + 0.02)], old, 0.85);
    fan(A, [P(p, FL, DP), P(q, FL, DP), P(q, Yq, DP), P(p, Yp, DP)], cream, 0.95); fan(A, [P(q, -0.4, DP + 0.06), P(p, -0.4, DP + 0.06), P(p, Yp + 0.14, DP + 0.06), P(q, Yq + 0.14, DP + 0.06)], old, 0.85); // 後牆：裡、外
    fan(Q, [P(p, Yp, 16.6), P(q, Yq, 16.6), P(q, Yq + 0.14, 16.6), P(p, Yp + 0.14, 16.6)], maroon);
  }
  fan(A, [P(HL, -0.4, DP + 0.06), P(0, -0.4, DP + 0.06), P(0, 3.3, DP + 0.06), P(HL, 3.3, DP + 0.06)], old, 0.85);
  for (const [u0, u1] of [[HL - 0.06, HL + 0.14], [WR + 0.02, 15.96]]) bx(Q, u0, u1, SPR - 0.2, SPR + 0.06, RT, DP, steelR, 'lrd');   // 兩側的簷樑
  bx(Q, WL - 0.02, WL + 0.12, 5.86, 6.04, 0.3, RT, steelR, 'rd'); bx(Q, WR - 0.12, WR, 5.86, 6.04, 0.3, RT, steelR, 'ld');
  // 拱形桁架：上下兩根弧、中間鋸齒
  const chord = (d, r, base, t) => { for (let i = 0; i < 10; i++) { const p = US[i], q = US[i + 1], y0 = arc(p, r, base), y1 = arc(q, r, base), w = 0.05; const f = (dd, k, fl) => { const z = [P(p, y0 - t, dd), P(q, y1 - t, dd), P(q, y1, dd), P(p, y0, dd)]; fan(Q, fl ? z.reverse() : z, steelR, k); }; f(d - w, 1); f(d + w, 0.75, true); fan(Q, [P(p, y0 - t, d + w), P(q, y1 - t, d + w), P(q, y1 - t, d - w), P(p, y0 - t, d - w)], steelR, 0.7); } };
  for (const d of [8.2, 11.1, 14]) {
    chord(d, RISE - 0.05, SPR - 0.08, 0.09); chord(d, RISE - 0.58, SPR - 0.1, 0.09);
    for (let i = 0; i < 20; i++) { const u0 = XC - 4.7 + i * 0.47, u1 = u0 + 0.47, lo = (u) => arc(u, RISE - 0.58, SPR - 0.14), hi = (u) => arc(u, RISE - 0.05, SPR - 0.12), [y0, y1] = i % 2 ? [hi(u0), lo(u1)] : [lo(u0), hi(u1)]; fan(w2, [P(u0, y0 - 0.03, d), P(u1, y1 - 0.03, d), P(u1, y1 + 0.03, d), P(u0, y0 + 0.03, d)], steelR); }
    for (const u of [9.2, 12.6]) bx(n, u - 0.6, u + 0.6, arc(u, RISE - 0.58, SPR - 0.3), arc(u, RISE - 0.58, SPR - 0.25), d - 0.13, d - 0.08, LAMP, 'fbd');   // 桁架上的日光燈
  }
  for (const d of [18.2, 22.6]) chord(d, RISE - 0.05, SPR - 0.02, 0.1);
  // 左邊店面後面的低屋頂
  { const e = (d0, d1, ey, ry, col) => { const m = HL / 2; rq(LS, [P(m, ry, d0), P(m, ry, d1), P(0, ey, d1), P(0, ey, d0)], col, 1, ribUV(0, (d1 - d0) / 16, 0, 0.3)); rq(LS, [P(HL, ey, d0), P(HL, ey, d1), P(m, ry, d1), P(m, ry, d0)], col, 0.92, ribUV(0, (d1 - d0) / 16, 0.3, 0.6)); fan(A, [P(HL, ey, d1), P(0, ey, d1), P(m, ry, d1)], old, 0.85); fan(A, [P(HL, 2.9, d1), P(0, 2.9, d1), P(0, ey, d1), P(HL, ey, d1)], old, 0.85); };
    e(RT + 0.05, 16.6, 5.95, 7.0, zincR); e(16.6, 23.4, 3.4, 4.5, shade(zincR, 0.85)); fan(Q, [P(0, 3.0, 23.4), P(HL, 3.0, 23.4), P(HL, 3.2, DP), P(0, 3.2, DP)], C('#85898a')); }

  // ================================================================ 正面：鋼柱、彩繪橫樑、竹簾
  bx(FLR, HL, 15.92, -0.5, FL, 0, DP, H('#e9e6da', 1.35), 'ft', 1, 2.4); bx(FLR, 0, HL, -0.5, FL, 0, 10.7, H('#b59a78', 1.1), 'ft', 1, 1.2);
  bx(A, 0, 15.92, -0.4, 0.05, -0.28, 0, H('#a9a69c', 1.2), 'flrt');                                                              // 門口的水泥溝蓋
  for (const u of [WL + 0.02, WR - 0.2]) { bx(Q, u, u + 0.2, FL, 6.2, 0.22, 0.42, C('#a03a26'), 'fblr'); post(u + 0.1, 0.32, 0.17); }
  cyl(A, S, WR - 0.42, -0.3, 0.07, 0.07, FL, 6.1, white, { seg: 7, m: 0 }); post(WR - 0.42, 0.3, 0.1);                           // 白色落水管
  pic(LS, S, WL, WR, 5.52, 6.12, -0.2, X.beam, 1.3); bx(Q, WL, WR, 5.52, 6.12, 0.21, 0.3, timL, 'btd'); bx(Q, WL, WR, 5.44, 5.52, 0.14, 0.32, C('#a03a26'), 'fbtd'); bx(Q, WL, WR, 6.12, 6.18, 0.14, 0.32, C('#a03a26'), 'fbtd');
  const BL = [[6.35, 3.52, 3.44], [8.63, 3.42, 3.5], [10.85, 3.5, 3.4], [13.05, 3.42, 3.52]], bw = 2.17;                         // 四片竹簾：左緣、左右兩端的下緣
  BL.forEach(([u, ya, yb], i) => {
    const c = X.blind, l = c[0] + (c[2] - c[0]) * i / 4, r = c[0] + (c[2] - c[0]) * (i + 1) / 4, d = 0.46, q = [P(u, ya, d), P(u + bw, yb, d), P(u + bw, 5.4, d), P(u, 5.4, d)];
    fan(LS, q, WHITE, 1.35, [[l, c[1]], [r, c[1]], [r, c[3]], [l, c[3]]]); fan(LS, q.slice().reverse().map((p) => [p[0] - S.nx * 0.02, p[1], p[2] - S.nz * 0.02]), WHITE, 0.8, [[l, c[3]], [r, c[3]], [r, c[3] - (c[3] - c[1]) * 0.2], [l, c[3] - (c[3] - c[1]) * 0.2]].map(([x, y]) => [l + (r - l) * 0.02 + (x - l) * 0.02, y]));
    rod(A, P(u, ya, d), P(u + bw, yb, d), 0.05, 0.05, white, { seg: 5 }); for (const t of [0.02, 0.98]) rod(n, P(u + bw * t, 5.4, d - 0.02), P(u + bw * t, ya, d - 0.03), 0.014, 0.014, black, { seg: 3 });
  });
  for (const u of [8.6, 13.2]) bx(n, u - 0.62, u + 0.62, 5.36, 5.42, 0.02, 0.1, LAMP, 'fblrd');
  rod(n, P(WL + 0.12, 2.0, 0.2), P(7.7, 3.5, 0.42), 0.012, 0.012, white, { seg: 3 }); rod(n, P(WR - 0.3, 2.0, 0.2), P(13.6, 3.45, 0.42), 0.012, 0.012, white, { seg: 3 }); // 拉簾子的繩
  for (let i = 0; i < 15; i++) { const u = 6.75, d = 0.75, t = i * 2.4, h = 0.75 + i * 0.115, L = 0.46 - 0.012 * i, e = [Math.cos(t), Math.sin(t)], g = [-e[1] * 0.06, e[0] * 0.06], col = [C('#3f7a35'), C('#558f3c'), C('#2f6330')][i % 3]; fan(w2, [P(u, h, d), P(u + e[0] * L * 0.5 + g[0], h + 0.26, d + e[1] * L * 0.5 + g[1]), P(u + e[0] * L, h + 0.12, d + e[1] * L), P(u + e[0] * L * 0.5 - g[0], h + 0.26, d + e[1] * L * 0.5 - g[1])], col); } // 門口左邊的龍血樹
  cyl(n, S, 6.75, -0.75, 0.17, 0.24, FL, 0.6, C('#a4553a'), { seg: 8, m: 0, top: true }); rod(n, P(6.75, 0.6, 0.75), P(6.75, 2.4, 0.75), 0.03, 0.02, C('#7a6142'), { seg: 4 }); post(6.75, 0.75, 0.26);

  // ================================================================ 大棚裡的兩道長牆
  for (const [u, s] of [[WL, 1], [WR, 0]]) { const q = [P(u, 5.9, 0.3), P(u, 5.9, RT), P(u, roofY(RT) - 0.1, RT), P(u, roofY(0.3) - 0.1, 0.3)]; fan(A, s ? q : q.reverse(), H('#e2d5b8', 1.35), 0.92); }
  fan(A, [P(0.02, -0.4, DP + 0.06), P(0.02, -0.4, 0.1), P(0.02, 3.2, 0.1), P(0.02, 3.2, DP + 0.06)], old, 0.85); fan(A, [P(0.02, 3.2, 16.6), P(0.02, 3.2, 0.1), P(0.02, 5.9, 0.1), P(0.02, 5.9, 16.6)], old, 0.85); fan(A, [P(0.02, 5.9, RT), P(0.02, 5.9, 0.1), P(0.02, roofY(0.1) - 0.22, 0.1), P(0.02, roofY(RT) - 0.22, RT)], old, 0.85); fan(A, [P(15.95, 5.9, 0.3), P(15.95, 5.9, RT), P(15.95, roofY(RT) - 0.02, RT), P(15.95, roofY(0.3) - 0.02, 0.3)], old, 0.85); fan(A, [P(15.95, -0.4, 0.3), P(15.95, -0.4, DP + 0.06), P(15.95, 3.2, DP + 0.06), P(15.95, 3.2, 0.3)], old, 0.85); fan(A, [P(15.95, 3.2, 0.3), P(15.95, 3.2, 16.6), P(15.95, 6, 16.6), P(15.95, 6, 0.3)], old, 0.85);
  site.floor(0, 15.92, -DP, 0, S);
  const GL = right(WL, 0), GR = left(WR, DP), rx = (d) => DP - d, tileW = H('#f0efe9', 1.5);
  const holeA = { x0: 1.7, x1: 4.2, y0: 1.02, y1: 2.5 }, door = { x0: 8.5, x1: 10.1, y0: FL, y1: 2.4 }, holeD = { x0: 11.6, x1: 13.6, y0: 1.02, y1: 2.45 };
  wall(A, GL, 0.3, 16.6, FL, 5.95, [holeA, door, holeD], cream, { depth: 0.3, m: 0 }); fan(A, [GL.p(16.6, FL, 0), GL.p(DP, FL, 0), GL.p(DP, 3.4, 0), GL.p(16.6, 3.4, 0)], cream, 0.95);
  wall(A, GR, rx(16.6), rx(0.3), FL, 5.95, [5.6, 9.2, 12.4].map((d) => ({ x0: rx(d + 1.9), x1: rx(d), y0: 3.95, y1: 5.2 })), cream, { depth: 0.12, m: 0 }); fan(A, [GR.p(0, FL, 0), GR.p(rx(16.6), FL, 0), GR.p(rx(16.6), 3.2, 0), GR.p(0, 3.2, 0)], white, 0.95);
  for (const d of [5.6, 9.2, 12.4]) { glazing(GP, GR, rx(d + 1.9), rx(d), 3.95, 5.2, -0.12, C('#9a7468')); for (const x of [0.02, 0.65, 1.28, 1.84]) GR.box(n, rx(d + x + 0.04), rx(d + x), 3.95, 5.2, -0.12, -0.05, steelR, 'flr', 0); GR.box(n, rx(d + 1.9), rx(d), 4.72, 4.77, -0.12, -0.04, steelR, 'ftd', 0); GR.box(a, rx(d + 2.05), rx(d - 0.15), 5.24, 5.32, 0, 0.35, cream, 'fdlrt', 0); }
  for (const [d0, d1] of [[0.3, 1.7], [4.2, 5.1], [7.1, 8.5], [10.1, 11.6], [13.6, 16.6]]) GL.box(a, d0, d1, FL, 1.35, 0, 0.02, tileW, 'ft', 0);       // 下半截白磁磚
  GR.box(a, rx(16.6), rx(0.5), FL, 1.35, 0, 0.02, tileW, 'ft', 0); GR.box(a, rx(16.6), rx(0.5), 1.36, 1.48, 0, 0.03, H('#d08a86', 1.4), 'ftd', 0);
  bx(A, HL - 0.02, WL + 0.02, 3.4, 3.48, 16.6, DP, old, 'lrt'); bx(A, WR - 0.03, 15.9, 3.2, 3.28, 16.6, DP, old, 'lrt');
  for (const d of [4.6, 8.2, 11.1, 14, 17.4, 21.5]) for (const s of [0, 1]) { const u = s ? WR - 0.17 : WL, y1 = 6; bx(Q, u, u + 0.17, FL, y1, d - 0.08, d + 0.08, steelR, s ? 'fbl' : 'fbr'); if (d < 16) bx(n, s ? u - 0.06 : u + 0.17, s ? u : u + 0.23, 3.0, 4.2, d - 0.03, d + 0.03, LAMP, 'fblrtd'); }  // 貼牆的鋼柱、直立的日光燈
  for (const s of [0, 1]) for (const [d0, d1] of [[14, 16.6], [16.6, DP]]) { const u = s ? WR + 0.08 : HL + 0.05, q = [P(u, 5.1, d0), P(u, 5.1, d1), P(u, 5.95, d1), P(u, 5.95, d0)]; if (d0 > 16) for (const f of [0, 1]) rq(LS, q, C('#d5d8d2'), 1.3, ribUV(0, 1), !!f); } // 後段兩側上面的浪板，底下是透空的
  // 左牆：鐵捲門、兩個窗口、通到廚房的門
  { const g = GL, y1 = 2.5; for (let i = 0; i < 8; i++) g.box(n, 5.15, 7.05, FL + i * 0.294, FL + (i + 1) * 0.294 - 0.014, 0.015, 0.04 + (i % 2) * 0.012, H('#9aa0a2', 1.05), 'fd', 0); g.box(a, 5.05, 7.15, y1, y1 + 0.28, 0, 0.26, ss, 'fblrtd', 0); }
  GL.box(A, holeA.x0 - 0.1, holeA.x1 + 0.1, 0.94, 1.02, -0.32, 0.42, ss, 'fblrtd', 0); GL.box(A, holeD.x0 - 0.1, holeD.x1 + 0.1, 0.94, 1.02, -0.6, 0.42, ss, 'fblrtd', 0); GL.box(A, holeA.x0, holeA.x1, FL, 0.94, 0.02, 0.34, ssD, 'flr', 0); GL.box(A, holeD.x0, holeD.x1, FL, 0.94, 0.02, 0.34, ssD, 'flr', 0);
  GL.box(Q, holeD.x0 - 0.01, holeD.x1 + 0.01, 1.02, 2.46, -1.0, -0.98, C('#4a4038'), 'f', 0); for (const x of [holeD.x0, holeD.x1]) fan(W2, [GL.p(x, 1.02, -0.3), GL.p(x, 1.02, -1), GL.p(x, 2.46, -1), GL.p(x, 2.46, -0.3)], C('#5a4e44')); fan(W2, [GL.p(holeD.x0, 2.45, -0.3), GL.p(holeD.x1, 2.45, -0.3), GL.p(holeD.x1, 2.45, -1), GL.p(holeD.x0, 2.45, -1)], C('#5a4e44'));
  for (const y of [1.45, 1.9]) { GL.box(n, holeD.x0, holeD.x1, y - 0.03, y, -0.98, -0.72, ssD, 'ft', 0); for (let i = 0; i < 7; i++) can(a, GL, holeD.x0 + 0.2 + i * 0.265, y, -0.85, 0.055, 0.26, H(['#e2382c', '#f29a1f', '#38a852', '#f3d02c', '#7a3b22', '#e8e2d2'][(i * 2 + (y > 1.6 ? 1 : 0)) % 6], 1.5), white, 5); }
  for (let i = 0; i < 3; i++) stack(a, GL, holeD.x0 + 0.3 + i * 0.16, 1.02, 0.1, 0.045, 0.2 + 0.05 * (i % 2), H('#e9e6da', 1.5)); basket(a, GL, 13.1, 1.02, 0.12, 0.2, 0.1, H('#e8a02a', 1.5), 3, { col: H('#2f9b4e', 1.4), bits: 0 });
  pic(LS, GL, 1.55, 4.35, 2.62, 3.16, 0.07, X.kolo); GL.box(Q, 1.55, 4.35, 2.62, 3.16, 0, 0.066, C('#5a1712'), 'lrtdb', 0);
  pic(LS, GL, 11.45, 13.75, 2.58, 3.06, 0.07, X.jus); GL.box(Q, 11.45, 13.75, 2.58, 3.06, 0, 0.066, C('#1c5a33'), 'lrtd', 0);
  GL.box(a, 8.35, 10.25, 2.44, 2.8, 0, 0.3, H('#d8dcdd', 1.4), 'flrtd', 0); pic(ls, GL, 8.8, 9.8, 2.48, 2.76, 0.312, X.safe);                                    // 門上的紅紙「安平入出」
  { const c = X.eat, q = [GL.p(10.16, 1.45, 0.05), GL.p(10.98, 1.45, 0.05), GL.p(10.98, 3.6, 0.05), GL.p(10.16, 3.6, 0.05)]; fan(LS, q, WHITE, 1.25, [[c[2], c[1]], [c[2], c[3]], [c[0], c[3]], [c[0], c[1]]]); }                                 // 直的布條「吃在陽春臺」（圖是橫著存的，貼的時候轉九十度）
  card(ls, GL, 5.3, 6.9, 2.95, 3.75, 0.05, art.board, 1.2, false); [art.bowl, art.nasi, art.fry].forEach((c, i) => card(ls, GL, 14.3 + i * 0.62, 14.86 + i * 0.62, 2.0, 2.56, 0.04, c, 1.3, false)); [art.cup, art.menu].forEach((c, i) => card(ls, GL, 7.25 + i * 0.6, 7.78 + i * 0.6, 1.7, 2.3, 0.04, c, 1.3, false));
  // 右牆：大菜單、海報
  card(ls, GR, rx(7.75), rx(5.15), 1.75, 3.05, 0.05, X.menu, 1.25, false); [art.satay, art.corn, art.cone].forEach((c, i) => card(ls, GR, rx(12.2 + i * 0.75), rx(11.6 + i * 0.75), 1.9, 2.5, 0.04, c, 1.25, false));
  // 壁掛風扇
  const wfan = (G, x, y) => { rod(n, G.p(x, y, 0), G.p(x, y - 0.08, 0.32), 0.025, 0.025, black, { seg: 4 }); const c = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const t = i / 8 * Math.PI * 2; return [Math.cos(t), Math.sin(t)]; }); fan(w2, c.map(([p, q]) => G.p(x + p * 0.3, y - 0.1 + q * 0.29, 0.4 + q * 0.07)), C('#3a3a3c')); c.forEach(([p, q], i) => { const [e, f] = c[(i + 1) % 8]; fan(w2, [G.p(x + p * 0.3, y - 0.1 + q * 0.29, 0.34 + q * 0.07), G.p(x + e * 0.3, y - 0.1 + f * 0.29, 0.34 + f * 0.07), G.p(x + e * 0.3, y - 0.1 + f * 0.29, 0.44 + f * 0.07), G.p(x + p * 0.3, y - 0.1 + q * 0.29, 0.44 + q * 0.07)], black); }); blob(n, G, x, y - 0.1, 0.44, 0.07, C('#8b8f92')); };
  for (const x of [3.0, 6.4, 9.6, 12.8]) wfan(GL, x, 3.95); for (const d of [4.4, 11.0]) wfan(GR, rx(d), 3.5);
  rod(a, GL.p(0.4, 5.0, 0.1), GL.p(16.4, 4.8, 0.1), 0.05, 0.05, cream, { seg: 5 });                                                                         // 牆上的水管

  // ================================================================ 大燈籠
  const bigLantern = (u, d, y, r, sg = 10) => {
    const h = r * 1.35; rod(n, P(u, y, d), P(u, y - 0.3, d), 0.012, 0.012, black, { seg: 3 });
    lathe(n, S, u, -d, [[r * 0.36, y - 0.3 - h], [r * 0.82, y - 0.3 - h * 0.82], [r, y - 0.3 - h * 0.5], [r * 0.82, y - 0.3 - h * 0.18], [r * 0.34, y - 0.3]], shade(red, 1.35), { seg: sg, k: (j) => [0.75, 0.95, 1.1, 1.1, 0.95][j] });
    cyl(n, S, u, -d, r * 0.38, r * 0.7, y - 0.33 - h, y - 0.27 - h * 0.86, gold, { seg: sg, m: 0 }); cyl(n, S, u, -d, r * 0.3, r * 0.34, y - 0.38 - h, y - 0.28 - h, gold, { seg: 6, m: 0, bottom: true }); cyl(n, S, u, -d, 0.12 * r / 0.5, 0.07 * r / 0.5, y - 0.38 - h - r * 0.75, y - 0.38 - h, shade(gold, 1.2), { seg: 5, m: 0 });
  };
  for (const [u, d] of [[8.3, 11.1], [13.5, 11.1], [8.3, 14], [13.5, 14]]) bigLantern(u, d, arc(u, RISE - 0.58, SPR - 0.2), 0.6);
  bigLantern(8.05, 17.75, 4.62, 0.24, 7); bigLantern(11.2, 17.75, 4.62, 0.24, 7);

  stage();
  shop();
  furniture();
  T.end();

  // ================================================================ 戲台「陽春臺」
  function stage() {
    const x0 = 6.3, x1 = 13.1, cx = 9.62, d0 = 17.4, d1 = 27, c0 = 7.1, c1 = 12.15, ds = 18.3, db = 21.7;
    bx(A, x0, x1, 0, ST - 0.2, d0 + 0.05, d1, tileW, 'flr'); bx(Q, x0 - 0.06, x1 + 0.06, ST - 0.2, ST, d0, d1 + 0.05, tim, 'flrd'); bx(Q, x0 - 0.06, x1 + 0.06, ST - 0.01, ST, d0, db, timL, 't'); solid(WL, x1 + 0.06, d0 - 0.02, d1);
    // 後台：封閉的木屋，正面是出將、入相兩個門和中間的彩繪屏
    bx(Q, 6.5, 12.9, ST, 4.95, db, d1 - 0.2, timL, 'lrb'); bx(Q, 6.5, 12.9, ST, 4.75, db - 0.05, db, C('#4a2a22'), 'f'); fan(Q, [P(6.4, 4.6, d0 + 0.3), P(6.4, 4.6, db), P(13, 4.6, db), P(13, 4.6, d0 + 0.3)], timL, 0.8);
    const G = S, z = -(db - 0.06), curtain = C('#c9a72c');
    for (const [u, c] of [[7.9, X.out], [11.35, X.into]]) { for (let i = 0; i < 5; i++) bx(n, u - 0.42 + i * 0.168, u - 0.262 + i * 0.168, ST, 3.3, db - 0.09 - (i % 2) * 0.03, db - 0.06, shade(curtain, i % 2 ? 1.1 : 0.85), 'flr'); bx(Q, u - 0.52, u + 0.52, 3.3, 3.42, db - 0.14, db - 0.05, steelR, 'fd'); pic(LS, G, u - 0.36, u + 0.36, 3.46, 3.8, z + 0.03, c, 1.2); }
    pic(LS, G, cx - 0.85, cx + 0.85, ST + 0.3, 3.55, z + 0.03, X.screen, 1.15); pic(LS, G, cx - 0.5, cx + 0.5, 3.66, 4.1, z + 0.03, X.spring, 1.2); bx(Q, cx - 0.95, cx + 0.95, ST, ST + 0.75, db - 0.6, db - 0.1, C('#7b2c22'), 'flrt');
    // 前排的柱子（貼金色對聯）、隔屏：下面是直櫺，上面透空
    for (const u of [c0, c1]) { bx(Q, u - 0.12, u + 0.12, ST, 4.7, ds - 0.12, ds + 0.12, tim, 'fblr'); pic(ls, G, u - 0.1, u + 0.1, ST + 0.15, 4.1, -(ds - 0.135), X.verse, 1.25); bx(n, u - 0.16, u + 0.16, 4.15, 4.6, ds - 0.17, ds + 0.1, C('#a02a1f'), 'flrd'); for (const s of [-1, 1]) { blob(n, S, u + s * 0.32, 4.38, -(ds - 0.05), 0.17, gold, 0.15, 0.07); blob(n, S, u + s * 0.52, 4.5, -(ds - 0.05), 0.12, C('#3f7a62'), 0.1, 0.06); } }
    for (const u of [6.45, 12.95]) bx(Q, u - 0.08, u + 0.08, ST, 4.7, ds - 0.02, ds + 0.14, tim, 'fblr');
    bx(Q, 6.4, 13.0, 3.98, 4.14, ds - 0.05, ds + 0.05, tim, 'fbd'); bx(Q, 6.4, 13.0, 4.6, 4.9, ds - 0.1, ds + 0.1, tim, 'fbd'); bx(Q, 6.4, 13.0, 2.78, 2.88, ds - 0.05, ds + 0.05, tim, 'fbt'); bx(Q, 6.4, 13.0, ST, ST + 0.1, ds - 0.05, ds + 0.05, tim, 'fbt');
    for (const u of [8.0, 8.95, 10.3, 11.25]) bx(Q, u - 0.05, u + 0.05, ST, 3.98, ds - 0.05, ds + 0.05, tim, 'fblr');
    for (let i = 0; i < 38; i++) { const u = 6.56 + i * 0.172; bx(w2, u - 0.017, u + 0.017, ST + 0.1, 2.78, ds, ds + 0.01, C('#5a2320'), 'f'); }
    for (const u of [6.47, 12.93]) { for (const y of [ST, 2.78, 3.98]) bx(Q, u - 0.05, u + 0.05, y, y + 0.1, ds, db, tim, 'lrtd'); for (let i = 1; i < 14; i++) { const d = ds + i * 0.245; fan(w2, [P(u, ST + 0.1, d), P(u, ST + 0.1, d + 0.035), P(u, 2.78, d + 0.035), P(u, 2.78, d)], C('#5a2320')); } bx(Q, u - 0.05, u + 0.05, ST, 4.6, 20, 20.1, tim, 'fblr'); }
    // 兩層翹角的黑瓦頂。o、i：簷口、屋頂上緣的長方形 [u0, u1, d0, d1]
    const tileC = shade(C('#77766f'), 1.45), roof = (o, i, y0, y1, up, out, discs) => {
      const n1 = 8, m = 2, C4 = (r) => [[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]], O = C4(o), I = C4(i), mid = [(o[0] + o[1]) / 2, (o[2] + o[3]) / 2];
      for (let k = 0; k < 4; k++) {
        const A0 = O[k], B0 = O[(k + 1) % 4], A1 = I[k], B1 = I[(k + 1) % 4];
        const at = (p, t) => { const e = Math.abs(2 * p - 1) ** 3 * (1 - t) ** 1.4, l = (a0, b0) => a0 + (b0 - a0) * p, x = l(A0[0], B0[0]), d = l(A0[1], B0[1]), X1 = l(A1[0], B1[0]), D1 = l(A1[1], B1[1]); return [x + (X1 - x) * t + Math.sign(x - mid[0]) * e * out * (p === 0 || p === 1 ? 1 : 0.8), y0 + (y1 - y0) * (0.62 * t + 0.38 * t * t) + up * e, d + (D1 - d) * t + Math.sign(d - mid[1]) * e * out * (p === 0 || p === 1 ? 1 : 0.8)]; };
        const L = Math.hypot(B0[0] - A0[0], B0[1] - A0[1]), rv = [];
        for (let a1 = 0; a1 < n1; a1++) { const p = a1 / n1, q = (a1 + 1) / n1; for (let j = 0; j < m; j++) { const t = j / m, w = (j + 1) / m; fan(TL, [P(...at(p, t)), P(...at(q, t)), P(...at(q, w)), P(...at(p, w))], tileC, [1, 0.94, 0.86, 0.94][k], [[p * L / 1.5, t], [q * L / 1.5, t], [q * L / 1.5, w], [p * L / 1.5, w]]); }
          const e0 = at(p, 0), e1 = at(q, 0), dn = (e, h) => P(e[0], e[1] - h, e[2]); fan(Q, [dn(e0, 0.17), dn(e1, 0.17), dn(e1, 0), dn(e0, 0)], tim, 1.3); fan(Q, [dn(e1, 0.17), dn(e0, 0.17), P(...((v) => [v[0], y0 + 0.02, v[2]])(at(p, 0.95))), P(...((v) => [v[0], y0 + 0.02, v[2]])(at(q, 0.95)))], tim, 1.1);
          if (k === 0 && discs) for (let c = 0; c < 2; c++) { const v = at(p + (c + 0.5) / (n1 * 2), 0), y = v[1] - 0.03; fan(n, [0, 1, 2, 3, 4].map((g) => { const t = Math.PI * (0.5 + 2 * g / 5); return P(v[0] + Math.cos(t) * 0.085, y + Math.sin(t) * 0.085, v[2] - 0.025); }), shade(tileC, 0.75)); } }
        for (let j = 0; j <= 4; j++) rv.push(at(0, 1 - j / 4)); ribbon(Q, S, rv.map((v) => V(v[0], v[1] - 0.02, v[2])), 0.13, 0.13, C('#77766e'));   // 垂脊
        const tip = rv[4], pr = rv[3], g = [(tip[0] - pr[0]) * 0.55, (tip[2] - pr[2]) * 0.55]; spike(Q, S, tip[0], tip[1] + 0.05, -tip[2], g[0], 0.28, -g[1], 0.11, C('#8a8878'));
      }
    };
    roof([6.25, 13.55, 16.95, 26.4], [7.5, 12.3, 18.7, 24.9], 4.78, 5.4, 0.42, 0.05, true);
    bx(Q, 7.55, 12.25, 5.3, 6.05, 18.75, 23.1, tim, 'fblr'); for (const u of [7.75, 12.05]) { bx(Q, u - 0.09, u + 0.09, 5.38, 6.05, 18.56, 18.74, C('#7d1f1a'), 'flr'); blob(n, S, u, 5.5, -18.6, 0.16, C('#b58a6a'), 0.1); }
    pic(LS, S, cx + 0.28 - 0.86, cx + 0.28 + 0.86, 5.44, 5.96, -18.6, X.plaque, 1.25); bx(Q, cx + 0.28 - 0.9, cx + 0.28 + 0.9, 5.41, 5.99, 18.61, 18.7, C('#5a1d17'), 'lrtd');
    for (let i = 0; i < 16; i++) { const u = 7.9 + i * 0.27; if (Math.abs(u - cx - 0.28) > 1) bx(n, u - 0.02, u + 0.02, 5.5, 5.95, 18.71, 18.75, C('#7d2a22'), 'f'); }
    roof([6.95, 12.85, 17.9, 23.9], [8.2, 11.6, 20.5, 20.6], 6.02, 7.2, 0.46, 0.05);
    const R = [8.0, 8.5, 9.1, 9.9, 10.7, 11.3, 11.8].map((u) => [u, 7.15 + 0.3 * (Math.abs(u - 9.9) / 1.9) ** 2.6, -20.55]);
    ribbon(Q, S, R, 0.16, 0.24, C('#b9ab84'), { top: C('#c96a4a') }); for (let i = 0; i < 9; i++) blob(n, S, 8.5 + i * 0.35, 7.29 + 0.2 * (Math.abs(i - 4) / 4) ** 2.5, -20.45, 0.1, [C('#3f7a62'), gold, C('#b5402f')][i % 3], 0.08, 0.06);
    for (const s of [-1, 1]) { const e = s < 0 ? R[0] : R[6]; tube(Q, S, [[e[0], e[1] + 0.12, e[2]], [e[0] + s * 0.3, e[1] + 0.25, e[2]], [e[0] + s * 0.5, e[1] + 0.6, e[2]]], (t) => (t === 1 ? 0 : 0.1 - 0.05 * t), C('#b9ab84'), 4);
      const g = C('#4d8a6c'), at = (t) => [9.9 + s * (0.28 + t * 1.0), 7.47 + 0.13 * Math.sin(t * 8.6 + 1.2) * (1 - t * 0.3) + t * 0.1, -20.55], pt = Array.from({ length: 9 }, (_, i) => at(1 - i / 8)); tube(n, S, pt, (t) => (t === 0 ? 0 : 0.035 + 0.04 * t), g, 4);   // 脊上的兩條龍，頭朝中間的火珠
      const h = pt[8]; blob(n, S, h[0], h[1] + 0.05, h[2], 0.1, g); blob(n, S, h[0] - s * 0.1, h[1] + 0.03, h[2], 0.07, gold); for (const y of [0.1, 0.2]) spike(n, S, h[0] + s * 0.04, h[1] + 0.08, h[2], s * 0.16, y, 0.05, 0.025, gold); for (const i of [2, 4, 6]) spike(n, S, pt[i][0], pt[i][1] + 0.05, pt[i][2], s * 0.05, 0.12, 0, 0.03, C('#c0402e')); }
    blob(n, S, 9.9, 7.55, -20.55, 0.09, red);
  }

  // ================================================================ 左邊的舊店面和廚房
  function shop() {
    const holes = [{ x0: 1.15, x1: 2.3, y0: 4.05, y1: 5.25 }, { x0: 3.45, x1: 4.6, y0: 4.05, y1: 5.25 }], F = site.sub(-site.W / 2, site.D / 2 - 0.25);
    wall(A, F, 0, HL - 0.05, 2.95, 5.85, holes, old, { depth: 0.14, m: 0 }); for (const h of holes) { glazing(GP, F, h.x0, h.x1, h.y0, h.y1, -0.13, C('#8a8f92')); F.box(a, h.x0 - 0.07, h.x1 + 0.07, h.y0 - 0.1, h.y0, 0, 0.07, old, 'flrtd', 0); for (let i = 1; i < 6; i++) F.box(n, h.x0 + i * 0.19, h.x0 + i * 0.19 + 0.018, h.y0, h.y1, -0.05, -0.03, C('#6e7477'), 'f', 0); for (const y of [4.45, 4.85]) F.box(n, h.x0, h.x1, y, y + 0.02, -0.05, -0.03, C('#6e7477'), 'f', 0); F.box(n, (h.x0 + h.x1) / 2 - 0.03, (h.x0 + h.x1) / 2 + 0.03, h.y0, h.y1, -0.12, -0.02, C('#55595b'), 'flr', 0); }
    for (const [u, y, w, h] of [[0.5, 5.35, 0.7, 0.3], [2.7, 5.5, 0.5, 0.24], [4.95, 4.4, 0.6, 0.9], [2.75, 3.3, 0.5, 0.3]]) fan(a, [F.p(u, y, 0.012), F.p(u + w * 0.6, y - 0.08, 0.012), F.p(u + w, y + h * 0.4, 0.012), F.p(u + w * 0.7, y + h, 0.012), F.p(u + 0.1, y + h * 0.8, 0.012)], H('#b3b0a9', 1.3)); // 剝落的漆
    bx(A, 4.98, HL - 0.05, 0, 2.95, 0.05, 0.55, brown, 'flr'); bx(A, 4.98, HL - 0.05, 2.95, 5.85, 0.05, 0.25, old, 'flr'); bx(A, 0, 0.55, 0, 2.95, 0.05, 0.55, brown, 'flr'); bx(A, 0, 0.45, 2.95, 5.85, 0.05, 0.25, old, 'flr'); solid(4.98, WL, 0.05, 0.55);   // 兩邊的牆垛，下半截刷成棕色
    bx(A, 0.55, 4.98, 2.62, 2.95, 0.25, 0.5, old, 'fbd'); rod(a, P(0.25, 0.1, -0.05), P(0.25, 5.8, -0.05), 0.055, 0.055, white, { seg: 6 });
    // 遮雨棚：斜的鐵皮，正面是招牌
    { const q = (u, t) => P(u, 3.62 - t * 0.5, 0.05 - t * 1.15); fan(W2, [q(0.35, 1), q(4.95, 1), q(4.95, 0), q(0.35, 0)], C('#e9e4d2'), 1.1); pic(LS, S, 0.35, 4.95, 2.8, 3.12, 1.12, X.awn, 1.3); bx(Q, 0.35, 4.95, 2.8, 3.12, -1.115, -1.09, C('#5a1712'), 'blrd'); for (const u of [0.6, 4.7]) rod(n, P(u, 2.7, 0.2), P(u, 2.98, -1.0), 0.02, 0.02, black, { seg: 3 }); }
    // 店裡：左邊鐵拉門、中間爐台、右邊走道一路通到後面，再從旁邊的門進大棚
    const G5 = left(HL - 0.15, 10.6), gx = (d) => 10.6 - d, inn = H('#cfc9ba', 1.3);
    wall(A, G5, 0, 10.05, FL, 2.8, [{ x0: gx(10.1), x1: gx(8.5), y0: FL, y1: 2.4 }, { x0: gx(4.2), x1: gx(1.7), y0: 1.02, y1: 2.5 }], inn, { depth: 0, m: 0 }); fan(A, [P(0.15, FL, 0.3), P(0.15, FL, 10.6), P(0.15, 2.8, 10.6), P(0.15, 2.8, 0.3)], inn, 0.95); bx(A, 0.1, HL - 0.1, FL, 2.8, 10.6, 10.7, inn, 'f'); fan(A, [P(0.1, 2.8, 0.45), P(0.1, 2.8, 10.6), P(HL - 0.1, 2.8, 10.6), P(HL - 0.1, 2.8, 0.45)], H('#dcd8ce', 1.5));
    for (const d of [2.2, 5.4, 8.6]) bx(n, 2.2, 3.4, 2.72, 2.77, d, d + 0.07, LAMP, 'fbd');
    for (let i = 0; i < 9; i++) bx(n, 0.62 + i * 0.12, 0.66 + i * 0.12, FL, 2.6, 0.42 + (i % 2) * 0.05, 0.46 + (i % 2) * 0.05, C('#8d8f8c'), 'flr'); for (const y of [0.5, 1.4, 2.3]) bx(n, 0.6, 1.65, y, y + 0.05, 0.42, 0.5, C('#8d8f8c'), 'f');
    bx(A, 1.72, 3.55, 0, 0.72, 0.25, 0.42, brown, 'fblrt'); bx(A, 1.72, 3.55, 0.72, 0.77, 0.2, 0.47, H('#7ea093', 1.2), 'fblrtd');                                    // 門口的矮牆
    bx(Q, 1.3, 3.6, FL, 0.95, 1.25, 1.95, C('#6e3a22'), 'fblr'); bx(A, 1.25, 3.65, 0.95, 1.0, 1.2, 2.0, ss, 'fblrtd'); pic(ls, S, 2.0, 2.9, 0.35, 0.8, -1.24, art.bowl, 1.2);
    bx(n, 1.3, 1.36, 1.0, 2.15, 1.25, 1.31, ssD); bx(n, 3.54, 3.6, 1.0, 2.15, 1.25, 1.31, ssD); bx(n, 1.3, 3.6, 2.08, 2.14, 1.25, 1.31, ssD, 'fbd'); for (let i = 0; i < 6; i++) { const u = 1.55 + i * 0.36; fan(w2, Array.from({ length: 7 }, (_, k) => P(u + Math.cos(k / 7 * 6.28) * 0.14, 1.86 + Math.sin(k / 7 * 6.28) * 0.14, 1.24)), C(i % 2 ? '#4a4b4c' : '#6a5b4c')); }  // 掛著的鍋子
    for (let i = 0; i < 3; i++) plate(a, S, 1.8 + i * 0.6, 1.0, -1.6, 0.19, H('#dcdedd', 1.4), H(['#b5532b', '#e0a83c', '#5f9a3c'][i], 1.4), 0.09);
    bx(A, 0.18, 0.95, FL, 0.95, 2.6, 8.0, ssD, 'fbrt'); for (const [d, r, c] of [[3.2, 0.3, '#8d9294'], [4.2, 0.26, '#3b3c3e'], [5.3, 0.32, '#9aa0a2'], [6.6, 0.24, '#b13b2a']]) cyl(a, S, 0.56, -d, r, r, 0.95, 0.95 + r * 1.2, H(c, 1.3), { seg: 9, m: 0, top: true });
    bx(n, 0.16, 0.5, 1.75, 1.79, 2.6, 8.0, ssD, 'rtd'); for (let i = 0; i < 6; i++) can(a, S, 0.34, 1.79, -(2.9 + i * 0.86), 0.09, 0.2, H(['#d8362a', '#e9c23a', '#3f8f52', '#d8d4c8'][i % 4], 1.4), undefined, 6);
    bx(Q, 2.2, 3.4, FL, 0.9, 5.2, 6.8, C('#59402f'), 'fblrt'); tub(a, S, 2.6, 0.9, -5.7, 0.2, 0.22, H('#3f9a5a', 1.4)); basket(a, S, 3.0, 0.9, -6.3, 0.24, 0.12, H('#dfe3b2', 1.4), 5, { bits: 0 });
    seg(0.15, 0.25, 0.15, 10.6); seg(0.15, 10.6, HL, 10.6); seg(0, 0.25, 1.72, 0.45); solid(1.72, 3.55, 0.2, 0.47); solid(1.25, 3.65, 1.2, 2.0); solid(0.15, 0.95, 2.6, 8.0); solid(2.2, 3.4, 5.2, 6.8);
    solid(HL - 0.15, WL, 0.5, 8.5); solid(HL - 0.15, WL, 10.1, DP); bx(FLR, HL - 0.15, WL + 0.05, FL, FL + 0.006, 8.5, 10.1, H('#e9e6da', 1.35), 't');
    bx(n, HL - 0.6, HL - 0.16, FL, 1.2, 10.15, 10.55, H('#b98c5c', 1.3), 'fblrt');
  }

  // ================================================================ 攤位、桌椅
  function furniture() {
    seg(WR, 0.2, WR, DP); seg(WL, DP - 0.6, WR, DP - 0.6); seg(0, DP, 15.95, DP); solid(WL, WL + 0.45, 1.6, 4.3); solid(WL, WL + 0.45, 11.5, 13.7);
    // 叻沙攤：一長條不鏽鋼檯面（u 13.0～13.9、d 5.8～12.4），靠街那一頭是玻璃櫃，中間立著綠底的招牌和菜單
    const u0 = 13.0, u1 = 13.9; bx(A, u0, u1, FL + 0.08, 0.93, 5.8, 12.4, H('#8b9294', 1.15), 'fblr'); bx(A, u0 - 0.05, u1 + 0.05, 0.93, 0.99, 5.75, 12.45, ss, 'fblrtd'); solid(u0 - 0.05, u1 + 0.05, 5.75, 12.45);
    for (const d of [7.4, 9.1, 10.8]) bx(n, u0 - 0.008, u0, FL + 0.1, 0.92, d, d + 0.025, ssD, 'l'); fan(a, [P(u0 - 0.012, 0.45, 7.0), P(u0 - 0.012, 0.45, 6.2), P(u0 - 0.012, 0.85, 6.2), P(u0 - 0.012, 0.85, 7.0)].reverse(), H('#e9ebe4', 1.5));
    for (const [d0, d1] of [[5.95, 7.35], [7.9, 8.9]]) { // 玻璃櫃：框、斜的前玻璃、裡面一盤一盤的菜
      for (const d of [d0, d1]) { rod(n, P(u0 + 0.05, 0.99, d), P(u0 + 0.28, 1.62, d), 0.016, 0.016, ss, { seg: 4 }); rod(n, P(u1 - 0.1, 0.99, d), P(u1 - 0.1, 1.62, d), 0.016, 0.016, ss, { seg: 4 }); } bx(a, u0 + 0.26, u1 - 0.08, 1.62, 1.66, d0 - 0.02, d1 + 0.02, ss, 'fblrtd'); bx(a, u0 + 0.12, u1 - 0.12, 1.28, 1.3, d0, d1, ss, 'fblrtd');
      const cg = site.N('canopy'), g = C('#dfeef0'); fan(cg, [P(u0 + 0.05, 0.99, d1), P(u0 + 0.05, 0.99, d0), P(u0 + 0.28, 1.62, d0), P(u0 + 0.28, 1.62, d1)], g, 0.5);
      const m = Math.round((d1 - d0) / 0.34); for (let i = 0; i < m; i++) for (const y of [1.0, 1.3]) { const d = d0 + (i + 0.5) * (d1 - d0) / m, c = ['#e0a83c', '#c4532a', '#f0e6c8', '#6fa446', '#8a4a22', '#e8c79a'][(i * 2 + (y > 1.2 ? 1 : 0)) % 6]; bx(a, u0 + 0.3, u1 - 0.2, y, y + 0.04, d - 0.14, d + 0.14, ss, 'fblrt'); blob(a, S, u0 + 0.54, y + 0.06, -d, 0.2, H(c, 1.45), 0.07, 0.12); } }
    for (const d of [9.35, 10.75]) bx(n, u0 + 0.04, u0 + 0.09, 0.99, 2.75, d - 0.025, d + 0.025, ss, 'fblr'); { const G = left(u0 + 0.02, 10.75), B = right(u0 + 0.1, 9.35); pic(LS, G, 0, 1.4, 2.12, 2.75, 0.0, X.laksa, 1.35); pic(LS, B, 0, 1.4, 2.12, 2.75, 0.0, X.laksa, 1.2); pic(LS, G, 0.02, 1.38, 1.05, 2.1, 0.0, X.menu, 1.3); fan(A, [B.p(0.02, 1.05, 0), B.p(1.38, 1.05, 0), B.p(1.38, 2.1, 0), B.p(0.02, 2.1, 0)], H('#5a2a1c')); }
    { const G = S; bx(n, u0 + 0.05, u1, 2.02, 2.06, 5.96, 6.02, ss, 'fblrtd'); for (const u of [u0 + 0.08, u1 - 0.04]) rod(n, P(u, 1.62, 5.99), P(u, 2.6, 5.99), 0.016, 0.016, ss, { seg: 4 }); pic(LS, G, u0 + 0.02, u1 + 0.04, 2.08, 2.6, -5.94, X.laksa, 1.35); pic(LS, site.sub(-site.W / 2 + u1 + 0.06, site.D / 2 - 6.03, 2), 0.02, 1.04, 2.08, 2.6, 0, X.laksa, 1.1); }
    tub(a, S, 13.45, 0.99, -11.3, 0.24, 0.16, H('#9ac42a', 1.5)); tub(a, S, 13.45, 0.99, -11.95, 0.2, 0.14, H('#9ac42a', 1.5)); cyl(a, S, 13.5, -9.6, 0.2, 0.2, 0.99, 1.35, ss, { seg: 9, m: 0, top: true }); cyl(a, S, 13.5, -10.2, 0.2, 0.2, 0.99, 1.3, ssD, { seg: 9, m: 0, top: true });
    // 攤子後面靠牆：水槽、冰箱、瓦斯桶
    bx(A, 15.0, WR - 0.02, FL, 0.92, 5.2, 11.8, ssD, 'fbl'); bx(A, 14.97, WR, 0.92, 0.97, 5.15, 11.85, ss, 'fblt'); solid(14.97, WR, 5.15, 11.85); for (let i = 0; i < 5; i++) stack(a, S, 15.3, 0.97, -(5.6 + i * 0.9), 0.13, 0.12 + 0.07 * (i % 3), H(i % 3 ? '#e8e6df' : '#d9a23a', 1.45));
    bx(A, 15.0, WR - 0.03, FL, 1.95, 12.2, 13.0, H('#dfe3e4', 1.4), 'fblrt'); solid(15.0, WR, 12.2, 13.0); bx(n, 14.985, 15.0, 1.25, 1.27, 12.22, 12.98, ssD, 'l');
    gas(a, S, 14.62, -3.9, H('#d3271d', 1.35), 1.15); gas(a, S, 15.05, -3.75, H('#d3271d', 1.35), 1.15); solid(14.4, 15.3, 3.5, 4.15); bx(A, 14.6, WR - 0.05, 0.8, 0.86, 2.6, 3.3, ss, 'fblrtd'); for (const u of [14.65, 15.55]) for (const d of [2.66, 3.24]) rod(n, P(u, FL, d), P(u, 0.8, d), 0.018, 0.018, ssD, { seg: 3 }); tub(a, S, 14.95, FL, -2.95, 0.19, 0.36, white); tub(a, S, 15.35, FL, -2.95, 0.17, 0.32, H('#c23a2c', 1.4)); solid(14.55, WR, 2.55, 3.35);
    // 戲台右邊的走道底：疊起來的凳子、塑膠籃
    for (let i = 0; i < 3; i++) redStool(a, S, 14.9, -25.6, 0.1 * i, H('#c8261f', 1.5), FL + i * 0.1, 0.45); post(14.9, 25.6, 0.25); crate(a, S, 13.5, 14.1, FL, FL + 0.34, -27.2, -26.7, H('#2f74c8', 1.4)); crate(a, S, 13.5, 14.1, FL + 0.35, FL + 0.69, -27.2, -26.7, H('#3f9a5a', 1.4)); solid(13.5, 14.1, 26.7, 27.2);

    const seatC = H('#2f2a28', 1.25), top = H('#d9b57c', 1.4), chair = (u, d, g) => { // 深色塑膠椅：每支腳兩片
      const G = turn(S, u, -d, g), p = (x, y, z) => G.p(x, FL + y, z); G.box(w2, -0.21, 0.21, FL + 0.42, FL + 0.46, -0.2, 0.21, seatC, 'flrt', 0);
      fan(w2, [p(-0.2, 0.52, -0.21), p(0.2, 0.52, -0.21), p(0.18, 0.86, -0.27), p(-0.18, 0.86, -0.27)], seatC, 1.15); for (const s of [-1, 1]) for (const z of [-0.19, 0.19]) { const x = s * 0.19, h = z < 0 ? 0.54 : 0.42; fan(w2, [p(x - 0.025, 0, z * 1.15), p(x + 0.025, 0, z * 1.15), p(x + 0.025, h, z), p(x - 0.025, h, z)], seatC); fan(w2, [p(x, 0, z * 1.15 - 0.025), p(x, 0, z * 1.15 + 0.025), p(x, h, z + 0.025), p(x, h, z - 0.025)], seatC, 0.85); } post(u, d, 0.2); };
    const setting = (u, d, i) => { // 桌上：一碗麵、一杯茶、辣椒醬
      const y = FL + 0.74; if (i % 3 !== 1) { cyl(a, S, u - 0.14, -(d + 0.1), 0.05, 0.11, y, y + 0.06, white, { seg: 7, m: 0 }); fan(a, Array.from({ length: 7 }, (_, k) => P(u - 0.14 + Math.cos(k * 0.898) * 0.1, y + 0.05, d + 0.1 + Math.sin(k * 0.898) * 0.1)), H(i % 2 ? '#c9692c' : '#d9a24a', 1.4)); } else bx(a, u + 0.08, u + 0.15, y, y + 0.14, d - 0.04, d + 0.03, H('#b8652a', 1.4));
      bx(a, u, u + 0.05, y, y + 0.17, d - 0.15, d - 0.1, H(i % 2 ? '#c8261f' : '#3a7a3a', 1.4)); };
    const round = (u, d, angs, i) => { can(a, S, u, FL + 0.7, -d, 0.47, 0.04, shade(top, 0.85), top, 12); cyl(a, S, u, -d, 0.035, 0.035, FL, FL + 0.7, INK, { seg: 5, m: 0 }); for (const s of [0, 1]) bx(a, u - (s ? 0.3 : 0.03), u + (s ? 0.3 : 0.03), FL, FL + 0.04, d - (s ? 0.03 : 0.3), d + (s ? 0.03 : 0.3), INK, 'fblrt'); setting(u, d, i); post(u, d, 0.47); for (const g of angs) chair(u + Math.sin(g) * 0.72, d - Math.cos(g) * 0.72, g + Math.PI + (rnd(i, g) - 0.5) * 0.3); };
    const long = (u, d, w, cs, i) => { bx(a, u - w / 2, u + w / 2, FL + 0.7, FL + 0.74, d - 0.36, d + 0.36, top, 'fblrtd'); for (const s of [-1, 1]) for (const e of [-1, 1]) bx(a, u + s * (w / 2 - 0.15) - 0.02, u + s * (w / 2 - 0.15) + 0.02, FL, FL + 0.7, d + e * 0.28 - 0.02, d + e * 0.28 + 0.02, INK, 'fblr'); setting(u - 0.5, d, i); setting(u + 0.6, d, i + 1); solid(u - w / 2, u + w / 2, d - 0.36, d + 0.36); for (const [x, s] of cs) chair(u + x, d + s * 0.62, s > 0 ? 0 + (rnd(i, x) - 0.5) * 0.25 : Math.PI + (rnd(i, x) - 0.5) * 0.25); };
    const q = Math.PI / 2;
    round(8.0, 1.75, [q, -q * 1.1, Math.PI], 0); round(10.6, 1.6, [q * 0.8, Math.PI * 0.9], 1); round(13.6, 1.65, [-q, Math.PI * 1.1, 0.3], 2);
    long(8.15, 4.6, 2.1, [[-0.7, 1], [0.1, 1], [-0.6, -1], [0.5, -1]], 3); long(10.95, 4.75, 1.9, [[-0.6, 1], [0.5, 1], [-0.2, -1]], 5);
    round(7.95, 7.3, [q, 0, Math.PI], 4); round(10.75, 7.4, [-q, 0.2, Math.PI], 6); round(8.05, 9.95, [q, Math.PI, 0.1], 7); round(10.8, 10.1, [-q, Math.PI * 0.95], 8);
    round(8.0, 12.7, [q, 0, Math.PI * 1.1], 9); round(10.7, 12.8, [-q, 0, Math.PI], 10); long(8.2, 15.4, 2.2, [[-0.6, 1], [0.5, 1], [-0.2, -1]], 11); long(11.1, 15.4, 2.1, [[-0.5, 1], [0.4, -1]], 13);
  }
}

// ---------------------------------------------------------------- 自己畫的圖：橫樑彩繪、竹簾、招牌
function sheet(kit) {
  const cjk = '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "PingFang TC", serif', hei = '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif', cond = '"Barlow Condensed", "Arial Narrow", sans-serif';
  const poly = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); }, R = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, O = (g, c, x, y, r, s = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, s, 0, 0, 7); g.fill(); };
  const txt = (g, t, x, y, px, c, font, wt = 700, max = 1e4) => { g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let s = px; s > 6; s--) { g.font = `${wt} ${s}px ${font}`; if (g.measureText(t).width <= max) break; } g.fillText(t, x, y); };
  const bowl = (g, x, y, r, soup) => { O(g, '#e9e4d8', x, y, r, r * 0.8); O(g, soup, x, y - r * 0.05, r * 0.82, r * 0.62); g.strokeStyle = '#f3dc9a'; g.lineWidth = Math.max(1, r * 0.1); for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x - r * 0.1, y + r * 0.1, r * (0.15 + i * 0.13), i, i + 3.4); g.stroke(); } O(g, '#e07a4a', x + r * 0.3, y - r * 0.25, r * 0.2, r * 0.13); O(g, '#4f9a3f', x - r * 0.35, y - r * 0.25, r * 0.15, r * 0.1); };
  // 橫樑：中間尖頭的淺木色匾寫字，兩邊是菱格花、藍色束帶、赭色長圓框（自己排的圖案）
  const beam = kit.art(1000, 62, (g, W, Hh) => {
    const m = Hh / 2; R(g, '#26343c', 0, 0, W, Hh);
    const diamond = (x, w, a, b) => { poly(g, '#e6cfa8', [x - w, m], [x, 2], [x + w, m], [x, Hh - 2]); poly(g, a, [x - w * 0.86, m], [x, 6], [x + w * 0.86, m], [x, Hh - 6]); for (let i = 0; i < 8; i++) { const t = i * 0.785; O(g, b, x + Math.cos(t) * 13, m + Math.sin(t) * 11, 6, 5); } O(g, '#f1d9a6', x, m, 9, 8); O(g, '#5a1c1a', x, m, 4, 4); for (const s of [-1, 1]) for (const t of [-1, 1]) { O(g, '#d9917a', x + s * w * 0.78, m + t * m * 0.72, 9, 5); O(g, '#e8c06a', x + s * w * 0.78, m + t * m * 0.72, 3); } };
    const band = (x, w) => { R(g, '#e6cfa8', x - w / 2, 0, w, Hh); R(g, '#2f63a6', x - w / 2 + 5, 0, w - 10, Hh); R(g, '#7fb0d8', x - 2, 0, 4, Hh); R(g, '#b5452f', x - w / 2, 0, 3, Hh); R(g, '#b5452f', x + w / 2 - 3, 0, 3, Hh); };
    const oval = (x, w) => { R(g, '#c49a3a', x - w, 4, w * 2, Hh - 8); for (const s of [-1, 1]) { O(g, '#d99b86', x + s * w, m, 22, m - 3); O(g, '#8c2f2a', x + s * w, m, 13, m * 0.45); O(g, '#e6cfa8', x + s * w, m, 7, m * 0.22); } g.lineWidth = 3; g.strokeStyle = '#5a1c1a'; g.strokeRect(x - w * 0.72, 10, w * 1.44, Hh - 20); O(g, '#e2b7a0', x, m, w * 0.55, m * 0.4); O(g, '#a8453a', x, m, w * 0.42, m * 0.2); };
    for (const s of [-1, 1]) { const X = (v) => W / 2 + s * v; diamond(X(465), 34, '#b5452f', '#e9b24a'); band(X(415), 26); diamond(X(362), 42, '#2f63a6', '#d99b4a'); oval(X(258), 48); poly(g, '#2c7f8c', [X(122), 0], [X(186), 0], [X(204), m], [X(186), Hh], [X(122), Hh]); for (let i = 0; i < 9; i++) O(g, i % 2 ? '#1c4f6e' : '#8fc4bc', X(140 + (i * 7) % 52), 8 + (i * 13) % 46, 8, 6); }
    poly(g, '#8c2f2a', [W / 2 - 150, m], [W / 2 - 118, 0], [W / 2 + 118, 0], [W / 2 + 150, m], [W / 2 + 118, Hh], [W / 2 - 118, Hh]); poly(g, '#dcb482', [W / 2 - 142, m], [W / 2 - 114, 4], [W / 2 + 114, 4], [W / 2 + 142, m], [W / 2 + 114, Hh - 4], [W / 2 - 114, Hh - 4]);
    [...'臺春陽'].forEach((c, i) => txt(g, c, W / 2 + (i - 1) * 66, m + 2, 44, '#7a1f1c', cjk, 900)); R(g, '#7a2a20', 0, 0, W, 2); R(g, '#7a2a20', 0, Hh - 2, W, 2);
  });
  // 四片竹簾：第一片是公會的名字，後三片是太陽和一碗熱騰騰的麵（自己畫的）
  const blind = kit.art(868, 150, (g, W, Hh) => {
    const w = W / 4; R(g, '#e9eaec', 0, 0, W, Hh); O(g, '#f3cf52', w * 2, Hh * 1.02, w * 0.86, Hh * 0.72); O(g, '#f7dd7e', w * 2, Hh * 1.02, w * 0.68, Hh * 0.54);
    O(g, '#ffffffaa', w * 1.86, Hh * 0.4, 10, 20); O(g, '#ffffffaa', w * 2.12, Hh * 0.34, 9, 22); poly(g, '#cf3a26', [w * 1.5, Hh * 0.6], [w * 2.5, Hh * 0.6], [w * 2.28, Hh], [w * 1.72, Hh]); R(g, '#e9b24a', w * 1.5, Hh * 0.6, w, 7); g.strokeStyle = '#f7ecca'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w * (1.66 + i * 0.136), Hh * 0.6, 15, Math.PI, 0); g.stroke(); }
    txt(g, '古晋潮州公会', w * 0.5, Hh * 0.26, 34, '#2f8f6a', hei, 900, w * 0.86); txt(g, 'PERSATUAN TEOCHEW KUCHING', w * 0.5, Hh * 0.46, 17, '#2b4a44', cond, 700, w * 0.9); txt(g, '老爺宮口', w * 0.5, Hh * 0.76, 34, '#c23a2a', cjk, 900, w * 0.8);
    txt(g, 'LAU YA KENG', w * 3.5, Hh * 0.56, 38, '#2f8f6a', cond, 700, w * 0.86); txt(g, 'LAKSA · KOLO MEE · SATAY', w * 3.5, Hh * 0.79, 19, '#c23a2a', cond, 700, w * 0.88);
    for (let y = 0; y < Hh; y += 3) R(g, 'rgba(70,74,84,0.2)', 0, y, W, 1); for (let i = 0; i < 4; i++) for (const t of [0.2, 0.5, 0.8]) R(g, 'rgba(60,60,60,0.25)', w * (i + t), 0, 1.5, Hh);
  });
  // 其他招牌擠在同一條
  const cells = {}, W0 = 1360, H0 = 112, put = [], add = (k, x, y, w, h, f) => { cells[k] = [x, y, w, h]; put.push([x, y, w, h, f]); };
  add('laksa', 0, 0, 160, 76, (g, w, h) => { R(g, '#137a3e', 0, 0, w, h); R(g, '#f4efe0', 0, 0, w, 3); txt(g, '叻沙', w * 0.5, h * 0.33, 38, '#f0572a', hei, 900); txt(g, 'LAKSA', w * 0.5, h * 0.76, 32, '#fdf6e6', cond, 700); });
  add('safe', 0, 78, 100, 32, (g, w, h) => { R(g, '#c8241b', 0, 0, w, h); g.strokeStyle = '#eab84a'; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4); O(g, '#eab84a', 12, h / 2, 6); O(g, '#eab84a', w - 12, h / 2, 6); txt(g, '安平入出', w / 2, h / 2 + 1, 18, '#f7e9b0', cjk, 900); });
  add('out', 102, 78, 58, 32, (g, w, h) => { R(g, '#1c1412', 0, 0, w, h); txt(g, '將出', w / 2, h / 2 + 1, 22, '#e2b34a', cjk, 900); });
  add('menu', 162, 0, 150, 110, (g, w, h) => { R(g, '#3a1a14', 0, 0, w, h); O(g, '#c8241b', 16, 14, 9); txt(g, 'SARAWAK LAKSA', w * 0.56, 14, 22, '#f7efdc', cond, 700); R(g, '#8fb53a', 40, 25, 90, 4); for (let j = 0; j < 2; j++) for (let i = 0; i < 4; i++) { bowl(g, 21 + i * 36, 45 + j * 34, 13, ['#c8622a', '#d98a3a', '#b5452a', '#e0a24a'][(i + j) % 4]); R(g, '#d8412a', 12 + i * 36, 58 + j * 34, 18, 3); } for (let i = 0; i < 4; i++) R(g, '#cdbf9f', 10 + i * 36, 97, 24, 7); });
  add('kolo', 314, 0, 250, 52, (g, w, h) => { R(g, '#a3201a', 0, 0, w, h); g.strokeStyle = '#eab84a'; g.lineWidth = 3; g.strokeRect(3, 3, w - 6, h - 6); txt(g, 'KOLO MEE', w * 0.3, h * 0.54, 36, '#fdf1cf', cond, 700, w * 0.46); txt(g, '哥羅面', w * 0.76, h * 0.53, 31, '#f6cf4a', hei, 900, w * 0.38); });
  add('jus', 314, 54, 250, 56, (g, w, h) => { R(g, '#1f8a4a', 0, 0, w, h); for (const [x, c] of [[24, '#f29a1f'], [w - 24, '#e2382c'], [w - 48, '#f3d02c']]) { O(g, c, x, h / 2, 13); O(g, '#ffffff66', x - 4, h / 2 - 4, 4); } txt(g, 'JUS', w * 0.3, h * 0.54, 38, '#fdf6e6', cond, 700); txt(g, '果汁', w * 0.56, h * 0.53, 32, '#fdf1a8', hei, 900); });
  add('eat', 566, 0, 200, 78, (g, w, h) => { // 橫著存的直布條（貼的時候順時針轉）
    g.translate(0, h); g.rotate(-Math.PI / 2); const a = h, b = w; R(g, '#ecdfbf', 0, 0, a, b); [...'吃在阳春台'].forEach((c, i) => txt(g, c, 20 + (i % 2) * 5, 22 + i * 33, 28, '#2b1a14', cjk, 900)); for (let i = 0; i < 5; i++) { bowl(g, a - 18, 20 + i * 36, 14, ['#8a3b1c', '#b5652a', '#5f8f3a', '#c8622a', '#8a4a22'][i]); R(g, '#8a7a5a', a - 34, 36 + i * 36, 26, 2); } R(g, '#b5301f', 0, 0, a, 4); R(g, '#b5301f', 0, b - 4, a, 4); });
  add('plaque', 566, 80, 110, 32, (g, w, h) => { R(g, '#4a1c16', 0, 0, w, h); g.strokeStyle = '#a8782c'; g.lineWidth = 2; g.strokeRect(2, 2, w - 4, h - 4); [...'臺春陽'].forEach((c, i) => txt(g, c, w * (0.24 + i * 0.26), h / 2 + 1, 22, '#eab84a', cjk, 900)); });
  add('into', 678, 80, 58, 32, (g, w, h) => { R(g, '#1c1412', 0, 0, w, h); txt(g, '入相', w / 2, h / 2 + 1, 22, '#e2b34a', cjk, 900); });
  add('spring', 738, 80, 58, 32, (g, w, h) => { R(g, '#1c1412', 0, 0, w, h); txt(g, '春陽', w / 2, h / 2 + 1, 23, '#d9b257', cjk, 900); });
  add('screen', 798, 0, 100, 110, (g, w, h) => { R(g, '#5a1c17', 0, 0, w, h); g.strokeStyle = '#c9963a'; g.lineWidth = 3; g.strokeRect(4, 4, w - 8, h - 8); O(g, '#d8a23a', w / 2, 36, 20); O(g, '#a8321f', w / 2, 36, 15); g.strokeStyle = '#e6bd5a'; g.lineWidth = 2.5; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(20 + i * 15, 74 + (i % 2) * 5, 9, i, i + 4); g.stroke(); } R(g, '#2f6f8a', 8, 88, w - 16, 14); R(g, '#e8dcc0', 8, 92, w - 16, 2); });
  add('verse', 768, 0, 28, 78, (g, w, h) => { R(g, '#1a1210', 0, 0, w, h); for (let y = 0; y < 7; y++) { g.strokeStyle = '#d9a53a'; g.lineWidth = 1.6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(8, 6 + y * 11 + i * 2.6); g.lineTo(20 - (i % 2) * 3, 5 + y * 11 + i * 2.6); g.stroke(); } g.beginPath(); g.moveTo(14, 4 + y * 11); g.lineTo(12 + (y % 3) * 2, 13 + y * 11); g.stroke(); } });
  add('awn', 900, 0, 460, 32, (g, w, h) => { R(g, '#a3201a', 0, 0, w, h); R(g, '#eab84a', 0, 0, w, 2); R(g, '#eab84a', 0, h - 2, w, 2); txt(g, 'KOLO MEE', w * 0.3, h * 0.55, 25, '#fdf1cf', cond, 700); txt(g, '哥羅面', w * 0.55, h * 0.54, 22, '#f6cf4a', hei, 900); txt(g, 'KOPI · TEH', w * 0.8, h * 0.55, 21, '#fdf1cf', cond, 700); });
  add('ribs', 900, 36, 200, 30, (g, w, h) => { R(g, '#cfcfcb', 0, 0, w, h); for (let x = 0; x < w; x += 4) { R(g, '#9d9d99', x, 0, 1.4, h); R(g, '#e4e4e0', x + 2, 0, 1, h); } for (let i = 0; i < 26; i++) R(g, 'rgba(90,70,55,0.12)', (i * 37) % w, 0, 3 + (i % 4) * 3, h); });
  add('ceil', 1104, 36, 130, 60, (g, w, h) => { R(g, '#e9e4d8', 0, 0, w, h); for (let i = 0; i < 16; i++) O(g, 'rgba(120,95,60,0.05)', (i * 47) % w, (i * 29) % h, 8 + i % 5 * 3, 5); for (let x = 0; x < w; x += 20) R(g, 'rgba(110,100,85,0.45)', x, 0, 1, h); for (let y = 0; y < h; y += 12) R(g, 'rgba(110,100,85,0.35)', 0, y, w, 1); });
  const U = kit.art(W0, H0, (g) => { for (const [x, y, w, h, f] of put) { g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); f(g, w, h); g.restore(); } });
  const out = { beam, blind }; for (const k in cells) { const [x, y, w, h] = cells[k], u = (v) => U[0] + (U[2] - U[0]) * v / W0, v = (t) => U[3] - (U[3] - U[1]) * t / H0; out[k] = [u(x + 0.6), v(y + h - 0.6), u(x + w - 0.6), v(y + 0.6)]; }
  return out;
}
