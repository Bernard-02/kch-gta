// Wisma Bukit Mata（Jalan Tunku Abdul Rahman，貓雕像對面）：白色的長條辦公樓。
// 樓上七排、每排 20 個一樣的方窗（白色斜邊的凹框、深色玻璃）；東南端一根素白的高牆墩＋矮一截、窗戶錯半層的樓梯間，西北端一階一階退後的素白牆；
// 底下兩層裙樓比樓身寬：一圈厚重的白色簷板，每隔 10 公尺有一對往上翹的尖角；正面再往外挑三座雨庇（第 36 版照 2026-02 街景重做）：白色簷板兩頭往上勾、外緣往外斜，
// 中間那座掛渣打銀行的深藍招牌（只放字），西北端兩層樓是 QUALITY CONCRETE HOLDINGS BERHAD；雨庇之間是白色矮牆花台、樹籬。
// 參考：/home/claude/refs/landmarks/wisma_bukit_mata_sv1.jpg、wisma_bukit_mata_sv2.jpg、wisma_sat.jpg（位置和高度是用兩張街景交會量出來的）
import { C, paint, shade, panel, fan, box, curtainUV, cyl, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), K = site.K('curtain'), GL = site.K('glass'), Q = site.K('prop'), A = site.K('awn'), n = site.N('prop'), nw = site.N('lwall'), S = site.K('lsign');
  const u0 = [P, nw].map((B) => B.u.length); // 蓋完再把灰泥貼圖放大（素面的油漆牆才不會像大理石）
  const white = paint('#f1f3f7', 1.68), soff = paint('#c9cac8', 1.3), glassC = shade(C('#5b6470'), 1.15), shop = C('#46544f'), dark = C('#23282b'), frameC = C('#d5d8d8'), tile = C('#4c342d'), deck = C('#74777a'), steel = C('#a9adad'), navy = C('#1d2f52');
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 高度
  const WB = 10.35, FH = 3.55, WH = 2.15, NR = 7, ROOF = 34.9, TOP = 35.7, PIER = 36.5, STAIR = 32.3; // 最下面一排窗的窗台、層高、窗高、幾排
  const EB = 8.35, ET = 9.95, DECK = 9.1, GF = 0.14, EW = EB + 0.1;                                                       // 裙樓簷板的底和頂、裙樓屋頂、騎樓地板、裙樓的牆頂（伸進簷下一點，不留縫）

  // ---- 小工具
  const E = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (B, pts, y, col, k = 1) => fan(B, pts.map((p) => F.p(p[0], y, p[1])), col, k, pts.map((p) => [p[0] / 3, p[1] / 3])); // 凸的水平面，從上面看逆時針
  // 一條「天際線」板：st 是由左到右的 [x, 頂, 底]，厚度從 z0 到 z1。頂和底可以彎、可以跳階（同一個 x 給兩次）
  const skyline = (B, G, st, z0, z1, col, o = {}) => {
    for (let i = 0; i < st.length - 1; i++) {
      const [xa, ya, ba] = st[i], [xb, yb, bb] = st[i + 1], q = (x, y, z) => G.p(x, y, z);
      if (xb - xa > 1e-4) {
        fan(B, [q(xa, ba, z1), q(xb, bb, z1), q(xb, yb, z1), q(xa, ya, z1)], col, 1);
        if (o.back) fan(B, [q(xb, bb, z0), q(xa, ba, z0), q(xa, ya, z0), q(xb, yb, z0)], col, 0.8);
      }
      if (Math.abs(ya - yb) + xb - xa > 1e-4) fan(B, [q(xa, ya, z1), q(xb, yb, z1), q(xb, yb, z0), q(xa, ya, z0)], col, 0.97);
      if (Math.abs(ba - bb) + xb - xa > 1e-4) fan(B, [q(xa, ba, z0), q(xb, bb, z0), q(xb, bb, z1), q(xa, ba, z1)], col, 0.62);
    }
    const a = st[0], b = st[st.length - 1];
    if (o.ends !== false) { fan(B, [G.p(a[0], a[2], z0), G.p(a[0], a[2], z1), G.p(a[0], a[1], z1), G.p(a[0], a[1], z0)], col, 0.92); fan(B, [G.p(b[0], b[2], z1), G.p(b[0], b[2], z0), G.p(b[0], b[1], z0), G.p(b[0], b[1], z1)], col, 0.92); }
  };
  // 一面窗格牆：每一格是「窄窄的白框 → 斜斜的窗台和垂直的側壁 → 深色玻璃」。x0 起、每格 p 寬、n 格，窗寬 ww
  const DP = 0.42, SL = 0.72; // 玻璃退多深、斜窗台多高
  const windows = (G, x0, p, cols, ww, y0, rows, o = {}) => {
    const m = (p - ww) / 2, pane = o.pane || 3, w = p * cols, wh = o.wh || WH, ytop = o.top;
    for (let j = 0; j <= rows; j++) { // 橫的白帶
      const a = j ? y0 + (j - 1) * FH + wh : o.bot, b = j < rows ? y0 + j * FH - SL : ytop;
      if (b > a) face(P, G, x0, x0 + w, a, b, white);
    }
    for (let j = 0; j < rows; j++) {
      const yb = y0 + j * FH, yt = yb + wh, ys = yb - SL;
      for (let i = 0; i <= cols; i++) { const a = i ? x0 + i * p - m : x0, b = i < cols ? x0 + i * p + m : x0 + w; face(P, G, a, b, ys, yt, white); } // 直的白框
      for (let i = 0; i < cols; i++) {
        const a = x0 + i * p + m, b = a + ww, q = (x, y, z) => G.p(x, y, z), e = 0.1;
        fan(P, [q(a, ys, 0), q(b, ys, 0), q(b - e, yb, -DP), q(a + e, yb, -DP)], white, 0.96);             // 斜的窗台
        fan(P, [q(a, ys, 0), q(a + e, yb, -DP), q(a + e, yt, -DP), q(a, yt, 0)], white, 0.8);              // 兩邊側壁
        fan(P, [q(b - e, yb, -DP), q(b, ys, 0), q(b, yt, 0), q(b - e, yt, -DP)], white, 0.8);
        fan(P, [q(a + e, yt, -DP), q(b - e, yt, -DP), q(b, yt, 0), q(a, yt, 0)], white, 0.55);             // 窗頂
        panel(K, G, a + e, b - e, yb, yt, -DP, [0, 0, pane, 1], glassC, 0.75 + 0.5 * rnd(i + (o.seed || 0), j));
      }
    }
  };
  // 一圈女兒牆（牆已經畫到 y）：裡面那一側和頂
  const parapet = (pts, y, h, t, col, closed = true) => {
    const N = pts.length, nr = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; };
    const inn = pts.map((p, i) => { const n0 = nr(pts[(i + N - 1) % N], p), n1 = nr(p, pts[(i + 1) % N]), dt = n0[0] * n1[1] - n0[1] * n1[0]; return Math.abs(dt) < 1e-3 ? [p[0] - n1[0] * t, p[1] - n1[1] * t] : [p[0] - t * (n1[1] - n0[1]) / dt, p[1] - t * (n0[0] - n1[0]) / dt]; });
    for (let i = 0; i < (closed ? N : N - 1); i++) {
      const a = pts[i], b = pts[(i + 1) % N], c = inn[(i + 1) % N], d = inn[i], v = (p, yy) => F.p(p[0], yy, p[1]);
      fan(P, [v(a, y), v(b, y), v(c, y), v(d, y)], col, 1); fan(P, [v(c, y - h), v(d, y - h), v(d, y), v(c, y)], col, 0.8);
    }
  };

  // ================================================================ 樓身
  const ZF = 7, XL = -27.7, XR = 26.6, XN = 29, XW = 19.4, GX = -26, PT = 2.59, NW = 20;
  const X2 = -30.4, X3 = -33.2;
  { // 正面：20 × 7 格方窗，兩邊素牆
    const f = E([XL, ZF], [XR, ZF]);
    windows(f.G, GX - XL, PT, NW, 2.08, WB, NR, { bot: DECK - 0.2, top: TOP });
    face(P, f.G, 0, GX - XL, DECK - 0.2, TOP, white); face(P, f.G, GX - XL + PT * NW, f.w, DECK - 0.2, TOP, white);
  }
  { // 背面：同樣的節奏，窗寬一倍
    const b1 = E([XN, -7.5], [XW, -7.5]), b2 = E([XW, -10.8], [X2, -10.8]);
    face(P, b1.G, 0, b1.w, DECK - 0.2, TOP, white);
    windows(b2.G, 1.4, 4.7, 10, 4.0, WB, NR, { bot: DECK - 0.2, top: TOP, pane: 5, seed: 40 });
    face(P, b2.G, 0, 1.4, DECK - 0.2, TOP, white); face(P, b2.G, 48.4, b2.w, DECK - 0.2, TOP, white);
  }
  { // 西北端：退一階的素白牆，靠後面那一角一排小窗
    const a = E([XR, ZF], [XR, 3.1]), b = E([XR, 3.1], [XN, 3.1]), c = E([XN, 3.1], [XN, -7.5]), d = E([XW, -7.5], [XW, -10.8]);
    for (const e of [a, b, c, d]) face(P, e.G, 0, e.w, DECK - 0.2, TOP, white);
    for (let j = 1; j < NR; j++) { const y = WB + j * FH + 0.2; c.G.box(n, 9.5, 10.1, y, y + 1.35, 0, 0.03, C('#3a4046'), 'f', 0); c.G.box(nw, 9.4, 10.2, y - 0.12, y, 0, 0.12, white, 'ftlr'); }
  }
  { // 東南端：素白的高牆墩（比樓身高一點、退一點）＋樓梯間（矮一截，窗戶錯開半層，轉角兩面都有）
    const z1 = 6.3, ZB = 0.4;
    const s = E([XL, z1], [XL, ZF]), g = E([X2, z1], [XL, z1]), r = E([X2, -10.8], [X2, z1]);
    face(P, s.G, 0, s.w, DECK - 0.2, TOP, white);
    face(P, g.G, 0, g.w, DECK - 0.2, PIER, white); face(P, r.G, 0, r.w, DECK - 0.2, PIER, white);
    const t = E([XL, z1], [XL, -10.8]); face(P, t.G, 0, t.w, ROOF, PIER, white, 0, 0.9);                  // 牆墩高出屋頂的那一截
    const bk = E([XL, -10.8], [X2, -10.8]); face(P, bk.G, 0, bk.w, TOP - 0.001, PIER, white);
    flat(P, [[X2, z1], [XL, z1], [XL, -10.8], [X2, -10.8]], PIER, white);
    // 樓梯間
    const zf = z1 - 0.35, f = E([X3, zf], [X2, zf]), l = E([X3, ZB], [X3, zf]), k = E([X2, ZB], [X3, ZB]);
    const y0 = WB - 2.6 + FH, rows = NR - 1;
    const strip = (e, a, b, pane, dp = 0.3) => { // 一條一條的長窗：白帶、凹進去的深色玻璃
      face(P, e.G, 0, a, DECK - 0.2, STAIR, white); face(P, e.G, b, e.w, DECK - 0.2, STAIR, white);
      for (let j = 0; j <= rows; j++) {
        const ya = j ? y0 + (j - 1) * FH + 2 : DECK - 0.2, yb = j < rows ? y0 + j * FH : STAIR; face(P, e.G, a, b, ya, yb, white);
        if (j === rows) break;
        e.G.box(P, a, b, yb - 0.001, yb, -dp, 0, white, 't'); const q = (x, y, z) => e.G.p(x, y, z);
        fan(P, [q(a, yb + 2, -dp), q(b, yb + 2, -dp), q(b, yb + 2, 0), q(a, yb + 2, 0)], white, 0.55);
        fan(P, [q(a, yb, 0), q(a, yb, -dp), q(a, yb + 2, -dp), q(a, yb + 2, 0)], white, 0.8); fan(P, [q(b, yb, -dp), q(b, yb, 0), q(b, yb + 2, 0), q(b, yb + 2, -dp)], white, 0.8);
        panel(K, e.G, a, b, yb, yb + 2, -dp, [0, 0, pane, 1], glassC, 0.9 + 0.3 * rnd(j, pane));
      }
    };
    strip(f, 0.12, 2.35, 3); strip(l, 0.5, l.w - 0.12, 5, 0.1); face(P, k.G, 0, k.w, DECK - 0.2, STAIR, white);
    flat(A, [[X3, zf], [X2, zf], [X2, ZB], [X3, ZB]], STAIR - 0.6, deck);
    parapet([[X3, zf], [X2, zf], [X2, ZB], [X3, ZB]], STAIR, 0.6, 0.22, white);
  }
  { // 屋頂：平台、女兒牆、水箱機房
    flat(A, [[XL, ZF], [XR, ZF], [XR, -7.5], [XL, -7.5]], ROOF, deck); flat(A, [[XR, 3.1], [XN, 3.1], [XN, -7.5], [XR, -7.5]], ROOF, deck); flat(A, [[XL, -7.5], [XW, -7.5], [XW, -10.8], [XL, -10.8]], ROOF, deck);
    const ring = [[XL, ZF], [XR, ZF], [XR, 3.1], [XN, 3.1], [XN, -7.5], [XW, -7.5], [XW, -10.8], [XL, -10.8]]; parapet(ring, TOP, TOP - ROOF, 0.28, white);
    box(P, F, -4, 9, ROOF, 38.1, -9.6, -3, white, 'fblrt'); box(P, F, 10, 14, ROOF, 37.2, -8.8, -4, soff, 'fblrt');
    for (let i = 0; i < 3; i++) cyl(nw, F, -14 - i * 4.4, -5, 1.4, 1.4, ROOF, ROOF + 2, white, { seg: 10, top: true, k0: 0.8 });
  }

  // ================================================================ 裙樓
  const blocks = [[-33.0, -17.0], [-9.8, 6.8], [13.8, 29.3]];                                                                   // 三座雨庇的左右端
  const X = 37.2, XS = -36, Z1 = 10.1, Z0 = -13.2, ZG = 8.7, CL = -28.8, CR = 29.1, ZE = 11.25; // 牆在 XS～X、Z0～Z1；中段一樓退到 ZG；簷板前緣 ZE
  // ---- 簷板：整圈，每一根柱子的位置是一對往上翹的尖角，中間一道縫，底下有垂下來的托座
  const eave = (G, w, posts, z0, z1) => {
    const st = [[0, ET, EB]];
    for (const p of posts) for (const [d, t, b] of [[-2.0, 0, 0], [-1.45, 0.05, 0], [-1.0, 0.2, 0], [-0.68, 0.42, 0], [-0.68, 0.42, 0.42], [-0.42, 0.7, 0.42], [-0.22, 0.98, 0.42], [-0.1, 0.98, 0.42], [-0.1, -0.55, 0], [0.1, -0.55, 0], [0.1, 0.98, 0.42], [0.22, 0.98, 0.42], [0.42, 0.7, 0.42], [0.68, 0.42, 0.42], [0.68, 0.42, 0], [1.0, 0.2, 0], [1.45, 0.05, 0], [2.0, 0, 0]]) { const x = p + d; if (x > 0.01 && x < w - 0.01) st.push([x, ET + t, EB - b]); }
    st.push([w, ET, EB]); skyline(P, G, st, z0, z1, white, { ends: false });
  };
  const XE = 38.15, XF = -36.95, ZK = -13.9, TH = 0.4;
  {
    const f = E([XF, ZE], [XE, ZE]), r = E([XE, ZE], [XE, ZK]), b = E([XE, ZK], [XF, ZK]), l = E([XF, ZK], [XF, ZE]);
    eave(f.G, f.w, [-33.2, -23.3, -13.3, -3.3, 6.4, 16.4, 26.2].map((x) => x - XF), -TH, 0);
    eave(r.G, r.w, [1.0, 8.6, 16.2, 23.4], -TH, 0); eave(l.G, l.w, [1.8, 9, 16.6, 24.2], -TH, 0);
    skyline(P, b.G, [[0, ET, EB], [b.w, ET, EB]], -TH, 0, white, { ends: false });
    for (const [p, q] of [[XF + 0.9, 1], [XE - 0.9, -1]]) { const st = [[-1.5, ET + 0.94, ET + 0.8], [-1.3, ET + 0.9, ET + 0.35], [-0.9, ET + 0.62, EB + 0.9], [-0.45, ET + 0.32, EB - 0.05], [-0.2, ET + 0.2, EB - 0.42], [0.5, ET + 0.06, EB - 0.42], [1.1, ET, EB - 0.42]].map(([a, t, u]) => [p + a * q - XF, t, u]); skyline(P, f.G, q > 0 ? st : st.reverse(), -TH, 0.06, white); }
    const I = [[XE - TH, ZE - TH], [XE - TH, ZK + TH], [XF + TH, ZK + TH], [XF + TH, ZE - TH]]; // 簷板裡側＋屋頂平台
    for (let i = 0; i < 4; i++) { const w = E(I[(i + 1) % 4], I[i]); face(P, w.G, 0, w.w, EB, ET, white, 0, 0.8); }
    flat(A, [I[3], I[0], I[1], I[2]], DECK, deck);
    const so = (a, b2, c, d) => fan(P, [a, b2, c, d].map((p) => F.p(p[0], EB + 0.06, p[1])), soff, 0.62); // 簷下（接在簷板裡側，不跟簷板的底疊在一起）
    so(I[2], I[1], [X, Z0], [XS, Z0]); so([XS, Z1 - 0.6], [X, Z1 - 0.6], I[0], I[3]); so([X, Z0], I[1], I[0], [X, Z1 - 0.6]); so(I[2], [XS, Z0], [XS, Z1 - 0.6], I[3]);
  }
  box(P, F, XN, 34.2, DECK, 14, -9.5, 3.4, white, 'fblrt'); // 西北端屋頂上的白色方塊（機房）
  E([34.2, 3.4], [34.2, -9.5]).G.box(n, 6, 12, 12.4, 13.3, 0, 0.03, dark, 'f', 0);

  // ---- 牆：柱子、深色長窗、白色橫帶。lo = [一樓窗底, 窗頂]，up = 二樓窗
  const bay = (e, a, b, lo, up, o = {}) => {
    const G = e.G, d = 0.35, ys = [[-1.5, lo ? lo[0] : up[0]], ...(lo ? [[lo[1], up[0]]] : []), [up[1], EW]];
    for (const [y0, y1] of ys) face(P, G, a, b, y0, y1, white);
    for (const [i, w] of [lo, up].entries()) {
      if (!w) continue; const q = (x, y, z) => G.p(x, y, z), pn = Math.max(1, Math.round((b - a) / 1.7));
      fan(P, [q(a, w[0], 0), q(b, w[0], 0), q(b, w[0], -d), q(a, w[0], -d)], white, 0.95); fan(P, [q(a, w[1], -d), q(b, w[1], -d), q(b, w[1], 0), q(a, w[1], 0)], white, 0.55);
      fan(P, [q(a, w[0], 0), q(a, w[0], -d), q(a, w[1], -d), q(a, w[1], 0)], white, 0.8); fan(P, [q(b, w[0], -d), q(b, w[0], 0), q(b, w[1], 0), q(b, w[1], -d)], white, 0.8);
      if (i === 0 && o.park) { panel(Q, G, a, b, w[0], w[1], -d, null, C('#24282a')); continue; }
      panel(K, G, a, b, w[0], w[1], -d, [0, 0, pn, 1], i ? glassC : shop, 1.05);
    }
  };
  const pier = (e, a, b) => { face(P, e.G, a, b, -1.5, EW, white); };
  const UP = [5.95, 8.1], LO = [1.15, 4.35];
  { // 正面兩端：落地店面（底下一道矮牆）、白色橫帶、二樓長窗
    const l = E([XS, Z1], [CL, Z1]), r = E([CR, Z1], [X, Z1]);
    pier(l, 0, 0.75); bay(l, 0.75, l.w - 0.45, LO, UP); pier(l, l.w - 0.45, l.w); pier(r, 0, 0.45); bay(r, 0.45, r.w - 0.75, LO, UP); pier(r, r.w - 0.75, r.w);
    for (const e of [l, r]) { e.G.box(P, 0, e.w, 5.66, 5.82, 0, 0.75, white, 'ftdlr'); }
    panel(S, r.G, 1.6, r.w - 0.9, 4.72, 5.36, 0.02, kit.label('QUALITY CONCRETE HOLDINGS BERHAD', { w: r.w - 2.5, h: 0.64, bg: '#eceeed', fg: '#23272b', px: 62 }), shade({ r: 1, g: 1, b: 1 }, 1.6));                          // 素面招牌板
    const rr = E([XF, ZE], [XE, ZE]); { const a = 27.0 - XF, b = 36.0 - XF, y0 = EB + 0.12, y1 = ET - 0.1; rr.G.box(nw, a, b, y0, y1, 0, 0.14, paint('#d9dcdc', 1.3), 'ftdlr'); panel(S, rr.G, a + 0.06, b - 0.06, y0 + 0.05, y1 - 0.05, 0.155, kit.label('QUALITY CONCRETE HOLDINGS BERHAD', { w: 8.88, h: y1 - y0 - 0.1, bg: '#d8dbdb', fg: '#23272b', px: 62 }), shade({ r: 1, g: 1, b: 1 }, 1.7)); }
    { const G = r.G, a = r.w - 2.35, b = r.w - 0.95; G.box(nw, a, b, 1.15, 4.35, -0.36, -0.05, paint('#e9ebea', 1.5), 'flrt'); G.box(n, a + 0.1, b - 0.1, 3.95, 4.2, -0.05, -0.02, C('#5a2a2a'), 'fblrtd', 0); G.box(n, a - 0.12, a - 0.02, 1.15, 4.35, -0.35, -0.02, white, 'flr', 0); }   // 白色門板、上面一條深紅小牌
    // 門口的矮牆花台和樹籬
    for (const [a, b] of [[-37, -33.6], [-16.4, -10.4], [7.4, 13.2], [30.0, 37]]) { box(P, F, a, b, -1.5, 1.05, 11.9, 12.5, white, 'fblrt'); { const HG = site.K('hedge'), m = Math.max(2, Math.round((b - a) / 0.6)), z0 = 11.72, z1 = 12.42, H = (i) => 1.62 + 0.22 * rnd(i, a), X = (i) => a + 0.12 + (b - a - 0.24) * i / m; for (let i = 0; i < m; i++) { if (rnd(i, a + 3) < 0.12) continue; const x0 = X(i), x1 = X(i + 1), h = H(i), u0 = x0 / 0.8, u1 = x1 / 0.8, q = (p, uv, k) => fan(HG, p.map((v) => F.p(...v)), { r: 0.85, g: 0.95, b: 0.85 }, k, uv); q([[x0, 1.02, z1], [x1, 1.02, z1], [x1, h, z1 - 0.06], [x0, h, z1 - 0.06]], [[u0, 0], [u1, 0], [u1, 0.8], [u0, 0.8]], [0.6, 0.6, 1.05, 1.05]); q([[x0, h, z1 - 0.06], [x1, h, z1 - 0.06], [x1, h, z0], [x0, h, z0]], [[u0, 0], [u1, 0], [u1, 0.9], [u0, 0.9]], 1.15); q([[x1, 1.02, z0], [x0, 1.02, z0], [x0, h, z0], [x1, h, z0]], [[u1, 0], [u0, 0], [u0, 0.8], [u1, 0.8]], 0.7); q([[x0, 1.02, z0], [x0, 1.02, z1], [x0, h, z1 - 0.06], [x0, h, z0]], [[0, 0], [0.9, 0], [0.9, 0.8], [0, 0.8]], 0.8); q([[x1, 1.02, z1], [x1, 1.02, z0], [x1, h, z0], [x1, h, z1 - 0.06]], [[0, 0], [0.9, 0], [0.9, 0.8], [0, 0.8]], 0.8); } } site.solid(a, b, 11.9, 12.5); }
  }
  { // 正面中段：二樓深色長窗（雨庇後面），一樓退進去的玻璃店面
    const u = E([CL, Z1 - 0.6], [CR, Z1 - 0.6]), g = E([CL, ZG], [CR, ZG]), L = u.w;
    face(P, u.G, 0, L, 5.2, UP[0], white); face(P, u.G, 0, L, UP[1], EW, white);
    for (let i = 0; i < 6; i++) { const a = i * L / 6 + 0.35, b = (i + 1) * L / 6 - 0.35; panel(K, u.G, a, b, UP[0], UP[1], -0.12, [0, 0, 6, 1], glassC, 0.95 + 0.2 * rnd(i, 7)); }
    for (let i = 0; i <= 6; i++) u.G.box(P, Math.max(0, i * L / 6 - 0.4), Math.min(L, i * L / 6 + 0.4), UP[0], UP[1], -0.12, 0.03, white, 'flr');
    fan(P, [F.p(CL, 5.2, ZG), F.p(CR, 5.2, ZG), F.p(CR, 5.2, Z1 - 0.6), F.p(CL, 5.2, Z1 - 0.6)], soff, 0.6);
    const nb = 12, bw = L / nb, sea = (G, x) => { const X0 = CL + x; return !blocks.some(([a, b]) => X0 > a - 0.5 && X0 < b + 0.5); };   // 雨庇之間的玻璃貼了淺海綠的膜，雨庇底下的是深的
    face(P, g.G, 0, L, 4.55, 5.2, white, 0, 0.85);
    for (let i = 0; i < nb; i++) {
      const a = i * bw + 0.35, b = (i + 1) * bw - 0.35, door = i === 5 || i === 6 || i === 1 || i === 10;
      { const cl = sea(g.G, (a + b) / 2) ? C('#7f9f96') : shop; panel(K, g.G, a, b, door ? GF : 0.6, 3.1, -0.15, [0, 0.3, door ? 4 : 3, 1], cl, 1.1); panel(K, g.G, a, b, 3.2, 4.55, -0.15, [0, 0.3, door ? 4 : 3, 1], cl, 0.95); }
      g.G.box(GL, a, b, 3.08, 3.22, -0.15, 0.02, frameC, 'ftd', 0); if (!door) g.G.box(P, a, b, -1.5, 0.6, -0.15, 0.05, tile, 'ft');
      else for (const x of [0.46, 0.54]) g.G.box(n, a + (b - a) * x - 0.03, a + (b - a) * x + 0.03, 0.9, 1.9, -0.14, -0.06, steel, 'flr', 0);
      if (i) g.G.box(P, i * bw - 0.35, i * bw + 0.35, -1.5, 4.55, -0.15, 0.12, tile, 'flr');
    }
    g.G.box(P, 0, 0.35, -1.5, 4.55, -0.15, 0.12, tile, 'fr'); g.G.box(P, L - 0.35, L, -1.5, 4.55, -0.15, 0.12, tile, 'fl');
    for (const [p, q] of [[[CL, ZG], [CL, Z1]], [[CR, Z1], [CR, ZG]]]) { const e = q[1] > p[1] ? E(q, p) : E(q, p); face(P, e.G, 0, e.w, -1.5, EW, white, 0, 0.9); }
    const FL = site.K('floor'); box(FL, F, CL, CR, -1.5, GF, ZG, 13.35, C('#a08a7c'), 't'); box(P, F, CL, CR, -1.5, GF, ZG, 13.35, soff, 'flr'); site.floor(CL, CR, ZG, 13.35);
  }
  { // 兩側、背面
    const l = E([XS, Z0], [XS, Z1]), r = E([X, Z1], [X, Z0]), b = E([X, Z0], [XS, Z0]);
    for (const [e, side] of [[l, 0], [r, 1]]) {
      const cs = side ? [0, 7.6, 15.2, 22.4] : [e.w, e.w - 7.6, e.w - 15.2, e.w - 22.4], xs = [...cs].sort((p, q) => p - q);
      let at = 0; const cw = 0.42;
      for (const c of [...xs, e.w]) { const a = Math.max(0, c - cw), d = Math.min(e.w, c + cw); if (a > at + 0.8) bay(e, at, a, side ? [1.7, 3.7] : [1.1, 4.3], UP, { park: !side }); else if (a > at) pier(e, at, a); if (d > a) { pier(e, a, d); } at = Math.max(at, d); }
      e.G.box(P, 0, e.w, 4.75, 5.35, 0, 0.35, white, 'ftd');                                                 // 二樓樓板那一圈小簷，柱子的位置也翹起來
      for (const c of xs) { if (c < 0.6 || c > e.w - 0.6) continue; skyline(nw, e.G, [[c - 0.75, 5.35, 4.75], [c - 0.45, 5.5, 4.45], [c - 0.12, 5.95, 4.45], [c + 0.12, 5.95, 4.45], [c + 0.45, 5.5, 4.45], [c + 0.75, 5.35, 4.75]], 0, 0.48, white); }
    }
    const N = 8, bw = b.w / N; for (let i = 0; i < N; i++) { pier(b, i * bw, i * bw + 0.4); bay(b, i * bw + 0.4, (i + 1) * bw - 0.4, i % 2 ? [2.6, 4] : null, UP); pier(b, (i + 1) * bw - 0.4, (i + 1) * bw); }
  }

  // ================================================================ 三座雨庇（往外挑到路邊）：白色的樑，兩頭是弧線往上收的大柱頭，底下深褐色的柱子
  const CZ = 13.7, CT = 7.15, CB = 5.45;
  {
    for (const [x0, x1] of blocks) {
      const L = x1 - x0, e = E([x0, CZ], [x1, CZ]), horn = [[0, 8.42, 8.3], [0.3, 8.22, 7.62], [0.62, 7.9, 6.86], [1.0, 7.62, 5.95], [1.35, 7.44, 5.08], [1.75, 7.31, 5.08], [2.35, 7.2, 5.08], [2.35, 7.2, CB], [3.1, CT, CB]];   // 兩頭：上緣弧線往上勾，外緣往外斜，底下垂下來一塊
      const st = [...horn, ...horn.map(([x, t, b]) => [L - x, t, b]).reverse()];
      skyline(P, e.G, st, -0.42, 0, white, { back: true });
      // 往裡第二片（退後 1.3 公尺的那一片只有兩頭）：從斜的角度看得到前後兩道翹角
      for (const f of [0, 1]) { const q = horn.slice(0, 7).map(([x, t, b]) => (f ? [L - x, t - 0.1, b] : [x, t - 0.1, b])); skyline(P, e.G, f ? q.reverse() : q, -1.75, -1.3, white, { back: true }); }
      for (const f of [0, 1]) { const q = horn.slice(1, 7).map(([x, t, b]) => (f ? [L - x - 0.22, t - 0.22, b + 0.12] : [x + 0.22, t - 0.22, b + 0.12])); skyline(P, e.G, f ? q.reverse() : q, -1.32, -0.4, white); }   // 前後兩片中間填實（往裡凹一點）
      const a = x0 + 1.4, b = x1 - 1.4;                                                                                              // 兩側往牆邊收的簷板、頂板、底板
      for (const [p, q] of [[[a, Z1 - 0.6], [a, CZ - 0.42]], [[b, CZ - 0.42], [b, Z1 - 0.6]]]) { const s1 = E(p, q), s2 = E(q, p); face(P, s1.G, 0, s1.w, CB, CT, white, 0, 0.95); face(P, s2.G, 0, s2.w, CB, CT, white, -0.3, 0.7); fan(P, [s1.G.p(0, CT, 0), s1.G.p(s1.w, CT, 0), s1.G.p(s1.w, CT, -0.3), s1.G.p(0, CT, -0.3)], white, 0.97); fan(P, [s1.G.p(0, CB, -0.3), s1.G.p(s1.w, CB, -0.3), s1.G.p(s1.w, CB, 0), s1.G.p(0, CB, 0)], white, 0.55); }
      flat(P, [[a + 0.3, CZ - 0.42], [b - 0.3, CZ - 0.42], [b - 0.3, Z1 - 0.6], [a + 0.3, Z1 - 0.6]], 6.85, soff, 0.9);
      fan(P, [[a + 0.3, Z1 - 0.6], [b - 0.3, Z1 - 0.6], [b - 0.3, CZ - 0.42], [a + 0.3, CZ - 0.42]].map((p) => F.p(p[0], 5.75, p[1])), soff, 0.62);
      for (const c of [x0 + 2.9, x1 - 2.9]) { // 深褐色的柱子：上面往兩邊張開
        const p = E([c - 2, CZ - 0.5], [c + 2, CZ - 0.5]); skyline(P, p.G, [[0.85, 5.78, 5.4], [1.15, 5.78, 4.75], [1.4, 5.78, 3.9], [1.5, 5.78, 2.5], [1.5, 5.78, -1.5], [2.5, 5.78, -1.5], [2.5, 5.78, 2.5], [2.6, 5.78, 3.9], [2.85, 5.78, 4.75], [3.15, 5.78, 5.4]], -0.95, 0, tile, { back: true, ends: false });
        site.solid(c - 0.5, c + 0.5, CZ - 1.45, CZ - 0.5);
      }
    }
    // 中間那座：深藍招牌，字偏左
    const [x0, x1] = blocks[1], e = E([x0, CZ], [x1, CZ]), a = 1.7, b = x1 - x0 - 1.7, y0 = CB + 0.08, y1 = CT + 0.12;
    const W0 = b - a, H0 = y1 - y0, uv = kit.art(W0 * 52, H0 * 52, (c, W, H) => { c.fillStyle = '#1d2f5a'; c.fillRect(0, 0, W, H); c.fillStyle = '#f3f5f7'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `600 ${H * 0.62}px "Barlow Condensed", "Arial Narrow", sans-serif`; c.fillText('standard chartered', W * 0.42, H * 0.5, W * 0.62); });
    e.G.box(Q, a, b, y0, y1, 0, 0.2, C('#1d2f5a'), 'lrtd', 0); panel(S, e.G, a, b, y0, y1, 0.2, uv, shade({ r: 1, g: 1, b: 1 }, 1.25));
  }
  [P, nw].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });

  { // 西北側貼著牆的坡道：外面一道白色矮牆，前端斜下來
    const x0 = X + 1.35, z = [10.6, 9.0, -4.0, -11.0], h = [0.15, 1.5, 1.5, 1.5], w = 0.18;
    for (let i = 0; i < 3; i++) { const v = (x, y, k) => F.p(x, y, z[k]); fan(P, [v(x0 + w, -1.5, i), v(x0 + w, -1.5, i + 1), v(x0 + w, h[i + 1], i + 1), v(x0 + w, h[i], i)], white, 0.95); fan(P, [v(x0, -1.5, i + 1), v(x0, -1.5, i), v(x0, h[i], i), v(x0, h[i + 1], i + 1)], white, 0.85); fan(P, [v(x0, h[i], i), v(x0 + w, h[i], i), v(x0 + w, h[i + 1], i + 1), v(x0, h[i + 1], i + 1)], white); }
    fan(P, [F.p(x0, -1.5, z[0]), F.p(x0 + w, -1.5, z[0]), F.p(x0 + w, h[0], z[0]), F.p(x0, h[0], z[0])], white); fan(P, [F.p(x0 + w, -1.5, z[3]), F.p(x0, -1.5, z[3]), F.p(x0, h[3], z[3]), F.p(x0 + w, h[3], z[3])], white, 0.8);
    site.seg(x0 + w, z[0], x0 + w, z[3]);
  }

  // ---- 碰撞：裙樓外框（中段一樓退進去的騎樓走得進去）
  const pts = [[XS, Z1], [CL, Z1], [CL, ZG], [CR, ZG], [CR, Z1], [X, Z1], [X, Z0], [XS, Z0]];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; site.seg(p[0], p[1], q[0], q[1]); });
}
