// 古晉 Riverside Majestic 酒店 Astana Wing（Jalan Tunku Abdul Rahman 和 Jalan Borneo 的街角，Hilton 對面）：
// 圓弧街角的藍玻璃裙樓，上面一圈白色弧形簷板寫著酒店名；右邊（Jalan Borneo）挑出一個深灰色方框、三塊大藍玻璃，底下是側門的樓梯；
// 左邊（正面）是車道和兩層退縮的露台。後面是白色高樓：空白的實牆、一條直的藍玻璃、一格一格的方窗。
// 街角牆腳真的有一大幅壁畫，這裡不照抄，只做幾塊灰藍色的素面板。
// 參考：/home/claude/refs/landmarks/riverside_majestic_streetview.png、riverside_majestic_plan_overlay.png
import { C, paint, shade, wall, panel, cyl, rod, fan, box, rectWalls, curtainUV, Frame } from '../lmkit.js';
const THREE = window.THREE, RAD = Math.PI / 180;

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), CU = site.K('curtain'), GL = site.K('glass'), A = site.K('awn'), S = site.K('lsign');
  const n = site.N('prop'), ng = site.N('glass'), nw = site.N('lwall');
  const white = paint('#f4f6f9'), pale = paint('#e4e6e9'), base = paint('#87929a', 1.15), block = paint('#9a9fa2', 1.2), beige = paint('#b39a86', 1.25);
  const blue = C('#4579b4'), deep = C('#2c48b0'), sky = C('#7ba3cb'), green = C('#738f90'), green2 = C('#5d7b80'), teal = C('#5f9399'), skirt = C('#3d6c74'), char = C('#3a3f45'), dark = C('#23272b'), win = C('#3d5560'), mull = C('#dfe3e4'), joint = C('#a2a7ab'), steel = C('#b9bdbf'), roofC = C('#a3a5a4');

  // ---- 尺寸
  const CX = 2.5, CZ = 2, RB = 16.75, RG = 16.45, RF = 17, NA = 16;       // 圓弧：牆腳、玻璃、簷板的半徑
  const Y1 = 4.6, Y2 = 13, Y3 = 17, DECK = 16, XW = 19.5, ZB = -18.2, ZN = 19, ZR = 15; // ZR：正面露台後面那道牆
  const at = (a, r) => [CX + r * Math.cos(a * RAD), CZ + r * Math.sin(a * RAD)];
  const aAt = (i) => 90 - 90 * i / NA;                                     // 從外面看由左到右：90°（正北）→ 0°（正西）
  const uvm = (x0, x1, y0, y1) => [x0 / 3, y0 / 3, x1 / 3, y1 / 3];

  // ---- 小工具
  const edge = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, a, b, y0, y1, col, k = 1, z = 0) => { const { G, w } = edge(a, b); panel(B, G, 0, w, y0, y1, z, uvm(0, w, y0, y1), col, k); return { G, w }; };
  const flat = (B, poly, y, col, k = 1, up = true) => { // 任意多邊形的水平面
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      let q = t.map((i) => poly[i]); const ar = (q[1][0] - q[0][0]) * (q[2][1] - q[0][1]) - (q[2][0] - q[0][0]) * (q[1][1] - q[0][1]);
      if ((ar > 0) === up) q = [q[0], q[2], q[1]];
      fan(B, q.map((p) => F.p(p[0], y, p[1])), col, k, q.map((p) => [p[0] / 3, p[1] / 3]));
    }
  };
  const arcRing = (B, r0, r1, y, col, k, up) => { for (let i = 0; i < NA; i++) { const a = at(aAt(i), r0), b = at(aAt(i + 1), r0), c = at(aAt(i + 1), r1), d = at(aAt(i), r1); flat(B, [a, b, c, d], y, col, k, up); } };
  const glassP = (G, x0, x1, y0, y1, z, col, k, np = 1) => { const u = curtainUV(0, np, 0, 1, 1, 1); panel(CU, G, x0, x1, y0, y1, z, [u[0], 0.28, u[2], 1], col, k); };
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  const jointsH = (G, x0, x1, ys, z = 0.015) => { for (const y of ys) panel(n, G, x0, x1, y - 0.025, y + 0.025, z, null, joint); };
  const jointsV = (G, xs, y0, y1, z = 0.015) => { for (const x of xs) panel(n, G, x - 0.025, x + 0.025, y0, y1, z, null, joint); };
  const seq = (a, b, st) => { const o = []; for (let v = a; v < b - 1e-3; v += st) o.push(v); return o; };

  // ================================================================ 圓弧街角
  // 白色簷板上的字：整圈簷板都用同一格貼圖（沒有字的地方取那一格角落的底色），所以不會有接縫
  const sign = kit.art(640, 110, (g, W, H) => {
    g.fillStyle = '#f2f4f5'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    const put = (t, font, y, width, col, sh) => { g.font = font; const k = width / g.measureText(t).width; g.save(); g.translate(W / 2, y); g.scale(k, 1); if (sh) { g.fillStyle = 'rgba(40,60,66,0.35)'; g.fillText(t, 2 / k, 2); } g.fillStyle = col; g.fillText(t, 0, 0); if (sh) { g.strokeStyle = col; g.lineWidth = 2.2; g.lineJoin = 'round'; g.strokeText(t, 0, 0); } g.restore(); };
    put('RIVERSIDE  MAJESTIC', '700 66px Georgia, "Times New Roman", "Noto Serif", serif', 60, 606, '#06506a', true);
    put('ASTANA WING', '600 25px "Barlow Condensed", "Arial Narrow", Arial, sans-serif', 95, 215, '#2a333d', false);
  });
  const signK = { r: 1.3, g: 1.31, b: 1.33 }, su = sign[0] + (sign[2] - sign[0]) * 0.004, sv = sign[3] - (sign[3] - sign[1]) * 0.03, blank = [su, sv, su + 1e-5, sv + 1e-5];
  // 圓弧分 16 段，字佔中間 11 段（約 62 度）
  const T0 = 2, TN = 11, TY0 = 13.55, TY1 = 16.6;
  const rows = [[1.75, blue], [1.2, sky], [1.75, blue], [1.0, deep], [1.75, sky], [0.95, deep]]; // 玻璃由下到上一排一排的高度、顏色
  const slabC = C('#7d8a98'), mural = [C('#6c7f96'), C('#5f7f90'), C('#727f93')]; // 用字牌那種乾淨的板子（灰泥的斑駁不適合）
  for (let i = 0; i < NA; i++) {
    const a = aAt(i), b = aAt(i + 1);
    // 牆腳：三大塊顏色略有不同的素面板
    const B0 = edge(at(a, RB), at(b, RB)); panel(S, B0.G, 0, B0.w, 0, Y1, 0, blank, mural[i < 5 ? 0 : i < 11 ? 1 : 2]);
    if (i % 2 === 0) jointsV(B0.G, [0.03], 0.35, Y1 - 0.14); jointsH(B0.G, 0, B0.w, [2.4]);
    B0.G.box(P, 0, B0.w, Y1 - 0.14, Y1, -0.3, 0.06, pale, 'ftd'); B0.G.box(n, 0, B0.w, 0, 0.3, 0, 0.05, C('#5b646c'), 'ft', 0);
    // 藍玻璃
    const g = edge(at(a, RG), at(b, RG)); let y = Y1;
    rows.forEach(([h, c], j) => {
      glassP(g.G, 0, g.w, y, y + h, 0, c, 0.88 + 0.3 * rnd(i, j)); y += h;
      if (j < rows.length - 1) g.G.box(n, 0, g.w, y - 0.045, y + 0.045, 0, 0.07, mull, 'ftd', 0);
    });
    g.G.box(ng, -0.05, 0.05, Y1, Y2, 0, 0.13, mull, 'flr', 0);
    // 白色簷板
    const f = edge(at(a, RF), at(b, RF)), put = (y0, y1, uv) => panel(S, f.G, 0, f.w, y0, y1, 0, uv, signK), t = i - T0;
    if (t >= 0 && t < TN) { const du = (sign[2] - sign[0]) / TN; put(Y2, TY0, blank); put(TY0, TY1, [sign[0] + du * t, sign[1], sign[0] + du * (t + 1), sign[3]]); put(TY1, Y3, blank); } else put(Y2, Y3, blank);
    f.G.box(P, 0, f.w, Y3, Y3 + 0.18, -0.45, 0.08, white, 'ftdb');
    face(P, at(b, RF - 0.42), at(a, RF - 0.42), DECK, Y3, white, 0.85);
    site.seg(...at(a, RB), ...at(b, RB));
  }
  arcRing(P, RG - 0.1, RF, Y2, white, 0.62, false);

  // ================================================================ 右側（Jalan Borneo）。牆面座標：x = 往上坡（往後）走幾公尺，從 z = 2 開始
  {
    const { G, w } = edge([XW, CZ], [XW, ZB]), RX = 7.6, RD = 3.4, BX0 = 0.35, BX1 = 10.6, BY0 = 8.3, BY1 = 15.4, BO = 1.15;
    // 簷板一路直直往後，方框後面那段下面是藍灰色的平板
    panel(S, G, 0, w, Y2, Y3, 0, blank, signK); G.box(P, 0, w, Y3, Y3 + 0.18, -0.45, 0.08, white, 'ftdbr');
    face(P, [XW - 0.42, ZB], [XW - 0.42, CZ], DECK, Y3, white, 0.85);
    panel(P, G, BX1 - 0.4, w, 8.5, Y2, -0.1, blank, C('#74869c')); G.box(P, BX1 - 0.4, w, Y2 - 0.02, Y2, -0.1, 0, white, 'd');
    jointsV(G, seq(BX1 + 1.5, w, 1.6), 8.6, Y2, -0.085); jointsH(G, BX1, w, [10.7], -0.085);
    // 玻璃收尾到方框之間：深色的窄牆（方框後面）
    panel(GL, G, 0, BX1, BY0, Y2, -0.35, null, char);
    // 深灰方框 + 三塊大玻璃
    const pw = 2.62, gp = (BX1 - BX0 - 3 * pw) / 4, py0 = 9.35, py1 = 14.35, hs = [0, 1, 2].map((i) => ({ x0: BX0 + gp + i * (pw + gp), x1: BX0 + gp + i * (pw + gp) + pw, y0: py0, y1: py1 }));
    wall(GL, G, BX0, BX1, BY0, BY1, hs, char, { z: BO, depth: 0.4, m: 0 });
    G.box(GL, BX0, BX1, BY0, BY1, -0.35, BO, char, 'lrtd', 0);
    G.box(ng, BX0 - 0.04, BX1 + 0.04, BY1 - 0.02, BY1 + 0.1, 0.02, BO + 0.06, shade(char, 1.5), 'flrt', 0); G.box(ng, BX0 - 0.04, BX1 + 0.04, BY0 - 0.02, BY0 + 0.12, BO, BO + 0.05, shade(char, 1.4), 'ftdlr', 0);
    hs.forEach((h, q) => {
      const r = [[1.75, green], [0.75, win], [1.25, deep], [1.25, deep]]; let y = py0;
      r.forEach(([dy, c], j) => { for (let i = 0; i < 3; i++) glassP(G, h.x0 + pw * i / 3, h.x0 + pw * (i + 1) / 3, y, y + dy, BO - 0.38, c, 0.95 + 0.3 * rnd(q * 3 + i, j)); y += dy; if (j < 3) G.box(n, h.x0, h.x1, y - 0.028, y + 0.028, BO - 0.38, BO - 0.3, mull, 'ftd', 0); });
      for (let i = 0; i <= 3; i++) { const x = h.x0 + pw * i / 3; G.box(n, Math.max(h.x0, x - 0.028), Math.min(h.x1, x + 0.028), py0, py1, BO - 0.38, BO - 0.27, mull, 'flr', 0); }
    });
    // 方框底下凹進去的側門
    const RY = 1.36;                                                        // 樓梯上面的平台高度
    face(P, at(0, RB), [XW - RD, CZ], 0, Y2, base, 0.85);                    // 左邊：圓弧牆的收尾
    panel(GL, G, 0, 3.4, 0, BY0, -RD, null, dark);                           // 門後面：深色玻璃
    G.box(S, 3.1, RX, 0, RY, -RD, -0.05, slabC, 'flt', 0, 1, blank); G.box(S, 0.55, 3.1, 0, RY, -RD, -1.2, slabC, 't', 0, 1, blank); G.box(S, 0, 0.55, 0, RY, -RD, -0.12, slabC, 'frt', 0, 1, blank);
    fan(P, [G.p(0, BY0, -RD), G.p(RX, BY0, -RD), G.p(RX, BY0, -0.35), G.p(0, BY0, -0.35)], white, 0.72);
    { const x0 = 0.75, x1 = 3.05; for (const x of [x0, (x0 + x1) / 2, x1]) G.box(ng, x - 0.05, x + 0.05, RY, RY + 2.7, -RD, -RD + 0.12, steel, 'flr', 0); G.box(ng, x0, x1, RY + 2.6, RY + 2.75, -RD, -RD + 0.14, steel, 'ftd', 0); panel(CU, G, 0, 3.4, RY + 2.9, BY0, -RD + 0.02, [0, 0, 3, 2], win); G.box(P, 2.35 + 0.95, 3.75, RY, BY0, -RD, -RD + 0.35, beige, 'flr'); }
    // 米色橫條牆板
    panel(P, G, 3.4, RX, RY, BY0, -RD + 0.3, uvm(3.4, RX, RY, BY0), beige);
    G.box(P, RX, RX + 0.02, 0, BY0, -RD, 0, beige, 'l');                     // 右邊側壁也是橫條
    for (const y of seq(RY + 0.45, BY0, 0.46)) { G.box(n, 3.75, RX, y - 0.03, y + 0.03, -RD + 0.3, -RD + 0.34, C('#6d5a4d'), 'ft', 0); G.box(n, RX - 0.03, RX, y - 0.03, y + 0.03, -RD + 0.3, -0.05, C('#6d5a4d'), 'lt', 0); }
    // 圓柱
    cyl(GL, F, XW - 0.42, CZ - 4.35, 0.42, 0.42, RY, BY0, C('#5a6067'), { seg: 14, m: 0 });
    // 樓梯：往裡爬 8 階，兩側不鏽鋼欄杆
    const ST = 8, sx0 = 0.55, sx1 = 3.1, t = 0.3, r = RY / ST;
    for (let i = 0; i < ST; i++) G.box(P, sx0, sx1, 0, r * (i + 1), 1.2 - t * (i + 1), 1.2 - t * i, pale, 'flrt', 3, i % 2 ? 0.9 : 1);
    for (const x of [sx0 + 0.06, (sx0 + sx1) / 2, sx1 - 0.06]) {
      const a = [1.1, r + 0.0], b = [1.2 - t * ST, RY];
      for (const h of [0.5, 0.95]) rod(n, G.p(x, a[1] + h, a[0]), G.p(x, b[1] + h, b[0]), 0.028, 0.028, steel);
      for (const f of [0, 0.5, 1]) { const z = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f; rod(n, G.p(x, y - 0.05, z), G.p(x, y + 0.97, z), 0.028, 0.028, steel); }
    }
    // 灰石塊矮牆（樓梯右邊的花台），一路到車庫前
    G.box(S, 3.1, 12.3, 0, 2.25, -0.4, 0.32, slabC, 'fblrt', 0, 1, blank); jointsH(G, 3.3, 12.3, [0.55, 1.1, 1.65], 0.335); jointsV(G, seq(4.2, 12.3, 0.9), 0, 2.2, 0.335);
    for (const x of seq(3.45, RX + 0.1, 1.35)) rod(n, G.p(x, 2.25, -0.05), G.p(x, 3.1, -0.05), 0.028, 0.028, steel); rod(n, G.p(3.45, 3.1, -0.05), G.p(RX, 3.1, -0.05), 0.03, 0.03, steel);
    // 後面的牆：白板、深灰柱、鐵捲門、百葉
    const roll = { x0: 13, x1: 15.7, y0: 0.05, y1: 4.1 }, lou = { x0: 16.7, x1: 19.4, y0: 4.7, y1: 7.7 }, low = { x0: 16.7, x1: 19.4, y0: 0.05, y1: 3.4 };
    wall(P, G, RX, 16.3, 0, 8.5, [roll], white, { depth: 0.35 }); wall(P, G, 16.3, w, 0, 4.1, [low], pale, { depth: 0.6 }); wall(P, G, 16.3, w, 4.1, 8.5, [lou], pale, { depth: 0.3 });
    G.box(GL, 11.5, 12.15, 0, 8.5, 0, 0.22, C('#5a6067'), 'flrt', 0); G.box(P, RX, w, 8.38, 8.5, -0.1, 0.1, white, 'ftdr');
    panel(P, G, roll.x0, roll.x1, roll.y0, roll.y1, -0.33, uvm(0, 2.7, 0, 4), block, 0.9); for (const y of seq(0.35, 4.1, 0.3)) G.box(n, roll.x0, roll.x1, y - 0.02, y + 0.02, -0.33, -0.3, C('#777c80'), 'ft', 0);
    G.box(n, roll.x0 - 0.12, roll.x1 + 0.12, 4.1, 4.5, 0, 0.3, steel, 'flrtd', 0);
    panel(GL, G, lou.x0, lou.x1, lou.y0, lou.y1, -0.28, null, dark); panel(GL, G, low.x0, low.x1, low.y0, low.y1, -0.58, null, dark);
    for (const y of seq(lou.y0 + 0.25, lou.y1, 0.3)) G.box(n, lou.x0, lou.x1, y - 0.04, y + 0.04, -0.28, -0.12, char, 'ftd', 0);
    G.box(n, 18.02, 18.08, low.y0, low.y1, -0.58, -0.5, steel, 'flr', 0); G.box(n, low.x0, low.x1, 2.3, 2.38, -0.58, -0.5, steel, 'ftd', 0);
    jointsV(G, [9.6, 16.3], 2.3, 8.38);
    site.seg(XW, CZ, XW, ZB); site.solid(XW - 0.1, XW + 1.2, CZ - 3.3, CZ - 0.4); site.solid(XW - 0.1, XW + 0.32, CZ - 12.3, CZ - 3.1);
  }

  // ================================================================ 正面左半：車道 + 兩層露台
  const xl = (z) => -19.5 + (17.2 - z) * 5 / 19;                             // 左邊斜的界線
  {
    const X1 = CX, X0 = -13.4, WL = xl(ZR);
    // 圓弧的收尾牆（面朝左）
    face(P, [X1, ZR], [X1, CZ + RB], 0, Y1, base, 0.95); face(GL, [X1, ZR], [X1, CZ + RG], Y1, Y2, char); { const e = edge([X1, ZR], [X1, CZ + RF]); panel(S, e.G, 0, e.w, Y2, Y3, 0, blank, signK); }
    // 後面的牆：底下白牆 + 深色玻璃門，上面深灰
    const { G, w } = edge([WL, ZR], [X1, ZR]), off = X0 - WL, doors = [[off + 1, off + 4.6], [off + 5.4, off + 10.4], [off + 11.2, off + 14.8]].map(([a, b]) => ({ x0: a, x1: b, y0: 0.14, y1: 3.3 }));
    wall(P, G, 0, w, 0, 4.75, doors, white, { depth: 0.2 });
    doors.forEach((h, q) => { const m = q === 1 ? 4 : 3, bw = (h.x1 - h.x0) / m; panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.18, null, q === 1 ? C('#40525a') : C('#2d3a40')); for (let i = 0; i <= m; i++) G.box(ng, Math.max(h.x0, h.x0 + bw * i - 0.05), Math.min(h.x1, h.x0 + bw * i + 0.05), h.y0, h.y1, -0.18, -0.08, steel, 'flr', 0); G.box(ng, h.x0, h.x1, 2.5, 2.6, -0.18, -0.08, steel, 'ftd', 0); });
    panel(GL, G, 0, w, 4.75, Y3, 0, null, char);
    for (const [a, b] of [[5.9, 8.9], [11.1, 14]]) for (let i = 0; i < 6; i++) glassP(G, 5.2 + i * 2.5, 5.2 + (i + 1) * 2.5, a, b, 0.03, win, 0.9 + 0.3 * rnd(i, a));
    for (const x of seq(1.9, w, 1.9)) G.box(ng, x - 0.03, x + 0.03, 14.2, Y3, 0, 0.05, shade(char, 1.5), 'flr', 0);
    G.box(P, 0, w, Y3, Y3 + 0.17, -0.45, 0.08, white, 'ftdblr'); face(P, [X1, ZR - 0.42], [WL, ZR - 0.42], DECK, Y3, white, 0.85);
    // 一樓左端：白色實牆，照外框的斜角
    const c0 = [-19.5, 17.2], c1 = [-13.4, 19.05]; const f1 = face(P, c0, c1, 0, 4.75, white); face(P, c1, [X0, ZR], 0, 4.75, white, 0.95); face(P, [WL, ZR], c0, 0, 4.75, white, 0.9);
    f1.G.box(nw, 0, f1.w, 0, 0.35, 0, 0.05, shade(pale, 0.7), 'ft'); jointsH(f1.G, 0, f1.w, [2.5]);
    { const m = f1.w / 2; f1.G.box(P, m - 1.35, m + 1.35, 1, 3.4, 0, 0.1, pale, 'flrtd'); panel(GL, f1.G, m - 1.2, m + 1.2, 1.15, 3.25, 0.115, null, win); for (const x of [m - 0.4, m + 0.4]) f1.G.box(n, x - 0.03, x + 0.03, 1.15, 3.25, 0.115, 0.15, mull, 'flr', 0); }
    // 車道地板、圓柱
    fan(P, [F.p(X0, 0.14, ZN), F.p(X1, 0.14, ZN), F.p(X1, 0.14, ZR), F.p(X0, 0.14, ZR)], C('#b9b6ae'), 1, [[0, 0], [8, 0], [8, 2], [0, 2]]); box(P, F, X0, X1, 0, 0.14, ZR, ZN, pale, 'f');
    for (const x of [-10.2, -4.6, 0.6]) { cyl(P, F, x, 18.1, 0.42, 0.42, 0.14, 4.75, white, { seg: 14 }); cyl(ng, F, x, 18.1, 0.46, 0.46, 0.14, 0.7, C('#6b7074'), { seg: 14, m: 0 }); site.post(x, 18.1, 0.45); }
    site.floor(X0, X1, ZR, ZN); site.seg(X1, ZR, X1, CZ + RB); site.seg(WL, ZR, X1, ZR); site.seg(...c0, ...c1); site.seg(...c1, X0, ZR);
    // 露台：白色樓板邊 + 青綠玻璃欄杆
    const terrace = (poly, y0, y1, ends, under) => {
      flat(P, poly, y1, C('#b9b6ae')); flat(under ? GL : P, poly, y0, under || white, under ? 1 : 0.62, false);
      for (let i = 0; i < ends; i++) {
        const e = edge(poly[i], poly[i + 1]), m = Math.max(1, Math.round(e.w / 1.9)), bw = e.w / m; panel(P, e.G, 0, e.w, y0, y1 + 0.12, 0, uvm(0, e.w, y0, y1), white);
        e.G.box(P, 0, e.w, y1 - 0.01, y1 + 0.12, -0.3, 0, white, 'tb');
        // 欄杆玻璃：兩面都看得到
        for (const [B, z0, z1, ff] of [[GL, -0.17, -0.13, 'fb']]) e.G.box(B, 0, e.w, y1 + 0.12, y1 + 1.15, z0, z1, teal, ff, 0, 1.15);
        e.G.box(ng, 0, e.w, y1 + 1.15, y1 + 1.21, -0.2, -0.1, steel, 'fbtd', 0); for (let q = 0; q <= m; q++) { const x = Math.min(e.w - 0.03, Math.max(0.03, q * bw)); e.G.box(ng, x - 0.03, x + 0.03, y1 + 0.12, y1 + 1.2, -0.21, -0.09, steel, 'fblr', 0); }
      }
    };
    terrace([[WL, ZR], c0, [-13, 19.2], [X1, CZ + RB + 0.2], [X1, ZR]], 4.75, 5.35, 3);
    const p2 = [[-15.6, ZR], [-15, 17.6], [X1, 18.2], [X1, ZR]]; terrace(p2, 9.35, 9.95, 2);
    // 上層露台底下掛著一片青綠色玻璃（往裡斜），後面是深色的底
    for (let i = 0; i < 2; i++) { const e = edge(p2[i], p2[i + 1]), m = Math.max(1, Math.round(e.w / 2.4)); for (let q = 0; q < m; q++) { const a = e.w * q / m, b = e.w * (q + 1) / m; fan(GL, [e.G.p(a, 7.75, -0.55), e.G.p(b, 7.75, -0.55), e.G.p(b, 9.35, -0.08), e.G.p(a, 9.35, -0.08)], skirt, 0.9 + 0.12 * (q % 2)); } }
    { const q = [[-15.2, ZR], [-14.5, 17.05], [X1, 17.65], [X1, ZR]]; flat(GL, q, 7.75, char, 0.8, false); }
  }

  // ================================================================ 左邊、後面的牆，裙樓屋頂
  const BL = [-9, -19.75], BR = [XW, ZB], LF = [xl(ZR), ZR];
  for (const [a, b] of [[BR, BL], [BL, LF]]) {
    const { G, w } = edge(a, b), hs = [1, 2, 3, 4, 5].map((i) => ({ x0: w * i / 6 - 1.1, x1: w * i / 6 + 1.1 }));
    wall(P, G, 0, w, 0, 8.6, hs.map((h) => ({ ...h, y0: 5.6, y1: 7.2 })), pale, { depth: 0.25 }); wall(P, G, 0, w, 8.6, Y3, hs.map((h) => ({ ...h, y0: 10, y1: 11.6 })), pale, { depth: 0.25 });
    for (const h of hs) for (const y of [5.6, 10]) panel(GL, G, h.x0, h.x1, y, y + 1.6, -0.23, null, win);
    G.box(P, 0, w, 8.5, 8.75, 0, 0.1, white, 'ftd'); G.box(P, 0, w, Y3, Y3 + 0.18, -0.45, 0.08, white, 'ftdblr'); { const c = edge(b, a); panel(P, c.G, 0, c.w, DECK, Y3, -0.42, uvm(0, c.w, DECK, Y3), white, 0.85); }
    jointsH(G, 0, w, [4.4, 13]); jointsV(G, seq(3, w, 3), 0.3, Y3);
    site.seg(...a, ...b);
  }
  site.seg(...LF, -19.5, 17.2);
  { const ring = [BR, BL, LF, [CX, ZR]]; for (let i = 0; i <= NA; i++) ring.push(at(aAt(i), RF - 0.2)); flat(A, ring, DECK, roofC); }

  // ================================================================ 高樓：三段（前段空白實牆、中段方窗、後段空白），中間一條凹進去的藍玻璃
  const FH = 3.2, FY = 17.6, NF = 16, fy = (j) => FY + j * FH;
  const TX = 17.3, T1 = { z0: -0.9, z1: 7, top: 74.6 }, ST = { z0: -3.1, z1: -0.9, top: 71.6 }, T2 = { z0: -10.6, z1: -3.1, top: 71 }, T3 = { z0: -17, z1: -10.6, top: 66 };
  // 一塊的屋頂：平頂 + 女兒牆
  const cap = (x0, x1, z0, z1, top, t = 0.4) => {
    box(A, F, x0 + t, x1 - t, top - 1, top - 1, z0 + t, z1 - t, roofC, 't', 0); // 屋頂面
    for (const e of rectWalls(F, x0 + t, x1 - t, z0 + t, z1 - t)) { const m = e.G; panel(P, new Frame(m.ax + m.tx * e.w, m.az + m.tz * e.w, -m.tx, -m.tz, -m.nx, -m.nz), 0, e.w, top - 1, top, 0, uvm(0, e.w, 0, 1), white, 0.85); }
    for (const [a, b, c, d] of [[x0, x1, z1 - t, z1], [x0, x1, z0, z0 + t], [x0, x0 + t, z0 + t, z1 - t], [x1 - t, x1, z0 + t, z1 - t]]) box(P, F, a, b, top, top, c, d, white, 't');
  };
  const floors = (top) => seq(fy(1), top - 1, FH);
  const tw = (a, b, y0, y1, holes, dp, col = white) => { const e = edge(a, b); wall(P, e.G, 0, e.w, y0, y1, holes, col, { depth: dp, kr: 0.8 }); jointsH(e.G, 0, e.w, floors(y1)); return e; };
  const D0 = DECK;

  // ---- 前段的右面（空白）：頂上一塊凹進去的方板
  {
    const e = edge([TX, T1.z1], [TX, T1.z0]), q = { x0: 1.3, x1: 6.6, y0: 66.6, y1: 72.4 };
    wall(P, e.G, 0, e.w, D0, T1.top, [q], white, { depth: 0.35 }); panel(P, e.G, q.x0, q.x1, q.y0, q.y1, -0.34, uvm(0, 5.3, 0, 5.8), pale, 0.94);
    { const h = 0.35, i = { x0: q.x0 + 0.55, x1: q.x1 - 0.55, y0: q.y0 + 0.55, y1: q.y1 - 0.55 }; e.G.box(P, i.x0, i.x1, i.y0, i.y1, -0.34, -h + 0.13, paint('#d3dcdd'), 'flrtd'); }
    jointsH(e.G, 0, e.w, floors(66)); jointsV(e.G, [e.w * 0.5], D0, 66);
  }
  // ---- 直的藍玻璃凹槽
  {
    const SX = TX - 0.95, e = edge([SX, ST.z1], [SX, ST.z0]);
    for (let j = 0; j <= NF; j++) { const y0 = j ? fy(j) : D0, y1 = Math.min(fy(j + 1), ST.top); for (let i = 0; i < 2; i++) { glassP(e.G, e.w * i / 2, e.w * (i + 1) / 2, y0, y0 + (y1 - y0) * 0.36, 0, deep, 0.9 + 0.3 * rnd(i, j)); glassP(e.G, e.w * i / 2, e.w * (i + 1) / 2, y0 + (y1 - y0) * 0.36, y1, 0, j % 4 === 2 ? sky : blue, 0.85 + 0.35 * rnd(i + 5, j)); } }
    face(P, [TX, ST.z1], [SX, ST.z1], D0, ST.top, white, 0.8); face(P, [SX, ST.z0], [TX, ST.z0], D0, ST.top, white, 0.95);
    e.G.box(P, 0, e.w, ST.top - 0.6, ST.top, -0.4, 0.25, white, 'ftd');
  }
  // ---- 中段：微微凸出來，每層兩個方窗（各兩扇）、底下一道窗台
  {
    const BX = TX + 0.55, e = edge([BX, T2.z0 + 7.5], [BX, T2.z0]), M = 0.5, GP = 0.42, ww = (e.w - 2 * M - GP) / 2, wx = [M, M + ww + GP];
    face(P, [TX - 0.95, T2.z1], [BX, T2.z1], D0, T2.top, white, 0.97); face(P, [BX, T2.z0], [TX - 0.5, T2.z0], D0, T2.top, white, 0.9);
    panel(P, e.G, 0, e.w, D0, FY, 0, uvm(0, e.w, D0, FY), white);
    for (let j = 0; j < NF; j++) {
      const y = fy(j), hs = wx.map((x) => ({ x0: x, x1: x + ww, y0: y + 0.7, y1: y + 2.8 }));
      wall(P, e.G, 0, e.w, y, y + FH, hs, white, { depth: 0.55, kr: 0.78 });
      hs.forEach((h, i) => {
        panel(GL, e.G, h.x0, h.x1, h.y0, h.y1, -0.53, null, rnd(i, j) > 0.7 ? C('#6d9296') : C('#4a6870'), 0.85 + 0.5 * rnd(i + 3, j));
        const m = (h.x0 + h.x1) / 2; e.G.box(n, m - 0.05, m + 0.05, h.y0, h.y1, -0.53, -0.44, mull, 'flr', 0); e.G.box(n, h.x0, h.x1, h.y0 + 0.62, h.y0 + 0.7, -0.53, -0.45, mull, 'ftd', 0);
      });
      e.G.box(P, 0.25, e.w - 0.25, y + 0.5, y + 0.7, 0, 0.2, white, 'flrtd');
    }
    panel(P, e.G, 0, e.w, fy(NF), T2.top, 0, uvm(0, e.w, 0, 3), white);
    e.G.box(P, -0.05, e.w + 0.05, T2.top - 0.35, T2.top, 0, 0.18, white, 'flrtd');
    cap(0.0, BX, T2.z0, T2.z1, T2.top);
  }
  // ---- 後段的右面（空白、矮一截、退進去一點）
  { const X3 = TX - 0.5, e = tw([X3, T3.z1], [X3, T3.z0], D0, T3.top, [], 0); jointsV(e.G, [3.2], D0, T3.top - 1); e.G.box(nw, 0, e.w, T3.top - 1.6, T3.top - 1.45, 0, 0.12, white, 'ftdr');
    // 南面：三排窗
    const s = edge([X3, T3.z0], [0, T3.z0]), xs = [2.6, 8.4, 14.2].map((x) => [x - 1.05, x + 1.05]);
    panel(P, s.G, 0, s.w, D0, FY, 0, uvm(0, s.w, D0, FY), white);
    for (let j = 0; j < 14; j++) { const y = fy(j), hs = xs.map(([a, b]) => ({ x0: a, x1: b, y0: y + 0.9, y1: y + 2.5 })); wall(P, s.G, 0, s.w, y, y + FH, hs, white, { depth: 0.3 }); hs.forEach((h, i) => { panel(GL, s.G, h.x0, h.x1, h.y0, h.y1, -0.28, null, win, 0.8 + 0.5 * rnd(i, j)); s.G.box(nw, h.x0 - 0.15, h.x1 + 0.15, h.y0 - 0.12, h.y0, 0, 0.14, white, 'flrtd'); }); }
    panel(P, s.G, 0, s.w, fy(14), T3.top, 0, uvm(0, s.w, 0, 4), white); jointsH(s.G, 0, s.w, floors(T3.top));
    cap(0, X3, T3.z0, T3.z1, T3.top);
    // 中段高出後段的那一面、前段高出中段的那一面
    face(P, [X3, T2.z0], [0, T2.z0], T3.top - 1, T2.top, white); }
  face(P, [TX, T1.z0], [0, T1.z0], T2.top - 1.2, T1.top, white);
  { box(A, F, 0, TX - 0.95, ST.top - 1, ST.top - 1, ST.z0, ST.z1, roofC, 't', 0); face(P, [0, ST.z0], [0, ST.z1], ST.top - 1.2, ST.top, white, 0.9); face(P, [TX - 1.3, ST.z1], [TX - 1.3, ST.z0], ST.top - 1, ST.top, white, 0.8); }

  // ---- 左面（東）：兩排窗 + 直條
  { const e = edge([0, T3.z0], [0, T1.z1]), xs = [2.4, 6, 9.6, 13.4].map((x) => [x - 0.95, x + 0.95]);
    panel(P, e.G, 0, e.w, D0, FY, 0, uvm(0, e.w, D0, FY), white);
    for (let j = 0; j < 15; j++) { const y = fy(j), hs = xs.map(([a, b]) => ({ x0: a, x1: b, y0: y + 0.9, y1: y + 2.5 })); if (j > 8) hs.push({ x0: 18, x1: 21.6, y0: y + 0.7, y1: y + 2.6 }); wall(P, e.G, 0, e.w, y, y + FH, hs, white, { depth: 0.3 }); hs.forEach((h, i) => { panel(GL, e.G, h.x0, h.x1, h.y0, h.y1, -0.28, null, win, 0.8 + 0.5 * rnd(i + 7, j)); e.G.box(nw, h.x0 - 0.15, h.x1 + 0.15, h.y0 - 0.12, h.y0, 0, 0.14, white, 'flrtd'); }); }
    const y = fy(15), z = -T3.z0; panel(P, e.G, 0, z + T3.z1, y, T3.top, 0, uvm(0, 6, 0, 1), white); panel(P, e.G, z + T3.z1, z + T1.z0, y, T2.top, 0, uvm(0, 10, 0, 5), white); panel(P, e.G, z + T1.z0, e.w, y, T1.top, 0, uvm(0, 8, 0, 8), white);
    jointsH(e.G, 0, e.w, floors(T3.top)); }

  // ---- 北面（窄的正面）：整條藍玻璃 + 直的鰭片，右邊白牆上一排小窗
  {
    const e = edge([0, T1.z1], [TX, T1.z1]), G = e.G, a = 2.2, b = 11.6, NP = 6, pw = (b - a) / NP, GT = 70.4, sw = [13.1, 14.3];
    panel(P, G, 0, a, D0, T1.top, 0, uvm(0, a, D0, T1.top), white); panel(P, G, a, b, GT, T1.top, 0, uvm(a, b, GT, T1.top), white); panel(P, G, b, sw[0] - 0.5, D0, T1.top, 0, uvm(b, sw[0] - 0.5, D0, T1.top), white);
    for (let j = 0; j <= NF; j++) {
      const y0 = j ? fy(j) : D0, y1 = Math.min(fy(j + 1), GT); if (y1 <= y0) continue;
      for (let i = 0; i < NP; i++) { glassP(G, a + pw * i, a + pw * (i + 1), y0, y0 + (y1 - y0) * 0.35, -0.25, deep, 0.95 + 0.3 * rnd(i, j + 30)); glassP(G, a + pw * i, a + pw * (i + 1), y0 + (y1 - y0) * 0.35, y1, -0.25, (i + j) % 5 === 0 ? deep : blue, 0.85 + 0.35 * rnd(i + 9, j)); }
      G.box(ng, a, b, y0 - 0.06, y0 + 0.06, -0.25, -0.12, C('#7f9fc4'), 'ftd', 0);
    }
    for (const [x, s] of [[a, 1], [b, -1]]) { const p = [G.p(x, D0, s > 0 ? 0 : -0.25), G.p(x, D0, s > 0 ? -0.25 : 0), G.p(x, GT, s > 0 ? -0.25 : 0), G.p(x, GT, s > 0 ? 0 : -0.25)]; fan(P, p, white, 0.8); }
    fan(P, [G.p(a, GT, -0.25), G.p(b, GT, -0.25), G.p(b, GT, 0), G.p(a, GT, 0)], white, 0.6);
    for (let i = 0; i <= NP; i++) { const x = a + pw * i; G.box(GL, x - 0.07, x + 0.07, D0, GT, -0.25, i % 2 ? 0.2 : 0.42, i % 2 ? C('#5578b4') : deep, 'flr', 0); }
    // 右邊那一排小窗
    const w0 = sw[0] - 0.5; panel(P, G, w0, e.w, D0, FY, 0, uvm(w0, e.w, D0, FY), white);
    for (let j = 0; j < NF; j++) { const y = fy(j), h = { x0: sw[0], x1: sw[1], y0: y + 0.8, y1: y + 2.5 }; wall(P, G, w0, e.w, y, y + FH, [h], white, { depth: 0.35 }); panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.33, null, win, 0.9 + 0.4 * rnd(j, 2)); G.box(nw, h.x0 - 0.12, h.x1 + 0.12, h.y0 - 0.12, h.y0, 0, 0.14, white, 'flrtd'); }
    panel(P, G, w0, e.w, fy(NF), T1.top, 0, uvm(w0, e.w, fy(NF), T1.top), white); jointsH(G, 0, a, floors(T1.top)); jointsH(G, b, e.w, floors(T1.top));
    // 頂上一階一階的灰色橫鰭片
    for (let i = 0; i < 5; i++) { const y = 57.5 + i * 3.2; G.box(GL, 0.3, a + 0.6 + pw * (i + 0.3), y, y + 0.28, 0, 0.75, C('#9aa1a8'), 'flrtd', 0); }
  }
  cap(0, TX, T1.z0, T1.z1, T1.top);
  // 屋頂機房、冷卻水塔
  box(P, F, 3, 11, T2.top - 1, T2.top + 1.6, -9, -5, pale); box(P, F, 3.5, 9, T3.top - 1, T3.top + 1.2, -15.5, -12.5, pale); for (let i = 0; i < 3; i++) cyl(n, F, 5 + i * 2.6, 3, 0.9, 0.9, T1.top - 1, T1.top + 0.3, steel, { seg: 10, m: 0, top: true });

  // ================================================================ 左邊矮一截的玻璃樓
  {
    const X0 = -11, Z0 = -8, Z1 = 8, H = 45, y0 = DECK, FN = 9, fh = (H - 1.4 - y0) / FN;
    for (const e of [edge([X0, Z1], [0, Z1]), edge([0, Z0], [X0, Z0]), edge([X0, Z0], [X0, Z1])]) {
      const N = Math.round(e.w / 1.8), side = e.w > 12;
      for (let j = 0; j < FN; j++) { const y = y0 + j * fh, m = N; for (let i = 0; i < m; i += 3) { const q = Math.min(3, m - i); panel(CU, e.G, e.w * i / m, e.w * (i + q) / m, y, y + fh, 0, [0, 0, q, 1], (i + j) % 5 === 0 ? green2 : green, 0.9 + 0.2 * rnd(i, j + 60)); } e.G.box(ng, 0, e.w, y - 0.09, y + 0.09, 0, 0.1, mull, 'ftd', 0); }
      e.G.box(P, -0.05, e.w + (side ? 0.05 : 0), H - 1.4, H, -0.3, 0.12, white, 'flrtd'); e.G.box(P, 0, 0.5, y0, H - 1.4, -0.2, 0.12, white, 'flr'); e.G.box(P, e.w - 0.5, e.w, y0, H - 1.4, -0.2, 0.12, white, 'flr');
    }
    { face(P, [0, 8], [0, 7], DECK, H, white, 0.9); }
    cap(X0, 0, Z0, Z1, H, 0.4); box(P, F, -8, -3, H - 1, H + 1.5, -5, 0, pale);
  }
}
