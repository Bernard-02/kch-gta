// Riverside Majestic（主樓＋商場）前面的整個前場（第 36 版；使用者 2026-12-29：「riverside majestic那邊的也不太準確…還有種一些草樹，建築前面也有籬笆要加上去。左邊那個hotel的停車場比例也不對」）：
//   架高的停車平台（比馬路高約 1 公尺）：邊上一道白牆＋銀色欄杆、十七支旗桿；白牆下面是比人行道低 1.9 公尺的通道，兩間半地下的店開在牆裡；
//   花圃（奇石、姑婆芋、擋土矮牆）、往下和往上的樓梯、直立招牌、保齡球瓶、公車候車亭、路邊直條欄杆；東端車道口的鋪面島和指示牌、酒店前庭的矮牆花台、計程車候車亭。
// 位置、高度是 2026-02／2024-09 的街景反算、對著衛星圖校正的。平面在 tools/data/majestic.json（地圖資料的 D.maj），地面高低在 tools/build_terrain.py 的 majestic()；
// 柏油、停車格、地上的黃字、紅磚和草地都是地圖資料畫的，這裡只蓋立體的東西。店名、飯店名是純文字，商標不畫。
import { C, Frame, rod, fan, shade, WHITE, PARTS, partUV, cyl, lathe, panel, paint } from '../lmkit.js';
import { ball } from './cat_column.js';
import { ground, leaf, fig } from './bazaar_median.js';
import { hedger } from './court_yard.js';

const TAU = Math.PI * 2, rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 2.9) * 43758.5453; return v - Math.floor(v); };
const inPoly = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const LOW = -1.9;          // 半地下通道的地面

export default function build(site, kit) {
  const { w, base, lv, K, N, at: spot } = ground(kit), D = w.D, M = D && D.maj, TR = w.terrain; if (!M || !TR) return;
  const kS = TR.sheetOf(250, -180), kP = TR.sheetOf(285, -184), HS = (x, y) => TR.sheetAt(kS, x, y) - base, HP = (x, y) => TR.sheetAt(kP, x, y) - base;   // 平台那一張、低的通道那一張地面
  const white = paint('#eef0f1'), dirty = paint('#dcdedd'), steel = C('#c3c8cb'), steelD = C('#9aa0a4'), grey = C('#8e9396'), cem = paint('#bdb8ac', 1.15), dark = C('#23272b'), timber = C('#a98658'), blue = C('#1f4fa8'), navy = C('#1d2c5e');
  const from = new Map(), W_ = (x, y, n = 'lwall') => { const B = K(x, y, n); if (!from.has(B)) from.set(B, B.u.length); return B; }, nW = (x, y) => { const B = N(x, y, 'lwall'); if (!from.has(B)) from.set(B, B.u.length); return B; };   // 灰泥貼圖最後放大成素面
  const ed = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = -(b[1] - a[1]) / L; return { w: L, G: new Frame(a[0], -a[1], tx, tz, -tz, tx), at: (x, o = 0) => [a[0] + tx * x - tz * o, a[1] - tz * x - tx * o] }; };   // 兩點之間的牆面：從外面看左 → 右，外面＝行進方向的「右手邊再往前看」（x 往右、z 朝外）
  const V = (p, y) => [p[0], y, -p[1]];
  // 折線：S 累計長度；at(s, o) 沿線 s、往外 o（轉角用角平分線，偏移之後還是連著的）
  const path = (P) => {
    const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const nr = (i) => { const d = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], l = Math.hypot(...d); return [d[1] / l, -d[0] / l]; }, m = P.length;
    const MN = P.map((_, i) => { const a = nr(Math.max(0, i - 1)), b = nr(Math.min(m - 2, i)), k = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / k, (a[1] + b[1]) / k]; });
    const at = (s, o = 0) => { s = Math.max(0, Math.min(S[m - 1], s)); let i = 0; while (i < m - 2 && S[i + 1] < s) i++; const t = (s - S[i]) / (S[i + 1] - S[i]), f = (q) => (P[i][q] + MN[i][q] * o) * (1 - t) + (P[i + 1][q] + MN[i + 1][q] * o) * t; return [f(0), f(1)]; };
    const sx = (x) => { for (let i = 0; i < m - 1; i++) { const [a, b] = [P[i][0], P[i + 1][0]]; if ((x - a) * (x - b) <= 0 && a !== b) return S[i] + (S[i + 1] - S[i]) * (x - a) / (b - a); } return Math.abs(x - P[0][0]) < Math.abs(x - P[m - 1][0]) ? 0 : S[m - 1]; };
    const cuts = (s0, s1, step) => { const q = [s0]; for (const v of [...S.filter((v) => v > s0 + 0.05 && v < s1 - 0.05), s1]) { const a = q[q.length - 1], n = Math.max(1, Math.round((v - a) / step)); for (let i = 1; i <= n; i++) q.push(a + (v - a) * i / n); } return q; };
    return { P, S, len: S[m - 1], at, sx, cuts };
  };
  const seg = (a, b, y0, y1, tall = false) => w.addSeg(a[0], -a[1], b[0], -b[1], tall, y0 === undefined ? undefined : y0 + base, y1 === undefined ? undefined : y1 + base);
  const quad = (B, a, b, c, d, col, k = 1, uv = null) => fan(B, [a, b, c, d], col, k, uv || [[0, 0], [1, 0], [1, 1], [0, 1]]);
  // 鋪在有坡的地面上的一塊（切細、每個角照地面高度）
  const lay = (name, poly, dy, col, k = 1, m = 2.4, h = (x, y) => TR.hd(x, y) - base) => {
    const T3 = window.THREE, tri = T3.ShapeUtils.triangulateShape(poly.map((p) => new T3.Vector2(p[0], p[1])), []), B = K(...poly[0], name);
    const rec = (a, b, c, n) => { const L = [[a, b], [b, c], [c, a]].map(([p, q]) => Math.hypot(p[0] - q[0], p[1] - q[1])), i = L.indexOf(Math.max(...L)); if (L[i] > 1.6 && n < 9) { const [p, q, r] = [[a, b, c], [b, c, a], [c, a, b]][i], mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; rec(p, mid, r, n + 1); rec(mid, q, r, n + 1); return; } const q = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0 ? [a, b, c] : [a, c, b]; fan(B, q.map((p) => V(p, h(...p) + dy)), col, k, q.map((p) => [p[0] / m, p[1] / m])); };
    for (const t of tri) rec(...t.map((i) => poly[i]), 0);
  };
  const box3 = (B, F, x0, x1, y0, y1, z0, z1, col, f = 'fblrt', k = 1) => F.box(B, x0, x1, y0, y1, z0, z1, col, f, 0, k);

  // ================================================================ 平台邊的白牆（從東端往西走，外面＝馬路那一側）
  const WL = path(M.wall.slice().reverse()), top = (s) => HS(...WL.at(s, -0.35)) + 0.14, foot = (s) => { const p = WL.at(s, 0.3); return p[0] > 262.05 && p[0] < 300.9 ? HP(...p) - 0.3 : -0.45; };
  const sEnd = WL.sx(211.2), sL0 = WL.sx(284.7), sL1 = WL.sx(281.35), sA0 = WL.sx(281.2), sA1 = WL.sx(272.3), sB1 = WL.sx(270.3), LIN = -0.06;      // 洗衣店、餐廳、旁邊小招牌的範圍；牆在店面上緣留到 LIN
  { const q = WL.cuts(0, sEnd, 2.2);
    for (const v of [sL0, sL1, sA0, sA1]) if (!q.some((s) => Math.abs(s - v) < 0.02)) q.push(v); q.sort((a, b) => a - b);
    for (let i = 0; i < q.length - 1; i++) {
      const s0 = q[i], s1 = q[i + 1], a = WL.at(s0, 0.06), b = WL.at(s1, 0.06), c = WL.at(s0, -0.3), d = WL.at(s1, -0.3), t0 = top(s0), t1 = top(s1), B = W_(...a), shop = (s0 >= sL0 - 0.03 && s1 <= sL1 + 0.03) || (s0 >= sA0 - 0.03 && s1 <= sA1 + 0.03), y0 = shop ? LIN : foot(s0), y1 = shop ? LIN : foot(s1), k = 0.97 + 0.05 * rnd(i, 3);
      quad(B, V(a, y0), V(b, y1), V(b, t1), V(a, t0), white, k); quad(B, V(a, t0), V(b, t1), V(d, t1), V(c, t0), white, 0.98); quad(B, V(d, t1 - 0.5), V(c, t0 - 0.5), V(c, t0), V(d, t1), white, 0.8);
      const n = N(...a, 'prop'); if (!shop && t0 - y0 > 1.6) for (let j = 0; j < 2; j++) { const u = rnd(i, j + 10), p = WL.at(s0 + (s1 - s0) * u, 0.073), e2 = WL.at(s0 + (s1 - s0) * u + 0.05 + 0.06 * rnd(i, j), 0.073), l = 0.3 + 0.9 * rnd(j, i); quad(n, V(p, t0 - l), V(e2, t0 - l), V(e2, t0 - 0.02), V(p, t0 - 0.02), C('#c9cbc8')); }   // 水痕
    }
    { const a = WL.at(sEnd, 0.06), c = WL.at(sEnd, -0.3); quad(W_(...a), V(a, -0.4), V(c, -0.4), V(c, top(sEnd)), V(a, top(sEnd)), white, 0.9); const e = WL.at(0, 0.06), f = WL.at(0, -0.3); quad(W_(...e), V(f, -0.4), V(e, -0.4), V(e, top(0)), V(f, top(0)), white, 0.95); }
    for (let i = 0; i < 4; i++) { const s = WL.sx(291.6) + i * 0.98, e = ed(WL.at(s, 0.06), WL.at(s + 0.82, 0.06)), n = N(...WL.at(s), 'prop'); panel(n, e.G, 0, e.w, -1.22, -0.86, 0.014, null, C('#5e6367')); for (let j = 0; j < 5; j++) box3(n, e.G, 0, e.w, -1.2 + j * 0.07, -1.165 + j * 0.07, 0.014, 0.05, C('#d0d3d4'), 'ftd'); }       // 通風百葉
    { const s = WL.sx(288.0), e = ed(WL.at(s, 0.06), WL.at(s + 0.45, 0.06)); box3(N(...WL.at(s), 'prop'), e.G, 0, e.w, -1.35, -0.98, 0, 0.22, dark, 'flrtd'); }
  }

  // ================================================================ 銀色欄杆、旗桿：欄杆一截一截夾在旗桿中間
  const sP0 = WL.sx(288.3), sP1 = WL.sx(262.4), NP = 17, pit = (sP1 - sP0) / (NP - 1), oR = -0.14;
  const rail = (s0, s1, h = 0.84, bars = 3) => { // 一截：圓角的框＋三條橫桿
    const Q = K(...WL.at(s0), 'prop'), n = N(...WL.at(s0), 'prop'), P = (t, y) => { const s = s0 + (s1 - s0) * t; return V(WL.at(s, oR), top(s0) * (1 - t) + top(s1) * t + y); }, e = 0.1 / (s1 - s0);
    for (const [a, b] of [[[0, -0.02], [0, h - 0.1]], [[0, h - 0.1], [e, h]], [[e, h], [1 - e, h]], [[1 - e, h], [1, h - 0.1]], [[1, h - 0.1], [1, -0.02]]]) rod(Q, P(...a), P(...b), 0.024, 0.024, steel, { seg: 5 });
    for (let j = 1; j <= bars; j++) rod(n, P(0, h * j / (bars + 1)), P(1, h * j / (bars + 1)), 0.013, 0.013, steel, { seg: 4 });
  };
  const poles = [];
  for (let i = 0; i < NP; i++) {
    const s = sP0 + pit * i, p = WL.at(s, oR), y0 = top(s), flag = i === 7 ? 'sw' : i === 8 ? 'my' : null, y1 = flag ? 9.2 : 8.3, Q = K(...p, 'prop'), F = spot(...p); poles.push(p);
    cyl(Q, F, 0, 0, 0.05, 0.036, y0, y1, C('#d3d6d8'), { seg: 6, m: 0 }); cyl(N(...p, 'prop'), F, 0, 0, 0.11, 0.09, y0, y0 + 0.1, steelD, { seg: 8, m: 0, top: true }); ball(N(...p, 'prop'), F, 0, y1 + 0.04, 0, 0.065, 0.065, 0.065, C('#d9dcdd'), 6, 4);
    if (flag && kit.flags) kit.flags.add({ at: V(p, y0), dir: [0, 1, 0], len: y1 - y0, h: 1.0, w: 1.85, art: flag, pole: false });
    if (i < NP - 1) rail(s + 0.15, s + pit - 0.15);
  }
  const DS = { s0: WL.sx(258.75), n: 7, tr: 0.3 }; DS.s1 = DS.s0 + DS.n * DS.tr; DS.s2 = DS.s1 + 1.35;        // 從紅磚走上平台的樓梯：起點、平台口
  { const run = (a, b, p) => { const n = Math.max(1, Math.round((b - a) / p)), d = (b - a) / n; for (let i = 0; i < n; i++) rail(a + d * i + 0.05, a + d * (i + 1) - 0.05); };
    run(sP1 + 0.15, DS.s1 + 0.02, 2.2); run(DS.s2 - 0.02, sEnd - 0.4, 2.35);
    // 東端轉彎的那一段：一根一根的立柱、比較多橫桿，腳下一排短格柵
    const q = WL.cuts(0.05, sP0 - 0.2, 1.55); for (let i = 0; i < q.length - 1; i++) { const a = q[i], b = q[i + 1], A = (y) => V(WL.at(a, oR), top(a) + y), B2 = (y) => V(WL.at(b, oR), top(b) + y), Q = K(...WL.at(a), 'prop'), n = N(...WL.at(a), 'prop'); rod(Q, A(-0.02), A(1.0), 0.026, 0.026, steel, { seg: 5 }); if (i === q.length - 2) rod(Q, B2(-0.02), B2(1.0), 0.026, 0.026, steel, { seg: 5 }); rod(Q, A(1.0), B2(1.0), 0.026, 0.026, steel, { seg: 5 }); for (const y of [0.24, 0.43, 0.62, 0.81]) rod(n, A(y), B2(y), 0.013, 0.013, steel, { seg: 4 }); rod(n, A(0.12), B2(0.12), 0.01, 0.01, steelD, { seg: 4 }); for (let j = 1; j < 9; j++) { const l = (y) => A(y).map((v, k) => v + (B2(y)[k] - v) * j / 9); rod(n, l(0), l(0.12), 0.007, 0.007, steelD, { seg: 3 }); } }
    // 擋人擋車：整條牆，樓梯口留空
    for (const [a, b] of [[0, DS.s1 + 0.05], [DS.s2 - 0.05, sEnd]]) { const c = WL.cuts(a, b, 6); for (let i = 0; i < c.length - 1; i++) for (const o of [0.04, -0.26]) seg(WL.at(c[i], o), WL.at(c[i + 1], o)); }
    seg(WL.at(0, 0.04), WL.at(0, -0.26));
    // 轉彎外側那一條暗紅色的路緣
    const c = WL.cuts(0.1, WL.sx(289.5), 1.4); for (let i = 0; i < c.length - 1; i++) { const a = WL.at(c[i], -0.31), b = WL.at(c[i + 1], -0.31), d = WL.at(c[i + 1], -0.62), e = WL.at(c[i], -0.62), h = (p) => HS(...p) + 0.03; quad(W_(...a), V(a, h(a)), V(b, h(b)), V(d, h(d)), V(e, h(e)), paint('#7d4a40', 1.15)); } }

  // ================================================================ 白牆裡面兩間半地下的店
  { const art = (ww, hh, px, f) => kit.art(ww * px, hh * px, f), S = (s) => K(...WL.at(s), 'lsign');
    const room = (s0, s1, dp, wc, fc) => { // 凹進去的空間：地板、天花板、背牆、兩側
      const o = (s, d) => WL.at(s, d), n = K(...o(s0, 0), 'prop'), q = [o(s0, 0.05), o(s1, 0.05), o(s1, -dp), o(s0, -dp)], f = LOW + 0.03, c = LIN;
      const g0 = o(s0, 0.42), g1 = o(s1, 0.42), h0 = o(s0, 0.2), h1 = o(s1, 0.2);          // 地板、天花板往外多伸一點：白牆的線中間有轉折，貼著直線切會漏一條縫
      quad(n, V(g0, f), V(g1, f), V(q[2], f), V(q[3], f), fc, 0.85); quad(n, V(g0, f - 0.1), V(g1, f - 0.1), V(g1, f), V(g0, f), fc, 0.7); quad(n, V(q[3], c), V(q[2], c), V(h1, c), V(h0, c), C('#8b8f90'), 0.7); quad(n, V(q[3], f), V(q[2], f), V(q[2], c), V(q[3], c), wc, 0.62); quad(n, V(q[0], f), V(q[3], f), V(q[3], c), V(q[0], c), wc, 0.75); quad(n, V(q[2], f), V(q[1], f), V(q[1], c), V(q[2], c), wc, 0.75);
      return ed(q[3], q[2]); };
    const board = (s0, s1, y0, y1, uv, o = 0.2, dk = navy) => { const e = ed(WL.at(s0, o), WL.at(s1, o)), n = K(...WL.at(s0), 'prop'); box3(n, e.G, 0, e.w, y0, y1, -o + 0.06, 0, dk, 'blrtd'); panel(S(s0), e.G, 0, e.w, y0, y1, 0.003, uv, WHITE, 1.15); return e; };
    // 洗衣店
    { const e = room(sL0, sL1, 2.6, C('#d9dde0'), C('#a9a69e')), n = N(...WL.at(sL0), 'prop'), g = N(...WL.at(sL0), 'glass');
      const uv = art(3.7, 0.78, 88, (g2, W, H) => { g2.fillStyle = '#16264f'; g2.fillRect(0, 0, W, H); g2.fillStyle = '#7fb2dd'; g2.beginPath(); g2.moveTo(0, H); g2.quadraticCurveTo(W * 0.3, H * 0.78, W * 0.62, H * 0.93); g2.quadraticCurveTo(W * 0.85, H, W, H * 0.86); g2.lineTo(W, H); g2.fill(); g2.fillStyle = '#f3f6fa'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '700 38px "Barlow Condensed", "Arial Narrow", Arial, sans-serif'; const t = 'LAUNDRY SHOP', k = W * 0.84 / g2.measureText(t).width; g2.save(); g2.translate(W / 2, H * 0.47); g2.scale(k, 1.12); g2.fillText(t, 0, 0); g2.restore(); });
      board(sL0, sL1, 0.16, 0.94, uv); const f = ed(WL.at(sL0, 0.06), WL.at(sL1, 0.06)), G = f.G;
      for (let j = 0; j < 4; j++) fan(K(...WL.at(sL0), 'awn'), [G.p(f.w * j / 4, -0.42, 1.0), G.p(f.w * (j + 1) / 4 - 0.04, -0.42, 1.0), G.p(f.w * (j + 1) / 4 - 0.04, 0.1, 0.05), G.p(f.w * j / 4, 0.1, 0.05)], C('#8fa3ab'), 0.95 + 0.08 * (j % 2));       // 透光板小雨棚
      panel(g, G, 0.15, 1.35, LOW + 0.05, LIN - 0.05, -0.25, null, C('#4f6a70')); for (const x of [0.15, 0.75, 1.35]) box3(n, G, x - 0.03, x + 0.03, LOW, LIN, -0.27, -0.2, steel, 'flr'); box3(n, G, 1.5, 1.75, LOW, LIN, -2.5, 0, white, 'flr'); box3(n, G, 0.8, 1.2, -1.2, -1.02, -0.24, -0.235, C('#e07a2c'), 'f');
      for (let j = 0; j < 2; j++) { box3(n, G, 2.0 + j * 0.8, 2.72 + j * 0.8, LOW, LOW + 1.0, -2.55, -1.9, C('#dfe3e6'), 'flrt'); for (const yy of [0.5]) { const u = ed(WL.at(sL0 + 2.0 + j * 0.8, -1.89), WL.at(sL0 + 2.72 + j * 0.8, -1.89)); lathe(n, new Frame(...(() => { const p = u.G.p(0.36, 0, 0.0); return [p[0], p[2]]; })(), 1, 0, 0, 1), 0, 0, [[0.001, LOW + yy]], dark, { seg: 3 }); panel(n, u.G, 0.14, 0.58, LOW + 0.3, LOW + 0.74, 0.012, null, C('#4a5660')); } } void e; }
    // 餐廳：黑底綠字的長招牌，裡面木隔間、桌椅
    { const e = room(sA0, sA1, 3.2, C('#a89a86'), C('#8d8a82')), n = N(...WL.at(sA0), 'prop'), len = sA1 - sA0;
      const uv = art(10.6, 1.42, 58, (g, W, H) => { g.fillStyle = '#141416'; g.fillRect(0, 0, W, H); g.strokeStyle = '#2b2b2e'; g.lineWidth = 2; g.strokeRect(2, 2, W - 4, H - 4); g.textBaseline = 'middle'; g.textAlign = 'left'; const sf = '"Barlow Condensed", "Arial Narrow", Arial, sans-serif';
        const put = (t, f, x, y, w2, c, s2 = 1) => { g.font = f; g.save(); g.translate(x, y); g.scale(w2 / g.measureText(t).width, s2); g.fillStyle = c; g.fillText(t, 0, 0); g.restore(); };
        put('RESTORAN', `600 13px ${sf}`, 14, 13, 62, '#d8d6cc'); g.strokeStyle = '#d9d4c4'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(58, H * 0.55, 34, 22, 0, 0, 7); g.stroke(); g.fillStyle = '#c8332b'; g.beginPath(); g.ellipse(92, H * 0.68, 18, 7, 0, 0, 7); g.fill();
        put('AZAD ISLAMIC', `800 48px ${sf}`, 122, H * 0.6, 318, '#27a24a', 1.05); put('RESTAURANT', `800 26px ${sf}`, 452, H * 0.7, 140, '#e9e9e4', 1.1);
        g.strokeStyle = '#d9d9d2'; g.lineWidth = 3; g.beginPath(); for (let x = 262; x < 380; x += 4) g.lineTo(x, H * 0.22 + Math.sin(x * 0.22) * 4); g.stroke(); });
      board(sA0, sA1, -0.05, 1.37, uv, 0.24, C('#141416')); const f = ed(WL.at(sA0, 0), WL.at(sA1, 0)), G = f.G; for (let j = 0; j < 14; j++) ball(n, spot(...WL.at(sA0 + 0.3 + j * 0.76, 0.32)), 0, 1.42, 0, 0.045, 0.045, 0.045, C('#f4f1e4'), 5, 3);
      for (const [x, ww, h, c] of [[0.4, 1.5, 1.05, '#b07a4a'], [3.0, 1.2, 1.75, '#a06a40'], [6.6, 1.0, 1.6, '#8f9aa0']]) box3(n, G, x, x + ww, LOW, LOW + h, -1.5, -1.2, C(c), 'flrt'); for (const x of [2.55, 5.1, 7.8]) { box3(n, G, x - 0.05, x + 0.05, LOW, LIN, -0.2, -0.1, dark, 'flr'); }
      for (let j = 0; j < 4; j++) { const x = 1.2 + j * 2.1, tb = C(j % 2 ? '#d6d2c8' : '#c9b08a'); box3(n, G, x, x + 1.1, LOW + 0.72, LOW + 0.76, -0.95, -0.3, tb, 'fblrtd'); box3(n, G, x + 0.5, x + 0.6, LOW, LOW + 0.72, -0.65, -0.55, dark, 'fblr'); for (const [a, b] of [[-0.45, -0.6], [1.15, -0.6]]) { box3(n, G, x + a, x + a + 0.38, LOW + 0.42, LOW + 0.46, b - 0.2, b + 0.18, C('#b8bcc0'), 'fblrt'); for (const u of [0.02, 0.32]) box3(n, G, x + a + u, x + a + u + 0.04, LOW, LOW + 0.42, b - 0.02, b + 0.02, dark, 'fblr'); } }
      void e; void len; }
    // 隔壁的白色小招牌（空白的橫條、一個灰圈，不寫看不清楚的字）
    { const uv = art(2.0, 0.62, 60, (g, W, H) => { g.fillStyle = '#f2f1ee'; g.fillRect(0, 0, W, H); g.fillStyle = '#d58a9a'; g.fillRect(W * 0.06, H * 0.28, W * 0.5, H * 0.16); g.fillStyle = '#b9bcc0'; g.fillRect(W * 0.06, H * 0.56, W * 0.58, H * 0.12); g.strokeStyle = '#7d8288'; g.lineWidth = 4; g.beginPath(); g.arc(W * 0.84, H * 0.5, H * 0.28, 0, 7); g.stroke(); }); board(sA1 + 0.05, sB1, 0.28, 0.92, uv, 0.12, white); }
  }

  // ================================================================ 花圃的擋土矮牆、往下的兩道樓梯
  const retain = (pts, t = 0.22, h = 0.09) => { const L = path(pts), q = L.cuts(0, L.len, 2.4); for (let i = 0; i < q.length - 1; i++) { const a = L.at(q[i], 0.04), b = L.at(q[i + 1], 0.04), c = L.at(q[i], -t), d = L.at(q[i + 1], -t), B = W_(...a), l0 = HP(...a) - 0.3, l1 = HP(...b) - 0.3; quad(B, V(a, l0), V(b, l1), V(b, h), V(a, h), white, 0.94); quad(B, V(a, h), V(b, h), V(d, h), V(c, h), white, 1); quad(B, V(d, -0.3), V(c, -0.3), V(c, h), V(d, h), white, 0.9); seg(L.at(q[i], 0), L.at(q[i + 1], 0)); } return L; };
  { const P = M.pit; retain(P.slice(5, 11)); retain([[262.0, -169.9], ...P.slice(1, 3), [272.95, -175.0]]);
    // 中間那一道：從紅磚旁的平台往南走下去
    const A = [273.1, -174.7], B2 = [278.0, -176.7], e = ed(A, B2), G = e.G, n = 11, td = 0.26, run = n * td, Q = W_(...A), q = K(...A, 'prop');
    for (let i = 0; i < n; i++) { const y = LOW * (i + 1) / 12; box3(Q, G, 0, e.w, y - 0.3, y, i * td, (i + 1) * td, cem, 't', i % 2 ? 0.95 : 1.05); fan(Q, [G.p(0, y, i * td), G.p(e.w, y, i * td), G.p(e.w, y + 0.159, i * td), G.p(0, y + 0.159, i * td)], cem, 0.78); } fan(Q, [G.p(0, LOW, run), G.p(e.w, LOW, run), G.p(e.w, LOW * 11 / 12, run), G.p(0, LOW * 11 / 12, run)], cem, 0.78);
    for (const x of [0, e.w]) { const o = x ? 0.16 : -0.16, a = Math.min(x, x + o), b = Math.max(x, x + o), T = (z) => LOW * z / run + 0.18; for (const [m, f] of [[a, 1], [b, 0]]) { const p = [G.p(m, LOW - 0.2, f ? 0 : run + 0.15), G.p(m, LOW - 0.2, f ? run + 0.15 : 0), G.p(m, T(run + 0.15), f ? run + 0.15 : 0), G.p(m, 0.18, 0)]; fan(Q, f ? p : [p[0], p[1], G.p(m, 0.18, 0), G.p(m, T(run + 0.15), run + 0.15)], white, 0.9); } fan(Q, [G.p(a, T(run + 0.15), run + 0.15), G.p(b, T(run + 0.15), run + 0.15), G.p(b, 0.18, 0), G.p(a, 0.18, 0)], white, 1); fan(Q, [G.p(a, LOW - 0.2, run + 0.15), G.p(b, LOW - 0.2, run + 0.15), G.p(b, T(run + 0.15), run + 0.15), G.p(a, T(run + 0.15), run + 0.15)], white, 0.95); seg(e.at(x, 0), e.at(x, run + 0.1)); }
    const hand = (x) => { const R = (z, y) => G.p(x, LOW * z / run + y, z); for (const z of [0.05, run / 2, run - 0.05]) rod(q, R(z, 0), R(z, 0.88), 0.024, 0.024, steel, { seg: 5 }); rod(q, R(0.05, 0.88), R(run - 0.05, 0.88), 0.026, 0.026, steel, { seg: 5 }); rod(N(...A, 'prop'), R(0.05, 0.45), R(run - 0.05, 0.45), 0.014, 0.014, steel, { seg: 4 }); }; for (const x of [0.05, e.w / 2, e.w - 0.05]) hand(x);
    // 西頭那一道：順著通道往東走下去（一階一階照東西向切）
    const x0 = 262, tr = 0.27, m = 12, lin = (L, x) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < x) i++; return L[i][1] + (L[i + 1][1] - L[i][1]) * (x - L[i][0]) / (L[i + 1][0] - L[i][0]); }, yS = (x) => lin(M.wall, x) + 0.05, yN = (x) => lin(M.pit, x) - 0.05, B3 = W_(262, -171);
    for (let i = 0; i <= m; i++) { const a = x0 + tr * i, b = a + tr, y = i < m ? LOW * (i + 1) / 13 : LOW, up = LOW * i / 13; quad(B3, V([a, yS(a)], y), V([a, yN(a)], y), V([a, yN(a)], up), V([a, yS(a)], up), cem, 0.8); if (i < m) quad(B3, V([a, yS(a)], y), V([b, yS(b)], y), V([b, yN(b)], y), V([a, yN(a)], y), cem, i % 2 ? 0.95 : 1.05); }
    for (const f of [0.1, 0.55]) { const R = (t, y) => { const x = x0 + t * tr * m, u = yN(x) + (yS(x) - yN(x)) * f; return V([x, u], LOW * t + y); }, k = K(262, -171, 'prop'); for (const t of [0.02, 0.5, 0.98]) rod(k, R(t, 0), R(t, 0.9), 0.024, 0.024, steel, { seg: 5 }); rod(k, R(0.02, 0.9), R(0.98, 0.9), 0.026, 0.026, steel, { seg: 5 }); rod(N(262, -171, 'prop'), R(0.02, 0.45), R(0.98, 0.45), 0.014, 0.014, steel, { seg: 4 }); }
    w.addGround && w.addGround((X, Z, py, steps) => {
      const x = X, y = -Z; if (x < 255 || x > 280 || y > -165 || y < -181) return -1e9; let h = -1e9;
      if (x >= x0 && x < x0 + tr * m && y < yN(x) + 0.1 && y > yS(x) - 0.1) h = LOW * (steps ? (Math.floor((x - x0) / tr) + 1) / 13 : (x - x0) / (tr * m));
      const dx = X - G.ax, dz = Z - G.az, u = dx * G.tx + dz * G.tz, v = dx * G.nx + dz * G.nz; if (u > -0.1 && u < e.w + 0.1 && v >= 0 && v < run) h = LOW * (steps ? (Math.floor(v / td) + 1) / 12 : v / run);
      return h > -1e8 && h <= py - base + 1.3 ? h + base : -1e9;
    });
  }

  // ================================================================ 從紅磚走上平台的樓梯（貼著白牆往西上）
  { const { s0, s1, s2, n, tr } = DS, W2 = 1.3, H = 1.13, G = ed(WL.at(s0, 0.06), WL.at(s2, 0.06)).G, L = s2 - s0, B = W_(...WL.at(s0)), Q = K(...WL.at(s0), 'prop'), q = N(...WL.at(s0), 'prop'), up = (i) => H * (i + 1) / (n + 1);
    for (let i = 0; i < n; i++) { box3(B, G, i * tr, (i + 1) * tr, up(i), up(i), 0, W2, cem, 't'); fan(B, [G.p(i * tr, up(i) - H / (n + 1), 0), G.p(i * tr, up(i) - H / (n + 1), W2), G.p(i * tr, up(i), W2), G.p(i * tr, up(i), 0)].reverse(), cem, 0.78); }
    fan(B, [G.p(n * tr, H - H / (n + 1), W2), G.p(n * tr, H - H / (n + 1), 0), G.p(n * tr, H, 0), G.p(n * tr, H, W2)], cem, 0.78); box3(B, G, n * tr, L, H, H, -0.36, W2, cem, 't'); box3(B, G, n * tr, L, -0.3, H, 0, W2, white, 'fr');
    fan(B, [G.p(0, -0.3, W2 + 0.08), G.p(n * tr, -0.3, W2 + 0.08), G.p(n * tr, H + 0.05, W2 + 0.08), G.p(0, 0.16, W2 + 0.08)], white, 0.95); fan(B, [G.p(0, 0.16, W2 + 0.08), G.p(n * tr, H + 0.05, W2 + 0.08), G.p(n * tr, H + 0.05, W2), G.p(0, 0.16, W2)], white); fan(B, [G.p(0, -0.3, W2), G.p(0, -0.3, W2 + 0.08), G.p(0, 0.16, W2 + 0.08), G.p(0, 0.16, W2)], white, 0.9);
    const line = (a, b, z0, z1, posts) => { for (const y of [0.92, 0.62, 0.32]) rod(y > 0.9 ? Q : q, G.p(a[0], a[1] + y, z0), G.p(b[0], b[1] + y, z1), y > 0.9 ? 0.026 : 0.014, y > 0.9 ? 0.026 : 0.014, steel, { seg: 5 }); for (let i = 0; i <= posts; i++) { const t = i / posts, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t, z = z0 + (z1 - z0) * t; rod(Q, G.p(x, y, z), G.p(x, y + 0.92, z), 0.024, 0.024, steel, { seg: 5 }); } };
    const o = W2 + 0.02; line([0.05, 0.14], [n * tr, H], o, o, 2); line([n * tr, H], [L - 0.04, H], o, o, 1); line([L - 0.04, H], [L - 0.04, H], o, 0.02, 1); line([0.05, 0.14], [n * tr, H], 0.1, 0.1, 2);
    const pt = (x, z) => { const p = G.p(x, 0, z); return [p[0], -p[2]]; }; seg(pt(0, W2 + 0.04), pt(L, W2 + 0.04)); seg(pt(L, W2 + 0.04), pt(L, -0.2));
    w.addGround && w.addGround((X, Z, py, steps) => { const dx = X - G.ax, dz = Z - G.az, u = dx * G.tx + dz * G.tz, v = dx * G.nx + dz * G.nz; if (u < 0 || u > L || v > W2 || v < (u > n * tr ? -0.4 : -0.1)) return -1e9; const h = u >= n * tr ? H : H * (steps ? (Math.floor(u / tr) + 1) / (n + 1) : u / (n * tr)); return h <= py - base + 0.75 ? h + base : -1e9; });
  }

  // ================================================================ 奇石、姑婆芋、灌木
  const hedge = hedger(kit); let hid = 700; const su = partUV(PARTS.SHRUB);
  const crag = (B, x, y, r, h, id, y0, lean) => { // 灰黑色、有皺褶的石灰岩：一圈一圈往上縮，每一圈的半徑亂跳，頂上是歪的平頂
    const m = 9, prof = [[0.96, -0.12], [1.06, 0.14], [0.98, 0.34], [0.84, 0.55], [0.66, 0.76], [0.42, 0.94]], c = [C('#4c5053'), C('#5d6163'), C('#3d4144'), C('#6e7272')];
    const R = prof.map(([q, t], j) => Array.from({ length: m }, (_, i) => { const a = i / m * TAU + id, k = q * r * (0.74 + 0.42 * rnd(id * 9 + i, j) + (i % 2 ? 0.1 : -0.06)); return [x + Math.cos(a) * k + lean[0] * t, y0 + h * t * (j > 2 ? 0.86 + 0.26 * rnd(id + i, j + 20) : 1), -(y + Math.sin(a) * k * 0.72 + lean[1] * t)]; }));
    for (let j = 0; j < 5; j++) for (let i = 0; i < m; i++) { const i1 = (i + 1) % m, k = 0.62 + 0.55 * rnd(id * 3 + i, j + 40); fan(B, [R[j][i], R[j][i1], R[j + 1][i1]], c[(i * 3 + j) % 4], k); fan(B, [R[j][i], R[j + 1][i1], R[j + 1][i]], c[(i + j + 1) % 4], k * 1.12); }
    const t = [x + lean[0], y0 + h * 0.97, -(y + lean[1])]; for (let i = 0; i < m; i++) fan(B, [R[5][i], R[5][(i + 1) % m], t], c[i % 4], 0.95); };
  const rock = (x, y, r, h, id) => { const B = K(x, y, 'prop'), y0 = lv(x, y); crag(B, x, y, r * 0.72, h, id, y0, [(rnd(id, 90) - 0.5) * r * 0.5, 0]); const n = r > 0.55 ? 3 : 1; for (let i = 0; i < n; i++) { const a = rnd(id, i + 50) * 0.8 + i * 2.6 + 0.4, d = r * 0.75; crag(i ? N(x, y, 'prop') : B, x + Math.cos(a) * d * 1.15, y + Math.sin(a) * d * 0.55, r * (0.42 + 0.2 * rnd(id, i)), h * (0.4 + 0.35 * rnd(id, i + 5)), id * 7 + i, y0, [Math.cos(a) * r * 0.12, 0]); } w.addCircle(x, -y, r * 0.8); };
  for (const [x, y, r, h, id] of [[297.0, -185.2, 0.95, 0.95, 1], [295.9, -186.7, 0.8, 0.75, 2], [293.4, -184.9, 0.5, 1.05, 4], [287.9, -182.0, 0.75, 0.8, 5], [283.2, -178.8, 0.9, 0.75, 8], [270.6, -173.0, 0.85, 1.35, 10], [271.8, -174.4, 0.45, 0.6, 11]]) rock(x, y, r, h, id);
  { const taro = (x, y, s, id) => { const B = N(x, y, 'awn'), n = N(x, y, 'prop'), y0 = lv(x, y), g = [C('#6fa53a'), C('#5b9232'), C('#86b647'), C('#c9a83a')]; for (let i = 0; i < 15; i++) { const a = i * 2.4 + rnd(id, 1), t = i / 15, h = s * (0.45 + 0.85 * (1 - t * 0.6) * (0.7 + 0.5 * rnd(id, i))), o = s * (0.16 + 0.55 * t), p = [x + Math.cos(a) * o, y0 + h, -y + Math.sin(a) * o]; rod(n, [x + Math.cos(a) * 0.08, y0, -y + Math.sin(a) * 0.08], p, 0.022, 0.014, C('#7fa04a'), { seg: 4 }); fig(B, p, a + 0.4 * (rnd(i, id) - 0.5), 0.55 - 0.75 * t, s * (0.62 + 0.25 * rnd(i, id + 2)), s * 0.24, g[i === 13 ? 3 : i % 3], 0.8 + 0.35 * rnd(i, id + 5)); } const F2 = K(x, y, 'leaf'); for (let i = 0; i < 2; i++) { const a = i * 1.57 + 0.4, c = Math.cos(a) * s * 0.7, d = Math.sin(a) * s * 0.7; F2.quad([x - c, y0, -y - d], [x + c, y0, -y + d], [x + c, y0 + s * 1.1, -y + d], [x - c, y0 + s * 1.1, -y - d], su, { r: 1.2, g: 1.3, b: 0.8 }, [0.5, 0.5, 0.95, 0.95], [0, 1, 0]); } };
    taro(297.9, -186.3, 1.35, 1); taro(296.2, -184.9, 1.0, 2); taro(292.3, -183.9, 0.7, 3); }
  // 一叢灌木：裡面一團深色的底，外面貼滿一片片小葉叢，輪廓毛毛的（不是光滑的球）。kd：0 深綠、1 綠、2 黃綠、3 開紅花的矮叢
  const TN = [{ r: 0.5, g: 0.62, b: 0.5 }, { r: 0.72, g: 0.82, b: 0.6 }, { r: 1.35, g: 1.15, b: 0.5 }, { r: 0.62, g: 0.72, b: 0.52 }], FLW = [C('#e0532c'), C('#ee7a34'), C('#d63a26')];
  const mound = (x, y, r, h, id, kd = 0, y0 = lv(x, y), solid = true) => {
    const Q = K(x, y, 'hedge'), B = N(x, y, 'leaf'), far = K(x, y, 'leaf'), t = TN[kd], v = 0.8 + 0.35 * rnd(id, 90), sg = 10, prof = [[0.8, -0.1], [0.94, 0.2], [0.9, 0.5], [0.66, 0.8], [0.3, 0.95], [0, 0.98]], P = (i, j) => { const a = TAU * (i % sg) / sg + id, q = prof[j][0] * r * (0.86 + 0.26 * rnd(id * 17 + (i % sg), j)); return [x + Math.cos(a) * q, y0 + h * prof[j][1] * (j === 5 ? 1 : 0.92 + 0.16 * rnd(id + (i % sg), j + 9)), -y + Math.sin(a) * q]; };
    for (let j = 0; j < 5; j++) for (let i = 0; i < sg; i++) { const k = (0.28 + 0.13 * j) * v, u = (a, b) => [a * 0.5 * r, b * 0.35 * h], q = [P(i + 1, j), P(i, j), P(i, j + 1), P(i + 1, j + 1)]; fan(Q, j < 4 ? q : q.slice(0, 3), t, [k, k, k + 0.13 * v, k + 0.13 * v].slice(0, j < 4 ? 4 : 3), j < 4 ? [u(i + 1, j), u(i, j), u(i, j + 1), u(i + 1, j + 1)] : [u(i + 1, j), u(i, j), u(i, j + 1)]); }
    const n = Math.round(20 + 36 * r * (r + h)), tc = { r: t.r * 2.1, g: t.g * 1.8, b: t.b * 1.6 };
    for (let i = 0; i < n; i++) { const e = 0.04 + 0.92 * (i + 0.5) / n, a = i * 2.39996 + id, q = Math.sqrt(1 - e * e) * 0.72 + 0.24, c = Math.cos(a), d = Math.sin(a), bx = x + c * r * q * 0.92, bz = -y + d * r * q * 0.92, by = y0 + h * e * 0.86, s = (0.16 + 0.12 * rnd(i, id)) * (0.75 + 0.4 * r), o = s * (0.35 + 0.8 * (1 - e)), k = (0.55 + 0.6 * e) * (0.78 + 0.45 * rnd(i, id + 5)) * v;
      (i % 5 ? B : far).quad([bx + d * s, by - s * 0.6, bz - c * s], [bx - d * s, by - s * 0.6, bz + c * s], [bx - d * s + c * o, by + s * 1.15, bz + c * s + d * o], [bx + d * s + c * o, by + s * 1.15, bz - c * s + d * o], su, tc, [k * 0.7, k * 0.7, k * 1.1, k * 1.1], [c * 0.6, 0.8, d * 0.6]); }
    if (kd === 3) for (let i = 0; i < 22 * r * r + 8; i++) { const e = 0.35 + 0.62 * rnd(i, id + 7), a = i * 2.4 + 1, q = (Math.sqrt(1 - e * e) * 0.72 + 0.3) * r; ball(N(x, y, 'awn'), spot(x + Math.cos(a) * q, y - Math.sin(a) * q), 0, y0 + h * e * 0.95 + 0.04, 0, 0.055 + 0.03 * rnd(i, 1), 0.045, 0.06, FLW[i % 3], 5, 2); }
    if (solid) w.addCircle(x, -y, r * 0.75);
  };
  const tuft = (x, y, r, h, id, t = 1, y0 = lv(x, y)) => { const B = (id % 3 ? N : K)(x, y, 'leaf'); for (let i = 0; i < 3; i++) { const a = rnd(id, 1) * 3 + i * Math.PI / 3, c = Math.cos(a) * r, s = Math.sin(a) * r, k = (0.8 + 0.35 * rnd(id, 5)) * t; B.quad([x - c, y0 - 0.06, -y - s], [x + c, y0 - 0.06, -y + s], [x + c, y0 + h, -y + s], [x - c, y0 + h, -y - s], su, WHITE, [k * 0.6, k * 0.6, k, k], [0, 1, 0]); } };
  for (let i = 0; i < 17; i++) { const t = i / 16, x = 279.6 + 11 * t, y = -178.7 - 7.25 * t; tuft(x + 0.4 * rnd(i, 2), y + 0.5 * (rnd(i, 3) - 0.5), 0.42, 0.45 + 0.35 * rnd(i, 4), i + 20, 0.85, LOW); }                                     // 低通道牆腳
  for (let i = 0; i < 26; i++) { const s = WL.sx(246.5) + (WL.sx(213.5) - WL.sx(246.5)) * i / 25, p = WL.at(s, 0.42 + 0.15 * rnd(i, 6)); if (rnd(i, 8) > 0.2) mound(p[0], p[1], 0.3 + 0.12 * rnd(i, 9), 0.4 + 0.45 * rnd(i, 7), i + 50, [1, 0, 1, 2, 3][i % 5], 0, false); }                                 // 西段白牆腳
  for (const [x, y, h] of [[267.6, -171.7, 0.6], [269.3, -172.3, 0.5], [273.3, -173.5, 0.5], [281.0, -176.6, 0.4], [290.6, -182.0, 0.45], [294.6, -186.6, 0.55]]) mound(x, y, 0.38 + 0.2 * h, h, Math.round(x), Math.round(x) % 3, lv(x, y), false);

  // ================================================================ 直立招牌（木框、藍底；純文字）、保齡球瓶、小立牌
  { const x = 295.2, y = -185.55, F = (() => { const a = 0.28; return new Frame(x, -y, Math.sin(a), Math.cos(a) * -1, Math.cos(a), Math.sin(a)); })(), Q = K(x, y, 'prop'), n = N(x, y, 'prop'), L = K(x, y, 'lsign'), h = 0.62;     // F 的正面（z）朝東南東
    const uv = kit.art(120, 210, (g, W, H) => { g.fillStyle = '#eef0f2'; g.fillRect(0, 0, W, H); g.fillStyle = '#1b3f86'; g.fillRect(W * 0.1, H * 0.06, W * 0.8, H * 0.86); g.strokeStyle = '#8fb4e2'; g.lineWidth = 2; g.strokeRect(W * 0.14, H * 0.085, W * 0.72, H * 0.81); g.fillStyle = '#f4f6fa'; g.textAlign = 'center'; g.textBaseline = 'middle'; const put = (t, yy, w2, s) => { g.font = `600 ${s}px Georgia, "Times New Roman", serif`; g.save(); g.translate(W / 2, yy); g.scale(w2 / g.measureText(t).width, 1); g.fillText(t, 0, 0); g.restore(); }; put('RIVERSIDE', H * 0.42, W * 0.62, 20); put('MAJESTIC', H * 0.54, W * 0.62, 20); g.fillRect(W * 0.3, H * 0.62, W * 0.4, 1.5); g.fillRect(W * 0.3, H * 0.33, W * 0.4, 1.5); });
    const faces = [0, 1, 2, 3].map((i) => { const c = [1, 0, -1, 0][i], s = [0, 1, 0, -1][i], o = F.p(0, 0, 0); return new Frame(o[0], o[2], F.tx * c - F.nx * s, F.tz * c - F.nz * s, F.nx * c + F.tx * s, F.nz * c + F.tz * s); });
    F.box(Q, -h, h, 0.75, 6.2, -h, h, C('#e6e8ea'), 't', 0);
    for (const G of faces) { panel(Q, G, -h, h, 0.75, 1.75, h, null, C('#dfe2e4')); panel(Q, G, -h, h, 1.75, 3.9, h, null, blue); for (const yy of [2.45, 3.18]) panel(n, G, -h, h, yy, yy + 0.02, h + 0.013, null, shade(blue, 0.6)); panel(L, G, -h, h, 3.94, 6.2, h, uv, WHITE, 1.1); }
    for (const [px, pz] of [[-h - 0.12, h - 0.05], [h + 0.12, h - 0.05]]) box3(Q, F, px - 0.12, px + 0.12, -0.2, 6.45, pz - 0.11, pz + 0.11, timber, 'fblrt'); for (const [px, pz] of [[-h, -h], [h, -h]]) box3(Q, F, px - 0.07, px + 0.07, -0.2, 0.8, pz - 0.07, pz + 0.07, C('#6d7276'), 'fblr');
    const wd = C('#9a8a58'); for (const z of [h + 0.18, -h - 0.18]) { box3(Q, F, -1.25, 1.25, 0.72, 0.86, z - 0.06, z + 0.06, wd, 'fblrtd'); box3(n, F, -1.25, 1.25, 0.12, 0.22, z - 0.05, z + 0.05, wd, 'fblrtd'); for (const px of [-1.15, 0, 1.15]) box3(Q, F, px - 0.07, px + 0.07, -0.1, 0.72, z - 0.06, z + 0.06, wd, 'fblr'); for (const s of [-1, 1]) rod(n, F.p(1.1 * s, 0.15, z), F.p(0.1 * s, 0.74, z), 0.045, 0.045, wd, { seg: 4 }); }
    site.solid(-1.2, 1.2, -h - 0.2, h + 0.2, undefined, undefined, F); }
  { const x = 272.5, y = -174.1, F = spot(x, y), Q = K(x, y, 'prop'), y0 = 0.8, prof = [[0.2, 0], [0.26, 0.06], [0.36, 0.55], [0.4, 0.9], [0.34, 1.35], [0.2, 1.78], [0.135, 2.05], [0.15, 2.22], [0.2, 2.42], [0.21, 2.56], [0.15, 2.76], [0.001, 2.85]].map(([r, h]) => [r, h + y0]);
    lathe(Q, F, 0, 0, prof, C('#f3f3f0'), { seg: 16 }); for (const h of [1.86, 2.02]) cyl(N(x, y, 'prop'), F, 0, 0, h < 1.9 ? 0.195 : 0.158, h < 1.9 ? 0.17 : 0.148, y0 + h, y0 + h + 0.09, C('#c9302c'), { seg: 16, m: 0 }); box3(W_(x, y), F, -0.42, 0.42, -0.2, y0, -0.42, 0.42, white); w.addCircle(x, -y, 0.55); }
  { const a = [267.55, -171.95], e = ed(a, [266.6, -171.7]), Q = K(...a, 'prop'), G = e.G, uv = kit.art(92, 250, (g, W, H) => { g.fillStyle = '#f0f1f1'; g.fillRect(0, 0, W, H); g.fillStyle = '#234a94'; g.fillRect(0, 0, W, H * 0.17); g.fillStyle = '#fff'; g.font = '700 22px "Barlow Condensed", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Riverside', W / 2, H * 0.09); [['#5b9a4a', 0.2, 0.09], ['#d9b53a', 0.31, 0.08], ['#e9ebee', 0.41, 0.06], ['#22262a', 0.5, 0.08], ['#4a8f56', 0.63, 0.12], ['#c23b34', 0.82, 0.1]].forEach(([c, t, h]) => { g.fillStyle = c; g.fillRect(W * 0.12, H * t, W * 0.76, H * h); }); });
    box3(Q, G, 0, e.w, -0.1, 2.72, -0.32, 0, C('#dfe2e4'), 'lrt'); panel(K(...a, 'lsign'), G, 0, e.w, 0.05, 2.7, 0.004, uv, WHITE, 1.1); { const b = ed(G2(G, e.w, -0.324), G2(G, 0, -0.324)); panel(K(...a, 'lsign'), b.G, 0, b.w, 0.05, 2.7, 0, uv, WHITE, 1); } site.solid(0, e.w, -0.32, 0, undefined, undefined, G); }
  function G2(G, x, z) { const p = G.p(x, 0, z); return [p[0], -p[2]]; }

  // ================================================================ 公車候車亭
  const KB = path(M.kerb.slice().reverse());
  { const s = KB.sx(254.6), e = ed(KB.at(s, -0.1), KB.at(s + 5.3, -0.1)), G = e.G, c = G2(G, 2.6, -1.7), Q = K(...c, 'prop'), n = N(...c, 'prop'), A = K(...c, 'awn'), red = C('#a8352b'), fr = C('#6f7a80'), L = e.w;
    lay('floor', [G2(G, -0.3, -0.5), G2(G, L + 0.3, -0.5), G2(G, L + 0.3, -2.75), G2(G, -0.3, -2.75)], 0.02, C('#d39a88'), 1.05, 1.6);
    for (const x of [0.15, L / 2, L - 0.15]) for (const z of [-0.95, -2.4]) { if (x === L / 2 && z > -1) continue; box3(Q, G, x - 0.05, x + 0.05, 0, 2.4, z - 0.05, z + 0.05, fr, 'fblr'); box3(n, G, x - 0.13, x + 0.13, 0, 0.2, z - 0.13, z + 0.13, red, 'fblrt'); site.post(x, z, 0.1, G); }
    for (const z of [-0.95, -2.4]) box3(Q, G, 0, L, 2.32, 2.42, z - 0.05, z + 0.05, C('#2b2f33'), 'fblrd'); const m = 11, X0 = -0.25, dx = (L + 0.5) / m; for (let i = 0; i < m; i++) { const x = X0 + dx * i, k = i % 2 ? 0.92 : 1.05; for (const [y, f] of [[0.05, 1], [0, 0]]) { const p = [G.p(x, 2.44 + y, -0.45), G.p(x + dx, 2.44 + y, -0.45), G.p(x + dx, 2.6 + y, -2.85), G.p(x, 2.6 + y, -2.85)]; fan(A, f ? p : p.reverse(), C('#a9adae'), f ? k : k * 0.7); } box3(n, G, x - 0.02, x + 0.02, 2.49, 2.53, -0.47, -0.43, grey, 'fblrt'); }
    box3(Q, G, X0, L + 0.25, 2.42, 2.52, -0.47, -0.41, red, 'fblrtd');
    for (const [a, b] of [[0.2, 1.65], [L - 1.65, L - 0.2]]) { box3(Q, G, a, b, 0.2, 2.1, -2.43, -2.37, C('#8f8f8c'), 'fblrt'); for (let y = 0.35; y < 2.05; y += 0.14) { box3(n, G, a + 0.05, b - 0.05, y, y + 0.03, -2.37, -2.355, C('#6f706e'), 'ft'); } seg(G2(G, a, -2.4), G2(G, b, -2.4)); }
    box3(Q, G, 1.75, L - 0.3, 0.42, 0.48, -2.1, -1.72, C('#3a3f44'), 'fblrtd'); for (const x of [1.95, 3.2, L - 0.5]) box3(n, G, x - 0.1, x + 0.1, 0, 0.42, -2.05, -1.78, C('#3a3f44'), 'fblr'); seg(G2(G, 1.75, -1.95), G2(G, L - 0.3, -1.95)); }

  // ================================================================ 路邊的直條欄杆（使用者：「建築前面也有籬笆要加上去」）
  { const c = C('#77756f'), run = (xa, xb) => { const a = KB.sx(xa), b = KB.sx(xb), m = Math.round((b - a) / 2.05), d = (b - a) / m, o = -0.4;
      for (let i = 0; i < m; i++) { const s0 = a + d * i, s1b = s0 + d, p = KB.at(s0, o), q = KB.at(s1b, o), Q = K(...p, 'prop'), n = N(...p, 'prop'), F = spot(...p); box3(Q, F, -0.045, 0.045, -0.1, 1.08, -0.045, 0.045, shade(c, 0.85), 'fblrt'); if (i === m - 1) box3(Q, spot(...q), -0.045, 0.045, -0.1, 1.08, -0.045, 0.045, shade(c, 0.85), 'fblrt'); for (const y of [0.98, 0.14]) rod(Q, V(p, y), V(q, y), 0.022, 0.022, c, { seg: 4 }); for (let j = 1; j < 15; j++) { const t = j / 15, r = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; rod(n, V(r, 0.14), V(r, 0.98), 0.0095, 0.0095, c, { seg: 3 }); } seg(p, q); } };
    run(269.2, 255.6); run(247.6, 219.5); }
  for (const x of [243.8, 233.2, 222.6]) { const p = WL.at(WL.sx(x), 0.5), F = spot(...p), Q = K(...p, 'prop'); cyl(Q, F, 0, 0, 0.07, 0.045, -0.1, 4.2, C('#2b3033'), { seg: 6, m: 0 }); cyl(Q, F, 0, 0, 0.16, 0.1, 4.2, 4.42, C('#3a4044'), { seg: 8, m: 0, top: true, bottom: true }); cyl(N(...p, 'prop'), F, 0, 0, 0.12, 0.1, 0, 0.35, C('#2b3033'), { seg: 8, m: 0, top: true }); w.addCircle(p[0], -p[1], 0.12); }   // 白牆邊的黑色矮燈柱

  // ================================================================ 東端車道中間的鋪面島：白格子磚、指示牌、燈桿、盆栽；主樓東北角大柱子旁邊的白花台
  const tile = C('#d9cfbd');
  { lay('floor', M.tile || M.isle, 0.024, tile, 1.05, 0.9);
    lay('floor', [[290.4, -205.95], [290.7, -204.55], [295.3, -204.75], [293.95, -213.6], [296.1, -219.2], [293.2, -219.4], [292.5, -213.0], [294.1, -206.4]], 0.022, C('#c9c2b4'), 1, 1.2);
    // 指示牌
    { const x = 304.7, y = -193.45, F = new Frame(x, -y, 0.4, -0.917, 0.917, 0.4), g0 = lv(x, y), Q = K(x, y, 'prop'), L = K(x, y, 'lsign'), h = 0.48, uv = kit.art(128, 260, (g, W, H) => { g.fillStyle = '#1e2124'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8ebee'; g.fillRect(W * 0.12, H * 0.05, W * 0.76, H * 0.36); g.fillStyle = '#1b3f86'; g.fillRect(W * 0.15, H * 0.063, W * 0.7, H * 0.334); g.textAlign = 'center'; g.textBaseline = 'middle'; const put = (t, yy, w2, s, f = '700', ff = '"Barlow Condensed", Arial, sans-serif') => { g.font = `${f} ${s}px ${ff}`; g.save(); g.translate(W / 2, yy); g.scale(w2 / g.measureText(t).width, 1); g.fillStyle = '#f2f4f6'; g.fillText(t, 0, 0); g.restore(); };
          put('RIVERSIDE', H * 0.2, W * 0.52, 18, '600', 'Georgia, serif'); put('MAJESTIC', H * 0.27, W * 0.52, 18, '600', 'Georgia, serif'); put('PUTERI WING', H * 0.5, W * 0.74, 22); put('HOTEL', H * 0.58, W * 0.36, 22); put('ASTANA WING', H * 0.75, W * 0.74, 22); put('HOTEL', H * 0.83, W * 0.36, 22);
          g.strokeStyle = '#f2f4f6'; g.lineWidth = 3; for (const [yy, d] of [[0.65, -1], [0.92, 1]]) { g.beginPath(); g.moveTo(W * 0.2, H * yy); g.lineTo(W * 0.8, H * yy); g.stroke(); const x1 = W * (d < 0 ? 0.2 : 0.8); g.beginPath(); g.moveTo(x1 - d * 9, H * yy - 7); g.lineTo(x1, H * yy); g.lineTo(x1 - d * 9, H * yy + 7); g.stroke(); } });
      box3(Q, F, -h, h, g0, g0 + 0.12, -0.3, 0.3, C('#b9bdbf')); box3(Q, F, -h, h, g0 + 0.12, g0 + 2.0, -0.09, 0.09, C('#1e2124'), 'lrt'); panel(L, F, -h, h, g0 + 0.12, g0 + 2.0, 0.093, uv, WHITE, 1.1); { const o = F.p(0, 0, 0); panel(L, new Frame(o[0], o[2], -F.tx, -F.tz, -F.nx, -F.nz), -h, h, g0 + 0.12, g0 + 2.0, 0.093, uv, WHITE, 0.95); } site.solid(-h, h, -0.3, 0.3, undefined, undefined, F); }
    // 綠色雙臂燈桿＋限速牌
    { const x = 298.7, y = -197.4, F = new Frame(x, -y, 0.4, -0.917, 0.917, 0.4), g0 = lv(x, y), Q = K(x, y, 'prop'), n = N(x, y, 'prop'), gr = C('#3f7350'); cyl(Q, F, 0, 0, 0.16, 0.13, g0, g0 + 0.9, gr, { seg: 8, m: 0, top: true }); cyl(Q, F, 0, 0, 0.085, 0.055, g0 + 0.9, g0 + 8.9, gr, { seg: 8, m: 0 }); for (const s of [-1, 1]) { rod(Q, F.p(0, g0 + 8.75, 0), F.p(1.75 * s, g0 + 8.95 + 0.12, 0), 0.04, 0.03, gr, { seg: 5 }); const c = [[0.05, 6.9], [0.5, 7.5], [0.85, 8.2], [1.15, 8.95]]; for (let i = 0; i < 3; i++) rod(n, F.p(c[i][0] * s, g0 + c[i][1], 0), F.p(c[i + 1][0] * s, g0 + c[i + 1][1], 0), 0.018, 0.018, gr, { seg: 4 }); box3(Q, F, s > 0 ? 1.6 : -2.35, s > 0 ? 2.35 : -1.6, g0 + 9.02, g0 + 9.13, -0.14, 0.14, C('#4a4f53'), 'fblrtd'); }
      const uv = kit.art(72, 72, (g, W) => { g.clearRect(0, 0, W, W); g.fillStyle = '#c4231f'; g.beginPath(); g.arc(W / 2, W / 2, W / 2, 0, 7); g.fill(); g.fillStyle = '#f5f5f2'; g.beginPath(); g.arc(W / 2, W / 2, W * 0.34, 0, 7); g.fill(); g.fillStyle = '#17181a'; g.font = '700 34px "Barlow Condensed", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('30', W / 2, W * 0.53); });
      const m = 16, rr = 0.32, yc = g0 + 2.75, pts = [], uvs = []; for (let i = 0; i < m; i++) { const a = i / m * TAU; pts.push(F.p(Math.cos(a) * rr, yc + Math.sin(a) * rr, 0.13)); uvs.push([uv[0] + (uv[2] - uv[0]) * (0.5 + Math.cos(a) * 0.49), uv[1] + (uv[3] - uv[1]) * (0.5 + Math.sin(a) * 0.49)]); } fan(K(x, y, 'lsign'), pts, WHITE, 1.1, uvs); fan(n, pts.map((p) => [p[0] - F.nx * 0.02, p[1], p[2] - F.nz * 0.02]).reverse(), C('#8d9296')); w.addCircle(x, -y, 0.17); }
    for (const [x, y] of [[293.9, -193.9], [298.6, -193.1]]) { const F = spot(x, y), n = N(x, y, 'prop'), g0 = lv(x, y); cyl(n, F, 0, 0, 0.19, 0.16, g0, g0 + 0.07, C('#2f3336'), { seg: 8, m: 0, top: true }); for (let i = 0; i < 5; i++) cyl(n, F, 0, 0, 0.055, 0.055, g0 + 0.07 + i * 0.2, g0 + 0.27 + i * 0.2, i % 2 ? C('#e9e9e6') : C('#c8342b'), { seg: 8, m: 0, top: i === 4 }); w.addCircle(x, -y, 0.14); }      // 紅白短柱
    // 盆栽
    const pot = (x, y, r, kind, id) => { const F = spot(x, y), g0 = lv(x, y), Q = K(x, y, 'prop'); lathe(Q, F, 0, 0, [[r * 0.62, g0 - 0.05], [r * 0.85, g0 + r * 0.6], [r, g0 + r * 1.35], [r * 1.05, g0 + r * 1.42], [r * 0.9, g0 + r * 1.42], [r * 0.86, g0 + r * 1.3]], C('#4a4442'), { seg: 12 }); cyl(Q, F, 0, 0, r * 0.88, r * 0.88, g0 + r * 1.2, g0 + r * 1.32, C('#3a2e24'), { seg: 10, m: 0, top: true }); const y1 = g0 + r * 1.3;
      if (kind === 'ball') { for (let i = 0; i < 3; i++) tuft(x, y, r * 1.25, r * 2.0, id + i, 1, y1 - 0.05); const n = N(x, y, 'awn'), c = [C('#5f7f3a'), C('#4d6d30'), C('#7a8f45')]; for (let i = 0; i < 90; i++) { const a = i * 2.4, v = Math.acos(1 - 1.8 * (i + 0.5) / 90), q = Math.sin(v) * r * 1.1; leaf(n, [x + Math.cos(a) * q, y1 + r * 0.9 + Math.cos(v) * r * 0.95, -y + Math.sin(a) * q], a, 0.3 + rnd(i, id), 0.17, 0.045, c[i % 3], 0.7 + 0.45 * rnd(i, id + 1)); } }
      else if (kind === 'cone') { const B = K(x, y, 'leaf'), pu = partUV(PARTS.PINE); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 4 + 0.3, c = Math.cos(a) * 0.62, s = Math.sin(a) * 0.62; B.quad([x - c, y1 - 0.1, -y - s], [x + c, y1 - 0.1, -y + s], [x + c, y1 + 2.7, -y + s], [x - c, y1 + 2.7, -y - s], pu, { r: 1.1, g: 1.25, b: 0.95 }, [0.65, 0.65, 1.05, 1.05], [0, 1, 0]); } }
      else { const n = N(x, y, 'awn'); rod(Q, [x, y1, -y], [x + 0.03, y1 + 1.0, -y], 0.05, 0.035, C('#8a7a58'), { seg: 5 }); for (let i = 0; i < 26; i++) leaf(n, [x + 0.03, y1 + 1.0, -y], i * 2.4, 1.25 - 1.5 * (i / 26), 0.62, 0.045, C(i % 2 ? '#6f8f4a' : '#5c7d3e'), 0.8 + 0.3 * rnd(i, id)); tuft(x, y, 0.35, 0.5, id, 1, y1 - 0.02); }
      w.addCircle(x, -y, r); };
    pot(302.2, -195.4, 0.42, 'ball', 1); pot(300.9, -196.2, 0.46, 'ball', 2); pot(296.7, -198.4, 0.36, 'ball', 3); pot(295.0, -199.4, 0.36, 'ball', 4); pot(294.75, -205.3, 0.32, 'palm', 5); pot(290.9, -200.0, 0.34, 'cone', 6);
    // 柱子旁邊兩段白花台：前面一條低樹籬、後面一條紫褐色的
    const bed = (a, b, W0, H, pur) => { const e = ed(a, b), y0 = Math.min(lv(...a), lv(...b)) - 0.3, y1 = Math.max(lv(...a), lv(...b)) + H, B = W_(...a); box3(B, e.G, 0, e.w, y0, y1, -W0, 0, white, 'fblr'); box3(B, e.G, 0, e.w, y1, y1 + 0.07, -W0 - 0.04, 0.04, white, 'fblrtd'); box3(K(...a, 'prop'), e.G, 0.12, e.w - 0.12, y1, y1 + 0.075, -W0 + 0.12, -0.12, C('#3f3226'), 't'); const n = Math.round(e.w / 0.42); for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const p = e.at((i + 0.5) * e.w / n, -W0 * (0.3 + 0.4 * j)); tuft(p[0], p[1], 0.36, 0.42, hid++, j && pur ? 0.55 : 1.05, y1); } site.solid(0, e.w, -W0, 0, undefined, undefined, e.G); };
    bed([289.9, -200.3], [286.6, -201.6], 0.9, 0.62, 1); bed([285.6, -202.0], [282.8, -203.1], 0.9, 0.62, 1); bed([294.4, -200.4], [292.9, -201.4], 0.8, 0.55, 0);
  }

  // ================================================================ 酒店前庭：東邊的矮白牆花台、停車場的東牆腳；停車樓前面草地的白邊
  { const L = path(M.planter), q = L.cuts(0.2, L.len, 1.9); for (let i = 0; i < q.length - 1; i++) { const p = [q[i], q[i + 1]].map((s) => [L.at(s, 0.14), L.at(s, -0.14)]), h = [q[i], q[i + 1]].map((s) => Math.max(lv(...L.at(s, 0.8)), lv(...L.at(s, -0.8))) + 0.5), g = [q[i], q[i + 1]].map((s) => Math.min(lv(...L.at(s, 0.8)), lv(...L.at(s, -0.8))) - 0.35), B = W_(...p[0][0]);
      const [a, b] = p; quad(B, V(a[0], g[0]), V(b[0], g[1]), V(b[0], h[1]), V(a[0], h[0]), white, 0.95); quad(B, V(b[1], g[1]), V(a[1], g[0]), V(a[1], h[0]), V(b[1], h[1]), white, 0.95); quad(B, V(a[0], h[0]), V(b[0], h[1]), V(b[1], h[1]), V(a[1], h[0]), white, 1); if (!i) quad(B, V(a[1], g[0]), V(a[0], g[0]), V(a[0], h[0]), V(a[1], h[0]), white, 0.9); if (i === q.length - 2) quad(B, V(b[0], g[1]), V(b[1], g[1]), V(b[1], h[1]), V(b[0], h[1]), white, 0.9); seg(L.at(q[i]), L.at(q[i + 1])); }
    const pu = partUV(PARTS.PINE); for (let i = 0; i < 22; i++) { const s = 1.0 + (L.len - 1.6) * i / 21, o = 0.42, p = L.at(s, o), y0 = lv(...p); if (rnd(i, 60) > 0.16) mound(p[0], p[1], 0.4 + 0.14 * rnd(i, 61), 0.75 + 0.35 * rnd(i, 62), i + 90, [0, 1, 0, 2, 3][Math.floor(rnd(i, 63) * 5)], y0, false); if (i % 7 === 3) { const B = K(...p, 'leaf'), h = 2.3 + 0.8 * rnd(i, 64); for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3 + i, c = Math.cos(a) * 0.75, d = Math.sin(a) * 0.75; B.quad([p[0] - c, y0 + 0.1, -p[1] - d], [p[0] + c, y0 + 0.1, -p[1] + d], [p[0] + c, y0 + h, -p[1] + d], [p[0] - c, y0 + h, -p[1] - d], pu, { r: 1.15, g: 1.3, b: 1 }, [0.6, 0.6, 1.05, 1.05], [0, 1, 0]); } } }
    const curb = (P, W0 = 0.22, H = 0.24, closed = false) => { const l = path(closed ? [...P, P[0]] : P), c = l.cuts(0, l.len, 1.8); for (let i = 0; i < c.length - 1; i++) { const a = l.at(c[i], W0 / 2), b = l.at(c[i + 1], W0 / 2), d = l.at(c[i + 1], -W0 / 2), e = l.at(c[i], -W0 / 2), B = W_(...a), h = (p) => lv(...p); quad(B, V(a, h(a) - 0.2), V(b, h(b) - 0.2), V(b, h(b) + H), V(a, h(a) + H), white, 0.92); quad(B, V(d, h(d) - 0.2), V(e, h(e) - 0.2), V(e, h(e) + H), V(d, h(d) + H), white, 0.9); quad(B, V(a, h(a) + H), V(b, h(b) + H), V(d, h(d) + H), V(e, h(e) + H), white, 1); } };
    curb([[209.4, -169.8], [209.7, -162.6], [221, -165.2], [232.6, -168.9], [231.4, -171.9]], 0.26, 0.3); curb([[211.2, -165.9], [214.2, -165.9], [219.5, -165.6]]); curb([[213.6, -170.6], [214.6, -167.2], [224.4, -167.2], [225.2, -168.4], [221.6, -169.4], [218.4, -171.3]], 0.2, 0.22);
    for (const [x, y] of [[211.6, -164.2], [213.8, -164.6], [217.2, -169.0], [219.6, -168.2], [222.6, -168.0], [228.6, -169.8], [230.6, -170.4], [226.6, -171.4]]) tuft(x, y, 0.55, 0.7 + 0.3 * rnd(x, 1), Math.round(x * 3));
    const o = [[209.7, -162.6], [221, -165.2], [232.6, -168.9]]; for (let i = 0; i < 2; i++) seg(o[i], o[i + 1]);
  }

  // ================================================================ 計程車候車亭（車道口東邊的紅磚上）
  { const c = [317.5, -200.4], t = [-0.87, 0.493], a = [c[0] - t[0] * 2.8, c[1] - t[1] * 2.8], b = [c[0] + t[0] * 2.8, c[1] + t[1] * 2.8], e = ed(a, b), G = e.G, Q = K(...c, 'prop'), n = N(...c, 'prop'), y0 = lv(...c), gr = C('#3f5f4c'), rf = C('#3b3f42');
    for (const x of [0.3, 2.8, 5.3]) for (const z of [-0.95, 0.95]) { box3(Q, G, x - 0.05, x + 0.05, y0 - 0.1, y0 + 2.55, z - 0.05, z + 0.05, gr, 'fblr'); site.post(x, z, 0.09, G); } box3(Q, G, -0.2, 5.8, y0 + 2.6, y0 + 2.74, -1.35, 1.35, rf, 'fblrtd'); for (const z of [-0.95, 0.95]) box3(n, G, 0.2, 5.4, y0 + 2.5, y0 + 2.6, z - 0.04, z + 0.04, gr, 'fblrd'); for (let x = 0.2; x < 5.6; x += 0.45) box3(n, G, x, x + 0.03, y0 + 2.74, y0 + 2.765, -1.35, 1.35, shade(rf, 1.4), 'lrt');
    box3(Q, G, 0.6, 4.9, y0 + 0.42, y0 + 0.48, -0.85, -0.45, C('#8a6a48'), 'fblrtd'); for (const x of [0.8, 2.7, 4.6]) box3(n, G, x - 0.05, x + 0.05, y0, y0 + 0.42, -0.8, -0.5, gr, 'fblr'); seg(G2(G, 0.6, -0.65), G2(G, 4.9, -0.65)); }

  // 候車亭後面、往銀行那一側接過去的灌木叢（街景：修圓的深綠灌木、紅花矮叢、黃綠葉，擋住後面的停車場）；x 324 以東是 tar_street.js 的
  [[313.9, -201.4, 0.62, 0.95, 1], [314.6, -202.4, 0.8, 1.25, 0], [315.9, -203.1, 0.85, 1.3, 0], [317.3, -203.6, 0.78, 1.15, 2], [318.6, -204.4, 0.95, 1.45, 0], [320.1, -204.6, 0.85, 1.2, 1], [321.4, -206.2, 0.8, 1.15, 0], [323.0, -206.0, 0.95, 1.35, 0], [320.2, -203.1, 0.55, 0.62, 3], [321.5, -203.5, 0.62, 0.7, 3], [322.9, -204.2, 0.6, 0.65, 3], [316.6, -202.4, 0.5, 0.6, 3], [324.0, -204.9, 0.6, 0.85, 2], [313.6, -200.1, 0.42, 0.55, 3]].forEach(([x, y, r, h, kd], i) => mound(x, y, r, h, i * 7 + 300, kd));
  rock(319.4, -205.5, 0.8, 1.15, 31);

  // 路燈、護柱、花槽、路邊裝飾的摩托車不要長在前場裡
  const Z = [M.kerb.concat([[312.5, -195], [313.4, -199], [309.6, -208], [301.2, -219], [290, -222], [281, -205], [271.5, -186], [254, -176], [233, -176], [208, -170], [203, -167]]), [[313.5, -198], [321.5, -202.5], [324.5, -204], [323.5, -207], [318, -206.5], [312.5, -201]]];
  w.addKeepOut((x, z, r = 0) => Z.some((P) => inPoly(P, x, -z) || (r > 0 && [[r, 0], [-r, 0], [0, r], [0, -r]].some(([a, b]) => inPoly(P, x + a, -z + b)))));
  for (const [B, i0] of from) for (let j = i0; j < B.u.length; j++) B.u[j] *= 0.0008;
}
