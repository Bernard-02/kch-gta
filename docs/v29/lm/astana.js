// 砂拉越總督府（The Astana）：北岸草坡上的白色大宅——兩座白色雉堞方塔夾著一片深灰木瓦大屋頂，左右各一排兩層白牆長廊，前面草坡上白色立體字 ASTANA。
// 玩家從南岸隔著河看（三百多公尺），走不到：只做輪廓、比例、顏色和朝河那一面。水邊的碼頭亭、圍牆在 astana_landing.js。
// 參考：/home/claude/refs/landmarks/astana_sv1.jpg（驗收）、astana_commons1.jpg、astana_commons2.jpg。尺寸是拿 sv1 對著遊戲的河岸線反算的。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 兩座塔正面連線的中點，x 往右（從河上看，= 東）、z 朝河。高度 0 = 登記點的草地（約海拔 +6.9）。
import { C, LIME, shade, wall, panel, cyl, coneRoof, crenels, band, rod, fan, hipRoof, rectWalls, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop');
  const u0 = P.u.length;
  const dark = C('#2b2d33'), roofC = shade(C('#4f5365'), 1.22), deck = C('#8d8c88'), soffit = C('#c9c6bd'), steel = C('#d8d8d4'), hedge = C('#40592f');
  const O = [-431.5, 443], BR = 195 * Math.PI / 180, F = new Frame(O[0], -O[1], -Math.cos(BR), -Math.sin(BR), Math.sin(BR), -Math.cos(BR));
  const LO = -3;                                                        // 牆腳往地下多做 3 公尺（後面的地比前面低）
  const p = (x, y, z) => F.p(x, y, z);

  // 一道有窗的白牆：洞裡貼深色的板子
  const face = (G, w, y0, y1, holes = []) => { const hs = wall(P, G, 0, w, y0, y1, holes, LIME, { depth: 0.4, seg: 4 }); for (const h of hs) panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.38, null, dark); };
  const holes = (cs, w, y0, y1, arch) => cs.map((c) => ({ x0: c - w / 2, x1: c + w / 2, y0, y1, arch: !!arch }));
  // 屋面（一片四邊形或三角形；第一條邊是屋簷）
  const tiles = (l, k = 1) => { const q = l.map((a) => p(...a)), e = q[1].map((v, i) => v - q[0][i]), L = Math.hypot(...e); fan(T, q, roofC, k, q.map((a) => { const d = a.map((v, i) => v - q[0][i]), s = d.reduce((t, v, i) => t + v * e[i], 0) / L; return [s / 2.4, Math.sqrt(Math.max(0, d.reduce((t, v) => t + v * v, 0) - s * s)) / 2.4]; })); };

  // ---- 兩座方塔
  const TH = 11.1, tower = (x0, x1, z0, z1, front, side, low) => {
    for (const { side: s, w, G } of rectWalls(F, x0, x1, z0, z1)) {
      face(G, w, LO, 5.9, s === 'front' ? low : []); face(G, w, 5.9, TH, s === 'front' ? front(w) : s === 'back' ? [] : side(w)); // 遠看深度不夠準，窗和門都用真的洞，不要貼片
      band(P, G, -0.16, w + 0.16, 5.9, 0.32, 0.16, LIME, 'ftd'); band(P, G, -0.26, w + 0.26, TH - 1.0, 0.4, 0.26, LIME, 'ftd');
      crenels(P, G, 0, w, TH, LIME, { w: 1.15, gap: 0.8, h: 1.1, t: 0.5, corner: true });
    }
    fan(Q, [p(x0, TH - 0.02, z1), p(x1, TH - 0.02, z1), p(x1, TH - 0.02, z0), p(x0, TH - 0.02, z0)], deck);
  };
  const two = (w, d, ww, y0, y1, a) => holes([w / 2 - d, w / 2 + d], ww, y0, y1, a);
  tower(-18.6, -8.4, -10, 0, (w) => two(w, 1.75, 1.7, 6.9, 9.7, true), (w) => two(w, 1.75, 1.5, 6.9, 9.6, true), [{ x0: 3.5, x1: 6.7, y0: 0.1, y1: 4.6, arch: true }]);
  tower(8.6, 18.2, -10, 0, (w) => two(w, 1.8, 1.25, 7.3, 9.1), (w) => two(w, 1.8, 1.25, 7.3, 9.1), holes([3, 6.6], 1.2, 1.4, 3.6));
  { // 右塔右前角的小圓角樓
    const x = 16.5, z = -1.75; cyl(P, F, x, z, 1.62, 1.62, TH - 0.6, 14.6, LIME, { seg: 10 }); cyl(P, F, x, z, 1.85, 1.85, 13.9, 14.3, LIME, { seg: 10, top: true, bottom: true });
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2, f = site.F && new Frame(...(([X, , Z]) => [X, Z])(p(x + Math.cos(a) * 1.42, 0, z + Math.sin(a) * 1.42)), F.tx, F.tz, F.nx, F.nz); f.box(P, -0.34, 0.34, 14.6, 15.3, -0.34, 0.34, LIME, 'fblrt'); }
    fan(Q, Array.from({ length: 10 }, (_, i) => { const a = -i / 10 * Math.PI * 2; return p(x + Math.cos(a) * 1.6, 14.58, z + Math.sin(a) * 1.6); }), deck);
    rod(Q, p(x, 14.6, z), p(x, 22.5, z), 0.1, 0.06, steel, { seg: 4 });
  }
  for (const [x, z] of [[-16.6, -1], [-10.2, -1], [9.8, -1]]) rod(Q, p(x, TH, z), p(x, 18, z), 0.09, 0.05, steel, { seg: 4 }); // 旗桿（不掛旗）

  // ---- 中間：深灰木瓦大屋頂（下面一圈緩、上面陡，收到短短的屋脊），前面兩塔之間接一片披簷
  const X0 = -17.5, X1 = 17.5, ZF = -8.6, ZB = -30, E = 8.4, RY = 17.6, RZ = -20, r0 = -8.5, r1 = -2.5, sy = 5.6;
  tiles([[X0, E, ZF], [X1, E, ZF], [r1, RY, RZ], [r0, RY, RZ]]); tiles([[X1, E, ZB], [X0, E, ZB], [r0, RY, RZ], [r1, RY, RZ]], 0.86);
  tiles([[X1, E, ZF], [X1, E, ZB], [r1, RY, RZ]], 0.93); tiles([[X0, E, ZB], [X0, E, ZF], [r0, RY, RZ]], 0.93);
  tiles([[-8.4, sy, -0.4], [8.6, sy, -0.4], [8.6, E + 0.25, ZF - 0.35], [-8.4, E + 0.25, ZF - 0.35]], 1.04);
  fan(P, [p(-8.4, sy - 0.3, -0.4), p(8.6, sy - 0.3, -0.4), p(8.6, sy, -0.4), p(-8.4, sy, -0.4)], LIME); fan(Q, [p(8.6, sy - 0.3, -0.4), p(-8.4, sy - 0.3, -0.4), p(-8.4, sy - 0.3, -2), p(8.6, sy - 0.3, -2)], soffit, 0.6);
  for (const { side, w, G } of rectWalls(F, X0 + 1, X1 - 1, ZB + 1, ZF - 1.4)) { if (side !== 'front') face(G, w, LO, E - 0.02, Array.from({ length: 4 }, (_, i) => ({ x0: w * (i + 0.5) / 4 - 0.9, x1: w * (i + 0.5) / 4 + 0.9, y0: 4.6, y1: 7 }))); }
  fan(Q, [p(X0, E, ZF), p(X0, E, ZB), p(X1, E, ZB), p(X1, E, ZF)], soffit, 0.5);
  { const w = 17, G = rectWalls(F, -8.4, 8.6, -6, -1.8)[0].G; face(G, w, LO, sy, [0, 1, 2, 3, 4, 5].map((i) => ({ x0: 0.7 + i * 2.72, x1: 2.7 + i * 2.72, y0: 0.9, y1: 4.7, arch: true }))); }
  for (const [x0, x1, h] of [[-7.6, -3.6, 1.7], [-2.6, 1.4, 1.2], [3.4, 7.8, 1.8]]) F.box(Q, x0, x1, LO + 2, h, 0.6, 2.2, hedge, 'flrt', 0);

  // ---- 左右兩層白牆長廊：樓上一排小窗、樓下一排拱
  const wing = (x0, x1, z0, z1, n) => {
    const H = 6.1;
    for (const { side, w, G } of rectWalls(F, x0, x1, z0, z1)) {
      const m = side === 'front' ? n : side === 'back' ? 0 : 3, cs = Array.from({ length: m }, (_, i) => w * (i + 0.5) / m);
      // 樓上、樓下的洞在同一個 x：分兩段牆畫
      const a = wall(P, G, 0, w, LO, 3.5, holes(cs, 2, 0.2, 2.9, true), LIME, { depth: 0.5, seg: 4 }), b = wall(P, G, 0, w, 3.5, H, holes(cs, 1.7, 4.1, 5.5), LIME, { depth: 0.3 });
      for (const h of [...a, ...b]) panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.28, null, dark);
      band(P, G, 0, w, 3.4, 0.22, 0.12, LIME, 'ftd');
    }
    hipRoof(T, F, x0, x1, z0, z1, H + 0.3, 4.5, 1.3, roofC, { SB: Q, soffit, fascia: soffit });
  };
  wing(-37.5, -18.7, -12.5, -1.6, 6);
  wing(18.3, 36.5, -12, -2, 6);

  // ---- 左後方的八角敞廳：白柱、放射狀的尖頂
  { const x = -22.5, z = -21.5; cyl(P, F, x, z, 7.4, 7.4, LO, 8.4, LIME, { seg: 8 }); cyl(Q, F, x, z, 6.9, 6.9, 8.4, 10.4, dark, { seg: 8, m: 0 }); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; cyl(P, F, x + Math.cos(a) * 7.2, z + Math.sin(a) * 7.2, 0.3, 0.3, 8.4, 10.5, LIME, { seg: 4 }); } cyl(P, F, x, z, 8.7, 8.7, 10.25, 10.6, LIME, { seg: 8, bottom: true }); coneRoof(T, F, x, z, 8.9, 10.6, 4.8, roofC, { seg: 8 }); }

  // ---- 草坡上的白色立體字 ASTANA：貼著地勢擺（預覽頁沒有地勢，用建造時的高度）
  const TR = kit.world.terrain, base = TR ? kit.baseY || 0 : 6.9, LE = -444.5, LN = 396, B2 = 186 * Math.PI / 180;
  const L = new Frame(LE, -LN, -Math.cos(B2), -Math.sin(B2), Math.sin(B2), -Math.cos(B2)), gy = (x) => { const q = L.p(x, 0, 0); return (TR ? TR.h(q[0], q[2]) : 4.2) - base; };
  const GL = { A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.24, 0.36, 0.76, 0.36]], S: [[0.95, 0.9, 0.2, 0.9], [0.1, 0.94, 0.1, 0.5], [0.05, 0.5, 0.95, 0.5], [0.9, 0.5, 0.9, 0.06], [0.8, 0.1, 0.05, 0.1]], T: [[0, 0.9, 1, 0.9], [0.5, 0.8, 0.5, 0]], N: [[0.1, 0, 0.1, 1], [0.12, 0.98, 0.88, 0.02], [0.9, 1, 0.9, 0]] };
  const H = 2.9, W = 2.05, PITCH = 2.75, yb = Math.max(gy(-8), gy(0), gy(8)) + 0.25;
  [...'ASTANA'].forEach((ch, i) => {
    const x0 = (i - 2.5) * PITCH - W / 2;
    GL[ch].forEach(([a, b, c, d], j) => {
      const xa = x0 + a * W, ya = yb + b * H, xb = x0 + c * W, y2 = yb + d * H, l = Math.hypot(xb - xa, y2 - ya), t = 0.27, ox = -(y2 - ya) / l * t, oy = (xb - xa) / l * t, z = 0.32 + j * 0.012, q = [[xa - ox, ya - oy], [xb - ox, y2 - oy], [xb + ox, y2 + oy], [xa + ox, ya + oy]];
      fan(P, q.map(([x, y]) => L.p(x, y, z)), LIME, 1.08); fan(P, [...q].reverse().map(([x, y]) => L.p(x, y, -z)), LIME, 0.8);
      q.forEach((m, k) => { const n = q[(k + 1) % 4]; fan(P, [L.p(m[0], m[1], -z), L.p(n[0], n[1], -z), L.p(n[0], n[1], z), L.p(m[0], m[1], z)], LIME, 0.72); });
    });
    for (const x of ch === 'T' ? [x0 + W / 2] : [x0 + 0.3, x0 + W - 0.3]) L.box(Q, x - 0.07, x + 0.07, gy(x) - 1, yb + 0.3, -0.3, -0.16, steel, 'fblr', 0, 0.7);
  });
  for (let i = u0; i < P.u.length; i++) P.u[i] *= 0.0008;               // 灰泥貼圖放得很大 = 素面白牆
  site.solidPoly();
}
