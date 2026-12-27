// 方塔（Kuching Square Tower，1879）：河邊一座白色的小碉堡——兩層樓的方塊，牆頂一圈城垛，正面左角一座比較高的角塔。
// 樓上三扇褐色百葉窗、每扇上面一道彎彎的窗楣；樓下正中是拱門，兩旁各一個窄窄的拱形小窗；牆上有十字形的箭孔。
// 參考：/home/claude/refs/landmarks/squaretower_search.jpg
import { C, LIME, shade, wall, row, shutters, panel, hood, crenels, band, rectWalls, cyl, disc } from '../lmkit.js';

export default function build(site, kit) {
  const F = site.F, W = site.W, D = site.D;
  const P = site.K('lwall'), T = P, L = site.K('parts'), Q = site.K('prop'), n = site.N('prop'), nt = site.N('lwall');
  const white = LIME, base = C('#d4d0c6'), brown = C('#8a4f33'), dark = C('#221d19'), red = C('#b3261e'), gold = C('#e0a11b');
  const H1 = 4.0, H = 8.0, PAR = 8.75;        // 二樓地板、牆頂線腳、女兒牆頂
  const TW = 3.5, TH = 12.6;                   // 角塔的寬、高
  // 主體：角塔佔掉左前角，主體比場地略縮一點
  const x0 = -W / 2 + 1.1, x1 = W / 2, z0 = -D / 2, z1 = D / 2 - 0.7;
  const tx0 = -W / 2, tx1 = tx0 + TW, tz1 = D / 2, tz0 = tz1 - TW;

  // 十字形的箭孔（深色的細縫）
  const slit = (G, x, y, s = 1) => { G.box(n, x - 0.05 * s, x + 0.05 * s, y - 0.45 * s, y + 0.45 * s, -0.02, 0.012, dark, 'f', 0); G.box(n, x - 0.26 * s, x + 0.26 * s, y + 0.02 * s, y + 0.12 * s, -0.02, 0.012, dark, 'f', 0); };
  // 牆頂：一道線腳、一排小方塊（托座）、城垛
  const top = (G, w, y, k = 1) => {
    band(T, G, -0.06, w + 0.06, y - 0.16, 0.16, 0.1, white, 'ftd', k);
    for (let x = 0.3; x < w - 0.3; x += 0.62) G.box(nt, x, x + 0.3, y + 0.06, y + 0.34, 0, 0.05, white, 'flrtd', 0, k * 0.97);
    crenels(P, G, 0, w, y + 0.75, white, { w: 0.62, gap: 0.5, h: 0.6, t: 0.34, corner: true });
  };

  // ---- 主體四面牆
  for (const { G, w, side } of rectWalls(F, x0, x1, z0, z1)) {
    const k = side === 'front' ? 1 : side === 'back' ? 0.82 : 0.92, front = side === 'front';
    // 正面：角塔擋掉最左邊那一段，窗戶排在剩下的寬度裡
    const a = front ? TW - 1.1 + 0.25 : 0.2, up = row(a, w - 0.2, { n: 3, w: 1.25, y0: 4.95, y1: 6.45 });
    const down = front
      ? [{ x0: up[1].cx - 0.85, x1: up[1].cx + 0.85, y0: 0.18, y1: 2.9, arch: true, door: true }, ...[up[0].cx, up[2].cx].map((cx) => ({ x0: cx - 0.26, x1: cx + 0.26, y0: 1.5, y1: 2.9, arch: true }))]
      : up.map((u) => ({ x0: u.cx - 0.26, x1: u.cx + 0.26, y0: 1.5, y1: 2.9, arch: true }));
    wall(P, G, 0, w, 0.5, H1, down, white, { k, depth: 0.22 });
    wall(P, G, 0, w, H1, PAR, up, white, { k, depth: 0.2 });
    G.box(P, 0, w, 0, 0.5, 0, 0.07, base, 'ft', 3, k);                      // 牆腳
    band(T, G, 0, w, H1 - 0.08, 0.16, 0.07, white, 'ftd', k);              // 樓層之間的腰線
    for (const h of down) {
      if (h.door) { shutters(L, G, h.x0, h.x1, h.y0, h.y1 - 0.85, -0.2, brown, 2, 0.95); panel(Q, G, h.x0, h.x1, h.y1 - 0.85, h.y1, -0.2, null, shade(brown, 0.55)); G.box(P, h.x0 - 0.25, h.x1 + 0.25, 0, 0.18, 0, 0.5, base, 'flrt'); }
      else panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.2, null, dark);
      hood(nt, G, (h.x0 + h.x1) / 2, h.y1 - (h.x1 - h.x0) / 2, (h.x1 - h.x0) / 2 + 0.02, 0.1, 0.05, white);
    }
    for (const u of up) {
      shutters(L, G, u.x0, u.x1, u.y0, u.y1, -0.18, brown, 2, 0.95);
      G.box(nt, u.x0 - 0.1, u.x1 + 0.1, u.y0 - 0.1, u.y0, 0, 0.08, white, 'flrtd', 0);                          // 窗台
      hood(T, G, u.cx, u.y1 - 0.42, 1.0, 0.13, 0.07, white, { a0: Math.PI * 0.2, a1: Math.PI * 0.8, seg: 6 });   // 彎彎的窗楣
      disc(n, G, u.cx, u.y1 + 0.34, 0.11, 0.02, red, { seg: 8 }); disc(n, G, u.cx, u.y1 + 0.34, 0.05, 0.03, gold, { seg: 6 });
    }
    for (let i = 0; i < up.length - 1; i++) slit(G, (up[i].cx + up[i + 1].cx) / 2, 6.0, 0.8);
    top(G, w, H, k);
  }
  site.K('awn').quad(F.p(x0, PAR - 0.4, z1), F.p(x1, PAR - 0.4, z1), F.p(x1, PAR - 0.4, z0), F.p(x0, PAR - 0.4, z0), null, C('#8f8f8a')); // 屋頂平台

  // ---- 角塔
  for (const { G, w, side } of rectWalls(F, tx0, tx1, tz0, tz1)) {
    const k = side === 'front' ? 1 : side === 'back' ? 0.82 : 0.92;
    const hole = side === 'front' || side === 'left' ? [{ x0: w / 2 - 0.28, x1: w / 2 + 0.28, y0: 9.6, y1: 10.9, arch: true }] : [];
    wall(P, G, 0, w, 0.5, TH + 0.75, hole, white, { k, depth: 0.2 });
    G.box(P, 0, w, 0, 0.5, 0, 0.07, base, 'ft', 3, k);
    for (const h of hole) { panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.18, null, dark); hood(nt, G, w / 2, h.y1 - 0.28, 0.3, 0.1, 0.05, white); }
    if (side === 'front' || side === 'left') { slit(G, w / 2, 3.0); slit(G, w / 2, 6.6); }
    band(T, G, -0.05, w + 0.05, H + 0.6, 0.14, 0.07, white, 'ftd', k);
    top(G, w, TH, k);
  }
  site.K('awn').quad(F.p(tx0, TH + 0.35, tz1), F.p(tx1, TH + 0.35, tz1), F.p(tx1, TH + 0.35, tz0), F.p(tx0, TH + 0.35, tz0), null, C('#8f8f8a'));
  // 旗桿
  cyl(Q, F, (tx0 + tx1) / 2, (tz0 + tz1) / 2, 0.05, 0.035, TH + 0.35, TH + 5.2, C('#e9e7df'), { seg: 6, m: 0 });
  cyl(Q, F, (tx0 + tx1) / 2, (tz0 + tz1) / 2, 0.09, 0.09, TH + 5.2, TH + 5.36, gold, { seg: 6, m: 0, top: true });

  // ---- 碰撞：整棟實心
  site.solid(x0, x1, z0, z1);
  site.solid(tx0, tx1, tz0, tz1);
}
