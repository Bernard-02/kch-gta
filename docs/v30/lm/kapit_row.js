// 浮羅岸路頭、貓柱旁邊的一整排店屋（Jalan Padungan 北側、Jalan Chan Chin Ann 轉角，OSM #97918）。從西往東：
// Kapit Hotel 加帛旅社（四層：淺灰牆、綠色粗糙牆面、深灰樓板帶、一條條棕色橫木條、直立的鐵架招牌、斜切轉角上的金字、頂樓白綠相間的直條板）→
// 兩間橘褐色三層高的老店 → 麵新茶室 Mee Sin Cafe（二層）→ 亞歷山大公司 Alexander Company（紅褐直柱、淺藍板）→ 建興公司 Kien Hin Co.（奶黃、紅簷）→
// 福州驛站 Foochow Estay Cafe（灰褐二層、紅浪板屋頂）→ Boonia 畫框店（奶白三層）。東側：刺青店、電話店；北面是後巷。
// 參考：/home/claude/refs/abell/ab_97918_*.jpg（2026-02、2024-09）、user4_column.png。沒看清楚的店名留空；咖啡店的圓形標誌、機油廠牌都不畫，只寫店名。
import { C, LIME, paint, shade, wall, row, shutters, panel, cyl, disc, fan, rod, PARTS, partUV } from '../lmkit.js';
import { rowKit, STROKES } from './busasia_row.js';

const GOLD = { // 轉角的四個金字：每一筆 [x0, y0, x1, y1]，10 × 10
  加: [[.5, 7.2, 4.7, 7.2], [4.7, 7.2, 4.2, 1], [4.2, 1, 3, 1.7], [2.7, 9.6, 2.3, 4.6], [2.3, 4.6, .4, .7], [6, 7.3, 6, 1.1], [6, 7, 9.3, 7], [9.3, 7.3, 9.3, 1.1], [6, 2, 9.3, 2]],
  帛: [[5, 10, 4.1, 8.7], [2.2, 8.5, 2.2, 4.9], [2.2, 8.5, 7.8, 8.5], [7.8, 8.5, 7.8, 4.9], [2.2, 6.8, 7.8, 6.8], [2.2, 5.1, 7.8, 5.1], [1, 3.7, 9, 3.7], [1.2, 3.7, 1.2, .8], [8.8, 3.7, 8.8, .9], [8.8, .9, 7.7, 1.3], [5, 4.9, 5, -.5]],
  旅: [[2.4, 9.9, 3, 8.7], [.4, 8, 4.9, 8], [2.3, 8, 2.1, 5], [2.1, 5, .4, .5], [2.2, 5.6, 4.3, 5.6], [4.3, 5.6, 3.9, .9], [3.9, .9, 2.8, 1.4], [6.6, 9.9, 5.3, 7.2], [6.2, 8.4, 9.7, 8.4], [8.9, 7, 6.1, 5.9], [6.4, 6.2, 6.4, .8], [6.4, .8, 7.6, 1.8], [7.6, 5.9, 8.2, 3.4], [8.2, 3.4, 9.9, .5], [9.3, 5, 7.7, 3.5]],
  社: [[2.2, 9.8, 3, 8.6], [.5, 7.6, 4.2, 7.6], [4.2, 7.6, .3, 3.5], [2.5, 5.6, 2.5, .2], [2.8, 5, 4.3, 3.6], [4.9, 5.9, 9.5, 5.9], [7.2, 9.4, 7.2, 1], [4.4, 1, 9.9, 1]],
};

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
  const arc = (i, col, beam = [HC, 4.0], w = 0.36, dz = 0.42) => { // 騎樓：右邊界的柱子、橫樑
    const a = U[i], b = U[i + 1]; bx(col.B || P, F, a, b, beam[0], beam[1], ZF - 0.35, ZF, col, 'fbd'); const last = i === U.length - 2;
    for (const [x0, x1] of [[a, a + w / 2], [last ? b - w : b - w / 2, b]]) { bx(P, F, x0, x1, -0.8, beam[0], ZF - dz, ZF, col, 'fblr'); bx(nP, F, x0 - 0.01, x1 + 0.01, FLO, 0.5, ZF - dz - 0.01, ZF + 0.012, shade(col, 0.78), 'fblrt'); }
    site.solid(b - w / 2, last ? b : b + w / 2, ZF - dz, ZF); };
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
  { // ---- 福州驛站：灰褐色二層、白色小格窗（一扇推開）、紅浪板屋頂
    const a = U[5], b = U[6], h = { x0: a + 0.85, x1: a + 3.45, y0: 4.95, y1: 6.75 }, wf = C('#eceae2'); arc(5, umber); wal(P, a, b, 4.0, 7.6, [h], umber);
    win(F, h.x0, h.x1, h.y0, h.y1, ZF - 0.16, { n: 8, tr: 0.75, fr: wf, gl: C('#6b7674'), t: 0.06 }); for (const y of [5.4, 5.85]) bx(nQ, F, h.x0, h.x1, y, y + 0.045, ZF - 0.16, ZF - 0.11, wf, 'f');
    { const e = edge([h.x0 - 0.35, ZF + 0.42], [h.x0, ZF]); win(e.G, 0, e.w, 4.98, 6.25, 0, { n: 2, tr: 0.5, fr: wf, gl: C('#6b7674'), t: 0.05 }); bx(Q, e.G, 0, e.w, 4.98, 6.25, -0.03, 0, wf, 'b'); }
    T.sign(F, a + 0.95, a + 3.35, 4.12, 4.8, ZF, '#a89788', (g, W, H, t) => { t('福州驛站', 0.5, 0.3, 0.5, '#e8352a', { f: 'cjk', max: 0.7 }); t('FOOCHOW ESTAY CAFE', 0.5, 0.77, 0.36, '#e8352a'); }, { px: 62, d: 0.03 }); bx(P, F, a + 0.3, b - 0.55, 3.3, 3.98, ZF, ZF + 0.12, white, 'flrtd');
    ac(F, a + 3.95, 4.75, ZF, 0.95); T.pipe(F, b - 0.1, 0.2, 7.3, ZF + 0.02, C('#5f534a')); top(a, b, ZF, 7.6, 5.0, 9.7, -2.6, 7.7, redR, { fc: C('#6d3a34') });
    shopf(5, umber, [[0.6, 3.1, 'roll'], [3.3, 4.1, 'glass', 0.6]]);
  }
  { // ---- Boonia 畫框店：奶白三層，二樓有一片褐色浪板雨遮，三樓是退進去的陽台
    const a = U[6], b = U[7], hs = [{ x0: a + 0.45, x1: a + 1.75, y0: 5.0, y1: 6.7 }, { x0: a + 2.2, x1: b - 0.65, y0: 5.0, y1: 6.7 }]; arc(6, ivory); wal(P, a, b, 4.0, 8.95, hs, ivory); for (const h of hs) win(F, h.x0, h.x1, h.y0, h.y1, ZF - 0.16, { n: 2, tr: 0.72, fr: C('#7d8486'), gl: C('#4d5c60') });
    ac(F, b - 0.7, 4.62, ZF, 1.1); ac(F, a + 1.1, 4.62, ZF, 0.95); bx(P, F, a, a + 0.18, 4, 8.9, ZF, ZF + 0.1, ivory, 'flr'); bx(P, F, b - 0.18, b, 4, 8.9, ZF, ZF + 0.1, ivory, 'flr'); bx(P, F, a, b, 8.85, 8.98, ZF - 0.12, ZF + 0.14, white, 'fbtd'); bx(P, F, a, b, 8.1, 8.2, ZF, ZF + 0.08, ivory, 'ftd');
    { const n = 14, g = (b - a - 0.1) / n; for (let i = 0; i < n; i++) fan(A, [F.p(a + 0.05 + g * i, 6.92, ZF + 0.95), F.p(a + 0.05 + g * (i + 1), 6.92, ZF + 0.95), F.p(a + 0.05 + g * (i + 1), 7.3, ZF + 0.02), F.p(a + 0.05 + g * i, 7.3, ZF + 0.02)], C(i % 2 ? '#64463c' : '#7d5a4e')); for (const x of [a + 0.3, b - 0.3]) rod(nQ, F.p(x, 6.4, ZF + 0.02), F.p(x, 6.92, ZF + 0.9), 0.02, 0.02, C('#55504c'), { seg: 3 }); }
    const zz = ZF - 1.3, q = [{ x0: a + 0.4, x1: a + 1.6, y0: 9.1, y1: 10.0 }, { x0: a + 2.0, x1: a + 2.9, y0: 8.1, y1: 10.05 }, { x0: a + 3.2, x1: b - 0.3, y0: 9.1, y1: 10.0 }]; wall(P, F, a, b, 8.0, 10.35, q, ivory, { z: zz, depth: 0.1, k: 0.82 }); for (const h of q) win(F, h.x0, h.x1, h.y0, h.y1, zz - 0.09, { n: 2, fr: C('#7d8486') });
    fan(P, [F.p(a, 8.08, ZF), F.p(b, 8.08, ZF), F.p(b, 8.08, zz), F.p(a, 8.08, zz)], ivory, 0.85); for (const x of [a, b - 0.16]) bx(P, F, x, x + 0.16, 8.9, 10.35, ZF - 0.2, ZF, ivory, 'fblr'); bx(P, F, a, a + 0.1, 8.0, 10.35, zz, ZF - 0.2, ivory, 'lr', 0.85); bx(P, F, b - 0.1, b, 8.0, 10.35, zz, ZF - 0.2, ivory, 'l', 0.85);
    T.sign(F, a + 0.08, b - 0.02, 3.35, 4.5, ZF + 0.02, '#e2cf72', (g, W, H, t) => { g.fillStyle = '#25274a'; g.fillRect(W * 0.38, H * 0.12, W * 0.46, H * 0.38); t('Boonia', 0.61, 0.33, 0.34, '#f0e8d0', { f: 'serif' }); t('frame gallery', 0.61, 0.76, 0.32, '#3a362c', { f: 'serif', wt: 500 }); }, { px: 62 });
    top(a, b, ZF, 10.35, 5.6, 11.9, -2.6, 10.1, brownR, { wr: 10.2, wl: 7.4, wc: ivory, wB: P, over: 0.55, fc: C('#6a3630'), fh: 0.2 });
    shopf(6, ivory, [[0.35, 2.9, 'glass', 0.5], [3.1, 4.1, 'open', FLO, ['#8a6a42', '#c9b27a', '#5a4a3a']]]);
  }

  // ================================================================ 東側（小巷）：二層素牆、刺青店、電話店
  { bx(P, F, U[7], U[7] + 0.03, 4.0, 10.2, ZF - 0.05, ZF, ivory, 'f'); const e = edge([U[7] + 0.03, ZF], [19.85, ZB]), G = e.G, w = e.w, wh = paint('#dde0e2', 1.4), zc = 16.1, up1 = [{ x0: 4, x1: 5.6, y0: 5, y1: 6.4 }, { x0: 9, x1: 10.6, y0: 8, y1: 9.3 }], hs = [{ x0: 11.6, x1: 14.9, y0: FLO, y1: 2.7 }], h2 = [{ x0: 17.0, x1: 21.2, y0: FLO, y1: 2.8 }, { x0: 22.4, x1: 23.4, y0: 0, y1: 2.2 }], u2 = [{ x0: 17.6, x1: 19.2, y0: 4.8, y1: 6.1 }, { x0: 20.8, x1: 22.4, y0: 4.8, y1: 6.1 }, { x0: 24, x1: 25.2, y0: 4.8, y1: 6.1 }];
    bx(P, G, 0, 2.4, 2.95, 4.0, -0.35, 0, ivory, 'fbd'); wall(P, G, 2.4, zc, -0.8, 4.0, hs, wh, { depth: 0.16 }); wall(P, G, 0, zc, 4.0, 10.25, up1, ivory, { depth: 0.16 }); wall(P, G, zc, w, -0.8, 7.0, [...h2, ...u2].filter((q) => q.y0 < 3), wh, { depth: 0.16 });
    for (const q of [...up1, ...u2]) { win(G, q.x0, q.x1, q.y0, q.y1, q.x0 > zc ? 0.01 : -0.15, { n: 3, fr: C('#c9ccca') }); bx(nP, G, q.x0 - 0.1, q.x1 + 0.1, q.y1 + 0.05, q.y1 + 0.13, 0, 0.4, wh, 'flrtd'); }
    win(G, 11.6, 14.9, FLO, 2.7, -0.15, { n: 3, fr: C('#2a2c2e'), gl: C('#33302e') }); T.sign(G, 11.3, 15.2, 2.95, 3.85, 0.02, '#c86a3a', (g, W, H, t) => { t('TATTOO', 0.5, 0.42, 0.6, '#6d1616'); t('71ST SKIN SLAVERY', 0.5, 0.82, 0.24, '#3a1512'); }, { px: 48 });
    T.open(G, 17.0, 21.2, FLO, 2.8, -0.15, ['#d82a34', '#eceae6', '#5a6066']); T.sign(G, 16.6, 21.6, 3.0, 4.0, 0.02, '#d82a34', (g, W, H, t) => { t('HOTLINK', 0.5, 0.4, 0.56, '#f4f2ee'); t('KEDAI ALAT TELEKOMUNIKASI', 0.5, 0.82, 0.24, '#f4f2ee'); }, { px: 44 }); panel(PT, G, 22.4, 23.4, 0, 2.2, -0.15, partUV(PARTS.PANEL), C('#7c8a86'));
    T.stain(G, 0, w, 3.95, 4.12, 0.02, conc, 0.7, 0.9, 0.35, 0.8); for (const x of [2.5, 7.8, 16.1, 23.8]) T.pipe(G, x, 0, x > zc ? 6.8 : 7.3, 0.02, C('#a9a69c')); for (const [x, y] of [[7.0, 4.7], [12.2, 5.2], [19.9, 4.4], [23.2, 4.5]]) ac(G, x, y, 0, 0.95);
    // 小巷那一段後棟的屋頂
    fan(A, [F.p(U[6], 7.0, ZB), F.p(U[6], 7.0, -2.6), F.p(U[7] - 0.05, 7.0, -2.6), F.p(U[7] - 0.15, 7.0, ZB)], C('#a5574b')); bx(P, F, U[6], U[7] - 0.05, 7.0, 10.1, -2.7, -2.6, ivory, 'b', 0.85);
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
