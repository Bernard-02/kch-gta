// 浮羅岸路頭、貓柱旁邊的一整排店屋（Jalan Padungan 北側、Jalan Chan Chin Ann 轉角，OSM #97918）。從西往東：
// Kapit Hotel 加帛旅社（四層：淺灰牆、綠色粗糙牆面、深灰樓板帶、一條條棕色橫木條、直立的鐵架招牌、斜切轉角上的金字、頂樓白綠相間的直條板）→
// 兩間橘褐色三層高的老店 → 麵新茶室 Mee Sin Cafe（二層）→ 亞歷山大公司 Alexander Company（紅褐直柱、淺藍板）→ 建興公司 Kien Hin Co.（奶黃、紅簷）→
// 福州驛站 Foochow Estay Cafe（灰褐二層、白色小格窗、樓下綠色捲簾）→ 文雅軒 Boonia Frame Gallery（奶白三層、頂樓露台、褐紅色大屋簷）。北面是後巷。
// 東邊再過去是另一棟（#3027，js/lm/hotlink_corner.js）：Boonia 的東牆是共用的牆，只有高出隔壁屋頂的那一截看得到；騎樓一路通過去。
// 參考：/home/claude/refs/abell/ab_97918_*.jpg（2026-02、2024-09）、user4_column.png；福州驛站、Boonia 照 /home/claude/refs/v33/（user_padungan.png 是使用者自己截的，2026-02）。沒看清楚的店名留空；咖啡店的圓形標誌、機油廠牌都不畫，只寫店名；外送平台的廣告不照抄。
import { C, LIME, paint, shade, wall, row, shutters, panel, cyl, disc, fan, rod, PARTS, partUV, Frame } from '../lmkit.js';
import { rowKit, STROKES } from './busasia_row.js';

const GOLD = { // 轉角的四個金字：每一筆 [x0, y0, x1, y1]，10 × 10
  加: [[.5, 7.2, 4.7, 7.2], [4.7, 7.2, 4.2, 1], [4.2, 1, 3, 1.7], [2.7, 9.6, 2.3, 4.6], [2.3, 4.6, .4, .7], [6, 7.3, 6, 1.1], [6, 7, 9.3, 7], [9.3, 7.3, 9.3, 1.1], [6, 2, 9.3, 2]],
  帛: [[5, 10, 4.1, 8.7], [2.2, 8.5, 2.2, 4.9], [2.2, 8.5, 7.8, 8.5], [7.8, 8.5, 7.8, 4.9], [2.2, 6.8, 7.8, 6.8], [2.2, 5.1, 7.8, 5.1], [1, 3.7, 9, 3.7], [1.2, 3.7, 1.2, .8], [8.8, 3.7, 8.8, .9], [8.8, .9, 7.7, 1.3], [5, 4.9, 5, -.5]],
  旅: [[2.4, 9.9, 3, 8.7], [.4, 8, 4.9, 8], [2.3, 8, 2.1, 5], [2.1, 5, .4, .5], [2.2, 5.6, 4.3, 5.6], [4.3, 5.6, 3.9, .9], [3.9, .9, 2.8, 1.4], [6.6, 9.9, 5.3, 7.2], [6.2, 8.4, 9.7, 8.4], [8.9, 7, 6.1, 5.9], [6.4, 6.2, 6.4, .8], [6.4, .8, 7.6, 1.8], [7.6, 5.9, 8.2, 3.4], [8.2, 3.4, 9.9, .5], [9.3, 5, 7.7, 3.5]],
  社: [[2.2, 9.8, 3, 8.6], [.5, 7.6, 4.2, 7.6], [4.2, 7.6, .3, 3.5], [2.5, 5.6, 2.5, .2], [2.8, 5, 4.3, 3.6], [4.9, 5.9, 9.5, 5.9], [7.2, 9.4, 7.2, 1], [4.4, 1, 9.9, 1]],
};

// 福州驛站的立體字（10 × 10 的格子，y 向上）
const EST = {
  福: { w: 10, s: [[2.1, 9.9, 2.9, 8.7], [.5, 7.8, 4.2, 7.8], [4.2, 7.8, .3, 3.5], [2.4, 5.7, 2.4, -.1], [2.8, 5, 4.2, 3.7], [5, 9.4, 9.8, 9.4], [5.7, 8.1, 9.1, 8.1], [5.7, 6.1, 9.1, 6.1], [5.7, 8.1, 5.7, 6.1], [9.1, 8.1, 9.1, 6.1], [5.2, 4.9, 9.6, 4.9], [5.2, 2.5, 9.6, 2.5], [5.2, .2, 9.6, .2], [5.2, 4.9, 5.2, .2], [9.6, 4.9, 9.6, .2], [7.4, 4.9, 7.4, .2]] },
  州: { w: 10, s: [[1.2, 6.9, .5, 4.5], [2.5, 9.6, 2.4, 4], [2.4, 4, .8, .1], [3.7, 6.9, 4.4, 5], [5.3, 9.4, 5.3, .8], [6.7, 6.9, 7.4, 5], [8.8, 9.8, 8.8, 0]] },
  驛: { w: 10, s: [[.9, 9.6, 4.4, 9.6], [.9, 9.6, .9, 4.3], [2.6, 9.6, 2.6, 4.3], [.9, 7.9, 4.3, 7.9], [.9, 6.1, 4.3, 6.1], [.9, 4.3, 4.6, 4.3], [4.6, 4.3, 4.2, .5], [4.2, .5, 3.3, 1], [.6, 3, .2, .9], [1.6, 2.8, 1.8, 1.4], [2.7, 2.8, 3, 1.6], [5.4, 9.6, 9.8, 9.6], [5.4, 7.5, 9.8, 7.5], [5.4, 9.6, 5.4, 7.5], [9.8, 9.6, 9.8, 7.5], [6.9, 9.6, 6.9, 7.5], [8.3, 9.6, 8.3, 7.5], [5.9, 6.1, 9.4, 6.1], [7.6, 7, 7.6, 4.8], [5.1, 4.7, 9.9, 4.7], [6.4, 4.4, 6.9, 3.4], [8.8, 4.4, 8.2, 3.4], [5.4, 3.1, 9.8, 3.1], [5.9, 1.6, 9.3, 1.6], [7.6, 3.1, 7.6, -.4]] },
  站: { w: 10, s: [[2.1, 9.9, 2.7, 8.5], [.4, 7.6, 4.4, 7.6], [1.3, 6.3, 1.9, 3.1], [3.7, 6.3, 2.9, 2.5], [.2, 1.1, 4.6, 2], [7.1, 9.8, 7.1, 4.9], [7.1, 7.5, 9.8, 7.5], [5.3, 4.8, 9.5, 4.8], [5.3, .3, 9.5, .3], [5.3, 4.8, 5.3, .3], [9.5, 4.8, 9.5, .3]] },
  F: { w: 5, s: [[0, 0, 0, 10], [0, 10, 5, 10], [0, 5.2, 4.3, 5.2]] },
  C: { w: 6, s: [[6, 8.2, 4.4, 10], [4.4, 10, 1.8, 10], [1.8, 10, 0, 7.8], [0, 7.8, 0, 2.2], [0, 2.2, 1.8, 0], [1.8, 0, 4.4, 0], [4.4, 0, 6, 1.8]] },
};
// 店名「文雅軒」，招牌是從右邊往左邊寫的，所以由左到右是「軒 雅 文」（使用者 2026-12-28 更正；第 33 版把左邊的行書「軒」看成「好」）。自己寫的毛筆字：每一筆是一串點 [x, y]，10 × 10、y 向上；最後兩個數是起筆、收筆的粗細
const INK = [
  [[[2.6, 10], [2.8, 7]], 1.1, 1], [[[.1, 8.1], [2.6, 8.5], [5.1, 7.9]], .7, 1.2], [[[1.8, 7.2], [1.4, 4.8], [2, 3.3]], .9, .7], [[[1.8, 6.2], [4.7, 6.4]], .6, .7], [[[2, 4.6], [4.6, 5]], .6, .7], [[[4.7, 6.6], [4.8, 1.5], [3.5, .4]], 1.1, .4], [[[3.2, 7], [3.1, 2.4]], .8, .7], [[[1.4, 1.5], [2.8, 2.5], [4.6, 2.5]], .5, .7], [[[5.7, 9], [7.4, 9.4], [9, 8.4], [7.8, 6.7]], .7, .4], [[[5.8, 4.3], [9.7, 5.3]], .8, 1.2], [[[8.1, 6.8], [8.5, 4], [8.2, .7]], .8, 1.1],
  [[[10.9, 9.3], [14.6, 9.6]], .8, .9], [[[12, 9.2], [11.5, 6.5], [14.9, 6.8]], .8, .8], [[[13.5, 9.3], [13.6, .5], [12.4, 1.3]], 1.1, .3], [[[13.3, 6.3], [10.4, 1.7]], .9, .2], [[[16.7, 9.9], [14.9, 5.9]], 1, .3], [[[15.9, 7.7], [15.9, -.1]], .9, .8], [[[17.7, 10], [18.3, 8.7]], .7, 1], [[[15.9, 7.7], [19.7, 8.1]], .7, .9], [[[15.9, 5.5], [19.3, 5.8]], .6, .7], [[[15.9, 3.3], [19.3, 3.6]], .6, .7], [[[15.9, .8], [20, 1.2]], .7, 1], [[[17.8, 7.9], [17.7, 1]], .8, .7],
  [[[21.0, 9.8], [24.0, 8.7]], 1, 1.3], [[[21.4, 6], [24.1, 7], [26.6, 7.6]], 0.6, 1.3], [[[26.6, 7.6], [25.2, 5.9], [24.8, 4]], 1.2, 0.8], [[[24.8, 4], [22.9, 1.4], [21.4, 1.6], [20.9, 2.7], [22.1, 3.4], [24.5, 3.2]], 0.8, 0.6], [[[24.5, 3.2], [27.3, 2], [29.9, 0.5]], 0.8, 1.5],
];
// 牆上的黑水漬：一條橫的面切成小段，每段上下緣各給一個深淺（1 = 牆本來的顏色），兩頭淡掉。用乾淨的灰泥（跟牆同一種），邊緣才看不出一塊一塊
export function soot(T, G, x0, x1, y0, y1, z, col, top, bot, amp, step = 0.4) {
  const m = Math.max(4, Math.round((x1 - x0) / step)), g = (x1 - x0) / m, ks = Array.from({ length: m + 1 }, (_, i) => [top, bot].map((v) => (v > 0.94 ? 1 : 1 - (1 - v + amp * T.rnd()) * Math.min(1, i / 1.5, (m - i) / 1.5))));
  for (let i = 0; i < m; i++) { const a = x0 + g * i, b = a + g; fan(T.nP, [G.p(a, y0, z), G.p(b, y0, z), G.p(b, y1, z), G.p(a, y1, z)], col, [ks[i][1], ks[i + 1][1], ks[i + 1][0], ks[i][0]], [[a / 3, y0 / 3], [b / 3, y0 / 3], [b / 3, y1 / 3], [a / 3, y1 / 3]]); }
}
// 一叢葉子：x, y, z 是根部，r 半徑、h 高，n 片。hang：往下垂（蕨類）
export function leafy(T, G, x, y, z, r, h, n, col, hang = 0) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + T.rnd(), q = 0.25 + 0.75 * T.rnd(), t = hang ? 0.2 + 0.5 * T.rnd() : (i + 0.6) / n, c = Math.cos(a), s = Math.sin(a), k = r * q * (hang ? 0.3 : 0.55 + 0.6 * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)) - 0.25), w = (hang ? 0.016 : 0.028) + 0.016 * T.rnd(), len = (hang ? 0.95 : 0.62) * r * (0.7 + 0.5 * T.rnd()), y0 = y + h * t, up = hang ? 0.25 : 0.55 - 0.5 * T.rnd();
    const p = G.p(x + c * k, y0, z + s * k), m = [k + len * 0.5, y0 + len * (up + 0.12)], e = G.p(x + c * (k + len), y0 + len * (hang ? -0.55 : up - 0.12), z + s * (k + len));
    fan(T.nA, [G.p(x + c * m[0] - s * w, m[1], z + s * m[0] + c * w), e, G.p(x + c * m[0] + s * w, m[1], z + s * m[0] - c * w), p], col, 0.6 + 0.6 * T.rnd()); // 從葉子最寬的地方分成兩個三角形（從葉柄分會變成一片直立的鰭）
  }
}
// 盆栽：陶盆＋一叢葉子
export function potted(T, G, x, z, r, h, n, o = {}) {
  const y = o.y ?? 0.14, p = o.pr ?? 0.2, ph = o.ph ?? 0.32; cyl(T.nQ, G, x, z, p * 0.7, p, y, y + ph, o.pot || C('#a4583a'), { seg: 8, m: 0 }); cyl(T.nQ, G, x, z, p * 1.12, p * 1.12, y + ph, y + ph + 0.05, shade(o.pot || C('#a4583a'), 1.15), { seg: 8, m: 0, top: true });
  for (let i = 0; i < (o.stems ?? 5); i++) { const a = i * 2.2, c = Math.cos(a) * r * 0.45, s = Math.sin(a) * r * 0.45; rod(T.nA, G.p(x + c * 0.2, y + ph, z + s * 0.2), G.p(x + c, y + h * 0.85, z + s), 0.012, 0.008, C('#5c6b34'), { seg: 3 }); }
  leafy(T, G, x, y + ph, z, r, h - ph, n, o.leaf || C('#5f9440'));
}

export default function build(site, kit) {
  const F = site.F, T = rowKit(site, kit), { P, O, Q, GL, PT, S, A, nP, nO, nQ, nA, bx, edge, win, ac, rnd } = T, CN = site.K('canopy');
  const lilac = paint('#ccd0d8', 1.2), lilacD = paint('#aeb2ba', 1.2), slate = C('#45474b'), slateD = C('#36383c'), green = C('#34805a'), greenD = C('#1f5338'), slat = C('#54392a'), white = LIME, lime = paint('#9fb97c', 1.08), alu = C('#dfe2e1');
  const terra = paint('#cf9a76', 1.35), terraD = paint('#bb8160', 1.25), apricot = paint('#e3a06c', 1.25), maroon = shade(C('#6d3b37'), 1.15), brownR = shade(C('#7a5046'), 1.1), redR = shade(C('#a5443a'), 1.2), greyR = shade(C('#a9aca9'), 1.15), conc = paint('#c9c6bb', 1.25), cream = paint('#e6cf8d', 1.3), ivory = paint('#e8e2d0', 1.4), rear = paint('#d2cdbf', 1.25), umber = paint('#8d7c6d', 1.15);
  const FLO = 0.14, ZF = 13.5, ZI = 11.1, ZB = -13.15, HC = 3.3;
  const U = [-11.0, -6.57, -2.14, 2.29, 6.72, 11.15, 15.58, 20.0];                       // 各間的分界：旅社｜老店｜老店｜麵新｜亞歷山大｜建興｜福州驛站｜Boonia

  // ================================================================ Kapit Hotel
  const ZN = -10.4, a0 = [-19.86, ZN], b0 = [-18.93, 10.9], c0 = [-16.4, ZF], d0 = [U[0], ZF];
  const EW = edge(a0, b0), EC = edge(b0, c0), ES = edge(c0, d0), EE = edge(d0, [U[0], ZN]), EN = edge([U[0], ZN], a0), ring = [EW, EC, ES];
  const B = [[4.0, 4.6], [7.2, 7.8], [10.4, 11.0]], TOP = 13.6;                         // 三條深灰樓板帶（底、頂）、頂樓的頂
  const GW = EW.G, wW = EW.w;
  // 綠色粗糙牆面：一格一格高低不平的小面
  const rough = (G, x0, x1, y0, y1, z = 0.02, s = 0.3, d = 0.055) => {
    const m = Math.max(1, Math.round((x1 - x0) / s)), k = Math.max(1, Math.round((y1 - y0) / (s * 0.8))), g = (x1 - x0) / m, h = (y1 - y0) / k, V = [];
    for (let j = 0; j <= k; j++) for (let i = 0; i <= m; i++) { const e = i === 0 || j === 0 || i === m || j === k; V.push(G.p(x0 + g * (i + (e ? 0 : (rnd() - 0.5) * 0.5)), y0 + h * (j + (e ? 0 : (rnd() - 0.5) * 0.5)), z + d * (e ? 0.4 : rnd()))); }
    for (let j = 0; j < k; j++) for (let i = 0; i < m; i++) { const q = j * (m + 1) + i, a = V[q], b = V[q + 1], c = V[q + m + 2], e = V[q + m + 1], t = 0.78 + 0.34 * rnd(); fan(Q, [a, b, c], green, t); fan(Q, [a, c, e], green, t * (0.86 + 0.2 * rnd())); }
    bx(Q, G, x0, x1, y0, y1, 0, z + d * 0.4, shade(green, 0.7), 'lrt');
  };
  const sash = (G, x0, x1, y0, y1, o = {}) => { win(G, x0, x1, y0, y1, 0.03, { fr: C('#eceeed'), gl: C(o.cur ? '#8a9490' : '#4b565a'), n: o.n || 1, t: 0.075 }); bx(nQ, G, x0 - 0.02, x1 + 0.02, y0 - 0.05, y0, 0, 0.12, C('#eceeed'), 'ftd'); };
  // ---- 樓上的牆：西面兩層
  for (const [fl, y0, y1] of [[0, B[0][1], B[1][0]], [1, B[1][1], B[2][0]]]) {
    bx(P, GW, 0, wW, y0, y1, -0.1, 0, lilac, 'f');
    const rp = [[0.2, 2.1, 0.5], [5.7, 7.9, 7.25], [10.4, 11.5, 0], [13.5, 14.7, 14.0], [16, 17.5, 16.9], [18.5, 20.0, 19.3], [20.4, 21.8, 21.05]];
    for (const [p, q, s] of rp) { rough(GW, p, Math.min(q, wW - 0.12), y0 + 0.1, y0 + 1.72 + (s ? 0 : 0.1)); if (s) { bx(P, GW, s - 0.06, s + 0.62, y0 + 1.62, y0 + 1.76, 0, 0.055, lilac, 'ft'); win(GW, s, s + 0.56, y0 + 1.64, y0 + 2.2, 0.06, { fr: C('#f2f3f2'), gl: C('#8f9796'), n: 1, t: 0.07 }); } }
    for (const [p, q, h, c] of [[2.15, 3.15, 1.85, 1], [4.7, 5.6, 1.85, 1], [8.2, 9.05, 2.15, fl], [11.75, 12.65, 2.15, 1 - fl], [12.85, 13.45, 1.85, 1], [15.3, 15.95, 1.85, 1], [17.75, 18.45, 1.85, 1]]) sash(GW, p, q, y0 + 0.75, y0 + h, { cur: c });
    // 棕色橫木條：架在樓板帶外緣，中間讓給直招牌
    for (const [p, q] of [[-0.55, 9.05], [10.35, wW + 0.25]]) { for (let i = 0; i < 7; i++) bx(Q, GW, p, q, y0 + 0.02 + i * 0.155, y0 + 0.12 + i * 0.155, 0.5, 0.58, slat, 'fbtdlr', 0.9 + (i % 3) * 0.1); for (let x = p + 0.2; x < q; x += 2.3) bx(nQ, GW, x, x + 0.05, y0, y0 + 1.1, 0.44, 0.5, C('#3a2b22'), 'flr'); }
    T.pipe(GW, 7.0, y0, y1, 0.05, C(fl ? '#cfd2d5' : '#3f7a57')); ac(GW, fl ? 3.95 : 17.1, y0 + 1.05 - 0.9, 0.05, 0.9);
  }
  for (let i = 0; i < 5; i++) rod(nQ, GW.p(19.9 + i * 0.06, 7.0 - i * 0.05, 0.06), GW.p(20.3 - i * 0.05, 5.7 - i * 0.1, 0.09), 0.012, 0.012, C('#c9cbca'), { seg: 3 });
  // ---- 斜切轉角：整面綠色粗糙牆、直排金字
  [['加', '帛'], ['旅', '社']].forEach((cs, j) => { const [y0, y1] = j ? [B[0][1], B[1][0]] : [B[1][1], B[2][0]], G = EC.G, w = EC.w;
    bx(P, G, 0, w, y0, y1, -0.1, 0, lilac, 'f'); rough(G, 0.3, w - 0.05, y0 + 0.04, y1 - 0.04, 0.02, 0.26, 0.06);
    cs.forEach((c, i) => { const s = 1.0, x = w / 2 - s / 2 + 0.1, y = y1 - 1.18 - i * 1.17; for (const q of GOLD[c]) T.stroke(Q, G, q, x, y, s, 0.15, 0.08, 0.24, shade(C('#e6ab45'), 1.25), 0.5); }); });
  // ---- 南面（朝浮羅岸路）：小窗加綠框、冷氣、水管
  for (const [y0, y1] of [[B[0][1], B[1][0]], [B[1][1], B[2][0]]]) { const G = ES.G, w = ES.w; bx(P, G, 0, w, y0, y1, -0.1, 0, lilac, 'f'); bx(Q, G, 1.3, 2.35, y0 + 0.62, y0 + 2.12, 0, 0.09, greenD, 'flrtd'); win(G, 1.44, 2.21, y0 + 0.76, y0 + 1.98, 0.1, { fr: alu, gl: C('#46535a'), n: 1, t: 0.08 }); ac(G, w - 0.75, y0 + 0.12, 0, 0.95); T.pipe(G, w - 0.12, y0, y1, 0.02, C('#d5d8dc')); }
  T.dish(-15.4, 4.6, ZF + 0.1, 0.42);
  // ---- 深灰樓板帶、頂樓（往內縮一點、白綠直條板）
  const band = (e, l, r) => B.forEach(([y0, y1], i) => { bx(Q, e.G, l, e.w + r, y0, y1, -0.1, i ? 0.34 : 0.48, slate, 'ftd'); bx(Q, e.G, l, e.w + r, y1 - 0.07, y1 + 0.02, i ? 0.34 : 0.48, i ? 0.4 : 0.54, slateD, 'ftd'); });
  band(EW, -0.35, 0.18); band(EC, -0.18, 0.18); band(ES, -0.18, 0); bx(Q, GW, -0.35, -0.34, B[1][0], B[1][1], -0.1, 0.34, slate, 'l');
  const up = [[-19.55, ZN], [-18.6, 10.72], [-16.25, 13.1], [U[0], 13.1]];
  for (let i = 0; i < 3; i++) { const e = edge(up[i], up[i + 1]), G = e.G, w = e.w, y0 = 11.0, y1 = TOP - 0.18; bx(P, G, 0, w, y0, y1, -0.1, 0, white, 'f');
    const strip = (x0, x1) => { const n = Math.max(2, Math.round((x1 - x0) / 0.47)), g = (x1 - x0) / n; for (let j = 0; j < n; j++) if (j % 2 === 0) bx(Q, G, x0 + g * j, x0 + g * (j + 1) + 0.12, y0 + 0.72, y1 - 0.04, 0, 0.03, C(j % 4 ? '#3c7355' : '#34684c'), 'flr'); bx(Q, G, x0 - 0.1, x1 + 0.1, y0 + 0.62, y0 + 0.72, 0, 0.06, C('#6d7377'), 'ftd'); };
    if (i === 0) { strip(0.4, 8.6); strip(14.9, w - 0.15); bx(P, G, 9.0, 14.5, y0, TOP + 0.35, -0.6, 0.16, white, 'flrt'); win(G, 10.4, 11.3, 11.75, 12.75, 0.17, { fr: alu, n: 1 }); T.pipe(G, 14.7, 11, TOP, 0.02, C('#e2e4e4')); } else strip(0.12, w - 0.12);
    bx(Q, G, i ? -0.1 : -0.2, w + 0.1, y1, TOP + 0.04, -0.3, 0.32, C('#8f9598'), 'ftd'); }
  { const o = [[-20.0, ZN - 0.15], [-18.92, 10.85], [-16.38, 13.42], [U[0], 13.42], [U[0], ZN - 0.15]]; fan(A, o.map(([x, z]) => F.p(x, TOP + 0.04, z)).reverse(), C('#a3a6a6')); T.dish(-17.5, TOP, 2.0, 0.4); for (const [x, z] of [[-14.2, -6.2], [-14.2, -4.2], [-14.6, -0.6], [-14.2, 2.4], [-14.2, 4.3]]) T.tank(x, z, TOP, 0.78, 1.7, C('#c3c9cc')); bx(P, F, -18.6, -12.4, TOP, TOP + 0.35, -1.0, 4.6, white, 'fblrt'); }
  // 朝東、朝北的牆（高出隔壁屋頂的那一段）
  wall(P, EE.G, 0, EE.w, 6.4, 11, [], lilacD, { k: 0.95 }); bx(Q, EE.G, 0, EE.w, 11, TOP, -0.1, 0.02, C('#aeb4b6'), 'f'); for (let x = 0.3; x < EE.w; x += 0.6) panel(nQ, EE.G, x, x + 0.1, 11, TOP, 0.035, null, C('#868d90')); bx(Q, EE.G, 0, 1.7, 11.7, TOP, 0.02, 0.05, C('#34684c'), 'fr');
  bx(P, EN.G, 0, EN.w, 6.6, TOP, -0.1, 0, lilacD, 'f', 0.9);
  { // 北面的大塊深灰／綠橫條板：比西面多凸出去一截
    const G = EN.G, w = EN.w, x0 = 0.1, x1 = w + 0.75, y0 = 7.1, y1 = 14.3, h = (y1 - y0) / 5; for (let i = 0; i < 5; i++) bx(Q, G, x0, x1, y0 + h * i, y0 + h * (i + 1), 0.12, 0.3, C(i % 2 ? '#1f5a3a' : '#34333b'), i === 4 ? 'fblrt' : i ? 'fblr' : 'fblrd');
    for (let x = x0 + 0.95; x < x1; x += 0.95) panel(nQ, G, x, x + 0.02, y0, y1, 0.312, null, C('#26262c')); for (const x of [w + 0.1, w + 0.68]) bx(Q, G, x - 0.05, x + 0.05, 6.4, y1, -0.75, -0.65, C('#3b3d40'), 'fblr'); for (let y = 7; y < 14; y += 1.35) rod(nQ, G.p(w + 0.68, y, -0.7), G.p(w + 0.68, y + 0.9, 0.12), 0.03, 0.03, C('#3b3d40'), { seg: 3 });
  }
  { // 直立的鐵架招牌：紅字 KAPIT、白字 HOTEL
    const x0 = 9.1, x1 = 10.3, z = 0.85, y0 = 4.75, y1 = 14.7, st = C('#2c2e31'); panel(CN, GW, x0, x1, y0, y1, z, null, C('#1f2123'));
    for (const x of [x0, x1 - 0.07]) for (const d of [0, -0.4]) bx(Q, GW, x, x + 0.07, y0, y1, z + d - 0.035, z + d + 0.035, st, 'fblr');
    for (let i = 0; i <= 8; i++) { const y = y0 + (y1 - y0 - 0.06) * i / 8; bx(Q, GW, x0, x1, y, y + 0.06, z - 0.03, z + 0.03, st, 'fbtd'); for (const x of [x0 + 0.03, x1 - 0.03]) bx(nQ, GW, x - 0.025, x + 0.025, y, y + 0.05, -0.05, z, st, 'lrtd'); }
    [...'KAPIT', ...'HOTEL'].forEach((c, i) => { const s = 0.68, w = STROKES[c].w * s / 10; T.word(GW, c, (x0 + x1) / 2 - w / 2, y1 - 1.02 - i * 0.955, s, 0.14, z + 0.04, z + 0.16, i < 5 ? shade(C('#d8382f'), 1.2) : shade(C('#e8f2e8'), 1.7), { dark: 0.5 }); });
  }
  { // 伸出去的白色方招牌：紅字、綠字兩行，窄邊是紅色直排中文
    const e = edge([-16.0, ZF + 0.55], [-16.0, ZF + 2.65]), G = e.G, y0 = 7.05, y1 = 8.2, uv = T.art(2.1, 1.15, '#f3f4f1', (g, W, H, t) => { t('KAPIT', 0.5, 0.31, 0.46, '#c8252d', { max: 0.86 }); t('HOTEL', 0.5, 0.74, 0.46, '#1f8a4c', { max: 0.86 }); }, 72);
    bx(Q, G, 0, 2.1, y0, y1, -0.3, 0, C('#dfe1de'), 'lrtd'); panel(S, G, 0, 2.1, y0, y1, 0, uv); { const b = edge([-15.7, ZF + 2.65], [-15.7, ZF + 0.55]); panel(S, b.G, 0, 2.1, y0, y1, 0, uv, undefined, 0.85); }
    const f = edge([-16.0, ZF + 2.65], [-15.7, ZF + 2.65]); panel(S, f.G, 0, 0.3, y0, y1, 0.005, T.art(0.3, 1.15, '#f3f4f1', (g, W, H, t) => [...'加帛旅社'].forEach((c, i) => t(c, 0.5, 0.15 + i * 0.235, 0.19, '#c8252d', { f: 'cjk', max: 0.95 })), 90));
    for (const y of [7.3, 7.95]) rod(nQ, F.p(-15.85, y, ZF - 0.1), F.p(-15.85, y, ZF + 0.56), 0.035, 0.035, C('#3c3e41'), { seg: 4 });
  }
  { // 北端矮一截的兩層：直條紋
    const p = [[U[0], ZB], [-19.93, ZB], [-19.84, ZN]], y1 = 6.75, n1 = edge(p[0], p[1]), n2 = edge(p[1], p[2]);
    for (const [e, k] of [[n1, 0.9], [n2, 1]]) { bx(P, e.G, 0, e.w, 3.9, y1, -0.1, 0, lilac, 'f', k); const cs = ['#3a3c42', null, '#27492f', '#3a3c42', null], m = Math.max(3, Math.round(e.w / 0.62)), g = e.w / m; for (let i = 0; i < m; i++) if (cs[i % 5]) bx(Q, e.G, g * i, g * (i + 1), 4.0, y1 - 0.1, 0, 0.03, C(cs[i % 5]), 'flr', k); bx(Q, e.G, -0.15, e.w + 0.15, y1 - 0.1, y1 + 0.12, -0.2, 0.22, slate, 'ftdlr', k); bx(P, e.G, 0, e.w, -0.8, 3.9, -0.1, 0, lilac, 'f', k * 0.95); bx(Q, e.G, 0, e.w, 0, 0.75, 0, 0.03, slate, 'ft', k); }
    bx(Q, n1.G, 3.4, 3.95, 4.7, 5.8, 0.03, 0.09, C('#eceeed'), 'flrtd'); panel(GL, n1.G, 3.5, 3.85, 4.8, 5.7, 0.1, null, C('#3a4448')); bx(Q, n1.G, 1.0, 2.0, 0, 2.3, 0.0, 0.05, C('#3a3f43'), 'flrt'); panel(GL, n1.G, 4.3, 5.4, 1.2, 2.3, 0.02, null, C('#3a4448')); ac(n1.G, 5.7, 4.3, 0.03);
    fan(A, [F.p(-20.1, y1 + 0.1, ZB - 0.15), F.p(-20.0, y1 + 0.1, ZN), F.p(U[0], y1 + 0.1, ZN), F.p(U[0], y1 + 0.1, ZB - 0.15)], C('#8f9292'));
  }

  // ---- 旅社一樓：北半是淺灰牆、綠框細窗和大門；南半是淺綠柱子的咖啡店；最南端整個打開
  const xo = 18.6;                                                                       // 西面從這裡往南是開的（z ≈ 8.2）
  { const G = GW, hs = [{ x0: 0.5, x1: 1.15, y0: 0.85, y1: 2.65, w: 1 }, { x0: 1.75, x1: 3.35, y0: FLO, y1: 2.6, d: 1 }, { x0: 3.95, x1: 4.5, y0: 0.85, y1: 2.65, w: 1 }, { x0: 5.4, x1: 5.95, y0: 0.85, y1: 2.65, w: 1 }];
    wall(P, G, 0, 8.7, -0.8, B[0][0], hs, lilac, { depth: 0.14 }); bx(Q, G, 0, 1.7, 0, 0.72, 0, 0.03, slate, 'ftr'); bx(Q, G, 3.4, 8.7, 0, 0.72, 0, 0.03, slate, 'ftl');
    for (const h of hs) { if (h.w) win(G, h.x0, h.x1, h.y0, h.y1, -0.1, { fr: C('#eceeed'), n: 1 }); else { win(G, h.x0, h.x1, h.y0, h.y1, -0.12, { fr: C('#2a2c2e'), n: 2, gl: C('#3a332c') }); } const t = 0.12; for (const [p, q, y, z] of [[h.x0 - t, h.x0, h.y0 - (h.w ? t : 0), h.y1 + t], [h.x1, h.x1 + t, h.y0 - (h.w ? t : 0), h.y1 + t], [h.x0, h.x1, h.y1, h.y1 + t]]) bx(Q, G, p, q, y, z, 0, 0.06, greenD, 'flrtd'); if (h.w) bx(Q, G, h.x0, h.x1, h.y0 - t, h.y0, 0, 0.06, greenD, 'ftd'); }
    for (const x of [1.4, 3.65]) { cyl(nQ, G, x, 0.45, 0.13, 0.27, 2.35, 2.5, C('#c4261f'), { seg: 9, m: 0, bottom: true }); cyl(nQ, G, x, 0.45, 0.27, 0.27, 2.5, 2.66, C('#d5342a'), { seg: 9, m: 0 }); cyl(nQ, G, x, 0.45, 0.27, 0.12, 2.66, 2.82, C('#c4261f'), { seg: 9, m: 0, top: true }); } // 紅燈籠
    // 咖啡店：淺綠柱子、深色玻璃、紅磚
    const cf = [[9.0, 11.9, 1], [12.2, 14.4, 2], [14.75, 18.3, 1]]; wall(P, G, 8.7, xo, -0.8, B[0][0], cf.map(([p, q, k]) => ({ x0: p, x1: q, y0: k === 2 ? FLO : 0.95, y1: 2.9 })), lime, { depth: 0.55 });
    cf.forEach(([p, q, k]) => win(G, p, q, k === 2 ? FLO : 0.95, 2.9, -0.53, { fr: C('#2a2c2e'), gl: C(k === 2 ? '#4a332a' : '#2e3634'), n: 3, tr: k === 2 ? 0 : 0.78 })); bx(Q, G, 9.3, 9.95, 1.3, 2.7, -0.45, -0.4, C('#23262a'), 'flrtd'); bx(Q, G, 13.1, 13.5, 1.5, 2.1, -0.47, -0.42, C('#e9ebe8'), 'f'); for (const x of [8.85, 12.05, 14.57, 18.45]) bx(P, G, x - 0.17, x + 0.17, -0.8, 3.2, 0, 0.07, lime, 'flr');
    // 橄欖綠的帆布棚：斜面、前緣垂下來的一截、字
    const olive = C('#6d7768'), dk = C('#33523f'), zz = 1.65, y0 = 4.02, y1 = 3.42, y2 = 2.98, xa = -3.0, xb = wW + 0.25; const n = 13;
    for (let i = 0; i < n; i++) { const p = xa + (xb - xa) * i / n, q = xa + (xb - xa) * (i + 1) / n, s = i % 2 ? 0.95 : 1.04, sag = (v) => 0.05 * Math.sin((v - xa) * 1.4); fan(A, [G.p(p, y1 + sag(p), zz), G.p(q, y1 + sag(q), zz), G.p(q, y0, 0.3), G.p(p, y0, 0.3)], olive, s); fan(A, [G.p(p, y2 + sag(p), zz + 0.03), G.p(q, y2 + sag(q), zz + 0.03), G.p(q, y1 + sag(q), zz), G.p(p, y1 + sag(p), zz)], dk, s); }
    for (const [x, s] of [[xa, 0], [xb, 1]]) { const l = [G.p(x, y1, 0.3), G.p(x, y1, zz), G.p(x, y0, 0.3)]; fan(A, s ? l : l.reverse(), dk, 0.8); }
    for (const x of [-1.6, 1.7, 5.0]) panel(S, G, x - 0.95, x + 0.95, 3.03, 3.33, zz + 0.075, T.art(1.9, 0.3, '#33523f', (g, W, H, t) => t('KAPIT HOTEL', 0.5, 0.54, 0.86, '#e9eee8', { wt: 500 }), 62));
    for (const x of [0.2, 4.4, 8.6, 12.6, 16.4]) rod(nQ, G.p(x, 3.25, 0.05), G.p(x, 3.4, zz - 0.05), 0.025, 0.025, C('#4a4d50'), { seg: 4 });
  }
  { // 轉角：裡面的牆、天花板、方柱、黑色鐵網
    const xi = -19.12, zi = 8.2, wl = edge([xi, zi], [U[0], zi]), hs = [{ x0: 0.5, x1: 2.4, y0: FLO, y1: 2.7 }, { x0: 2.9, x1: 5.2, y0: 0.9, y1: 2.7 }, { x0: 5.6, x1: 7.7, y0: FLO, y1: 2.8 }];
    wall(P, wl.G, 0, wl.w, -0.8, HC + 0.4, hs, lime, { depth: 0.15 }); win(wl.G, 0.5, 2.4, FLO, 2.7, -0.14, { fr: C('#2a2c2e'), n: 3, gl: C('#3a322c') }); T.open(wl.G, 2.9, 5.2, 0.9, 2.7, -0.14, ['#7a4a30', '#8d9a7c', '#c9b48a']); T.gate(wl.G, 5.6, 7.7, FLO, 2.8, -0.14);
    bx(P, edge([U[0], zi], [U[0], ZI]).G, 0, ZI - zi, -0.8, HC + 0.4, -0.1, 0, lilacD, 'f'); bx(P, edge([U[0], ZI], [U[0], ZF]).G, 0, ZF - ZI, HC, HC + 0.42, -0.1, 0, lilacD, 'fd');
    const pg = [[xi, zi], b0, c0, d0, [U[0], zi]]; fan(P, pg.map(([x, z]) => F.p(x, HC + 0.4, z)).reverse(), lilac, 0.62); fan(T.FL, pg.map(([x, z]) => F.p(x, FLO, z)), shade(C('#c5cdb0'), 1.3), 1, pg.map(([x, z]) => [x / 2.4, z / 2.4]));
    for (const e of [EC, ES]) { bx(P, e.G, 0, e.w, 3.35, B[0][0], -0.3, 0, lilacD, 'fbd'); bx(P, e.G, 0, e.w, -0.8, FLO, -0.3, 0, conc, 'f'); } bx(P, GW, xo, wW, 3.35, B[0][0], -0.3, 0, lilacD, 'fbd'); bx(P, GW, xo, wW, -0.8, FLO, -0.3, 0, conc, 'f');
    const or = paint('#d08a5e', 1.15), pil = (x, z, r, col) => { bx(P, F, x - r, x + r, -0.8, HC + 0.4, z - r, z + r, col, 'fblr'); bx(P, F, x - r - 0.012, x + r + 0.012, FLO, 0.55, z - r - 0.012, z + r + 0.012, shade(col, 0.8), 'fblrt'); site.solid(x - r, x + r, z - r, z + r); };
    pil(-18.66, 10.75, 0.22, lime); pil(-16.2, 13.2, 0.26, or); pil(-13.6, 13.2, 0.26, or); pil(-16.1, 10.9, 0.24, or); pil(-13.6, 10.9, 0.24, or); pil(-18.85, 8.5, 0.24, lime);
    // 圍屏：三片鐵網站在切角外面一點
    const m0 = [-18.83, 11.43], m1 = [-16.85, 13.47], { G, w } = edge(m0, m1), st = C('#26282a'); panel(CN, G, 0, w, 0.12, 2.75, 0, null, C('#17191a')); for (let i = 0; i <= 3; i++) bx(Q, G, w * i / 3 - 0.035, w * i / 3 + 0.035, 0, 2.8, -0.035, 0.035, st, 'fblrt'); for (const y of [0.1, 1.42, 2.72]) bx(Q, G, 0, w, y, y + 0.05, -0.02, 0.02, st, 'fbtd');
    for (let i = 1; i < 16; i++) panel(nA, G, 0, w, 0.12 + i * 0.165, 0.128 + i * 0.165, 0, null, C('#3a3d40')); bx(Q, G, -0.05, w + 0.05, 2.8, 2.86, -0.35, 0.12, C('#6f9a58'), 'fblrtd');
    T.sign(G, w / 2 - 0.62, w / 2 + 0.62, 1.55, 2.05, 0.03, '#2a2d2f', (g, W, H, t) => t('RUMAH KOPI', 0.5, 0.54, 0.62, '#e6e8e6', { wt: 500 }), { d: 0.03, px: 66, f: 'blrtd' });
    site.seg(...m0, ...m1);
  }

  // ================================================================ 朝浮羅岸路的店：騎樓是一整條，樓上一間一間不同
  const arc = (i, col, beam = [HC, 4.0], w = 0.36, dz = 0.42, pc = col) => { // 騎樓：右邊界的柱子、橫樑。w 兩間共用的柱子多寬（各畫一半），pc 柱子的顏色
    const a = U[i], b = U[i + 1]; bx(col.B || P, F, a, b, beam[0], beam[1], ZF - 0.35, ZF, col, 'fbd'); const last = i === U.length - 2;
    for (const [x0, x1] of [[a, a + w / 2], [last ? b - w : b - w / 2, b]]) { bx(P, F, x0, x1, -0.8, beam[0], ZF - dz, ZF, pc, 'fblr'); bx(nP, F, x0 - 0.01, x1 + 0.01, FLO, 0.5, ZF - dz - 0.01, ZF + 0.012, shade(pc, 0.78), 'fblrt'); }
    site.solid(last ? b - w : b - w / 2, last ? b : b + w / 2, ZF - dz, ZF); };
  site.solid(U[0] - 0.2, U[0] + 0.2, ZF - 0.42, ZF); bx(P, F, U[0] - 0.2, U[0] - 0.004, -0.8, 4.0, ZF - 0.42, ZF - 0.012, paint('#d98a5a', 1.2), 'fblr');
  const shopf = (i, col, fill) => { const a = U[i], b = U[i + 1], hs = fill.map((f) => ({ x0: a + f[0], x1: a + f[1], y0: f[3] ?? FLO, y1: 2.75 })); wall(P, F, a, b, -0.8, HC + 0.1, hs, col, { z: ZI, depth: 0.16 });
    hs.forEach((h, j) => { const t = fill[j][2], z = ZI - 0.15; if (t === 'gate') T.gate(F, h.x0, h.x1, h.y0, h.y1, z);
      else if (t === 'roll') T.roller(F, h.x0, h.x1, h.y0, h.y1, z, C('#8f9692')); else if (t === 'open') T.open(F, h.x0, h.x1, h.y0, h.y1, z, fill[j][4]); else win(F, h.x0, h.x1, h.y0, h.y1, z, { n: 3, fr: alu, gl: C('#46524f'), tr: 0.8 }); }); };
  fan(P, [F.p(U[0], HC + 0.02, ZI), F.p(U[7], HC + 0.02, ZI), F.p(U[7], HC + 0.02, ZF - 0.35), F.p(U[0], HC + 0.02, ZF - 0.35)], conc, 0.62);
  T.FL.quad(F.p(U[0], FLO, ZF - 0.01), F.p(U[7], FLO, ZF - 0.01), F.p(U[7], FLO, ZI), F.p(U[0], FLO, ZI), [0, 0, 13.8, 1], C('#a88f80')); bx(P, F, U[0], U[7], -0.8, FLO, ZF - 0.2, ZF - 0.01, conc, 'f');
  // 樓上的牆：高出去的側牆、屋頂。line：屋面 (z, y) 的折線；wl / wr：左右側牆從多高開始看得到（null 不畫）
  const top = (a, b, zf, ye, zr, yr, zb, yb, col, o = {}) => { const over = o.over ?? 0.45, sf = (yr - ye) / (zf - zr); const e0 = [zf + over, ye - over * sf]; T.slope([[a, e0[1], e0[0]], [b, e0[1], e0[0]], [b, yr, zr], [a, yr, zr]], col); T.slope([[b, yb, zb], [a, yb, zb], [a, yr, zr], [b, yr, zr]], col, 0.86);
    fan(A, [F.p(a, ye - 0.02 - over * sf - 0.03, zf + over), F.p(a, ye - 0.05, zf), F.p(b, ye - 0.05, zf), F.p(b, ye - 0.02 - over * sf - 0.03, zf + over)], C('#8d857b'), 0.75); bx(Q, F, a, b, e0[1] - (o.fh ?? 0.16), e0[1] + 0.03, zf + over - 0.02, zf + over + 0.03, o.fc || shade(col, 0.8), 'fblrtd');
    const side = (x, y, s, c) => { const L = [[zf, y], [zf, ye], [zr, yr], [zb, yb], [zb, y]].map(([z, h]) => F.p(x + s * 0.012, h, z)), uv = [[zf, y], [zf, ye], [zr, yr], [zb, yb], [zb, y]].map(([z, h]) => [z / 3, h / 3]); if (s < 0) { L.reverse(); uv.reverse(); } const BB = o.wB || O; fan(BB, L.reverse(), c, 0.9, uv.reverse()); };
    if (o.wl) side(a, o.wl, -1, o.wc); if (o.wr) side(b, o.wr, 1, o.wc); };
  const wal = (B2, a, b, y0, y1, holes, col, o) => wall(B2, F, a, b, y0, y1, holes, col, { z: ZF, depth: 0.18, ...o });

  { // ---- 橘褐色老店，兩間共用一個大屋頂
    const [a, m, b] = U, h1 = { x0: a + 0.75, x1: a + 3.55, y0: 4.85, y1: 6.65 }, h2 = { x0: m + 0.55, x1: b - 0.6, y0: 4.85, y1: 6.35 }, h3 = { x0: m + 0.2, x1: b - 0.25, y0: 8.35, y1: 9.8 };
    arc(0, terra); arc(1, terra);
    wal(O, a, m, 4.0, 10.0, [h1], shade(terra, 1.25)); wal(O, m, b, 4.0, 10.0, [h2], shade(terra, 1.25), {}); // 二樓以上：左間素牆，右間頂上是陽台
    win(F, h1.x0, h1.x1, h1.y0, h1.y1, ZF - 0.16, { n: 4, tr: 0.68, fr: C('#b9b6ae'), gl: C('#3a4145'), t: 0.07 });
    { const n = 14, g = (h1.x1 - h1.x0 + 1.0) / n; for (let i = 0; i < n; i++) fan(A, [F.p(h1.x0 - 0.5 + g * i, 6.72, ZF + 0.85), F.p(h1.x0 - 0.5 + g * (i + 1), 6.72, ZF + 0.85), F.p(h1.x0 - 0.5 + g * (i + 1), 7.12, ZF + 0.02), F.p(h1.x0 - 0.5 + g * i, 7.12, ZF + 0.02)], C(i % 2 ? '#6d5a50' : '#8a7568')); for (const x of [h1.x0 - 0.3, h1.x1 + 0.3]) rod(nQ, F.p(x, 6.2, ZF + 0.02), F.p(x, 6.72, ZF + 0.8), 0.02, 0.02, C('#55504c'), { seg: 3 }); }
    shutters(PT, F, h2.x0, h2.x1, h2.y0, h2.y1, ZF - 0.16, C('#8a6248'), 6); for (let i = 1; i < 6; i++) bx(nQ, F, h2.x0 + (h2.x1 - h2.x0) * i / 6 - 0.03, h2.x0 + (h2.x1 - h2.x0) * i / 6 + 0.03, h2.y0, h2.y1, ZF - 0.16, ZF - 0.08, C('#7a4a34'), 'flr');
    for (const [p, q, y, z] of [[h2.x0 - 0.14, h2.x1 + 0.14, h2.y0 - 0.14, h2.y0], [h2.x0 - 0.14, h2.x1 + 0.14, h2.y1, h2.y1 + 0.14], [h2.x0 - 0.14, h2.x0, h2.y0, h2.y1], [h2.x1, h2.x1 + 0.14, h2.y0, h2.y1]]) bx(O, F, p, q, y, z, ZF, ZF + 0.12, terraD, 'flrtd');
    bx(Q, F, h3.x0, h3.x1, h3.y0, h3.y1, ZF + 0.005, ZF + 0.02, C('#2b2422'), 'f'); for (let i = 0; i < 9; i++) bx(nQ, F, h3.x0 + (h3.x1 - h3.x0) * i / 9, h3.x0 + (h3.x1 - h3.x0) * i / 9 + 0.05, h3.y0, h3.y1, ZF + 0.02, ZF + 0.05, C('#4a3a34'), 'flr'); bx(O, F, m, b, 8.15, 8.35, ZF, ZF + 0.3, terraD, 'flrtd'); bx(O, F, b - 0.22, b, 4.0, 9.8, ZF, ZF + 0.14, terra, 'flr'); bx(O, F, m, m + 0.2, 4.0, 9.8, ZF, ZF + 0.14, terra, 'flr');
    bx(Q, F, m + 0.7, b - 0.75, 4.3, 4.34, ZF, ZF + 0.03, C('#9a7a62'), 'ft'); // 這裡原本有凸字店名，照片看不清楚，留空
    bx(O, F, a, b, 3.9, 4.04, ZF, ZF + 0.08, terraD, 'ftd'); T.pipe(F, m - 0.12, 0.2, 9.7, ZF + 0.14, C('#e6e4dc')); T.pipe(F, b + 0.08, 0.2, 9.6, ZF + 0.14, C('#e6e4dc')); T.pipe(F, a + 0.14, 0.2, 9.5, ZF, C('#3f3530'));
    top(a, b, ZF, 10.0, 5.0, 12.1, -4.5, 9.7, maroon, { wr: 6.5, wc: terraD, fh: 0.2 }); bx(Q, F, b, b + 0.05, 8.2, 9.95, ZF - 1.5, ZF + 0.1, C('#a5423c'), 'frb'); for (let i = 0; i < 7; i++) bx(nQ, F, b + 0.05, b + 0.075, 8.2, 9.95, ZF - 1.45 + i * 0.22, ZF - 1.35 + i * 0.22, C('#7f2f2b'), 'r');
    shopf(0, terraD, [[0.35, 1.4, 'roll'], [1.6, 4.1, 'gate']]); shopf(1, terraD, [[0.35, 2.5, 'gate'], [2.8, 4.1, 'open', FLO, ['#5a4a3a', '#8a7a5a', '#4a5550']]]);
  }
  { // ---- 麵新茶室
    const a = U[2], b = U[3], h = { x0: a + 0.95, x1: b - 0.75, y0: 4.95, y1: 6.75 }, fr = C('#4a3a30'); arc(2, apricot); wal(P, a, b, 4.0, 7.75, [h], apricot);
    win(F, h.x0, h.x1, h.y0, h.y1, ZF - 0.16, { n: 5, tr: 0.7, fr, gl: C('#59615f'), t: 0.08 }); for (let i = 1; i < 10; i += 2) bx(nQ, F, h.x0 + (h.x1 - h.x0) * i / 10 - 0.02, h.x0 + (h.x1 - h.x0) * i / 10 + 0.02, h.y0 + 1.26, h.y1, ZF - 0.16, ZF - 0.11, fr, 'f'); bx(nQ, F, h.x0, h.x1, h.y0 + 1.5, h.y0 + 1.54, ZF - 0.16, ZF - 0.11, fr, 'f');
    for (const x of [a + 0.3, b - 0.5]) bx(P, F, x, x + 0.2, 4.4, 7.5, ZF, ZF + 0.05, apricot, 'flr', 0.92); bx(P, F, a, b, 7.35, 7.55, ZF, ZF + 0.06, apricot, 'ftd', 0.92);
    T.sign(F, a + 0.1, b - 0.05, 3.42, 4.42, ZF + 0.02, '#c9c3a2', (g, W, H, t) => { t('麵 新 茶 室', 0.5, 0.3, 0.44, '#9c2a22', { f: 'serif' }); t('MEE SIN CAFE', 0.5, 0.77, 0.36, '#23336e', { f: 'serif' }); }, { px: 62 });
    T.sign(F, a + 0.2, b - 0.2, 2.68, 3.36, ZF + 0.04, '#3f8a3a', (g, W, H, t) => { t('麵 新 茶 室', 0.44, 0.32, 0.46, '#f0c63a', { f: 'cjk' }); t('MEE SIN CAFE', 0.44, 0.78, 0.36, '#e9563f', { f: 'serif' }); g.fillStyle = '#f2efe4'; g.beginPath(); g.arc(W * 0.86, H * 0.5, H * 0.24, 0, Math.PI); g.fill(); g.fillStyle = '#e8b83c'; g.fillRect(W * 0.8, H * 0.38, W * 0.12, H * 0.1); }, { px: 60, d: 0.06 });
    bx(Q, F, a - 0.05, b + 0.02, 7.44, 7.6, ZF + 0.46, ZF + 0.62, C('#d5d3ca'), 'flrtd'); top(a, b, ZF, 7.75, 4.5, 10.0, -3.6, 7.8, brownR);
    shopf(2, ivory, [[0.35, 2.5, 'open', FLO, ['#c9b48a', '#8d5a3a', '#7a8a80']], [2.75, 4.1, 'gate']]);
  }
  { // ---- 亞歷山大公司：五根紅褐色直柱、上段淺藍板、下段深色窗、頂上欄杆陽台
    const a = U[3], b = U[4], n = 4, g = (b - a - 0.16) / n, col = C('#5f3a38'); arc(3, conc, [HC, 3.5]);
    bx(P, F, a, b, 3.5, 4.95, ZF - 0.2, ZF, conc, 'f'); bx(Q, F, a, b, 4.8, 8.55, ZF - 0.35, ZF - 0.3, C('#3a2a2a'), 'f');
    for (let i = 0; i < n; i++) { const x0 = a + 0.08 + g * i + 0.09, x1 = x0 + g - 0.18; bx(Q, F, x0, x1, 6.75, 8.4, ZF - 0.3, ZF - 0.22, C('#8fb4d2'), 'f'); win(F, x0, x1, 5.0, 6.6, ZF - 0.28, { n: 2, fr: C('#6b5650'), gl: C('#3b4040'), t: 0.05 }); bx(Q, F, x0 - 0.09, x1 + 0.09, 6.58, 6.76, ZF - 0.3, ZF + 0.02, col, 'ftd'); }
    for (let i = 0; i <= n; i++) { const x = a + 0.08 + g * i; bx(Q, F, x - 0.08, x + 0.08, 4.75, 8.62, ZF - 0.3, ZF + 0.12, col, 'flrtd', 1.05); } bx(Q, F, a, b, 4.75, 4.95, ZF - 0.3, ZF + 0.05, col, 'ftd'); bx(Q, F, a, b, 8.4, 8.62, ZF - 0.35, ZF + 0.08, col, 'ftd');
    T.sign(F, a + 0.05, b - 0.05, 3.45, 4.68, ZF + 0.02, '#d8d4c8', (g, W, H, t) => { t('亞歷山大公司', 0.46, 0.3, 0.42, '#8c2f2a', { f: 'cjk', max: 0.72 }); t('ALEXANDER COMPANY', 0.46, 0.74, 0.32, '#4a63c4', { max: 0.78 }); g.fillStyle = '#c8c0a8'; g.fillRect(W * 0.86, H * 0.1, W * 0.12, H * 0.8); }, { px: 60, d: 0.16 });
    // 頂上的陽台：欄杆、退進去的暗牆
    bx(P, F, a, b, 8.6, 10, ZF - 1.9, ZF - 1.8, conc, 'f', 0.55); bx(P, F, a, b, 8.6, 8.66, ZF - 1.8, ZF, conc, 't'); for (let i = 0; i <= 16; i++) bx(nQ, F, a + 0.1 + (b - a - 0.25) * i / 16, a + 0.14 + (b - a - 0.25) * i / 16, 8.62, 9.2, ZF - 0.05, ZF - 0.01, C('#b9b6a6'), 'flr'); bx(Q, F, a, b, 9.2, 9.26, ZF - 0.07, ZF + 0.01, C('#b9b6a6'), 'fbtd'); bx(P, F, a, a + 1.0, 8.62, 9.2, ZF - 0.04, ZF, conc, 'ft'); ac(F, b - 0.6, 8.7, ZF - 1.4, 0.95);
    top(a, b, ZF, 9.85, 5, 11.3, -4.5, 9.4, greyR, { wl: 6.8, wr: 6.8, wc: conc, fh: 0.22, fc: C('#5d2f2c'), over: 0.35 });
    for (const [x, s] of [[a, 1], [b, -1]]) bx(O, F, Math.min(x, x + s * 0.12), Math.max(x, x + s * 0.12), 8.6, 9.85, ZF - 1.8, ZF - 0.02, conc, s > 0 ? 'frl' : 'frl', 0.9);
    T.sign(F, a + 0.1, a + 0.5, 5.0, 6.7, ZF + 0.14, '#e6e4dc', (g, W, H) => { g.fillStyle = '#a5342c'; g.fillRect(W * 0.12, H * 0.62, W * 0.76, H * 0.3); g.fillStyle = '#c9c5bb'; for (const y of [0.1, 0.24, 0.38]) g.fillRect(W * 0.2, H * y, W * 0.6, H * 0.07); }, { px: 60, d: 0.14 });
    shopf(3, conc, [[0.35, 2.6, 'gate'], [2.9, 4.1, 'open', FLO, ['#b0382f', '#3f5a8a', '#d8c070']]]);
  }
  { // ---- 建興公司：奶黃色，頂上紅簷陽台
    const a = U[4], b = U[5], h = { x0: a + 0.45, x1: b - 0.62, y0: 5.2, y1: 6.85 }; arc(4, cream); wal(P, a, b, 4.0, 8.55, [h], cream, { depth: 0.35 });
    win(F, h.x0 + 0.65, h.x1, h.y0, h.y1, ZF - 0.33, { n: 3, tr: 0.7, fr: C('#c9ccc8'), gl: C('#39434a') }); bx(P, F, h.x0, h.x0 + 0.65, h.y0, h.y1, ZF - 0.35, ZF - 0.3, cream, 'fr', 0.8); for (const y of [5.3, 6.05]) ac(F, h.x0 + 0.36, y, ZF - 0.32, 0.85);
    bx(P, F, a, a + 0.24, 4.0, 8.55, ZF, ZF + 0.2, cream, 'flr'); bx(P, F, b - 0.24, b, 4.0, 8.55, ZF, ZF + 0.2, cream, 'flr'); bx(P, F, a, b, 8.35, 8.6, ZF, ZF + 0.22, cream, 'ftd');
    T.sign(F, a + 0.24, b - 0.05, 7.05, 8.05, ZF + 0.21, '#eceae6', (g, W, H, t) => { g.strokeStyle = '#33363a'; g.lineWidth = 4; g.strokeRect(2, 2, W - 4, H - 4); t('KEDAI ALAT GANTI KERETA', 0.5, 0.34, 0.3, '#2c2f34'); t('KIEN HIN CO', 0.5, 0.7, 0.3, '#2c2f34', { wt: 500 }); }, { px: 55, d: 0.08 });
    T.sign(F, a + 0.06, b - 0.06, 3.4, 4.7, ZF + 0.22, '#e8e6e2', (g, W, H, t) => { t('KEDAI ALAT GANTI KERETA', 0.54, 0.18, 0.24, '#c83a32'); t('KIEN HIN CO.', 0.54, 0.45, 0.24, '#c83a32'); t('建興公司', 0.54, 0.76, 0.28, '#c83a32', { f: 'cjk', max: 0.6 }); }, { px: 62, d: 0.1 });
    bx(P, F, a, b, 8.6, 10.1, ZF - 1.7, ZF - 1.6, umber, 'f', 0.6); bx(P, F, a, b, 8.6, 8.66, ZF - 1.6, ZF, cream, 't'); for (let i = 0; i <= 18; i++) bx(nQ, F, a + 0.05 + (b - a - 0.14) * i / 18, a + 0.09 + (b - a - 0.14) * i / 18, 8.62, 9.5, ZF - 0.05, ZF - 0.01, C('#4a3432'), 'flr'); bx(Q, F, a, b, 9.5, 9.56, ZF - 0.07, ZF + 0.01, C('#4a3432'), 'fbtd');
    top(a, b, ZF, 10.2, 4.8, 11.5, -4.5, 9.6, redR, { wl: 9.5, wr: 6.6, wc: conc, fh: 0.5, fc: C('#94342e'), over: 0.6 }); for (const [x, s] of [[a, 1], [b, -1]]) bx(O, F, Math.min(x, x + s * 0.12), Math.max(x, x + s * 0.12), 8.6, 10.2, ZF - 1.6, ZF - 0.02, conc, 'frl', 0.9);
    shopf(4, umber, [[0.3, 1.5, 'gate'], [1.8, 4.1, 'open', FLO, ['#2f3a5a', '#b0342c', '#8a8d90']]]);
  }
  { // ---- 福州驛站：灰褐色二層、白色小格窗（最左邊一扇推開）、牆上直接釘立體字、暗紅色的深屋簷；樓下灰藍色柱子、綠色捲簾
    const a = U[5], b = U[6], tp = paint('#a38f80', 1.3), blue = paint('#a9bac6', 1.25), wf = shade(C('#f2f1ea'), 1.12), h = { x0: a + 0.92, x1: a + 3.42, y0: 4.86, y1: 6.52 };
    arc(5, tp, [HC, 4.0], 0.6, 0.42, blue); site.solid(a, a + 0.3, ZF - 0.42, ZF); wal(P, a, b, 4.0, 7.6, [h], tp, { depth: 0.2 });
    // 窗：三格，每格上面氣窗 3 × 2 小片、下面兩扇各 2 × 4 小片
    const z = ZF - 0.12, yt = 5.93, g = (h.x1 - h.x0) / 3, v = (x, y0, y1, t, B = nQ, d = 0.05) => bx(B, F, x - t / 2, x + t / 2, y0, y1, z, z + d, wf, 'flr'), l = (x0, x1, y, t, B = nQ, d = 0.045) => bx(B, F, x0, x1, y - t / 2, y + t / 2, z, z + d, wf, 'ftd');
    panel(GL, F, h.x0 + g / 2, h.x1, h.y0, yt, z, null, C('#46535a')); panel(GL, F, h.x0, h.x1, yt, h.y1, z, null, C('#5d6d70')); panel(Q, F, h.x0, h.x0 + g / 2, h.y0, yt, z - 0.05, null, C('#15110f'));
    for (let i = 0; i <= 3; i++) v(Math.min(h.x1 - 0.045, Math.max(h.x0 + 0.045, h.x0 + g * i)), h.y0, h.y1, 0.09, Q, 0.07);
    for (let i = 0; i < 3; i++) { const x = h.x0 + g * i; v(x + g / 2, h.y0, yt, 0.075, Q, 0.06); for (const k of [1, 2]) v(x + g * k / 3, yt, h.y1, 0.032); for (const k of [0.25, 0.75]) if (i || k > 0.5) v(x + g * k, h.y0, yt, 0.032); }
    l(h.x0, h.x1, yt, 0.09, Q, 0.065); l(h.x0, h.x1, h.y1 - 0.04, 0.08, Q, 0.07); l(h.x0 + g / 2, h.x1, h.y0 + 0.05, 0.1, Q, 0.07); l(h.x0, h.x1, (yt + h.y1) / 2, 0.032); for (let k = 1; k < 4; k++) l(h.x0 + g / 2, h.x1, h.y0 + (yt - h.y0) * k / 4, 0.032);
    { const e = edge([h.x0 - 0.27, ZF + 0.36], [h.x0, ZF + 0.02]), G = e.G, y0 = h.y0 + 0.03, y1 = yt - 0.03; panel(GL, G, 0, e.w, y0, y1, 0, null, C('#7d8a8a')); bx(Q, G, 0, e.w, y0, y1, -0.04, -0.012, wf, 'blrtd'); // 推開的那一扇
      for (const [p, q, t, B] of [[0, 0.055, 0, Q], [e.w - 0.055, e.w, 0, Q], [e.w / 2 - 0.016, e.w / 2 + 0.016, 0, nQ]]) bx(B, G, p, q, y0, y1, 0, 0.03, wf, 'flr'); for (let k = 0; k <= 4; k++) { const y = y0 + (y1 - y0) * k / 4, t = k % 4 ? 0.016 : 0.035; bx(k % 4 ? nQ : Q, G, 0, e.w, y - t, y + t, 0, 0.026, wf, 'ftd'); } }
    bx(P, F, h.x0 - 0.14, h.x1 + 0.14, h.y0 - 0.1, h.y0, ZF, ZF + 0.12, tp, 'flrtd', 1.06); for (const [p, q, y0, y1] of [[h.x0 - 0.07, h.x0, h.y0, h.y1 + 0.07], [h.x1, h.x1 + 0.07, h.y0, h.y1 + 0.07], [h.x0, h.x1, h.y1, h.y1 + 0.07]]) bx(Q, F, p, q, y0, y1, ZF, ZF + 0.035, wf, 'flrtd');
    // 左右的壁柱、簷口下一道、招牌底下兩道線腳
    for (const [p, q] of [[a, a + 0.3], [b - 0.34, b]]) { bx(P, F, p, q, 4.05, 6.9, ZF, ZF + 0.07, tp, 'flr', 0.95); for (const [y, d] of [[6.9, 0.11], [7.0, 0.16], [7.1, 0.12]]) bx(P, F, Math.max(a, p - d * 0.4), Math.min(b, q + d * 0.4), y, y + 0.1, ZF, ZF + d, tp, 'flrtd', 0.92); }
    bx(P, F, a, b, 3.9, 4.05, ZF, ZF + 0.14, tp, 'fbtd', 1.05); bx(P, F, a, b, 3.72, 3.8, ZF, ZF + 0.07, tp, 'ftd', 0.95); bx(P, F, a, b, 3.3, 3.42, ZF, ZF + 0.06, tp, 'ftd', 0.9); soot(T, F, a + 0.32, b - 0.32, 3.42, 3.72, ZF + 0.013, tp, 0.72, 1, 0.3, 0.3); soot(T, F, a + 0.32, b - 0.36, 4.05, 4.75, ZF + 0.013, tp, 1, 0.8, 0.15, 0.3); bx(P, F, a, b, 7.3, 7.5, ZF, ZF + 0.05, tp, 'fd', 0.8);
    // 牆上的字：紅色中文、橘色英文
    { let x = a + 1.52; for (const ch of '福州驛站') { for (const q of EST[ch].s) T.stroke(Q, F, q, x, 4.36, 0.34, 0.042, ZF, ZF + 0.05, shade(C('#e02c26'), 1.45), 0.45); x += 0.375; } T.word(F, 'FOOCHOW ESTAY CAFE', a + 0.96, 4.12, 0.175, 0.042, ZF, ZF + 0.05, shade(C('#f07030'), 1.6), { set: { ...STROKES, ...EST }, gap: 1.75, dark: 0.4 }); }
    ac(F, a + 3.78, 4.55, ZF, 1.12, C('#e6e5de')); T.pipe(F, b - 0.42, 4.05, 4.62, ZF + 0.02, C('#d9d3c4')); rod(nQ, F.p(b - 0.5, 4.5, ZF + 0.06), F.p(b - 0.2, 3.9, ZF + 0.2), 0.018, 0.018, C('#3a3632'), { seg: 3 });
    rod(nQ, F.p(a + 0.02, 5.0, ZF + 0.1), F.p(a + 0.42, 4.98, ZF + 0.1), 0.02, 0.02, C('#e2e0da'), { seg: 3 }); rod(nQ, F.p(a + 0.42, 4.98, ZF + 0.1), F.p(a + 0.2, 4.2, ZF + 0.1), 0.028, 0.02, C('#2a2624'), { seg: 3 }); bx(nQ, F, a + 0.34, a + 0.5, 3.76, 3.86, ZF + 0.07, ZF + 0.17, C('#26221f'), 'flrtd');
    leafy(T, F, a + 0.66, 4.06, ZF + 0.1, 0.34, 0.4, 44, C('#9aba5e'), 1); leafy(T, F, b - 0.08, 4.7, ZF + 0.1, 0.2, 0.3, 16, C('#6f9a48'), 1);
    top(a, b, ZF, 7.6, 5.0, 9.7, -2.6, 7.7, redR, { fc: C('#5b2623'), over: 0.62, fh: 0.2 });
    // 樓下：裡面暗暗的咖啡店、右邊一段摺疊門；騎樓外緣兩片綠色捲簾，左邊收得高、右邊放得低
    shopf(5, tp, [[0.4, 3.05, 'open', FLO, ['#5b4a3c', '#77685a', '#4a4f4c']], [3.2, 4.05, 'gate']]);
    const slat = (g, W, H) => { g.fillStyle = '#149a48'; g.fillRect(0, 0, W, H); for (let y = 0; y < H; y += 5) { g.fillStyle = 'rgba(0,45,18,0.30)'; g.fillRect(0, y, W, 1.6); g.fillStyle = 'rgba(190,255,205,0.10)'; g.fillRect(0, y + 2.4, W, 1.2); } }, gr = shade(C('#149a48'), 1.1), xm = a + 2.2, zb = ZF - 0.1;
    for (const [x0, x1, y0, dr] of [[a + 0.31, xm, 2.28, (g, W, H) => slat(g, W, H)], [xm + 0.03, b - 0.31, 0.98, (g, W, H, t) => { slat(g, W, H); t('福州驛站', 0.5, 0.42, 0.17, '#eef6ec', { f: 'cjk', max: 0.8 }); t('Foochow Estay Cafe', 0.5, 0.56, 0.085, '#eef6ec', { max: 0.86, wt: 500 }); }]]) {
      panel(S, F, x0, x1, y0, 3.27, zb, T.art(x1 - x0, 3.27 - y0, '#149a48', dr, 55), undefined, 1.15); panel(Q, new Frame(...F.p(x1, 0, zb - 0.02).filter((_, k) => k !== 1), -F.tx, -F.tz, -F.nx, -F.nz), 0, x1 - x0, y0, 3.27, 0, null, shade(gr, 0.75)); bx(nQ, F, x0 - 0.02, x1 + 0.02, y0 - 0.05, y0, zb - 0.045, zb + 0.025, C('#0d5a2b'), 'fbrltd'); bx(nQ, F, x0, x1, 3.16, 3.3, zb - 0.09, zb + 0.05, gr, 'fbd', 0.8); }
    site.solid(xm + 0.03, b - 0.3, zb - 0.05, zb + 0.03); for (const x of [xm + 0.25, b - 0.55]) rod(nQ, F.p(x, FLO, zb), F.p(x, 0.95, zb), 0.008, 0.008, C('#d9d4c8'), { seg: 3 });
    { const x = a + 1.45, zt = ZI + 0.62, m = C('#cfcac0'), st = C('#5a3426'); cyl(nQ, F, x, zt, 0.46, 0.46, 0.84, 0.88, m, { seg: 14, m: 0, top: true, bottom: true }); cyl(nQ, F, x, zt, 0.05, 0.05, FLO, 0.84, C('#3a3a3a'), { seg: 6, m: 0 }); cyl(nQ, F, x, zt, 0.24, 0.06, FLO, 0.22, C('#3a3a3a'), { seg: 8, m: 0 }); for (const [dx, dz] of [[-0.66, -0.1], [0.66, 0.05]]) { cyl(nQ, F, x + dx, zt + dz, 0.15, 0.17, 0.52, 0.57, st, { seg: 8, m: 0, top: true }); for (let i = 0; i < 4; i++) { const u = Math.PI * (0.25 + i / 2); rod(nQ, F.p(x + dx + Math.cos(u) * 0.12, 0.52, zt + dz + Math.sin(u) * 0.12), F.p(x + dx + Math.cos(u) * 0.17, FLO, zt + dz + Math.sin(u) * 0.17), 0.013, 0.013, C('#2f2f2f'), { seg: 3 }); } } site.post(x, zt, 0.44); }
    potted(T, F, b - 0.62, ZF + 0.24, 0.2, 0.62, 16, { y: 0, pr: 0.17, ph: 0.26, stems: 0, leaf: C('#7d9a55') });
  }
  { // ---- 文雅軒 Boonia Frame Gallery：奶白三層。白色大招牌、兩台冷氣、一整排深色玻璃百葉、深色浪板雨遮；再上去一段素牆，頂樓是露台、壓著一片褐紅色的大屋簷
    const a = U[6], b = U[7], cr = paint('#eae4da', 1.46), pink = paint('#c98d86', 1.2), mar = shade(C('#5d2b26'), 1.15), marR = shade(C('#7d3a31'), 1.15), sof = paint('#e6e0d9', 1.6), wh = shade(C('#f1f1ec'), 1.15);
    const h = { x0: a + 0.52, x1: a + 3.42, y0: 4.98, y1: 6.42 }, YP = 8.38, YS = 10.05, zz = ZF - 3.0, zo = ZF + 0.95, zr = 6.2, yr = 11.15, zb = -2.6, yb = 9.6, zq = zr - (yr - YS) / (yr - yb) * (zr - zb);
    arc(6, cr, [HC, 4.0], 0.5); wal(P, a, b, 4.0, YP, [h], cr, { depth: 0.2 });
    // 五片深色玻璃百葉
    { const z = ZF - 0.17, m = 5, g = (h.x1 - h.x0) / m, n = 10, d = (h.y1 - h.y0 - 0.1) / n; panel(Q, F, h.x0, h.x1, h.y0, h.y1, z, null, C('#181b1d'));
      for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) { const x0 = h.x0 + g * i + 0.03, x1 = x0 + g - 0.06, y = h.y0 + 0.05 + d * k; fan(GL, [F.p(x0, y, z + 0.085), F.p(x1, y, z + 0.085), F.p(x1, y + d * 0.96, z + 0.03), F.p(x0, y + d * 0.96, z + 0.03)], C('#465257'), 0.72 + 0.4 * rnd()); }
      for (let i = 0; i <= m; i++) { const x = Math.min(h.x1 - 0.025, Math.max(h.x0 + 0.025, h.x0 + g * i)); bx(i % m ? nQ : Q, F, x - 0.025, x + 0.025, h.y0, h.y1, z, z + 0.12, wh, 'flr'); } for (const y of [h.y0, h.y1 - 0.05]) bx(Q, F, h.x0, h.x1, y, y + 0.05, z, z + 0.12, wh, 'ftd'); }
    for (const [p, q, y0, y1] of [[h.x0 - 0.34, h.x0 - 0.2, 4.72, 6.66], [h.x1 + 0.2, h.x1 + 0.34, 4.72, 6.66], [h.x0 - 0.2, h.x1 + 0.2, 6.54, 6.66], [h.x0 - 0.2, h.x1 + 0.2, 4.72, 4.86]]) bx(P, F, p, q, y0, y1, ZF, ZF + 0.12, cr, 'flrtd', 1.02);
    for (const [p, q] of [[a, a + 0.2], [b - 0.2, b]]) bx(P, F, p, q, 4, YP - 0.1, ZF, ZF + 0.1, cr, 'flr'); ac(F, a + 1.4, 4.24, ZF + 0.02, 1.2, C('#e9e8e1')); ac(F, a + 3.58, 4.24, ZF + 0.02, 1.2, C('#e9e8e1'));
    for (const x of [a + 1.4, a + 3.58]) { disc(nQ, F, x - 0.096, 4.588, 0.255, ZF + 0.552, C('#8b908e'), { seg: 12 }); disc(nQ, F, x - 0.096, 4.588, 0.06, ZF + 0.575, C('#f0efe9'), { seg: 8 }); for (let k = 0; k < 6; k++) { const u = k * Math.PI / 6, c = Math.cos(u) * 0.25, s = Math.sin(u) * 0.25; fan(nQ, [F.p(x - 0.096 - c + s * 0.03, 4.588 - s - c * 0.03, ZF + 0.563), F.p(x - 0.096 + c + s * 0.03, 4.588 + s - c * 0.03, ZF + 0.563), F.p(x - 0.096 + c - s * 0.03, 4.588 + s + c * 0.03, ZF + 0.563), F.p(x - 0.096 - c - s * 0.03, 4.588 - s + c * 0.03, ZF + 0.563)], C('#5e6361')); } }
    // 招牌：白底，中間一塊黃底的毛筆字，下面黑色英文
    bx(Q, F, a + 0.05, b - 0.04, 2.96, 4.14, ZF + 0.02, ZF + 0.14, C('#dfe1e0'), 'lrtd'); panel(S, F, a + 0.05, b - 0.04, 2.96, 4.14, ZF + 0.14, T.art(b - a - 0.09, 1.18, '#f4f5f4', (g, W, H) => {
      g.fillStyle = '#eeb63c'; g.fillRect(W * 0.27, H * 0.07, W * 0.48, H * 0.55); g.fillStyle = 'rgba(255,240,190,0.18)'; g.fillRect(W * 0.27, H * 0.07, W * 0.48, H * 0.2);
      const u = H * 0.0475, ox = W * 0.51 - u * 15.6, oy = H * 0.585; g.fillStyle = '#17130f';
      for (const [pts, w0, w1] of INK) { let len = 0; const sg = pts.slice(1).map((p, i) => { const d = Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]); len += d; return d; }); let run = 0; sg.forEach((d, i) => { const m = Math.max(3, Math.ceil(d * 6)); for (let k = 0; k <= m; k++) { const f = k / m, t = (run + d * f) / len, w = w0 + (w1 - w0) * t - 0.28 * Math.sin(Math.PI * t), x = pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, y = pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f; g.beginPath(); g.ellipse(ox + (x + 0.5) * u, oy - y * u, Math.max(0.35, w * 0.62) * u, Math.max(0.3, w * 0.5) * u, -0.6, 0, 7); g.fill(); } run += d; }); }
      g.fillStyle = '#1b1b1d'; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `900 ${H * 0.2}px "Arial Black", "Helvetica Neue", Arial, sans-serif`; const words = ['Boonia', 'Frame', 'Gallery'], sp = H * 0.045, ww = words.map((s) => [...s].reduce((q, c) => q + g.measureText(c).width + sp, 0)), tot = ww.reduce((p, q) => p + q, 0), room = W * 0.72, k = Math.min(1, (room - W * 0.1) / tot), gap = (room - tot * k) / 2; let x = W * 0.16;
      words.forEach((s, i) => { for (const c of s) { g.save(); g.translate(x, H * 0.815); g.scale(k, 1); g.fillText(c, 0, 0); g.restore(); x += (g.measureText(c).width + sp) * k; } x += gap; });
    }, 84), undefined, 1.35);
    // 深色浪板雨遮：一凹一凸，底下三角鐵架
    { const n = 26, x0 = a + 0.04, x1 = b + 0.05, g = (x1 - x0) / n, yw = 7.12, ye = 7.0, zf = ZF + 1.08; for (let i = 0; i < n; i++) { const p = x0 + g * i, q = p + g, u = i % 2 ? 0.035 : 0, v = 0.035 - u; fan(A, [F.p(p, ye + u, zf), F.p(q, ye + v, zf), F.p(q, yw + v, ZF + 0.01), F.p(p, yw + u, ZF + 0.01)], C(i % 2 ? '#4e4d49' : '#6a6862'), 0.95 + 0.15 * rnd()); }
      const st = C('#5c3a30'); bx(Q, F, x0, x1, ye - 0.05, ye - 0.01, zf - 0.09, zf - 0.03, st, 'fbd'); bx(nQ, F, x0, x1, 6.99, 7.03, ZF + 0.52, ZF + 0.56, st, 'fbd');
      for (const x of [a + 0.24, (a + b) / 2, b - 0.24]) { rod(Q, F.p(x, 6.62, ZF + 0.02), F.p(x, ye - 0.03, zf - 0.06), 0.02, 0.02, st, { seg: 4 }); rod(nQ, F.p(x, 7.06, ZF + 0.02), F.p(x, ye - 0.04, zf - 0.06), 0.018, 0.018, st, { seg: 3 }); for (const t of [0.3, 0.62]) rod(nQ, F.p(x, 6.62 + (ye - 6.65) * t, ZF + 1.0 * t), F.p(x, 7.05 - 0.1 * t, ZF + 1.0 * (t + 0.12)), 0.012, 0.012, st, { seg: 3 }); } }
    // 露台：矮牆、壓頂、退進去三公尺的後牆；左邊半截粉紅矮牆，右邊整個打開
    bx(P, F, a - 0.03, b + 0.02, YP - 0.02, YP + 0.12, ZF - 0.22, ZF + 0.13, wh, 'fblrtd', 0.97); soot(T, F, a + 0.2, b - 0.2, YP - 0.6, YP - 0.02, ZF + 0.013, cr, 0.74, 1, 0.26, 0.2); soot(T, F, a + 0.2, b - 0.2, 4.15, 4.7, ZF + 0.013, cr, 1, 0.78, 0.15, 0.3); bx(P, F, a, b, 7.6, YP, ZF - 0.2, ZF - 0.19, cr, 'b', 0.9); fan(P, [F.p(a, 7.6, ZF - 0.2), F.p(b, 7.6, ZF - 0.2), F.p(b, 7.6, zz), F.p(a, 7.6, zz)], conc, 0.8);
    { const hs = [{ x0: a + 0.45, x1: a + 1.65, y0: 8.75, y1: 9.7 }, { x0: a + 2.05, x1: a + 2.95, y0: 7.6, y1: 9.7 }, { x0: a + 3.3, x1: b - 0.25, y0: 8.75, y1: 9.7 }]; wall(P, F, a, b, 7.6, YS, hs, cr, { z: zz, depth: 0.1, k: 0.8 }); for (const q of hs) win(F, q.x0, q.x1, q.y0, q.y1, zz - 0.09, { n: 2, fr: C('#8f9596') }); }
    bx(P, F, a, a + 0.12, 7.6, 8.95, zz, ZF - 0.2, pink, 'lrt'); bx(P, F, a, a + 0.12, YP + 0.12, 8.95, ZF - 0.24, ZF - 0.2, pink, 'f'); bx(P, F, b - 0.14, b - 0.01, 7.6, YP, zz, ZF - 0.2, cr, 'l', 0.85); bx(P, F, b - 0.18, b + 0.02, YP, YP + 0.1, zz, ZF - 0.22, wh, 'lrt', 0.95);
    bx(P, F, a + 0.01, a + 0.19, YP + 0.1, YS, ZF - 0.2, ZF - 0.02, wh, 'fblr'); bx(Q, F, b - 0.3, b - 0.22, YP + 0.1, YS, ZF - 0.16, ZF - 0.08, C('#4c4844'), 'fblr'); bx(P, F, b - 0.2, b - 0.02, YP + 0.1, YS, zz - 0.02, zz + 0.14, cr, 'flr', 0.9);
    leafy(T, F, a + 0.12, 9.0, ZF + 0.02, 0.24, 0.7, 14, C('#7c9a52')); leafy(T, F, b - 0.05, YP + 0.1, ZF - 0.4, 0.3, 0.35, 12, C('#7c9a52'));
    // 大屋簷：淺色平底、褐紅色封板，往前伸一公尺；屋面在封板後面慢慢高上去
    { const x0 = a - 0.08, x1 = b + 0.14, n = 5; fan(P, [F.p(x0, YS, zz - 0.1), F.p(x1, YS, zz - 0.1), F.p(x1, YS, zo), F.p(x0, YS, zo)], sof, 0.86); for (let i = 1; i < n; i++) bx(nQ, F, x0 + (x1 - x0) * i / n - 0.012, x0 + (x1 - x0) * i / n + 0.012, YS - 0.015, YS - 0.012, zz, zo - 0.05, C('#a59a8e'), 'd', 1.6); for (let i = 1; i < 4; i++) bx(nQ, F, x0, x1, YS - 0.013, YS - 0.012, zz + (zo - zz) * i / 4 - 0.012, zz + (zo - zz) * i / 4 + 0.012, C('#a59a8e'), 'd', 1.6);
      bx(Q, F, x0, x1, YS - 0.05, YS + 0.2, zo - 0.06, zo + 0.02, mar, 'fblrtd'); bx(nQ, F, x0 - 0.03, x1 + 0.03, YS + 0.1, YS + 0.22, zo + 0.02, zo + 0.13, shade(mar, 0.85), 'flrtd'); T.slope([[x0, YS + 0.2, zo], [x1, YS + 0.2, zo], [x1, yr, zr], [x0, yr, zr]], marR); T.slope([[x1, yb, zb - 0.1], [x0, yb, zb - 0.1], [x0, yr, zr], [x1, yr, zr]], marR, 0.86);
      const ga = [[zo, YS - 0.05], [zq, YS - 0.05], [zr, yr], [zo, YS + 0.2]]; fan(Q, ga.map(([z, y]) => F.p(x1, y, z)), mar); fan(Q, ga.map(([z, y]) => F.p(x0, y, z)).reverse(), mar); for (const x of [x0, x1]) fan(A, [F.p(x, YS, zq), F.p(x, yb - 0.02, zb - 0.1), F.p(x, yb, zb - 0.1), F.p(x, YS + 0.02, zq)], mar); }
    // 兩邊高出隔壁屋頂的側牆（東邊是跟 #3027 共用的牆：往後微微收窄）
    const e = edge([b, ZF], [19.85, ZB]), G = e.G, side = (put, y0, s) => { const f = (q) => fan(P, s ? q.map(put) : q.map(put).reverse(), cr, 0.94); f([[ZF, y0], [zz, y0], [zz, YP], [ZF, YP]]); f([[zz, y0], [zb, y0], [zb, yb], [zq, YS], [zz, YS]]); };
    side(([z, y]) => G.p(ZF - z, y, 0.014), 6.0, 1); side(([z, y]) => F.p(a - 0.014, y, z), 7.4, 0); bx(P, G, ZF - zb, e.w, 5.4, 7.0, -0.05, 0.014, cr, 'f', 0.9); soot(T, G, 0, ZF - zz, 7.3, YP - 0.02, 0.028, cr, 0.7, 1, 0.3, 0.3); soot(T, G, ZF - zz, ZF - zb, 7.6, 8.5, 0.028, cr, 1, 0.7, 0.25, 0.5); soot(T, G, ZF - zz, ZF - zq, 9.0, YS - 0.06, 0.028, cr, 0.66, 1, 0.25, 0.4);
    for (const [x, w0] of [[5.2, 1.1], [9.4, 1.1]]) { win(G, x, x + w0, 8.75, 9.55, 0.03, { n: 2, fr: C('#c9ccca') }); bx(nP, G, x - 0.08, x + w0 + 0.08, 9.6, 9.68, 0.014, 0.34, cr, 'flrtd'); } T.pipe(G, 3.3, 7.6, 9.95, 0.02, C('#cfcabd'));
    // 左邊界：米色塑膠落水管，上面接雨遮、下面到地上
    for (const [p, q] of [[[a + 0.05, 8.2, ZF + 0.17], [a + 0.05, 4.3, ZF + 0.17]], [[a + 0.05, 4.3, ZF + 0.17], [a - 0.12, 4.0, ZF + 0.22]], [[a - 0.12, 4.0, ZF + 0.22], [a - 0.12, 0.1, ZF + 0.08]], [[a - 0.12, 0.12, ZF + 0.08], [a - 0.05, 0.08, ZF + 0.3]]]) rod(Q, F.p(...p), F.p(...q), 0.05, 0.05, C('#d3c7b2'), { seg: 6 }); for (const y of [1.6, 2.9, 5.4, 6.9]) bx(nQ, F, (y > 4 ? a + 0.05 : a - 0.12) - 0.065, (y > 4 ? a + 0.05 : a - 0.12) + 0.065, y, y + 0.07, ZF + 0.02, ZF + (y > 4 ? 0.23 : 0.2), C('#b9ad98'), 'flrtd');
    // 樓下：左邊深色木框玻璃門（裡面掛著畫框），中間一段牆，摺疊鐵門，右邊一扇窗；門上一條黃底的舊招牌
    { const wd = C('#3f2a1f'), q = [{ x0: a + 0.32, x1: a + 1.98, y0: FLO, y1: 2.6 }, { x0: a + 2.3, x1: a + 3.1, y0: FLO, y1: 2.6 }, { x0: a + 3.22, x1: b - 0.2, y0: 0.85, y1: 2.6 }], z = ZI - 0.15; wall(P, F, a, b, -0.8, HC + 0.1, q, cr, { z: ZI, depth: 0.16, k: 0.92 });
      panel(Q, F, q[0].x0, q[0].x1, FLO, 2.6, z, null, C('#2b211b')); const cs = ['#7e9aa8', '#b86a4a', '#d9c48a', '#5f7f5a', '#c9a0a0', '#e0dccf', '#6a5a8a', '#8a4a3a']; for (let i = 0; i < 8; i++) { const x = q[0].x0 + 0.16 + (i % 2) * 0.33, y = 0.55 + (i >> 1) * 0.49, w = 0.27, hh = 0.36; bx(nQ, F, x, x + w, y, y + hh, z, z + 0.03, C(i % 3 ? '#a8803f' : '#6b4526'), 'flrt'); panel(nQ, F, x + 0.04, x + w - 0.04, y + 0.04, y + hh - 0.04, z + 0.042, null, C(cs[i])); }
      for (const [x0, x1, y0, y1] of [[q[0].x0, q[0].x0 + 0.09, FLO, 2.6], [q[0].x1 - 0.09, q[0].x1, FLO, 2.6], [q[0].x0 + 0.83, q[0].x0 + 0.92, FLO, 2.6], [q[0].x0, q[0].x1, 2.48, 2.6], [q[0].x0, q[0].x0 + 0.83, FLO, 0.45]]) bx(Q, F, x0, x1, y0, y1, z, z + 0.1, wd, 'flrtd'); bx(Q, F, q[0].x0 + 0.92, q[0].x1 - 0.09, FLO, 0.95, z, z + 0.07, wd, 'ft', 1.15); panel(GL, F, q[0].x0 + 0.98, q[0].x1 - 0.15, 1.02, 2.4, z + 0.05, null, C('#3a3f3d')); bx(nQ, F, q[0].x0 + 0.92, q[0].x1 - 0.09, 0.95, 1.02, z, z + 0.08, wd, 'ftd'); bx(nQ, F, q[0].x0 + 0.97, q[0].x0 + 1.0, 1.05, 1.4, z + 0.1, z + 0.14, C('#c9b27a'), 'flr');
      T.gate(F, q[1].x0, q[1].x1, FLO, 2.6, z, C('#a8a39a')); win(F, q[2].x0, q[2].x1, 0.85, 2.6, z, { n: 2, fr: alu, gl: C('#4d5654') }); bx(nQ, F, q[2].x0 + 0.1, q[2].x0 + 0.4, 1.5, 1.95, z + 0.05, z + 0.06, C('#e9e6dc'), 'f'); bx(nQ, F, q[2].x0 + 0.52, q[2].x0 + 0.75, 1.3, 1.62, z + 0.05, z + 0.06, C('#d9b08a'), 'f');
      T.sign(F, a + 0.3, a + 3.1, 2.68, 2.98, ZI + 0.01, '#d9a92e', (g, W, H, t) => { t('FRAME  GALLERY', 0.5, 0.54, 0.66, '#3a2413', { wt: 600 }); }, { px: 56, d: 0.05 }); }
    for (const [x, z, r, hh] of [[a + 0.52, ZF - 0.24, 0.36, 1.25], [a + 1.12, ZF - 0.2, 0.34, 1.35], [a + 2.95, ZF - 0.24, 0.36, 1.1], [a + 3.5, ZF - 0.2, 0.34, 1.0]]) { potted(T, F, x, z, r + 0.06, hh, 105, { leaf: C(x < a + 1 ? '#5b9438' : '#69a243'), pr: 0.17, ph: 0.26 }); site.post(x, z, 0.22); }
    // 後棟的屋頂（隔壁 #3027 的後段比它矮一點）
    fan(A, [F.p(a, 7.0, ZB), F.p(a, 7.0, zb), F.p(b - 0.05, 7.0, zb), F.p(b - 0.15, 7.0, ZB)], C('#a5574b')); bx(P, F, a, b - 0.05, 7.0, yb - 0.04, zb - 0.1, zb, cr, 'b', 0.85);
  }

  // ================================================================ 後巷（北面）：高低不一的後棟和小院子
  const lid = (a, b, z0, y0, z1, y1, col) => T.slope([[b, y1, z1], [a, y1, z1], [a, y0, z0], [b, y0, z0]], col, 0.92), sideW = (x, s, z0, z1, y0, y1, col) => { const e = edge([x, z0], [x, z1]); fan(O, [[0, y0], [e.w, y0], [e.w, y1], [0, y1]].map(([u, v]) => e.G.p(u, v, 0.012)), col, 0.85, [[0, 0], [2, 0], [2, 2], [0, 2]]); };
  const F2 = [[0, 3.6, 1.4, 2.5], [3.6, 6.8, 4.6, 5.9]];
  T.rear([U[2], ZB], [U[0], ZB], 4.4, paint('#c98d68', 1.15), F2); lid(U[0], U[2], -4.4, 8.6, ZB - 0.25, 6.75, maroon); sideW(U[2], 1, -3.6, ZB, 2.4, 7.0, terraD); bx(O, F, U[0], U[2], 8.4, 9.7, -4.6, -4.5, terraD, 'b');
  { const a = U[2], b = U[3], w = T.rear([b, -3.6], [a, -3.6], 4.8, apricot, [[2.2, 3.8, 2.6, 3.6], [3.8, 7.8, 5.2, 6.4]]); void w; const e = edge([b, ZB], [a, ZB]); wall(O, e.G, 0, e.w, -0.8, 2.6, [{ x0: 1.6, x1: 2.7, y0: 0, y1: 2.1 }], conc, { depth: 0.12, k: 0.9 }); panel(PT, e.G, 1.6, 2.7, 0, 2.1, -0.11, partUV(PARTS.PANEL), C('#4f7a5a')); bx(O, e.G, 0, e.w, 2.6, 2.7, -0.2, 0.05, conc, 'fbtd'); fan(A, [F.p(a, 0.02, ZB), F.p(a, 0.02, -3.6), F.p(b, 0.02, -3.6), F.p(b, 0.02, ZB)], C('#77736a')); fan(A, [F.p(a, 2.5, -8), F.p(a, 2.9, -3.6), F.p(b, 2.9, -3.6), F.p(b, 2.5, -8)], C('#8a6a52')); }
  T.rear([U[4], ZB], [U[3], ZB], 4.8, rear, F2); lid(U[3], U[4], -4.4, 8.4, ZB - 0.25, 6.75, greyR); sideW(U[3], -1, ZB, -3.6, 0, 7.4, rear); sideW(U[4], 1, -4.4, ZB, 0, 7.4, rear); bx(O, F, U[3], U[4], 8.2, 9.4, -4.6, -4.5, conc, 'b');
  { const a = U[4], b = U[5]; T.rear([b, -4.5], [a, -4.5], 4.1, cream, [[2.2, 3.8, 2.6, 3.6], [3.8, 9.6, 5.2, 6.6]]); const e = edge([b, ZB], [a, ZB]); wall(O, e.G, 0, e.w, -0.8, 2.8, [{ x0: 0.7, x1: 1.8, y0: 0, y1: 2.1 }], rear, { depth: 0.12, k: 0.9 }); panel(PT, e.G, 0.7, 1.8, 0, 2.1, -0.11, partUV(PARTS.PANEL), C('#8a6a50')); fan(A, [F.p(a, 2.75, ZB), F.p(a, 3.4, -4.5), F.p(b, 3.4, -4.5), F.p(b, 2.75, ZB)], C('#9a9c98')); }
  T.rear([U[7] - 0.18, ZB], [U[5], ZB], 4.2, rear, [[0, 3.6, 1.4, 2.5], [3.6, 7.0, 4.6, 5.9]]); lid(U[5], U[6], -2.5, 8.0, ZB - 0.2, 7.0, greyR); sideW(U[5], -1, ZB, -4.5, 0, 7.2, rear);
  T.tank(-10.5, -9, 7.4, 0.6, 1.0); T.dish(18.2, 7.0, -9, 0.5);

  // ================================================================ 碰撞
  site.floor(U[0], U[7], ZI, ZF); T.floorQuad([[-19.12, 8.2], b0, c0, [U[0], 8.2]]); T.floorQuad([c0, [-13.5, ZF], d0, [U[0], 8.2]]);
  const so = [[-19.12, 8.2], [U[0], 8.2], [U[0], ZI], [U[7], ZI], [19.82, ZB], [-19.98, ZB]]; so.forEach((p, i) => { const q = so[(i + 1) % so.length]; site.seg(p[0], p[1], q[0], q[1]); });
  T.done();
}
