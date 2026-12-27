// The Pavilion（1909，現在的紡織博物館）：三層樓的白色方盒子。樓下是退進去的白牆（拱窗、紅棕色大門、右邊一座白樓梯），前面一排灰色細柱；
// 樓上兩層整圈是白色的木格窗（上排百葉和小窗相間、下排六扇格子窗），灰柱一路往上，每層樓的腳邊和屋頂都有一圈白色瓶形欄杆。
// 參考：/home/claude/refs/landmarks/pavilion_*.jpg
import { C, LIME, shade, wall, shutters, glazing, panel, cyl, hood, box, fan, rectWalls } from '../lmkit.js';

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), nt = site.N('lwall'), L = site.K('parts'), Q = site.K('prop'), S = site.K('lsign'), A = site.K('awn');
  const white = LIME, grey = shade(C('#8f96a3'), 1.95), capC = C('#8f97a4'), dk = C('#6c717b'), red = C('#6e3a2b');
  const X = 7.1, Z = 11.2, ZB = -11.55, BX = 6.0, BZ = 10.1, FL = 0.14, Y1 = 3.72; // 柱列、後牆、樓下退縮的牆、地板、樓下天花板
  const NX = 4, NZ = 6, SX = X * 2 / NX, SZ = Z * 2 / NZ;
  const floors = [{ s: 3.98, b: 4.34, r: 5.2, t: 7.66 }, { s: 7.9, b: 8.26, r: 9.08, t: 11.55 }]; // 樓板底、欄杆底、欄杆頂（窗台）、窗頂

  // 線腳沿著長方形一圈掃過去。prof：[凸出多少, 高度]，由下往上
  const ring = (B, prof, col, zb = -Z - 0.15) => {
    for (let i = 0; i < prof.length - 1; i++) {
      const [d0, y0] = prof[i], [d1, y1] = prof[i + 1], c = (d, y) => [F.p(-X - d, y, Z + d), F.p(X + d, y, Z + d), F.p(X + d, y, zb - d), F.p(-X - d, y, zb - d)], a = c(d0, y0), b = c(d1, y1), k = y1 > y0 + 1e-4 ? 1 : d1 > d0 ? 0.62 : 0.97;
      for (let j = 0; j < 4; j++) { const q = (j + 1) % 4, w = (j % 2 ? 7.5 : 4.7); fan(B, [a[j], a[q], b[q], b[j]], col, k, [[0, y0 / 3 + d0], [w, y0 / 3 + d0], [w, y1 / 3 + d1], [0, y1 / 3 + d1]]); }
    }
  };
  // 一整格的木格窗畫成一張小圖（真的凸出來的窗框另外用方塊做）
  const bayUV = kit.art(320, 232, (g, w, h) => {
    g.fillStyle = '#eceef0'; g.fillRect(0, 0, w, h);
    const pane = (x, y, pw, ph, nx, ny, big) => {
      const gr = g.createLinearGradient(0, y, 0, y + ph); gr.addColorStop(0, '#7f8a92'); gr.addColorStop(1, '#a6afb4'); g.fillStyle = gr; g.fillRect(x, y, pw, ph);
      g.fillStyle = '#eceef0'; const y2 = y + ph * big; for (let i = 1; i < nx; i++) g.fillRect(x + pw * i / nx - 1.5, y2, 3, ph * (1 - big)); if (big) g.fillRect(x, y2 - 1.5, pw, 3); for (let i = 1; i < ny; i++) g.fillRect(x, y2 + ph * (1 - big) * i / ny - 1.5, pw, 3);
      g.fillStyle = 'rgba(30,36,42,0.5)'; g.fillRect(x, y, pw, 2.5); g.fillRect(x, y, 2, ph);
    };
    for (let i = 0; i < 5; i++) {
      const x = 8 + i * 61.5, pw = 58;
      if (i % 2) pane(x + 6, 9, pw - 12, 74, 2, 3, 0);
      else { g.fillStyle = '#d9dcde'; g.fillRect(x + 3, 7, pw - 6, 78); for (let y = 9; y < 83; y += 6.2) { g.fillStyle = '#4f555c'; g.fillRect(x + 5, y, pw - 10, 3.6); } }
    }
    for (let i = 0; i < 6; i++) pane(12 + i * 50.6, 102, 41, 121, 2, 3, 0.42);
  });
  // 欄杆的遠景：畫在欄杆後面的底板上，離遠了立體的欄杆柱不畫時還看得到
  const NB = 8, railUV = kit.art(320, 64, (g, w, h) => {
    g.fillStyle = '#9da3ab'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f3f4';
    for (let i = 0; i < NB; i++) { const c = w * (i + 0.5) / NB; g.beginPath(); g.moveTo(c - 6, 0); g.lineTo(c - 4, h * 0.22); g.lineTo(c - 9, h * 0.7); g.lineTo(c - 6, h); g.lineTo(c + 6, h); g.lineTo(c + 9, h * 0.7); g.lineTo(c + 4, h * 0.22); g.lineTo(c + 6, 0); g.fill(); }
  });
  // 瓶形欄杆柱（下胖上細；樓上的靠著底板，只畫朝外兩片）。full = true 整圈都畫（屋頂那圈，兩面都看得到）
  const baluster = (B, G, x, y0, y1, z, full) => {
    const h = y1 - y0, R = [[0.09, 0], [0.04, 0.72], [0.075, 1]];
    for (let s = 0; s < 2; s++) {
      const [r0, t0] = R[s], [r1, t1] = R[s + 1], c = (r, y) => (full ? [[-r, r * 0.6], [r, r * 0.6], [0, -r], [-r, r * 0.6]] : [[-r, -r * 0.3], [0, r], [r, -r * 0.3]]).map(([u, v]) => G.p(x + u, y, z + v)), p = c(r0, y0 + h * t0), q = c(r1, y0 + h * t1);
      for (let i = 0; i < p.length - 1; i++) fan(B, [p[i], p[i + 1], q[i + 1], q[i]], white, i ? 0.86 : 1);
    }
  };
  // 灰色鑄鐵柱：柱身、環、白圈、花籃柱頭、頂板。dir：樓上的柱子有一半埋在窗牆裡，只畫朝外（dir 這個角度）的那一邊
  const colm = (x, z, r, y0, y1, dir = null) => {
    const o = dir === null ? { seg: 8 } : { seg: 5, a0: dir - Math.PI * 0.62, a1: dir + Math.PI * 0.62 };
    cyl(P, F, x, z, r, r * 0.84, y0, y1 - 0.4, grey, { ...o, k0: 0.92 }); cyl(nt, F, x, z, r * 1.08, r * 1.08, y1 - 0.7, y1 - 0.62, grey, o);
    cyl(P, F, x, z, r * 0.84, r * 1.12, y1 - 0.4, y1 - 0.28, shade(white, 0.85), o); cyl(P, F, x, z, r * 1.1, r * 1.8, y1 - 0.28, y1 - 0.07, capC, o);
    box(P, F, x - r * 1.65, x + r * 1.65, y1 - 0.07, y1, z - r * 1.65, z + r * 1.65, capC, 'fblrd');
  };

  // ================================================================ 樓上兩層
  const W = rectWalls(F, -X, X, -Z, Z), bays = { front: [NX, SX], right: [NZ, SZ], left: [NZ, SZ] };
  for (const { G, side, w } of W) {
    if (side === 'back') continue;
    const [n, st] = bays[side], k = side === 'front' ? 1 : 0.95;
    for (const f of floors) {
      panel(P, G, 0, w, f.r, f.t + 0.02, -0.1, [0, f.r / 3, w / 3, f.t / 3], white, k);
      if (side === 'right') G.box(P, w, w + 0.35, f.s, f.t + 0.4, -0.4, 0, white, 'fr', 3, k); if (side === 'left') G.box(P, -0.35, 0, f.s, f.t + 0.4, -0.4, 0, white, 'fl', 3, k);
      G.box(P, 0, w, f.b, f.b + 0.14, -0.1, 0.13, grey, 'ft', 3, k); G.box(P, 0, w, f.r - 0.12, f.r, -0.1, 0.16, grey, 'ftd', 3, k);
      for (let i = 0; i < n; i++) {
        const a = st * i + 0.42, b = st * (i + 1) - 0.42, y0 = f.r + 0.06, y1 = f.t - 0.12, tr = y0 + (y1 - y0) * 0.6;
        panel(S, G, a, b, y0, y1, -0.06, bayUV, C('#ffffff'), k * 1.05);
        for (const [p, q, u, v] of [[a - 0.06, a + 0.03, y0, y1], [b - 0.03, b + 0.06, y0, y1]]) G.box(P, p, q, u, v, -0.1, 0.01, white, 'flr', 3, k);
        G.box(P, a - 0.06, b + 0.06, y1 - 0.02, y1 + 0.07, -0.1, 0.03, white, 'ftd', 3, k); G.box(P, a, b, tr - 0.045, tr + 0.045, -0.1, 0.0, white, 'ftd', 3, k); G.box(P, a - 0.06, b + 0.06, y0 - 0.05, y0 + 0.03, -0.1, 0.03, white, 'ft', 3, k);
        for (const m of [1, 2]) { const c = a + (b - a) * m / 3; G.box(nt, c - 0.035, c + 0.035, y0, tr, -0.1, -0.01, white, 'flr', 0, k); }
        panel(Q, G, st * i, st * (i + 1), f.b, f.r, -0.1, null, C('#8b9098'), k); panel(S, G, st * i + 0.3, st * (i + 1) - 0.3, f.b + 0.14, f.r - 0.12, -0.085, railUV, C('#ffffff'), k * 0.9);
        for (let j = 0; j < NB; j++) baluster(nt, G, st * i + 0.3 + (st - 0.6) * (j + 0.5) / NB, f.b + 0.14, f.r - 0.12, 0.04, false);
      }
    }
    // 屋頂欄杆
    G.box(P, 0, w, 12.1, 12.24, -0.14, 0.14, grey, 'fbt', 3, k); G.box(P, 0, w, 12.88, 13.0, -0.15, 0.15, grey, 'fbtd', 3, k);
    for (let i = 0; i < n; i++) for (let j = 0; j < NB; j++) baluster(P, G, st * i + 0.3 + (st - 0.6) * (j + 0.5) / NB, 12.24, 12.88, 0, true);
    // 柱墩正面的白色方塊
    for (let i = 0; i <= n; i++) for (const [a, b] of [[4.52, 4.98], [8.44, 8.86], [12.36, 12.82]]) panel(P, G, st * i - 0.15, st * i + 0.15, a, b, 0.315, null, white, k);
  }
  const at = []; for (let i = 0; i <= NX; i++) at.push([-X + SX * i, Z]); for (let i = 1; i <= NZ; i++) at.push([X, Z - SZ * i], [-X, Z - SZ * i]);
  for (const [x, z] of at) {
    const dir = Math.abs(x) < X - 0.1 ? Math.PI / 2 : Math.abs(z) > Z - 0.1 ? null : x > 0 ? 0 : Math.PI;
    box(P, F, x - 0.34, x + 0.34, FL, 0.34, z - 0.34, z + 0.34, grey, 'fblrt'); colm(x, z, 0.23, 0.34, Y1); site.post(x, z, 0.3);
    for (const f of floors) { box(P, F, x - 0.3, x + 0.3, f.b, f.r - 0.1, z - 0.3, z + 0.3, grey, 'fblr'); box(P, F, x - 0.35, x + 0.35, f.r - 0.1, f.r + 0.02, z - 0.35, z + 0.35, grey, 'fblrtd'); colm(x, z, 0.2, f.r + 0.02, f.t, dir); }
    box(P, F, x - 0.3, x + 0.3, 12.1, 13.02, z - 0.3, z + 0.3, grey, 'fblr'); box(P, F, x - 0.36, x + 0.36, 13.02, 13.16, z - 0.36, z + 0.36, grey, 'fblrtd');
  }
  // 樓板、簷口：白樑 + 灰線腳
  ring(P, [[-0.2, Y1], [0.16, Y1], [0.16, 3.98]], white); ring(P, [[0.16, 3.98], [0.36, 4.03], [0.42, 4.14], [0.42, 4.28], [-0.1, 4.345]], grey);
  ring(P, [[-0.1, 7.66], [0.16, 7.66], [0.16, 7.9]], white); ring(P, [[0.16, 7.9], [0.34, 7.95], [0.4, 8.05], [0.4, 8.19], [-0.1, 8.265]], grey);
  ring(P, [[-0.1, 11.55], [0.16, 11.55], [0.16, 11.8], [0.52, 11.86]], white); ring(P, [[0.52, 11.86], [0.62, 11.9], [0.62, 12.02], [-0.3, 12.105]], capC);
  fan(A, [F.p(-X, 12.09, Z), F.p(X, 12.09, Z), F.p(X, 12.09, -Z - 0.15), F.p(-X, 12.09, -Z - 0.15)], C('#8a8d92'));
  fan(P, [F.p(-X, Y1 + 0.01, ZB), F.p(X, Y1 + 0.01, ZB), F.p(X, Y1 + 0.01, Z), F.p(-X, Y1 + 0.01, Z)], white, 0.8); // 樓下柱廊的天花板
  fan(P, [F.p(-X, 4.25, ZB), F.p(X, 4.25, ZB), F.p(X, 4.25, Z), F.p(-X, 4.25, Z)], white, 0.8);                 // 藏在樓板裡擋太陽用

  // ================================================================ 樓下
  box(P, F, -X - 0.45, X + 0.45, 0, FL, ZB + 0.02, Z + 0.45, C('#a9adb2'), 'flrt');
  const arched = (G, c, r, y0, y1, k, seg = 7) => { // 拱窗：白框、下面玻璃、上面白百葉、外圈一道深灰
    const sy = y1 - r;
    glazing(L, G, c - r, c + r, y0, sy, -0.16, C('#aab4b8'), k); shutters(L, G, c - r, c + r, sy, y1, -0.16, white, 2, 0.75 * k);
    for (const s of [-1, 1]) G.box(P, c + s * (r + 0.05) - 0.05, c + s * (r + 0.05) + 0.05, y0, sy, 0, 0.05, white, 'flr', 3, k);
    if (seg > 7) hood(P, G, c, sy, r, 0.1, 0.05, white, { seg }); hood(P, G, c, sy, r + 0.18, 0.15, 0.03, dk, { seg }); G.box(P, c - r - 0.22, c + r + 0.22, y0 - 0.13, y0, 0, 0.1, dk, 'flrtd', 3, k);
    G.box(P, c - r, c + r, sy - 0.05, sy + 0.04, -0.16, -0.08, white, 'ftd', 3, k);
  };
  const body = rectWalls(F, -BX, BX, ZB, BZ), hole = (c, r, y0, y1) => ({ x0: c - r, x1: c + r, y0, y1, arch: true });
  for (const { G, w, side } of body) {
    if (side === 'front') {
      const wins = [1.05, 3.05, 7.0, 8.75], d = 5.05, r = 0.55, dr = 0.82, sx = 10.0, ex = 11.75;
      wall(P, G, 0, 9.8, 0, Y1, [...wins.map((c) => hole(c, r, 1.0, 2.95)), hole(d, dr, FL, 3.2)], white, { depth: 0.18, seg: 9 });
      for (const c of wins) arched(G, c, r, 1.0, 2.95, 1, 9);
      // 大門：紅棕色雙扇門、灰白相間的拱石
      panel(Q, G, d - dr, d + dr, FL, 3.2, -0.16, null, red);
      for (const s of [-1, 1]) for (const [a, b] of [[0.3, 1.05], [1.2, 1.7], [1.85, 2.3]]) { const c = d + s * dr / 2; G.box(Q, c - 0.28, c + 0.28, a, b, -0.16, -0.12, shade(red, 1.2), 'flrtd', 0); }
      G.box(Q, d - 0.025, d + 0.025, FL, 2.38, -0.16, -0.1, shade(red, 0.6), 'flr', 0); G.box(Q, d - dr, d + dr, 2.36, 2.46, -0.16, -0.09, shade(red, 0.8), 'ftd', 0);
      for (let i = 0; i < 11; i++) hood(P, G, d, 2.38, dr + 0.02, 0.24, 0.05, i % 2 ? dk : white, { a0: Math.PI * i / 11, a1: Math.PI * (i + 1) / 11, seg: 1 });
      hood(P, G, d, 2.38, dr + 0.26, 0.15, 0.06, dk, { seg: 9 });
      // 起拱線上一道深灰線把每個拱連起來
      const cut = [[0, 0.1], [wins[0] - 0.88, wins[0] + 0.88], [wins[1] - 0.88, wins[1] + 0.88], [d - 1.23, d + 1.23], [wins[2] - 0.88, wins[2] + 0.88], [wins[3] - 0.88, wins[3] + 0.88]];
      for (let i = 1; i < cut.length; i++) if (cut[i][0] - cut[i - 1][1] > 0.02) G.box(P, cut[i - 1][1], cut[i][0], 2.32, 2.46, 0, 0.03, dk, 'ftd');
      const uv = kit.label('TEXTILE MUSEUM', { w: 0.62, h: 0.72, bg: '#1d1c1b', fg: '#e8c98a', sub: 'THE PAVILION', px: 110 }); panel(S, G, 1.74, 2.36, 1.35, 2.07, 0.02, uv);
      // 右邊的樓梯間：開口、白樓梯、白鐵柵
      wall(P, G, 9.8, w, 0, Y1, [{ x0: sx, x1: ex, y0: 0, y1: 3.4 }], white, { depth: 3.2 });
      panel(P, G, sx, ex, 0, 3.4, -3.2, null, white, 0.45);
      for (let i = 0; i < 10; i++) G.box(P, sx + 0.35, ex, FL + 0.19 * i, FL + 0.19 * (i + 1), -3.2, -0.75 - 0.24 * i, i % 2 ? shade(white, 0.9) : white, 'ft');
      for (const s of [0.3, 1.7]) { fan(P, [G.p(sx + s, 1.0, -0.5), G.p(sx + s + 0.07, 1.0, -0.5), G.p(sx + s + 0.07, 2.9, -2.9), G.p(sx + s, 2.9, -2.9)], white); G.box(P, sx + s - 0.03, sx + s + 0.1, FL, 1.12, -0.6, -0.46, white); }
      for (let i = 0; i < 5; i++) G.box(site.N('prop'), sx + 0.02 + i * 0.16, sx + 0.045 + i * 0.16, FL, 3.4, -0.12, -0.09, white, 'flr', 0); for (const y of [1.1, 2.3]) G.box(site.N('prop'), sx, sx + 0.7, y, y + 0.05, -0.12, -0.08, white, 'ftd', 0);
    } else if (side === 'back') {
      const hs = [1.6, 4.5, 7.5, 10.4].map((c, i) => (i === 1 ? { x0: c - 0.55, x1: c + 0.55, y0: FL, y1: 2.5, d: 1 } : { x0: c - 0.5, x1: c + 0.5, y0: 1.1, y1: 2.6 }));
      wall(P, G, 0, w, 0, Y1, hs, white, { k: 0.85, depth: 0.18 });
      for (const h of hs) { if (h.d) shutters(L, G, h.x0, h.x1, h.y0, h.y1, -0.16, shade(red, 1.4), 2, 0.8); else { glazing(L, G, h.x0, h.x1, h.y0, h.y1, -0.16, C('#c3ccd0'), 0.85); G.box(nt, h.x0 - 0.1, h.x1 + 0.1, h.y0 - 0.1, h.y0, 0, 0.08, dk, 'flrtd', 0); } }
    } else {
      const cs = Array.from({ length: 6 }, (_, i) => w * (i + 0.5) / 6);
      wall(P, G, 0, w, 0, Y1, cs.map((c) => hole(c, 0.6, 1.0, 3.0)), white, { k: 0.93, depth: 0.18, seg: 7 });
      for (const c of cs) arched(G, c, 0.6, 1.0, 3.0, 0.93);
    }
  }
  // 後面樓上：平的白牆、兩排百葉窗、實心女兒牆
  {
    const { G, w } = rectWalls(F, -X, X, ZB, Z)[2], cs = [1.9, 5.35, 8.85, 12.3], k = 0.85;
    for (const f of floors) {
      const hs = cs.map((c) => ({ x0: c - 0.6, x1: c + 0.6, y0: f.r + 0.1, y1: f.t - 0.45 })); wall(P, G, 0, w, f.s - 0.26, f.t + 0.24, hs, white, { k, depth: 0.18 });
      for (const h of hs) { shutters(L, G, h.x0, h.x1, h.y0, h.y1, -0.16, white, 2, 0.85); G.box(nt, h.x0 - 0.1, h.x1 + 0.1, h.y0 - 0.1, h.y0, 0, 0.1, grey, 'flrtd', 0); }
    }
    G.box(P, 0, w, 12.05, 12.88, -0.35, -0.12, white, 'fb', 3, k); G.box(P, 0, w, 12.88, 13.0, -0.4, -0.08, grey, 'fbtd', 3, k);
  }

  // ================================================================ 碰撞
  site.solid(-BX, BX, ZB, BZ);
  site.floor(-X - 0.45, X + 0.45, BZ, Z + 0.45); site.floor(-X - 0.45, -BX, ZB, BZ); site.floor(BX, X + 0.45, ZB, BZ);
}
