// 圓樓（Riverbank Suites 旁邊街角那棟圓的，建築 #4740）：十六邊形的三層樓，深褐色木瓦的大圓錐頂、
// 很深的屋簷、一圈白色鋸齒簷板、黑色斜撐，兩圈捲花鐵欄杆的陽台，一整排深色格子窗。
// 參考：/home/claude/refs/landmarks/round_corner_streetview.png、round_corner_plan.png
import { C, Frame, paint, shade, wall, shutters, panel, cyl, lathe, fan, rod } from '../lmkit.js';
const TAU = Math.PI * 2, N = 16, ST = TAU / N, COSH = Math.cos(ST / 2);

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), Q = site.K('prop'), R = site.K('tile'), S = site.K('lsign'), A = site.K('awn'), GL = site.K('glass'), L = site.K('parts'), n = site.N('prop'), na = site.N('awn');
  const cream = paint('#e9e1cf'), band = paint('#f1ebdc'), dirty = paint('#cfc6b2', 1.4), frame = C('#2b2320'), iron = C('#1d1a19'), under = C('#4a3d35'), roofC = shade(C('#544a45'), 0.95), white = paint('#efebe0', 1.15);
  // 高度：中層樓板頂、上層樓板頂、上層牆頂（藏在屋頂裡）；半徑都是到十六邊形的頂點
  const G1 = 2.6, M = 3.05, U = 6.35, TOP = 10.72, RW = 10.35, RG = 10.2, RM = 11.5, RU = 10.98, RE = 13;

  // 頂點 k 的角度：第 0 面正對前方，頂點 k 和 k + 1 夾著第 k 面。奇數頂點是大柱子（八根），兩根柱子中間是兩面寬的窗
  const ang = (k) => (k - 0.5) * ST, V = (k, r, y) => { const a = ang(k); return F.p(Math.sin(a) * r, y, Math.cos(a) * r); }, XZ = (k, r) => [Math.sin(ang(k)) * r, Math.cos(ang(k)) * r];
  const radial = (a, r) => { const s = Math.sin(a), c = Math.cos(a), p = F.p(s * r, 0, c * r); return new Frame(p[0], p[2], F.tx * c - F.nx * s, F.tz * c - F.nz * s, F.tx * s + F.nx * c, F.tz * s + F.nz * c); };
  const width = (r) => 2 * r * Math.sin(ST / 2);
  const facet = (k, r) => { const G = radial(k * ST, r * COSH), p = G.p(-width(r) / 2, 0, 0); return new Frame(p[0], p[2], G.tx, G.tz, G.nx, G.nz); };
  const mod = (k) => ((k % N) + N) % N;
  const west = (k) => mod(k) >= 11 && mod(k) <= 14;    // 中層西側兩間是凹進去的露台
  const open = (k) => mod(k) >= 1 && mod(k) <= 3;      // 一樓前面右側三面是架空的
  const each = (f) => { for (let k = 0; k < N; k++) f(k); };

  // 一圈水平的板／牆：外面、頂面、底面。rin 給數字或 (第幾面) => 數字
  const ring = (B, ro, rin, y0, y1, col, faces = 'ftd', only = null) => each((k) => {
    if (only && !only(k)) return;
    const ri = typeof rin === 'function' ? rin(k) : rin, w = width(ro), u0 = k * w / 3, u1 = u0 + w / 3, uv = [[u0, 0], [u1, 0], [u1, (ro - ri) / 3], [u0, (ro - ri) / 3]];
    if (faces.includes('f')) fan(B, [V(k, ro, y0), V(k + 1, ro, y0), V(k + 1, ro, y1), V(k, ro, y1)], col, 1, [[u0, y0 / 3], [u1, y0 / 3], [u1, y1 / 3], [u0, y1 / 3]]);
    if (faces.includes('t')) fan(B, [V(k, ro, y1), V(k + 1, ro, y1), V(k + 1, ri, y1), V(k, ri, y1)], col, 0.95, uv);
    if (faces.includes('d')) fan(B, [V(k, ri, y0), V(k + 1, ri, y0), V(k + 1, ro, y0), V(k, ro, y0)], col, 0.6, uv);
  });
  // 沿著半徑方向的一道牆（兩面都看得到）
  const fin = (k, r0, r1, y0, y1, col) => { const a = V(k, r0, y0), b = V(k, r1, y0), c = V(k, r1, y1), d = V(k, r0, y1), m = (r1 - r0) / 3, h = (y1 - y0) / 3; fan(P, [a, b, c, d], col, 0.8, [[0, 0], [m, 0], [m, h], [0, h]]); fan(P, [b, a, d, c], col, 0.8, [[m, 0], [0, 0], [0, h], [m, h]]); };

  // 一面深色格子窗：一片一片的玻璃（明暗略有不同）+ 凸出來的窗框
  const grid = (k, r, y0, y1, cols, rows, hash = 0) => {
    const pr = hash === 3 ? 1 : rows; // 上層的玻璃一直條一片就好，看不出差別
    const G = facet(k, r), w = width(r), t = 0.045, z = 0.07;
    for (let i = 0; i < cols; i++) for (let j = 0; j < pr; j++) {
      const v = 0.75 + 0.5 * Math.abs(Math.sin((k * 7 + i * 3 + j * 5 + hash) * 12.9898) * 43758.5453 % 1);
      panel(GL, G, w * i / cols, w * (i + 1) / cols, y0 + (y1 - y0) * j / pr, y0 + (y1 - y0) * (j + 1) / pr, 0, null, C('#3b3a3c'), v);
    }
    for (let i = 0; i <= cols; i++) { const x = w * i / cols, e = i === 0 || i === cols ? 0.06 : t; G.box(Q, Math.max(0, x - e), Math.min(w, x + e), y0, y1, 0, z, frame, i === 0 ? 'fr' : i === cols ? 'fl' : 'flr', 0); }
    for (let j = 0; j <= rows; j++) { const y = y0 + (y1 - y0) * j / rows, e = j === 0 || j === rows ? 0.08 : t; G.box(Q, 0, w, Math.max(y0, y - e), Math.min(y1, y + e), 0, z - 0.012, frame, j === 0 ? 'ft' : j === rows ? 'fd' : 'ftd', 0); }
  };

  // ================================================================ 一樓
  const wd = width(RG), RI = 7.4, wi = width(RI);
  each((k) => {
    if (open(k)) { // 架空的地方：退進去的牆、門
      const G = facet(k, RI), c = wi / 2, h = k === 2 ? { x0: c - 0.8, x1: c + 0.8, y0: 0.14, y1: 2.35 } : { x0: c - 0.75, x1: c + 0.75, y0: 1.0, y1: 2.2 };
      wall(P, G, 0, wi, 0, G1, [h], cream, { depth: 0.15, k: 0.85 });
      if (k === 2) shutters(L, G, h.x0, h.x1, h.y0, h.y1, -0.14, shade(frame, 1.6), 2); else panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.14, null, C('#2c2c2e'));
      return;
    }
    const G = facet(k, RG), c = wd / 2;
    if (k === 0) { // 正門：凹進去，兩階
      const h = { x0: c - 0.95, x1: c + 0.95, y0: 0, y1: 2.42 };
      wall(P, G, 0, wd, 0, G1, [h], cream, { depth: 1.0 });
      G.box(P, h.x0, h.x1, 0, 0.3, -1, -0.45, dirty, 'ft'); G.box(P, h.x0, h.x1, 0, 0.15, -0.45, -0.02, dirty, 'ft');
      shutters(L, G, h.x0, h.x1, 0.3, 2.42, -0.99, shade(frame, 1.8), 2);
      G.box(n, c - 0.03, c + 0.03, 0.3, 2.42, -0.99, -0.94, frame, 'flr', 0);
      return;
    }
    const hs = k === 8 ? [{ x0: c - 0.9, x1: c + 0.9, y0: 0.1, y1: 2.35 }] : k % 2 === 0 ? [{ x0: c - 1.1, x1: c + 1.1, y0: 1.15, y1: 2.2 }] : k === 15 || k === 5 ? [{ x0: c - 0.55, x1: c + 0.55, y0: 0.1, y1: 2.3 }] : [];
    wall(P, G, 0, wd, 0, G1, hs, cream, { depth: 0.2 });
    for (const h of hs) {
      if (h.y0 < 0.5) { shutters(L, G, h.x0, h.x1, h.y0, h.y1, -0.19, shade(frame, 1.8), 2); continue; }
      panel(GL, G, h.x0, h.x1, h.y0, h.y1, -0.19, null, C('#2c2c2e'));
      for (const x of [h.x0 + 0.03, h.x0 + (h.x1 - h.x0) / 3, h.x0 + (h.x1 - h.x0) * 2 / 3, h.x1 - 0.03]) G.box(n, x - 0.03, x + 0.03, h.y0, h.y1, -0.19, -0.13, frame, 'flr', 0);
      G.box(P, h.x0 - 0.08, h.x1 + 0.08, h.y0 - 0.1, h.y0, 0, 0.09, band, 'flrtd');
    }
  });
  fin(1, RI, RG, 0, G1, cream); fin(4, RI, RG, 0, G1, cream);
  each((k) => { if (!open(k)) return; const y = 0.14; fan(site.K('floor'), [V(k, RG + 0.1, y), V(k + 1, RG + 0.1, y), V(k + 1, RI, y), V(k, RI, y)], dirty, 0.8, [0, 1, 2, 3].map((i) => { const p = XZ(k + (i === 1 || i === 2 ? 1 : 0), i < 2 ? RG + 0.1 : RI); return [p[0] / 2, p[1] / 2]; })); });
  ring(P, RG + 0.1, RI, 0, 0.14, dirty, 'f', open);
  for (const k of [1, 2, 3, 4]) {
    const [x, z] = XZ(k, RG - 0.16);
    cyl(P, F, x, z, 0.24, 0.22, 0.14, G1, cream, { seg: 12 }); cyl(P, F, x, z, 0.32, 0.3, 0.14, 0.36, band, { seg: 12, top: true }); cyl(P, F, x, z, 0.27, 0.34, G1 - 0.2, G1, band, { seg: 12, bottom: true });
    site.post(x, z, 0.3);
  }

  // ================================================================ 樓板、腰線
  const RR = 8.2; // 露台裡面那道牆
  ring(P, RM, (k) => (open(k) ? RI - 0.05 : west(k) ? RR - 0.05 : RG - 0.1), G1, M, band, 'fd');
  ring(P, RM, RG - 0.1, M - 0.2, M, shade(dirty, 0.6), 't', (k) => !west(k)); ring(P, RM, RR - 0.05, M - 0.2, M, shade(dirty, 0.5), 't', west); // 陽台地面（壓暗，不然太陽下一片死白）
  ring(P, RM + 0.07, RM - 0.1, M - 0.08, M + 0.03, dirty);                          // 樓板邊的線腳
  ring(P, RW, RG, M, 3.45, cream, 'ft', (k) => !west(k));                           // 中層窗台
  ring(P, RW, (k) => (west(k) ? RR - 0.05 : RG - 0.05), 5.72, 5.95, cream, 'fd');   // 中層窗上
  ring(P, RU, RG, 5.95, U, band); ring(P, RU + 0.06, RU - 0.1, U - 0.07, U + 0.03, dirty);
  ring(P, RW, RG, U, 7.05, cream, 'ft'); ring(P, RW, RG, 9.1, TOP, cream, 'fd');
  ring(P, RW + 0.05, RW - 0.02, 9.16, 9.28, band);

  // ================================================================ 窗
  each((k) => {
    grid(k, RG, 7.05, 9.1, 4, 3, 3);
    if (!west(k)) { grid(k, RG, 3.45, 5.72, 4, 3); return; }
    const G = facet(k, RR), w = width(RR);                                          // 露台：退進去的牆和落地玻璃門
    grid(k, RR, M, 5.72, 3, 2, 9); G.box(n, w / 2 - 0.05, w / 2 + 0.05, M + 0.9, M + 1.2, 0.07, 0.12, shade(cream, 0.6), 'flrtd', 0);
  });
  fin(11, RR, RG, M, 5.72, cream); fin(15, RR, RG, M, 5.72, cream);

  // ================================================================ 柱子、斜撐
  each((k) => {
    if (k % 2 === 0) return;
    const G = radial(ang(k), RW);
    if (k !== 1 && k !== 3) G.box(P, -0.3, 0.3, 0, G1, -0.5, 0.05, cream, 'flr');
    G.box(P, -0.3, 0.3, M, 5.95, -0.5, 0.1, band, 'fblr'); G.box(P, -0.2, 0.2, U, TOP, -0.4, 0.09, band, 'flr');
    G.box(Q, -0.045, 0.045, U, 10.35, 0.09, 0.16, frame, 'flr', 0);                 // 柱面上的黑色立桿
    const at = (r, y, x = 0) => G.p(x, y, r - RW);
    G.box(Q, -0.13, 0.13, 5.98, 6.28, RU - RW - 0.04, RU - RW + 0.12, iron, 'flrtd', 0);
    rod(Q, at(RU + 0.06, 6.12), at(12.72, 9.96), 0.1, 0.1, iron, { seg: 4 });          // 大斜撐
    rod(Q, at(RW + 0.1, 9.5), at(12.6, 9.62), 0.055, 0.055, iron, { seg: 4 });         // 水平拉桿
    rod(n, at(RW + 0.1, 9.5), at(11.75, 10.15), 0.045, 0.045, iron, { seg: 4 }); rod(n, at(12.5, 9.6), at(11.75, 10.15), 0.045, 0.045, iron, { seg: 4 });
  });

  // ================================================================ 欄杆：米色薄板上的黑色捲花，露台那幾面是真的鏤空
  const HW = 4.45, HH = 0.78, art = kit.art(620, 118, (g, w, h) => {
    g.fillStyle = '#cfc7b4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const x = (i * 97.3) % w, y = (i * 41.7) % h; g.fillStyle = `rgba(70,62,50,${0.03 + (i % 5) * 0.014})`; g.fillRect(x, y, 6 + (i % 7) * 4, 10 + (i % 4) * 12); }
    g.strokeStyle = '#1d1a19'; g.lineCap = g.lineJoin = 'round';
    for (const s of scrolls(HW, HH)) { g.lineWidth = s.t / HH * h; g.beginPath(); s.p.forEach(([x, y], i) => (i ? g.lineTo(x / HW * w, h - y / HH * h) : g.moveTo(x / HW * w, h - y / HH * h))); g.stroke(); }
  });
  const rail = (k, r, y, lace) => {
    const G = facet(k, r), w = width(r), y0 = y + 0.06, y1 = y0 + HH;
    if (lace) {
      const f = w / HW, B = A;
      for (const s of scrolls(HW, HH, 7)) for (let i = 0; i < s.p.length - 1; i++) {
        const a = s.p[i], b = s.p[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ox = -dy / l * s.t / 2, oy = dx / l * s.t / 2, X = (p, e) => G.p((p[0] + ox * e) * f, y0 + p[1] + oy * e, 0);
        fan(B, [X(a, -1), X(b, -1), X(b, 1), X(a, 1)], iron, 1.2);
      }
    } else { panel(S, G, 0, w, y0, y1, 0, art); G.box(P, 0, w, y0, y1, -0.05, -0.05, dirty, 'b'); }
    G.box(Q, 0, w, y1, y1 + 0.09, -0.08, 0.05, iron, 'fbtd', 0); G.box(Q, 0, w, y0 - 0.03, y0 + 0.03, -0.06, 0.035, iron, 'fbt', 0);
    G.box(Q, w / 2 - 0.025, w / 2 + 0.025, y0, y1, 0, 0.03, iron, 'flr', 0);
  };
  each((k) => {
    rail(k, RM - 0.1, M + 0.03, west(k)); rail(k, RU - 0.1, U + 0.03, false);
    const a = radial(ang(k), RM - 0.1), b = radial(ang(k), RU - 0.1), big = k % 2 === 1;
    if (big) a.box(P, -0.24, 0.24, M + 0.03, M + 1.0, -0.12, 0.08, dirty, 'fblrt'); else a.box(Q, -0.04, 0.04, M, M + 0.98, -0.09, 0.07, iron, 'fblrt', 0);
    b.box(Q, -0.045, 0.045, U, U + 0.98, -0.09, 0.07, iron, 'fblrt', 0);
  });

  // ================================================================ 屋頂：微微往外翹的大圓錐，木瓦一圈一圈
  const SEG = 32, prof = [[RE + 0.04, 9.98], [11.8, 10.33], [10.4, 10.8], [8.8, 11.4], [7.3, 12.15], [6.0, 13.1], [4.8, 14.2], [3.6, 15.36], [2.4, 16.52], [1.2, 17.66], [0.22, 18.5]];
  const E = (i, r, y) => { const a = (i - 0.5) * TAU / SEG; return F.p(Math.sin(a) * r, y, Math.cos(a) * r); }, UN = 1.7;
  let v = 0;
  for (let j = 0; j < prof.length - 1; j++) {
    const [r0, y0] = prof[j], [r1, y1] = prof[j + 1], sl = Math.hypot(r0 - r1, y1 - y0), v1 = v + sl / UN, un = Math.max(1, Math.round(TAU * (r0 + r1) / 2 / UN * 8 / SEG)) / 8; // 每一面放整數片瓦，接縫才對得起來
    for (let i = 0; i < SEG; i++) fan(R, [E(i, r0, y0), E(i + 1, r0, y0), E(i + 1, r1, y1), E(i, r1, y1)], roofC, 0.9 + 0.1 * Math.abs(Math.sin(i * 5.3 + j * 2.1)), [[i * un, v], [(i + 1) * un, v], [(i + 1) * un, v1], [i * un, v1]]);
    v = v1;
  }
  // 簷下：深色木板 + 椽子
  const SO = 12.94;
  for (let i = 0; i < SEG; i++) {
    fan(Q, [E(i, 10.1, 10.6), E(i + 1, 10.1, 10.6), E(i + 1, SO, 9.88), E(i, SO, 9.88)], under, 0.8);
    rod(n, E(i, 10.25, 10.52), E(i, SO - 0.05, 9.84), 0.06, 0.06, frame, { seg: 4 });
  }
  for (const r of [11.7]) for (let i = 0; i < SEG; i++) { const y = 10.6 - (r - 10.1) * 0.2535 - 0.07; rod(n, E(i, r, y), E(i + 1, r, y), 0.04, 0.04, frame, { seg: 3 }); }
  // 白色鋸齒簷板
  const TE = 8;
  for (let i = 0; i < SEG; i++) {
    const a = E(i, RE, 0), b = E(i + 1, RE, 0), X = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t], k = 0.92 + 0.08 * Math.abs(Math.sin(i * 7.7));
    fan(A, [X(0, 9.74), X(1, 9.74), X(1, 9.99), X(0, 9.99)], white, k);
    for (let j = 0; j < TE; j++) { const t = (f) => (j + f) / TE; fan(A, [X(t(0), 9.74), X(t(0.2), 9.63), X(t(0.5), 9.52), X(t(0.8), 9.63), X(t(1), 9.74)], white, k * (j % 3 ? 0.97 : 0.9)); }
  }
  // 尖頂：銅綠色的小帽子、桿子、風向雞
  const cu = C('#8f9a84');
  const T = 1.3; // 風向雞整組往上抬多少
  lathe(Q, F, 0, 0, [[0.42, 17.02], [0.3, 17.2], [0.16, 17.5], [0.09, 17.72], [0.14, 17.82], [0.09, 17.94], [0.02, 18.02]].map(([a, y]) => [a, y + T]), cu, { seg: 10 });
  rod(Q, F.p(0, 17.9 + T, 0), F.p(0, 19.35 + T, 0), 0.03, 0.025, iron); rod(n, F.p(-0.35, 18.55 + T, 0), F.p(0.35, 18.55 + T, 0), 0.02, 0.02, iron, { seg: 4 }); rod(n, F.p(0, 18.55 + T, -0.35), F.p(0, 18.55 + T, 0.35), 0.02, 0.02, iron, { seg: 4 });
  const flat = (pts) => fan(A, pts.map(([x, y]) => F.p(x, y + T, 0.03)), iron);
  rod(Q, F.p(-0.6, 19.0 + T, 0), F.p(0.6, 19.0 + T, 0), 0.025, 0.025, iron, { seg: 4 });
  flat([[0.55, 18.88], [0.82, 19.0], [0.55, 19.12]]); flat([[-0.75, 18.86], [-0.5, 19.0], [-0.75, 19.14]]);
  flat([[-0.22, 19.3], [0.0, 19.12], [0.2, 19.22], [0.26, 19.42], [0.0, 19.36]]); flat([[0.12, 19.34], [0.26, 19.4], [0.36, 19.56], [0.26, 19.66], [0.16, 19.58]]); flat([[-0.12, 19.28], [-0.08, 19.36], [-0.3, 19.68], [-0.46, 19.6], [-0.42, 19.4]]);
  // 簷口上兩盞投光燈
  for (const a of [-0.3, -0.24]) { const G = radial(a, 12.1); G.box(n, -0.03, 0.03, 10.2, 10.6, -0.03, 0.03, iron, 'fblr', 0); G.box(n, -0.17, 0.17, 10.6, 10.95, -0.08, 0.1, C('#77736a'), 'fblrtd', 0); }

  // ================================================================ 碰撞
  const sg = (a, b) => site.seg(a[0], a[1], b[0], b[1]);
  each((k) => {
    const r = open(k) ? RI : RG; sg(XZ(k, r), XZ(k + 1, r));
    if (open(k) && kit.world.addArcade) kit.world.addArcade([XZ(k, RI), XZ(k + 1, RI), XZ(k + 1, RG + 0.1), XZ(k, RG + 0.1)].map(([x, z]) => { const p = F.p(x, 0, z); return [p[0], p[2]]; }));
  });
  sg(XZ(1, RI), XZ(1, RG)); sg(XZ(4, RI), XZ(4, RG));
}

// 欄杆的捲花：一串折線 [{ p: [[x, y]…], t 粗細 }]，左右對稱。q：每個螺旋切幾段
function scrolls(W, H, q = 26) {
  const out = [], add = (p, t) => { out.push({ p, t }, { p: p.map(([x, y]) => [W - x, y]), t }); };
  const spiral = (cx, cy, r, a0, dir, turns) => { const p = []; for (let i = 0; i <= q; i++) { const s = i / q, a = a0 + dir * TAU * turns * s, rr = r * (1 - 0.82 * s); p.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); } return p; };
  // S 形：從左邊螺旋的底下甩到右邊螺旋的上面
  const ess = (a, b, t, turns = 1.2) => { const l = spiral(a[0], a[1], a[2], -Math.PI / 2, -1, turns).reverse(), r = spiral(b[0], b[1], b[2], Math.PI / 2, -1, turns), s = l[l.length - 1], e = r[0], mid = []; for (let i = 1; i < 4; i++) { const u = i / 4, v = u * u * (3 - 2 * u); mid.push([s[0] + (e[0] - s[0]) * u, s[1] + (e[1] - s[1]) * v]); } add([...l, ...mid, ...r], t); };
  ess([0.36, 0.4, 0.31], [1.12, 0.52, 0.25], 0.05);
  ess([1.42, 0.3, 0.22], [1.95, 0.5, 0.27], 0.045);
  if (q > 10) { add(spiral(0.78, 0.68, 0.12, Math.PI, -1, 0.9), 0.03); add(spiral(1.5, 0.68, 0.12, 0, 1, 0.9), 0.03); add(spiral(0.86, 0.14, 0.1, 0, 1, 0.9), 0.03); }
  return out;
}
