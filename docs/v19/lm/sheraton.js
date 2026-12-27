// 古晉喜來登酒店（Sheraton Kuching Hotel，浮羅岸路）：全古晉最好認的深青綠色玻璃高樓。
// 平面是一彎月牙：正面往裡凹、背面往外鼓。左端一塊黑色的實心直板（電梯、管道），右端一條米白色的橫紋；
// 玻璃上有一道從左上往右下一階一階降下來的框線（上面是一格格的客房窗、下面是細橫線的平整玻璃）；
// 頂上一圈往前挑的弧形格柵大簷，底下斜撐、看得到天空。底部是比塔身寬的玻璃裙樓，門口一片弧形雨庇。
// 參考：/home/claude/refs/landmarks/sheraton_streetview.png、mcd_block_streetview.png
//
// 整棟用極座標蓋：圓心在正面外頭 (CX, CZ)，角度 a（0 = 正中、往右為正）、半徑 r。
// 正面的弧離圓心近（r 小），所以「往外凸」= r 變小；背面的弧相反。
import { C, paint, shade, panel, cyl, rod, fan, box, curtainUV, Frame } from '../lmkit.js';

const RAD = Math.PI / 180, CX = 0.5, CZ = 44.2;

export default function build(site, kit) {
  const F = site.F;
  const K = site.K('curtain'), GL = site.K('glass'), P = site.K('lwall'), Q = site.K('prop'), MT = GL, A = site.K('awn'), n = site.N('prop'), nw = site.N('lwall'), na = site.N('awn');
  const teal = C('#386c78'), smooth = C('#275560'), blue = C('#2f576e'), black = C('#1d2b2c'), podGlass = C('#27525d');
  const frame = C('#2b3338'), slab = C('#20262b'), rib = C('#343c43'), grey = C('#8b8c8a'), steel = C('#a9adad'), cream = paint('#e9e2d4', 1.4), deck = C('#6d7274'), white = paint('#ffffff', 1.25);

  // 高度
  const POD = 15, FLH = 3.5, NF = 20, TOP = POD + FLH * NF, NAME = TOP + 3.1, PAR = NAME + 1.4, CROWN = 96.4;
  // 塔身的弧
  const R0 = 41.2, RS = 41.7, R1 = 56, NC = 14, AL = -33, AR = 36, aAt = (i) => AL + (AR - AL) * i / NC;
  const RP = 40.3, AP = 43.4; // 裙樓正面的弧

  // ---- 自己的小工具
  const at = (a, r) => [CX + r * Math.sin(a * RAD), CZ - r * Math.cos(a * RAD)];
  const V = (a, r, y) => { const p = at(a, r); return F.p(p[0], y, p[1]); };
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };
  // 兩點之間的一道牆的座標（從外面看，左 → 右；法線朝外）
  const edge = (a, b) => {
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  // 弧上某個角度的切線座標（x = 0 在那個點上，z 朝圓心）
  const tan = (a, r) => { const p = at(a, r), c = Math.cos(a * RAD), s = Math.sin(a * RAD); return edge(p, [p[0] + c, p[1] + s]).G; };
  // 一段弧形的實心環：r0 靠圓心、r1 遠離圓心。faces：i 朝圓心 o 背圓心 t 上 b 下 l 左端 r 右端
  const ring = (B, a0, a1, seg, r0, r1, y0, y1, col, faces, k = 1) => {
    for (let i = 0; i < seg; i++) {
      const a = a0 + (a1 - a0) * i / seg, b = a0 + (a1 - a0) * (i + 1) / seg;
      if (faces.includes('i')) fan(B, [V(a, r0, y0), V(b, r0, y0), V(b, r0, y1), V(a, r0, y1)], col, k);
      if (faces.includes('o')) fan(B, [V(b, r1, y0), V(a, r1, y0), V(a, r1, y1), V(b, r1, y1)], col, k * 0.9);
      if (faces.includes('t')) fan(B, [V(a, r0, y1), V(b, r0, y1), V(b, r1, y1), V(a, r1, y1)], col, k);
      if (faces.includes('b')) fan(B, [V(a, r1, y0), V(b, r1, y0), V(b, r0, y0), V(a, r0, y0)], col, k * 0.7);
      if (i === 0 && faces.includes('l')) fan(B, [V(a, r1, y0), V(a, r0, y0), V(a, r0, y1), V(a, r1, y1)], col, k * 0.95);
      if (i === seg - 1 && faces.includes('r')) fan(B, [V(b, r0, y0), V(b, r1, y0), V(b, r1, y1), V(b, r0, y1)], col, k * 0.95);
    }
  };
  // 一塊帷幕玻璃（牆面座標）
  const glass = (G, x0, x1, y0, y1, z, col, k, pane, fl) => panel(K, G, x0, x1, y0, y1, z, curtainUV(0, x1 - x0, 0, y1 - y0, pane, fl), col, k);
  // 立體字：每個字是幾段粗線，畫在寬 0.7 × 高 1 的格子裡
  const arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * RAD; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
  const GLYPH = {
    S: [[...arc(0.33, 0.74, 0.25, 0.22, 35, 270, 7), ...arc(0.33, 0.27, 0.28, 0.23, 90, -150, 7)]],
    H: [[[0.06, 0], [0.06, 1]], [[0.64, 0], [0.64, 1]], [[0.06, 0.52], [0.64, 0.52]]],
    E: [[[0.09, 0], [0.09, 1]], [[0.09, 0.95], [0.6, 0.95]], [[0.09, 0.52], [0.54, 0.52]], [[0.09, 0.05], [0.6, 0.05]]],
    R: [[[0.09, 0], [0.09, 1]], [[0.09, 0.95], ...arc(0.36, 0.71, 0.25, 0.24, 90, -90, 6), [0.09, 0.47]], [[0.34, 0.47], [0.62, 0]]],
    A: [[[0, 0], [0.36, 1], [0.72, 0]], [[0.12, 0.3], [0.6, 0.3]]],
    T: [[[0.35, 0], [0.35, 1]], [[0.02, 0.95], [0.68, 0.95]]],
    O: [arc(0.36, 0.5, 0.4, 0.46, 0, 360, 14)],
    N: [[[0.07, 0], [0.07, 1], [0.63, 0], [0.63, 1]]],
  };
  const word = (B, text, a, r, y, h, pitch, proj) => [...text].forEach((ch, i) => { // 字沿著弧一個一個排，pitch 是字距（公尺）
    const G = tan(a + (i - (text.length - 1) / 2) * pitch / r / RAD, r), t = h * 0.066, X = (u) => (u - 0.35) * h, Y = (v) => y + v * h;
    for (const line of GLYPH[ch]) for (let j = 0; j < line.length - 1; j++) {
      const p = [X(line[j][0]), Y(line[j][1])], q = [X(line[j + 1][0]), Y(line[j + 1][1])], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / l, uy = (q[1] - p[1]) / l, e = line.length > 4 ? t * 0.3 : 0;
      const a0 = [p[0] - ux * e, p[1] - uy * e], b0 = [q[0] + ux * e, q[1] + uy * e], W = (c, s, z) => G.p(c[0] - uy * t * s, c[1] + ux * t * s, z);
      fan(B, [W(a0, -1, proj), W(b0, -1, proj), W(b0, 1, proj), W(a0, 1, proj)], white);
      fan(B, [W(a0, -1, proj - 0.18), W(b0, -1, proj - 0.18), W(b0, -1, proj), W(a0, -1, proj)], white, 0.6);
      fan(B, [W(b0, 1, proj - 0.18), W(a0, 1, proj - 0.18), W(a0, 1, proj), W(b0, 1, proj)], white, 0.8);
    }
  });

  // ================================================================ 塔身正面（凹的那一面）
  // 每一欄下半截「平整玻璃」升到第幾層：左高右低，一階一階
  const ST = [18, 18, 15, 15, 12, 12, 12, 9, 9, 6, 6, 0, 0, 0], yS = (i) => POD + ST[i] * FLH;
  for (let i = 0; i < NC; i++) {
    const a = aAt(i), b = aAt(i + 1), f = edge(at(a, R0), at(b, R0)), s = edge(at(a, RS), at(b, RS));
    for (let j = 0; j < NF; j++) {
      const y0 = POD + j * FLH, y1 = y0 + FLH, low = j < ST[i], v = 0.86 + 0.28 * rnd(i, j);
      if (low) { // 平整玻璃：細橫線、顏色深一點
        glass(s.G, 0, s.w, y0, y1, 0, smooth, v, s.w / 3, FLH / 2);
        ring(MT, a, b, 1, RS - 0.16, RS, y1 - 0.12, y1 + 0.06, frame, 'ib');
      } else { // 客房窗：每層一道凸出來的深色樓板
        const c = rnd(i * 3 + 7, j) > 0.72 || (i > 7 && i < 11 && rnd(i, 3) > 0.35) ? blue : teal;
        glass(f.G, 0, f.w, y0, y1, 0, c, v, f.w / 4, FLH);
        ring(MT, a, b, 1, R0 - 0.3, R0, y0 - 0.22, y0 + 0.32, frame, 'itb');
      }
    }
    if (ST[i]) ring(MT, a, b, 1, R0 - 0.5, RS, yS(i) - 0.45, yS(i) + 0.45, frame, 'itb', 1.15); // 階梯狀的外框：橫的
  }
  for (let i = 0; i <= NC; i++) { // 直的：每一欄的窗框；高度換階的地方、兩端用粗的
    const G = tan(aAt(i), R0), l = ST[i - 1], r = ST[i], end = i === 0 || i === NC, lo = Math.max(l ?? 0, r ?? 0), mn = Math.min(l ?? 0, r ?? 0);
    if (i === 0) G.box(MT, -0.05, 0.4, POD, TOP, -0.5, 0.3, frame, 'flr', 0);
    else if (i === NC) G.box(MT, -0.35, 0.05, POD, TOP, -0.2, 0.3, frame, 'flr', 0);
    else if (lo < NF) G.box(MT, -0.13, 0.13, POD + lo * FLH, TOP, -0.05, 0.36, frame, 'flr', 0);
    if (!end && lo !== mn) G.box(MT, -0.4, 0.4, POD + mn * FLH - 0.45, POD + lo * FLH + 0.45, -0.55, 0.52, frame, 'flrtd', 0, 1.15);
  }

  // ---- 右端：玻璃、米白板、玻璃、米白邊柱
  {
    const { G, w } = edge(at(AR, R0), at(AR, R1)), x1 = 4.3, x2 = 9.3, x3 = 12.1;
    for (let j = 0; j < NF; j++) {
      const y0 = POD + j * FLH, y1 = y0 + FLH;
      glass(G, 0, x1, y0, y1, 0, teal, 0.9 + 0.25 * rnd(31, j), x1 / 3, FLH);
      glass(G, x2, x3, y0, y1, 0, teal, 0.85 + 0.25 * rnd(33, j), 1.4, FLH);
      G.box(P, x1, x2, y0 + 0.32, y1 - 0.22, -0.1, 0.12, cream, 'flr', 3);
      G.box(MT, 0, x3, y0 - 0.22, y0 + 0.32, -0.1, 0.42, frame, 'flrtd', 0);
    }
    G.box(P, x3, w + 0.3, POD, NAME, -0.6, 0.5, cream, 'fblr', 3);
    G.box(MT, -0.3, x3, TOP - 0.22, NAME, -0.3, 0.3, frame, 'flrd', 0);
    G.box(P, -0.45, w + 0.45, NAME, PAR, -0.5, 0.6, cream, 'fblrtd', 3, 0.88);
  }
  // ---- 背面（往外鼓的那一面）
  for (let i = 0; i < NC; i++) {
    const { G, w } = edge(at(aAt(i + 1), R1), at(aAt(i), R1));
    for (let j = 0; j < NF; j += 3) glass(G, 0, w, POD + j * FLH, POD + (j + 3) * FLH, 0, i % 4 === 1 ? blue : teal, 0.86 + 0.24 * rnd(i + 50, j), w / 4, FLH);
    for (let j = 0; j < NF; j++) G.box(MT, -0.02, w + 0.02, POD + j * FLH - 0.2, POD + j * FLH + 0.3, 0, 0.12, frame, 'f', 0);
    if (i) G.box(MT, w - 0.15, w + 0.15, POD, TOP, -0.05, 0.36, frame, 'flr', 0);
  }
  // ---- 左端：玻璃那一側露出來的窄邊（米白橫紋），後面接黑色直板
  {
    const { G, w } = edge(at(AL, R1), at(AL, R0));
    panel(MT, G, 0, w, POD, TOP, 0, null, slab);
    for (let j = 0; j < NF; j++) G.box(P, w - 2.3, w - 0.35, POD + j * FLH + 0.5, POD + (j + 1) * FLH - 0.5, 0, 0.14, cream, 'flrtd', 3);
  }
  // ---- 屋頂下的深色字帶、米白女兒牆
  ring(MT, AL, AR, NC, R0 - 0.3, R1, TOP - 0.22, NAME, C('#232c31'), 'ibl');
  ring(MT, AL, AR, NC, R0, R1 + 0.25, TOP - 0.22, NAME, frame, 'ob');
  ring(P, AL, AR, NC, R0 - 0.5, R0, NAME, PAR, cream, 'iotbl', 0.88);
  ring(P, AL, AR, NC, R1 - 0.4, R1 + 0.45, NAME, PAR, cream, 'iotbl', 0.8);
  ring(A, AL, AR, NC, R0, R1 - 0.3, NAME, NAME + 0.05, deck, 't');
  ring(P, AL - 0.3, AL, 1, R0, R1, NAME, PAR, cream, 'lrt', 0.85);
  word(Q, 'SHERATON', 0.5, R0 - 0.3, TOP + 0.3, 2.5, 3.2, 0.32);

  // ================================================================ 左端的黑色直板
  const SA = -41, SR0 = 43.4, SR1 = 54, SH = 91.6;
  {
    const o = edge(at(SA, SR1), at(SA, SR0)), f = edge(at(SA, SR0), at(AL, SR0)), b = edge(at(AL, SR1), at(SA, SR1));
    for (const e of [o, f, b]) panel(MT, e.G, 0, e.w, POD, SH, 0, null, slab);
    const e2 = edge(at(AL, SR0), at(AL, SR1)); panel(MT, e2.G, 0, e2.w, NAME, SH, 0, null, slab);
    for (let i = 0; i <= 14; i++) { const x = o.w * i / 14; o.G.box(MT, Math.max(0, x - 0.13), Math.min(o.w, x + 0.13), POD, SH - 3.4, 0, 0.3, rib, 'flrt', 0); } // 直的鰭片
    o.G.box(MT, -0.3, o.w + 0.3, SH - 0.6, SH, 0, 0.35, grey, 'flrtd', 0);
    for (let j = 0; j < 38; j++) f.G.box(MT, 0.4, f.w, POD + 1 + j * 1.98, POD + 1.35 + j * 1.98, 0, 0.16, rib, 'ftd', 0, 0.9); // 凹進去那一面的橫百葉
    f.G.box(MT, 0, 0.4, POD, SH, 0, 0.4, grey, 'flr', 0, 0.75);
    for (let i = 0; i <= 5; i++) { const x = b.w * i / 5; b.G.box(MT, x - 0.13, x + 0.13, POD, SH, 0, 0.3, rib, 'flr', 0); }
    fan(A, [V(SA, SR0, SH), V(AL, SR0, SH), V(AL, SR1, SH), V(SA, SR1, SH)], deck);
  }

  // ================================================================ 頂上的弧形大簷
  const CL = AL - 1.5, CR = AR + 0.3, RB = 37.1;       // 大簷的左右兩端、最前緣
  ring(MT, CL, CR, 20, RB, RB + 0.4, CROWN - 0.15, CROWN + 0.6, frame, 'iotblr', 1.1);       // 前緣的樑
  ring(MT, CL, CR, 20, 39.9, 41.9, CROWN - 0.35, CROWN + 0.4, frame, 'iotblr');              // 裡面那條寬的平樑
  const bar = (B, a, r0, r1, y0, y1, hw, col) => { const p = edge(at(a, r1), at(a, r0)); p.G.box(B, 0, p.w, y0, y1, -hw, hw, col, 'fbtd', 0); }; // 沿半徑方向的一根樑
  for (let i = 0; i <= 44; i++) bar(MT, CL + 0.12 + (CR - CL - 0.24) * i / 44, RB + 0.3, 40, CROWN + 0.08, CROWN + 0.36, 0.06, frame); // 格柵
  for (const [a0, a1, m] of [[CL, AL + 3.5, 2], [AR - 4.5, CR, 3]]) ring(MT, a0, a1, m, 41.8, 55.5, CROWN - 0.3, CROWN + 0.35, frame, 'iotblr'); // 兩端實心的板
  // 右端外側也有一條格柵
  {
    const o = edge(at(CR, RB), at(CR, 55.5));
    o.G.box(MT, 0, o.w, CROWN - 0.05, CROWN + 0.5, 1.25, 1.5, frame, 'fblrtd', 0, 1.1);
    for (let i = 0; i <= 14; i++) { const x = 0.06 + (o.w - 0.12) * i / 14; o.G.box(MT, x - 0.06, x + 0.06, CROWN + 0.08, CROWN + 0.34, 0, 1.25, frame, 'lrtd', 0); }
  }
  // 斜撐：從屋頂平台後面往前上方，撐住平樑
  for (let i = 0; i <= 12; i++) {
    const a = AL + 3.4 + (AR - AL - 8) * i / 12, G = tan(a, 41), hw = 0.24, zy = [[-8.6, NAME + 0.05], [-7.3, NAME + 0.05], [0.3, CROWN - 0.35], [-0.7, CROWN - 0.35]]; // z、y：下後、下前、上前、上後
    const q = (s, j) => G.p(s * hw, zy[j][1], zy[j][0]), g2 = shade(grey, 0.8);
    fan(Q, [q(1, 1), q(1, 0), q(1, 3), q(1, 2)], g2, 0.9); fan(Q, [q(-1, 0), q(-1, 1), q(-1, 2), q(-1, 3)], g2, 0.9);
    fan(Q, [q(-1, 1), q(1, 1), q(1, 2), q(-1, 2)], g2, 0.75); fan(Q, [q(1, 0), q(-1, 0), q(-1, 3), q(1, 3)], g2);
  }
  for (let i = 0; i <= NC; i++) rod(MT, V(aAt(i), R0 - 0.62, TOP - 1), V(aAt(i), R0 - 0.62, CROWN + 0.1), 0.07, 0.07, frame, { seg: 4 }); // 細的直桿
  for (const r of [45.5, 50, 54.5]) for (const a of [AR - 1.2, AL + 1.2]) rod(MT, V(a, r, NAME), V(a, r, CROWN - 0.2), 0.16, 0.16, frame, { seg: 5 });
  // 平台上左半邊的玻璃屋、右邊的機房
  {
    const g0 = AL + 4, g1 = -4, y1 = CROWN - 0.6;
    for (let i = 0; i < 5; i++) { const a = g0 + (g1 - g0) * i / 5, b = g0 + (g1 - g0) * (i + 1) / 5, f = edge(at(a, 51), at(b, 51)), k = edge(at(b, 55), at(a, 55)); glass(f.G, 0, f.w, NAME, y1, 0, teal, 1.1, 1.3, 1.6); glass(k.G, 0, k.w, NAME, y1, 0, teal, 1, 1.3, 1.6); }
    for (const [p, q] of [[at(g0, 55), at(g0, 51)], [at(g1, 51), at(g1, 55)]]) { const e = edge(p, q); glass(e.G, 0, e.w, NAME, y1, 0, teal, 1, 1.3, 1.6); }
    ring(MT, g0 - 0.3, g1 + 0.3, 5, 50.7, 55.3, y1, y1 + 0.25, frame, 'iotblr');
  }
  // 直板頂上自己的小簷（比大簷低一點）
  {
    const y = SH + 0.25, a0 = SA - 1.8, a1 = CL - 0.1, r0 = 41.8, r1 = 55;
    ring(MT, SA + 0.3, a1, 1, 43.4, 54, y, y + 0.4, frame, 'iotblr');
    ring(MT, a0, a1, 2, r0, r0 + 0.3, y, y + 0.5, frame, 'iotblr', 1.1); ring(MT, a0, a0 + 0.35, 1, r0, r1, y, y + 0.5, frame, 'iotblr', 1.1); ring(MT, a0, a1, 2, r1 - 0.3, r1, y, y + 0.5, frame, 'iotblr', 1.1);
    for (let i = 1; i < 12; i++) { const r = r0 + (r1 - r0) * i / 12; ring(MT, a0 + 0.3, SA + 0.3, 1, r - 0.06, r + 0.06, y + 0.12, y + 0.34, frame, 'iotb'); }
    for (let i = 0; i < 7; i++) bar(MT, a0 + 0.8 + (a1 - a0 - 1) * i / 6, r0 + 0.2, 43.4, y + 0.12, y + 0.34, 0.06, frame);
  }

  // ================================================================ 裙樓
  const back = [[28.2, 15.1], [37.4, 1.4], [31.5, -5.2], [17.0, -12.9], [0.8, -15.2], [-13.9, -12.5], [-27.1, -5.5], [-37.4, 5.2], [-27.1, 15.2]];
  back[0] = at(AP, RP); back[8] = at(-AP, RP);
  const NP = 16, pa = (i) => -AP + 2 * AP * i / NP, G1 = 5.6, G2 = 7.3, G3 = 12.9;
  for (let i = 0; i < NP; i++) { // 正面：一樓黑玻璃、二樓深色橫帶、上面兩層青綠玻璃、頂上深色橫帶
    const e = edge(at(pa(i), RP + 0.35), at(pa(i + 1), RP + 0.35)), v = 0.9 + 0.2 * rnd(i, 90), door = i >= 6 && i <= 9;
    if (!door) glass(e.G, 0, e.w, 0.5, G1, 0, black, v, e.w / 3, 2.55);
    glass(e.G, 0, e.w, G2, G3, 0, podGlass, v, e.w / 3, 2.8);
    ring(MT, pa(i), pa(i + 1), 1, RP, RP + 0.4, 0, 0.5, door ? grey : slab, door ? '' : 'it');
    if (door) { // 大門：一片一片的玻璃門，上面透光的亮窗、暖色的大廳
      panel(GL, e.G, 0, e.w, 0, G1, -0.12, null, C('#6f6350'));
      const m = 4; for (let q = 0; q <= m; q++) { const x = e.w * q / m; e.G.box(MT, x - 0.05, x + 0.05, 0, G1, -0.1, 0.06, steel, 'flr', 0); if (q < m) { panel(GL, e.G, x + 0.05, x + e.w / m - 0.05, 0.12, 2.75, -0.03, null, C('#2c3b3b')); e.G.box(n, x + (q % 2 ? 0.14 : e.w / m - 0.2), x + (q % 2 ? 0.2 : e.w / m - 0.14), 0.9, 1.7, -0.03, 0.05, C('#d8c9a0'), 'flr', 0); } }
      e.G.box(MT, 0, e.w, 2.75, 2.95, -0.1, 0.1, steel, 'ftd', 0); e.G.box(MT, 0, e.w, 0, 0.12, -0.1, 0.08, steel, 'ft', 0, 0.8);
    }
  }
  for (let i = 0; i <= NP; i++) { // 一樓每一欄的柱子、樓上的細直框
    const G = tan(pa(i), RP); if (i === 0 || i === NP) continue;
    G.box(P, -0.3, 0.3, 0, G1, -0.4, 0.12, i === 6 || i === 10 || i === 2 || i === 14 ? cream : shade(grey, 0.55), 'flr', 3);
    G.box(MT, -0.09, 0.09, G2, G3, -0.36, 0.0, frame, 'flr', 0);
  }
  ring(MT, -AP, AP, NP, RP - 0.12, RP + 0.4, G1, G2, slab, 'itb', 1.1); ring(MT, -AP, AP, NP, RP - 0.12, RP + 0.6, G3, POD + 0.5, frame, 'iotb', 1.05);
  ring(MT, -AP, AP, NP, RP - 0.2, RP, G3 + 0.9, G3 + 1.05, grey, 'itb', 0.7);
  back.slice(0, -1).forEach((p, i) => { // 兩側和背面
    const { G, w } = edge(p, back[i + 1]), side = i === 0 || i === 7, N = Math.max(2, Math.round(w / 4.2)), bw = w / N;
    panel(P, G, 0, w, 0, POD, -0.35, [0, 0, w / 3, POD / 3], shade(grey, 1.0));
    for (let q = 0; q < N; q++) {
      const x0 = q * bw + 0.45, x1 = (q + 1) * bw - 0.45;
      if (side && q === 0 || !side && q % 3 === 1) { // 米白牆板，上面兩扇小窗
        G.box(P, q * bw, q * bw + bw, G2, G3, -0.35, -0.05, cream, 'flr', 3); for (const y of [8.4, 10.9]) panel(GL, G, x0 + 0.7, x1 - 0.7, y, y + 1.3, 0, null, black);
      } else glass(G, x0 - 0.45, x1 + 0.45, G2, G3, -0.2, podGlass, 0.9 + 0.2 * rnd(i, q), bw / 3, 2.8);
      if (i === 3 && q > 0 && q < 3 || i === 4 && q === 1) { // 背面的卸貨口：鐵捲門
        panel(MT, G, x0, x1, 0, 4.2, -0.3, null, steel, 0.8); for (let y = 0.3; y < 4.1; y += 0.32) G.box(n, x0, x1, y, y + 0.05, -0.3, -0.26, grey, 'ft', 0, 0.7); G.box(MT, x0 - 0.15, x1 + 0.15, 4.2, 4.5, -0.35, 0.1, frame, 'flrtd', 0);
      } else glass(G, x0, x1, 0.6, G1 - 0.4, -0.3, black, 1, bw / 3, 2.3);
      G.box(P, q * bw - (q ? 0.3 : 0), q * bw + 0.3, 0, G1, -0.35, 0, shade(grey, 0.75), 'flr', 3);
    }
    G.box(P, w - 0.3, w, 0, G1, -0.35, 0, shade(grey, 0.75), 'flr', 3);
    G.box(MT, 0, w, G1, G2, -0.35, 0.1, slab, 'flrtd', 0, 1.1); G.box(MT, 0, w, G3, POD + 0.5, -0.5, 0.1, frame, 'fblrtd', 0, 1.05);
  });
  { // 裙樓屋頂：正面的弧和背面的折線之間一條一條補起來
    const seg = []; let L = 0; for (let i = 0; i < 8; i++) { const l = Math.hypot(back[i + 1][0] - back[i][0], back[i + 1][1] - back[i][1]); seg.push(l); L += l; }
    const cut = [0]; for (const l of seg) cut.push(cut[cut.length - 1] + l);
    // 切點包含背面每一個頂點，屋頂才不會跟牆之間留縫
    const ts = [...new Set([...cut.map((c) => +(1 - c / L).toFixed(6)), ...Array.from({ length: NP + 1 }, (_, i) => i / NP)])].sort((a, b) => a - b);
    const bp = (t) => { const s = (1 - t) * L; let i = 0; while (i < 7 && s > cut[i + 1] + 1e-4) i++; const k = Math.min(1, (s - cut[i]) / seg[i]); return [back[i][0] + (back[i + 1][0] - back[i][0]) * k, back[i][1] + (back[i + 1][1] - back[i][1]) * k]; };
    const fp = (t) => { const u = t * NP, i = Math.min(NP - 1, Math.floor(u)), a = at(pa(i), RP), b = at(pa(i + 1), RP); return [a[0] + (b[0] - a[0]) * (u - i), a[1] + (b[1] - a[1]) * (u - i)]; };
    for (let i = 0; i < ts.length - 1; i++) { const a = fp(ts[i]), b = fp(ts[i + 1]), c = bp(ts[i + 1]), d = bp(ts[i]); fan(A, [a, b, c, d].map((p) => F.p(p[0], POD, p[1])).filter((p, j, s) => !j || Math.hypot(p[0] - s[j - 1][0], p[2] - s[j - 1][2]) > 1e-3), deck, 0.9); }
  }
  word(Q, 'SHERATON', 1, RP - 0.05, POD + 0.55, 1.6, 2.05, 0.12);
  ring(MT, -10.5, 12.5, 8, RP + 0.02, RP + 0.12, POD + 0.5, POD + 0.62, steel, 'iotb');
  // 直板腳邊的三根細天線
  for (const [x, z, h] of [[-31.5, 9.6, 27], [-29.2, 11.4, 25], [-33.4, 6.6, 23]]) rod(MT, F.p(x, POD, z), F.p(x, h, z), 0.09, 0.05, steel, { seg: 5 });

  // ---- 大門口的弧形雨庇：貼著牆的一邊是凹的、朝馬路的一邊微微往外鼓，兩頭尖
  const CA = 31, M = 14, yc = 6.7, inn = (i) => at(-CA + 2 * CA * i / M, RP - 0.05), x0 = inn(0), x1 = inn(M);
  const out = (i) => { const t = i / M, s = Math.sin(Math.PI * t); return [x0[0] + (x1[0] - x0[0]) * t, x0[1] + (x1[1] - x0[1]) * t + 3.2 * s + 0.25]; };
  for (let i = 0; i < M; i++) {
    const a = inn(i), b = inn(i + 1), c = out(i + 1), d = out(i), p = (q, y) => F.p(q[0], y, q[1]), th = (j) => 0.22 + 0.3 * Math.sin(Math.PI * j / M);
    fan(MT, [p(d, yc), p(c, yc), p(b, yc + 0.35), p(a, yc + 0.35)], shade(frame, 1.25));
    fan(MT, [p(a, yc - 0.3), p(b, yc - 0.3), p(c, yc - th(i + 1)), p(d, yc - th(i))], shade(grey, 0.95), 0.75);
    fan(MT, [p(d, yc - th(i)), p(c, yc - th(i + 1)), p(c, yc + 0.02), p(d, yc + 0.02)], frame, 1.3);
    if (i) { // 底下一根一根的樑和燈
      const e = edge(a, d); if (e.w > 1) { e.G.box(MT, 0.1, e.w - 0.1, yc - th(i) - 0.28, yc - 0.28, -0.1, 0.1, frame, 'fblrd', 0); }
      if (e.w > 4) for (const f of [0.35, 0.7]) { const q = [a[0] + (d[0] - a[0]) * f + 1.4, a[1] + (d[1] - a[1]) * f]; cyl(n, F, q[0], q[1], 0.16, 0.16, yc - 0.62, yc - 0.5, C('#fff2cf'), { seg: 8, m: 0, bottom: true, k0: 1.6 }); }
    }
    if (i % 2 === 0 && i > 1 && i < M - 1) { const h = at(-CA + 2 * CA * i / M, RP - 0.1), q = [d[0] * 0.75 + a[0] * 0.25, d[1] * 0.75 + a[1] * 0.25]; rod(MT, F.p(h[0], 11.6, h[1]), F.p(q[0], yc + 0.05, q[1]), 0.05, 0.05, steel, { seg: 4 }); } // 斜拉桿
  }
  for (const i of [3, 5, 9, 11]) { // 雨庇的柱子
    const a = inn(i), d = out(i), k = 0.86, x = a[0] + (d[0] - a[0]) * k, z = a[1] + (d[1] - a[1]) * k;
    box(P, F, x - 0.36, x + 0.36, 0.45, yc - 0.45, z - 0.36, z + 0.36, cream, 'fblr'); box(P, F, x - 0.44, x + 0.44, 0, 0.45, z - 0.44, z + 0.44, shade(grey, 0.7), 'fblrt');
    site.post(x, z, 0.5);
  }

  // ---- 門前：旗桿和旗子、花台
  const stripe = (x, z, y, w, h, off, col) => fan(na, [F.p(x, y, z + off), F.p(x + w, y - 0.12 * w, z + off), F.p(x + w, y + h - 0.12 * w, z + off), F.p(x, y + h, z + off)], col);
  const red = C('#c4202c'), wht = C('#f2f2ee'), navy = C('#1d2f7a'), gold = C('#f2c21b'), blk = C('#17181a');
  [-18.4, -16.4, -14.4].forEach((x, i) => {
    const z = 13.7; cyl(Q, F, x, z, 0.07, 0.045, 0.45, 9.4, C('#e4e6e4'), { seg: 6, m: 0 }); cyl(n, F, x, z, 0.1, 0.1, 9.4, 9.55, gold, { seg: 6, m: 0, top: true, bottom: true });
    const fx = x + 0.06, y = 8.1, H = 1.1, W = 1.75;
    if (i === 1) { for (let q = 0; q < 8; q++) stripe(fx, z, y + H * q / 8, W, H / 8, 0, q % 2 ? red : wht); for (const o of [-0.015, 0.015]) { stripe(fx, z, y + H * 0.45, W * 0.5, H * 0.55, o, navy); stripe(fx + 0.3, z, y + H * 0.6, 0.3, 0.3, o * 2, gold); } }      // 國旗
    else if (i === 0) { stripe(fx, z, y, W, H, 0, gold); for (const o of [-0.015, 0.015]) { const p = (u, v, d = 0) => F.p(fx + u * W, y + v * H - 0.12 * u * W, z + o + d); fan(na, [p(0, 0.5), p(0, 1), p(1, 0.25), p(1, 0), p(0.75, 0)], red); fan(na, [p(0, 0.75, o), p(0, 1, o), p(0.3, 1, o), p(1, 0.25, o), p(1, 0, o)], blk); } } // 砂拉越州旗
    else stripe(fx, z, y, W, H, 0, wht);
  });
  box(nw, F, -19.4, -13.4, 0, 0.45, 13.1, 14.3, shade(grey, 1.3), 'fblrt'); site.solid(-19.4, -13.4, 13.1, 14.3);
  const bush = (x, z, s, i) => cyl(n, F, x, z, 0.5 * s, 0.32 * s, 0.4, 0.4 + 0.7 * s, C(['#3f6b34', '#4f7d3a', '#355c2e'][i % 3]), { seg: 7, m: 0, top: true, k0: 0.7 });
  for (let i = 0; i < 7; i++) bush(-19 + i * 0.85, 13.45 + (i % 2) * 0.3, 0.8 + 0.2 * rnd(i, 5), i);
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { // 沿著牆腳的花台
    const a = s * (25 + i * 4.2), G = tan(a, RP - 0.2); G.box(nw, -1.25, 1.25, 0, 0.5, 0, 0.95, shade(grey, 1.2), 'flrt', 3); for (let q = -1; q < 2; q++) { const c = at(a + q, RP - 0.68); bush(c[0], c[1], 0.95, i + q + 3); }
  }

  // ---- 碰撞：整個裙樓外框（正面的弧用畫出來的那幾段）
  const pts = [...Array.from({ length: NP + 1 }, (_, i) => at(pa(i), i > 0 && i < 4 || i > NP - 4 && i < NP ? RP - 1.1 : RP - 0.1)), ...back.slice(1, -1)];
  pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; site.seg(p[0], p[1], q[0], q[1]); });
}
