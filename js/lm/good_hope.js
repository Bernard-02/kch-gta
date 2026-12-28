// CORNER OF GOOD HOPE：Jalan Bukit Mata 開下來、大伯公廟對面路口正前方那一棟三層平頂樓（建築 #3028，從 #89520 切出來的轉角）。
// 使用者給的街景（2015-08）是發黑的白牆、補習班的招牌；2024-09 重新刷成黃色、左上角一道紅一道黑的斜色塊。兩種都做，最上面的 LOOK 切換。
//   長的那一面（朝東南，看得到招牌的）由左到右：素牆＋每層兩扇窄高窗 → 六格窗（上面一排小氣窗、中間水泥遮陽板、直鰭片）→ 素牆 → 轉角大柱。
//   一樓：左邊素牆和一條高窗、前面靠著鐵皮棚；右邊三分之二是 BORMAS 的招牌帶、貼滿海報的櫥窗；最右邊是騎樓，沿大馬路（短的那一面）接到隔壁店屋的騎樓。
// 參考（只當參考）：/home/claude/refs/v33/user_tpk_side.png（驗收）、bm5.jpg（窗的排法、比例）。推測的：朝大馬路那一面的窗和字（照片只看得到一條邊）、左側牆、屋頂上的水塔。
// 真的大約 20 公尺長，地圖外框是 16.3 公尺，所以橫向照比例縮、樓高不縮。海報、招牌的圖案是自己畫的。
import { C, paint, shade, wall, panel, cyl, fan, rod } from '../lmkit.js';
import { tools } from './atmosferah.js';
import { STROKES } from './busasia_row.js';

const LOOK = 'yellow';   // 'white' = 2015 年的白牆；'yellow' = 2024～2026 年的黃牆＋左上角紅、黑斜色塊（使用者 2026-12-28：「好望角應該是要黃色的，以最新的爲主好了」）

// 補上 STROKES 沒有的字母（同一種格子：高 10、y 向上）
const GLYPH = { ...STROKES,
  C: { w: 6, s: [[6, 8, 4.4, 10], [4.4, 10, 1.6, 10], [1.6, 10, 0, 8.2], [0, 8.2, 0, 1.8], [0, 1.8, 1.6, 0], [1.6, 0, 4.4, 0], [4.4, 0, 6, 2]] },
  R: { w: 6, s: [[0, 0, 0, 10], [0, 10, 4.6, 10], [4.6, 10, 6, 8.6], [6, 8.6, 6, 6.2], [6, 6.2, 4.6, 4.8], [4.6, 4.8, 0, 4.8], [3.2, 4.8, 6, 0]] },
  D: { w: 6, s: [[0, 0, 0, 10], [0, 10, 4.2, 10], [4.2, 10, 6, 8.2], [6, 8.2, 6, 1.8], [6, 1.8, 4.2, 0], [4.2, 0, 0, 0]] },
  B: { w: 6, s: [[0, 0, 0, 10], [0, 10, 4.5, 10], [4.5, 10, 5.7, 8.8], [5.7, 8.8, 5.7, 6.3], [5.7, 6.3, 4.6, 5.1], [0, 5.1, 4.6, 5.1], [4.6, 5.1, 6, 3.9], [6, 3.9, 6, 1.3], [6, 1.3, 4.6, 0], [4.6, 0, 0, 0]] },
  F: { w: 5, s: [[0, 0, 0, 10], [0, 10, 5, 10], [0, 5, 4.3, 5]] },
};

export default function build(site, kit) {
  const Y = LOOK === 'yellow', t = tools(site, 73), { W, Q, GL, S, A, FT, nq, na, rnd, ed, cross, flat, win, acu, board } = t, nw = t.nw;
  const from = [W, nw].map((B) => B.u.length);                                             // 最後把乾淨牆面的貼圖拉平（不要大理石紋）
  // 發黑的水痕：上緣黑，往下一道長、一道短地淡掉（下緣就是牆的顏色，看不到邊）。len 最長流多長、dk 最黑多黑
  const grime = (H, x0, x1, y1, len, z, c, dk, step = 0.24, often = 0.3) => {
    const n = Math.max(2, Math.round((x1 - x0) / step)), g = (x1 - x0) / n, v = Array.from({ length: n + 1 }, () => { const L = len * (rnd() < often ? 0.5 + 0.5 * rnd() : 0.1 + 0.16 * rnd()), k = dk + (1 - dk) * 0.6 * rnd(); return [k, 1 - (1 - k) * 0.42, y1 - L * 0.4, y1 - L]; });
    for (let i = 0; i < n; i++) { const a = x0 + g * i, e = a + g, p = v[i], q = v[i + 1]; fan(W, [H.p(a, p[2], z), H.p(e, q[2], z), H.p(e, y1, z), H.p(a, y1, z)], c, [p[1], q[1], q[0], p[0]]); fan(W, [H.p(a, p[3], z), H.p(e, q[3], z), H.p(e, q[2], z), H.p(a, p[2], z)], c, [1, 1, q[1], p[1]]); }
  };
  // ---- 平面：四道牆線（資料座標）。後面往隔壁多伸 5 公分、左邊 3 公分，跟隔壁店屋之間才沒有縫
  const V = [[-102.7, -263.9], [-89.8, -254.0], [-95.7, -245.7], [-108.5, -255.6]], r0 = V.map((p, i) => ed(p, V[(i + 1) % 4])), OUT = [0, 0, 0.05, 0.03];
  const ring = (d) => r0.map((e, i) => cross(r0[(i + 3) % 4], OUT[(i + 3) % 4] - d, e, OUT[i] - d));   // 往內縮 d 的四個角
  const P0 = ring(0), [f, s, b, l] = P0.map((p, i) => ed(p, P0[(i + 1) % 4])), G = f.G, SG = s.G;       // f 正面（朝路口）、s 朝大馬路、b 後面、l 左邊
  const w = f.w, sw = s.w;
  // ---- 高度、位置（正面的 x 由左到右）
  const FL = 0.14, S0 = 2.75, S1 = 3.62, B0 = 9.5, TOP = 11.2, RF = 10.55, HC = 2.86;                    // 騎樓地板、招牌底／頂、女兒牆底／頂、屋頂、騎樓天花板
  const X0 = 3.3, X1 = 12.7, bay = (X1 - X0) / 6, XS = X0 + bay * 2, XC = w - 0.52, ZW = -0.34, AD = 3.36;   // 窗格左緣／右緣、招牌左緣、轉角柱、窗牆往後退、騎樓深
  const W2 = [4.12, 5.27], T2 = [5.64, 5.96], W3 = [7.48, 8.63], T3 = [9.03, 9.32], LG = 6.24;           // 二樓窗、氣窗，三樓窗、氣窗，樓板遮陽板
  // ---- 顏色
  const wal = Y ? paint('#e6cd96', 1.3) : paint('#e2e1d9', 1.4), rear = Y ? paint('#d8c395', 1.2) : paint('#dad8ce', 1.36), ledge = Y ? paint('#dcc088', 1.22) : paint('#cfccc0', 1.3), red = paint('#c2504f', 1.15), blk = paint('#2b2b2e', 1.0);
  const inkC = Y ? C('#3c2723') : C('#2b2e36'), sgn = Y ? paint('#a09a7a', 1.15) : paint('#9c7466', 1.05), gold = Y ? shade(C('#ecdca0'), 1.4) : shade(C('#e2b132'), 1.35), pane = C('#2a3135'), alu = Y ? C('#6a6a62') : C('#cfd3d1'), dark = C('#1f1d1c'), pipe = C('#b9b6aa'), rust = C('#7a4a30');

  // ================================================================ 正面跟馬路同一平面的部分：左邊素牆、最上面的字帶（黃色版的斜色塊也切在這裡）
  const cut = (p, c, up) => { const g = (q) => (q[1] - c - 1.25 * q[0]) * (up ? 1 : -1), o = []; p.forEach((a, i) => { const e = p[(i + 1) % p.length], u = g(a), v = g(e); if (u >= 0) o.push(a); if (u * v < 0) o.push([a[0] + (e[0] - a[0]) * u / (u - v), a[1] + (e[1] - a[1]) * u / (u - v)]); }); return o; };
  const K1 = 8.5, K2 = 5.4, paintAt = (x, y) => (!Y ? wal : y > K1 + 1.25 * x ? blk : y > K2 + 1.25 * x ? red : wal);   // 兩條平行的斜線：上面黑、中間紅
  const put = (x0, x1, y0, y1) => { const q = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], out = (p, c) => { if (p.length > 2) fan(W, p.map(([x, y]) => G.p(x, y, 0)), c, 1, p.map(([x, y]) => [x / 3, y / 3])); };
    if (!Y) return out(q, wal); out(cut(q, K1, true), blk); out(cut(cut(q, K1, false), K2, true), red); out(cut(q, K2, false), wal); };
  { const nar = [[1.12, 1.96], [2.18, 3.02]], ys = [[T2[0] - 0.04, T2[1] + 0.04], [T3[0] - 0.04, T3[1] + 0.04]]; let y = -0.5;
    for (const [a, c] of ys) { put(0, X0, y, a); put(0, nar[0][0], a, c); put(nar[0][1], nar[1][0], a, c); put(nar[1][1], X0, a, c); y = c;
      for (const [p, q] of nar) { const k = shade(paintAt(p, a), 0.75); fan(W, [G.p(p, a, 0), G.p(q, a, 0), G.p(q, a, -0.12), G.p(p, a, -0.12)], k); fan(W, [G.p(p, c, -0.12), G.p(q, c, -0.12), G.p(q, c, 0), G.p(p, c, 0)], k, 0.7); G.box(W, p - 0.001, p, a, c, -0.12, 0, k, 'r'); G.box(W, q, q + 0.001, a, c, -0.12, 0, k, 'l'); win(G, p, q, a, c, -0.11, pane, 2, 0, alu, 0.045); G.box(nw, p - 0.07, q + 0.07, a - 0.07, a, 0, 0.07, shade(paintAt(p, a), 0.92), 'flrtd'); if (!Y) grime(G, p - 0.05, q + 0.05, a - 0.07, 1.8, 0.013, wal, 0.4, 0.2, 0.4); } }
    put(0, X0, y, B0); put(0, w, B0, TOP); }
  G.box(W, X0 - 0.2, X0, -0.5, B0, ZW, 0, wal, 'r'); G.box(W, X0, w - 0.3, B0, B0 + 0.1, ZW, 0, wal, 'd');       // 退進去的那一塊的左側壁、字帶底
  if (!Y) { grime(G, 0.04, w - 0.04, TOP - 0.06, 1.64, 0.013, wal, 0.06, 0.25, 0.34); }
  else grime(G, 4.8, w - 0.04, TOP - 0.06, 0.8, 0.013, wal, 0.6, 0.4);
  { const x = X0 + bay * 4; fan(W, [G.p(x - 0.05, B0, 0.018), G.p(x + 0.07, B0, 0.018), G.p(x + 0.06, TOP, 0.018), G.p(x - 0.06, TOP, 0.018)], shade(wal, 0.5), [0.9, 0.9, 0.55, 0.5]); }   // 字帶中間那條發黑的水痕

  // ================================================================ 立體字
  // 寬度照 x0..x1 塞滿：字寬縮放、筆劃粗 th 固定。side：畫不畫側面
  const word = (H, txt, x0, x1, y0, h, th, z0, z1, col, side = true, gap = 0.1, sp = 0.44) => {
    const cs = [...txt], n = cs.filter((c) => c !== ' ').length, W0 = cs.reduce((a, c) => a + (c === ' ' ? 0 : GLYPH[c].w), 0), air = cs.reduce((a, c, i) => a + (c === ' ' ? sp : i < cs.length - 1 && cs[i + 1] !== ' ' ? gap : 0), 0), u = (x1 - x0 - n * th - air) / W0, v = (h - th) / 10; let x = x0;
    cs.forEach((c, i) => { if (c === ' ') { x += sp; return; } const cc = typeof col === 'function' ? col(i) : col;
      const st = GLYPH[c].s.map(([ax, ay, bx, by]) => [x + th / 2 + ax * u, y0 + th / 2 + ay * v, x + th / 2 + bx * u, y0 + th / 2 + by * v]);
      // 每一頭多伸多少（筆劃粗的一半的倍數）：接到別筆的照轉角伸到剛好成尖角；沒接到的、折得很尖的，直橫的筆劃伸滿（字才一樣高），斜的只伸一點
      const ext = (k, px, py, dx, dy) => { const lone = Math.abs(dx * dy) < 1e-6 ? 1 : 0.45; let e = -1; st.forEach((o, m) => { if (m === k) return; for (const [qx, qy, rx, ry] of [[o[0], o[1], o[2], o[3]], [o[2], o[3], o[0], o[1]]]) if (Math.hypot(qx - px, qy - py) < 1e-3) { const l = Math.hypot(rx - qx, ry - qy), co = ((rx - qx) * dx + (ry - qy) * dy) / l; e = Math.max(e, co < -0.2 ? lone : Math.sqrt((1 - co) / (1 + co))); } }); return e < 0 ? lone : e; };
      for (const [k, [ax, ay, bx, by]] of st.entries()) { const L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L, dx = ux * th / 2, dy = uy * th / 2, ea = ext(k, ax, ay, -ux, -uy), eb = ext(k, bx, by, ux, uy);
        const q = [[ax - dx * ea + dy, ay - dy * ea - dx], [bx + dx * eb + dy, by + dy * eb - dx], [bx + dx * eb - dy, by + dy * eb + dx], [ax - dx * ea - dy, ay - dy * ea + dx]];
        fan(Q, q.map((p) => H.p(p[0], p[1], z1)), cc); if (side) q.forEach((p, m) => { const r = q[(m + 1) % 4]; fan(nq, [H.p(...p, z0), H.p(...r, z0), H.p(...r, z1), H.p(...p, z1)], cc, 0.55); }); }
      x += GLYPH[c].w * u + th + (cs[i + 1] === ' ' ? 0 : gap); });
  };
  word(G, 'CORNER OF GOOD HOPE', 4.6, 14.35, 9.95, 0.68, 0.162, 0.03, 0.13, (i) => (i || Y ? inkC : C('#8f8f8a')));   // 2015 年第一個 C 的漆已經掉光、剩灰色
  word(SG, 'CORNER OF', 2.5, 7.7, 10.4, 0.58, 0.135, 0.03, 0.09, inkC, false); word(SG, 'GOOD HOPE', 2.5, 7.7, 9.66, 0.58, 0.135, 0.03, 0.09, inkC, false);

  // ================================================================ 窗格：四條橫的牆（窗、氣窗、窗、氣窗）＋遮陽板＋直鰭片。正面六格；朝大馬路兩段各兩格
  const grid = (H, x0, x1, n, zw, first, o = {}) => {
    const g = (x1 - x0) / n, hw = g / 2 - 0.15, cs = Array.from({ length: n }, (_, i) => x0 + g * (i + 0.5));
    for (const [a, c, h, m] of [[2.9, 5.45, W2, 2], [5.45, LG, T2, 2], [LG, 8.82, W3, 2], [8.82, B0, T3, 2]]) {
      const hs = cs.map((x) => ({ x0: x - hw, x1: x + hw, y0: h[0], y1: h[1] })); wall(W, H, x0, x1, a, c, hs, wal, { z: zw, depth: 0.12, k: 0.97 });
      for (const q of hs) win(H, q.x0, q.x1, q.y0, q.y1, zw - 0.11, rnd() < 0.25 ? C('#4a4f4e') : pane, m, 0, alu, 0.045);
    }
    for (const y of [5.42, 8.79]) H.box(W, x0, x1, y, y + 0.08, zw, -0.05, ledge, 'ftd', 3, 0.96);                  // 窗和氣窗中間的水泥遮陽板
    H.box(W, x0, x1, LG, LG + 0.11, zw, 0.1, ledge, 'flrtd'); H.box(nw, x0, x1, W3[0] - 0.1, W3[0] - 0.02, zw, zw + 0.07, ledge, 'ftd');
    for (let i = first; i <= n - (o.last ?? 0); i++) { const x = x0 + g * i, d = o.wide && i === n ? 0.12 : 0.065; H.box(W, x - d, x + d, 2.9, B0, zw, -0.02, wal, 'flr'); }
    if (!Y) { grime(H, x0 + 0.05, x1 - 0.05, W3[0] - 0.11, 1.05, zw + 0.013, wal, 0.3, 0.32); grime(H, x0 + 0.05, x1 - 0.05, W2[0] - 0.02, 0.5, zw + 0.013, wal, 0.36, 0.36); H.box(nw, x0, x1, LG - 0.035, LG, 0.02, 0.085, shade(wal, 0.35), 'fd'); }
  };
  grid(G, X0, X1, 6, ZW, 1, { wide: true });
  wall(W, G, X1, XC, 2.9, B0, [], wal, { z: ZW, k: 0.97 }); if (!Y) grime(G, X1 + 0.13, XC, B0 - 0.01, 3.4, ZW + 0.013, wal, 0.36);
  // ---- 朝大馬路的那一面
  const sc = [0.5, 4.9, 5.3, sw - 0.44];
  SG.box(W, 0, sw, B0, TOP, -0.3, 0, wal, 'fd'); grid(SG, sc[0], sc[1], 2, -0.3, 1, { last: 1 }); grid(SG, sc[2], sc[3], 2, -0.3, 1, { last: 1 });
  grime(SG, 0.04, sw - 0.04, TOP - 0.06, Y ? 0.8 : 1.5, 0.013, wal, Y ? 0.6 : 0.12, Y ? 0.4 : 0.26);
  // 柱子：轉角的大柱、中間、跟隔壁交界。從騎樓地板到字帶底
  { const cp = [f.at(XC, 0), P0[1], s.at(0.5, 0), cross(ed(f.at(XC, 0), f.at(XC, -1)), 0, ed(s.at(0.5, 0), s.at(0.5, -1)), 0)]; cp.forEach((p, i) => { const e = ed(p, cp[(i + 1) % 4]); wall(W, e.G, 0, e.w, FL, B0, [], wal); });
    SG.box(W, sc[1], sc[2], FL, B0, -0.42, 0, wal, 'fblr'); SG.box(W, sc[3], sw, FL, B0, -0.42, 0, wal, 'fblr');
    for (const [a, c] of [[0, 0.52], [sc[1], sc[2]], [sc[3], sw]]) { SG.box(nw, a - 0.02, c + 0.02, FL, 0.5, -0.44, 0.02, shade(wal, 0.62), 'fblr'); site.solid(a, c, -0.44, 0, undefined, undefined, SG); } G.box(nw, XC - 0.02, w, FL, 0.5, -0.1, 0.021, shade(wal, 0.62), 'fl');
    if (!Y) grime(G, XC + 0.02, w - 0.02, B0 - 0.01, 2.2, 0.013, wal, 0.42, 0.16); }

  // ================================================================ 招牌帶：棕底、BORMAS 金字；繞過轉角
  { const z = 0.07, bx = (H, a, c, zb, fs) => H.box(W, a, c, S0, S1, zb, z, sgn, fs); bx(G, XS, w + z, -0.42, 'fltdb'); bx(SG, -z, sw, -0.4, 'frtdb');   // 側面的背面比柱子淺 2 公分，不跟柱子背面疊在同一個平面
    for (const [H, a, c] of [[G, XS, w + z], [SG, -z, sw]]) for (const y of [S0, S1 - 0.06]) H.box(nw, a, c, y, y + 0.06, z, z + 0.02, shade(sgn, 0.72), 'ftd');
    word(G, 'BORMAS', Y ? 10.4 : 10.05, Y ? 14.1 : 13.15, S0 + 0.12, Y ? 0.66 : 0.58, 0.14, z + 0.01, z + 0.08, gold, true, 0.1); if (Y) word(G, 'KEDAI FOTOSTAT', 7.7, 10.1, S0 + 0.32, 0.25, 0.055, z + 0.01, z + 0.02, gold, false, 0.05, 0.16); word(SG, 'BORMAS', 3.2, 6.9, S0 + 0.15, 0.58, 0.13, z + 0.01, z + 0.05, gold, false, 0.1); }

  // ================================================================ 一樓左段：素牆、高窗、樓板的小雨庇
  { const a = X0 + 0.22, c = XS - 0.22, n = 4, g = (c - a) / n; wall(W, G, X0, XS, -0.5, 2.9, [{ x0: a, x1: c, y0: 2.14, y1: 2.6 }], wal, { z: ZW, depth: 0.12, k: 0.96 }); win(G, a, c, 2.14, 2.6, ZW - 0.11, pane, n, 0, alu, 0.045);
    G.box(W, X0, XS, 2.86, 2.98, ZW, 0.14, ledge, 'frtd'); if (!Y) grime(G, X0 + 0.05, XS - 0.1, 2.1, 1.7, ZW + 0.013, wal, 0.55); }

  // ================================================================ 字和圖（一張圖切開用）：兩塊長牌、一條直布條、六張海報
  const AW = 830, AH = 112, uv0 = kit.art(AW, AH, (g, gw, gh) => {
    const R = (c, x, y, a, h) => { g.fillStyle = c; g.fillRect(x, y, a, h); }, T = (tx, x, y, h, c, max, wt = 700) => { g.fillStyle = c; g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = `${wt} ${h}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.save(); g.translate(x, y); g.scale(Math.min(1.45, max / g.measureText(tx).width), 1); g.fillText(tx, 0, 0); g.restore(); };
    R('#e8ebef', 0, 0, gw, gh);
    // 長牌一（0..330 × 0..55）、二（0..330 × 57..112）
    R('#dde2ec', 0, 0, 330, 55); g.strokeStyle = '#8a93a8'; g.lineWidth = 2; g.strokeRect(1, 1, 328, 53); T('PUSAT TUISYEN', 10, 18, 21, '#3a4a86', 118); for (const [y, a] of [[33, 112], [41, 96]]) for (let x = 10; x < a; x += 13) R('#8f98b4', x, y, 9, 4);
    g.fillStyle = '#2b3f8f'; g.beginPath(); g.moveTo(140, 14); g.quadraticCurveTo(152, 8, 163, 15); g.quadraticCurveTo(174, 8, 186, 14); g.lineTo(186, 42); g.quadraticCurveTo(174, 36, 163, 43); g.quadraticCurveTo(152, 36, 140, 42); g.fill(); R('#dde2ec', 162, 15, 2, 27); T('TUITION CENTRE', 198, 28, 27, '#3a4a86', 122);
    R('#e2e4ec', 0, 57, 330, 55); g.strokeRect(1, 58, 328, 53); T('KELAS TAMBAHAN', 10, 76, 23, '#46508a', 150); T('TUITION CLASSES', 172, 76, 23, '#46508a', 148); for (let x = 14; x < 312; x += 21) R('#959cba', x, 94, 15, 6);
    // 直布條（334..374）：深藍頭、兩個拿書的人形、幾行橘色藍色的「字」
    R('#a9cfe8', 334, 0, 42, 112); R('#23356e', 334, 0, 42, 13); T('TUISYEN', 337, 7, 10, '#ffffff', 36); R('#e9e4da', 334, 13, 42, 27); for (const [x, c] of [[345, '#4a5a86'], [357, '#8a4a50'], [367, '#3f6d62']]) { g.fillStyle = '#b98a68'; g.beginPath(); g.arc(x, 23, 4, 0, 7); g.fill(); R(c, x - 5, 28, 10, 12); } for (const [y, a, c] of [[46, 30, '#d8692e'], [53, 34, '#2f4f94'], [59, 26, '#2f4f94'], [70, 34, '#d8692e'], [79, 24, '#33548f'], [85, 30, '#33548f'], [91, 20, '#33548f'], [101, 34, '#23356e']]) R(c, 338, y, a, y === 46 || y === 70 ? 5 : 3);
    // 海報（380 起，每張 74）：白底、桃紅／紅／藍的色塊和線條
    const pk = Y ? '#6d7278' : '#d23a78', rd = Y ? '#55585c' : '#c22f3a', bl = Y ? '#7c868e' : '#3f78b4', gy = '#8b9096', ps = [[pk, bl, 0], [rd, pk, 1], [bl, rd, 2], [pk, rd, 1], [rd, bl, 2], [bl, pk, 0]];
    ps.forEach(([a, c, k], i) => { const x = 380 + i * 75, m = x + 37; R(Y ? '#dcdfde' : '#eef0ee', x, 0, 73, 112); g.strokeStyle = '#a9aeb0'; g.lineWidth = 1.5; g.strokeRect(x + 1, 1, 71, 110); R(a, x + 9, 9, 55, 9); R(c, x + 15, 22, 43, 7); R(a, x + 20, 33, 33, 6);
      if (k === 0) { g.fillStyle = c; g.beginPath(); g.arc(m - 6, 62, 14, 0, 7); g.fill(); g.fillStyle = a; g.beginPath(); g.moveTo(m - 2, 58); g.lineTo(m + 22, 50); g.lineTo(m + 12, 74); g.fill(); } else if (k === 1) { g.strokeStyle = a; g.lineWidth = 6; g.beginPath(); g.arc(m - 10, 66, 11, 0, 7); g.stroke(); R(a, m + 8, 52, 7, 28); R(a, m + 19, 52, 7, 28); } else { R(c, m - 24, 50, 48, 26); R('#f6f6f2', m - 18, 55, 22, 16); g.fillStyle = a; g.beginPath(); g.arc(m + 14, 63, 6, 0, 7); g.fill(); }
      for (const [y, q] of [[84, 50], [91, 40], [98, 46]]) R(gy, m - q / 2, y, q, 3); });
  }), U = (x, y, a, h) => [uv0[0] + (uv0[2] - uv0[0]) * x / AW, uv0[3] - (uv0[3] - uv0[1]) * (y + h) / AH, uv0[0] + (uv0[2] - uv0[0]) * (x + a) / AW, uv0[3] - (uv0[3] - uv0[1]) * y / AH];

  // ================================================================ 櫥窗：兩格，各三張海報；上面是灰色門楣和一條深色玻璃
  { const pr = [[XS - 0.08, XS + 0.08], [X0 + bay * 4 - 0.14, X0 + bay * 4 + 0.14], [X1 - 0.1, w - AD - 0.004]], z = -0.42; for (const [a, c] of pr) G.box(W, a, c, -0.5, S0, z, 0, wal, 'flr');
    pr.slice(0, 2).forEach((p, k) => { const a = p[1], c = pr[k + 1][0], g = (c - a) / 3; G.box(W, a, c, -0.5, 0.17, z, -0.3, ledge, 'ft'); panel(Q, G, a, c, 0.17, S0, z, null, dark); G.box(Q, a, c, 1.98, 2.24, z, -0.34, k ? alu : C('#a9aba4'), 'ftd', 0); panel(GL, G, a + 0.04, c - 0.04, 2.26, S0, z + 0.014, null, pane);
      for (let i = 0; i < 3; i++) { panel(S, G, a + g * i + 0.04, a + g * (i + 1) - 0.04, 0.2, 1.97, z + 0.02, U(380 + (k * 3 + i) * 75, 0, 73, 112)); if (i) G.box(nq, a + g * i - 0.03, a + g * i + 0.03, 0.17, S0, z, z + 0.06, alu, 'flr', 0); } }); }

  // ================================================================ 騎樓：紅地磚、天花板、裡面那道店面、跟隔壁的交界
  { const a = cross(f, 0, s, -AD), c = cross(s, -AD, b, 0), n = ed(a, c), H = n.G, D = 2.25, q = [a, P0[1], P0[2], c];                                            // n：店面那道牆（從路口往裡走，x 由前到後）
    fan(FT, q.map((p) => [p[0], FL, -p[1]]), shade(C('#a85a4c'), 1.25), [1, 1, 0.95, 0.8], q.map((p) => [p[0] / 2.4, p[1] / 2.4])); flat(W, q, HC, Y ? wal : paint('#d9d7cc', 1.3), 0.5, false);
    panel(W, G, w - AD, w, -0.5, FL, 0, null, ledge, 0.85); panel(W, SG, 0, sw, -0.5, FL, 0, null, ledge, 0.85);
    fan(FT, [c, P0[2], cross(s, 0, b, 0.12), cross(s, -AD, b, 0.12)].map((p) => [p[0], FL - 0.008, -p[1]]).map((_, i, o) => o[[3, 0, 1, 2][i]]), C('#8a5044'), 0.8);   // 跟隔壁騎樓地板中間那幾公分
    const op = [0.75, 5.1], dr = [6.2, 7.2]; wall(W, H, 0, n.w, -0.5, HC, [{ x0: op[0], x1: op[1], y0: FL, y1: 2.32 }, { x0: dr[0], x1: dr[1], y0: FL, y1: 2.3 }], wal, { depth: 0.9, k: 0.74, kr: 0.4 });
    panel(Q, H, op[0], op[1], FL, 2.32, -0.89, null, C('#2c211b')); fan(Q, [H.p(op[0], FL + 0.004, 0), H.p(op[1], FL + 0.004, 0), H.p(op[1], FL + 0.004, -0.89), H.p(op[0], FL + 0.004, -0.89)], C('#5a3a30'), [0.9, 0.9, 0.5, 0.5]);
    const cs = ['#a86a3a', '#c9b48a', '#7a8f9a', '#b0493c', '#d9d4c4']; for (let i = 0; i < 5; i++) { const x = op[0] + 0.1 + i * 0.85, h = 1.1 + 0.7 * rnd(); H.box(nq, x, x + 0.75, FL, FL + h, -0.88, -0.62, C('#6a4a34'), 'flrt', 0); for (let k = 0; k < 3; k++) H.box(nq, x + 0.06 + k * 0.23, x + 0.25 + k * 0.23, FL + 0.55, FL + 0.55 + 0.3 * (0.6 + 0.4 * rnd()), -0.62, -0.58, C(cs[(i + k) % 5]), 'f', 0); }
    H.box(Q, 1.1, 2.0, FL, 1.15, -0.55, -0.05, C('#c4c6c2'), 'fblrt', 0); H.box(nq, 1.14, 1.96, 1.15, 1.24, -0.52, -0.08, C('#4a4e50'), 'flrt', 0); H.box(nq, 2.9, 4.6, FL, 1.05, -0.5, -0.15, C('#8a5a3c'), 'fblrt', 0);       // 影印機、櫃台
    H.box(W, op[0] - 0.1, op[1] + 0.1, 2.36, 2.8, 0, 0.1, sgn, 'flrtd'); H.box(nq, op[0] + 1.2, op[1] - 1.2, 2.5, 2.66, 0.1, 0.11, gold, 'f', 0);
    panel(Q, H, dr[0], dr[1], FL, 2.3, -0.12, null, C('#5b6468')); H.box(nq, dr[0] + 0.12, dr[1] - 0.12, 1.2, 2.1, -0.12, -0.1, pane, 'f', 0); H.box(nq, 7.7, 8.5, 1.0, 1.7, 0, 0.12, C('#9aa39c'), 'flrtd', 0);
    // 隔壁的騎樓比較淺（2.25 公尺）：裡面補一道轉折，樓上那一塊的後牆只從天花板開始
    const j = cross(s, -AD, b, -0.28), k = cross(s, -D - 0.02, b, -0.28), m = cross(s, -D - 0.02, b, 0.09); for (const [p, r] of [[j, k], [k, m]]) { const e = ed(p, r); wall(W, e.G, 0, e.w, -0.5, HC, [], wal, { k: 0.72 }); }
    const xb = Math.hypot(m[0] - P0[2][0], m[1] - P0[2][1]);
    wall(W, b.G, 0, xb, HC - 0.1, TOP, [], rear); wall(W, b.G, xb, b.w, -0.5, TOP, [], rear);
    // ---- 碰撞：店的本體一圈（騎樓那一塊空出來）；騎樓地板走得上去；柱線只擋車
    site.solidPoly([P0[0], a, j, k, m, P0[3]]); const WD = kit.world, p2 = (p) => [p[0], -p[1]]; if (WD.addArcade) WD.addArcade(q.map(p2), (kit.baseY || 0) + FL);
    WD.addSeg(...p2(a), ...p2(P0[1]), 2); WD.addSeg(...p2(P0[1]), ...p2(P0[2]), 2); }

  // ================================================================ 左側牆、後牆：素的
  wall(W, l.G, 0, l.w, -0.5, TOP, [{ x0: 4.3, x1: 5.0, y0: 5.6, y1: 6.0 }, { x0: 6.6, x1: 7.6, y0: 5.6, y1: 6.0 }], rear, { depth: 0.12 }); for (const [a, c] of [[4.3, 5.0], [6.6, 7.6]]) win(l.G, a, c, 5.6, 6.0, -0.11, pane, 2, 0, alu, 0.045);
  grime(l.G, 0.04, l.w - 0.04, TOP - 0.06, Y ? 1 : 3.2, 0.013, rear, Y ? 0.6 : 0.16, 0.3); grime(b.G, 0.04, b.w - 0.04, TOP - 0.06, 1.2, 0.013, rear, 0.35, 0.6); if (!Y) for (const [a, c] of [[4.3, 5.0], [6.6, 7.6]]) grime(l.G, a, c, 5.58, 1.8, 0.013, rear, 0.5, 0.2);
  rod(Q, l.G.p(5.8, 0, 0.09), l.G.p(5.8, 10.9, 0.09), 0.055, 0.055, pipe, { seg: 5 }); l.G.box(nq, 7.9, 8.8, 0, 2.1, 0.0, 0.04, C('#7d8a86'), 'flrt', 0);

  // ================================================================ 屋頂：女兒牆壓頂、平屋頂、左前角突出去的梯間、水塔
  { const o = ring(-0.05), n = ring(0.24), y0 = TOP - 0.07, y1 = TOP + 0.05, cap = Y ? shade(wal, 0.8) : paint('#a9a69b', 1.1), mix = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], at = (p, y) => [p[0], y, -p[1]];
    for (let i = 0; i < 4; i++) { const xs = i || !Y ? [0, 1] : [0, (TOP - K1) / 1.25 / w, (TOP - K2) / 1.25 / w, 1], cc = i || !Y ? [cap] : [blk, red, cap], h = (i + 1) % 4;
      cc.forEach((c, k) => { const [oa, ob, na1, nb1, pa, pb] = [mix(o[i], o[h], xs[k]), mix(o[i], o[h], xs[k + 1]), mix(n[i], n[h], xs[k]), mix(n[i], n[h], xs[k + 1]), mix(P0[i], P0[h], xs[k]), mix(P0[i], P0[h], xs[k + 1])];
        fan(W, [at(oa, y0), at(ob, y0), at(ob, y1), at(oa, y1)], c); fan(W, [at(oa, y1), at(ob, y1), at(nb1, y1), at(na1, y1)], c, 0.95); fan(W, [at(pa, y0), at(pb, y0), at(ob, y0), at(oa, y0)], c, 0.55); fan(W, [at(nb1, RF), at(na1, RF), at(na1, y1), at(nb1, y1)], rear, [0.7, 0.7, 0.95, 0.95]); }); }
    flat(Q, n, RF, C('#8d8b83')); G.box(nq, 2.4, 2.5, RF, RF + 0.012, -8.9, -0.6, C('#6f6d66'), 't', 0); G.box(nq, 9.0, 9.1, RF, RF + 0.012, -8.9, -0.6, C('#6f6d66'), 't', 0);
    // 梯間（兩張照片左邊都看得到高出女兒牆的那一塊）
    const tp = [P0[0], f.at(1.2, 0), f.at(1.2, -3.8), cross(l, 0, ed(f.at(1.2, -3.8), f.at(0, -3.8)), 0)], th = TOP + 1.45, tc = Y ? blk : wal, y2 = th + 0.1; tp.forEach((p, i) => { const e = ed(p, tp[(i + 1) % 4]); wall(W, e.G, 0, e.w, i === 0 || i === 3 ? y1 : RF, th, [], tc, { k: i === 1 ? 0.9 : 1 }); e.G.box(W, -0.05, e.w + 0.05, th, y2, -0.1, 0.05, Y ? blk : cap, 'fd'); });
    { const e = tp.map((p, i) => { const u = ed(tp[(i + 3) % 4], p), v = ed(p, tp[(i + 1) % 4]); return cross(u, 0.05, v, 0.05); }); flat(W, e, y2, Y ? blk : cap, 0.95); } if (!Y) grime(G, 0.04, 1.16, th - 0.01, 1.1, 0.013, tc, 0.25, 0.2);
    G.box(nq, 1.2, 1.24, RF, RF + 1.75, -2.6, -1.8, C('#5d6a6a'), 'fbrt', 0);
    // 水塔：水泥墩上兩個桶子、一條水管
    for (const [x, z, r] of [[5.6, -6.2, 0.78], [7.6, -6.2, 0.78]]) { G.box(Q, x - 0.7, x + 0.7, RF, RF + 0.3, z - 0.7, z + 0.7, C('#9a978d'), 'fblrt', 0); cyl(Q, G, x, z, r, r, RF + 0.3, RF + 1.55, Y ? C('#3d5f86') : C('#c9c7ba'), { seg: 10, m: 0, k0: 0.85 }); cyl(Q, G, x, z, r, 0.2, RF + 1.55, RF + 1.8, Y ? C('#34537a') : C('#b8b6a9'), { seg: 10, m: 0, top: true }); }
    rod(nq, G.p(6.6, RF + 0.5, -6.2), G.p(6.6, RF + 0.08, -0.5), 0.03, 0.03, pipe, { seg: 4 }); }

  // ================================================================ 掛在外面的：冷氣、水管、招牌
  const zf = ZW, X = (i, u = 0) => X0 + bay * i + u;
  rod(Q, G.p(XC - 0.16, S1, zf + 0.08), G.p(XC - 0.16, B0, zf + 0.08), 0.05, 0.05, pipe, { seg: 5 });
  rod(nq, G.p(X1 + 0.32, 5.1, zf + 0.05), G.p(X1 + 0.32, 7.5, zf + 0.05), 0.02, 0.02, dark, { seg: 3 }); rod(nq, G.p(X1 + 0.32, 7.5, zf + 0.05), G.p(X1 + 0.3, 7.75, 0.35), 0.02, 0.02, dark, { seg: 3 }); G.box(nq, X1 + 0.2, X1 + 0.4, 7.7, 7.84, 0.3, 0.5, C('#4d5051'), 'fblrtd', 0);
  acu(G, X1 + 0.12, 4.15, zf);
  if (!Y) {
    for (const [i, u, y] of [[0, 0.15, 7.3], [1, 0.45, 7.36], [4, 0.45, 7.42], [5, 0.62, 6.98], [5, 0.62, 7.62], [0, 0.18, 4.02], [2, 0.7, 3.66], [4, 0.2, 3.66], [5, 0.62, 3.7]]) acu(G, X(i, u), y, zf);
    G.box(nq, X(1, 0.14), X(1, 0.7), 4.86, 5.22, zf - 0.1, zf + 0.3, C('#b9b5a4'), 'flrtd', 0); for (const [x, y] of [[1.0, 7.0], [2.6, 3.7], [5.9, 7.1], [7.9, 3.75]]) acu(SG, x, y, -0.3);
    board(G, XS - 0.02, 11.82, 6.44, 7.38, 0.06, 0.14, U(0, 0, 330, 55), '#b9bfcc'); board(G, XS - 0.02, 11.82, 5.36, 6.2, 0.1, 0.17, U(0, 57, 330, 55), '#b9bfcc');
    board(G, 13.42, 15.02, 3.76, 8.4, zf + 0.12, zf + 0.16, U(334, 0, 42, 112), '#8fa9bd'); board(SG, 5.6, 9.5, 6.44, 7.2, 0.12, 0.18, U(0, 0, 330, 55), '#b9bfcc');
  }

  // ================================================================ 左邊靠著牆的鐵皮棚：浪板、門、生鏽的屋簷、電箱
  if (!Y) { const z1 = 1.75, zc = Y ? C('#b4bbbb') : C('#c6d0c6'), teal = C('#4f8278');
    const corr = (H, a, c, y0, y1, z, col, skirt) => { const n = Math.max(2, Math.round((c - a) / 0.2)), g = (c - a) / n; let p = 0; for (let i = 0; i < n; i++) { const q = i % 2 ? 0 : 0.035, r = y0 + (skirt ? 0.34 : 0.06 + 0.3 * rnd() ** 2), xa = a + g * i, k = (i % 2 ? 1.06 : 0.86) * (0.9 + 0.14 * rnd()), P = (x, y, o) => H.p(x, y, z + o), v = y1 - (0.05 + 0.25 * rnd() ** 2);
      fan(Q, [P(xa, r, p), P(xa + g, r, q), P(xa + g, v, q), P(xa, v, p)], col, k); fan(Q, [P(xa, y0, p), P(xa + g, y0, q), P(xa + g, r, q), P(xa, r, p)], skirt || rust, k); fan(Q, [P(xa, v, p), P(xa + g, v, q), P(xa + g, y1, q), P(xa, y1, p)], shade(rust, 1.5), k); p = q; } };
    const xa = -1.7, xb = 0.85, xc = 2.95, xd = 4.6, sk = Y ? null : teal, L = ed(f.at(xa, 0.02), f.at(xa, z1)), R = ed(f.at(xd, z1 + 0.1), f.at(xd, ZW)), BK = ed(f.at(0.1, 0.02), f.at(xa, 0.02));
    corr(G, xa, xb, -0.05, 2.25, z1, zc, sk); corr(L.G, 0, L.w, -0.05, 2.35, 0, zc, sk); corr(BK.G, 0, BK.w, -0.05, 2.5, 0, zc, null);
    if (Y) corr(G, xb, xc, -0.05, 2.25, z1, zc, null); else { for (const [a, c] of [[xb, (xb + xc) / 2], [(xb + xc) / 2, xc]]) { G.box(Q, a + 0.03, c - 0.03, 0.05, 2.2, z1 - 0.1, z1, C('#dcdfd8'), 'f', 0, 0.97); G.box(nq, a, a + 0.05, 0, 2.25, z1 - 0.1, z1 + 0.03, rust, 'flr', 0); } G.box(nq, (xb + xc) / 2 - 0.12, (xb + xc) / 2 + 0.16, 1.0, 1.07, z1, z1 + 0.06, dark, 'flrtd', 0); G.box(nq, xb, xc, 2.18, 2.27, z1 - 0.1, z1 + 0.03, rust, 'fd', 0); G.box(Q, xb, xc, -0.1, 2.2, z1 - 0.12, z1 - 0.11, dark, 'f', 0); }
    corr(G, xc, xd, -0.05, 2.5, z1 + 0.1, zc, sk); corr(R.G, 0, R.w, -0.05, 2.5, 0, zc, sk); G.box(Q, xc - 0.02, xc, 0, 2.5, 0, z1 + 0.1, zc, 'l', 0, 0.85);
    // 屋頂：斜的浪板，前緣生鏽；右邊那一間平的、高一點
    { const n = 14, g = (xc - xa + 0.1) / n; for (let i = 0; i < n; i++) { const a = xa - 0.1 + g * i; fan(A, [G.p(a, 2.24, z1 + 0.16), G.p(a + g, 2.24, z1 + 0.16), G.p(a + g, 2.62, 0.02), G.p(a, 2.62, 0.02)], i % 5 === 3 ? C('#7d6552') : C('#98a19b'), (i % 2 ? 0.95 : 0.72) * (0.85 + 0.15 * rnd())); } }
    G.box(Q, xa - 0.1, xc, 2.19, 2.26, z1 + 0.13, z1 + 0.18, Y ? dark : rust, 'fbrltd', 0); G.box(Q, xc - 0.08, xd + 0.08, 2.5, 2.58, ZW + 0.02, z1 + 0.2, shade(rust, 1.25), 'fblrt', 0, 0.9); for (let i = 0; i < 4; i++) G.box(nq, xc + 0.08 + i * 0.42, xc + 0.3 + i * 0.42, 2.58, 2.592, 0, z1 + 0.18, shade(zc, 0.8), 't', 0);
    // 灰綠色的電箱、兩個電錶箱
    G.box(Q, -1.25, 0.2, 0, 1.45, z1 + 0.06, z1 + 0.55, C('#8fa39a'), 'flrt', 0); G.box(Q, -1.32, 0.27, 1.45, 1.52, z1 + 0.05, z1 + 0.62, C('#7f938a'), 'fblrtd', 0); G.box(nq, -0.54, -0.51, 0.1, 1.4, z1 + 0.55, z1 + 0.562, C('#5f6f68'), 'f', 0); for (const x of [-1.1, -0.35]) for (let k = 0; k < 3; k++) G.box(nq, x, x + 0.4, 1.05 + k * 0.09, 1.09 + k * 0.09, z1 + 0.55, z1 + 0.562, C('#5f6f68'), 'f', 0);
    G.box(nq, 3.6, 4.05, 0.5, 1.7, z1 + 0.14, z1 + 0.34, C('#8f9f9c'), 'flrtd', 0); G.box(nq, 4.15, 4.45, 0.75, 1.45, z1 + 0.14, z1 + 0.3, C('#c8ccc6'), 'flrtd', 0); for (const x of [3.8, 4.3]) rod(nq, G.p(x, 0, z1 + 0.18), G.p(x, 0.8, z1 + 0.18), 0.03, 0.03, pipe, { seg: 4 });
    site.solid(xa, xd, 0, z1 + 0.12, undefined, undefined, G); site.solid(-1.3, 0.25, z1, z1 + 0.6, undefined, undefined, G); }

  // 2026-02 的街景：左邊是一間灰藍色鐵皮的變電箱房（兩扇對開的門、外面一個舊電箱、右邊一排電錶），草地上一個灰白色的電信箱、一支歪的鐵管、一塊小告示
  if (Y) {
    const c1 = C('#9fabb3'), c2 = C('#8d9ba2'), c3 = C('#7f9596'), top = C('#3d3a38'), xa = -1.7, xm = 2.45, xd = 4.4, z1 = 1.85, z2 = 1.35, H = 2.32;
    G.box(Q, xa, xm, -0.1, H, 0.02, z1, c1, 'fblr', 0); G.box(Q, xm, xd, -0.1, H, 0.02, z2, c2, 'fr', 0); G.box(Q, xa - 0.22, xm + 0.12, H, H + 0.13, -0.05, z1 + 0.25, top, 'fblrtd', 0); G.box(Q, xm + 0.12, xd + 0.2, H - 0.03, H + 0.09, -0.05, z2 + 0.25, top, 'fblrtd', 0);
    for (let x = xa - 0.1; x < xd; x += 0.24) G.box(nq, x, x + 0.1, H + (x < xm ? 0.13 : 0.09), H + (x < xm ? 0.155 : 0.115), -0.05, (x < xm ? z1 : z2) + 0.25, shade(top, 1.35), 'ft', 0);
    for (const x of [xa + 0.5, xa + 1.05, xa + 2.1]) G.box(nq, x, x + 0.015, 0, H, z1, z1 + 0.012, shade(c1, 0.72), 'f', 0);
    for (const [a, b] of [[0.62, 1.42], [1.45, 2.25]]) { G.box(Q, a, b, 0.05, 2.12, z1, z1 + 0.04, shade(c1, 1.1), 'flrt', 0); G.box(nq, a + (a < 1 ? 0.66 : 0.06), a + (a < 1 ? 0.7 : 0.1), 0.95, 1.2, z1 + 0.04, z1 + 0.075, dark, 'flrt', 0); for (let k = 0; k < 5; k++) { const x = a + 0.08 + 0.15 * k; G.box(nq, x, x + 0.022, 2.1 - 0.25 - 0.4 * rnd(), 2.11, z1 + 0.041, z1 + 0.046, shade(c1, 0.5), 'f', 0); } }
    G.box(Q, -1.25, 0.05, 0, 1.4, z1, z1 + 0.5, c3, 'flrt', 0); G.box(Q, -1.32, 0.12, 1.4, 1.47, z1, z1 + 0.56, shade(c3, 0.85), 'fblrtd', 0); G.box(nq, -0.62, -0.59, 0.1, 1.35, z1 + 0.5, z1 + 0.512, shade(c3, 0.6), 'f', 0);
    G.box(Q, 2.75, 3.45, 0.1, 1.5, z2, z2 + 0.3, c3, 'flrt', 0); for (const [x, y] of [[3.6, 0.95], [3.85, 0.9], [4.1, 0.95]]) { G.box(nq, x, x + 0.2, y, y + 0.42, z2, z2 + 0.14, C('#c4c6c0'), 'flrtd', 0); G.box(nq, x + 0.05, x + 0.15, y + 0.2, y + 0.34, z2 + 0.14, z2 + 0.15, dark, 'f', 0); rod(nq, G.p(x + 0.1, 0, z2 + 0.06), G.p(x + 0.1, y, z2 + 0.06), 0.018, 0.018, pipe, { seg: 4 }); }
    site.solid(xa, xm, 0, z1 + 0.05, undefined, undefined, G); site.solid(xm, xd, 0, z2 + 0.15, undefined, undefined, G); site.solid(-1.3, 0.1, z1, z1 + 0.5, undefined, undefined, G);
    // 電信箱、鐵管、告示牌（藍黃兩色，字糊成線條）
    const kx = 11.7, kz = 1.75, cab = C('#c9cbc8'); G.box(Q, kx - 0.5, kx + 0.5, -0.1, 0.42, kz - 0.28, kz + 0.28, shade(cab, 0.9), 'fblr', 0); G.box(Q, kx - 0.46, kx + 0.46, 0.42, 1.72, kz - 0.25, kz + 0.25, cab, 'fblrt', 0); G.box(Q, kx - 0.5, kx + 0.5, 1.72, 1.78, kz - 0.29, kz + 0.29, shade(cab, 0.85), 'fblrtd', 0); G.box(nq, kx + 0.4, kx + 0.415, 0.5, 1.66, kz + 0.25, kz + 0.262, shade(cab, 0.6), 'f', 0); for (let k = 0; k < 4; k++) G.box(nq, kx - 0.38, kx + 0.38, 0.1 + k * 0.07, 0.125 + k * 0.07, kz + 0.28, kz + 0.29, shade(cab, 0.55), 'f', 0); site.solid(kx - 0.5, kx + 0.5, kz - 0.28, kz + 0.28, undefined, undefined, G);
    rod(Q, G.p(10.2, -0.2, 2.0), G.p(10.14, 2.6, 1.95), 0.035, 0.035, C('#8f9794'), { seg: 6 }); site.post(10.2, 2.0, 0.1, G);
    for (const x of [4.75, 5.05]) rod(nq, G.p(x, -0.2, 2.35), G.p(x, 2.2, 2.35), 0.025, 0.025, C('#5a3b30'), { seg: 5 }); G.box(Q, 4.62, 5.18, 1.35, 2.25, 2.36, 2.39, C('#c98a2c'), 'fblrtd', 0); G.box(nq, 4.68, 5.12, 1.52, 1.98, 2.39, 2.4, C('#2c4f96'), 'f', 0); for (let k = 0; k < 4; k++) G.box(nq, 4.72, 4.98 + 0.1 * rnd(), 1.58 + k * 0.1, 1.61 + k * 0.1, 2.4, 2.406, C('#c9d2de'), 'f', 0); site.post(4.9, 2.35, 0.2, G);
  }
  // ================================================================ 門口的植栽：兩棵修圓的黃綠色灌木、牆腳的雜草
  for (const [x, z, h, r] of Y ? [] : [[8.35, 1.35, 1.5, 0.52], [11.55, 1.3, 1.45, 0.5]]) {
    const leaf = C('#8f9c3c'), cy = h * 0.6, ry = h * 0.4, SG8 = 9, RN = 5, at = (j, i) => { const v = Math.PI * j / RN, a = 6.2832 * ((i % SG8) + (j % 2) * 0.5) / SG8, q = r * Math.sin(v) * (0.92 + 0.16 * (((i % SG8) * 7 + j * 5) % 4) / 3); return [x + Math.cos(a) * q, cy - Math.cos(v) * ry, z + Math.sin(a) * q]; };
    rod(Q, G.p(x, -0.1, z), G.p(x, 0.5, z), 0.055, 0.04, C('#6a5440'), { seg: 5 });
    // 修剪過的圓球：一片一片有高低的面，外面再插滿小葉子
    for (let j = 0; j < RN; j++) for (let i = 0; i < SG8; i++) { const k = (0.5 + 0.13 * j) * (0.82 + 0.34 * rnd()), A0 = G.p(...at(j, i + 1)), B0q = G.p(...at(j, i)), C0 = G.p(...at(j + 1, i)), D0 = G.p(...at(j + 1, i + 1)); if (j) fan(Q, [A0, B0q, C0], leaf, k); if (j < RN - 1) fan(Q, [A0, C0, D0], leaf, k * 1.06); else if (!j) fan(Q, [B0q, C0, D0], leaf, k); }
    for (let k = 0; k < 90; k++) { const v = Math.acos(1 - 2 * (k + 0.5) / 90), a = k * 2.39996, d = [Math.cos(a) * Math.sin(v), -Math.cos(v), Math.sin(a) * Math.sin(v)], o = 0.97 + 0.08 * rnd(), c = [x + d[0] * r * o, cy + d[1] * ry * o, z + d[2] * r * o], g = rnd() * 6.3, m = 0.05 + 0.03 * rnd(), e1 = [-Math.sin(a), 0, Math.cos(a)], e2 = [-Math.cos(a) * d[1], Math.sin(v), -Math.sin(a) * d[1]], T = (t, q, n) => G.p(...[0, 1, 2].map((w3) => c[w3] + (e1[w3] * Math.cos(t) + e2[w3] * Math.sin(t)) * q + d[w3] * n)); fan(na, [T(g, m, 0), T(g + 2.2, m, 0), T(g + 4.2, m * 1.5, 0.06)], leaf, (0.62 + 0.5 * (d[1] + 1) / 2) * (0.8 + 0.6 * rnd())); }
    site.post(x, z, 0.35, G);
  }
  for (let k = 0; k < (Y ? 70 : 16); k++) { const x = 4.9 + rnd() * (Y ? 6.2 : 7.7), z = -0.24 + rnd() ** (Y ? 1 : 2) * (Y ? 2.9 : 0.9); for (let i = 0; i < 3; i++) { const h = 0.1 + 0.16 * rnd(), a = rnd() * 6.3, q = 0.1 * rnd(), c = x + (i - 1) * 0.07; fan(na, [G.p(c - 0.022, 0, z), G.p(c + 0.022, 0, z), G.p(c + Math.cos(a) * q, h, z + Math.sin(a) * q)], C('#7d9244'), 0.7 + 0.5 * rnd()); } }

  [W, nw].forEach((B, i) => { for (let j = from[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
