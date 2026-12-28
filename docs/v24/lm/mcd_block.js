// 浮羅岸路口的四層樓店屋（Jalan Padungan／Jalan Tunku Abdul Rahman，OSM #39823）：一棟 1970 年代的平頂水泥樓，正面分三段——
// 左：張和興（Teo Hoe Hin），沒整修過、發黑的水泥格子和白框窗，女兒牆上立著三個紅色大字，樓下是白底招牌和五腳基；
// 中：麥當勞，樓下兩層是深灰色的現代店面（一圈白框、深色玻璃），上面一條褐色橫板寫店名，再上面兩層是灰色水泥格子窗；
// 右：Solarvest，白色的框、淺灰直條百葉，樓下兩層是橘紅色的門框。
// 商標圖案一律不畫，只寫店名。窗格數照片裡是左 4、中 8。
// 參考：/home/claude/refs/landmarks/mcd_block_streetview.png
import { C, LIME, paint, shade, wall, row, shutters, panel, cyl, disc, fan, box, rod, PARTS, partUV, Frame } from '../lmkit.js';

// 女兒牆上的三個字：每一筆 [x0, y0, x1, y1]，10 × 10 的格子、y 向上
const ZHANG = [[.6, 9, 3.7, 9], [3.5, 9, 3.5, 6.7], [.8, 6.7, 3.7, 6.7], [.9, 6.7, .7, 4.4], [.5, 4.4, 3.9, 4.4], [3.7, 4.4, 3.2, .8], [3.2, .8, 2, 1.4],
  [5.2, 9.6, 5.2, 5], [5.2, 9.2, 9, 9.2], [5.2, 7.8, 8.6, 7.8], [5.2, 6.4, 8.6, 6.4], [4.3, 4.9, 9.8, 4.9], [5.6, 4.9, 5.6, .7], [5.6, .7, 7.1, 1.7], [9, 3.9, 7.3, 2.8], [6.5, 4.7, 9.8, .5]];
const HE = [[4.1, 9.5, 1.1, 8.4], [.3, 6.8, 5, 6.8], [2.7, 8.9, 2.7, .3], [2.6, 6.5, .4, 3.1], [2.8, 6.4, 4.9, 4.1], [6, 7.8, 6, 1.4], [9.3, 7.8, 9.3, 1.4], [6, 7.4, 9.3, 7.4], [6, 2.1, 9.3, 2.1]];
const XING = [[2.9, 9.4, 1.2, 8.7], [1.2, 8.9, 1.2, 3.2], [1.2, 7.1, 2.9, 7.1], [1.2, 5.2, 2.9, 5.2], [3.9, 9.4, 3.9, 3.8], [3.9, 9.1, 6.3, 9.1], [6.3, 9.4, 6.3, 3.8], [4.6, 7.7, 5.6, 7.7], [4.6, 6.4, 4.6, 4.6], [5.6, 6.4, 5.6, 4.6], [4.6, 6.3, 5.6, 6.3], [4.6, 4.8, 5.6, 4.8],
  [7.2, 8.9, 8.9, 8.9], [8.9, 8.9, 8.9, 3.2], [7.2, 7.1, 8.9, 7.1], [7.2, 5.2, 8.9, 5.2], [.2, 3.1, 9.8, 3.1], [3.4, 2.5, 1.3, .3], [6.6, 2.5, 8.8, .3]];

export default function build(site, kit) {
  const F = site.F;
  const W = site.K('lwall'), O = site.K('plaster'), Q = site.K('prop'), GL = site.K('glass'), L = site.K('parts'), S = site.K('lsign'), A = site.K('awn'), FT = site.K('floor');
  const nq = site.N('prop'), nw = site.N('lwall'), np = site.N('parts');
  const old = paint('#e6e4de', 1.5), tileC = paint('#d8d6cf', 1.3), grey = C('#9aa1ab'), greyL = C('#b3b9c1'), rear = paint('#cfccc2', 1.25), white = LIME;
  const char = C('#3a414c'), glassD = C('#2b3136'), brown = C('#7b4c38'), orange = C('#cf5230'), alu = C('#dfe2e1'), red = C('#a3241c');
  const XL = -14.3, X1 = -6.8, X2 = 6.7, XR = 14.3;           // 左緣、三段的分界、右緣
  const ZF = 8.6, ZW = 8.05, ZI = 6.4, ZP = ZW;               // 正面、窗戶、五腳基裡的店面、白框裡的百葉
  const FL = 0.14, HC = 3.3, RF = 14.2, TOP = 15;             // 地板、五腳基天花板、屋頂、女兒牆頂
  let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; // 固定的亂數：每次蓋出來都一樣
  const bx = (B, x0, x1, y0, y1, z0, z1, col, f = 'fblrtd', k = 1) => box(B, F, x0, x1, y0, y1, z0, z1, col, f, 3, k);
  const bare = (B, x0, x1, y0, y1, z0, z1, col, f = 'flrt', k = 1) => box(B, F, x0, x1, y0, y1, z0, z1, col, f, 0, k);
  const edge = (a, b) => {
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, p = F.p(a[0], 0, a[1]), nx = -tz, nz = tx;
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  // 發黑的水雨漬：一條橫的水泥面切成小段，每段上下緣各給一個深淺，連成一片斑駁
  const stained = (G, x0, x1, y0, y1, z, col, top, bot, amp) => {
    const n = Math.max(2, Math.round((x1 - x0) / 0.32)), g = (x1 - x0) / n, ks = Array.from({ length: n + 1 }, () => [top - amp * rnd(), bot - amp * rnd()]);
    for (let i = 0; i < n; i++) {
      const a = x0 + g * i, b = a + g, k = [ks[i][1], ks[i + 1][1], ks[i + 1][0], ks[i][0]];
      fan(O, [G.p(a, y0, z), G.p(b, y0, z), G.p(b, y1, z), G.p(a, y1, z)], col, k, [[a / 3, y0 / 3], [b / 3, y0 / 3], [b / 3, y1 / 3], [a / 3, y1 / 3]]);
    }
  };
  // 柱子和橫樑之間的圓角。(cx, cy) 是內角；s = 1 柱子在左邊、−1 在右邊；z0..z1 厚度
  const fillet = (B, G, cx, cy, r, s, z0, z1, col) => {
    const n = 6, at = (i, z) => { const a = Math.PI / 2 * i / n; return G.p(cx + s * r * (1 - Math.cos(a)), cy - r * (1 - Math.sin(a)), z); };
    for (let i = 0; i < n; i++) {
      const f = [G.p(cx, cy, z1), at(i, z1), at(i + 1, z1)], b = [G.p(cx, cy, z0), at(i + 1, z0), at(i, z0)], u = [at(i, z0), at(i + 1, z0), at(i + 1, z1), at(i, z1)];
      fan(B, s > 0 ? f : f.reverse(), col); fan(B, s > 0 ? b : b.reverse(), col, 0.7); fan(B, s > 0 ? u : u.reverse(), col, 0.65);
    }
  };
  // 一扇白框窗：上面一條氣窗、下面兩扇
  const win = (G, x0, x1, y0, y1, z, col, fr = alu, B = Q) => {
    panel(GL, G, x0, x1, y0, y1, z, null, col);
    const t = 0.055, c = (x0 + x1) / 2, m = y0 + (y1 - y0) * 0.68, b = (a, e, p, q) => G.box(B, a, e, p, q, z, z + 0.05, fr, 'f', 0);
    b(x0, x1, y0, y0 + t); b(x0, x1, y1 - t, y1); b(x0, x0 + t, y0 + t, y1 - t); b(x1 - t, x1, y0 + t, y1 - t); b(x0 + t, x1 - t, m, m + t); b(c - t / 2, c + t / 2, y0 + t, m);
  };

  // ================================================================ 左、中兩段樓上：水泥格子
  const grid = (x0, x1, n, col, sp, lv, y0, aged, w) => { // lv：每層 [窗台板底, 窗台板頂, 窗底, 窗頂]
    const g = (x1 - x0) / n, fh = w / 2;
    for (const [b0, b1, w0, w1] of lv) {
      if (b1 > b0) {
        if (aged) { stained(F, x0, x1, b0, b1, ZF, col, 0.62, 0.95, 0.52); bx(O, x0, x1, b0, b1, ZW, ZF, col, 'td'); }
        else bx(O, x0, x1, b0, b1, ZW, ZF, col, 'ftd');
      }
      for (let i = 0; i < n; i++) {
        const a = x0 + g * i + (i ? fh : 0.0), b = x0 + g * (i + 1) - (i < n - 1 ? fh : 0.0), zb = ZF - 0.1, zt = ZW + 0.1;
        if (w0 > b1) { // 往外斜的窗下牆
          fan(O, [F.p(a, b1, zb), F.p(b, b1, zb), F.p(b, w0, zt), F.p(a, w0, zt)], sp, aged ? [0.62 + 0.3 * rnd(), 0.62 + 0.3 * rnd(), 1, 1] : 1, [[a / 3, 0], [b / 3, 0], [b / 3, 0.3], [a / 3, 0.3]]);
          bx(O, a, b, w0 - 0.02, w0, ZW, zt, sp, 't');
        }
        const blind = !aged && w0 > 10 && i < 2;
        win(F, a, b, w0, w1, ZW + 0.02, blind ? C('#8d949a') : glassD);
      }
    }
    for (let i = 0; i <= n; i++) { // 直的水泥片，比橫板再凸一點
      if (i === 0 && !aged) continue; if (i === n && !aged) continue; // 交界的由左邊那段畫
      const c = x0 + g * i, a = i === 0 ? c : c - fh, b = i === 0 ? c + w : c + fh;
      bx(O, a, b, y0, 13.6, ZW, ZF + 0.07, i === 0 || aged ? shade(col, 0.93) : col, 'flr');
    }
  };
  const top2 = [9.6, 10.4, 11.2, 12.85], beam = [12.85, 13.6];
  grid(XL, X1, 4, old, old, [[4.45, 4.7, 4.7, 6.35], [6.35, 7.1, 7.95, 9.6], top2], 4.45, true, 0.28);
  grid(X1, X2, 8, grey, greyL, [[7.6, 7.75, 7.75, 9.6], top2], 7.6, false, 0.34);
  stained(F, XL, X1, ...beam, ZF, old, 0.42, 0.85, 0.36); bx(O, XL, X1, ...beam, ZW, ZF, old, 'd');
  bx(O, X1, X2, ...beam, ZW, ZF, grey, 'fd');
  // 女兒牆：左、中連成一條，貼小白磚、有雨水痕
  stained(F, XL, X2, 13.6, TOP, ZF + 0.12, tileC, 0.95, 1.02, 0.12); bx(O, XL, X2, 13.6, TOP, ZW, ZF + 0.12, tileC, 'bltd');

  // ================================================================ 左：張和興
  const stroke = ([xa, ya, xb, yb], ox, oy, s, t, z0, z1) => {
    const l = Math.hypot(xb - xa, yb - ya), ux = (xb - xa) / l, uy = (yb - ya) / l, h = t / 2, P = (x, y, sx, sy, z) => F.p(ox + x * s + (ux * sx - uy * sy) * h, oy + y * s + (uy * sx + ux * sy) * h, z);
    const q = [[xa, ya, -0.4, -1], [xb, yb, 0.4, -1], [xb, yb, 0.4, 1], [xa, ya, -0.4, 1]];
    fan(Q, q.map((c) => P(...c, z1)), red);
    for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4]; fan(Q, [P(...a, z0), P(...b, z0), P(...b, z1), P(...a, z1)], red, 0.55); }
  };
  [[ZHANG, -12.6, 0.105], [HE, -10.65, 0.12], [XING, -8.75, 0.092]].forEach(([ch, x, t]) => ch.forEach((q) => stroke(q, x, 13.72, 0.115, t, ZF + 0.12, ZF + 0.2)));
  // 女兒牆上長出來的小樹
  for (const [x, y, h] of [[-13.0, 14.6, 1.0], [-11.3, 13.75, 0.7], [-9.1, 13.7, 0.6], [-7.3, 13.7, 0.95]]) for (let i = 0; i < 4; i++) {
    const a = -0.7 + 0.45 * i + 0.3 * rnd(), r = h * (0.6 + 0.4 * rnd()), tx = x + Math.sin(a) * r, ty = y + Math.cos(a) * r, z = ZF + 0.2;
    rod(nq, F.p(x, y, ZF + 0.13), F.p(tx, ty, z), 0.015, 0.008, C('#5b4a36'), { seg: 3 });
    for (let j = 0; j < 4; j++) { const f = 0.4 + 0.2 * j, lx = x + (tx - x) * f, ly = y + (ty - y) * f, e = 0.11 + 0.05 * rnd(), d = j % 2 ? 1 : -1; site.N('awn').quad(F.p(lx - e, ly, z - 0.03), F.p(lx + d * 0.03, ly - e * 0.6, z), F.p(lx + e, ly + 0.04, z - 0.02), F.p(lx, ly + e * 0.8, z + 0.02), null, shade(C('#4a6532'), 0.6 + 0.5 * rnd())); }
  }
  // 冷氣室外機、小耳朵
  bare(nq, -7.95, -7.15, 11.9, 12.5, ZW + 0.3, ZF + 0.25, C('#e4e3dc'), 'fblrtd'); disc(nq, F, -7.66, 12.2, 0.22, ZF + 0.262, C('#43474a'), { seg: 10 }); bare(nq, -7.9, -7.2, 11.82, 11.9, ZW, ZF + 0.2, C('#8b8d8c'), 'flrd');
  rod(nq, F.p(-8.35, 10.75, ZF - 0.1), F.p(-8.35, 11.35, ZF + 0.25), 0.03, 0.03, C('#7c7f80')); cyl(nq, F, -8.35, ZF + 0.25, 0.06, 0.3, 11.3, 11.42, C('#b9bcbb'), { seg: 10, m: 0, top: true, bottom: true });
  // 招牌
  bx(W, XL, X1 - 0.02, 3.15, 4.45, ZW, ZF + 0.12, white, 'blrtd');
  { // 紅字、綠字兩種顏色，所以自己畫
    const uv = kit.art(670, 117, (g, w, h) => {
      g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, w, h); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#b3261e';
      g.font = `700 ${h * 0.56}px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif`;
      [...'張和興'].forEach((c, i) => g.fillText(c, w * (0.26 + 0.24 * i), h * 0.34));
      g.fillStyle = '#13703f'; g.font = `700 ${h * 0.34}px "Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif`; g.save(); g.translate(w / 2, h * 0.8); g.scale(1.7, 1); g.fillText('TEO HOE HIN', 0, 0); g.restore();
    });
    panel(S, F, XL, X1 - 0.02, 3.15, 4.45, ZF + 0.12, uv);
  }

  // ================================================================ 中：麥當勞
  const m0 = X1 + 0.15, m1 = X2;
  bx(W, X1 + 0.1, m1, 3.3, 7.6, ZW, ZF, char, 'fldt'); bx(W, X1 - 0.04, X1 + 0.1, 3.3, 4.46, ZW, ZF - 0.01, char, 'fldt');                                                         // 深灰底
  bx(Q, m0, 1.75, 6.75, 7.72, ZF, ZF + 0.3, brown, 'flrtd'); for (let i = 1; i < 7; i++) bare(nq, m0, 1.75, 6.75 + i * 0.139, 6.775 + i * 0.139, ZF + 0.3, ZF + 0.315, shade(brown, 0.55), 'f'); // 褐色木條板
  bx(Q, 1.75, m1, 6.62, 7.82, ZF, ZF + 0.36, C('#3a2a20'), 'lrtd');
  panel(S, F, 1.75, m1, 6.62, 7.82, ZF + 0.36, kit.label("McDonald's", { w: 4.95, h: 1.2, bg: '#3a2a20', fg: '#fffaf0', weight: 800 }));
  bx(Q, m0, m0 + 0.42, 3.3, 6.75, ZF, ZF + 0.12, brown, 'frd');
  { // 白框和裡面的玻璃
    const a = -6.15, b = 6.25, y0 = 3.25, y1 = 6.35, t = 0.42, z1 = ZF + 0.38, fr = white;
    bx(W, a, b, y0, y0 + t, ZF, z1, fr); bx(W, a, b, y1 - t, y1, ZF, z1, fr); bx(W, a, a + t, y0 + t, y1 - t, ZF, z1, fr, 'flr'); bx(W, b - t, b, y0 + t, y1 - t, ZF, z1, fr, 'flr');
    panel(GL, F, a + t, b - t, 4.35, y1 - t, ZF + 0.04, null, glassD); bx(W, a + t, b - t, y0 + t, 4.35, ZF, ZF + 0.16, char, 'ft');
    for (let i = 1; i < 8; i++) { const x = a + t + (b - a - t * 2) / 8 * i; bare(Q, x - 0.035, x + 0.035, 4.35, y1 - t, ZF + 0.04, ZF + 0.11, C('#17191b'), 'flr'); }
  }
  // 橫布條、樓上窗戶上的貼紙：抽象色塊
  const poster = (x0, x1, y0, y1, z, cs) => { // cs：底色 + 幾塊 [顏色, 左, 右, 下, 上]（0..1）
    bare(Q, x0, x1, y0, y1, z, z + 0.025, C(cs[0]), 'fblrtd'); const w = x1 - x0, h = y1 - y0;
    cs.slice(1).forEach(([c, l, r, d, u], k) => bare(nq, x0 + w * l, x0 + w * r, y0 + h * d, y0 + h * u, z + 0.025, z + 0.04 + k * 0.006, C(c), 'f')); // 色塊會互相疊到：後面的一塊比前面的多凸 6 公釐，不然同一個平面上兩塊顏色會閃（第 22 版掃到的）
  };
  poster(-5.6, -0.6, 2.66, 3.22, ZF - 0.1, ['#efeae0', ['#d5532f', 0.03, 0.25, 0.2, 0.8], ['#4a5f8f', 0.45, 0.53, 0.1, 0.8], ['#a8433a', 0.57, 0.65, 0.1, 0.72], ['#e9a23a', 0.72, 0.97, 0.08, 0.35]]);
  poster(0.75, 5.9, 2.66, 3.22, ZF - 0.1, ['#2f7fc4', ['#f0c02e', 0.55, 1, 0, 1], ['#d23f33', 0.05, 0.2, 0.2, 0.85], ['#ffffff', 0.25, 0.53, 0.55, 0.75], ['#c23a63', 0.78, 0.94, 0.25, 0.85], ['#ffffff', 0.3, 0.52, 0.2, 0.38]]);
  { const g = (X2 - X1) / 8, cs = ['#e06a4f', '#4fa3c7', '#e8bf45', '#6fb26a', '#c765a0'];
    for (let i = 0; i < 8; i++) { const c = X1 + g * (i + 0.5); for (let j = 0; j < 4; j++) bare(nq, c - 0.45 + j * 0.23, c - 0.25 + j * 0.23, 8.95 + (j % 2) * 0.07, 9.13 + (j % 2) * 0.07, ZW + 0.03, ZW + 0.08, C(cs[(i + j) % 5]), 'f'); } }

  // ================================================================ 右：Solarvest
  const s0 = X2 + 0.42, s1 = XR - 0.42, ZS = ZF + 0.36;
  for (const [a, b] of [[X2, s0], [s1, XR]]) { bx(W, a, b, 6.95, 13.6, ZP, ZS, white, 'flr'); }
  for (const [y0, y1] of [[9.45, 10.25], [12.7, 13.6]]) bx(W, s0, s1, y0, y1, ZP, ZS, white, 'ftd');
  bx(W, X2, XR, 13.6, TOP + 0.1, ZW, ZS + 0.06, white, 'blrtd');
  panel(S, F, X2, XR, 13.6, TOP + 0.1, ZS + 0.06, kit.label('SOLARVEST', { w: 7.6, h: 1.5, bg: '#f7f6f2', fg: '#1b2430', px: 80 }), shade(C('#ffffff'), 1.1));
  for (const [y0, y1, half] of [[6.95, 9.45, 1], [10.25, 12.7, 0.47]]) { // 淺灰直條百葉；頂樓右半邊是深色玻璃
    const xm = s0 + (s1 - s0) * half, n = Math.round((xm - s0) / 0.17);
    panel(Q, F, s0, xm, y0, y1, ZP, null, C('#7f8686')); if (half < 1) { panel(GL, F, xm, s1, y0, y1, ZP, null, glassD); for (const x of [xm + 1.6, xm + 3.0]) bare(Q, x, x + 0.06, y0, y1, ZP, ZP + 0.08, C('#4b5053')); }
    for (let i = 0; i < n; i++) { const x = s0 + (xm - s0) / n * i; bare(Q, x + 0.02, x + 0.1, y0, y1, ZP, ZP + 0.12, C('#c9cecb'), 'fl'); }
    bare(Q, s0 + (s1 - s0) * 0.47, s0 + (s1 - s0) * 0.47 + 0.09, y0, y1, ZP, ZP + 0.2, alu);
  }
  // 橘紅色的門框：上樑、中樑、兩根柱子；二樓是凹進去的玻璃
  const p0 = X2 + 0.46, p1 = XR - 0.46, ZO = ZS + 0.06, ZB = ZF - 0.35;
  bx(W, X2, XR, 6.1, 6.95, ZP, ZO, orange, 'flrtd'); bx(W, X2, XR, 3.15, 3.95, ZW, ZO, orange, 'fblrtd');
  for (const [a, b] of [[X2, p0], [p1, XR]]) { bx(W, a, b, 3.95, 6.1, ZP, ZO, orange, 'flr'); bx(W, a, b, 0, 3.15, ZB, ZO, orange, 'fblr'); }
  fillet(W, F, p0, 3.15, 0.7, 1, ZB, ZO, orange); fillet(W, F, p1, 3.15, 0.7, -1, ZB, ZO, orange);
  panel(GL, F, p0, p1, 3.95, 6.1, ZP, null, C('#6f8583'));
  for (const x of [p0 + (p1 - p0) * 0.47]) bare(Q, x, x + 0.08, 3.95, 6.1, ZP, ZP + 0.1, alu);
  fan(nq, [F.p(p0 + 0.1, 5.1, ZP + 0.015), F.p(p1 - 0.1, 5.55, ZP + 0.015), F.p(p1 - 0.1, 6.08, ZP + 0.015), F.p(p0 + 0.1, 6.08, ZP + 0.015)], C('#4a5a5a')); // 玻璃上半映著對面的暗影

  // ================================================================ 五腳基
  const zs = ZF - 0.02;
  const floor = (a, b, col) => { FT.quad(F.p(a, FL, zs), F.p(b, FL, zs), F.p(b, FL, ZI), F.p(a, FL, ZI), [a / 2.4, 0, b / 2.4, 0.9], col); };
  floor(XL, X1, C('#b06a52')); bx(W, X1, X2, FL - 0.02, FL, ZI, zs, C('#8b9099'), 't'); bx(W, X2, XR, FL - 0.02, FL, ZI, zs, C('#b9b9b6'), 't');
  bx(W, XL, XR, 0, FL, ZI, zs, C('#a9a69d'), 'flr');
  site.floor(XL, XR, ZI, zs);
  fan(W, [F.p(XL, HC, ZI), F.p(XR, HC, ZI), F.p(XR, HC, ZF), F.p(XL, HC, ZF)], white, 0.72);
  // 樑和柱子
  const post = (B, a, b, z0, z1, h, col, f = 'fblr') => { bx(B, a, b, 0, h, z0, z1, col, f); site.solid(a, b, z0, z1); };
  post(O, XL, XL + 0.45, ZF - 0.45, ZF, 3.15, old); post(O, -10.75, -10.35, ZF - 0.42, ZF - 0.02, 3.15, old); post(O, X1 - 0.35, X1 + 0.05, ZF - 0.45, ZF, 3.3, old);
  fillet(O, F, XL + 0.45, 3.15, 0.6, 1, ZF - 0.35, ZF, old);
  post(W, X1 + 0.05, X1 + 0.6, ZF - 0.45, ZF - 0.01, 3.3, char); post(W, -0.32, 0.32, ZF - 0.55, ZF, 3.3, char); post(W, X2 - 0.5, X2 - 0.002, ZF - 0.45, ZF - 0.01, 3.3, char, 'fbl');
  site.solid(X2, p0, ZB, ZO); site.solid(p1, XR, ZB, ZO);
  // 店面
  const back = (a, b, holes, col, B = W, k = 0.95) => wall(B, F, a, b, 0, HC, holes, col, { z: ZI, depth: 0.2, k });
  { // 張和興：兩扇捲門開著的暗店面、一扇木門
    const h = [{ x0: -13.7, x1: -11.0, y0: FL, y1: 2.75 }, { x0: -10.5, x1: -9.3, y0: FL, y1: 2.6 }, { x0: -8.9, x1: -7.2, y0: 0.9, y1: 2.6 }];
    back(XL, X1, h, paint('#e2d8c6', 1.2), O);
    panel(Q, F, h[0].x0, h[0].x1, FL, 2.75, ZI - 0.19, null, C('#2a2320')); panel(np, F, h[0].x0, h[0].x1, 2.1, 2.75, ZI - 0.08, partUV(PARTS.ALU), C('#b9bcba')); panel(Q, F, h[0].x0, h[0].x1, 2.1, 2.75, ZI - 0.1, null, C('#8d908f'));
    [['#8a5a34', -13.5, 1.0], ['#c9b37a', -12.7, 1.35], ['#5f7f8a', -11.9, 0.85]].forEach(([c, x, y]) => bare(nq, x, x + 0.7, FL, y, ZI - 0.19, ZI - 0.05, C(c)));
    shutters(L, F, h[1].x0, h[1].x1, FL, 2.6, ZI - 0.18, C('#7a4a30'), 2); win(F, h[2].x0, h[2].x1, 0.9, 2.6, ZI - 0.18, glassD);
  }
  { // 麥當勞：整片深色玻璃、正中偏右是入口，玻璃上一排小海報
    const h = [{ x0: -6.4, x1: -0.35, y0: 0.45, y1: 2.85 }, { x0: 0.35, x1: 2.75, y0: FL, y1: 2.85 }, { x0: 3.15, x1: 6.4, y0: 0.45, y1: 2.85 }];
    back(X1, X2, h, char);
    for (const q of h) panel(GL, F, q.x0, q.x1, q.y0, q.y1, ZI - 0.18, null, glassD);
    for (const x of [-4.9, -3.4, -1.9, 4.2, 5.3]) bare(Q, x - 0.03, x + 0.03, 0.45, 2.85, ZI - 0.18, ZI - 0.08, C('#17191b'), 'flr');
    for (const x of [0.35, 1.52, 2.69]) bare(Q, x, x + 0.06, FL, 2.85, ZI - 0.18, ZI - 0.05, alu, 'flr'); bare(Q, 0.41, 2.69, 2.3, 2.37, ZI - 0.18, ZI - 0.05, alu, 'ftd');
    for (const x of [1.38, 1.68]) bare(nq, x, x + 0.04, 0.95, 1.55, ZI - 0.14, ZI - 0.07, alu);
    const P = [['#d8432f', ['#f2c230', 0.15, 0.85, 0.5, 0.88], ['#ffffff', 0.15, 0.6, 0.15, 0.3]], ['#f0b92d', ['#7a3d22', 0.2, 0.8, 0.4, 0.7], ['#d8432f', 0.15, 0.85, 0.78, 0.92]], ['#3f8f5a', ['#f4efe2', 0.15, 0.85, 0.45, 0.85], ['#f2c230', 0.3, 0.7, 0.12, 0.3]], ['#f4efe2', ['#2f7fc4', 0.12, 0.88, 0.5, 0.9], ['#d8432f', 0.12, 0.55, 0.15, 0.35]]];
    [-5.95, -4.45, -2.95, -1.45, 3.35, 4.45, 5.55].forEach((x, i) => poster(x, x + 0.62, 1.15, 2.05, ZI - 0.17, P[i % 4]));
  }
  { // Solarvest：退在後面的玻璃店面
    const h = [{ x0: 7.1, x1: 13.9, y0: 0.3, y1: 2.95 }]; back(X2, XR, h, white);
    panel(GL, F, 7.1, 13.9, 0.3, 2.95, ZI - 0.18, null, C('#6f8583')); for (let i = 0; i <= 5; i++) bare(Q, 7.1 + 1.348 * i, 7.16 + 1.348 * i, 0.3, 2.95, ZI - 0.18, ZI - 0.1, alu, 'flr'); bare(Q, 7.1, 13.9, 2.25, 2.31, ZI - 0.18, ZI - 0.1, alu, 'ftd');
  }

  // ================================================================ 側面、背面（後面兩個角切掉）
  const plan = [[XL, ZW], [XL, -6.7], [-11.8, -9.4], [11.5, -9.4], [XR, -6.4], [XR, ZW]], N = plan.length;
  const sides = [ // 從外面看由左到右
    { a: plan[1], b: plan[0], n: 5, col: old, k: 0.95, open: 1 }, { a: plan[2], b: plan[1], n: 1, col: rear, k: 0.9 }, { a: plan[3], b: plan[2], n: 8, col: rear, k: 0.88, doors: [1, 5] },
    { a: plan[4], b: plan[3], n: 1, col: rear, k: 0.9 }, { a: plan[5], b: plan[4], n: 5, col: paint('#efece3', 1.45), k: 0.95, open: -1 }];
  for (const s of sides) {
    const { G, w } = edge(s.a, s.b), B = s.open === -1 ? W : O, ww = s.n === 1 ? 1.5 : 1.7, over = ZW - ZI;
    const g0 = s.open === -1 ? over : 0, g1 = s.open === 1 ? w - over : w; // 樓下：五腳基那一段是開的
    const hs = (y0, y1) => row(0, w, { n: s.n, w: ww, y0, y1, margin: s.n > 1 ? 0.6 : 0 });
    const low = row(g0, g1, { n: s.open ? 4 : s.n, w: ww - 0.3, y0: 1.7, y1: 2.8, margin: s.n > 1 ? 0.6 : 0 }).map((h, i) => ((s.doors || []).includes(i) ? { ...h, y0: 0, y1: 2.5, d: true } : h));
    wall(B, G, g0, g1, 0, HC, low, s.col, { k: s.k * 0.96, depth: 0.16 });
    for (const h of low) if (h.d) shutters(L, G, h.x0, h.x1, 0, h.y1, -0.14, C('#6d7a80'), 2, s.k); else win(G, h.x0, h.x1, h.y0, h.y1, -0.14, glassD);
    [[HC, 7, 4.8, 6.2], [7, 10.3, 8.05, 9.5], [10.3, TOP, 11.35, 12.8]].forEach(([y0, y1, v0, v1]) => {
      const q = hs(v0, v1); wall(B, G, 0, w, y0, y1, q, s.col, { k: s.k, depth: 0.16 });
      for (const h of q) {
        win(G, h.x0, h.x1, h.y0, h.y1, -0.14, glassD);
        G.box(nw, h.x0 - 0.12, h.x1 + 0.12, h.y1 + 0.04, h.y1 + 0.13, 0, 0.35, s.col, 'flrtd', 0, s.k);   // 窗上的水泥遮陽板
        G.box(nw, h.x0 - 0.06, h.x1 + 0.06, h.y0 - 0.08, h.y0, 0, 0.07, s.col, 'flrtd', 0, s.k);
      }
      if (y0 > 4) { if (B === O) stained(G, 0, w, y0 - 0.12, y0 + 0.08, 0.05, s.col, s.k * 0.8, s.k * 0.9, 0.45); G.box(B, 0, w, y0 - 0.12, y0 + 0.08, 0, 0.05, s.col, B === O ? 'td' : 'ftd', 3, s.k); } // 樓板線
    });
    if (B === O) stained(G, 0, w, 14.25, TOP, 0.015, s.col, s.k * 0.55, s.k * 0.98, 0.3);                    // 女兒牆的黑漬
    G.box(B, 0, w, RF, TOP, -0.22, 0, s.col, 'bt', 3, s.k);
    if (s.open) { // 五腳基兩端的開口：上面的圓角
      const x0 = s.open === 1 ? w - over : 0, c = s.open === 1 ? old : orange, BB = s.open === 1 ? O : W;
      if (s.open === 1) { G.box(BB, x0, w + 0.1, 2.95, HC, -0.3, 0, c, 'fbd', 3, s.k); fillet(BB, G, x0, 2.95, 0.6, 1, -0.3, 0, c); }
      else { G.box(BB, 0, over + 0.42, 2.95, 3.95, -0.3, 0.015, c, 'fbrtd', 3, s.k); G.box(BB, over - 0.03, over + 0.42, 0, 2.95, -0.2, 0.015, c, 'flr', 3, s.k); fillet(BB, G, over, 2.95, 0.6, -1, -0.3, 0.015, c); }
    }
  }
  // 排水管、背面冷氣
  { const { G, w } = edge(plan[3], plan[2]);
    for (const x of [2.95, 11.65, 20.35]) G.box(nq, x - 0.06, x + 0.06, 0, 14.2, 0.05, 0.17, C('#a7a59d'), 'flr', 0, 0.85);
    for (const [i, y] of [[0, 7.25], [3, 10.55], [4, 7.25], [6, 3.9], [7, 10.55], [2, 3.9]]) { const x = 0.6 + (w - 1.2) / 8 * (i + 0.5) - 0.42; G.box(nq, x, x + 0.84, y, y + 0.6, 0.06, 0.42, C('#d9d8d1'), 'flrtd', 0, 0.9); disc(nq, G, x + 0.34, y + 0.3, 0.22, 0.432, C('#43474a'), { seg: 8 }); }
  }
  // ================================================================ 屋頂
  fan(A, plan.map(([x, z]) => F.p(x, RF, z)).reverse(), C('#8d8c86'));
  bx(O, -3, 2.6, RF, 16.6, -7.2, -3.4, rear, 'fblr'); bx(O, -3.2, 2.8, 16.6, 16.8, -7.4, -3.2, old, 'fblrtd'); shutters(L, F, -1.2, -0.2, RF, 16.3, -3.38, C('#6d7a80'), 1); // 樓梯間
  for (const [x, z] of [[5.2, -5.6], [7.2, -5.6], [-9.6, -5.2]]) { bx(W, x - 0.85, x + 0.85, RF, RF + 0.35, z - 0.85, z + 0.85, C('#9a9a95'), 'fblrt'); cyl(Q, F, x, z, 0.72, 0.72, RF + 0.35, RF + 1.75, C('#6d8796'), { seg: 12, m: 0 }); cyl(Q, F, x, z, 0.76, 0.2, RF + 1.75, RF + 2.0, C('#7f98a5'), { seg: 12, m: 0, top: true }); } // 水塔

  // ================================================================ 碰撞：店面線後面全部實心
  const c = [[XL, ZI], ...plan.slice(1, N - 1), [XR, ZI]];
  c.forEach((p, i) => { const q = c[(i + 1) % c.length]; site.seg(p[0], p[1], q[0], q[1]); });
}
