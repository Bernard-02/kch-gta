// Plaza Merdeka 商場＋上面的 The Waterfront Hotel（Padang Merdeka 北邊，老城區中央最大的一棟）。
// 下面兩層深褐色基座：西南正面和東南面是大圓拱騎樓（走得進去）；上面米色，一座一座突出的小方樓（白色大圓柱、深褐四坡挑簷屋頂）夾著長拱窗的中間段。
// 正門在西南面的凹角：褐色底牆、大圓拱玻璃、玻璃雨棚，門口花圃立著黃字。屋頂後面兩片板樓是飯店：下段一條條細長窗、一圈褐色腰線、上面一排拱頂窗，中間夾一座瘦高的電梯塔。
// 參考：/home/claude/refs/landmarks/plaza_merdeka_sv1.jpg（驗收：體量）、sv4（驗收：入口）、sv2（東南轉角）、sv3（後巷）、sat。尺寸是用 sv1 的相機交會量的，再套進遊戲的外框。
// 西北面、東北面那一帶沒有照片，照同一套語彙簡化。租戶招牌留素面板，大廣告換成自己畫的菱形織紋。
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 外框頂點 6（正門右邊那座小方樓的左前角），x 沿西南正面往東南、z 往外（Padang）。整棟的牆都跟這兩個方向平行。
import { C, WHITE, paint, shade, wall, panel, cyl, fan, inside, hood, Frame, PARTS, partUV } from '../lmkit.js';
const THREE = window.THREE;

// ---------------------------------------------------------------- 立體字：[字寬, 筆畫…]，每一筆是一串 [x, y]（0～1）
const O8 = [[0.24, 0.06], [0.52, 0.06], [0.68, 0.28], [0.68, 0.72], [0.52, 0.94], [0.24, 0.94], [0.08, 0.72], [0.08, 0.28], [0.24, 0.06]];
const PB = [[0.14, 0.94], [0.44, 0.94], [0.6, 0.82], [0.6, 0.6], [0.44, 0.47], [0.14, 0.47]];
const GLYPH = {
  P: [0.68, [[0.14, 0], [0.14, 1]], PB], L: [0.64, [[0.14, 1], [0.14, 0.06], [0.6, 0.06]]], A: [0.78, [[0.06, 0], [0.38, 1]], [[0.4, 1], [0.72, 0]], [[0.2, 0.3], [0.58, 0.3]]],
  Z: [0.7, [[0.08, 0.94], [0.6, 0.94], [0.1, 0.06], [0.64, 0.06]]], M: [0.96, [[0.13, 0], [0.13, 1]], [[0.15, 0.96], [0.48, 0.3], [0.81, 0.96]], [[0.83, 0], [0.83, 1]]],
  E: [0.68, [[0.62, 0.94], [0.14, 0.94], [0.14, 0.06], [0.64, 0.06]], [[0.14, 0.5], [0.52, 0.5]]], R: [0.74, [[0.14, 0], [0.14, 1]], PB, [[0.36, 0.47], [0.66, 0]]],
  D: [0.76, [[0.14, 0.06], [0.14, 0.94], [0.4, 0.94], [0.64, 0.74], [0.64, 0.26], [0.4, 0.06], [0.14, 0.06]]], K: [0.74, [[0.14, 0], [0.14, 1]], [[0.64, 1], [0.18, 0.44]], [[0.3, 0.58], [0.7, 0]]],
  T: [0.7, [[0.35, 0], [0.35, 1]], [[0.03, 0.94], [0.67, 0.94]]], H: [0.76, [[0.14, 0], [0.14, 1]], [[0.62, 0], [0.62, 1]], [[0.14, 0.5], [0.62, 0.5]]],
  W: [1.0, [[0.05, 1], [0.27, 0.03], [0.5, 0.84], [0.73, 0.03], [0.95, 1]]], F: [0.62, [[0.6, 0.94], [0.14, 0.94], [0.14, 0]], [[0.14, 0.5], [0.5, 0.5]]], O: [0.76, O8], N: [0.78, [[0.14, 0], [0.14, 1]], [[0.16, 0.96], [0.62, 0.04]], [[0.64, 0], [0.64, 1]]], ' ': [0.42],
};

export default function build(site, kit) {
  const P = site.K('lwall'), CU = site.K('curtain'), GL = site.K('glass'), A = site.K('awn'), Q = site.K('prop'), S = site.K('lsign'), TL = site.K('tile'), FL = site.K('floor');
  const np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大 = 素面的油漆牆
  const cream = paint('#ceb999', 1.3), creamD = paint('#c2ad8c', 1.25), trim = paint('#e4d9c4', 1.4), base = paint('#6b5e5b', 1.35), baseD = paint('#51464a', 1.15), white = paint('#eceeea', 1.4), slate = paint('#7c8797', 1.3), slateD = paint('#66707e', 1.2);
  const roofC = C('#463938'), deckC = C('#75726b'), deckL = C('#c3c4c1'), dark = C('#24312f'), shop = C('#3d5450'), steel = C('#dfe4e2'), yellow = paint('#f0b018', 1.45), fascia = C('#46373a');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 座標、高度
  const t = [0.91379, -0.40619], F = new Frame(-616.6, 153.8, t[0], -t[1], t[1], t[0]);
  const LO = -1.2, GF = 0.14, YB = 5.4, YS = 6.1, B0 = 8.9, BT = 9.8, YC = 19.5, PT = 22.6, SF = 23.0; // 牆腳、騎樓地板、拱裡橫樑的底和頂（起拱點）、基座線腳、基座頂、中間段的小簷、女兒牆、挑簷底
  const H0 = 24.3, H1 = 39.5, HM = 40.7, H2 = 41.4, H3 = 46.9, HC = 48.8, HT = 50.3, HP = 52.6;         // 飯店：長窗的底和頂、腰線頂、拱窗的底和頂、簷口的底和頂、女兒牆
  const GAP = 0.7, IN = 0.9, AD = 4.6;                                                                   // 中間段比小方樓退多少、樓上比基座退多少、騎樓多深

  // ---- 小工具
  const edge = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, a, b, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz), at: (x, z = 0) => [a[0] + tx * x + nx * z, a[1] + tz * x + nz * z] };
  };
  const face = (G, x0, x1, y0, y1, col = cream, z = 0, k = 1, B = P) => { if (x1 - x0 > 1e-3 && y1 - y0 > 1e-3) panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k); };
  const rect = (B, x0, x1, z0, z1, y, col, k = 1, down = false) => { const q = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]]; if (down) q.reverse(); fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k, q.map((p) => [p[0] / 3, p[1] / 3])); };
  const flat = (B, poly, y, col, k = 1) => { // 任意多邊形的水平面（朝上）
    for (const f of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) { const q = f.map((i) => poly[i]); if ((q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]) > 0) q.reverse(); fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k, q.map((p) => [p[0] / 3, p[1] / 3])); }
  };
  const off = (ps, d) => ps.map((p, i) => { // 封閉的多邊形往外平移（負的 = 往裡）
    const m = ps.length, a = ps[(i + m - 1) % m], b = ps[(i + 1) % m], nr = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [-(e[1] - s[1]) / l, (e[0] - s[0]) / l]; }, n0 = nr(a, p), n1 = nr(p, b), k = 1 + n0[0] * n1[0] + n0[1] * n1[1];
    return [p[0] + (n0[0] + n1[0]) / k * d, p[1] + (n0[1] + n1[1]) / k * d];
  });
  // 繞著一圈牆的線腳：steps = [[底, 頂, 凸出多少]…]；skip 是不要畫的邊
  const ring = (ps, steps, col, o = {}) => {
    const inn = o.inn || ps; steps.forEach(([y0, y1, d], j) => { const q = off(ps, d), below = j ? off(ps, steps[j - 1][2]) : ps, top = j === steps.length - 1;
      ps.forEach((_, i) => { if (o.skip?.includes(i)) return; const m = (i + 1) % ps.length, v = (r, y) => F.p(r[0], y, r[1]); fan(P, [v(q[i], y0), v(q[m], y0), v(q[m], y1), v(q[i], y1)], col); fan(P, [v(below[i], y0), v(below[m], y0), v(q[m], y0), v(q[i], y0)], col, 0.6); if (top) fan(P, [v(q[i], y1), v(q[m], y1), v(inn[m], y1), v(inn[i], y1)], col, 0.95); }); });
  };

  // ---- 窗：一條 3 格 × 18 格的綠格子玻璃（橫著畫在字圖集裡），所有的窗都從這一條剪一段
  const NR = 18, PX = 36, art = kit.art(NR * PX + 4, 3 * PX + 2, (g, W, H) => {
    g.fillStyle = '#b3c4b8'; g.fillRect(0, 0, W, H); const cs = ['#2f5c55', '#3a6a62', '#2a4f4a', '#467a70', '#335f5b', '#5a8f83'];
    for (let r = 0; r < NR; r++) for (let c = 0; c < 3; c++) { const x = 4 + r * PX, y = 2 + c * PX, v = rnd(r * 3 + c, 7), gr = g.createLinearGradient(x, y, x + 32, y + 12); gr.addColorStop(0, cs[Math.floor(rnd(r >> 1, 3) * 5)]); gr.addColorStop(1, cs[Math.floor(v * 6)]); g.fillStyle = gr; g.fillRect(x, y, 32, 32); g.fillStyle = 'rgba(214,236,226,0.16)'; if (v > 0.55) g.fillRect(x, y, 32, 10); }
  });
  const AU = (r) => art[0] + (art[2] - art[0]) * Math.min(1, r / NR), AV = (c) => art[3] - (art[3] - art[1]) * c / 3;
  // 一扇窗的玻璃：hole = { x0, x1, y0, y1, arch }；cols 橫向幾格、rows 直向幾格
  const pane = (G, h, z, o = {}) => {
    const w = h.x1 - h.x0, cols = o.cols || 3, hh = h.y1 - h.y0, rows = Math.min(NR, o.rows || Math.max(2, Math.round(hh / (w / cols)))), r0 = Math.floor(rnd(h.x0 + h.y0, w + (o.seed || 0)) * (NR - rows + 1)), seg = o.seg || 6, pts = [[h.x0, h.y0], [h.x1, h.y0]];
    if (h.arch) { const r = w / 2, sy = Math.max(h.y0, h.y1 - r), ry = h.y1 - sy; for (let i = 0; i <= seg; i++) { const a = Math.PI * i / seg; pts.push([h.x0 + r + Math.cos(a) * r, sy + Math.sin(a) * ry]); } } else pts.push([h.x1, h.y1], [h.x0, h.y1]);
    fan(S, pts.map(([x, y]) => G.p(x, y, z)), o.tint || WHITE, (o.k || 1.35) * (0.88 + 0.24 * rnd(h.x0, h.y1)), pts.map(([x, y]) => [AU(r0 + rows * (y - h.y0) / hh), AV(cols * (x - h.x0) / w)]));
  };
  const hole = (cx, w, y0, y1, arch) => ({ x0: cx - w / 2, x1: cx + w / 2, y0, y1, arch });
  // 開了窗的一段牆：洞真的凹進去，後面貼玻璃
  const glazed = (G, x0, x1, y0, y1, hs, col = cream, o = {}) => { if (o.flat) { face(G, x0, x1, y0, y1, col); hs.forEach((h) => pane(G, h, 0.02, o)); return; } wall(P, G, x0, x1, y0, y1, hs, col, { depth: o.d ?? 0.28, seg: 6, kr: 0.72 }); hs.forEach((h) => pane(G, h, -(o.d ?? 0.28), o)); };
  // 窗邊一圈淺色的線腳（近處才畫；薄薄一片貼在牆上）和窗台
  const surround = (G, h, tw = 0.2, pr = 0.035, sill = true) => {
    const r = (h.x1 - h.x0) / 2, sy = h.arch ? h.y1 - r : h.y1, c = h.x0 + r, v = (a, d) => G.p(c + Math.cos(a) * d, sy + Math.sin(a) * d, pr); for (const [a, b] of [[h.x0 - tw, h.x0], [h.x1, h.x1 + tw]]) panel(np, G, a, b, h.y0, sy, pr, null, trim);
    if (h.arch) for (let i = 0; i < 6; i++) { const a = Math.PI * i / 6, b = Math.PI * (i + 1) / 6; fan(np, [v(a, r), v(a, r + tw), v(b, r + tw), v(b, r)], trim); } else panel(np, G, h.x0 - tw, h.x1 + tw, sy, sy + tw, pr, null, trim);
    if (sill) G.box(np, h.x0 - tw - 0.1, h.x1 + tw + 0.1, h.y0 - 0.25, h.y0, 0, 0.16, trim, 'flrtd');
  };
  const ledge = (G, h) => G.box(np, h.x0 - 0.12, h.x1 + 0.12, h.y0 - 0.2, h.y0, 0, 0.12, trim, 'ftd');
  // 白色大圓柱：柱身微微收、柱頭往外張（科林斯式的樣子）
  const pillar = (x, z, y0, y1, r = 0.42, seg = 8) => {
    const e = r * 1.5; cyl(P, F, x, z, r, r * 0.86, y0, y1 - 1.0, trim, { seg, k0: 0.92 }); cyl(P, F, x, z, r * 0.86, r * 1.42, y1 - 1.0, y1 - 0.18, trim, { seg, k0: 0.78 }); F.box(P, x - e, x + e, y1 - 0.18, y1, z - e, z + e, trim, 'fblr');
    if (y0 > 20) return; cyl(np, F, x, z, r * 1.3, r * 1.12, y0, y0 + 0.4, trim, { seg: 6, top: true, k0: 0.85 });
    for (let i = 0; i < 6; i++) { const a = (i + 0.5) * Math.PI / 3, c = Math.cos(a), s = Math.sin(a), q = (d, u, y) => F.p(x + c * d - s * u, y, z + s * d + c * u); fan(np, [q(r * 1.06, 0.15, y1 - 0.96), q(r * 1.06, -0.15, y1 - 0.96), q(r * 1.66, -0.11, y1 - 0.4), q(r * 1.66, 0.11, y1 - 0.4)], trim, 0.86); }
  };
  // 立體字：正面永遠畫、厚度只在近處畫
  const word = (G, text, cx, y, h, z0, z1, col, o = {}) => {
    const sx = o.sx || 1, W = [...text].reduce((s, c) => s + GLYPH[c][0], 0) * h * sx, th = (o.th || 0.075) * h; let x = cx - W / 2;
    for (const ch of text) {
      const [gw, ...lines] = GLYPH[ch];
      for (const ln of lines) for (let i = 0; i < ln.length - 1; i++) {
        const p = [x + ln[i][0] * h * sx, y + ln[i][1] * h], q = [x + ln[i + 1][0] * h * sx, y + ln[i + 1][1] * h], l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, e0 = i ? th * 0.55 : 0, e1 = i < ln.length - 2 ? th * 0.55 : 0;
        const V = (c, s, d, z) => G.p(c[0] - uy * th * s + ux * d, c[1] + ux * th * s + uy * d, z);
        fan(o.B || GL, [V(p, -1, -e0, z1), V(q, -1, e1, z1), V(q, 1, e1, z1), V(p, 1, -e0, z1)], col); if (o.thin) continue; fan(n, [V(p, -1, -e0, z0), V(q, -1, e1, z0), V(q, -1, e1, z1), V(p, -1, -e0, z1)], col, 0.55); fan(n, [V(q, 1, e1, z0), V(p, 1, -e0, z0), V(p, 1, -e0, z1), V(q, 1, e1, z1)], col, 0.8);
        if (o.back) fan(n, [V(q, -1, e1, z0), V(p, -1, -e0, z0), V(p, 1, -e0, z0), V(q, 1, e1, z0)], col, 0.7);
      }
      x += gw * h * sx;
    }
  };
  // 挑簷的四坡屋頂：深褐色的瓦、一圈簷口立板、簷下封板、牆頂一道線腳
  const eaves = (x0, x1, z0, z1, rise = 2.6, ov = 2) => {
    const X0 = x0 - ov, X1 = x1 + ov, Z0 = z0 - ov, Z1 = z1 + ov, y = SF + 0.5, W = X1 - X0, D = Z1 - Z0, h = Math.min(W, D) / 2, top = y + rise, a = W >= D ? [[X0 + h, (Z0 + Z1) / 2], [X1 - h, (Z0 + Z1) / 2]] : [[(X0 + X1) / 2, Z1 - h], [(X0 + X1) / 2, Z0 + h]], p = (q, yy) => F.p(q[0], yy, q[1]), c = [[X0, Z1], [X1, Z1], [X1, Z0], [X0, Z0]];
    const T = (pts, k) => { const e = Math.hypot(pts[1][0] - pts[0][0], pts[1][2] - pts[0][2]); fan(TL, pts, roofC, k, pts.map((q) => { const s = ((q[0] - pts[0][0]) * (pts[1][0] - pts[0][0]) + (q[2] - pts[0][2]) * (pts[1][2] - pts[0][2])) / e; return [s / 1.6, (q[1] - y) / 0.75]; })); }, same = Math.abs(W - D) < 0.05;
    const tri = (i, k) => T([p(c[i], y), p(c[(i + 1) % 4], y), p(a[W >= D ? (i === 1 ? 1 : 0) : (i === 0 ? 0 : 1)], top)], k), quad = (i, u, v, k) => T(same ? [p(c[i], y), p(c[(i + 1) % 4], y), p(a[u], top)] : [p(c[i], y), p(c[(i + 1) % 4], y), p(a[u], top), p(a[v], top)], k);
    if (W >= D) { quad(0, 1, 0, 1); tri(1, 0.93); quad(2, 0, 1, 0.86); tri(3, 0.93); } else { tri(0, 1); quad(1, 1, 0, 0.93); tri(2, 0.86); quad(3, 0, 1, 0.93); }
    const w = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    c.forEach((q, i) => { const m = (i + 1) % 4, e = edge(q, c[m]); face(e.G, 0, e.w, SF, y, fascia, 0, 1, Q); fan(P, [p(w[i], SF), p(w[m], SF), p(c[m], SF), p(q, SF)], creamD, 0.62); const f = edge(w[i], w[m]); f.G.box(P, -0.5, f.w + 0.5, SF - 0.42, SF - 0.001, 0, 0.5, baseD, 'fd'); });
    for (const i of [1, 2, 3]) { const f = edge(w[i], w[(i + 1) % 4]); face(f.G, 0, f.w, PT, SF, cream, -0.01); } // 屋頂上看得到的側面、背面
  };

  // ================================================================ 平面：一圈牆。每一邊的樣式寫在第三格
  const g = GAP, PLAN = [
    [0, 0, 'tower'], [13.4, 0, 's'], [13.4, -g, 'gap'], [28.4, -g, 's'], [28.4, 0, 'banner'], [43.6, 0, 's'], [43.6, -g, 'gap'], [58.5, -g, 's'], [58.5, 0, 'tower'],            // 西南正面
    [71.9, 0, 'tower'], [71.9, -13.4, 's'], [71.9 - g, -13.4, 'gap'], [71.9 - g, -27.5, 's'], [71.9, -27.5, 'tower'], [71.9, -42, 'end'],                                       // 東南面
    [61.9, -42, 'hend'], [61.9, -58, 'rear'], [13.9, -58, 'hside'], [13.9, -80.2, 'nback'], [-3.6, -80.2, 's'], [-3.6, -83.9, 'svc'], [-57.4, -83.9, 'svc'],                    // 後巷、東北面、西北面
    [-57.4, -17.1, 'wtower'], [-41, -17.1, 's'], [-41, -17.1 - g, 'gap'], [-23, -17.1 - g, 'lside'], [-23, -9.15, 'tenant'], [-10.7, -9.15, 's'], [-10.7, -10.6, 'door'], [0, -10.6, 'side'], // 西邊、招牌牆、正門
  ];
  const BP = PLAN.map((p) => [p[0], p[1]]), UP = off(BP, -IN), M = PLAN.length, be = BP.map((p, i) => edge(p, BP[(i + 1) % M])), ue = UP.map((p, i) => edge(p, UP[(i + 1) % M])), DOOR = 28;

  // ================================================================ 基座
  const tymp = (G, x0, x1, y1, arch, z = -0.5) => { const r = (x1 - x0) / 2, pts = [[x0, YS], [x1, YS]]; if (arch) for (let i = 0; i <= 7; i++) { const a = Math.PI * i / 7; pts.push([x0 + r + Math.cos(a) * r, YS + Math.sin(a) * (y1 - YS)]); } else pts.push([x1, y1], [x0, y1]); fan(GL, pts.map(([x, y]) => G.p(x, y, z)), dark, 0.9 + 0.5 * rnd(x0, y1)); };
  const quoin = (G, x, s, z = 0.03, B = np) => { for (let i = 0; i < 9; i++) { const y = 0.35 + i * 0.62, w = i % 2 ? 0.42 : 0.74, a = s > 0 ? x : x - w; panel(B, G, a, a + w, y, y + 0.54, z, null, slate, i % 3 ? 1 : 0.9); } };
  // 騎樓的外牆：opens = [[x0, x1, 頂, 拱嗎]…]，中間是方柱子；d0、d1 兩端的柱子多厚（0 = 不畫，跟隔壁共用）
  const arcade = (e, opens, d0 = 1, d1 = 1) => {
    const G = e.G; wall(P, G, 0, e.w, YS, B0, opens.map(([x0, x1, y1, arch]) => ({ x0, x1, y0: YS, y1, arch })), base, { depth: 0.5, seg: 7 });
    let x = 0; [...opens, [e.w, e.w]].forEach((o, i) => {
      const dp = i === 0 ? d0 : i === opens.length ? d1 : 1; if (dp && o[0] - x > 0.01) { G.box(P, x, o[0], LO, YS, -dp, 0, base, 'fblr'); if (o[0] - x > 0.6) site.solid(x, o[0], -dp, 0, undefined, undefined, G); }
      if (o[0] - x > 1) { G.box(P, x - 0.02, o[0], 5.62, 5.86, 0, 0.16, baseD, 'flrd'); G.box(P, x - 0.02, o[0], 5.86, 6.16, 0, 0.3, baseD, 'flrtd'); G.box(np, x, o[0], GF - 0.2, 0.7, 0, 0.1, baseD, 'flrt'); }
      x = o[1];
    });
    for (const [x0, x1, y1, arch] of opens) {
      G.box(P, x0, x1, YB, YS, -1, -0.22, creamD, 'fbdt'); tymp(G, x0, x1, y1, arch); const c = (x0 + x1) / 2, m = Math.round((x1 - x0) / 1.9);
      for (let i = 1; i < m; i++) { const px = x0 + (x1 - x0) * i / m, f = (px - c) / ((x1 - x0) / 2), yt = arch ? YS + (y1 - YS) * Math.sqrt(1 - f * f) : y1; G.box(n, px - 0.04, px + 0.04, YS, yt, -0.5, -0.44, steel, 'flr', 0); }
      if (arch) { fan(P, [G.p(c - 0.26, y1 - 0.12, 0.3), G.p(c + 0.26, y1 - 0.12, 0.3), G.p(c + 0.4, B0, 0.3), G.p(c - 0.4, B0, 0.3)], trim); fan(P, [G.p(c - 0.26, y1 - 0.12, -0.1), G.p(c - 0.26, y1 - 0.12, 0.3), G.p(c - 0.4, B0, 0.3), G.p(c - 0.4, B0, -0.1)], trim, 0.8); fan(P, [G.p(c + 0.26, y1 - 0.12, 0.3), G.p(c + 0.26, y1 - 0.12, -0.1), G.p(c + 0.4, B0, -0.1), G.p(c + 0.4, B0, 0.3)], trim, 0.8); quoin(G, x0, -1); quoin(G, x1, 1); }
    }
  };
  // 不開放的基座：褐色牆、壁柱，中間是盲拱（米色）、鐵捲門或百葉
  const solidBase = (e, n0, kind, o = {}) => {
    const G = e.G, bw = e.w / n0, pw = Math.min(1.7, bw * 0.24); face(G, 0, e.w, YS, B0, base);
    for (let i = 0; i <= n0; i++) { const c = Math.max(pw / 2, Math.min(e.w - pw / 2, i * bw)); G.box(P, c - pw / 2, c + pw / 2, LO, YS, -0.35, 0.02, base, 'flr'); G.box(P, c - pw / 2 - 0.1, c + pw / 2 + 0.1, 5.7, YS, 0, 0.26, baseD, 'flrtd'); }
    for (let i = 0; i < n0; i++) {
      const a = (i ? i * bw + pw / 2 : pw), b = i === n0 - 1 ? e.w - pw : (i + 1) * bw - pw / 2, k = kind[i % kind.length], c = (a + b) / 2; fan(P, [G.p(a, YS, -0.35), G.p(b, YS, -0.35), G.p(b, YS, 0), G.p(a, YS, 0)], base, 0.5);
      if (k === 'arch') { face(G, a, b, LO, YS, creamD, -0.35, 0.9); tymp(G, a + 0.2, b - 0.2, 7.9, true, 0.012); if (!o.plain) { quoin(G, a, -1, 0.05); quoin(G, b, 1, 0.05); } }
      else if (k === 'roll') { face(G, a, b, 4.4, YS, base, -0.35, 0.85); face(G, a, b, LO, 4.4, C('#8a9093'), -0.35, 1, Q); for (let y = 0.6; y < 4.3; y += 0.6) panel(n, G, a, b, y, y + 0.05, -0.335, null, C('#5b6164')); }
      else { face(G, a, b, LO, YS, base, -0.35, 0.86); if (b - a > 2.6) { panel(n, G, c - 1.1, c + 1.1, 3.4, 4.5, -0.33, null, creamD, 0.8); for (let y = 3.5; y < 4.5; y += 0.25) panel(n, G, c - 1.05, c + 1.05, y, y + 0.07, -0.318, null, C('#8d7f68')); } }
    }
  };
  const big = (w, a = 7.8) => [[(w - a) / 2, (w + a) / 2, 8.15, true]], mid = (w) => [[0.4, w / 2 - 4.1, 7.5, false], [w / 2 - 2, w / 2 + 2, 8.0, true], [w / 2 + 4.1, w - 0.4, 7.5, false]];
  PLAN.forEach(([, , st], i) => {
    const e = be[i], G = e.G, front = i < 14;
    if (st === 's') face(G, 0, e.w, i < 14 ? YS : LO, B0, base, 0, 0.9);
    else if (front) arcade(e, st === 'gap' ? mid(e.w) : big(e.w, st === 'banner' ? 8.4 : 7.8), i === 0 ? 1.6 : i === 9 ? 0 : 1, i === 8 ? 2.8 : i === 13 ? 2.2 : 1);
    else if (st === 'end') { // 東南面騎樓的盡頭：開口通到後巷
      const x0 = 2.2, x1 = AD; face(G, 0, e.w, YS, B0, base); face(G, x1, e.w, LO, YS, base); face(G, x0, x1, YB, YS, base); G.box(P, e.w - 1.8, e.w, LO, YS, 0, 0.14, base, 'flr');
    } else if (st === 'side') { // 正門右邊：騎樓從這裡走出來
      const x1 = e.w - 1.6, x0 = e.w - AD; face(G, 0, e.w, YS, B0, base); face(G, 0, x0, LO, YS, base); face(G, x0, x1, YB, YS, base); G.box(P, e.w - 1.62, e.w, 5.62, YS, 0, 0.26, baseD, 'flrtd'); G.box(P, x0 - 1.6, x0, 5.62, YS, 0, 0.26, baseD, 'flrtd');
    } else if (st === 'hend') solidBase(e, 3, ['vent', 'arch', 'vent']);
    else if (st === 'rear') solidBase(e, 8, ['arch', 'vent', 'vent', 'arch', 'roll']);
    else if (st === 'hside') solidBase(e, 4, ['vent', 'roll', 'roll', 'arch']);
    else if (st === 'nback') solidBase(e, 3, ['arch', 'roll', 'vent']);
    else if (st === 'svc') solidBase(e, e.w > 60 ? 9 : 7, ['arch', 'roll', 'vent', 'arch', 'vent'], { plain: true });
    else if (st === 'wtower') solidBase(e, 3, ['vent', 'arch', 'vent']);
    else if (st === 'gap') solidBase(e, 3, ['vent', 'arch', 'vent']);
    else if (st === 'lside') face(G, 0, e.w, LO, B0, base);
    else if (st === 'tenant') { // 招牌牆的小方樓：拱裡是灰藍色的牆、兩塊素面招牌、一扇小門
      const a = 2.3, b = e.w - 2.3; wall(P, G, 0, e.w, YS, B0, [{ x0: a, x1: b, y0: YS, y1: 8.1, arch: true }], base, { depth: 0.6, seg: 8 }); for (const [x0, x1] of [[0, a], [b, e.w]]) { G.box(P, x0, x1, LO, YS, -0.6, 0, base, x0 ? 'fl' : 'fr'); G.box(P, x0 - 0.02, x1 + 0.02, 5.62, 6.16, 0, 0.26, baseD, 'flrtd'); }
      face(G, a, b, LO, YS, slateD, -0.6); const r = (b - a) / 2, pts = [[a, YS], [b, YS]]; for (let j = 0; j <= 8; j++) { const q = Math.PI * j / 8; pts.push([a + r + Math.cos(q) * r, YS + Math.sin(q) * 2.0]); } fan(P, pts.map(([x, y]) => G.p(x, y, -0.6)), creamD);
      G.box(P, a + 0.9, b - 0.9, 6.0, 7.0, -0.6, -0.42, paint('#3a3634', 1.2), 'flrtd'); G.box(P, a + 0.7, b - 0.7, 4.3, 5.4, -0.6, -0.45, paint('#e9ebec', 1.4), 'flrtd'); G.box(n, r + a - 0.2, r + a + 2, 0, 2.9, -0.6, -0.54, C('#5c6470'), 'flrt', 0); quoin(G, a, -1); quoin(G, b, 1);
      fan(P, [G.p(e.w / 2 - 0.26, 7.95, 0.2), G.p(e.w / 2 + 0.26, 7.95, 0.2), G.p(e.w / 2 + 0.4, B0, 0.2), G.p(e.w / 2 - 0.4, B0, 0.2)], trim);
    }
  });
  ring(BP, [[B0, 9.3, 0.22], [9.3, BT, 0.42]], baseD, { inn: UP, skip: [DOOR] });

  // ---- 騎樓裡面：地板、天花板、店面
  {
    const X1 = 71.9 - AD, col = C('#a3968a'), sh = [[0, -AD], [X1, -AD], [X1, -42]];
    rect(FL, 0, 71.9, -AD, -0.02, GF, col); rect(FL, X1, 71.9, -42, -AD, GF, col); site.floor(0, 71.9, -AD, 0, F); site.floor(X1, 71.9, -42, -AD, F);
    { const f = edge([0, -0.02], [71.9, -0.02]), r = edge([71.88, 0], [71.88, -42]), l = edge([0.01, -AD], [0.01, 0]), b = edge([71.9, -41.99], [X1, -41.99]); for (const q of [f, r, l, b]) face(q.G, 0, q.w, LO, GF, slateD, 0, 0.8); }
    { const cl = paint('#d9d2c4', 1.4); rect(P, 0, 71.2, -AD, -0.95, 5.6, cl, 0.75, true); rect(P, X1, 71.2, -42, -AD, 5.6, cl, 0.75, true); }
    [[sh[0], sh[1], [0.2, 13.2, 20.9, 28.6, 36, 43.4, 51, 58.7, 67.3]], [sh[1], sh[2], [0.2, 8.8, 15.9, 22.9, 30, 37.2]]].forEach(([a, b, xs], j) => {
      const e = edge(a, b), G = e.G; face(G, 0, e.w, 4.6, 5.6, cream, 0, 0.9);
      xs.slice(0, -1).forEach((x, i) => {
        const x0 = x + 0.35, x1 = xs[i + 1] - 0.35, m = Math.round((x1 - x0) / 1.5), k = rnd(i, j + 5); panel(CU, G, x0, x1, GF, 3.4, 0, [0, 0.29, m, 1], shop, 1 + 0.4 * k);
        G.box(P, x0, x1, 3.4, 4.6, 0, 0.16, [paint('#ddd6c8', 1.4), slate, paint('#8d7c70', 1.3), paint('#b9c2bd', 1.3)][Math.floor(k * 4)], 'fdt'); G.box(n, x0, x1, GF, 0.55, 0, 0.06, C('#4b4442'), 'ft', 0);
        for (const c of [0.42, 0.5, 0.58]) G.box(n, x0 + (x1 - x0) * c - 0.05, x0 + (x1 - x0) * c + 0.05, GF, 3.4, 0, 0.07, steel, 'flr', 0);
      });
      xs.forEach((x, i) => { const a0 = i ? x - 0.35 : 0, a1 = i === xs.length - 1 ? e.w : x + 0.35; G.box(P, a0, a1, 0, 4.6, 0, 0.2, creamD, 'flrt'); });
      site.seg(...a, ...b, undefined, undefined, F);
    });
    site.seg(0, -10.6, 0, -AD, undefined, undefined, F); site.seg(X1, -42, 61.9, -42, undefined, undefined, F); // 騎樓兩頭的牆
    for (let i = 14; i < M; i++) if (![14, DOOR, 29].includes(i)) site.seg(...BP[i], ...BP[(i + 1) % M], undefined, undefined, F);
    [[-10.7, -10.6], [-8.45, -10.6], [-8.45, -12], [-2.25, -12], [-2.25, -10.6], [0, -10.6]].forEach((p, i, q) => { if (i) site.seg(...q[i - 1], ...p, undefined, undefined, F); }); // 正門：門廳往裡凹
  }

  // ================================================================ 樓上
  const towerWins = (w, cs) => [[10.9, 13.9, false, BT, 14.6], [15.2, 18.0, true, 14.6, 18.6], [19.1, 21.9, true, 18.6, SF]].map(([a, b, arch, y0, y1]) => [y0, y1, cs.map((c) => hole(c, 1.9, a, b, arch))]);
  const COL = 0.45;
  const bayCols = (e, xs, y1, z = COL, r) => xs.forEach((x) => pillar(...e.at(x, z), BT, y1, r));
  const cap = (e, y = PT) => { e.G.box(P, -0.3, e.w + 0.3, y - 0.5, y, 0, 0.3, baseD, 'ftd'); };
  const gapWall = (e, o = {}) => { // 中間段：四扇長拱窗、中央兩根圓柱撐一道小簷
    const G = e.G, c = e.w / 2, hs = [-5.95, -1.45, 1.45, 5.95].map((d) => hole(c + d, 2, 10.9, 18.4, true)); glazed(G, 0, e.w, BT, YC, hs, cream, { flat: o.flat }); hs.forEach((h) => surround(G, h));
    face(G, 0, e.w, YC, PT, cream); cap(e); G.box(P, 0, e.w, YC, YC + 0.35, 0, 0.3, baseD, 'fd'); G.box(P, 0, e.w, YC + 0.35, YC + 0.8, 0, 0.5, baseD, 'ftd');
    G.box(P, c - 4.3, c + 4.3, YC, YC + 0.4, 0.3, 1.05, baseD, 'flrd'); G.box(P, c - 4.5, c + 4.5, YC + 0.4, YC + 0.85, 0, 1.25, baseD, 'flrtd'); bayCols(e, [c - 3.6, c + 3.6], YC, 0.62);
    if (o.sign) G.box(P, c - 7.2, c + 7.2, 20.5, 22.0, 0, 0.14, slateD, 'flrtd');
  };
  const blind = (e, xs, o) => xs.forEach((c, i) => { // 封起來的牆：貼上去的長拱窗，或只有一圈線腳的盲拱＋百葉
    const G = e.G, h = hole(c, 2.4, 11.2, 18.6, true), k = o.kind[i % o.kind.length]; surround(G, h, 0.18, 0.05, k === 'w'); if (k === 'w') { pane(G, h, 0.02); return; }
    if (o.vent) for (const y of [12.4, 16]) { panel(n, G, c - 0.9, c + 0.9, y, y + 0.55, 0.02, null, C('#8d8069')); for (let q = 0; q < 2; q++) panel(n, G, c - 0.85, c + 0.85, y + 0.1 + q * 0.22, y + 0.2 + q * 0.22, 0.034, null, C('#c9bb9f')); }
  });
  PLAN.forEach(([, , st], i) => {
    const e = ue[i], G = e.G, w = e.w;
    if (st === 's') face(G, 0, w, BT, i === 27 ? SF : i === 19 ? PT : SF, cream, 0, 0.92);
    else if (st === 'tower' || st === 'wtower') { for (const [y0, y1, hs] of towerWins(w, [w / 2 - 1.45, w / 2 + 1.45])) { glazed(G, 0, w, y0, y1, hs, cream, { flat: st === 'wtower' }); hs.forEach((h) => ledge(G, h)); } bayCols(e, [0.62, w - 0.62], SF); }
    else if (st === 'banner') { // 大廣告換成自己畫的織紋：菱形套菱形、上下一排三角
      face(G, 0, w, BT, SF); bayCols(e, [0.62, 2.0, w - 2.0, w - 0.62], SF); const a = w / 2 - 3.9, b = w / 2 + 3.9, y0 = 10.5, y1 = 22.3, X = (u) => a + (b - a) * u, Y = (v) => y0 + (y1 - y0) * v; G.box(P, a, b, y0, y1, 0, 0.12, paint('#8e2f2c', 1.2), 'flrtd', 3);
      const poly = (pts, col, z) => fan(P, pts.map(([u, v]) => G.p(X(u), Y(v), z)), col), ye = paint('#e3b23c', 1.35), ink = paint('#2b2423', 1.1), wh = paint('#efe6d2', 1.4);
      for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) [[0.235, ye], [0.19, ink], [0.12, wh], [0.055, paint('#8e2f2c', 1.2)]].forEach(([s, col], j) => { const u = 0.25 + q * 0.5, v = 0.24 + r * 0.26, hv = s * 0.53; poly([[u, v - hv], [u + s, v], [u, v + hv], [u - s, v]], col, 0.14 + j * 0.02); });
      for (const [v0, v1] of [[0.02, 0.085], [0.98, 0.915]]) for (let q = 0; q < 8; q++) { const u = q / 8 + 0.01, d = 0.105, p = [[u, v0], [u + d, v0], [u + d / 2, v1]]; poly(v1 > v0 ? p : p.reverse(), q % 2 ? wh : ye, 0.14); }
    } else if (st === 'gap') gapWall(e, { sign: i === 2, flat: i > 14 });
    else if (st === 'side') { const c = w - 4.6; for (const [y0, y1, hs] of towerWins(w, [c])) { glazed(G, 0, w, y0, y1, hs); hs.forEach((h) => ledge(G, h)); } bayCols(e, [w - 0.62, w - 8.2], SF); }
    else if (st === 'tenant') { // 六塊素面招牌
      face(G, 0, w, BT, SF); bayCols(e, [0.62, w - 0.62], SF); [['#efe9da', 20], ['#d8d2c2', 16.4], ['#efe9da', 12.8]].forEach(([c, y], r) => { for (const s of [-1, 1]) { const cw = 1.55 + 0.3 * rnd(r, s), x = w / 2 + s * 2.35; G.box(P, x - cw, x + cw, y, y + 1.9, 0, 0.12, (r + (s > 0)) % 3 === 1 ? slate : (r + (s > 0)) % 3 === 2 ? paint('#a9604a', 1.2) : paint(c, 1.45), 'flrtd'); } });
    } else if (st === 'lside') { face(G, 0, w, BT, SF); bayCols(e, [w - 0.62], SF); }
    else if (st === 'end') { for (const [y0, y1, hs] of towerWins(w, [w / 2 - 1.45, w / 2 + 1.45])) glazed(G, 0, w, y0, y1, hs, cream, { flat: true }); bayCols(e, [0.62], SF); }
    else if (st !== 'door') { // 後巷、東北、西北：壁柱（圓柱）＋拱窗／盲拱
      const m = st === 'rear' ? 8 : st === 'hend' ? 2 : st === 'hside' ? 3 : st === 'nback' ? 3 : w > 60 ? 9 : 7, b = w / m; face(G, 0, w, BT, PT); cap(e); blind(e, Array.from({ length: m }, (_, q) => b * (q + 0.5)), { kind: st === 'rear' ? 'wbbw' : st === 'svc' ? 'wbw' : 'wb', vent: st === 'rear' || st === 'hside' });
      const xs = Array.from({ length: m + 1 }, (_, q) => Math.max(0.6, Math.min(w - 0.6, b * q))); if (st === 'rear' || st === 'hend') xs.forEach((x) => pillar(...e.at(x, COL), BT, PT - 0.5, 0.38, 6)); // 看得近的那兩面是圓柱，其他用方壁柱
      else xs.forEach((x, q) => { if (m > 5 && q % 2) return; G.box(P, x - 0.38, x + 0.38, BT, PT - 0.5, 0, 0.3, trim, 'flr'); G.box(np, x - 0.55, x + 0.55, PT - 1.1, PT - 0.5, 0, 0.45, trim, 'flrd'); });
    }
  });
  // 小方樓的屋頂
  eaves(0.9, 12.5, -13.3, -0.9); eaves(29.3, 42.7, -13.3, -0.9); eaves(59.4, 71, -12.5, -0.9); eaves(59.4, 71, -41.1, -28.4); eaves(-22.1, -11.6, -21.5, -10.05); eaves(-56.5, -41.9, -30, -18);

  // ================================================================ 正門：褐色底牆、大圓拱玻璃、店名、玻璃雨棚
  {
    const e = edge([-11.6, -10.6], [0.9, -10.6]), G = e.G, c = 5.35 + 0.9, r = 4, YA = 17.9, Y6 = 6.2, sy = YA - r, a = c - r, b = c + r, D = -0.6;
    wall(P, G, 0, e.w, Y6, PT, [{ x0: a, x1: b, y0: Y6, y1: YA, arch: true }], base, { depth: 0.6, seg: 12 }); G.box(P, 0, e.w, PT - 0.75, PT - 0.35, 0, 0.3, baseD, 'fd'); G.box(P, 0, e.w, PT - 0.35, PT, 0, 0.55, baseD, 'ftd');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) pane(G, { x0: a + r * 2 / 3 * i, x1: a + r * 2 / 3 * (i + 1), y0: Y6 + (sy - Y6) / 2 * j, y1: Y6 + (sy - Y6) / 2 * (j + 1) }, D, { rows: 4, seed: i * 3 + j, k: 1.3 });
    { // 上面半圓：放射狀的窗框
      const pts = [[a, sy], [b, sy]]; for (let i = 1; i < 12; i++) { const q = Math.PI * i / 12; pts.push([c + Math.cos(q) * r, sy + Math.sin(q) * r]); } pts.splice(2, 0); fan(GL, pts.map(([x, y]) => G.p(x, y, D)), C('#2f5a5c'), 1.1);
      for (let i = 0; i <= 10; i++) { const q = Math.PI * i / 10, cs = Math.cos(q), sn = Math.sin(q), v = (d, s) => G.p(c + cs * d - sn * s, sy + sn * d + cs * s, D + 0.05); fan(S, [v(1.35, -0.05), v(r, -0.05), v(r, 0.05), v(1.35, 0.05)], WHITE, 1.1, Array(4).fill([AU(0.03), AV(0.02)])); }
      for (const rr of [1.35, 2.7]) for (let i = 0; i < 10; i++) { const q0 = Math.PI * i / 10, q1 = Math.PI * (i + 1) / 10, v = (q, d) => G.p(c + Math.cos(q) * d, sy + Math.sin(q) * d, D + 0.06); fan(S, [v(q0, rr - 0.05), v(q0, rr + 0.05), v(q1, rr + 0.05), v(q1, rr - 0.05)], WHITE, 1.1, Array(4).fill([AU(0.03), AV(0.02)])); }
    }
    hood(P, G, c, sy, r, 0.62, 0.16, trim, { seg: 12 }); for (const x of [a - 0.62, b]) G.box(P, x, x + 0.62, Y6, sy, 0, 0.16, trim, 'flr'); fan(P, [G.p(c - 0.3, YA - 0.1, 0.26), G.p(c + 0.3, YA - 0.1, 0.26), G.p(c + 0.42, YA + 0.85, 0.26), G.p(c - 0.42, YA + 0.85, 0.26)], trim);
    for (const [x0, x1] of [[0.9, a - 0.62], [b + 0.62, e.w - 0.9]]) if (x1 > x0) G.box(P, x0, x1, B0, BT, 0, 0.2, baseD, 'ftd');
    word(G, 'PLAZA MERDEKA', c, 19.4, 1.25, 0.04, 0.24, C('#f3ead2'), { sx: 0.86, th: 0.08 });
    // 門口：灰藍色的牆、往裡凹的玻璃門
    const x0 = 0.9, x1 = e.w - 0.9, da = c - 3.1, db = c + 3.1, dz = -1.5; for (const [p, q] of [[x0, da], [db, x1]]) face(G, p, q, LO, Y6, slateD, 0, 1); G.box(P, da, db, 4.3, Y6, dz, 0, slateD, 'fd'); face(edge([-11.6 + da, -10.6], [-11.6 + da, -12.1]).G, 0, 1.5, 0, 4.3, creamD, 0, 0.8); face(edge([-11.6 + db, -12.1], [-11.6 + db, -10.6]).G, 0, 1.5, 0, 4.3, creamD, 0, 0.8);
    panel(CU, G, da, db, GF, 3.2, dz, [0, 0.29, 6, 1], shop, 1.5); face(G, da, db, 3.2, 4.3, paint('#c9c2b4', 1.3), dz + 0.001); for (let i = 0; i <= 6; i++) { const x = da + (db - da) * i / 6; G.box(n, x - 0.05, x + 0.05, GF, 3.2, dz, dz + 0.08, steel, 'flr', 0); } for (const x of [da + 2.75, da + 3.4]) G.box(n, x - 0.03, x + 0.03, 0.9, 1.9, dz + 0.08, dz + 0.16, C('#8b8f90'), 'flr', 0);
    rect(FL, -10.7, 0, -12.1, -1.3, GF, C('#b0a79a')); site.floor(-10.7, -0.01, -12, -1.3, F); { const f = edge([-10.7, -1.3], [0, -1.3]), l = edge([-10.7, -9.15], [-10.7, -1.3]), q = edge([0, -1.3], [0, -1.6]); for (const z of [f, l, q]) face(z.G, 0, z.w, LO, GF, slate, 0, 0.85); }
    // 雨棚：白鋼架＋綠玻璃，兩根白圓柱
    const X0 = -11.1, X1 = -0.35, Z1 = -1.2, Z0 = -10.55, ya = 5.62, yb = 6.15; const f = [edge([X0, Z1], [X1, Z1]), edge([X1, Z1], [X1, Z0]), edge([X0, Z0], [X0, Z1])]; f.forEach((q) => { face(q.G, 0, q.w, ya, yb, white); inside(P, q.G, 0, q.w, ya, yb, 0.1, white, 0.8); }); for (const z of [Z1 - 0.02, -5.8]) F.box(P, X0 + 0.02, X1 - 0.02, ya - 0.08, yb - 0.04, z - 0.2, z, white, 'fbtd');
    rect(site.K('canopy'), X0, X1, Z0, Z1, yb, C('#7fb9ae')); for (let i = 1; i < 7; i++) { const x = X0 + (X1 - X0) * i / 7; F.box(np, x - 0.05, x + 0.05, ya + 0.05, yb - 0.02, Z0, Z1 - 0.2, white, 'dlrt'); }
    for (const x of [-9.7, -1.75]) { cyl(P, F, x, -2.7, 0.24, 0.24, GF, ya, trim, { seg: 10 }); cyl(np, F, x, -2.7, 0.34, 0.34, GF, 0.5, slate, { seg: 10, top: true }); site.post(x, -2.7, 0.3, F); }
  }
  // ---- 門口花圃：橢圓形、黑白路緣，立體黃字
  {
    const cx = 2.5, cz = 1.62, th = 0.27, ca = Math.cos(th), sa = Math.sin(th), L = 4.35, R = 0.98, m = 18, q = (u, v, y) => F.p(cx + u * ca - v * sa, y, cz + u * sa + v * ca), at = (i, k = 1) => { const a = Math.PI * 2 * i / m; return [Math.cos(a) * L * k, Math.sin(a) * R * k]; };
    const in1 = (i) => { const [u, v] = at(i); return [u * 0.965, v * 0.84]; };
    for (let i = 0; i < m; i++) { const [a, b] = [at(i + 1), at(i)], [c, d] = [in1(i), in1(i + 1)], col = i % 2 ? paint('#e6e4dc', 1.4) : C('#3a3a3a'); fan(P, [q(...a, -0.6), q(...b, -0.6), q(...b, 0.24), q(...a, 0.24)], col); fan(P, [q(...a, 0.24), q(...b, 0.24), q(...c, 0.24), q(...d, 0.24)], col, 0.95); }
    fan(Q, Array.from({ length: m }, (_, i) => q(...in1(m - i), 0.2)), C('#5a6a3a')); const fu = partUV(PARTS.FLOWER), su = partUV(PARTS.SHRUB);
    for (let i = 0; i < 16; i++) { // 一叢一叢的花（零件圖集裡的花叢，貼片）：前面一排、後面一排
      const u = -3.75 + 7.5 * i / 15, v = (i % 2 ? 0.5 : -0.42) * Math.sqrt(Math.max(0.1, 1 - (u / 4.4) ** 2)), a = th + 0.5 * (rnd(i, 3) - 0.5), w = 0.62 + 0.14 * rnd(i, 4), h = (i % 2 ? 0.52 : 0.8) + 0.12 * rnd(i, 5), px = cx + u * ca - v * sa, pz = cz + u * sa + v * ca, uv = i % 5 === 3 ? su : fu;
      site.N('partsA').quad(F.p(px - Math.cos(a) * w, 0.12, pz - Math.sin(a) * w), F.p(px + Math.cos(a) * w, 0.12, pz + Math.sin(a) * w), F.p(px + Math.cos(a) * w, 0.12 + h, pz + Math.sin(a) * w), F.p(px - Math.cos(a) * w, 0.12 + h, pz - Math.sin(a) * w), uv, WHITE, [1, 1, 1.15, 1.15]);
    }
    const e = edge([cx - ca * 4, cz - sa * 4], [cx + ca * 4, cz + sa * 4]); word(e.G, 'PLAZA MERDEKA', 4, 0.62, 0.95, -0.16, 0.02, yellow, { sx: 0.84, th: 0.1, back: true, B: P }); e.G.box(n, 0.2, 7.8, 0.5, 0.62, -0.12, -0.02, C('#6b665c'), 'fbt', 0); for (const x of [1, 4, 7]) e.G.box(n, x - 0.05, x + 0.05, 0.2, 0.5, -0.1, -0.04, C('#6b665c'), 'flrb', 0);
    const ps = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = a * L * 0.88, v = b * R * 0.8; return [cx + u * ca - v * sa, cz + u * sa + v * ca]; }); ps.forEach((p, i) => site.seg(...p, ...ps[(i + 1) % 4], undefined, undefined, F));
  }

  // ================================================================ 商場屋頂
  flat(A, UP, PT - 0.03, deckC);
  {
    const boxy = (x0, x1, z0, z1, y0, y1, col, top = deckC, B = P) => { F.box(B, x0, x1, y0, y1, z0, z1, col, 'fblr'); rect(A, x0, x1, z0, z1, y1, top); };
    boxy(-30, -6, -59, -19, PT - 0.05, 29.2, cream, C('#5f504c')); F.box(P, -30.25, -5.75, 28.7, 29.3, -19, -18.75, C('#9a7a70'), 'fblrt'); for (const x of [-30, -6]) F.box(P, x - 0.2, x + 0.2, 28.7, 29.5, -59, -19, paint('#9a7a70', 1.2), 'lrt');
    F.box(P, -30.3, -11, 26.2, 28.6, -19, -18.7, paint('#c8ccd0', 1.4), 'flrtd');                                                      // 原本是大店名：留素面板
    for (const [x0, x1, y0, y1, c, B] of [[-6, -2.4, 28.2, 27.4, C('#75605b'), A], [-2.4, 1.6, 27.4, 26.5, C('#3f6b5a'), GL], [1.6, 5.6, 26.5, 25.6, C('#75605b'), A]]) fan(B, [F.p(x0, y0, -18.4), F.p(x1, y1, -18.4), F.p(x1, y1, -56), F.p(x0, y0, -56)], c, 1); // 斜的採光屋頂
    { const f = edge([-6, -18.4], [5.6, -18.4]), b = edge([5.6, -56], [-6, -56]); fan(P, [f.G.p(0, PT - 0.05, 0), f.G.p(f.w, PT - 0.05, 0), f.G.p(f.w, 25.6, 0), f.G.p(0, 28.2, 0)], cream); fan(P, [b.G.p(0, PT - 0.05, 0), b.G.p(b.w, PT - 0.05, 0), b.G.p(b.w, 28.2, 0), b.G.p(0, 25.6, 0)], cream); const r = edge([5.6, -18.4], [5.6, -56]); face(r.G, 0, r.w, PT - 0.05, 25.6); }
    boxy(-54, -30, -66, -32, PT - 0.05, 25.4, cream); for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) F.box(n, -52 + i * 5, -48.2 + i * 5, 25.4, 26.9, -46 + j * 6, -42 + j * 6, C('#b4b9b9'), 'fblrt', 0);
    for (const [x0, z0, m, k] of [[-46, -58, 2, 2], [-27, -64, 4, 1]]) for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) cyl(Q, F, x0 + i * 3.1, z0 - j * 3.1, 1.4, 1.3, k > 1 ? 25.4 : PT, (k > 1 ? 25.4 : PT) + 2.4, C('#3f7fc0'), { seg: 8, top: true, m: 0 }); // 藍水塔
    F.box(P, 40, 43, PT - 0.05, 25, -28, -25, creamD, 'fblrt'); for (let i = 0; i < 4; i++) F.box(n, 16 + i * 3, 18 + i * 3, PT, 24, -17.5, -16, C('#c9cbc8'), 'fblrt', 0);
  }

  // ================================================================ 飯店：兩片板樓、電梯塔
  // 一面：下段一條條細長窗（窗間牆凸出來）、上段一排拱窗。cs：窗的中心
  const hotel = (e, cs, ww, o = {}) => {
    const G = e.G, w = e.w, d = 0.3, yb = o.yb ?? PT - 0.05; if (!cs.length) { face(G, 0, w, yb, HC); return; }
    let x = 0; for (const c of [...cs, null]) { const q = c === null ? w : c - ww / 2; G.box(P, x, q, H0, H1, -d, 0, cream, x === 0 ? 'fr' : c === null ? 'fl' : 'flr'); x = c + ww / 2; }
    face(G, 0, w, yb, H0); G.box(P, cs[0] - ww / 2, cs[cs.length - 1] + ww / 2, H0 - 0.001, H0, -d, 0, cream, 't'); G.box(P, cs[0] - ww / 2, cs[cs.length - 1] + ww / 2, H1, H1 + 0.001, -d, 0, cream, 'd'); face(G, 0, w, H1, H2 - 0.4);
    cs.forEach((c, i) => { const m = (H0 + H1) / 2; for (const [a, b] of [[H0, m], [m, H1]]) pane(G, hole(c, ww, a, b), -d, { cols: o.cols || 2, rows: Math.round((b - a) / (ww / (o.cols || 2))), seed: i, k: 1.1 }); });
    glazed(G, 0, w, H2 - 0.4, HC, cs.map((c) => hole(c, ww, H2, H3, true)), cream, { cols: o.cols || 2, k: 1.1, flat: !o.deep });
  };
  const spread = (w, m, sp) => Array.from({ length: m }, (_, i) => w / 2 + (i - (m - 1) / 2) * sp);
  const crown = (ps, para, sign) => { ring(ps, [[H1 + 0.15, H1 + 0.55, 0.3], [H1 + 0.55, HM, 0.6]], baseD); ring(ps, [[HC, HC + 0.6, 0.45], [HC + 0.6, HT, 0.95]], baseD); const q = off(ps, -0.5); q.forEach((p, i) => { const e = edge(p, q[(i + 1) % q.length]); face(e.G, 0, e.w, HT, para, sign === i ? paint('#97836a', 1.1) : cream); }); ring(q, [[para - 0.35, para, 0.25]], baseD); flat(A, q, para - 0.04, deckL); };
  {
    // 前面那一片（右）：中間往前凸，兩端的凹角各立兩截圓柱
    const X0 = 13, X1 = 61, Z0 = -57.1, Z1 = -42.2, ZF = -40.5, a = 15.3, b = 58.7, HPATH = [[X0, Z1], [a, Z1], [a, ZF], [b, ZF], [b, Z1], [X1, Z1], [X1, Z0], [X0, Z0]], he = HPATH.map((p, i) => edge(p, HPATH[(i + 1) % 8]));
    hotel(he[2], spread(he[2].w, 11, 3.9), 1.35, { deep: true }); hotel(he[6], spread(he[6].w, 11, 4), 1.8, { yb: PT, cols: 3 }); hotel(he[5], spread(he[5].w, 3, 4.2), 1.9, { yb: PT, cols: 3 }); for (const i of [0, 1, 3, 4, 7]) hotel(he[i], []);
    crown(HPATH, HP, 2); for (const x of [14.1, 59.9]) { pillar(x, -41.3, H0, H1, 0.4); pillar(x, -41.3, HM, HC, 0.4); }
    word(he[2].G, 'THE WATERFRONT HOTEL', 29, HT + 0.2, 2.15, 0, 0.32, C('#fbfbf4'), { sx: 0.92, th: 0.09, thin: true });
    // 後面那一片（左）
    const LP = [[-8.3, -60.5], [13, -60.5], [13, -79.3], [-8.3, -79.3]], le = LP.map((p, i) => edge(p, LP[(i + 1) % 4])); hotel(le[0], spread(le[0].w, 5, 3.85), 2, { cols: 3 }); hotel(le[1], spread(le[1].w, 3, 4.6), 2, { cols: 3, yb: PT }); hotel(le[2], spread(le[2].w, 5, 3.85), 2, { cols: 3, yb: PT }); hotel(le[3], spread(le[3].w, 3, 4.6), 2, { cols: 3 });
    crown(LP, HP - 0.8); F.box(P, -4.5, 12, HP - 0.85, HP + 1.4, -77, -64, cream, 'fblr'); rect(A, -4.5, 12, -77, -64, HP + 1.4, deckC); F.box(P, -4.9, 12.4, HP + 0.9, HP + 1.35, -77.4, -63.6, baseD, 'fblrtd');
    // 兩片之間接起來的那一段
    F.box(P, 8.5, 12.7, PT - 0.05, HC, -60.6, -52, creamD, 'flr'); rect(A, 8.5, 12.7, -60.5, -52, HC, deckC);
    // 電梯塔：三層挑簷
    const q0 = 13.7, q1 = 19.3, z0 = -52, z1 = -46.2, T = [[q0, z1], [q1, z1], [q1, z0], [q0, z0]]; T.forEach((p, i) => { const e = edge(p, T[(i + 1) % 4]); face(e.G, 0, e.w, HP - 0.05, 65, cream); }); for (const y of [57.6, 62.4]) ring(T, [[y, y + 0.35, 0.25], [y + 0.35, y + 0.75, 0.5]], baseD); ring(T, [[64.3, 65, 0.3]], baseD); rect(A, q0, q1, z0, z1, 64.96, deckC);
    F.box(P, 30, 46, HP - 0.05, HP + 1.6, -54, -46, creamD, 'fblrt');
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
