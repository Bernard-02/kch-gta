// 華族歷史文物館（Chinese History Museum，1912，前身是華人法庭）：河濱草地上一棟粉紅色的平房——中間一塊比較高、兩邊各一翼比較矮，
// 平屋頂藏在女兒牆後面，牆角有小寶瓶。門窗兩旁是壁柱、上面一道白色弧形的山花；正面兩個門口的弧形雨披深深挑出來，牆上掛直的對聯。
// 參考：/home/claude/refs/landmarks/chinesemuseum_front.jpg（正面兩個門口、中間一塊黑底金字的直匾，照照片做）
import { C, paint, shade, wall, shutters, panel, cyl, hipRoof, band, steps, hood, fan, rectWalls } from '../lmkit.js';

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), L = site.K('parts'), Q = site.K('prop'), S = site.K('lsign'), n = site.N('prop'), nt = site.N('lwall');
  const pink = paint('#f0cfd0'), trim = paint('#e4ede0'), stone = C('#a39c92'), step = C('#b3aca2'), brown = C('#7a4a36'), dark = C('#2a2020'), red = C('#b3241f'), gold = C('#e2b040'), glass = C('#2c363a'), roofC = C('#a3a49f'), iron = C('#efece4');
  const PL = 0.7;                                   // 台基高
  const CW = 5.3, WW = 8.6;                         // 中央主體、兩翼外側的半寬
  const FZ = 9.3, WZ = 9.0, CB = -3.7, WB = -3.4, AB = -9.6, AW = 6.6; // 主體正面、兩翼正面、主體背面、兩翼背面、後棟背面、後棟半寬
  const TOP = 6.4, LOW = 4.8;                       // 女兒牆頂：主體、兩翼與後棟

  // 弧形山花：弦長 2a、拱高 h、挑出 pr；底下一道橫線腳，兩端坐在壁柱（或托座）上
  const pediment = (G, cx, y, a, h, pr) => {
    G.box(P, cx - a, cx + a, y, y + 0.13, 0, pr, trim, 'flrtd');
    const y0 = y + 0.13, t = 0.13, R = (a * a + h * h) / (2 * h), cy = y0 + h - R, a0 = Math.asin((R - h) / R), pts = [];
    for (let i = 0; i <= 8; i++) { const b = a0 + (Math.PI - 2 * a0) * i / 8; pts.push(G.p(cx + Math.cos(b) * (R - t * 0.5), cy + Math.sin(b) * (R - t * 0.5), pr - 0.05)); }
    fan(P, pts, trim, 0.86);
    hood(P, G, cx, cy, R - t, t, pr + 0.05, trim, { a0, a1: Math.PI - a0, seg: 9 });
  };
  // 壁柱：柱礎、柱身、柱頭
  const pilaster = (G, x0, x1, y0, y1, pr = 0.09, k = 1) => {
    G.box(P, x0, x1, y0 + 0.28, y1 - 0.2, 0, pr, trim, 'flr', 3, k);
    G.box(P, x0 - 0.04, x1 + 0.04, y0, y0 + 0.28, 0, pr + 0.05, trim, 'flrt', 3, k * 0.95);
    G.box(P, x0 - 0.04, x1 + 0.04, y1 - 0.2, y1 - 0.08, 0, pr + 0.04, trim, 'flrd', 3, k);
    G.box(nt, x0 - 0.07, x1 + 0.07, y1 - 0.08, y1, 0, pr + 0.08, trim, 'flrtd', 3, k);
  };
  // 白鐵欄杆（落地窗下半截）
  const grille = (G, x0, x1, y0, z) => {
    for (const y of [y0 + 0.06, y0 + 0.62, y0 + 0.86]) G.box(n, x0, x1, y, y + 0.03, z, z + 0.025, iron, 'ft', 0);
    const m = Math.round((x1 - x0) / 0.14); for (let i = 1; i < m; i++) { const x = x0 + (x1 - x0) * i / m; G.box(n, x - 0.011, x + 0.011, y0, y0 + 0.86, z, z + 0.02, iron, 'f', 0); }
  };
  // 百葉落地窗的裡面、兩旁壁柱、山花
  const doorway = (G, h, o = {}) => {
    const cx = (h.x0 + h.x1) / 2, w = (h.x1 - h.x0) / 2, k = o.k ?? 1;
    const s = h.y0 + 0.75; // 下半截實木板、上面百葉
    shutters(L, G, h.x0, h.x1, s, h.y1, -0.2, brown, o.n || 2, 1.1 * k);
    panel(Q, G, h.x0, h.x1, h.y0, s, -0.2, null, shade(brown, 0.5));
    for (let i = 0; i < (o.n || 2); i++) { const d = (h.x1 - h.x0) / (o.n || 2); G.box(n, h.x0 + d * i + 0.08, h.x0 + d * (i + 1) - 0.08, h.y0 + 0.1, s - 0.06, -0.2, -0.175, brown, 'flrt', 0, 0.8); }
    grille(G, h.x0, h.x1, h.y0, -0.06);
    G.box(nt, h.x0 - 0.1, h.x1 + 0.1, h.y0 - 0.1, h.y0, 0, 0.12, trim, 'flrtd');
    pilaster(G, h.x0 - 0.3, h.x0 - 0.04, PL, h.y1 + 0.12, 0.09, k); pilaster(G, h.x1 + 0.04, h.x1 + 0.3, PL, h.y1 + 0.12, 0.09, k);
    pediment(G, cx, h.y1 + 0.12, w + 0.42, 0.36, 0.2);
  };
  const hole = (cx, w, y0, y1) => ({ x0: cx - w / 2, x1: cx + w / 2, y0, y1 });

  // 台基：灰磚、通風口；上緣一道石板
  const plinth = (G, w, k = 1, skip = []) => {
    G.box(P, -0.08, w + 0.08, 0, PL - 0.12, 0, 0.08, stone, 'flr', 1.2, k); G.box(P, -0.12, w + 0.12, PL - 0.12, PL, 0, 0.13, shade(stone, 1.25), 'flrtd', 3, k);
    for (let x = 1.0; x < w - 0.4; x += 1.9) if (!skip.some((s) => Math.abs(x - s) < 1.7)) G.box(n, x - 0.17, x + 0.17, 0.26, 0.42, 0.03, 0.095, dark, 'f', 0);
    for (const y of [0.2, 0.39]) G.box(n, 0, w, y - 0.008, y + 0.008, 0.05, 0.093, shade(stone, 0.62), 'f', 0);
  };
  // 女兒牆 + 線腳 + 屋面（一整塊，四面都有）
  const crown = (x0, x1, z0, z1, y, top, f = 'fblrt') => {
    F.box(P, x0 - 0.06, x1 + 0.06, y - 0.34, y - 0.24, z0 - 0.06, z1 + 0.06, trim, 'fblrtd');
    for (const [a, b, p] of [[0, 0.1, 0.12], [0.1, 0.2, 0.22], [0.2, 0.28, 0.3]]) F.box(P, x0 - p, x1 + p, y + a, y + b, z0 - p, z1 + p, trim, 'fblrtd');
    const t = 0.24, a = y + 0.28, q = (u0, u1, v0, v1) => { F.box(P, u0, u1, a, top - 0.1, v0, v1, trim, 'fblr'); F.box(P, u0 - 0.05, u1 + 0.05, top - 0.1, top, v0 - 0.05, v1 + 0.05, trim, 'fblrtd'); };
    if (f.includes('f')) q(x0, x1, z1 - t, z1); if (f.includes('b')) q(x0, x1, z0, z0 + t);
    if (f.includes('l')) q(x0, x0 + t, z0 + t, z1 - t); if (f.includes('r')) q(x1 - t, x1, z0 + t, z1 - t);
    hipRoof(site.K('tile'), F, x0 + 0.3, x1 - 0.3, z0 + 0.3, z1 - 0.3, y + 0.3, 0.62, 0.2, roofC);
  };
  const urn = (x, z, y) => {
    F.box(P, x - 0.23, x + 0.23, y - 0.3, y + 0.24, z - 0.23, z + 0.23, trim, 'fblrt'); F.box(P, x - 0.29, x + 0.29, y + 0.24, y + 0.33, z - 0.29, z + 0.29, trim, 'fblrtd');
    for (const [r0, r1, a, b] of [[0.1, 0.1, 0.33, 0.4], [0.1, 0.21, 0.4, 0.5], [0.21, 0.21, 0.5, 0.6], [0.21, 0.08, 0.6, 0.72], [0.08, 0.12, 0.72, 0.8], [0.12, 0.02, 0.8, 0.95]]) cyl(P, F, x, z, r0, r1, y + a, y + b, trim, { seg: 8 });
  };

  // ---- 中央主體：正面兩個門口
  const CY = 5.55;
  for (const { G, w, side } of rectWalls(F, -CW, CW, CB, FZ)) {
    const k = side === 'front' ? 1 : side === 'back' ? 0.84 : 0.93;
    if (side !== 'front') { // 兩翼和後棟蓋住下半段，只剩上面露出來；兩翼比主體短的那一點也補到地上
      wall(P, G, 0, w, 4.0, CY, [], pink, { k });
      if (side !== 'back') { const a = side === 'right' ? 0 : w - (FZ - WZ), b = side === 'right' ? FZ - WZ : w; wall(P, G, a, b, PL, 4.0, [], pink, { k }); wall(P, G, a, b, 0, PL, [], stone, { k, m: 1.2 }); }
      for (const x of side === 'back' ? [0.4, w / 2, w - 0.4] : [0.4, w / 3, w * 2 / 3, w - 0.4]) G.box(P, x - 0.2, x + 0.2, 4.6, CY, 0, 0.07, trim, 'flr', 3, k);
      continue;
    }
    const cx = [2.6, w - 2.6], ds = cx.map((c) => hole(c, 1.7, PL, 3.4));
    wall(P, G, 0, w, PL, CY, ds, pink, { k, depth: 0.45 });
    plinth(G, w, k, cx);
    for (const [a, b] of [[0, 0.32], [0.46, 0.66], [w - 0.66, w - 0.46], [w - 0.32, w], [w / 2 - 0.34, w / 2 + 0.34]]) pilaster(G, a, b, PL, CY - 0.3);
    for (const d of ds) {
      const c = (d.x0 + d.x1) / 2, m = 2.75; // 門：紅框玻璃、門楣上一塊字牌
      panel(Q, G, d.x0, d.x1, d.y0, d.y1, -0.44, null, glass);
      for (const x of [d.x0, d.x0 + 0.36, d.x1 - 0.43, d.x1 - 0.07]) G.box(Q, x, x + 0.07, d.y0, d.y1, -0.44, -0.38, red, 'flr', 0);
      for (const y of [d.y0, m, d.y1 - 0.07]) G.box(Q, d.x0, d.x1, y, y + 0.07, -0.44, -0.375, red, 'ftd', 0);
      G.box(Q, c - 0.02, c + 0.02, d.y0, m, -0.44, -0.4, dark, 'flr', 0);
      for (const s of [-1, 1]) G.box(n, c + s * 0.1 - 0.02, c + s * 0.1 + 0.02, 1.4, 2.2, -0.4, -0.36, iron, 'flr', 0);
      G.box(Q, d.x0 + 0.1, d.x1 - 0.1, m + 0.12, d.y1 - 0.12, -0.42, -0.36, C('#3a1f1a'), 'fltrd', 0);
      pilaster(G, d.x0 - 0.36, d.x0 - 0.05, PL, 3.62, 0.12); pilaster(G, d.x1 + 0.05, d.x1 + 0.36, PL, 3.62, 0.12);
      for (const x of [d.x0 - 0.3, d.x1 + 0.12]) { // 托座：上面挑出去、下面收回牆上
        const x2 = x + 0.18, y0 = 3.02, y1 = 3.62, z = 0.74, z0 = 0.12;
        const A = (u, y, zz) => G.p(u, y, zz);
        fan(P, [A(x, y1 - 0.12, z), A(x2, y1 - 0.12, z), A(x2, y1, z), A(x, y1, z)], trim);
        fan(P, [A(x, y0, z0), A(x2, y0, z0), A(x2, y1 - 0.12, z), A(x, y1 - 0.12, z)], trim, 0.7);
        fan(P, [A(x2, y0, z0), A(x2, y1, z0), A(x2, y1, z), A(x2, y1 - 0.12, z)].reverse(), trim, 0.85);
        fan(P, [A(x, y0, z0), A(x, y1, z0), A(x, y1, z), A(x, y1 - 0.12, z)], trim, 0.85);
      }
      pediment(G, c, 3.62, 1.36, 0.62, 0.85);
      // 台階（整塊擋住，人不上去）和兩邊的扶手
      const X = c - w / 2; steps(P, F, X - 1.15, X + 1.15, FZ + 0.08, PL - 0.02, 4, 0.17, 0.31, step);
      for (const s of [-1, 1]) for (const [zz, y] of [[0.25, 0.6], [1.15, 0.12]]) F.box(n, X + s * 1.1 - 0.02, X + s * 1.1 + 0.02, y, y + 0.92, FZ + zz - 0.02, FZ + zz + 0.02, dark, 'fblrt', 0);
      for (const s of [-1, 1]) { const x = X + s * 1.1, a = [FZ + 0.23, 1.5], b = [FZ + 1.17, 1.02]; for (const f of [0, -0.4]) site.N('awn').quad(F.p(x, a[1] + f, a[0]), F.p(x, b[1] + f, b[0]), F.p(x, b[1] + f + 0.05, b[0]), F.p(x, a[1] + f + 0.05, a[0]), null, dark); }
    }
    // 直的匾和對聯
    const col = (cx2, y0, y1, bg, uv) => { G.box(Q, cx2 - 0.21, cx2 + 0.21, y0, y1, 0, 0.17, bg, 'flrtd', 0); panel(S, G, cx2 - 0.19, cx2 + 0.19, y0 + 0.03, y1 - 0.03, 0.185, uv); };
    const name = kit.art(44, 252, (g, W, H) => { g.fillStyle = '#1b2521'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8bd55'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 30px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", serif'; [...'華族歷史文物館'].forEach((s, i) => g.fillText(s, W / 2, H * (i + 0.5) / 7)); });
    const verse = kit.art(44, 252, (g, W, H) => { g.fillStyle = '#b3241f'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8bd55'; for (let i = 0; i < 9; i++) { const y = H * (i + 0.5) / 9, q = (i * 5) % 4, X = W / 2; g.fillRect(X - 9, y - 7 + q, 18, 2.4); g.fillRect(X - 6 + q, y + 1, 13 - q, 2.2); g.fillRect(X - 10, y + 7 - (q >> 1), 20, 2.4); g.fillRect(X - 1.2 + (q - 1.5) * 2, y - 11, 2.6, 21); g.fillRect(X - 8 + q, y + 1, 2.2, 8); if (q > 1) g.fillRect(X + 5, y - 5, 2.2, 13); } });
    col(w / 2, 1.75, 4.05, C('#1b2521'), name); col(0.56, 1.55, 4.15, red, verse); col(w - 0.56, 1.55, 4.15, red, verse);
    G.box(Q, w / 2 - 1.64, w / 2 + 1.64, 4.6, 5.08, 0, 0.17, C('#3a2a22'), 'flrtd', 0);
    panel(S, G, w / 2 - 1.6, w / 2 + 1.6, 4.64, 5.04, 0.185, kit.label('CHINESE HISTORY MUSEUM', { w: 3.2, h: 0.4, bg: '#f4f1e8', fg: '#3a2a22', font: 'serif', px: 120 }));
  }
  crown(-CW, CW, CB, FZ, CY, TOP);
  for (const x of [-CW + 0.2, CW - 0.2]) for (const z of [CB + 0.2, FZ - 0.2]) urn(x, z, TOP);

  // ---- 兩翼和後棟：高度一樣、做法一樣
  const LY = 4.1, low = (G, w, k, ops, pil) => {
    const hs = ops.map(([c, ww]) => hole(c, ww, PL + 0.08, 3.2));
    wall(P, G, 0, w, PL, LY, hs, pink, { k, depth: 0.22 }); plinth(G, w, k);
    hs.forEach((h, i) => doorway(G, h, { k, n: ops[i][1] > 1.5 ? 4 : 2 }));
    for (const [a, b] of pil) pilaster(G, a, b, PL, LY - 0.32, 0.1, k);
  };
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -WW : CW, x1 = s < 0 ? -CW : WW, out = s < 0 ? 'left' : 'right';
    for (const { G, w, side } of rectWalls(F, x0, x1, WB, WZ)) {
      if (side === 'front') low(G, w, 1, [[w / 2, 1.05]], s < 0 ? [[0, 0.3], [0.42, 0.6]] : [[w - 0.3, w], [w - 0.6, w - 0.42]]);
      else if (side === 'back') { wall(P, G, 0, w, PL, LY, [], pink, { k: 0.84 }); plinth(G, w, 0.84); const e = s < 0 ? w - 0.3 : 0; pilaster(G, e, e + 0.3, PL, LY - 0.32, 0.1, 0.84); }
      else if (side === out) low(G, w, 0.93, [[2.0, 1.15], [w / 2, 1.9], [w - 2.0, 1.15]], [[0, 0.3], [0.42, 0.6], [3.55, 3.85], [w - 3.85, w - 3.55], [w - 0.6, w - 0.42], [w - 0.3, w]]);
    }
    crown(x0, x1, WB, WZ, LY, LOW, 'fb' + (s < 0 ? 'l' : 'r'));
  }
  for (const { G, w, side } of rectWalls(F, -AW, AW, AB, WB)) {
    if (side === 'back') low(G, w, 0.84, [2.1, 5.1, w - 5.1, w - 2.1].map((c) => [c, 1.15]), [[0, 0.3], [0.42, 0.6], [w / 2 - 0.2, w / 2 + 0.2], [w - 0.6, w - 0.42], [w - 0.3, w]]);
    else if (side !== 'front') low(G, w, 0.93, [[w / 2, 1.15]], [[0, 0.3], [w - 0.3, w]]);
  }
  crown(-AW, AW, AB, WB + 0.02, LY, LOW, 'blr');

  // ---- 碰撞：整棟實心，台階也擋
  site.solid(-WW, WW, WB, WZ + 0.15);
  site.solid(-AW, AW, AB, WB);
  site.solid(-CW, CW, WZ, FZ + 0.1);
  for (const x of [-(CW - 2.6), CW - 2.6]) site.solid(x - 1.2, x + 1.2, FZ, FZ + 1.33);
}
