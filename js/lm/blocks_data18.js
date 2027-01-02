// 第 70 版：北岸：總督府東側的大廳、白圍牆和大門、達魯哈納清真寺、變電所、DUN 大門的警衛亭、Lorong Kampung Semarang 1 的學校、SK Gersik 東邊的房子。照 2024-10～2026-02 街景和衛星圖。經文、徽章、旗子不畫。
import { C } from './blocks_kit.js';
import { lathe, box, archWin, onion } from './blocks_data4.js';
import { slab, grid } from './blocks_data5.js';
import { hip } from './blocks_data6.js';
import { fr, seg, roofPost, board, wall, grille, post, home } from './blocks_data10.js';
import { BACK, H2, wd, tx, win } from './blocks_shops.js';
const W1 = '#f4f2ec', INK = '#22252a', GLD = '#c9a24a', WHT = '#f0efea';
const side = (E, hd) => E.E.find((q) => Math.abs((q.hd - hd + 540) % 360 - 180) < 30);

// ================================================================ 總督府東側
// 3820：白色大廳：下面一排高高的尖拱、上面一排小尖拱，又高又大的深灰四坡頂
const hall = { win: 'none', g: 'plain', old: 0.08, more: (T, w) => { const n = Math.round(w / 4), u = w / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * u; archWin(T, T.W, x, 3.3, -0.1, 5.0, 0.04, T.P('#e2e1db')); archWin(T, T.Q, x, 2.7, 0, 4.6, 0.07, C('#33383a')); for (const d of [-0.75, 0.1, 0.75]) archWin(T, T.Q, x + d * 1.3, 0.7, 5.6, 7.1, 0.06, C('#3b4143')); T.bx(T.W, x - u / 2 - 0.22, x - u / 2 + 0.22, 0, 7.6, 0, 0.45, T.P(WHT), 'flr'); } T.bx(T.W, 0, w, 5.15, 5.4, 0, 0.35, T.P(WHT), 'flrtd'); T.bx(T.W, 0, w, 7.4, 7.8, 0, 0.6, T.P(WHT), 'flrtd'); } };
const DK = '#4d4844';
// 白色鐵欄杆：一格一格往上尖起來；矮牆和圓球柱子
const spear = (E, L, gap = 4.4) => { for (let i = 0; i + 1 < L.length; i++) { const F = fr(E, ...L[i], ...L[i + 1]), n = Math.max(1, Math.round(F.l / gap)), u = F.l / n; seg(E, F, 0, F.l); F.box(E.W, 0, F.l, -0.5, 0.35, -0.12, 0.12, C(WHT), 'flrbt', 0); F.box(E.nq, 0, F.l, 1.05, 1.12, -0.03, 0.03, C('#eeeeea'), 'fbt', 0);
  for (let j = 0; j <= n; j++) { const x = Math.min(F.l - 0.2, j * u), p = F.p(x, 0, 0); F.box(E.W, x - 0.22, x + 0.22, -0.5, 2.0, -0.22, 0.22, C(WHT), 'flrbt', 0); lathe(E.nq, E, p[0], -p[2], [[0.1, 2.0], [0.2, 2.12], [0.22, 2.26], [0.12, 2.42], [0, 2.5]], C('#eeeeea'), 8); }
  for (let j = 0; j < n; j++) for (let k = 1; k < 14; k++) { const t = k / 14, h = 1.15 + 0.7 * (1 - Math.abs(2 * t - 1) ** 1.3), x = j * u + 0.25 + (u - 0.5) * t; F.box(E.nq, x - 0.02, x + 0.02, 0.35, h, -0.02, 0.02, C('#eeeeea'), 'flrb', 0); } } };
const hallOut = (E) => { const cx = -382.75, cy = 448.6; hip(E, cx, cy, 90, 48, 32, 7.8, 12.5, 1.8, DK);
  // 北邊一圈：圓形大廳、方廳、兩棟平房（遠遠看得到屋頂）
  lathe(E.W, E, -440, 499, [[15.5, -1], [15.5, 6.4], [16.6, 6.6], [16.6, 7.0]], C('#e6e4de'), 28); lathe(E.Q, E, -440, 499, [[16.6, 7.0], [3, 10.2], [0, 10.4]], C('#77736f'), 28, 0.08); slab(E, -441, 522, 90, 18, 17, -1, 5.5, '#e3ddd2'); hip(E, -441, 522, 90, 18, 17, 5.5, 2.2, 0.8, '#a8654a');
  for (const [x, y, w, d] of [[-402, 556, 26, 18], [-396, 575, 18, 14], [-397, 596, 24, 20], [-412, 536, 14, 12]]) { slab(E, x, y, 180, w, d, -1, 5.2, '#e9e7e1'); hip(E, x, y, 180, w, d, 5.2, 3.6, 1.2, DK); }
  // 臨 Jalan Astana Lot 的白圍牆
  spear(E, [[-351.5, 419.5], [-351.5, 484], [-349, 497]]); spear(E, [[-352.5, 399.5], [-366, 397.5], [-398, 399]]);
  // 大門：白色尖拱警衛亭、金黑色的鐵門開著
  for (const [F, l, z] of slab(E, -347.5, 417.8, 90, 5.2, 4.2, -0.4, 3.9, WHT)) { const T = { G: F, fan: E.fan }; for (const d of [-1, 1]) { archWin(T, E.Q, d * l * 0.47, l * 0.72, 0.4, 3.1, z + 0.04, C('#33383a')); } F.box(E.W, -l - 0.2, l + 0.2, 3.5, 4.1, z - 0.1, z + 0.2, C(WHT), 'flrtb', 0); for (let k = -2; k < 3; k++) F.box(E.W, k * l / 2.4 - 0.3, k * l / 2.4 + 0.3, 4.1, 4.6, z - 0.25, z + 0.15, C(WHT), 'flrbt', 0); }
  E.kit.world.addCircle(-347.5, -417.8, 2.9);
  for (const [x0, y0, x1, y1] of [[-353.5, 412.6, -357.2, 414.9], [-353.2, 406.4, -356.8, 403.9]]) { const F = fr(E, x0, y0, x1, y1), l = F.l; post(E, x0, y0, 0, 2.9, WHT, 1); for (let k = 0; k <= 16; k++) { const t = k / 16, h = 1.9 + 0.7 * (1 - t); F.box(E.nq, l * t - 0.025, l * t + 0.025, 0.1, h, -0.03, 0.03, C(k % 4 ? '#26282a' : GLD), 'flrb', 0); } for (const y of [0.25, 1.1, 1.75]) F.box(E.nq, 0, l, y, y + 0.07, -0.04, 0.04, C('#26282a'), 'flrtb', 0); } };

// ================================================================ 達魯哈納清真寺（遠遠看得到的藍綠色大屋頂、古銅色圓頂）
const TQ = '#3fa3a6', CU = '#b57638', HM = 202, MP = (u, v) => [1726.5 + 0.9264 * u + 0.3765 * v, 438 - 0.3765 * u + 0.9264 * v];
const dome = (E, x, y, r, y0, tall) => { slab(E, x, y, HM, r * 2.5, r * 2.5, y0 - tall, y0, '#eef0ee'); hip(E, x, y, HM, r * 2.5, r * 2.5, y0, r * 0.35, 0.5, TQ); lathe(E.W, E, x, y, [[r * 0.98, y0], [r * 0.98, y0 + r * 0.55]], C('#eef0ee'), 18); lathe(E.Q, E, x, y, onion(r, y0 + r * 0.55, 1.05), C(CU), 20, 0.05); E.cyl(E.nq, new E.Frame(x, -y, 1, 0, 0, 1), 0, 0, 0.06, 0.03, y0 + r * 2.2, y0 + r * 3.0, C(GLD), { seg: 5 }); };
const mosque = { win: 'none', g: 'plain', old: 0.05, more: (T, w) => { const n = Math.round(w / 4.6), u = w / n; for (let i = 0; i < n; i++) { const x = (i + 0.5) * u; archWin(T, T.GL, x, u * 0.62, 0.2, 5.0, 0.06, C('#4f7f86')); T.bx(T.W, x - u / 2 - 0.3, x - u / 2 + 0.3, 0, 6.2, 0, 0.9, T.P('#eef0ee'), 'flr'); } T.bx(T.W, 0, w, 5.6, 6.3, 0, 1.0, T.P('#eef0ee'), 'flrtd'); } };
const mosqueOut = (E) => { let p = MP(0, 0); hip(E, ...p, HM, 69, 53, 6.2, 4.2, 2.2, TQ); p = MP(-11, 2); slab(E, ...p, HM, 36, 36, 6, 10.4, '#eef0ee'); hip(E, ...p, HM, 36, 36, 10.4, 7.4, 2.2, TQ); dome(E, ...p, 4.4, 20.4, 4.5); for (const [u, v] of [[-30, -22], [-30, 22], [14, -23], [27, 16]]) { p = MP(u, v); slab(E, ...p, HM, 11, 11, 4, 8.4, '#eef0ee'); hip(E, ...p, HM, 11, 11, 8.4, 2.6, 1.0, TQ); dome(E, ...p, 2.1, 12.2, 2.4); }
  slab(E, 1781, 385, HM, 24, 11, -0.5, 4.2, '#eef0ee'); hip(E, 1781, 385, HM, 24, 11, 4.2, 2.4, 1.0, TQ); };

// ================================================================ 變電所
// 3822：長長的白房子、藍鐵皮屋頂，西頭露出來的柱子和樓梯；前面灰藍色水泥圍牆、鐵塔、變壓器
const sub = { win: 'none', g: 'plain', old: 0.25, more: (T, w) => { const n = Math.round(w / 2.3), u = w / n; for (let i = 0; i < n; i++) { if (i % 5 < 3) T.panel(T.Q, T.G, u * i + 0.4, u * i + 0.75, 4.6, 6.0, 0.04, null, C('#4a5254')); if (i % 4 < 2) win(T, u * i + 0.3, u * i + u - 0.3, 1.0, 1.6, 3, '#8a9092', '#3a4042'); } for (let i = 2; i < n; i += 5) T.ac(u * i, 5.0, 0.1); } };
const TOWER = (E, x, y, h) => { const q = (k, t) => { const a = k * Math.PI / 2 + Math.PI / 4, r = 1.7 * (1 - t) + 0.28 * t; return [x + Math.cos(a) * r, h * t, -(y + Math.sin(a) * r)]; }, c = C('#9aa0a2'), R = (a, b, r = 0.05) => E.rod(E.nq, a, b, r, r, c, { seg: 3 }); for (let k = 0; k < 4; k++) { R(q(k, 0), q(k, 1), 0.08); for (let i = 0; i < 8; i++) { R(q(k, i / 8), q(k + 1, (i + 1) / 8)); R(q(k + 1, i / 8), q(k + 1, i / 8).map((v, j) => (v + q(k, i / 8)[j]) / 2), 0.04); } } };
const subOut = (E) => { const F = fr(E, 716, 541, 751, 541); roofPost(E, F, -3.6, 0.2, 0.5, -22, 7.2, 7.9, '#4f7f9a', { post: '#dfe1df', s: 3.4 }); F.box(E.W, -3.4, 0, 2.2, 2.45, -18, 0.2, C('#cfd1cf'), 'flrtd', 0); for (let i = 0; i < 9; i++) F.box(E.W, -3.4, -2.2, 0, 0.25 * i + 0.25, 2.6 - i * 0.3, 2.9 - i * 0.3, C('#cfd1cf'), 'flrt', 0);
  for (const L of [[[703.5, 572], [704.5, 537], [751.5, 535.4]], [[764.5, 535.4], [819, 537.5], [819.4, 590]]]) wall(E, L, 2.0, '#a9b3b8'); const G = fr(E, 751.5, 535.4, 764.5, 535.4); for (const [a, b] of [[0.2, 6.3], [6.7, 12.8]]) { G.box(E.nq, a, b, 0.1, 0.2, -0.04, 0.04, C('#8f9698'), 'fb', 0); G.box(E.nq, a, b, 1.9, 2.0, -0.04, 0.04, C('#8f9698'), 'fb', 0); for (let x = a; x < b; x += 0.16) G.box(E.nq, x, x + 0.04, 0.1, 2.0, -0.02, 0.02, C('#8f9698'), 'fb', 0); } seg(E, G, 0, G.l);
  for (const y of [572, 581, 590]) { slab(E, 742, y, 90, 5, 3.4, 0, 3.4, '#8f989a'); for (const d of [-1, 0, 1]) E.cyl(E.nq, new E.Frame(742, -(y + d * 1.1), 1, 0, 0, 1), 0, 0, 0.16, 0.1, 3.4, 5.0, C('#6a4a3a'), { seg: 6 }); slab(E, 746.5, y, 90, 4.4, 1.2, 0.4, 2.8, '#9aa3a5'); } TOWER(E, 765, 572, 21); TOWER(E, 772, 594, 21); slab(E, 812, 556, 0, 10, 14, 0, 9, '#e9ebeb'); };
const sub2 = { win: 'none', g: 'plain', old: 0.2, more: (T, w) => { const n = Math.round(w / 6); for (let i = 0; i < n; i++) { const a = w * i / n; T.bx(T.W, a - 0.2, a + 0.25, 0, 8, 0, 0.35, T.P('#cfd3d4'), 'flr'); for (let y = 5.6; y < 7; y += 0.25) T.bx(T.nq, a + 1, a + w / n - 1, y, y + 0.12, 0.03, 0.12, C('#7f878a'), 'ftd'); } } };

// ================================================================ 州議會
// 3824：大門中間的警衛亭：土黃色摺板屋頂（跟州議會同一套）、一圈尖拱；兩條路各一道白柵門
const booth = { win: 'none', g: 'plain', old: 0.1, more: (T, w) => { const n = Math.max(2, Math.round(w / 2.1)), u = w / n; for (let i = 0; i < n; i++) { archWin(T, T.W, (i + 0.5) * u, u * 0.96, 0, 3.0, 0.5, T.P('#efe6d6')); archWin(T, T.Q, (i + 0.5) * u, u * 0.7, 0.5, 2.7, 0.53, C(i % 3 === 1 ? '#3a2f2c' : '#3b4a50')); } } };
const boothOut = (E) => { const p = E.E.reduce((a, e) => { const q = e.G.p(0, 0, 0); return [a[0] + q[0] / E.E.length, a[1] - q[2] / E.E.length]; }, [0, 0]), [x, y] = p, n = 20, TN = ['#c9a468', '#b58f55'], P = (i, r, h) => { const a = i / n * Math.PI * 2; return [x + Math.cos(a) * r, h, -(y + Math.sin(a) * r)]; }; for (let i = 0; i < n; i++) { const o = i % 2, r0 = o ? 7.4 : 6.4, r1 = o ? 6.4 : 7.4, h0 = o ? 4.0 : 2.9, h1 = o ? 2.9 : 4.0; E.fan(E.Q, [P(i, r0, h0), P(i + 1, r1, h1), P(i + 1, 4.6, 4.8), P(i, 4.6, 4.8)], C(TN[o]), o ? 1 : 0.86); E.fan(E.Q, [P(i + 1, r1, h1 - 0.06), P(i, r0, h0 - 0.06), P(i, 4, 2.9), P(i + 1, 4, 2.9)], C('#9a7f58'), 0.75); E.fan(E.Q, [P(i, 4.6, 4.8), P(i + 1, 4.6, 4.8), [x, 5.2, -y]], C('#c9a468'), 1); }
  // 白柵門：每條路兩邊各半扇，往上弧
  for (const [x0, y0, x1, y1] of [[-274.5, 461.5, -268.5, 464.8], [-297.5, 449.5, -303.5, 446.2]]) { const F = fr(E, x0, y0, x1, y1), l = F.l; for (let i = 0; i <= 24; i++) { const t = i / 24, z = l * t; F.box(E.nq, z - 0.06, z + 0.06, 0.1, 1.9 + 0.5 * t * t, -0.05, 0.05, C('#e3dccc'), 'flrbt', 0); } for (const y of [0.4, 1.6]) F.box(E.nq, 0, l, y, y + 0.1, -0.08, 0.08, C('#d9d0bc'), 'flrtb', 0); seg(E, F, 0, l); for (const d of [0, l]) F.box(E.W, d - 0.3, d + 0.3, -0.2, 2.6, -0.3, 0.3, C('#cbbba0'), 'flrbt', 0); } };
// 3825：停車場旁邊空著的白平房，西頭的鐵皮捲起來了；前面鐵絲網、土黃色門柱
const shed = { win: 'none', g: 'plain', old: 0.9, more: (T, w) => { const n = Math.round(w / 5); for (let i = 0; i < n; i++) { const a = w * i / n; win(T, a + 1.2, a + 3.8, 1.0, 2.2, 3, '#b5b8b6', '#3a4042'); T.bx(T.W, a + 0.1, a + 0.45, 0, 3.3, 1.9, 2.25, T.P('#dcdcd6'), 'flrb'); } T.bx(T.W, 0, w, 3.2, 3.5, 0, 2.5, T.P('#d9dad6'), 'flrtd'); } };
const shedOut = (E) => { const F = fr(E, -128, 411, -128, 388), l = F.l; for (let i = 0; i < 6; i++) { const a = l * 0.7 + i * 1.0, q = [0.2, 0.9, 0.4, 1.2, 0.7, 0.3][i]; E.fan(E.nq, [F.p(a, 3.4, 2.5), F.p(a + 1, 3.4, 2.5), F.p(a + 1 + q * 0.4, 1.2 + q, 3.2 + q * 0.5), F.p(a + q * 0.3, 0.9 + q, 3.0)], C('#a9adae'), 0.8 + 0.1 * (i % 3)); E.fan(E.nq, [F.p(a + q * 0.3, 0.9 + q, 2.98), F.p(a + 1 + q * 0.4, 1.2 + q, 3.18 + q * 0.5), F.p(a + 1, 3.4, 2.48), F.p(a, 3.4, 2.48)], C('#8a8e90'), 0.7); }
  const L = [[-134, 418], [-134, 384]]; grille(E, L, 1.9, '#9aa09c', { y0: 0.05, u: 0.5 }); for (const y of [398, 386]) { post(E, -134.4, y, 0, 2.2, '#c9a24a'); lathe(E.nq, E, -134.4, y, [[0.05, 2.3], [0.05, 3.0], [0.25, 3.1], [0.2, 3.5], [0, 3.6]], C('#3a3532'), 8); } };

// ================================================================ Lorong Kampung Semarang 1 的學校
// 3826、3827：白色三層教室、綠屋頂、外面一條走廊
const cls3 = { win: 'none', g: 'plain', old: 0.45, more: (T, w) => { const n = Math.max(1, Math.round(w / 3.6)), u = w / n; for (let f = 0; f < 3; f++) { const y = f * 3.4; if (w > 20) { for (let i = 0; i < n; i++) { T.panel(T.Q, T.G, u * i + 0.3, u * i + u - 0.3, y + 0.2, y + 2.7, 0.04, null, C(i % 3 ? '#4a5658' : '#7a5a44')); T.bx(T.W, u * i - 0.15, u * i + 0.15, y, y + 3.4, 1.5, 1.8, T.P('#eceae4'), 'flrb'); } T.bx(T.W, 0, w, y - 0.15, y + (f ? 0.95 : 0), 1.55, 1.75, T.P('#e6e5df'), 'flrtb'); T.bx(T.W, 0, w, y + 3.15, y + 3.4, 0, 1.8, T.P('#dcdbd4'), 'flrtd'); } else win(T, w * 0.3, w * 0.7, y + 1, y + 2.4, 3); } } };
// 3828～3830：單層木教室：奶油牆、綠木柱、生鏽的紅鐵皮
const wood = (c, k) => ({ win: 'none', g: 'plain', old: 0.7, more: (T, w) => { const n = Math.max(1, Math.round(w / 3)), u = w / n; if (w < 15) { win(T, w * 0.3, w * 0.7, 1, 2.3, 3, k); return; } for (let i = 0; i < n; i++) { if (i % 4 === 1) T.panel(T.Q, T.G, u * i + 0.8, u * i + 2, 0, 2.3, 0.05, null, C('#7a5a44')); else win(T, u * i + 0.35, u * i + u - 0.35, 1.05, 2.4, 4, k, '#3f4644'); T.bx(T.nw, u * i, u * i + 0.14, 0, 3.0, 1.7, 1.84, C(k), 'flrb'); } T.bx(T.nw, 0, w, 0.95, 1.05, 1.72, 1.82, C(k), 'ftb'); T.bx(T.nw, 0, w, 2.85, 3.05, 1.7, 1.86, C(k), 'ftb'); void c; } });
const woodOut = (E) => { const F = fr(E, 1668, 149.5, 1715, 149.5); board(E, F, 1.5, 4.6, 1.3, 2.3, 1.95, '#35508a', [], 0.06); };
// 3831：粉紅牆腳的白房子、藍鐵皮；前面停機車的棚子、紅長椅；黃圍牆
const pinkw = { win: 'none', g: 'plain', old: 0.6, more: (T, w) => { T.bx(T.nq, 0, w, 0, 1.0, 0, 0.04, C('#c98a92'), 'f'); const n = Math.max(1, Math.round(w / 4)), u = w / n; for (let i = 0; i < n; i++) win(T, u * i + 0.6, u * i + u - 0.6, 1.2, 2.5, 4, '#e3e5e2', '#33393a'); } };
const pinkOut = (E) => { const F = fr(E, 1675, 104, 1693, 104), l = F.l; roofPost(E, F, 1, l + 2, 7.5, 2.5, 2.5, 3.0, '#b5b9ba', { post: '#8f9698', s: 4.5 }); for (const x of [3.5, 9]) { F.box(E.nq, x, x + 3.6, 0.42, 0.5, 4.0, 4.5, C('#b53a34'), 'flrtb', 0); F.box(E.nq, x, x + 3.6, 0.7, 0.78, 3.2, 3.9, C('#b53a34'), 'flrtb', 0); for (const d of [0.3, 3.2]) F.box(E.nq, x + d, x + d + 0.08, 0, 0.7, 3.5, 3.6, C('#8a2f2a'), 'flrb', 0); }
  for (const L of [[[1686.2, 82.1], [1680.3, 95.2], [1678, 100.5]]]) { wall(E, L, 1.25, '#e9dcaa'); } const B = [[1673.6, 125], [1671.6, 138.5]]; wall(E, B, 1.5, '#a8a69c'); };
const cream = home({ lv: 1, u: 3.6, fr: '#e3e5e2', gl: '#3a4446' });

// ================================================================ SK Gersik 東邊那條路
// 3833：灰藍圍牆裡的平房，鐵皮車棚一直搭到路邊；3834：紅屋頂大平房和 C.Bo 的黑色木條棚
const blueOut = (E) => { const L = [[848.6, 462.5], [851.4, 449.6]], M = [[852.4, 445], [854.3, 436.5], [829, 431.5]]; for (const q of [L, M]) { wall(E, q, 1.75, '#7486a0'); } const F = fr(E, 851.3, 446, 847, 466), l = F.l; roofPost(E, F, 0, l, 0.3, -5.5, 2.75, 3.3, '#c9cdce', { post: '#3a3d40', s: 4.6 }); const G = fr(E, 851.4, 449.6, 852.4, 445); G.box(E.nq, 0, G.l, 0.1, 1.7, -0.04, 0.04, C('#26282a'), 'fbt', 0); for (let y = 0.25; y < 1.7; y += 0.18) G.box(E.nq, 0, G.l, y, y + 0.06, 0.04, 0.07, C('#4a4e52'), 'f', 0); G.box(E.nq, -0.05, 0.05, 0.1, 1.75, -0.06, 0.08, C('#b5a46a'), 'flrbt', 0); seg(E, G, 0, G.l);
  // 人工：綠色垃圾桶
  for (const [x, y] of [[856.2, 433], [499.6, 318.2], [500.4, 320]]) { box(E, E.nq, x, y, 0.56, 0.62, 0.3, 0.1, 1.0, C('#2f5f45')); box(E, E.nq, x, y, 0.62, 0.7, 0.3, 1.0, 1.08, C('#284f3a')); } };
// 路邊的鐵護欄（W 形）：Jalan Gersik 西側兩段
const rail = (E, L) => { for (let i = 0; i + 1 < L.length; i++) { const F = fr(E, ...L[i], ...L[i + 1]), n = Math.max(1, Math.round(F.l / 2.4)); for (let j = 0; j < n; j++) F.box(E.nq, F.l * j / n, F.l * j / n + 0.1, -0.3, 0.75, -0.14, -0.04, C('#8f9698'), 'flrbt', 0); for (const [y, h, z] of [[0.45, 0.1, 0.05], [0.55, 0.07, 0], [0.62, 0.1, 0.05]]) F.box(E.nq, 0, F.l, y, y + h, z - 0.04, z + 0.02, C('#b5babc'), 'fbtd', 0); seg(E, F, 0, F.l); } };
const cboOut = (E) => { const F = fr(E, 854.0, 496.6, 856.6, 485.2), l = F.l; roofPost(E, F, 0, l, 1.0, -2.4, 2.6, 2.9, '#8a3a3a', { post: '#3a3d40', s: 4.2 }); for (let y = 0.15; y < 2.4; y += 0.17) F.box(E.nq, 0.1, l - 0.1, y, y + 0.11, 0.1, 0.16, C('#33363a'), 'flrtb', 0); F.box(E.Q, l * 0.4, l * 0.86, 0.2, 2.5, 0.16, 0.24, C('#26282a'), 'flrt', 0); board(E, F, l * 0.46, l * 0.8, 1.0, 1.9, 0.27, '#26282a', [wd('C.Bo', 0.5, 0.52, 0.8, W1)], 0.02); seg(E, F, 0, l); wall(E, [[857.2, 482.5], [859.6, 472.5], [873, 476]], 1.2, '#a9b3bd');
  rail(E, [[520.9, 405], [533, 419.5], [546, 434.5]]); rail(E, [[600.5, 493.5], [616, 506], [632, 518.5]]); rail(E, [[649, 543], [661, 563.5], [674, 585]]); };
void side; void grid; void tx; void INK;
const gab = (c, rise, over = 0.7, zinc = 1) => ({ k: 'gable', col: c, rise, over, zinc });
export const BLOCKS18 = {
  3820: { ...H2, H: 7.8, col: WHT, old: 0.1, top: '#6a6662', rest: hall, extra: hallOut },
  3821: { ...H2, H: 6.2, col: '#eef0ee', old: 0.05, top: TQ, rest: mosque, extra: mosqueOut },
  3822: { ...H2, H: 7.4, col: '#e6e8e6', old: 0.25, roof: gab('#4f7f9a', 1.5), rest: sub, extra: subOut },
  3823: { ...H2, H: 8.0, col: '#dfe2e2', old: 0.2, roof: gab('#8f9fb0', 2.0), rest: sub2 },
  3824: { ...H2, H: 2.9, col: '#dcc9b0', old: 0.1, top: '#c9a468', rest: booth, extra: boothOut },
  3825: { ...H2, H: 3.5, col: '#dfe0dc', old: 0.9, roof: gab('#c9ccca', 1.5, 2.3), rest: shed, extra: shedOut },
  3826: { ...H2, H: 10.3, col: '#e9e8e2', old: 0.5, roof: gab('#8aa08c', 2.0, 1.6), rest: cls3 }, 3827: { ...H2, H: 10.3, col: '#e9e8e2', old: 0.5, roof: gab('#8aa08c', 2.0, 1.6), rest: cls3 },
  3828: { ...H2, H: 3.3, col: '#e0d6b0', old: 0.7, roof: gab('#8a4a40', 1.9, 1.9), rest: wood('#e0d6b0', '#5f8a72'), extra: woodOut },
  3829: { ...H2, H: 3.3, col: '#e6dcc0', old: 0.6, roof: gab('#7f443c', 2.1, 1.9), rest: wood('#e6dcc0', '#b5584c') }, 3830: { ...H2, H: 3.3, col: '#e0d6b0', old: 0.6, roof: gab('#8a4a40', 1.9, 1.9), rest: wood('#e0d6b0', '#5f8a72') },
  3831: { ...H2, H: 3.0, col: '#e6e5e0', old: 0.7, roof: gab('#7f9fb5', 1.6), rest: pinkw, extra: pinkOut }, 3832: { ...H2, H: 3.0, col: '#eadcde', old: 0.5, roof: { k: 'hip', col: '#8a4f45', rise: 2.0, over: 0.9 }, rest: cream },
  3833: { ...H2, H: 3.1, col: '#dfe1e2', old: 0.3, roof: { k: 'hip', col: '#b5babb', rise: 2.2, over: 0.9, zinc: 1 }, rest: cream, extra: blueOut }, 3834: { ...H2, H: 3.1, col: '#e3e4e2', old: 0.3, roof: { k: 'hip', col: '#8f4a44', rise: 2.6, over: 0.9 }, rest: cream, extra: cboOut },
};
void BACK;
