// 貓柱東南邊那一塊（地圖上沒有名字，#13913），從東到西六間：
// 古晉興安會館（四層白樓：圓柱貼小白磚、帶狀暗窗、面上金屬立體字、樓下 EVERRISE 超市；樓頂一圈深灰琉璃瓦斜簷，屋頂上是天后宮和一座四角瓦亭，西側素牆滿是水漬）
// → XPAX（發黑的水泥箱子、紫招牌）→ CPH Travel（深灰橫條鐵皮）→ My Place（深灰藍牆、三扇有框的窗）→ 海園燕窩（紅底大字、新春大帆布）→ Bo-ni／21 Bistro（黑牆、白格窗），西端是一面淺綠的山牆。
// 街景證實「海園燕窩」和它東邊的深灰店都在這一塊，不在西邊的 #73998（中間隔著一條小巷）。
// 參考：/home/claude/refs/abell/user4_column.png、user3_chanchinann.png、ab_13913_*.jpg、sat_column.jpg、buildings.json。商標圖形一律不畫，帆布的圖案是自己畫的。
// 推測的部分：後面（南邊）那一面、天后宮的正面、各間後段的矮屋。
//
// 這個檔案前半是這三排店屋（hin_ann、haiyen_row、green_arch_row）共用的零件。
import { C, LIME, paint, shade, wall, panel, cyl, disc, fan, rod, hipRoof, shutters, inside, PARTS, partUV, Frame } from '../lmkit.js';
import { rng, blob, spike, tube } from './hong_san_si.js';

// ================================================================ 共用零件
export const col = () => ({ white: LIME, off: paint('#e6e4dd', 1.45), grey: C('#8e9296'), dark: C('#24272b'), glass: C('#2a3036'), glassG: C('#54706c'), frame: C('#63686c'), alu: C('#d9dcdb'), steel: C('#a9adad'), red: C('#b8231f'), black: C('#17181a') });
// 資料座標（東, 北）兩點之間的牆面座標：從外面看 a 在左、b 在右
export const E = (a, b) => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = -(b[1] - a[1]) / w; return { w, G: new Frame(a[0], -a[1], tx, tz, -tz, tx) }; };
// 在一個座標 F 裡、兩個平面點 [x, z] 之間的牆面座標（從外面看左 → 右）
export const side = (F, a, b) => { const p = F.p(a[0], 0, a[1]), q = F.p(b[0], 0, b[1]), w = Math.hypot(q[0] - p[0], q[2] - p[2]), tx = (q[0] - p[0]) / w, tz = (q[2] - p[2]) / w; return { w, G: new Frame(p[0], p[2], tx, tz, -tz, tx) }; };

// 立體字：每一筆 [x0, y0, x1, y1]，10 格高、y 向上
export const HAN = {
  古: [[.6, 7.5, 9.4, 7.5], [5, 9.8, 5, 4.6], [2.2, 4.8, 2.2, .3], [2.2, 4.5, 7.8, 4.5], [7.8, 4.8, 7.8, .3], [2.2, .8, 7.8, .8]],
  晉: [[1, 9.4, 9, 9.4], [3.4, 9.2, 1.6, 6.8], [1.6, 6.9, 4.3, 7.2], [7.2, 9.2, 5.5, 6.8], [5.5, 6.9, 8.6, 7.2], [.4, 5.5, 9.6, 5.5], [2.6, 4.6, 2.6, .2], [2.6, 4.3, 7.4, 4.3], [7.4, 4.6, 7.4, .2], [2.6, 2.5, 7.4, 2.5], [2.6, .7, 7.4, .7]],
  興: [[2.9, 9.4, 1.2, 8.7], [1.2, 8.9, 1.2, 3.2], [1.2, 7.1, 2.9, 7.1], [1.2, 5.2, 2.9, 5.2], [3.9, 9.4, 3.9, 3.8], [3.9, 9.1, 6.3, 9.1], [6.3, 9.4, 6.3, 3.8], [4.6, 7.7, 5.6, 7.7], [4.6, 6.4, 4.6, 4.6], [5.6, 6.4, 5.6, 4.6], [4.6, 6.3, 5.6, 6.3], [4.6, 4.8, 5.6, 4.8],
    [7.2, 8.9, 8.9, 8.9], [8.9, 8.9, 8.9, 3.2], [7.2, 7.1, 8.9, 7.1], [7.2, 5.2, 8.9, 5.2], [.2, 3.1, 9.8, 3.1], [3.4, 2.5, 1.3, .3], [6.6, 2.5, 8.8, .3]],
  安: [[5, 9.9, 5, 8.8], [.9, 8.6, 9.1, 8.6], [1, 8.7, .9, 6.8], [9, 8.7, 8.5, 7], [4.5, 7.4, 2.4, 3.2], [2.4, 3.4, 7.9, .3], [7.3, 5.6, 1.2, .2], [.5, 5.4, 9.5, 5.4]],
  會: [[5, 9.9, .4, 6.3], [5, 9.9, 9.6, 6.3], [3.3, 6.9, 6.7, 6.9], [2, 5.9, 2, 3.4], [2, 5.8, 8, 5.8], [8, 5.9, 8, 3.4], [2, 3.5, 8, 3.5], [5, 5.8, 5, 3.5], [2.8, 2.8, 2.8, .1], [2.8, 2.7, 7.2, 2.7], [7.2, 2.8, 7.2, .1], [2.8, 1.5, 7.2, 1.5], [2.8, .3, 7.2, .3]],
  館: [[2.6, 9.9, .3, 7.2], [2.6, 9.9, 4.7, 7.6], [1.4, 7.4, 3.8, 7.4], [1.2, 6.5, 1.2, .5], [1.2, 6.3, 3.8, 6.3], [3.8, 6.5, 3.8, 3.1], [1.2, 4.7, 3.8, 4.7], [1.2, 3.2, 3.8, 3.2], [1.1, .6, 2.9, 1.6], [3.4, 2.7, 4.5, .3],
    [7.4, 9.9, 7.4, 8.9], [5.2, 8.7, 9.7, 8.7], [5.3, 8.8, 5.1, 7.2], [9.6, 8.8, 9.3, 7.3], [6, 7.3, 6, .2], [6, 7.1, 8.8, 7.1], [8.8, 7.3, 8.8, 4.6], [6, 4.8, 8.8, 4.8], [6, 3.3, 9.1, 3.3], [9.1, 3.5, 9.1, .2], [6, .6, 9.1, .6]],
};
const ABC = { // [字寬, 筆畫]
  E: [5.6, [[.7, 0, .7, 10], [.7, 9.2, 5.4, 9.2], [.7, 5.1, 4.9, 5.1], [.7, .8, 5.4, .8]]], V: [6.6, [[.3, 10, 3.2, .3], [3.2, .3, 6.2, 10]]], I: [2, [[1, 0, 1, 10]]],
  R: [6, [[.7, 0, .7, 10], [.7, 9.2, 4.4, 9.2], [4.9, 8.9, 4.9, 5.4], [.7, 5, 4.4, 5], [2.6, 5, 5.4, 0]]], S: [5.6, [[5, 9.2, 1.3, 9.2], [.8, 8.9, .8, 5.6], [1, 5, 4.4, 5], [4.9, 4.7, 4.9, 1.1], [4.5, .8, .4, .8]]],
  C: [6.4, [[5.6, 7.6, 4.3, 9.4], [4.3, 9.4, 1.6, 8.4], [1.6, 8.4, .6, 4], [.6, 4, 2, .7], [2, .7, 5.4, 1.8]]], P: [6, [[1, 0, 1, 10], [.2, 9.3, 4.4, 9.3], [4.9, 9, 4.9, 5.2], [1, 4.7, 4.4, 4.7]]], H: [6.8, [[1, 0, 1, 10], [5.6, 0, 5.6, 10], [1, 5, 5.6, 5]]],
  T: [6, [[.2, 9.3, 6.4, 9.3], [3, 9.3, 3, 0]]], r: [3.4, [[.6, 0, .6, 6.2], [.6, 4.6, 3, 6]]], a: [4.8, [[3.8, 6.2, 3.8, 0], [3.8, 5.6, 1.4, 5.8], [1.4, 5.8, .5, 3], [.5, 3, 1.3, .5], [1.3, .5, 3.8, 1.3]]], v: [4.4, [[.2, 6.2, 1.9, .2], [1.9, .2, 4, 6.2]]],
  e: [4.8, [[.5, 3.2, 4, 3.4], [4, 3.4, 3.2, 5.9], [3.2, 5.9, 1.3, 5.7], [1.3, 5.7, .5, 3], [.5, 3, 1.5, .4], [1.5, .4, 4.2, 1.2]]], l: [2, [[.8, 0, .8, 10]]], ' ': [3, []],
};
export const parts = (site) => {
  const K = (n) => site.K(n), N = (n) => site.N(n), c = col(), r = rng(913);
  const T = { c, r };
  // 一筆：正面 + 四個側面。s = 每格幾公尺、t = 筆畫寬、sl = 斜體
  const stroke = (B, G, [xa, ya, xb, yb], ox, oy, s, t, z0, z1, cc, sl = 0) => {
    xa += ya * sl; xb += yb * sl; const l = Math.hypot(xb - xa, yb - ya) || 1, ux = (xb - xa) / l, uy = (yb - ya) / l, h = t / 2, P = (x, y, sx, sy, z) => G.p(ox + x * s + (ux * sx - uy * sy) * h, oy + y * s + (uy * sx + ux * sy) * h, z), q = [[xa, ya, -0.5, -1], [xb, yb, 0.5, -1], [xb, yb, 0.5, 1], [xa, ya, -0.5, 1]];
    fan(B, q.map((p) => P(...p, z1)), cc); if (z1 - z0 > 0.02) for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; fan(B, [P(...a, z0), P(...b, z0), P(...b, z1), P(...a, z1)], cc, 0.5); }
  };
  T.han = (G, ch, cx, y, h, t, z0, z1, cc) => HAN[ch].forEach((q) => stroke(K('prop'), G, q, cx - h / 2, y, h / 10, t, z0, z1, cc));
  T.word = (G, text, x, y, h, t, z0, z1, cc, sl = 0, wx = 1, B = K('prop')) => { for (const ch of text) { const [w, st] = ABC[ch]; st.forEach(([a, b, d, e]) => stroke(B, G, [a * wx, b, d * wx, e], x, y, h / 10, t, z0, z1, cc, sl)); x += w * wx * h / 10 + t * 0.75; } return x; };
  // 窗：整片玻璃 + 外框 + n 片直框 + 上面一條橫框（tr = 0 就沒有）
  T.win = (G, x0, x1, y0, y1, z, o = {}) => {
    const n = o.n ?? 2, tr = o.tr ?? 0.24, t = o.t ?? 0.05, fr = o.fr || c.frame, B = o.near ? N('prop') : K('prop'), d = 0.045, b = (a, e, p, q) => G.box(B, a, e, p, q, z, z + d, fr, 'f', 0);
    panel(K('glass'), G, x0, x1, y0, y1, z, null, o.gl || c.glass, [0.85, 0.85, 1.25, 1.25]);
    b(x0, x1, y0, y0 + t); b(x0, x1, y1 - t, y1); b(x0, x0 + t, y0 + t, y1 - t); b(x1 - t, x1, y0 + t, y1 - t);
    for (let i = 1; i < n; i++) { const x = x0 + (x1 - x0) * i / n; b(x - t / 2, x + t / 2, y0 + t, y1 - t); }
    for (let j = 1; j <= (o.rows || (tr ? 1 : 0)); j++) { const y = o.rows ? y0 + (y1 - y0) * j / (o.rows + 1) : y1 - (y1 - y0) * tr; b(x0 + t, x1 - t, y - t / 2, y + t / 2); }
  };
  // 冷氣室外機（牆面座標，y 是底）
  T.ac = (G, x, y, z = 0, w = 0.82, h = 0.58) => { const B = N('prop'); G.box(B, x, x + w, y, y + h, z + 0.08, z + 0.42, C('#dfded7'), 'flrtd', 0); disc(B, G, x + w * 0.4, y + h / 2, h * 0.38, z + 0.432, C('#4a4e50'), { seg: 9 }); G.box(B, x + 0.05, x + w - 0.05, y - 0.06, y, z, z + 0.4, C('#77797a'), 'flrd', 0); };
  // 鐵捲門
  T.roll = (G, x0, x1, y0, y1, z, cc = c.steel) => { panel(K('prop'), G, x0, x1, y0, y1, z, null, cc, [0.8, 0.8, 0.95, 0.95]); const n = Math.round((y1 - y0) / 0.24), B = N('prop'); for (let i = 1; i < n; i++) { const y = y0 + (y1 - y0) * i / n; panel(B, G, x0, x1, y - 0.03, y, z + 0.012, null, cc, 0.55); } };
  // 拉門鐵閘（鏤空的菱格）
  T.gate = (G, x0, x1, y0, y1, z, cc = C('#e8e8e4')) => { const n = Math.max(1, Math.round((x1 - x0) / 1.5)), uv = partUV(PARTS.GATE), w = (x1 - x0) / n; for (let i = 0; i < n; i++) panel(N('partsA'), G, x0 + w * i, x0 + w * (i + 1), y0, y1, z, uv, cc, 1.3); };
  // 暗暗的店內：深色背板 + 幾排貨架色塊
  T.shop = (G, x0, x1, y0, y1, z, cs = ['#a8433a', '#c9a24a', '#5f7f6a', '#7a8fa0'], back = C('#2b2725')) => {
    panel(K('prop'), G, x0, x1, y0, y1, z, null, back, [0.7, 0.7, 1.7, 1.7]); const B = N('prop'), n = Math.max(3, Math.round((x1 - x0) / 0.52)), w = (x1 - x0) / n;
    for (let j = 0; j < 4; j++) { const y = y0 + 0.42 + j * 0.46; panel(B, G, x0, x1, y - 0.045, y, z + 0.012, null, C('#6b5140'), 1.1); for (let i = 0; i < n; i++) if (r() > 0.22) { const a = x0 + w * (i + 0.1 + r() * 0.12); panel(B, G, a, a + w * (0.45 + r() * 0.3), y, y + 0.16 + r() * 0.17, z + 0.02, null, C(cs[Math.floor(r() * cs.length)]), 0.62 + r() * 0.25); } }
  };
  // 有水漬的牆：直的一條一條，深淺不同。ys：由下到上的高度；ks：每個高度大概多亮；amp：每個高度的亂度
  T.stain = (B, G, x0, x1, ys, ks, amp, z, cc, step = 0.42) => {
    const n = Math.max(1, Math.round((x1 - x0) / step)), g = (x1 - x0) / n, V = Array.from({ length: n + 1 }, () => { const m = Math.pow(r(), 1.8); return ys.map((_, j) => ks[j] - amp[j] * (0.72 * m + 0.28 * r())); });
    for (let i = 0; i < n; i++) for (let j = 0; j < ys.length - 1; j++) { const a = x0 + g * i, b = a + g; fan(B, [G.p(a, ys[j], z), G.p(b, ys[j], z), G.p(b, ys[j + 1], z), G.p(a, ys[j + 1], z)], cc, [V[i][j], V[i + 1][j], V[i + 1][j + 1], V[i][j + 1]], [[a / 3, ys[j] / 3], [b / 3, ys[j] / 3], [b / 3, ys[j + 1] / 3], [a / 3, ys[j + 1] / 3]]); }
  };
  // 朝正面的斜屋簷：上緣 (zt, yt)、下緣 (zb, yb)；xa..xb 是下緣、ta..tb 是上緣（轉角的斜接用）。rib：一條一條的瓦壟（近處才畫）
  T.pent = (G, xa, xb, zt, yt, zb, yb, cc, o = {}) => {
    const ta = o.ta ?? xa, tb = o.tb ?? xb, L = Math.hypot(zb - zt, yt - yb), P = G.p.bind(G), th = o.th ?? 0.12;
    fan(K('tile'), [P(xa, yb, zb), P(xb, yb, zb), P(tb, yt, zt), P(ta, yt, zt)], cc, o.k ?? 1, [[xa / 2.4, 0], [xb / 2.4, 0], [tb / 2.4, L / 2.4], [ta / 2.4, L / 2.4]]);
    fan(K('prop'), [P(xa, yb - th, zb), P(xb, yb - th, zb), P(xb, yb, zb), P(xa, yb, zb)], o.edge || cc, 0.8); fan(K('lwall'), [P(tb, yb - th, zt), P(xb, yb - th, zb), P(xa, yb - th, zb), P(ta, yb - th, zt)].reverse().reverse(), o.under || c.off, 0.6);
    if (o.rib) { const B = N('prop'), n = Math.round((xb - xa) / o.rib), w = 0.055; for (let i = 0; i <= n; i++) { const x = xa + (xb - xa) * i / n, u = Math.max(ta, Math.min(tb, x)), f = x < ta ? (x - xa) / ((ta - xa) || 1) : x > tb ? (xb - x) / ((xb - tb) || 1) : 1, y1 = yb + (yt - yb) * f, z1 = zb + (zt - zb) * f, hh = 0.06; if (f < 0.1) continue; const q = f < 1 ? x : u;
      const a = [P(x - w, yb, zb), P(x + w, yb, zb), P(x + w, yb + hh, zb + 0.03), P(x - w, yb + hh, zb + 0.03)], b = [P(q - w, y1, z1), P(q + w, y1, z1), P(q + w, y1 + hh, z1 + 0.03), P(q - w, y1 + hh, z1 + 0.03)]; fan(B, a, cc, 1.3); fan(B, [a[3], a[2], b[2], b[3]], cc, 1.25); fan(B, [a[1], b[1], b[2], a[2]], cc, 0.9); fan(B, [a[3], b[3], b[0], a[0]], cc, 0.9); } }
  };
  // 多邊形的平屋頂或斜屋頂（pts：[x, z]，俯視順時針逆時針都可以；y 是數字或 (x, z) => 高度）
  T.slab = (F, pts, y, cc, B = K('awn'), k = 1) => { const Y = typeof y === 'function' ? y : () => y; let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); const v = (a > 0 ? [...pts].reverse() : pts); fan(B, v.map(([x, z]) => F.p(x, Y(x, z), z)), cc, k, v.map(([x, z]) => [x / 2.4, z / 2.4])); };
  // 沿著 x 的兩坡屋頂（鐵皮），z0 後、z1 前、zr 脊；兩端的位置可以隨 z 變（xa(z)、xb(z)）
  T.gable = (F, xa, xb, z0, z1, zr, ye, yr, cc, o = {}) => {
    const f = (v, z) => (typeof v === 'function' ? v(z) : v), B = K('tile'), s1 = Math.hypot(z1 - zr, yr - ye) / 16, s0 = Math.hypot(zr - z0, yr - ye) / 16, u = (x) => x / (o.u || 2.4), P = F.p.bind(F);
    fan(B, [P(f(xa, z1), ye, z1), P(f(xb, z1), ye, z1), P(f(xb, zr), yr, zr), P(f(xa, zr), yr, zr)], cc, 1, [[u(f(xa, z1)), 0], [u(f(xb, z1)), 0], [u(f(xb, zr)), s1], [u(f(xa, zr)), s1]]);
    fan(B, [P(f(xb, z0), ye, z0), P(f(xa, z0), ye, z0), P(f(xa, zr), yr, zr), P(f(xb, zr), yr, zr)], cc, 0.88, [[u(f(xb, z0)), 0], [u(f(xa, z0)), 0], [u(f(xa, zr)), s0], [u(f(xb, zr)), s0]]);
    rod(K('prop'), P(f(xa, zr), yr + 0.02, zr), P(f(xb, zr), yr + 0.02, zr), 0.1, 0.1, cc, { seg: 4, k: 0.8 });
  };
  // 招牌盒：正面貼字；背面也有（多半掛在騎樓口，從騎樓裡看得到）
  T.sign = (G, x0, x1, y0, y1, z0, z1, uv, edge, k = 1.08) => { G.box(K('prop'), x0, x1, y0, y1, z0, z1, edge, 'blrtd', 0); panel(K('lsign'), G, x0, x1, y0, y1, z1, uv, { r: k, g: k, b: k }); };
  // 掛在牆外、跟牆垂直的直招牌（兩面有字）
  T.blade = (G, x, y0, y1, z0, z1, uv, edge, t = 0.14) => {
    G.box(K('prop'), x, x + t, y0, y1, z0, z1, edge, 'ftd', 0); const S = K('lsign'), w = { r: 1.1, g: 1.1, b: 1.1 };
    S.quad(G.p(x, y0, z0), G.p(x, y0, z1), G.p(x, y1, z1), G.p(x, y1, z0), uv, w); S.quad(G.p(x + t, y0, z1), G.p(x + t, y0, z0), G.p(x + t, y1, z0), G.p(x + t, y1, z1), uv, w);
    for (const y of [y0 + 0.25, y1 - 0.25]) rod(N('prop'), G.p(x + t / 2, y, z0 - 0.5), G.p(x + t / 2, y, z0), 0.03, 0.03, c.frame, { seg: 3 });
  };
  T.lantern = (G, x, y, z, s = 0.2) => { const B = N('prop'); if (s < 0.13) { blob(B, G, x, y, z, s, C('#d8251c'), s * 1.05, s); return; } const cc = C('#cf2a22'); cyl(B, G, x, z, s * 0.55, s, y - s, y - s * 0.2, cc, { seg: 6, m: 0, k0: 0.7 }); cyl(B, G, x, z, s, s * 0.55, y - s * 0.2, y + s * 0.8, cc, { seg: 6, m: 0, top: true }); };
  // 屋脊上的龍（簡單版，大約一百面）：dir 頭朝哪邊
  T.loong = (G, x, y, z, dir, L, h, cc) => { const B = K('prop'), n = 8, pt = []; for (let i = 0; i <= n; i++) { const t = i / n; pt.push([x + dir * (t - 0.5) * L, y + h * (0.32 + 0.22 * Math.sin(t * 9 + 2.4) + t * t * 0.4), z + 0.08 * Math.sin(t * 7)]); } tube(B, G, pt, (t) => (t === 0 ? 0 : h * (0.1 + 0.07 * Math.min(1, t * 1.8))), cc, 4, 1, false); const e = pt[n], s = h * 0.24, hx = e[0] + dir * s * 0.6; blob(B, G, hx, e[1] + s * 0.2, e[2], s * 1.3, cc, s, s); blob(N('prop'), G, hx + dir * s, e[1], e[2], s * 0.7, C('#d9a53a'), s * 0.35, s * 0.5); for (const q of [-1, 1]) spike(N('prop'), G, hx, e[1] + s, e[2] + q * s * 0.4, -dir * s * 1.4, s * 1.5, q * s * 0.5, s * 0.25, C('#e9dcc0')); for (let i = 1; i < n; i++) spike(N('prop'), G, pt[i][0], pt[i][1] + h * 0.1, z, -dir * h * 0.1, h * 0.26, 0, h * 0.08, C(i % 2 ? '#d9a53a' : '#b8231f')); for (const i of [2, 5]) tube(B, G, [pt[i], [pt[i][0] + dir * h * 0.08, y - 0.1, z]], h * 0.07, cc, 3, 1, false); };
  // 盆栽：十字插的兩片
  T.plant = (G, x, z, h = 1.5, w = 0.55, pot = '#a5674a') => { site.post(x, z, 0.28, G); const uv = partUV(PARTS.SHRUB), B = N('partsA'), g = C('#9fc27a'); cyl(N('prop'), G, x, z, 0.2, 0.28, 0.02, 0.45, C(pot), { seg: 7, m: 0, top: true }); for (const a of [0.3, 1.35, 2.4]) { const dx = Math.cos(a) * w, dz = Math.sin(a) * w; B.quad(G.p(x - dx, 0.38, z - dz), G.p(x + dx, 0.38, z + dz), G.p(x + dx, 0.38 + h, z + dz), G.p(x - dx, 0.38 + h, z - dz), uv, g); } };
  // 棕竹：一叢細莖，每根幾片長葉
  T.palm = (G, x, z, h = 2.4, pot = '#9a6a50', n = 8) => { site.post(x, z, 0.32, G); const B = N('awn'), g = ['#5f8f3a', '#4a7a30', '#78a545'].map(C); cyl(N('prop'), G, x, z, 0.26, 0.36, 0.02, 0.6, C(pot), { seg: 8, m: 0, top: true }); for (let i = 0; i < n; i++) { const a = i * 2.4, q = 0.12 + 0.32 * r(), hh = h * (0.6 + 0.4 * r()), tx = x + Math.cos(a) * q, tz = z + Math.sin(a) * q; rod(N('prop'), G.p(x + Math.cos(a) * 0.12, 0.5, z + Math.sin(a) * 0.12), G.p(tx, hh, tz), 0.02, 0.012, C('#6f7a3a'), { seg: 3 }); for (let j = 0; j < 6; j++) { const b = a + j * 1.05 + r() * 0.5, l = 0.42 + 0.22 * r(), dx = Math.cos(b), dz = Math.sin(b), y = hh - 0.08 - (j % 3) * 0.32, w = 0.07; fan(B, [G.p(tx, y, tz), G.p(tx + dx * l * 0.55 - dz * w, y + 0.14, tz + dz * l * 0.55 + dx * w), G.p(tx + dx * l, y - 0.12, tz + dz * l), G.p(tx + dx * l * 0.55 + dz * w, y + 0.14, tz + dz * l * 0.55 - dx * w)], g[(i + j) % 3], 0.8 + 0.4 * r()); } } };
  // 茶室的圓桌和幾張椅子（會擋人）
  T.table = (G, x, z, cc = '#b9793f') => { const B = N('prop'); cyl(B, G, x, z, 0.45, 0.45, 0.86, 0.9, C(cc), { seg: 9, m: 0, top: true }); cyl(B, G, x, z, 0.05, 0.05, 0.14, 0.86, c.steel, { seg: 4, m: 0 }); for (const a of [0.4, 2.6, 4.5]) { const p = x + Math.cos(a) * 0.72, q = z + Math.sin(a) * 0.5; G.box(B, p - 0.17, p + 0.17, 0.52, 0.58, q - 0.17, q + 0.17, C('#3a2320'), 'flrt', 0); G.box(B, p - 0.15, p + 0.15, 0.14, 0.52, q - 0.13, q + 0.13, C('#241614'), 'flr', 0); } site.post(x, z, 0.5, G); };
  // 直排的字（招牌用）。rows：[字, 大小 0..1（相對寬度）, 顏色]
  T.vert = (kit, w, h, bg, rows, bd) => kit.art(w, h, (g, W, H) => {
    g.fillStyle = bg; g.fillRect(0, 0, W, H); if (bd) { g.strokeStyle = bd; g.lineWidth = 2; g.strokeRect(2, 2, W - 4, H - 4); } g.textAlign = 'center'; g.textBaseline = 'middle'; const step = H / (rows.length + 0.3);
    rows.forEach(([t, s, f, en], i) => { g.fillStyle = f; let z = W * s; const font = en ? '"Barlow Condensed", "Arial Narrow", sans-serif' : '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif'; for (; z > 5; z--) { g.font = `700 ${z}px ${font}`; if (g.measureText(t).width < W * 0.92) break; } g.fillText(t, W / 2, step * (i + 0.68)); });
  });
  return T;
};
// 大片素牆：灰泥貼圖放大會像大理石，把自己加進去的那一段貼圖座標縮掉
export const flatten = (site, f) => { const B = [site.K('lwall'), site.N('lwall')], u0 = B.map((b) => b.u.length); f(); B.forEach((b, i) => { for (let k = u0[i]; k < b.u.length; k++) b.u[k] *= 0.0008; }); };

// ================================================================ 這一塊
export default function build(site, kit) { flatten(site, () => { const T = parts(site); hall(site, kit, T); row(site, kit, T); }); }

// ---------------------------------------------------------------- 古晉興安會館
function hall(site, kit, T) {
  const { c, r } = T, K = (n) => site.K(n), N = (n) => site.N(n), W = K('lwall'), O = K('plaster'), Q = K('prop'), nq = N('prop'), nw = N('lwall');
  const { G, w: L } = E([587.5, -391.9], [563.9, -388.4]);        // 正面：x 從東到西、z 朝街
  const D = 24.35, ZL = -0.9, ZU = -0.52, ZS = -3.1, ZC = -0.5, FL = 0.14, RF = 12.8, TOP = 13.55; // 深度、二樓牆面、三四樓牆面（凸一點）、騎樓裡的店面、圓柱、地板、屋頂、女兒牆頂
  const cx = [0.42, 5.9, 12.6, 19.1, L - 0.42], bay = [[1.35, 5.2, 6], [6.75, 11.7, 6], [13.45, 18.25, 6], [19.95, 22.75, 4]]; // 柱子；每一間的窗（左、右、幾片）
  const white = c.white, tileB = shade(C('#4a6f9e'), 1.25), slate = shade(C('#474e57'), 1.15), dirty = paint('#cdd0d0', 1.08);

  // ---- 正面的牆：二樓退一點，三、四樓凸出來
  wall(W, G, 0, L, 3.8, 6.1, bay.map(([a, b]) => ({ x0: a, x1: b, y0: 4.5, y1: 5.88 })), white, { z: ZL, depth: 0.16 });
  wall(W, G, 0, L, 6.1, 9.4, bay.map(([a, b]) => ({ x0: a, x1: b, y0: 7.35, y1: 8.75 })), white, { z: ZU, depth: 0.16 });
  wall(W, G, 0, L, 9.4, 12.3, bay.map(([a, b]) => ({ x0: a, x1: b, y0: 10.3, y1: 11.7 })), white, { z: ZU, depth: 0.16 });
  G.box(W, 0, L, 6.1, 6.3, ZL, ZU, white, 'd', 3);
  T.stain(O, G, 0.8, L - 0.8, [6.1, 6.4], [0.72, 1.02], [0.45, 0.1], ZU + 0.012, dirty, 0.5);
  for (const [a, b, n] of bay) for (const [y0, y1, z] of [[4.5, 5.88, ZL], [7.35, 8.75, ZU], [10.3, 11.7, ZU]]) { T.win(G, a, b, y0, y1, z - 0.15, { n, tr: 0.2 }); G.box(nw, a - 0.05, b + 0.05, y0 - 0.1, y0, z, z + 0.05, white, 'ftd', 3, 0.95); }
  // 圓柱：貼小白磚（一圈一圈的灰縫），斜簷的高度有一段紅色
  for (const x of cx) {
    cyl(W, G, x, ZC, 0.38, 0.38, 0, 12.2, paint('#e4e3de', 1.42), { seg: 12 }); for (let y = 0.5; y < 12; y += 0.8) if (y < 3 || y > 4) cyl(nq, G, x, ZC, 0.392, 0.392, y, y + 0.03, C('#a9aaa6'), { seg: 5, m: 0, a0: 0.05, a1: Math.PI - 0.05 });
    cyl(Q, G, x, ZC, 0.41, 0.41, 3.1, 3.9, C('#b0524c'), { seg: 12, m: 0 }); for (const y of [3.05, 3.88]) cyl(Q, G, x, ZC, 0.43, 0.43, y, y + 0.08, C('#2f4a78'), { seg: 12, m: 0 });
    site.post(x, ZC, 0.42, G);
  }
  // 一樓上方的藍瓦小簷（一間一段）
  for (let i = 0; i < 4; i++) { const a = cx[i] + 0.4, b = cx[i + 1] - 0.4; T.pent(G, a, b, ZL + 0.01, 3.9, 0.28, 3.15, tileB, { rib: 0.48, under: c.off }); for (const [x, s] of [[a, -1], [b, 1]]) { const q = [G.p(x, 3.03, 0.28), G.p(x, 3.03, ZL), G.p(x, 3.9, ZL), G.p(x, 3.15, 0.28)]; fan(W, s > 0 ? q : q.reverse(), white, 0.85); } for (let x = a + 0.35; x < b; x += 0.85) T.lantern(G, x, 2.86, 0.12, 0.11); }
  // ---- 立體字
  [['古', 7.3], ['晉', 9.35], ['興', 11.4], ['安', 13.6], ['會', 15.7], ['館', 17.9]].forEach(([ch, x]) => T.han(G, ch, x, 8.98, 1.1, 0.125, ZU, ZU + 0.16, C('#b9ae95')));
  T.word(G, 'EVERRISE', 6.5, 6.2, 0.98, 0.15, ZU, ZU + 0.2, C('#1e5fb4'), 0.06, 1);
  // ---- 騎樓裡的店面：EVERRISE 開著的兩間 + 拉下來的鐵門
  wall(W, G, 0, L, 0, 3.4, [{ x0: 0.9, x1: 5.4, y0: FL, y1: 2.85 }, { x0: 6.4, x1: 12.1, y0: FL, y1: 2.85 }, { x0: 13.1, x1: 15.6, y0: FL, y1: 2.85 }, { x0: 15.9, x1: 18.6, y0: FL, y1: 2.85 }, { x0: 19.6, x1: 23.1, y0: FL, y1: 2.85 }], c.off, { z: ZS, depth: 0.2 });
  T.shop(G, 0.9, 5.4, FL, 2.85, ZS - 0.19, ['#c23a2e', '#d9a53a', '#4f8f6a', '#e8e2d0', '#3f74b0']); T.shop(G, 6.4, 12.1, FL, 2.85, ZS - 0.19, ['#c23a2e', '#d9a53a', '#4f8f6a', '#e8e2d0', '#3f74b0']); T.gate(G, 6.4, 7.9, FL, 2.85, ZS - 0.03); T.gate(G, 10.6, 12.1, FL, 2.85, ZS - 0.03);
  for (const [a, b] of [[13.1, 15.6], [15.9, 18.6], [19.6, 23.1]]) T.roll(G, a, b, FL, 2.85, ZS - 0.19, C('#b4b5b1'));
  for (const x of cx) for (const s of [-1, 1]) if ((s > 0 || x > 1) && (s < 0 || x < 23)) T.gate(G, Math.min(x + s * 0.42, x + s * 1.02), Math.max(x + s * 0.42, x + s * 1.02), FL, 2.5, ZC); // 收在柱子兩邊的拉門
  fan(W, [G.p(0, 3.4, ZS), G.p(L, 3.4, ZS), G.p(L, 3.4, ZL), G.p(0, 3.4, ZL)], white, 0.7); G.box(W, 0, L, 3.05, 3.81, ZL - 0.2, ZL, white, 'fbd', 3);
  K('floor').quad(G.p(0, FL, -0.06), G.p(L, FL, -0.06), G.p(L, FL, ZS), G.p(0, FL, ZS), [0, 0, L / 2.4, 1.2], C('#9aa59c')); G.box(W, 0, L, 0, FL, ZS, -0.06, C('#8f968f'), 'flr', 3); site.floor(0, L, ZS, -0.06, G);
  // 西邊柱子上的直招牌
  T.blade(G, L - 1.0, 4.2, 6.4, 0.02, 0.7, T.vert(kit, 62, 200, '#12754a', [['外', 0.62, '#f2f0e2'], ['幣', 0.62, '#f2f0e2'], ['兌', 0.62, '#f2f0e2'], ['換', 0.62, '#f2f0e2'], ['MONEY CHANGER', 0.3, '#f2f0e2', 1]]), C('#0f5f3c'));

  // ---- 樓頂的深灰瓦斜簷：正面和東側，西端是一片白色的彎頭
  const ZT = -1.05, ZE = 0.38, YE = 11.9, YT = 13.2, XO = -0.42;
  T.pent(G, XO, L, ZT, YT, ZE, YE, slate, { ta: 1.02, rib: 0.56, under: white });
  const e = side(G, [0, -D], [0, 0]);                              // 東側：x 從南到北
  T.pent(e.G, 0, e.w - XO, ZT + 0.05, YT, -XO + 0.02, YE, slate, { tb: e.w + ZT, under: white, k: 0.95 });
  for (const s of [1, -1]) { // 彎頭：一片勾起來的白板
    const pts = [[ZT, YT + 0.12], [ZT, 11.3], [-0.62, 11.15], [-0.1, 11.27], [0.32, 11.67], [0.62, 12.17], [0.6, 12.5], [0.3, 12.4], [-0.2, 12.7], [-0.62, 13.2]], x = L + (s > 0 ? 0.02 : -0.16);
    for (let i = 1; i < pts.length - 1; i++) { const q = [pts[0], pts[i], pts[i + 1]].map((p) => G.p(x, p[1], p[0])); fan(W, s > 0 ? q.reverse().reverse() : q.reverse(), white, 0.92); }
    if (s > 0) for (let i = 1; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; fan(W, [G.p(L - 0.16, a[1], a[0]), G.p(L + 0.02, a[1], a[0]), G.p(L + 0.02, b[1], b[0]), G.p(L - 0.16, b[1], b[0])], white, i > 5 ? 1 : 0.7); }
  }
  // 女兒牆（發黑）和一圈小圓球、拉燈串的細桿
  const rail = (F, x0, x1, zz, dark) => {
    T.stain(O, F, x0, x1, [RF - 0.4, TOP], [dark ? 0.62 : 0.8, 0.7], [0.4, 0.5], zz, dirty, 0.5); F.box(O, x0, x1, RF - 0.1, TOP, zz - 0.18, zz, dirty, 'b', 3, 0.8); F.box(W, x0, x1, TOP, TOP + 0.07, zz - 0.22, zz + 0.04, c.off, 'fbtlr', 3, 0.9);
    const n = Math.round((x1 - x0) / 2.4); for (let i = 0; i <= n; i++) { const x = x0 + 0.12 + (x1 - x0 - 0.24) * i / n; F.box(nw, x - 0.09, x + 0.09, TOP + 0.07, TOP + 0.24, zz - 0.18, zz, c.off, 'fblrt', 3); ball(nq, F, x, TOP + 0.4, zz - 0.09, 0.18, C('#e9e6da')); if (i % 2 === 0) rod(nq, F.p(x + 0.3, TOP, zz - 0.09), F.p(x + 0.3, TOP + 2.0, zz - 0.09), 0.018, 0.018, C('#b9bdbd'), { seg: 3 }); }
    rod(nq, F.p(x0 + 0.42, TOP + 1.95, zz - 0.09), F.p(x1 + 0.18, TOP + 1.95, zz - 0.09), 0.01, 0.01, C('#8d9192'), { seg: 3 });
  };
  const ball = (B, F, x, y, z, s, cc) => { const R = [0.45, 0.98, 0.8, 0], Y = [-1, -0.2, 0.6, 1]; for (let i = 0; i < 3; i++) cyl(B, F, x, z, R[i] * s, R[i + 1] * s, y + Y[i] * s, y + Y[i + 1] * s, cc, { seg: 5, m: 0, k0: 0.8 + i * 0.07, k1: 0.87 + i * 0.07 }); };
  rail(G, 0.9, L, ZT + 0.02, 1); rail(e.G, 0, e.w - 0.9, ZT + 0.07, 1);

  // ---- 西側：沒有窗的素牆，整面都是水漬
  const we = side(G, [L, 0], [L, -D]), wf = we.G;
  T.stain(O, wf, 0.95, 18.6, [0, 5, 7.5, 9.8, 11.6, 12.8, TOP], [0.8, 0.95, 1.05, 1.08, 0.95, 0.55, 0.28], [0.2, 0.55, 0.85, 1.0, 0.92, 0.5, 0.24], 0, paint('#d9dfe4', 1.22), 0.36);
  T.stain(O, wf, 18.6, D, [0, 5, 7.5, 10.2, 13, 15.4], [0.8, 0.92, 1, 0.98, 0.8, 0.3], [0.2, 0.55, 0.85, 0.92, 0.75, 0.24], 0, paint('#d1d7dc', 1.15), 0.36);
  wf.box(W, 0, 0.95, 0, TOP, -0.2, 0, paint('#e4e3de', 1.42), 'ft', 3, 0.95); wf.box(O, 0.95, 18.6, TOP, TOP + 0.05, -0.2, 0.03, c.off, 'ftd', 3, 0.75); wf.box(O, 0.95, 18.6, RF, TOP, -0.2, 0, dirty, 'b', 3, 0.7);
  inside(W, wf, 0.05, -ZS, FL, 3.8, 0.2, c.white, 0.72); // 騎樓西頭的側牆，朝裡的那一面
  { const n = 7; for (let i = 0; i <= n; i++) { const x = 1.1 + 17 * i / n; ball(nq, wf, x, TOP + 0.24, -0.1, 0.18, C('#e9e6da')); if (i % 2 === 0) rod(nq, wf.p(x + 0.5, TOP, -0.1), wf.p(x + 0.5, TOP + 2.1, -0.1), 0.018, 0.018, C('#b9bdbd'), { seg: 3 }); } rod(nq, wf.p(1.6, TOP + 2.05, -0.1), wf.p(18.2, TOP + 2.05, -0.1), 0.01, 0.01, C('#8d9192'), { seg: 3 }); }
  // ---- 東側（小巷）：白牆，後半一對一對的窄窗
  { const F = e.G, pr = [1.6, 5.4, 9.2].flatMap((x) => [[x, x + 0.6, 1], [x + 1.15, x + 1.75, 1]]);
    wall(W, F, 0, e.w + ZS, 0, 3.8, [{ x0: 2, x1: 3.1, y0: FL, y1: 2.4 }], c.off, { k: 0.95, depth: 0.14 }); panel(Q, F, 2, 3.1, FL, 2.4, -0.13, null, C('#6d7478')); T.stain(O, F, 5, e.w + ZS - 0.1, [0.02, 0.9], [0.72, 1], [0.3, 0.15], 0.012, paint('#d9d8d2', 1.3), 0.8);
    wall(W, F, e.w + ZS, e.w, 3.05, 3.8, [], c.off, { k: 0.95 }); // 騎樓東端開口上面的樑
    for (const [y0, y1, a, b, big] of [[3.8, 6.1, 4.5, 5.88, [[14.6, 16.8, 2]]], [6.1, 9.4, 7.35, 8.75, [[12.9, 17.2, 4], [18.6, 21.7, 3]]], [9.4, 12.3, 10.3, 11.7, [[12.9, 17.2, 4], [18.6, 21.7, 3]]]]) {
      const hs = [...pr, ...big]; wall(W, F, 0, e.w, y0, y1, hs.map(([p, q]) => ({ x0: p, x1: q, y0: a, y1: b })), white, { k: 0.95, depth: 0.14 }); hs.forEach(([p, q, n]) => T.win(F, p, q, a, b, -0.13, { n, tr: n > 1 ? 0.2 : 0, near: n < 2 })); F.box(W, 0, e.w - 0.6, y0 - 0.02, y0 + 0.16, 0, 0.16, white, 'ftd', 3, 0.92);
    }
    for (const [x, y] of [[8.4, 2.7], [12.2, 2.7], [16.2, 2.6]]) T.ac(F, x, y); for (const x of [4.6, 11.6, 17.9]) F.box(nq, x, x + 0.13, 0, 12, 0.17, 0.3, C('#d8d5ca'), 'flr', 0, 0.9);
    rod(Q, G.p(XO, YE + 0.05, ZE), G.p(XO - 0.3, YE + 0.5, ZE + 0.3), 0.13, 0.04, c.off, { seg: 5 }); // 轉角翹起來的簷角
  }
  // ---- 後面（推測）
  const bk = side(G, [L, -D], [0, -D]), bf = bk.G;
  wall(W, bf, 0, L, 0, 3.8, [{ x0: 2, x1: 4.6, y0: FL, y1: 2.8 }, { x0: 7, x1: 8.1, y0: FL, y1: 2.4 }, { x0: 11, x1: 14.6, y0: FL, y1: 2.9 }, { x0: 18, x1: 20.6, y0: 1.6, y1: 2.7 }], c.off, { k: 0.85, depth: 0.16 }); T.roll(bf, 2, 4.6, FL, 2.8, -0.15, C('#8f9594')); panel(Q, bf, 7, 8.1, FL, 2.4, -0.15, null, C('#55606a')); T.roll(bf, 11, 14.6, FL, 2.9, -0.15, C('#8f9594')); T.win(bf, 18, 20.6, 1.6, 2.7, -0.15, { near: 1, n: 3 });
  for (const [y0, y1, a, b] of [[3.8, 6.5, 4.5, 5.88], [6.5, 9.4, 7.35, 8.75], [9.4, RF + 0.1, 10.3, 11.7]]) { const hs = [1.6, 6, 10.4, 14.8, 19.2].map((x) => ({ x0: x, x1: x + 2.9, y0: a, y1: b })); wall(W, bf, 0, L, y0, y1, hs, white, { k: 0.88, depth: 0.14 }); for (const h of hs) T.win(bf, h.x0, h.x1, a, b, -0.13, { n: 4, tr: 0.2 }); if (y0 > 4) bf.box(W, 0, L, y0 - 0.08, y0 + 0.08, 0, 0.07, white, 'ftd', 3, 0.85); }
  for (const [x, y] of [[4.7, 4.3], [9.2, 7.2], [13.5, 10.2], [18, 4.3]]) T.ac(bf, x, y); for (const x of [0.4, 9.7, 18.7]) bf.box(nq, x, x + 0.12, 0, 12.5, 0.04, 0.16, C('#b5b3aa'), 'flr', 0, 0.85);

  // ================================================================ 屋頂
  T.slab(G, [[0.6, -D], [L, -D], [L, ZT - 0.1], [0.6, ZT - 0.1]], RF, C('#cdb78f'));
  // 天后宮：前面一座拜亭、後面正殿，深灰瓦、紅山牆，脊上有龍
  const PAL2 = { roof: slate, red: paint('#c0473d', 1.1), redD: C('#9c2f27'), cream: C('#e9dcc0') };
  const cn = (x0, x1, z0, z1, zr, ye, yr, o = {}) => { // 往下凹、兩端翹起來的兩坡屋頂；脊沿 x
    const n = 6, sg = [0, 0.34, 0.68, 1], end = (x) => Math.pow(Math.abs((x - (x0 + x1) / 2) / ((x1 - x0) / 2)), 3), S = (x, t) => ye + (yr - ye) * ((1 - t) - 0.42 * t * (1 - t)) + end(x) * (0.42 * (1 - t) + 0.4 * t), X = Array.from({ length: n + 1 }, (_, i) => x0 + (x1 - x0) * i / n), TL = K('tile');
    for (const s of [1, -1]) { const ze = s > 0 ? z1 : z0, Z = (t) => zr + (ze - zr) * t; for (let i = 0; i < n; i++) { const a = s > 0 ? X[i] : X[i + 1], b = s > 0 ? X[i + 1] : X[i]; for (let j = 0; j < 3; j++) { const t0 = sg[j + 1], t1 = sg[j], v = (t) => (1 - t) * Math.abs(ze - zr) * 1.2 / 2.4; fan(TL, [G.p(a, S(a, t0), Z(t0)), G.p(b, S(b, t0), Z(t0)), G.p(b, S(b, t1), Z(t1)), G.p(a, S(a, t1), Z(t1))], PAL2.roof, s > 0 ? 1 : 0.88, [[a / 2.4, v(t0)], [b / 2.4, v(t0)], [b / 2.4, v(t1)], [a / 2.4, v(t1)]]); }
      fan(Q, [G.p(a, S(a, 1) - 0.22, ze), G.p(b, S(b, 1) - 0.22, ze), G.p(b, S(b, 1), ze), G.p(a, S(a, 1), ze)], PAL2.redD, s > 0 ? 1 : 0.8); fan(Q, [G.p(b, S(b, 1) - 0.22, ze), G.p(a, S(a, 1) - 0.22, ze), G.p(a, S(a, 0.34) - 0.2, Z(0.34)), G.p(b, S(b, 0.34) - 0.2, Z(0.34))], C('#7a2f22'), 0.7); } }
    for (const s of [1, -1]) { const x = s > 0 ? x1 - 0.35 : x0 + 0.35, pts = [[zr + (z1 - zr) * 0.92, 0.92], [zr + (z1 - zr) * 0.5, 0.5], [zr, 0], [zr + (z0 - zr) * 0.5, 0.5], [zr + (z0 - zr) * 0.92, 0.92]]; // 紅山牆
      if (o.gable !== false) for (let i = 0; i < 4; i++) { const [za, ta] = pts[i], [zb, tb] = pts[i + 1], q = [G.p(x, o.base, za), G.p(x, o.base, zb), G.p(x, S(x, tb) - 0.05, zb), G.p(x, S(x, ta) - 0.05, za)]; fan(W, s > 0 ? q : q.reverse(), PAL2.red, 0.95); }
      const xv = s > 0 ? x1 - 0.12 : x0 + 0.12; for (let i = 0; i < 4; i++) rod(Q, G.p(xv, S(xv, pts[i][1]) + 0.08, pts[i][0]), G.p(xv, S(xv, pts[i + 1][1]) + 0.08, pts[i + 1][0]), 0.13, 0.13, C('#33383f'), { seg: 4 }); }
    for (let i = 0; i < n; i++) rod(Q, G.p(X[i], S(X[i], 0) + 0.16, zr), G.p(X[i + 1], S(X[i + 1], 0) + 0.16, zr), 0.2, 0.2, C('#33383f'), { seg: 4 }); for (const s of [-1, 1]) { const x = s > 0 ? x1 : x0; rod(Q, G.p(x, S(x, 0) + 0.16, zr), G.p(x + s * 0.35, S(x, 0) + 0.85, zr), 0.18, 0.04, C('#33383f'), { seg: 4 }); }
    return S;
  };
  const s1 = cn(6, 17.6, -13.2, -8.4, -10.9, RF + 2.6, RF + 4.0, { base: RF + 2.3 });
  for (const x of [6.8, 9.9, 13.7, 16.8]) { cyl(Q, G, x, -8.9, 0.17, 0.17, RF, RF + 2.75, PAL2.redD, { seg: 7, m: 0 }); } G.box(Q, 6.6, 17, RF + 2.3, RF + 2.65, -9.05, -8.75, PAL2.redD, 'fbd', 0);
  G.box(W, 3.8, 19, RF, RF + 3.05, -23.4, -13.4, PAL2.red, 'fblr', 3); for (const [a, b] of [[5, 6.8], [9.6, 13.2], [16, 17.8]]) { G.box(Q, a, b, RF, RF + 2.5, -13.4, -13.34, C('#3a1a14'), 'f', 0); G.box(nq, a, b, RF + 2.5, RF + 2.66, -13.4, -13.2, C('#d9a53a'), 'ftd', 0); }
  const s2 = cn(3, 19.8, -24.1, -12.9, -18.4, RF + 2.95, RF + 5.4, { base: RF + 2.9 });
  for (const [x, d] of [[8.9, 1], [14.7, -1]]) T.loong(G, x, s1(x, 0) + 0.3, -10.9, d, 3.0, 1.1, C('#4f7f6a')); for (const [x, d] of [[7.6, 1], [15.2, -1]]) T.loong(G, x, s2(x, 0) + 0.3, -18.4, d, 3.8, 1.35, C('#5f7a58'));
  for (const [x, y, z, q] of [[11.8, s1(11.8, 0) + 0.7, -10.9, 0.22], [11.4, s2(11.4, 0) + 0.8, -18.4, 0.28]]) { blob(Q, G, x, y, z, q, c.red); for (let i = 0; i < 5; i++) { const a = Math.PI * (0.1 + 0.2 * i); spike(nq, G, x + Math.cos(a) * q, y + Math.sin(a) * q, z, Math.cos(a) * q, Math.sin(a) * q * 1.4, 0, q * 0.3, C('#e0a030')); } }
  // 兩邊的紅鐵皮小屋頂
  T.pent(G, 0.6, 3, -19.3, RF + 2.8, -12.9, RF + 2.2, shade(C('#a5534c'), 1.15), { under: C('#6a4a42') }); T.pent(G, 19.4, L - 0.3, -18.7, RF + 2.8, -12.9, RF + 2.2, shade(C('#a5534c'), 1.15), { under: C('#6a4a42') }); for (const x of [0.8, L - 0.5]) for (const z of [-13, -18.4]) rod(Q, G.p(x, RF, z), G.p(x, RF + 2.2, z), 0.06, 0.06, C('#8d9192'), { seg: 4 });
  // 西南角：樓梯間的方塊上面一座四角瓦亭
  { const x0 = 18.3, x1 = L, z0 = -D, z1 = -18.6, y0 = 15.3, a = [18.9, L - 0.75, -D + 0.9, -19.4]; T.stain(O, G, x0, x1, [RF, y0], [0.85, 0.5], [0.4, 0.3], z1, dirty, 0.4); const sw = side(G, [x0, -D], [x0, z1]); T.stain(O, sw.G, 0, sw.w, [RF, y0], [0.8, 0.5], [0.3, 0.3], 0, dirty, 0.6); bf.box(O, 0, L - x0, RF, y0, -0.2, 0, dirty, 'f', 3, 0.75);
    T.slab(G, [[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y0, C('#8d8c86')); const pw = [side(G, [a[0], a[3]], [a[1], a[3]]), side(G, [a[1], a[3]], [a[1], a[2]]), side(G, [a[1], a[2]], [a[0], a[2]]), side(G, [a[0], a[2]], [a[0], a[3]])];
    pw.forEach(({ G: g, w }, i) => { wall(W, g, 0, w, y0, 17.5, [{ x0: w / 2 - 0.55, x1: w / 2 + 0.55, y0: 15.95, y1: 17.05, arch: true }], white, { depth: 0.14, seg: 5, k: [1, 0.96, 0.85, 0.95][i] }); panel(K('glass'), g, w / 2 - 0.56, w / 2 + 0.56, 15.9, 17.1, -0.13, null, c.glass); g.box(nq, w / 2 - 0.03, w / 2 + 0.03, 15.95, 17.05, -0.13, -0.07, c.alu, 'f', 0); });
    const top = hipRoof(K('tile'), G, a[0], a[1], a[2], a[3], 17.5, 2.2, 0.75, slate, { SB: W, soffit: c.off, fascia: C('#33383f') }), xm = (a[0] + a[1]) / 2, zm = (a[2] + a[3]) / 2, sl = 2.2 / (Math.min(a[1] - a[0], a[3] - a[2]) / 2), ey = 17.5 - 0.75 * sl;
    const run = Math.min(a[1] - a[0], a[3] - a[2]) / 2 + 0.75, X0 = a[0] - 0.75, X1 = a[1] + 0.75, Z0 = a[2] - 0.75, Z1 = a[3] + 0.75, along = a[1] - a[0] >= a[3] - a[2], ra = along ? [X0 + run, zm] : [xm, Z0 + run], rb = along ? [X1 - run, zm] : [xm, Z1 - run], pick = (x, z) => (along ? (x < xm ? ra : rb) : (z < zm ? ra : rb));
    rod(Q, G.p(ra[0], top + 0.1, ra[1]), G.p(rb[0], top + 0.1, rb[1]), 0.16, 0.16, C('#33383f'), { seg: 5 }); for (const [x, z] of [[X0, Z0], [X1, Z0], [X1, Z1], [X0, Z1]]) { const p = pick(x, z), dx = Math.sign(x - xm), dz = Math.sign(z - zm); rod(Q, G.p(p[0], top + 0.08, p[1]), G.p(x, ey + 0.1, z), 0.12, 0.12, C('#33383f'), { seg: 4 }); rod(Q, G.p(x, ey + 0.08, z), G.p(x + dx * 0.28, ey + 0.42, z + dz * 0.28), 0.12, 0.03, C('#33383f'), { seg: 4 }); }
    for (const [x, z] of [[18.75, -18.95], [x1 - 0.5, -23.9]]) cyl(Q, G, x, z, 0.3, 0.3, y0, y0 + 0.7, C('#26282a'), { seg: 9, m: 0, top: true });
    rod(nq, G.p(L - 0.6, RF, -14.6), G.p(L - 0.6, y0, -18.4), 0.05, 0.05, C('#d2a83a'), { seg: 3 }); rod(nq, G.p(L - 1.3, RF, -14.6), G.p(L - 1.3, y0, -18.4), 0.05, 0.05, C('#d2a83a'), { seg: 3 }); // 黃色的鐵梯
  }
  // 碰撞：店面線後面全部實心；騎樓東端開著、西端是隔壁的牆
  site.solid(0, L, -D, ZS, undefined, undefined, G); site.seg(L, ZS, L, 0, undefined, undefined, G);
}

// ---------------------------------------------------------------- 西邊五間店屋
function row(site, kit, T) {
  const { c } = T, K = (n) => site.K(n), N = (n) => site.N(n), W = K('lwall'), O = K('plaster'), Q = K('prop'), GL = K('glass'), nq = N('prop'), S = K('lsign'), FL = 0.14, ZS = -2.7, HC = 3.35;
  const { G, w: L } = E([563.9, -388.4], [537, -376.8]);          // 正面：x 從東（XPAX）到西（Bo-ni）
  const b = [0, 6.4, 12.1, 17.5, 23.3, L], WL = (z) => L + (z / -37.66) * 4.24; // 每一間的分界；西邊那道牆往外斜
  const cn = (() => { const h = E([587.5, -391.9], [563.9, -388.4]), p = h.G.p(h.w + 0.02, 0, -24.35), dx = p[0] - G.ax, dz = p[2] - G.az; return [dx * G.tx + dz * G.tz, dx * G.nx + dz * G.nz]; })(); // 會館的西南角（這一段的座標）
  const bx = (B, x0, x1, y0, y1, z0, z1, cc, f = 'flrtd', k = 1) => G.box(B, x0, x1, y0, y1, z0, z1, cc, f, 3, k);
  const bare = (B, x0, x1, y0, y1, z0, z1, cc, f = 'flrt', k = 1) => G.box(B, x0, x1, y0, y1, z0, z1, cc, f, 0, k);
  const board = (text, o) => kit.label(text, o);

  // ================================================================ XPAX：發黑的水泥箱子
  { const x0 = b[0], x1 = b[1], dk = paint('#d3d8dd', 1.15);
    T.stain(O, G, x0, x1, [6.45, 7.0, 7.55, 8.0, 8.5], [1.0, 1.05, 0.9, 0.42, 0.12], [0.3, 0.85, 0.85, 0.36, 0.08], -0.08, dk, 0.17); bx(O, x0, x1, 6.45, 8.5, -1.3, -0.08, dk, 'rl', 0.6); fan(O, [G.p(x0, 8.5, -0.08), G.p(x1, 8.5, -0.08), G.p(x1, 7.7, -2.2), G.p(x0, 7.7, -2.2)], dk, 0.55);
    fan(W, [G.p(x0, 6.45, -1.2), G.p(x1, 6.45, -1.2), G.p(x1, 6.45, -0.08), G.p(x0, 6.45, -0.08)], c.off, 0.72);
    T.sign(G, 0.45, 4.95, 6.6, 7.65, -0.07, 0.08, kit.art(270, 62, (g, w, h) => { const q = g.createLinearGradient(0, 0, w, 0); q.addColorStop(0, '#b0374f'); q.addColorStop(0.3, '#7a2f74'); q.addColorStop(1, '#4a2a86'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(232,96,60,0.8)'; g.beginPath(); g.moveTo(w * 0.5, 0); g.lineTo(w * 0.62, 0); g.lineTo(w * 0.42, h); g.lineTo(w * 0.36, h); g.fill(); g.fillStyle = '#f4f0f6'; g.font = `700 ${h * 0.62}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.textBaseline = 'middle'; g.fillText('XPAX', w * 0.07, h * 0.54); }), C('#5a4a8a'));
    bx(W, x0, 0.95, HC, 6.45, -1.2, -0.12, c.off, 'fr'); wall(W, G, x0, x1, HC, 6.45, [{ x0: 1.25, x1: 5.9, y0: 3.75, y1: 6.2 }], c.off, { z: -1.2, depth: 0.12 }); T.win(G, 1.25, 5.9, 3.75, 6.2, -1.31, { n: 5, tr: 0.32, t: 0.07 }); bx(W, x0, x1, 3.05, HC + 0.1, -1.2, -0.12, c.off, 'ftd', 0.9); T.ac(G, 2.1, 4.1, -1.1); T.ac(G, 0.1, 4.0, -0.12, 0.6, 0.5); T.ac(G, 4.6, 3.5, -1.1);
    T.stain(O, G, x0, x1, [3.05, 3.45], [0.6, 0.9], [0.3, 0.2], -0.105, dk, 0.5);
  }
  // ================================================================ CPH Travel：深灰橫條鐵皮
  { const x0 = b[1] + 0.02, x1 = b[2] - 0.05, cl = C('#3b3a39'); bx(Q, x0, x1, 3.5, 7.95, -0.5, -0.12, shade(cl, 0.7), 'flrtd'); const n = 21; for (let i = 0; i < n; i++) { const y = 3.55 + i * 0.21; fan(Q, [G.p(x0, y, -0.11), G.p(x1, y, -0.11), G.p(x1, y + 0.105, -0.02), G.p(x0, y + 0.105, -0.02)], cl, 0.75); fan(Q, [G.p(x0, y + 0.105, -0.02), G.p(x1, y + 0.105, -0.02), G.p(x1, y + 0.21, -0.11), G.p(x0, y + 0.21, -0.11)], cl, 1.5); }
    T.word(G, 'CPH Travel', x0 + 0.24, 4.4, 0.88, 0.11, -0.02, 0.1, C('#c9c3b2'), 0.28); bare(Q, x0, x1, 2.75, 3.5, -0.4, -0.05, C('#232324'), 'flrtd'); panel(S, G, x0 + 0.05, x1 - 0.05, 2.95, 3.4, -0.035, board('THE BORNEO TRAVEL PIONEER', { w: 5.5, h: 0.45, bg: '#232324', fg: '#b9ae90', px: 46 }));
    for (let x = x0 + 0.5; x < x1 - 0.2; x += 0.62) T.lantern(G, x, 2.5, -0.2, 0.14); }
  // ================================================================ My Place：深灰藍的牆、三扇窗
  const roofY = 9.05; { const x0 = b[2], x1 = b[3], wl = paint('#4d5768', 1.15), tr = shade(wl, 0.72), hs = [[12.75, 13.85, 4.75, 6.15], [14.15, 15.5, 4.45, 6.3], [15.95, 17.05, 4.75, 6.15]];
    wall(W, G, x0, x1, 3.7, 7.35, hs.map(([p, q, u, v]) => ({ x0: p, x1: q, y0: u, y1: v })), wl, { z: -0.15, depth: 0.2 }); hs.forEach(([p, q, u, v], i) => { T.win(G, p, q, u, v, -0.34, { n: 2, tr: 0.26, fr: C('#8f959b') }); const t = i === 1 ? 0.2 : 0.13; bx(W, p - t, q + t, v, v + t, -0.15, 0.0, tr, 'flrtd'); bx(W, p - t, p, u, v, -0.15, -0.02, tr, 'flr'); bx(W, q, q + t, u, v, -0.15, -0.02, tr, 'flr'); bx(W, p - t - 0.05, q + t + 0.05, u - 0.12, u, -0.15, 0.03, tr, 'flrtd'); });
    { const x = 14.83, y = 6.72, sail = (pts) => fan(nq, pts.map(([p, q]) => G.p(x + p, y + q, -0.12)), C('#d9dcdc')); sail([[-0.32, 0], [0.28, 0], [0.34, 0.12], [-0.38, 0.12]]); sail([[-0.3, 0.17], [-0.03, 0.17], [-0.03, 0.62]]); sail([[0.02, 0.17], [0.3, 0.17], [0.02, 0.75]]); } // 窗上的小帆船浮雕
    T.ac(G, 13.1, 4.14, -0.1); bx(O, x0, x1, 3.88, 4.08, -0.16, 0.05, C('#5b5a52'), 'ftd', 0.8);
    T.sign(G, x0 + 0.1, x1 - 0.1, 3.03, 3.88, -0.1, 0.1, board('My Place', { w: 5.2, h: 0.87, bg: '#1b1b1d', fg: '#f1efe8', px: 52 }), C('#c9c9c5'));
    { const aw = (i) => { const a = Math.PI / 2 * i / 4; return [0.12 + Math.sin(a) * 0.85, 3.02 - (1 - Math.cos(a)) * 0.41]; }; for (let i = 0; i < 4; i++) { const p = aw(i), q = aw(i + 1); for (let j = 0; j < 8; j++) { const xa = x0 + 0.15 + (x1 - x0 - 0.3) * j / 8, xb = x0 + 0.15 + (x1 - x0 - 0.3) * (j + 1) / 8; fan(K('awn'), [G.p(xa, q[1], q[0]), G.p(xb, q[1], q[0]), G.p(xb, p[1], p[0]), G.p(xa, p[1], p[0])], C('#c9962c'), (j % 3 === 1 ? 0.72 : 1) - i * 0.05); } } }
    // 頂樓：退進去的玻璃屋、黑欄杆
    bx(O, x0, x1, 7.35, 7.5, -1.3, -0.08, C('#8d8f8c'), 'ftd', 0.9); panel(GL, G, x0, x1, 7.5, roofY, -1.2, null, c.glassG); for (let i = 0; i <= 5; i++) bare(Q, x0 + (x1 - x0) * i / 5 - 0.03, x0 + (x1 - x0) * i / 5 + 0.03, 7.5, roofY, -1.2, -1.14, C('#7d8385'), 'f'); for (const y of [7.75, 8.25]) rod(nq, G.p(x0, y, -0.14), G.p(x1, y, -0.14), 0.022, 0.022, c.black, { seg: 3 }); for (let x = x0 + 0.1; x < x1; x += 0.27) rod(nq, G.p(x, 7.5, -0.14), G.p(x, 8.25, -0.14), 0.012, 0.012, c.black, { seg: 3 }); }
  // ================================================================ 海園燕窩
  { const x0 = b[3], x1 = b[4], st = C('#a89a88'), red = C('#b3202a'), P = 0.62;
    for (const [p, q] of [[x0, x0 + P], [x1 - P, x1]]) { bx(Q, p, q, 3.35, 7.55, -0.5, 0, st, 'flr'); for (const y of [4.35, 5.35, 6.35]) bare(nq, p, q, y, y + 0.03, 0, 0.012, C('#6f6456'), 'f'); }
    bx(Q, x0, x1, 7.4, 7.68, -0.5, 0.03, st, 'flrtd'); bx(Q, x0 + P, x1 - P, 3.32, 3.62, -0.4, 0, st, 'ftd'); bare(Q, x0 + P, x1 - P, 3.62, 3.92, -0.4, -0.03, red, 'ftd');
    T.sign(G, x0 + P, x1 - P, 6.05, 7.4, -0.4, -0.02, kit.art(320, 94, (g, w, h) => { g.fillStyle = '#b81f2b'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,0,8,0.45)'; for (const k of [0.25, 0.5, 0.75]) { g.beginPath(); g.moveTo(w * k, 0); g.lineTo(w * k, h); g.stroke(); } g.fillStyle = '#f6f3ec'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * 0.62}px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif`; [...'海園燕窩'].forEach((t, i) => g.fillText(t, w * (0.14 + 0.24 * i), h * 0.54)); }), red);
    // 新春大帆布：自己設計——桃紅到深紅的底、金色的圓月、雲、梅花、山
    panel(S, G, x0 + P, x1 - P, 3.92, 6.05, -0.05, kit.art(260, 116, (g, w, h) => {
      const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#a83248'); q.addColorStop(0.6, '#8c2234'); q.addColorStop(1, '#5a1a2c'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.lineCap = 'round';
      g.fillStyle = '#7a2036'; g.beginPath(); g.arc(w * 0.36, h * 0.5, h * 0.4, 0, 7); g.fill(); g.strokeStyle = '#e3b64e'; g.lineWidth = 4; g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(w * 0.36, h * 0.5, h * 0.35, 0, 7); g.stroke();
      g.fillStyle = '#2f6b6a'; g.beginPath(); g.moveTo(0, h); for (let i = 0; i <= 8; i++) g.lineTo(w * i / 8, h * (0.86 - 0.1 * Math.sin(i * 2.1) - (i % 2 ? 0.08 : 0))); g.lineTo(w, h); g.fill(); g.strokeStyle = '#d8b65a'; g.lineWidth = 1.5; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(w * (0.05 + i * 0.16), h * 1.02, h * 0.15, Math.PI, 0); g.stroke(); }
      const cl = (x, y, s, f) => { g.fillStyle = f; for (const [a, b2, d] of [[-1, 0, 0.7], [0, -0.35, 0.9], [1, 0, 0.7], [0, 0.15, 0.8]]) { g.beginPath(); g.arc(x + a * s, y + b2 * s, d * s, 0, 7); g.fill(); } }; cl(w * 0.1, h * 0.28, 8, '#5fae9a'); cl(w * 0.63, h * 0.2, 7, '#e8c96a'); cl(w * 0.9, h * 0.45, 9, '#5fae9a');
      const fl = (x, y, s) => { for (let i = 0; i < 5; i++) { const a = i * 1.257; g.fillStyle = '#f0a8b0'; g.beginPath(); g.arc(x + Math.cos(a) * s, y + Math.sin(a) * s, s * 0.75, 0, 7); g.fill(); } g.fillStyle = '#f7e08a'; g.beginPath(); g.arc(x, y, s * 0.45, 0, 7); g.fill(); }; g.strokeStyle = '#4a2a24'; g.lineWidth = 4; g.beginPath(); g.moveTo(w, h * 0.05); g.quadraticCurveTo(w * 0.8, h * 0.2, w * 0.68, h * 0.55); g.stroke(); for (const [x, y, s] of [[0.93, 0.12, 6], [0.83, 0.24, 7], [0.76, 0.42, 6], [0.69, 0.58, 5], [0.88, 0.3, 4]]) fl(w * x, h * y, s);
      g.fillStyle = '#f3d98a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * 0.33}px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif`; g.fillText('新春', w * 0.36, h * 0.51);
    }), { r: 0.78, g: 0.8, b: 0.84 });
    panel(GL, G, x0, x1, 7.68, roofY, -0.35, null, C('#7c8a93')); for (let i = 0; i <= 6; i++) bare(Q, x0 + (x1 - x0) * i / 6 - 0.035, x0 + (x1 - x0) * i / 6 + 0.035, 7.68, roofY, -0.35, -0.28, c.alu, 'f'); bare(Q, x0, x1, 7.68, 7.75, -0.35, -0.28, c.alu, 'f'); bx(Q, x0 - 0.04, x0 + 0.03, 7.68, roofY, -1.2, -0.3, C('#6f7d85'), 'flr');
    T.blade(G, x0 - 0.12, 4.9, 7.75, 0.12, 0.84, T.vert(kit, 58, 210, '#c2262c', [['海園', 0.42, '#f7f3ea'], ['燕窩', 0.44, '#f7f3ea'], ['海產', 0.44, '#f7f3ea'], ['土產', 0.44, '#f7f3ea']]), C('#9c1c22')); }
  // My Place 和海園共用的長鐵皮屋頂：前緣薄薄一條，往後斜上去
  { const bk = -17.2, eav = (x0, x1) => { bare(Q, x0, x1, roofY, roofY + 0.14, 0.0, 0.16, C('#77736a'), 'fd'); }; eav(b[2] - 0.15, b[4] + 0.15); const g1 = C('#8f949a'), be = shade(C('#b0a27c'), 1.1);
    T.gable(G, b[2] - 0.15, b[3], bk, 0.16, -8.6, roofY + 0.14, 10.35, g1); T.gable(G, b[3], b[4] + 0.15, bk, 0.16, -8.6, roofY + 0.14, 10.35, be); panel(W, G, b[2], b[4], roofY - 0.1, roofY + 0.05, -1.21, null, c.off);
    for (const [x, s] of [[b[2], -1], [b[4], 1]]) { const f = side(G, s > 0 ? [x, -0.3] : [x, bk], s > 0 ? [x, bk] : [x, -0.3]); f.G.box(W, 0, f.w, s > 0 ? 6 : 7, roofY + 0.14, -0.1, 0, paint('#b9b8b0', 1.2), 'f', 3, 0.92); const m = s > 0 ? 8.3 : f.w - 8.3; fan(W, [f.G.p(0, roofY + 0.14, 0), f.G.p(f.w, roofY + 0.14, 0), f.G.p(m, 10.3, 0)], paint('#b9b8b0', 1.2), 0.92); }
    G.box(W, b[2], b[4], 4, roofY + 0.14, bk - 0.1, bk, paint('#b9b8b0', 1.2), 'b', 3, 1.2); }
  // ================================================================ Bo-ni／21 Bistro：黑牆、白格窗
  { const x0 = b[4], x1 = L, bk = paint('#2f3136', 1.05), m = (x0 + x1) / 2;
    const hs = [[x0 + 0.65, x0 + 2.05], [x1 - 2.05, x1 - 0.65]]; wall(W, G, x0, x1, 3.2, 7.0, hs.map(([p, q]) => ({ x0: p, x1: q, y0: 4.35, y1: 6.55 })), bk, { z: -0.1, depth: 0.14 });
    for (const [p, q] of hs) { panel(Q, G, p, q, 4.35, 6.55, -0.23, null, C('#8f9a9c'), [0.8, 0.8, 1.2, 1.2]); const t = 0.05; for (let i = 0; i <= 3; i++) { const x = p + (q - p) * i / 3; bare(Q, x - t / 2, x + t / 2, 4.35, 6.55, -0.23, -0.17, c.white, 'f'); } for (let j = 0; j <= 4; j++) { const y = 4.35 + 2.2 * j / 4; bare(Q, p, q, y - t / 2, y + t / 2, -0.23, -0.165, c.white, 'f'); } }
    panel(S, G, m - 0.62, m + 0.62, 4.75, 6.45, -0.085, kit.art(78, 104, (g, w, h) => { g.fillStyle = '#34363b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8e8e6'; g.lineWidth = 2.5; g.strokeRect(9, 5, w - 18, h - 10); g.fillStyle = '#eeeeec'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${h * 0.46}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.fillText('21', w / 2, h * 0.4); g.font = `700 ${h * 0.17}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.fillText('BISTRO', w / 2, h * 0.76); }), { r: 0.95, g: 0.95, b: 0.95 });
    T.sign(G, x0 + 0.05, x1, 7.0, 8.2, -0.6, 0.3, kit.art(300, 62, (g, w, h) => { g.fillStyle = '#2b2d33'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.fillStyle = '#d19a4c'; g.font = `italic 700 ${h * 0.56}px Georgia, "Times New Roman", serif`; g.fillText('Bo-ni', w / 2, h * 0.55); g.fillStyle = '#c8924a'; g.font = `600 ${h * 0.2}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.fillText('RESTAURANT  ·  BAR  ·  GALLERY', w / 2, h * 0.86); }), C('#26282d'));
    // 一樓：整片深色玻璃，不是騎樓
    bx(W, x0 + 0.02, x0 + 0.3, 0, HC, ZS, -0.13, bk, 'l'); bx(W, x0 + 0.2, x1, 2.9, 3.2, -0.5, -0.06, bk, 'flrtd'); wall(W, G, x0 + 0.02, x1, 0, 2.9, [{ x0: x0 + 0.75, x1: x0 + 2.9, y0: 0.35, y1: 2.7 }, { x0: x0 + 3.1, x1: x0 + 4.1, y0: FL, y1: 2.7 }, { x0: x0 + 4.3, x1: x1 - 0.25, y0: 0.35, y1: 2.7 }], bk, { z: -0.12, depth: 0.1 }); panel(GL, G, x0 + 0.7, x1 - 0.2, 0.1, 2.75, -0.21, null, C('#1e2226')); bare(nq, x0 + 3.55, x0 + 3.63, FL, 2.7, -0.21, -0.17, C('#55585c'), 'f'); for (const x of [x0 + 1.05, x0 + 4.45]) { bare(nq, x, x + 0.7, 0.8, 1.9, -0.2, -0.18, C('#3a2f2a'), 'f'); bare(nq, x + 0.1, x + 0.6, 1.3, 1.75, -0.18, -0.165, C('#b9853f'), 'f'); }
    T.gable(G, x0, (z) => WL(z) + 0.18, -17, 0.15, -8.4, 7.35, 9.7, C('#a3a39e')); bx(W, x0, x1, 7, 7.36, -0.65, -0.5, bk, 'ft'); T.palm(G, x0 + 0.35, 0.45, 2.1); T.plant(G, x1 - 1.2, 0.35, 1.4, 0.5); }

  // ================================================================ 騎樓（XPAX 到海園）
  { const x1 = b[4]; K('floor').quad(G.p(0, FL, -0.06), G.p(x1, FL, -0.06), G.p(x1, FL, ZS), G.p(0, FL, ZS), [0, 0, x1 / 2.4, 1.1], C('#a89f92')); bx(W, 0, x1, 0, FL, ZS, -0.06, C('#8f8f88'), 'flr'); site.floor(0, x1, ZS, -0.06, G); fan(W, [G.p(0, HC, ZS), G.p(x1, HC, ZS), G.p(x1, HC, -0.1), G.p(0, HC, -0.1)], c.white, 0.62);
    for (const x of b.slice(0, 5)) { const a = x === 0 ? 0 : x - 0.2, e = x + 0.24; bx(W, a, e, 0, 3.4, -0.55, -0.112, c.white, 'fblr'); site.solid(a, e, -0.55, -0.1, undefined, undefined, G); }
    const hs = [[0.5, 2.9, 'roll'], [3.2, 6, 'shop'], [6.9, 9.2, 'roll'], [9.5, 11.7, 'shop'], [12.6, 15.0, 'glass'], [15.3, 17.1, 'roll'], [17.9, 23.0, 'gate']]; wall(W, G, 0, x1, 0, HC, hs.map(([p, q]) => ({ x0: p, x1: q, y0: FL, y1: 2.75 })), paint('#cfcabf', 1.2), { z: ZS, depth: 0.2, k: 0.9 });
    for (const [p, q, t] of hs) { if (t === 'roll') T.roll(G, p, q, FL, 2.75, ZS - 0.19, C('#a7a8a4')); else if (t === 'gate') { T.shop(G, p, q, FL, 2.75, ZS - 0.19, ['#c4262a', '#d8b04a', '#8f1c22']); T.gate(G, p, p + 2.4, FL, 2.75, ZS - 0.04, C('#b9bab6')); T.gate(G, q - 0.9, q, FL, 2.75, ZS - 0.04, C('#b9bab6')); } else if (t === 'glass') { T.win(G, p, q, FL, 2.75, ZS - 0.19, { n: 3, tr: 0.2 }); } else T.shop(G, p, q, FL, 2.75, ZS - 0.19, t === 'red' ? ['#c4262a', '#d8b04a', '#c4262a', '#8f1c22'] : ['#a8743a', '#c9a24a', '#8a8f94', '#b04a3a']); }
    for (let i = 0; i < 3; i++) bare(nq, 7.1 + i * 0.75, 7.75 + i * 0.75, FL, FL + 0.45 + (i % 2) * 0.35, ZS + 0.05, ZS + 0.6, C('#b08a5a'), 'flrt'); // 紙箱
  }

  // ================================================================ 西邊的山牆（朝小巷）：前段淺綠，後段矮屋
  { const w1 = side(G, [L, 0], [WL(-17), -17]), F = w1.G, gr = paint('#a5d492', 1.25), n = w1.w, m = n * 8.4 / 17; wall(W, F, 0, n, 0, 7.35, [{ x0: 9, x1: 10, y0: FL, y1: 2.4 }, { x0: 11.6, x1: 13, y0: 1.1, y1: 2.4 }, { x0: 6.2, x1: 7.4, y0: 4.6, y1: 5.9 }, { x0: 12.4, x1: 13.6, y0: 4.6, y1: 5.9 }], gr, { depth: 0.14 }); fan(W, [F.p(0, 7.35, 0), F.p(n, 7.35, 0), F.p(m, 9.66, 0)], gr, 1);
    panel(Q, F, 9, 10, FL, 2.4, -0.13, null, C('#5b4030')); for (const [x, y, d, h] of [[11.6, 1.1, 1.4, 1.3], [6.2, 4.6, 1.2, 1.3], [12.4, 4.6, 1.2, 1.3]]) T.win(F, x, x + d, y, y + h, -0.13, { near: 1 });
    for (let i = 0; i < 5; i++) T.lantern(F, 0.7, 2.9 - i * 0.36, 0.3, 0.17); for (const [x, y] of [[3.4, 2.75], [4.6, 2.75], [8, 3.2]]) T.ac(F, x, y); T.gate(F, 3.2, 5.6, FL, 2.5, 0.02, C('#4a4a48')); for (const x of [6.6, 10.8, 14.5]) T.plant(F, x, 0.42, 1.3, 0.42);
  }

  // ================================================================ 後段（南邊的服務巷）：矮一點的房子、鐵皮頂，推測
  const back = paint('#c9c7bf', 1.2), v3 = [11.18, -33.68], v2 = [26.12, -38.16], v1 = [33.5, -37.6], v4 = [9.11, -24.84];
  const face = (p, q, h, k, ho = [], cc = back) => { const f = side(G, p, q); wall(W, f.G, 0, f.w, 0, h, ho.map(([x, w, y0, y1]) => ({ x0: x, x1: x + w, y0, y1 })), cc, { k, depth: 0.14 }); for (const [x, w, y0, y1] of ho) { if (y0 < 0.3) T.roll(f.G, x, x + w, y0, y1, -0.13, C('#8a8f8e')); else T.win(f.G, x, x + w, y0, y1, -0.13, { near: 1 }); } return f; };
  { // XPAX＋CPH：灰鐵皮兩坡
    T.gable(G, -0.06, b[2] + 0.1, -26.15, -1.2, -13.6, 7.3, 9.0, C('#a2a5a4')); const m = side(G, [0, -26.02], [0, -1.2]); m.G.box(W, 0, m.w, 0, 7.3, -0.1, 0, back, 'f', 3, 0.85); inside(W, m.G, m.w - 2.6, m.w, 0, 3.6, 0.1, back, 0.7); fan(W, [m.G.p(0, 7.3, 0), m.G.p(m.w, 7.3, 0), m.G.p(m.w - 12.4, 8.95, 0)], back, 0.85); fan(W, [G.p(b[2], 7.3, -1.2), G.p(b[2], 7.3, -26), G.p(b[2], 8.95, -13.6)], back, 0.9);
    const f = face(v4, [-0.03, -26.01], 7.32, 0.8, [[1, 2.2, FL, 2.6], [5.2, 1.2, 1.3, 2.4], [1.4, 1.6, 4.7, 5.9], [5.4, 1.6, 4.7, 5.9]].filter((h) => h[2] < 3)); for (const x of [1.4, 5.4]) T.win(f.G, x, x + 1.6, 4.7, 5.9, 0.02, { near: 1 }); T.ac(f.G, 3.6, 4.4); }
  { // 中段：米色鐵皮
    const f1 = face(v3, v4, 6.4, 0.85, []); T.ac(f1.G, 3, 3.6); const f2 = face([23.3, -37.3], v3, 6.4, 0.8, [[1.2, 2.6, FL, 2.7], [5.4, 1, 0.3 + FL, 2.3], [8.6, 2.6, FL, 2.7]]); for (const x of [1.6, 5.6, 9.6]) T.win(f2.G, x, x + 1.8, 4.2, 5.5, 0.02, { near: 1, n: 3 }); T.ac(f2.G, 4, 4.0); T.ac(f2.G, 7.9, 4.0);
    const z0 = (x) => -33.68 - (x - 11.18) * 0.299, zr = -26, xs = [9.6, 16.6, 23.4], be = shade(C('#aa9b75'), 1.05), TL = K('tile'); for (let i = 0; i < 2; i++) { const p = xs[i], q = xs[i + 1], cc = i ? be : C('#959a9d'); fan(TL, [G.p(p, 6.4, -17.4), G.p(q, 6.4, -17.4), G.p(q, 8.1, zr), G.p(p, 8.1, zr)], cc, 1, [[p / 2.4, 0], [q / 2.4, 0], [q / 2.4, 0.6], [p / 2.4, 0.6]]); fan(TL, [G.p(q, 6.4, z0(q) - 0.2), G.p(p, 6.4, z0(p) - 0.2), G.p(p, 8.1, zr), G.p(q, 8.1, zr)], cc, 0.88, [[q / 2.4, 0], [p / 2.4, 0], [p / 2.4, 0.6], [q / 2.4, 0.6]]); }
    { const g = side(G, [23.3, -17.4], [23.3, -37.3]); g.G.box(W, 0, g.w, 3.5, 6.4, -0.1, 0, back, 'f', 3, 0.95); fan(W, [g.G.p(0, 6.4, 0), g.G.p(g.w, 6.4, 0), g.G.p(8.6, 8.05, 0)], back, 0.95); } fan(W, [G.p(11.18, 6.4, -33.68), G.p(9.11, 6.4, -24.84), G.p(9.38, 8.08, zr)], back, 0.85); G.box(W, 9.2, 12.2, 4, 7.4, -25.1, -24.9, back, 'b', 3, 1.2); }
  { // 西南角：一層的矮屋、灰頂、雜物
    const f1 = face([WL(-17), -17], v1, 4.4, 0.95, [[2, 1.2, FL, 2.4], [6, 1.8, 1.1, 2.4], [11, 1.8, 1.1, 2.4], [16, 1.4, FL, 2.4]], paint('#c4cdbb', 1.2)); face(v1, v2, 4.4, 0.8, [[0.8, 2.4, FL, 2.7], [4.6, 1.6, 1.2, 2.4]]); face(v2, [23.3, -37.3], 4.4, 0.8, []); T.ac(f1.G, 8.4, 2.7); T.ac(f1.G, 13.6, 2.7);
    T.slab(G, [[23.3, -17], [WL(-17), -17], v1, v2, [23.3, -37.3]], (x, z) => 4.4 + (z < -30 ? 0.35 : 0), C('#8d9091'), K('tile')); G.box(O, 23.5, 27.5, 4.4, 6.6, -30, -24, paint('#a9a79e', 1.2), 'fblr', 3, 0.9); T.slab(G, [[23.3, -30.2], [27.8, -30.2], [27.8, -23.8], [23.3, -23.8]], (x) => 6.6 + (27.8 - x) * 0.12, C('#7f6f66'), K('tile')); for (const [x, z] of [[29.4, -20.5], [30, -26]]) cyl(Q, G, x, z, 0.6, 0.6, 4.4, 5.7, C('#51687a'), { seg: 10, m: 0, top: true });
    const g = side(G, [L, -17], [WL(-17) , -17]); G.box(W, b[4], WL(-17), 4.2, 7.35, -17.1, -17, back, 'b', 3, 1.3); fan(W, [G.p(b[4], 7.35, -17), G.p(b[4], 9.6, -8.4), G.p(b[4], 7.35, 0)], back, 0.8); }
  { // 會館和 XPAX 之間的楔形空隙：矮的灰平頂
    const q = [[0, -1.6], [0, -25.95], [cn[0] + 0.05, cn[1]], [-0.35, -1.6]]; T.slab(G, q, 5.6, C('#7f8283')); const f = side(G, [0.02, -26.0], cn); f.G.box(W, 0, f.w, 0, 5.75, -0.1, 0, back, 'ft', 3, 0.8); T.roll(f.G, 1.6, 4.4, FL, 2.7, 0.02, C('#8a8f8e')); T.win(f.G, 1.8, 4.2, 3.6, 4.8, 0.02, { near: 1, n: 3 }); }

  // ================================================================ 碰撞
  site.seg(0, ZS, b[4], ZS, undefined, undefined, G); site.seg(0, ZS, 0, 0, undefined, undefined, G); site.seg(b[4], ZS, b[4], 0, undefined, undefined, G); site.seg(b[4], -0.1, L, -0.1, undefined, undefined, G);
  const ring = [[L, -0.1], v1, v2, v3, v4, [0.09, -26.0], cn]; for (let i = 0; i < ring.length - 1; i++) site.seg(...ring[i], ...ring[i + 1], undefined, undefined, G);
}
