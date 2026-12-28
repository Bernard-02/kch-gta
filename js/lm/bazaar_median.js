// 海唇街（Jalan Main Bazaar）分隔島上的東西（使用者 2026-12-28：「路其實都有分割島的…且分隔島上幫我放花盆，以及路燈，還有紅路燈，以及黃色的減速帶」）：
// 大黑花盆（琴葉榕、黃蟬、變葉木、龍舌蘭、小柏樹）、灰色 T 字雙臂路燈和燈桿之間的電線、直式布旗、西端的路名牌和「靠左走」圓牌。
// 分隔島、路面、減速帶、斑馬線、紅綠燈在 tools/build_map.py（BAZ_W、BAZ_E）、build_marks.py、js/signals.js；這裡只擺島上的東西。
// 位置、尺寸照 Google 街景 2024-09／2026-01 量的（/home/claude/refs/v35/NOTES_MB.md 的 B2～B4）。座標是資料座標 [東, 北]，會先拉回分隔島的中心線上。
import { C, Frame, rod, fan, shade, WHITE, PARTS, partUV, cyl, box, lathe, panel } from '../lmkit.js';
import { ball } from './cat_column.js';
import { hedger } from './court_yard.js';

const TAU = Math.PI * 2, rnd = (i, j = 0) => { const v = Math.sin(i * 127.1 + j * 311.7 + 8.7) * 43758.5453; return v - Math.floor(v); };
// 花盆 [東, 北, 種什麼]：f 琴葉榕、a 黃蟬（黃花）、c 變葉木（紅褐）、g 龍舌蘭、p 吊蘭、y 小柏樹、b 蓬鬆的灌木
const POTS = [
  [-410, 5.4, 'f'], [-393.5, -6.8, 'f'], [-387, -11, 'f'], [-379.9, -16.1, 'c'], [-373.4, -20.8, 'f'], [-360.8, -29.7, 'f'], [-355.1, -33.8, 'f'], [-348.4, -38.6, 'a'], [-341.9, -42.9, 'f'],
  [-329.2, -51.4, 'f'], [-321.3, -57.4, 'c'], [-314.5, -62.4, 'f'], [-306.2, -68.2, 'a'], [-300.5, -72.5, 'f'], [-294.1, -77.2, 'p'], [-285.9, -83, 'f'], [-276.2, -90.2, 'f'], [-271.7, -93.5, 'c'], [-262.7, -98.7, 'g'],
  [-243.8, -111, 'g'], [-238, -114.5, 'y'], [-230.7, -119.1, 'b'], [-223.3, -125, 'y'], [-214.3, -129.5, 'y'], [-206.5, -133.5, 'b'], [-198, -137.5, 'a'], [-191.4, -140.7, 'y'], [-179.3, -147.1, 'y'], [-170.9, -150.5, 'b'], [-161.6, -154.5, 'y'],
];
// 路燈 [東, 北, 有沒有布旗]
const LAMPS = [[-426.8, 16.2, 0], [-395.5, -5, 1], [-367, -25, 0], [-337.2, -46.2, 0], [-309.5, -65.8, 0], [-279.6, -87, 1], [-249.7, -107.5, 1], [-220.2, -126.3, 1], [-185.3, -143.9, 0], [-153, -158, 1]];

// 地面高度、一格一格的容器：每個東西都放進它自己那一格，離得遠的才不會一起畫
export function ground(kit) {
  const w = kit.world, base = kit.baseY || 0, lv = (x, y) => (w.lvl ? w.lvl(x, -y) : 0) - base;
  return { w, base, lv, V: (x, y, h) => [x, lv(x, y) + h, -y], K: (x, y, n) => kit.core.get(x, -y, n), N: (x, y, n) => kit.fine.get(x, -y, n), G0: new Frame(0, 0, 1, 0, 0, 1), at: (x, y) => new Frame(x, -y, 1, 0, 0, 1) };
}
// 一片葉子（兩個三角形、中間折一下）：p 根部、a 方向、up 往上翹多少、len 長、w 寬
export function leaf(B, p, a, up, len, wd, col, k) {
  const c = Math.cos(a), s = Math.sin(a), h = len * Math.cos(up), y = len * Math.sin(up), m = [p[0] + c * h * 0.55, p[1] + y * 0.62, p[2] + s * h * 0.55], e = [p[0] + c * h, p[1] + y - len * 0.1, p[2] + s * h];
  fan(B, [[m[0] - s * wd, m[1] - wd * 0.25, m[2] + c * wd], e, m, p], col, k); fan(B, [p, m, e, [m[0] + s * wd, m[1] - wd * 0.25, m[2] - c * wd]], col, k * 1.18);
}

// 琴葉榕那種又大又圓的葉子（提琴形）：中肋兩邊各兩片，邊緣往下垂一點
export function fig(B, p, a, up, len, wd, col, k) {
  const c = Math.cos(a), s = Math.sin(a), at = (t, o, dy = 0) => { const h = len * t * Math.cos(up), y = len * t * Math.sin(up) - len * 0.22 * t * t + dy; return [p[0] + c * h - s * o, p[1] + y, p[2] + s * h + c * o]; };
  const M = [at(0.08, 0), at(0.45, 0, 0.012), at(0.8, 0, 0.01), at(1, 0)], L = [at(0.3, wd * 0.62, -0.01), at(0.72, wd, -0.02)], R = [at(0.3, -wd * 0.62, -0.01), at(0.72, -wd, -0.02)];
  fan(B, [M[0], M[1], L[0]], col, k); fan(B, [M[1], M[2], L[1], L[0]], col, k * 1.05); fan(B, [M[2], M[3], L[1]], col, k); fan(B, [M[0], R[0], M[1]], col, k * 1.16); fan(B, [M[1], R[0], R[1], M[2]], col, k * 1.22); fan(B, [M[2], R[1], M[3]], col, k * 1.16);
}

export default function build(site, kit) {
  const { w, base, lv, V, K, N, at } = ground(kit), D = w.D || kit.world.D, lines = (D.isleEdge || []).map((q) => { const P = []; for (let i = 0; i < q.length; i += 2) P.push([q[i], q[i + 1]]); return P; });
  const su = partUV(PARTS.SHRUB), pu = partUV(PARTS.PINE);
  // 拉回分隔島的中心線：回傳 [東, 北, 沿線方向]
  const snap = (x, y) => { let b = null; for (const P of lines) for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, L = dx * dx + dy * dy, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / L)), px = ax + dx * t, py = ay + dy * t, d = Math.hypot(px - x, py - y); if (!b || d < b[3]) b = [px, py, Math.atan2(dy, dx), d]; } return b || [x, y, 0, 0]; };
  const H0 = 0.02;   // 島面（跟人行道同高）

  // ================================================================ 花盆
  const black = C('#2a2626'), rim = shade(black, 1.5), soil = C('#4a3a2c');
  const pot = (x0, y0, kind, id) => {
    const [x, y] = snap(x0, y0), F = at(x, y), g = lv(x, y) + H0, Q = K(x, y, 'prop'), n = N(x, y, 'prop'), B = N(x, y, 'awn'), far = K(x, y, 'partsA');
    lathe(Q, F, 0, 0, [[0.36, g], [0.42, g + 0.05], [0.44, g + 0.3], [0.46, g + 0.32], [0.5, g + 0.62], [0.52, g + 0.64], [0.545, g + 0.88], [0.6, g + 0.9], [0.61, g + 1.0], [0.52, g + 1.0], [0.5, g + 0.9]], black, { seg: 12, k: (j) => (j === 3 || j === 5 ? 1.5 : j > 6 && j < 10 ? 1.7 : 1) });
    cyl(Q, F, 0, 0, 0.52, 0.52, g + 0.88, g + 0.92, soil, { seg: 10, m: 0, top: true }); void rim;
    const r = (j) => rnd(id * 13 + 1, j), top = g + 0.9, tuft = (R, h, y1, k, m = 3) => { for (let i = 0; i < m; i++) { const a = r(i + 40) + i * Math.PI / m, c = Math.cos(a) * R, s = Math.sin(a) * R; far.quad([x - c, y1, -y - s], [x + c, y1, -y + s], [x + c, y1 + h, -y + s], [x - c, y1 + h, -y - s], su, WHITE, [k * 0.6, k * 0.6, k, k], [0, 1, 0]); } };
    if (kind === 'f') {          // 琴葉榕：幾枝直直往上的細幹，整枝都是大片的圓葉；盆底一圈紫褐色的矮灌木
      const m = 5, gr = C('#456a2f'), gl = C('#5b8238'), pr = C('#5e3a3c');
      for (let i = 0; i < m; i++) {
        const a = i * TAU / m + r(i), h = 1.2 + 0.95 * r(i + 5), o = 0.16, lean = 0.14 + 0.3 * r(i + 9), p0 = [x + Math.cos(a) * o, top, -y + Math.sin(a) * o], p1 = [x + Math.cos(a) * (o + lean), top + h, -y + Math.sin(a) * (o + lean)];
        rod(n, p0, p1, 0.028, 0.014, C('#6b5a42'), { seg: 4 });
        for (let j = 0; j < 12; j++) { const t = 0.3 + 0.7 * j / 11, q = [0, 1, 2].map((e) => p0[e] + (p1[e] - p0[e]) * t); fig(B, q, j * 2.4 + a, 0.15 + 0.85 * t * t, 0.42 + 0.1 * r(i * 20 + j), 0.15, j % 3 ? gr : gl, 0.75 + 0.45 * r(i * 9 + j + 60)); }
      }
      tuft(0.6, 1.15, top + 0.45, 0.5, 2);
      for (let i = 0; i < 26; i++) { const a = i * 2.4 + r(i), q = 0.18 + 0.32 * r(i + 80); leaf(B, [x + Math.cos(a) * q, top, -y + Math.sin(a) * q], a, 0.7 + 0.5 * r(i + 90), 0.34, 0.05, pr, 0.7 + 0.6 * r(i + 95)); }
    } else if (kind === 'g' || kind === 'p') {   // 龍舌蘭：放射狀的尖葉；吊蘭：細長、往外垂
      const m = kind === 'g' ? 34 : 60, col = kind === 'g' ? C('#6f8f63') : C('#9db54e');
      for (let i = 0; i < m; i++) { const a = i * 2.4, t = i / m, up = kind === 'g' ? 0.25 + 1.2 * t : 0.15 + 1.15 * r(i), len = kind === 'g' ? 0.95 - 0.2 * t : 0.6 + 0.3 * r(i + 9); leaf(B, [x + Math.cos(a) * 0.1, top + 0.05, -y + Math.sin(a) * 0.1], a, up, len, kind === 'g' ? 0.055 : 0.03, col, 0.75 + 0.5 * r(i + 30)); }
      tuft(0.62, 0.7, top - 0.05, 0.8, 2);
    } else if (kind === 'y') {   // 小柏樹：尖塔形
      const col = C('#4f7a35');
      for (let i = 0; i < 4; i++) { const a = r(i) + i * Math.PI / 4, c = Math.cos(a) * 0.55, s = Math.sin(a) * 0.55, h = 1.75 + 0.35 * r(3); far.quad([x - c, top - 0.1, -y - s], [x + c, top - 0.1, -y + s], [x + c, top + h, -y + s], [x - c, top + h, -y - s], pu, { r: 1.2, g: 1.35, b: 1 }, [0.65, 0.65, 1.1, 1.1], [0, 1, 0]); }
      for (let i = 0; i < 70; i++) { const t = r(i), a = i * 2.4, q = 0.42 * (1 - t) + 0.03; leaf(B, [x + Math.cos(a) * q * 0.6, top + 0.05 + t * 1.6, -y + Math.sin(a) * q * 0.6], a, 1.1, 0.3, 0.05, col, 0.65 + 0.55 * r(i + 30)); }
    } else {                     // 黃蟬、變葉木、一般灌木：一團圓圓的葉子
      const R = kind === 'b' ? 0.75 : 0.62, h = kind === 'b' ? 1.35 : 1.05, cols = kind === 'c' ? [C('#7a4a3a'), C('#a8653a'), C('#5d7a35')] : kind === 'a' ? [C('#4a7a33'), C('#5b8c3a'), C('#41702f')] : [C('#5a8238'), C('#6c9244'), C('#4b7232')];
      for (let i = 0; i < 4; i++) { const a = i * TAU / 4 + r(i); rod(n, [x, top, -y], [x + Math.cos(a) * R * 0.5, top + h * 0.6, -y + Math.sin(a) * R * 0.5], 0.022, 0.01, C('#6b5a42'), { seg: 3 }); }
      tuft(R * 0.95, h * 1.05, top + 0.02, 0.85, 3);
      for (let i = 0; i < 120; i++) { const a = i * 2.4 + r(i), v = Math.acos(1 - 1.7 * ((i + 0.5) / 120)), q = Math.sin(v) * R * 0.86, yy = top + h * 0.52 + Math.cos(v) * h * 0.5; leaf(B, [x + Math.cos(a) * q, yy, -y + Math.sin(a) * q], a + r(i + 7) - 0.5, 0.3 + 0.8 * r(i + 200), 0.26, 0.055, cols[i % 3], 0.65 + 0.35 * (Math.cos(v) + 1) / 2 + 0.3 * r(i + 300)); }
      if (kind === 'a') for (let i = 0; i < 16; i++) { const a = i * 2.4 + 1, v = 0.3 + 1.3 * r(i + 400), q = Math.sin(v) * R, p = [x + Math.cos(a) * q, top + h * 0.55 + Math.cos(v) * h * 0.52, -y + Math.sin(a) * q]; ball(n, new Frame(p[0], p[2], 1, 0, 0, 1), 0, p[1], 0, 0.065, 0.05, 0.065, C('#f2c91e'), 6, 3); }
    }
    w.addCircle(x, -y, 0.6);
  };
  POTS.forEach(([x, y, k], i) => pot(x, y, k, i));

  // ================================================================ T 字路燈、電線、布旗
  const steel = C('#8b9095'), headC = C('#4b4f54'), glow = C('#fff1c2'), wire = C('#1c1c1e'), HL = 10.3;
  const tops = LAMPS.map(([x0, y0, flag], id) => {
    const [x, y, a] = snap(x0, y0), F = at(x, y), g = lv(x, y) + H0, Q = K(x, y, 'prop'), n = N(x, y, 'prop'), S = new Frame(x, -y, Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a));   // S：+x 沿著島、+z 橫過馬路
    S.box(n, -0.2, 0.2, g, g + 0.03, -0.2, 0.2, shade(steel, 0.8), 'fblrt', 0); for (const [u, v] of [[-0.15, -0.15], [0.15, -0.15], [0.15, 0.15], [-0.15, 0.15]]) S.box(n, u - 0.02, u + 0.02, g + 0.03, g + 0.09, v - 0.02, v + 0.02, headC, 'fblrt', 0);
    cyl(Q, F, 0, 0, 0.105, 0.05, g, g + HL, steel, { seg: 8, m: 0 }); S.box(n, -0.075, 0.075, g + 0.6, g + 1.05, 0.085, 0.115, shade(steel, 0.86), 'flrtd', 0);
    for (const s of [-1, 1]) {
      const p = (o, h) => S.p(0, g + h, s * o); rod(Q, p(0, HL - 0.12), p(0.62, HL + 0.05), 0.035, 0.03, steel, { seg: 5 });
      const z0 = 0.45, z1 = 1.15; S.box(Q, -0.15, 0.15, g + HL + 0.02, g + HL + 0.1, s > 0 ? z0 : -z1, s > 0 ? z1 : -z0, headC, 'fblrt', 0); S.box(Q, -0.12, 0.12, g + HL, g + HL + 0.022, s > 0 ? z0 + 0.12 : -z1 + 0.05, s > 0 ? z1 - 0.05 : -z0 - 0.12, glow, 'fblrd', 0);
    }
    ball(Q, F, 0, g + HL + 0.03, 0, 0.07, 0.07, 0.07, steel, 6, 4);
    if (flag) {   // 直式布旗：白底、一塊彩色（內容自己配的，不是照抄活動海報）
      const c1 = ['#c23b3b', '#1f7a5a', '#2b5fa3'][id % 3], uv = kit.art(0.8 * 90, 2.2 * 90, (gx, W, H) => {
        gx.fillStyle = '#f3efe4'; gx.fillRect(0, 0, W, H); gx.fillStyle = c1; gx.fillRect(0, H * 0.62, W, H * 0.38); gx.fillStyle = '#e2b13c'; for (let i = 0; i < 6; i++) { gx.beginPath(); gx.moveTo(W * i / 6, H * 0.62); gx.lineTo(W * (i + 0.5) / 6, H * 0.55); gx.lineTo(W * (i + 1) / 6, H * 0.62); gx.fill(); }
        gx.textAlign = 'center'; gx.textBaseline = 'middle'; gx.fillStyle = c1; gx.font = `800 ${W * 0.27}px "Barlow Condensed", "Arial Narrow", sans-serif`; gx.fillText('SELAMAT', W / 2, H * 0.2); gx.fillText('DATANG', W / 2, H * 0.31); gx.fillStyle = '#fff'; gx.font = `700 ${W * 0.25}px "Barlow Condensed", "Arial Narrow", sans-serif`; gx.fillText('KUCHING', W / 2, H * 0.82);
      });
      const A = S, sg = N(x, y, 'lsign'), x0 = 0.14, x1 = 0.94, y0 = g + 2.8, y1 = g + 5; for (const h of [y0 - 0.02, y1]) S.box(n, 0, x1 + 0.03, h, h + 0.035, -0.02, 0.02, headC, 'fblrtd', 0);
      // 布稍微鼓起來：切成四條
      for (let i = 0; i < 4; i++) { const h0 = y0 + (y1 - y0) * i / 4, h1 = y0 + (y1 - y0) * (i + 1) / 4, b0 = 0.09 * Math.sin(Math.PI * i / 4), b1 = 0.09 * Math.sin(Math.PI * (i + 1) / 4), v0 = uv[1] + (uv[3] - uv[1]) * i / 4, v1 = uv[1] + (uv[3] - uv[1]) * (i + 1) / 4;
        fan(sg, [A.p(x0, h0, b0), A.p(x1, h0, b0), A.p(x1, h1, b1), A.p(x0, h1, b1)], WHITE, 1, [[uv[0], v0], [uv[2], v0], [uv[2], v1], [uv[0], v1]]); fan(sg, [A.p(x1, h0, b0 - 0.012), A.p(x0, h0, b0 - 0.012), A.p(x0, h1, b1 - 0.012), A.p(x1, h1, b1 - 0.012)], WHITE, 0.9, [[uv[0], v0], [uv[2], v0], [uv[2], v1], [uv[0], v1]]); }
    }
    w.addCircle(x, -y, 0.2); return [x, g + 7.9, -y];
  });
  for (let i = 0; i < tops.length - 1; i++) {   // 燈桿之間的電線，中間垂下來
    const a = tops[i], b = tops[i + 1]; let p = a; for (let j = 1; j <= 8; j++) { const t = j / 8, q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 0.45 * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; rod(N(q[0], -q[2], 'prop'), p, q, 0.016, 0.016, wire, { seg: 3 }); p = q; }
  }

  // ================================================================ 西端：路名牌（綠底白字）、靠左走的藍圓牌、黃黑箭頭
  {
    const [x, y, a] = snap(-424.9, 14.9), F = at(x, y), g = lv(x, y) + H0, Q = N(x, y, 'prop'), S = N(x, y, 'lsign');
    cyl(Q, F, 0, 0, 0.035, 0.035, g, g + 3.25, steel, { seg: 6, m: 0, top: true });
    const plate = (ang, y0, text, sub) => {   // 一頭尖的箭頭牌，兩面都有字
      const G = new Frame(x, -y, Math.cos(ang), Math.sin(ang), -Math.sin(ang), Math.cos(ang)), L = 1.5, h = 0.32, uv = kit.art(L * 110, h * 110, (gx, W, H) => { gx.fillStyle = '#0c6b3f'; gx.fillRect(0, 0, W, H); gx.fillStyle = '#fff'; gx.textBaseline = 'middle'; gx.textAlign = 'center'; let s = H * 0.5; const f = () => { gx.font = `600 ${s}px "Barlow Condensed", "Arial Narrow", sans-serif`; }; f(); while (gx.measureText(text).width > W * 0.9) { s -= 1; f(); } gx.fillText(text, W / 2, H * 0.36); gx.font = `500 ${H * 0.26}px "Barlow Condensed", sans-serif`; gx.fillText(sub, W / 2, H * 0.78); });
      const b = 0.045; box(Q, G, b, L, y0, y0 + h, -0.012, 0.012, C('#0c6b3f'), 'lrtd', 0); panel(S, G, b, L, y0, y0 + h, 0.013, uv); fan(S, [G.p(L, y0, -0.013), G.p(b, y0, -0.013), G.p(b, y0 + h, -0.013), G.p(L, y0 + h, -0.013)], WHITE, 1, [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]);
    };
    plate(-a, g + 2.9, 'Jalan Main Bazaar', '93000 Kuching'); plate(-a + Math.PI * 0.56, g + 2.5, 'Jalan Tun Abang Haji Openg', '93000 Kuching');
    // 靠左走：藍色圓牌、白色斜箭頭，朝著從西邊來的車
    const [kx, ky, ka] = snap(-428.2, 17.2), kg = lv(kx, ky) + H0, KF = new Frame(kx, -ky, Math.sin(-ka), -Math.cos(-ka), -Math.cos(-ka), -Math.sin(-ka)), kq = N(kx, ky, 'prop');
    cyl(kq, at(kx, ky), 0, 0, 0.03, 0.03, kg, kg + 2.0, steel, { seg: 6, m: 0, top: true });
    const dsc = (r, z, col, k = 1) => { const P = []; for (let i = 0; i < 20; i++) { const t = TAU * i / 20; P.push(KF.p(Math.cos(t) * r, kg + 1.72 + Math.sin(t) * r, z)); } fan(kq, P, col, k); fan(kq, P.map((_, i) => P[(20 - i) % 20]).map(([px, py, pz]) => [px, py, pz]), headC, 0.9); };
    dsc(0.31, 0.045, WHITE); const face = (P, z, col) => fan(kq, P.map(([u, v]) => KF.p(u, kg + 1.72 + v, z)), col, 1), blue = C('#1d56a8');
    { const P = []; for (let i = 0; i < 20; i++) { const t = TAU * i / 20; P.push([Math.cos(t) * 0.285, Math.sin(t) * 0.285]); } face(P, 0.05, blue); }
    const rot = ([u, v]) => { const c = Math.SQRT1_2; return [u * c + v * c, -u * c + v * c].map((q, i) => (i ? -q : -q)); };   // 箭頭朝左下 45 度
    face([[-0.035, -0.17], [0.035, -0.17], [0.035, 0.05], [-0.035, 0.05]].map(rot), 0.055, WHITE); face([[-0.12, 0.03], [0.12, 0.03], [0, 0.2]].map(rot), 0.055, WHITE);
    w.addCircle(kx, -ky, 0.12); w.addCircle(x, -y, 0.12);
  }
  // ================================================================ 河邊那側的人行道（路口以東）：修平的綠籬、外面一道綠色扶手（街景 2024-09）
  {
    const hedge = hedger(kit), gr = C('#2f7d4f'), RUN = [[[-224.2, -109.6], [-213.9, -115.5]], [[-213.6, -115.7], [-206.0, -119.2]], [[-202.2, -121.0], [-188.4, -127.2]], [[-188.1, -127.4], [-176.6, -133.0]], [[-172.6, -135.0], [-163.4, -139.2]], [[-163.1, -139.4], [-149.2, -145.0]]];
    RUN.forEach(([a, b], i) => { hedge([[a, b], 0.9, 0.85], 80 + i);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, m = Math.round(L / 2), P = (s, h) => V(a[0] + ux * s + uy * 0.75, a[1] + uy * s - ux * 0.75, h);   // 扶手在綠籬靠馬路那一側
      for (let j = 0; j <= m; j++) rod(N(a[0], a[1], 'prop'), P(L * j / m, 0), P(L * j / m, 0.92), 0.025, 0.025, gr, { seg: 4 }); for (const h of [0.5, 0.92]) rod(K(a[0], a[1], 'prop'), P(0, h), P(L, h), 0.028, 0.028, gr, { seg: 4 });
      const u = P(0, 0), v = P(L, 0); w.addSeg(u[0], u[2], v[0], v[2], false, u[1] - 1, u[1] + 1.2); });
    w.addKeepOut((x, z) => { const y = -z; for (const P of lines) for (let i = 0; i < P.length - 1; i++) { const [ax, ay] = P[i], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, L = Math.hypot(dx, dy), s = ((x - ax) * dx + (y - ay) * dy) / L, d = Math.abs((x - ax) * dy - (y - ay) * dx) / L; if (s > -2 && s < L + 2 && d < 1.6) return true; } return false; });   // 島上不要自動長別的東西
  }
}
