// 印度清真寺（Masjid India Bandar Kuching，2019 年啟用的「水上清真寺」）：蓋在砂拉越河面的平台上，
// 白色的兩層樓、四面都是拱廊，屋頂正中一個青綠色的大圓頂、四角各一個小圓頂，旁邊一根細高的宣禮塔。
// 參考：/home/claude/refs/landmarks/indiastreet_search.jpg（搜尋結果裡那幾張清真寺的照片）
// 平台（木板、欄杆）是 build_decks.py 做的，這裡只蓋建築；建築比平台小一圈，四周留著可以走的地方。
import { C, LIME, shade, wall, row, panel, glazing, cyl, lathe, dome, band, crenels, rectWalls, fan } from '../lmkit.js';

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), Q = site.K('prop'), L = site.K('parts'), A = site.K('awn'), nw = site.N('lwall'), np = site.N('prop');
  const white = LIME, teal = shade(C('#2fb3a8'), 1.2), tealD = C('#1f8f88'), gold = shade(C('#e0a11b'), 1.1), dark = C('#182024'), floor = C('#cfd3cf'), wood = C('#5b3a26');
  const x0 = -19, x1 = 15, z0 = -14, z1 = 10;       // 主殿（含拱廊）
  const H1 = 5.0, H2 = 9.8, PAR = 10.6, VER = 2.6;  // 二樓地板、牆頂、女兒牆頂；拱廊深度
  const BAY = 3.4, AW = 2.4;                        // 拱廊每一間的寬度、拱洞寬

  // ---- 外圈拱廊：上下兩層各一排拱洞
  for (const { G, w, side } of rectWalls(F, x0, x1, z0, z1)) {
    const k = side === 'front' ? 1 : side === 'back' ? 0.84 : 0.93, front = side === 'front';
    const lower = row(0, w, { bay: BAY, w: AW, y0: 0.14, y1: 4.25, arch: true, margin: 0.5 }), upper = row(0, w, { bay: BAY, w: AW, y0: H1 + 0.14, y1: 9.0, arch: true, margin: 0.5 });
    if (front) { // 正中是大門：一個兩層樓高的大拱
      const m = lower.length >> 1, c = (lower[m - 1].cx + lower[m].cx) / 2;
      lower.splice(m - 1, 2, { x0: c - 2.3, x1: c + 2.3, y0: 0.14, y1: 4.55, arch: true, cx: c, gate: true });
    }
    wall(P, G, 0, w, 0, H1, lower, white, { k, depth: 0.45, seg: 9, back: 0.6 * k });   // back：走進拱廊裡往外看的那一面
    wall(P, G, 0, w, H1, PAR, upper, white, { k, depth: 0.45, seg: 9, back: 0.6 * k });
    band(P, G, -0.12, w + 0.12, H1 - 0.12, 0.24, 0.14, white, 'ftd', k);
    band(P, G, -0.2, w + 0.2, H2, 0.22, 0.24, white, 'ftd', k);
    crenels(nw, G, 0, w, PAR, white, { w: 0.5, gap: 0.42, h: 0.42, t: 0.3, corner: true });
    for (const u of upper) { // 二樓拱洞底下的欄杆
      G.box(P, u.x0, u.x1, H1 + 0.92, H1 + 1.02, -0.32, -0.16, white, 'fbtd', 0, k);
      for (let i = 0; i < 6; i++) { const x = u.x0 + 0.2 + (u.x1 - u.x0 - 0.4) * i / 5; G.box(nw, x - 0.05, x + 0.05, H1 + 0.14, H1 + 0.92, -0.29, -0.19, white, 'fblr', 0, k); }
    }
    for (const h of lower) if (h.gate) panel(site.K('lsign'), G, h.cx - 4.2, h.cx + 4.2, H1 + 0.55, H1 + 1.35, 0.03, kit.label('MASJID INDIA BANDAR KUCHING', { w: 8.4, h: 0.8, bg: '#f7f6f0', fg: '#1f8f88', border: '#2fb3a8' }));
    // 拱廊後面的殿牆：白牆、每一間一扇深色的門窗
    const iw = w - VER * 2;
    for (const [y0, y1, list] of [[0.14, H1 - 0.12, lower], [H1 + 0.02, H2, upper]]) {
      G.face(P, VER, w - VER, y0, y1, -VER, [0, 0, iw / 3, (y1 - y0) / 3], white, [0.66, 0.66, 0.5, 0.5].map((v) => v * k));
      for (const h of list) { if (h.cx < VER + 1.3 || h.cx > w - VER - 1.3) continue; const hw = h.gate ? 1.5 : 0.85; glazing(L, G, h.cx - hw, h.cx + hw, y0, y0 + (h.gate ? 3.4 : 2.9), -VER + 0.03, shade(teal, 0.75), 0.8); }
    }
    // 拱廊的地板和天花板
    const P4 = (xa, xb, y, za, zb, col, kk, up) => fan(Q, up ? [G.p(xa, y, zb), G.p(xb, y, zb), G.p(xb, y, za), G.p(xa, y, za)] : [G.p(xa, y, za), G.p(xb, y, za), G.p(xb, y, zb), G.p(xa, y, zb)], col, kk);
    P4(0, w, 0.14, -VER, 0, floor, 0.8, true); P4(0, w, H1 + 0.02, -VER, 0, floor, 0.7, true);
    P4(0, w, H1 - 0.12, -VER, -0.45, shade(white, 0.9), 0.5, false); P4(0, w, H2, -VER, -0.45, shade(white, 0.9), 0.5, false);
  }
  fan(A, [F.p(x0, PAR - 0.5, z1), F.p(x1, PAR - 0.5, z1), F.p(x1, PAR - 0.5, z0), F.p(x0, PAR - 0.5, z0)], C('#c9cdc9')); // 屋頂

  // ---- 圓頂：鼓座 + 洋蔥頂 + 金色的尖
  const bulb = (x, z, r, y, drum) => {
    cyl(P, F, x, z, r * 1.04, r * 1.04, y, y + drum, white, { seg: 16, k0: 0.85 });
    for (let i = 0; i < 8; i++) { const a = Math.PI * 2 * (i + 0.5) / 8, c = Math.cos(a), s = Math.sin(a), R = r * 1.045, hw = Math.min(0.5, r * 0.16); // 鼓座上一圈深色的小窗
      const tx = -s, tz = c, q = (u, yy) => F.p(x + c * R + tx * u, yy, z + s * R + tz * u);
      if (drum > 1) fan(np, [q(hw, y + drum * 0.25), q(-hw, y + drum * 0.25), q(-hw, y + drum * 0.82), q(hw, y + drum * 0.82)], dark); }
    cyl(P, F, x, z, r * 1.12, r * 1.12, y + drum, y + drum + 0.16, white, { seg: 16, top: true });
    const top = dome(Q, F, x, z, r, y + drum + 0.16, teal, { bulge: 0.07, tall: 1.06, seg: 18 });
    lathe(np, F, x, z, [[0.001, top - 0.1], [r * 0.07, top], [r * 0.045, top + r * 0.12], [r * 0.09, top + r * 0.2], [r * 0.03, top + r * 0.3], [0.001, top + r * 0.52]], gold, { seg: 8 });
    return top;
  };
  bulb((x0 + x1) / 2, (z0 + z1) / 2, 6.2, PAR - 0.5, 2.6);
  for (const [cx, cz] of [[x0 + 2.6, z0 + 2.6], [x1 - 2.6, z0 + 2.6], [x0 + 2.6, z1 - 2.6], [x1 - 2.6, z1 - 2.6]]) bulb(cx, cz, 1.7, PAR - 0.5, 1.5);

  // ---- 宣禮塔（正面右側）
  const mx = 20.5, mz = 7.6, MB = 2.2;
  for (const { G, w, side } of rectWalls(F, mx - MB, mx + MB, mz - MB, mz + MB)) {
    const k = side === 'front' ? 1 : side === 'back' ? 0.84 : 0.93, hole = [{ x0: w / 2 - 0.8, x1: w / 2 + 0.8, y0: side === 'left' ? 0.14 : 1.2, y1: 3.6, arch: true }];
    wall(P, G, 0, w, 0, 8.6, hole, white, { k, depth: 0.3, seg: 7 });
    panel(Q, G, hole[0].x0, hole[0].x1, hole[0].y0, 3.6, -0.3, null, side === 'left' ? wood : dark);
    band(P, G, -0.12, w + 0.12, 8.6, 0.2, 0.16, white, 'ftd', k);
  }
  fan(A, [F.p(mx - MB, 8.8, mz + MB), F.p(mx + MB, 8.8, mz + MB), F.p(mx + MB, 8.8, mz - MB), F.p(mx - MB, 8.8, mz - MB)], white);
  const ring = (y, r) => { cyl(P, F, mx, mz, r, r, y, y + 0.28, white, { seg: 8, top: true, bottom: true }); for (let i = 0; i < 8; i++) { const a = Math.PI * 2 * i / 8; cyl(np, F, mx + Math.cos(a) * (r - 0.1), mz + Math.sin(a) * (r - 0.1), 0.04, 0.04, y + 0.28, y + 1.15, white, { seg: 4, m: 0 }); }
    cyl(np, F, mx, mz, r - 0.06, r - 0.06, y + 1.1, y + 1.18, white, { seg: 8, m: 0 }); };
  cyl(P, F, mx, mz, 1.6, 1.42, 8.8, 18.5, white, { seg: 8, k0: 0.9 }); ring(18.5, 2.25);
  cyl(P, F, mx, mz, 1.36, 1.22, 18.78, 27, white, { seg: 8, k0: 0.9 }); ring(27, 2.0);
  cyl(P, F, mx, mz, 1.15, 1.15, 27.28, 30.2, white, { seg: 8 });
  for (let i = 0; i < 8; i++) { const a = Math.PI * 2 * (i + 0.5) / 8, c = Math.cos(a), s = Math.sin(a), R = 1.16 * Math.cos(Math.PI / 8) + 0.012, q = (u, yy) => F.p(mx + c * R - s * u, yy, mz + s * R + c * u); fan(np, [q(0.3, 27.8), q(-0.3, 27.8), q(-0.3, 29.7), q(0.3, 29.7)], dark); }
  cyl(P, F, mx, mz, 1.5, 1.5, 30.2, 30.42, white, { seg: 8, top: true, bottom: true });
  const mt = dome(Q, F, mx, mz, 1.3, 30.42, teal, { bulge: 0.1, tall: 1.25, seg: 12, rings: 7 });
  lathe(np, F, mx, mz, [[0.001, mt - 0.05], [0.1, mt], [0.06, mt + 0.5], [0.14, mt + 0.75], [0.04, mt + 1.1], [0.001, mt + 2.4]], gold, { seg: 6 });
  // 塔身上幾道青綠色的飾帶
  for (const y of [12.5, 22.5]) cyl(np, F, mx, mz, 1.56, 1.52, y, y + 0.5, tealD, { seg: 8, m: 0 });

  // ---- 碰撞：主殿、塔基
  site.solid(x0, x1, z0, z1);
  site.solid(mx - MB, mx + MB, mz - MB, mz + MB);
}
