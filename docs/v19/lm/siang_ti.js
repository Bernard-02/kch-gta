// 上帝廟（Hiang Thian Siang Ti Temple，1889 重建）：亞答街上的潮州廟，夾在兩排店屋中間，正面退到一個小前庭後面。
// 紅牆、紅圓柱、三個紅門、門之間兩塊彩色的雕花牆板、一整片綠瓦屋頂（兩端燕尾、脊上擺滿彩飾），前庭有寶塔形的香爐和一對石獅。
// 參考：/home/claude/refs/landmarks/siangti_search.jpg。屋頂、脊飾、石獅這些零件從鳳山寺那個檔案來。
import { C, paint, shade, wall, panel, column, cyl, box, fan, rectWalls } from '../lmkit.js';
import { PAL, templeRoof, templeArt, reliefArt, crowd, dragon, pearl, beast, blob, spike, stud, pavilionRoof, lion, burner, lantern, couplet, doorway, cylBall } from './hong_san_si.js';

export default function build(site, kit) {
  const F = site.F, L = site.K('lwall'), P = site.K('prop'), n = site.N('prop'), SG = site.K('lsign'), FL = site.K('floor');
  const red = PAL.redW, inner = paint('#a83a34', 1.25), st = shade(PAL.stone, 1.25), lit = C('#f2f0ea');
  const X0 = -5, X1 = 5, XI = 4.72;                      // 場地左右邊、牆的內面
  const ZF = 9.0, ZC = 7.9, ZW = 5.4, ZB = 1.6;          // 屋簷下的邊緣、柱列、門牆、前殿後牆
  const RF = -2.0, RB = -14.8, H = 3.95;                 // 後殿前後牆、門廊天花
  const FA = templeArt(kit).flora;
  const mural = [reliefArt(kit, 120, 116, 41, { base: '#5d7f86', hi: ['#f0cf6a', '#e8e0cc', '#d8583a', '#7fc0b0'], lo: '#2c4348', border: '#a8782a' }), reliefArt(kit, 120, 116, 58, { base: '#6b7f9a', hi: ['#f3ead2', '#e0a63a', '#58a884', '#cf5a5a'], lo: '#2f3a55', border: '#a8782a' })];
  const frieze = (G, x0, x1, y0, y1, z) => { const m = Math.max(1, Math.round((x1 - x0) / ((y1 - y0) * 5.8))), w = (x1 - x0) / m; for (let i = 0; i < m; i++) panel(SG, G, x0 + w * i, x0 + w * (i + 1), y0, y1, z, FA, lit); };
  const floor = (x0, x1, z0, z1, y, B, c = { r: 1, g: 1, b: 1 }, m = 2.4) => fan(B, [F.p(x0, y, z1), F.p(x1, y, z1), F.p(x1, y, z0), F.p(x0, y, z0)], c, 1, [[x0 / m, -z1 / m], [x1 / m, -z1 / m], [x1 / m, -z0 / m], [x0 / m, -z0 / m]]);

  // ---- 屋頂：前殿、後殿（高一點）、天井左右兩條窄廊
  const fr = templeRoof(site, { x0: X0 + 0.02, x1: X1 - 0.02, z0: 1.2, z1: 9.35, zr: 5.0, ye: 3.95, yr: 6.0, lift: 0.4, el: 0.22, nx: 10, crest: 0.46, inset: 0.45, tail: [0.75, 0.75] });
  const re = templeRoof(site, { x0: X0 + 0.02, x1: X1 - 0.02, z0: RB, z1: -1.3, zr: -8.2, ye: 4.5, yr: 7.4, lift: 0.5, el: 0.22, nx: 10, crest: 0.46, inset: 0.45, tail: [0.85, 0.85] });
  const tile = site.K('tile'), gr = shade(PAL.green, 1.2);
  for (const s of [-1, 1]) { const a = s < 0 ? X0 : 3.4, b = s < 0 ? -3.4 : X1, ya = s < 0 ? 3.75 : 3.1, yb = s < 0 ? 3.1 : 3.75; // 廊頂：往天井斜
    fan(tile, [F.p(a, ya, 1.7), F.p(b, yb, 1.7), F.p(b, yb, RF), F.p(a, ya, RF)], gr, 1, [[0, ya], [0, yb], [1.5, yb], [1.5, ya]]); box(P, F, s * 3.4 - 0.04, s * 3.4 + 0.04, 2.9, 3.1, RF, 1.7, PAL.red, 'lrd', 0); }

  // ---- 左右界牆：從地面到屋面底下（前庭那段 2.2 公尺高）
  for (const s of [-1, 1]) {
    const xo = s * 5 - s * 0.005;
    fr.gable(xo, s, ZB, ZF, 0); re.gable(xo, s, RB + 0.2, RF, 0);
    const G = rectWalls(F, xo, xo, RF, ZB)[s > 0 ? 1 : 3].G; wall(L, G, 0, ZB - RF, 0, 3.75, [], red, { k: 0.95 });
    const I = rectWalls(F, s * XI, s * XI, RF, ZB)[s > 0 ? 3 : 1].G; wall(L, I, 0, ZB - RF, 0, 3.45, [], red, { k: 0.95 });
    box(L, F, s > 0 ? XI : X0, s > 0 ? X1 : -XI, 0, 2.2, ZF, 14.75, red, 'fblr'); box(tile, F, s > 0 ? XI - 0.08 : X0, s > 0 ? X1 : -XI + 0.08, 2.2, 2.34, ZF, 14.8, gr, 'fblrtd', 2.4);
    box(P, F, s > 0 ? XI - 0.05 : X0, s > 0 ? X1 : -XI + 0.05, 0, 2.62, 14.4, 14.8, PAL.stone, 'fblrt', 0); cylBall(P, F, s * 4.84, 2.76, 14.6, 0.15, PAL.stone); // 臨街的門柱
  }
  // 後牆、天井裡的牆
  const back = rectWalls(F, X0, X1, RB + 0.2, RB + 0.2)[2].G; wall(L, back, 0, 10, 0, 4.42, [], red, { k: 0.95 });
  back.box(P, 4.2, 5.8, 0, 2.5, 0, 0.08, PAL.stone, 'flrt', 0); for (const a of [4.32, 5.02]) back.box(P, a, a + 0.66, 0.1, 2.38, 0.02, 0.11, C('#9d1f17'), 'flrt', 0);
  for (const x of [2.1, 7.9]) { back.box(P, x - 0.55, x + 0.55, 2.4, 3.5, 0, 0.08, PAL.stone, 'flrtd', 0); back.box(P, x - 0.45, x + 0.45, 2.5, 3.4, 0.02, 0.095, PAL.dark, 'f', 0); for (let i = -2; i <= 2; i++) back.box(n, x + i * 0.18 - 0.03, x + i * 0.18 + 0.03, 2.5, 3.4, 0.08, 0.13, PAL.greenD, 'flr', 0); }
  wall(L, rectWalls(F, X0, X1, ZB, ZB)[2].G, 0, 10, 0, 3.92, [], red, { k: 0.95 });
  const RW = rectWalls(F, X0, X1, RF, RF)[0].G; wall(L, RW, 0, 10, 0, 4.52, [], red); for (const x of [2.6, 5, 7.4]) RW.box(P, x - 0.75, x + 0.75, 0, 2.7, 0, 0.07, C('#8c1c15'), 'flrt', 0);
  floor(-XI, XI, RF, ZB, 0.05, L, st, 3);

  // ---- 前殿門廊
  floor(-XI, XI, ZW - 1.0, ZF - 0.3, 0.14, FL, { r: 1, g: 0.8, b: 0.74 }); box(L, F, -XI, XI, 0, 0.14, ZF - 0.3, ZF, st, 'ft'); box(L, F, -XI, XI, 0, 0.07, ZF, ZF + 0.35, st, 'flrt');
  const DW = rectWalls(F, -XI, XI, ZB, ZW)[0].G, X = (x) => x + XI, W = XI * 2;
  const doors = [[-3.35, 1.15, 2.55], [0, 1.45, 2.65], [3.35, 1.15, 2.55]].map(([c, w, y1]) => ({ x0: X(c) - w / 2, x1: X(c) + w / 2, y0: 0.14, y1 }));
  wall(L, DW, 0, W, 0.14, H + 0.02, doors, inner, { depth: 1, kr: 0.45 });
  doors.forEach((d) => doorway(site, DW, d.x0, d.x1, d.y0, d.y1, 1, { frame: 0.19 }));
  // 門楣上的金飾（門旁的橫匾）、中門上方的廟名
  for (const x of [-3.35, 3.35]) { DW.box(P, X(x) - 0.62, X(x) + 0.62, 2.98, 3.32, 0, 0.07, PAL.dark, 'flrtd', 0); for (let i = -1.5; i < 2; i++) stud(n, DW, X(x) + i * 0.28, 3.15, 0.07, 0.1, 0.1, 0.05, PAL.gold); }
  const nm = kit.label('上帝廟', { font: 'cjk', bg: '#b3261e', fg: '#f7d774', w: 2.4, h: 0.8 });
  DW.box(P, X(-1.27), X(1.27), 2.96, 3.88, 0, 0.12, PAL.gold, 'flrtd', 0); panel(SG, DW, X(-1.2), X(1.2), 3.02, 3.82, 0.135, nm);
  // 兩塊彩色的雕花牆板（虎、龍），下面是灰石座
  for (const s of [-1, 1]) {
    const a = X(s * 1.79 - 0.62), b = X(s * 1.79 + 0.62);
    DW.box(P, a, b, 1.05, 2.6, 0, 0.09, C('#b5832f'), 'flrtd', 0); panel(SG, DW, a + 0.07, b - 0.07, 1.12, 2.53, 0.105, mural[s < 0 ? 0 : 1], C('#ffffff'));
    DW.box(L, a, b, 0.14, 0.95, 0, 0.13, st, 'flrt'); DW.box(P, a + 0.15, b - 0.15, 0.36, 0.74, 0.1, 0.15, PAL.red, 'flrtd', 0); stud(n, DW, (a + b) / 2, 0.55, 0.15, 0.3, 0.12, 0.05, PAL.gold);
    const col = s < 0 ? C('#d8842a') : C('#2f7fae'), g = DW, cx = (a + b) / 2; // 牆板上凸出來的虎／龍（幾團色塊）
    blob(n, g, cx - 0.12, 1.75, 0.13, 0.3, col, 0.2, 0.09); blob(n, g, cx + 0.2, 1.98, 0.14, 0.17, col, 0.16, 0.1); spike(n, g, cx - 0.35, 1.8, 0.13, -0.12, 0.42, 0, 0.06, col); for (const q of [-0.26, 0.04]) spike(n, g, cx + q, 1.68, 0.13, 0.03, -0.32, 0, 0.07, col); blob(n, g, cx + 0.24, 2.0, 0.24, 0.05, PAL.cream);
    couplet(site, DW, X(s * 0.99), 0.3, 2.75, 0.115, 0.16); couplet(site, DW, X(s * 4.42), 0.5, 2.75, 0.09, 0.26);
  }
  frieze(DW, 0, W, 3.9 - 0.02, H + 0.02, 0.02);
  // 兩側的牆（前緣是石柱）、天花、樑、柱
  for (const s of [-1, 1]) {
    const G = rectWalls(F, s * XI, s * XI, ZW, ZF)[s > 0 ? 3 : 1].G; wall(L, G, 0, ZF - ZW, 0, 4.05, [], inner, { k: 0.95 }); G.box(P, 0.9, 2.5, 0.9, 2.6, 0, 0.05, C('#b5832f'), 'flrtd', 0); panel(SG, G, 0.98, 2.42, 0.98, 2.52, 0.065, mural[s < 0 ? 1 : 0], lit);
    const E = rectWalls(F, s > 0 ? XI : X0, s > 0 ? X1 : -XI, ZW, ZF)[0].G; wall(L, E, 0, 0.28, 0, 4.0, [], paint('#c98a80', 1.2)); couplet(site, E, 0.14, 0.7, 3.0, 0.03, 0.2);
  }
  fan(P, [F.p(-XI, H, ZW), F.p(XI, H, ZW), F.p(XI, H, ZC), F.p(-XI, H, ZC)], PAL.wood, 0.85);
  box(P, F, -XI, XI, 3.5, 4.3, ZC - 0.12, ZC + 0.12, C('#7a1f18'), 'fbd', 0); { const G = rectWalls(F, -XI, XI, 0, ZC + 0.135)[0].G; frieze(G, 0.1, W - 0.1, 3.6, 3.92, 0); G.box(P, 0, W, 3.93, 3.98, -0.02, 0.03, PAL.gold, 'ftd', 0); G.box(P, 0, W, 3.48, 3.55, -0.02, 0.03, PAL.gold, 'fd', 0); }
  for (const x of [-2.35, 2.35]) {
    column(P, F, x, ZC, 0.14, 3.52, PAL.red, { r: 0.17, base: 0, cap: 0, seg: 10 }); cyl(L, F, x, ZC, 0.3, 0.24, 0.14, 0.42, st, { seg: 10, top: true }); site.post(x, ZC, 0.3);
    cyl(P, F, x, ZC, 0.17, 0.27, 3.2, 3.5, PAL.gold, { seg: 8, m: 0, bottom: true }); spike(n, F, x, 3.35, ZC + 0.15, 0, 0.1, 0.45, 0.13, PAL.gold); for (const e of [-1, 1]) fan(site.K('awn'), [F.p(x + e * 0.17, 3.5, ZC), F.p(x + e * 0.17, 3.05, ZC), F.p(x + e * 0.8, 3.5, ZC)], C('#b5832f'), 1);
  }
  for (const x of [-1.62, 1.62]) lantern(site, x, 3.9, 6.9, 0.25, 1.25); for (const x of [-3.5, 3.5]) lantern(site, x, 3.48, ZC, 0.2);

  // ---- 脊飾
  const on = (R, a, b, z = 0) => (t) => { const x = a + (b - a) * t; return [x, R.top(x), R.zr + z]; };
  for (const [R, L2, h, cs, seed] of [[fr, 1.9, 0.95, [PAL.blue, PAL.teal], 3], [re, 2.0, 1.0, [C('#2f9a4a'), PAL.blue], 8]]) {
    const y = R.top(1.4) - 0.05; dragon(P, F, -1.45, y, R.zr, 1, L2, h, cs[0], n); dragon(P, F, 1.45, y, R.zr, -1, L2, h, cs[1], n); pearl(P, F, 0, R.top(0) + 0.45, R.zr, 0.24);
    crowd(n, F, on(R, -4.6, 4.6, -0.1), 15, 0.29, seed);
  }
  beast(P, F, -3.4, fr.top(-3.4), fr.zr, 1, 0.6, C('#d1762e'), true); beast(P, F, 3.4, fr.top(3.4), fr.zr, -1, 0.6, C('#c2392e'), true);
  // 垂脊末端的小樓閣和人物
  for (const [R, z, m] of [[fr, 8.2, 6], [re, -2.7, 4]]) for (const s of [-1, 1]) {
    const x = s * 4.75, y = R.y(x, z); box(P, F, x - 0.19, x + 0.19, y - 0.05, y + 0.4, z - 0.23, z + 0.23, PAL.pink, 'fblrt', 0); pavilionRoof(P, F, x, z, 0.34, y + 0.4, 0.25, PAL.green, { n: 4, a0: Math.PI / 4 }); spike(P, F, x, y + 0.58, z, 0, 0.5, 0.08, 0.09, PAL.gold);
    crowd(n, F, (t) => { const a = x - s * 0.36, b = z + 0.45 - t * 1.1; return [a, R.y(a, b), b]; }, m, 0.27, 31 + s);
  }

  // ---- 前庭：地面、寶塔形香爐、石獅、石球、盆栽
  floor(-XI, XI, ZF + 0.35, 14.75, 0.025, L, C('#c9bfb0'), 3);
  burner(site, 1.55, 11.9, { s: 1.1, tiers: 3, roof: C('#a8434a'), post: PAL.red, knob: PAL.gold });
  for (const s of [-1, 1]) lion(site, s * 2.6 - (s > 0 ? -0.6 : 0), 13.2, 0.95, PAL.lion, { ped: 0.75 });
  for (const s of [-1, 1]) { cylBall(P, F, s * 3.9, 0.3, 10.1, 0.26, PAL.stone); cyl(P, F, s * 3.9, 10.1, 0.22, 0.16, 0, 0.1, PAL.stone, { seg: 8, m: 0 }); site.post(s * 3.9, 10.1, 0.28); }
  for (const [x, z, k] of [[-4.2, 11.6, 1], [-4.15, 12.6, 0.75], [4.2, 11.4, 0.9]]) { // 盆栽
    cyl(P, F, x, z, 0.2 * k, 0.28 * k, 0, 0.42 * k, PAL.greenD, { seg: 8, m: 0, top: true }); for (let i = 0; i < 8; i++) { const a = i * 2.4; blob(n, F, x + Math.cos(a) * 0.2 * k, (0.65 + i * 0.09) * k, z + Math.sin(a) * 0.2 * k, 0.2 * k, C(i % 3 ? '#3d7a34' : '#56953f')); if (i % 3 === 0) blob(n, F, x + Math.cos(a) * 0.36 * k, (0.75 + i * 0.09) * k, z + Math.sin(a) * 0.36 * k, 0.07, C('#d8432f')); }
    site.post(x, z, 0.28 * k);
  }

  // ---- 碰撞
  site.floor(-XI, XI, ZW, ZF); site.solid(X0, X1, RB + 0.2, ZW);
  for (const s of [-1, 1]) site.solid(s > 0 ? XI : X0, s > 0 ? X1 : -XI, ZW, 14.8);
}
