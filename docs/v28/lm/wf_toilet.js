// 河濱的綠色公廁（Jalan Main Bazaar 旁、圓形劇場西邊）：亮綠牆、紫紅踢腳和柱腳、黃圓柱、紅褐簷板、鋅板屋頂、一排高高的百葉窗；
// 左邊（西側）是有黑色矮簷的門廊，無障礙坡道圍著鍍鋅鐵欄杆。參考：/home/claude/refs/waterfront/wf_road_2024_toilet.jpg、_w.jpg。
// 尺寸是用街景相機的位置反算的：主體長 10.6（柱距 3.0／2.8／4.8）、深約 5.2、簷板頂 3.36、屋頂 3.7；門廊加坡道 4 公尺。背面和東側看不到，照正面推的。
// 原點 = 建築中心的地面；+z = 朝馬路。佔地 x −7.6 ～ 7.3、z −3 ～ 3。
import { C, shade, fan, cyl, lathe, rod, wall, panel, WHITE } from '../lmkit.js';
import { plain } from './wf_jetty.js';

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop'), n = site.N('prop'), np = site.N('lwall'), S = site.K('lsign'), used = [P, np].map((B) => [B, B.u.length]);
  const green = shade(C('#22a052'), 1.32), purple = shade(C('#6d2c49'), 1.2), yellow = shade(C('#e0a23a'), 1.3), brown = shade(C('#7a3026'), 1.2), zinc = C('#8f979c'), steel = C('#a3a9ad'), conc = shade(C('#b5b1a6'), 1.25), dark = C('#1f2426'), tile = shade(C('#cfccc4'), 1.2), white = shade(C('#f0eee6'), 1.4);
  const X0 = -3.6, X1 = 7, Z = 2.6, LO = -0.8, FY = 3.08, FT = 3.36, W = X1 - X0;
  const COL = [X0, X0 + 3.0, X0 + 5.8, X1];

  // ---- 牆：紫紅踢腳凸出一點、綠牆、高窗
  const win = (G, h, m) => { // 百葉玻璃窗：深色的洞、鋁框、一片一片斜的玻璃
    panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.13, null, dark); const w = (h.x1 - h.x0) / m;
    for (let i = 0; i <= m; i++) { const x = h.x0 + w * i; G.box(n, Math.max(h.x0, x - 0.025), Math.min(h.x1, x + 0.025), h.y0, h.y1, -0.13, -0.04, C('#3a4145'), 'flr', 0); } for (const y of [h.y0, h.y1 - 0.045]) G.box(n, h.x0, h.x1, y, y + 0.045, -0.13, -0.035, C('#3a4145'), 'ftd', 0);
    for (let i = 0; i < m; i++) for (let j = 0; j < 5; j++) { const a = h.x0 + w * i + 0.03, b = a + w - 0.06, y = h.y0 + 0.07 + j * (h.y1 - h.y0 - 0.12) / 5; fan(n, [G.p(a, y, -0.05), G.p(b, y, -0.05), G.p(b, y + 0.115, -0.1), G.p(a, y + 0.115, -0.1)], C('#7f979c'), (i * 3 + j) % 7 === 2 ? 1.5 : 0.8 + 0.1 * ((i + j) % 3)); }
  };
  const side = (G, w, holes, m, k) => {
    const hs = wall(P, G, 0, w, 0.5, FY, holes, green, { depth: 0.13, m: 0, k, kr: 0.6 }); hs.forEach((h) => { if (!h.door) win(G, h, m); });
    return hs;
  };
  const front = site.sub(X0, Z, 0), back = site.sub(X1, -Z, 2), right = site.sub(X1, Z, 1), left = site.sub(X0, -Z, 3);
  const hw = [[0.24, 2.76], [3.24, 5.56]].map(([a, b]) => ({ x0: a, x1: b, y0: 2.3, y1: 3.02 }));
  side(front, W, hw, 3, 1); side(back, W, hw.map((h) => ({ ...h, x0: W - h.x1, x1: W - h.x0 })).concat([{ x0: 1.2, x1: 3.6, y0: 2.3, y1: 3.02 }]), 3, 0.95); side(right, Z * 2, [{ x0: 1.4, x1: 3.8, y0: 2.3, y1: 3.02 }], 3, 0.97);
  const doors = [{ x0: 0.65, x1: 1.6, y0: 0.5, y1: 2.32, door: 1 }, { x0: 3.0, x1: 3.95, y0: 0.5, y1: 2.32, door: 1 }];
  side(left, Z * 2, doors, 1, 0.97);
  const sk = (G, a, b) => { G.box(P, a, b, LO, 0.5, 0, 0.05, purple, 'ft', 0); G.box(np, a, b, 0.5, 0.54, 0, 0.03, purple, 'ft', 0, 0.85); }; sk(front, 0, W); sk(back, 0, W); sk(right, 0, Z * 2); for (const [a, b] of [[0, 0.65], [1.6, 3.0], [3.95, Z * 2]]) { sk(left, a, b); } for (const x of [0.65, 1.6, 3.0, 3.95]) left.box(P, x, x, 0, 0.5, -0.13, 0.05, purple, x === 0.65 || x === 3.0 ? 'l' : 'r', 0, 0.8); // 門邊的踢腳
  for (const [a, b] of [[0.65, 1.6], [3.0, 3.95]]) { // 兩扇門：凹進去、灰藍色的門板、白框、上面一格透氣
    left.box(P, a, a, 0.16, 0.5, -0.4, 0, purple, 'r', 0, 0.6); panel(Q, left, a, b, 0.16, 2.32, -0.13, null, dark); left.box(Q, a + 0.05, b - 0.05, 0.2, 1.98, -0.13, -0.08, C('#5d7f8c'), 'flrt', 0); for (const y of [0.34, 0.42, 0.5, 0.58]) left.box(n, a + 0.2, b - 0.2, y, y + 0.04, -0.08, -0.062, C('#46626d'), 'ftd', 0);
    left.box(n, a, a + 0.05, 0.16, 2.32, -0.13, 0.02, white, 'flr', 0); left.box(n, b - 0.05, b, 0.16, 2.32, -0.13, 0.02, white, 'flr', 0); left.box(n, a, b, 2.27, 2.32, -0.13, 0.02, white, 'ftd', 0); left.box(n, a + 0.05, b - 0.05, 1.98, 2.03, -0.13, 0.0, white, 'ftd', 0); cyl(n, left, b - 0.16, -0.05, 0.03, 0.03, 1.08, 1.13, steel, { seg: 6, m: 0, top: true });
  }

  // ---- 黃圓柱（貼在牆上）：紫紅喇叭形柱腳
  const post = (x, z, y0 = 0, y1 = FY) => { lathe(P, F, x, z, [[0.27, y0 + (y0 ? 0 : LO)], [0.27, y0 + 0.5], [0.235, y0 + 0.56], [0.18, y0 + 0.62], [0.155, y0 + 0.93], [0.15, y0 + 0.95]], purple, { seg: 10 }); cyl(P, F, x, z, 0.12, 0.12, y0 + 0.95, y1, yellow, { seg: 10, m: 0, k0: 0.95, k1: 1 }); cyl(np, F, x, z, 0.145, 0.145, y0 + 0.93, y0 + 0.99, purple, { seg: 10, m: 0, top: true, k0: 1.1, k1: 1.1 }); };
  for (const x of COL) { post(x, Z + 0.03); post(x, -Z - 0.03); }

  // ---- 紅褐簷板、屋頂
  F.box(P, X0 - 0.1, X1 + 0.16, FY, FT, -Z - 0.16, Z + 0.16, brown, 'fblrd', 0); F.box(np, X0 - 0.14, X1 + 0.2, FT - 0.05, FT + 0.02, -Z - 0.2, Z + 0.2, brown, 'fblr', 0, 0.8);
  plain(T, [F.p(X0 - 0.14, FT + 0.02, Z + 0.2), F.p(X1 + 0.2, FT + 0.02, Z + 0.2), F.p(X1 + 0.2, FT + 0.02, -Z - 0.2), F.p(X0 - 0.14, FT + 0.02, -Z - 0.2)], shade(zinc, 0.85), 1); // 東邊那一格是平頂
  { // 西邊兩格上面的鋅板：很緩的兩坡，浪板一道一道
    const a = X0 - 0.75, b = X0 + 6.55, e = Z + 0.42, y0 = FT + 0.1, y1 = FT + 0.36, N = 26, w = (b - a) / N;
    for (const s of [1, -1]) for (let i = 0; i < N; i++) { const x = a + w * i, q = (u, v, z, y) => F.p(s > 0 ? u : v, y, s * z), k = s > 0 ? 1 : 0.94, up = 0.035;
      const f = (u, v, du, dv, kk) => plain(T, s > 0 ? [F.p(u, y0 + du, e), F.p(v, y0 + dv, e), F.p(v, y1 + dv, 0), F.p(u, y1 + du, 0)] : [F.p(v, y0 + dv, -e), F.p(u, y0 + du, -e), F.p(u, y1 + du, 0), F.p(v, y1 + dv, 0)], zinc, kk * k);
      f(x, x + w * 0.55, 0, 0, 0.98); f(x + w * 0.55, x + w * 0.67, 0, up, 0.78); f(x + w * 0.67, x + w * 0.88, up, up, 1.12); f(x + w * 0.88, x + w, up, 0, 0.9); }
    for (const s of [1, -1]) { F.box(Q, a, b, y0 - 0.1, y0 - 0.02, Math.min(s * (e - 0.05), s * (e - 0.01)), Math.max(s * (e - 0.05), s * (e - 0.01)), shade(zinc, 0.6), 'fblrd', 0); F.box(Q, a - 0.02, b + 0.02, y0 - 0.12, y0 + 0.0, Math.min(s * e, s * (e + 0.13)), Math.max(s * e, s * (e + 0.13)), shade(steel, 1.1), 'fblrd', 0); } // 天溝
    for (const x of [a, b]) { const r = x === b; const t = (z, y) => F.p(x, y, z); fan(Q, r ? [t(e, y0 - 0.1), t(-e, y0 - 0.1), t(-e, y0), t(0, y1), t(e, y0)] : [t(-e, y0 - 0.1), t(e, y0 - 0.1), t(e, y0), t(0, y1), t(-e, y0)], shade(zinc, 0.7), 0.9); }
    fan(Q, [F.p(a, y0 - 0.1, -e), F.p(b, y0 - 0.1, -e), F.p(b, y0 - 0.1, e), F.p(a, y0 - 0.1, e)], shade(zinc, 0.6), 0.6); F.box(n, a - 0.03, b + 0.03, y1 + 0.01, y1 + 0.07, -0.16, 0.16, zinc, 'fblrt', 0, 1.05);
    for (const s of [1, -1]) for (const x of [X0, X0 + 5.8]) { const p = [[x, y0 - 0.08, e + 0.06], [x, y0 - 0.24, e + 0.06], [x, y0 - 0.42, Z + 0.3], [x, y0 - 0.62, Z + 0.2]].map(([u, y, z]) => F.p(u, y, s * z)); for (let i = 0; i < 3; i++) rod(Q, p[i], p[i + 1], 0.055, 0.055, shade(WHITE, 0.95), { seg: 7 }); } // 白色落水彎管
  }

  // ---- 門廊：比路面高一點的地坪、兩根柱子、黑色矮簷
  const PX = -6.35, FL = 0.16, PZ = 2.7;
  F.box(P, PX, X0, LO, FL, -PZ, PZ, conc, 'fbl', 0, 0.95); for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const w = (X0 - PX) / 5, d = PZ * 2 / 9; fan(P, [F.p(PX + w * i, FL, -PZ + d * (j + 1)), F.p(PX + w * (i + 1), FL, -PZ + d * (j + 1)), F.p(PX + w * (i + 1), FL, -PZ + d * j), F.p(PX + w * i, FL, -PZ + d * j)], tile, (i + j) % 2 ? 1 : 0.93); }
  const PC = Z - 0.36; for (const s of [-1, 1]) { post(-5.8, s * PC, FL, 2.86); site.post(-5.8, s * PC, 0.3); }
  { const a = -6.75, b = X0 - 0.02, z = Z + 0.1, yl = 2.9, yr = 3.04, k = C('#33383b'), t = (x, y, zz) => F.p(x, y, zz); // 往外微微斜下去
    plain(T, [t(a, yl + 0.1, z), t(b, yr + 0.1, z), t(b, yr + 0.1, -z), t(a, yl + 0.1, -z)], k, 1.1); fan(Q, [t(a, yl, -z), t(b, yr, -z), t(b, yr, z), t(a, yl, z)], shade(k, 1.6), 0.6);
    fan(Q, [t(a, yl, z), t(b, yr, z), t(b, yr + 0.1, z), t(a, yl + 0.1, z)], k, 1); fan(Q, [t(b, yr, -z), t(a, yl, -z), t(a, yl + 0.1, -z), t(b, yr + 0.1, -z)], k, 0.8); fan(Q, [t(a, yl, -z), t(a, yl, z), t(a, yl + 0.1, z), t(a, yl + 0.1, -z)], k, 0.9);
    for (let i = 0; i < 7; i++) { const x = a + 0.2 + i * 0.44, y = yl + (yr - yl) * (x - a) / (b - a) + 0.1; F.box(n, x, x + 0.05, y - 0.02, y + 0.035, -z, z, k, 'fblrt', 0, 1.3); }
    for (const s of [1, -1]) F.box(Q, -5.95, b, 2.72, 2.88, Math.min(s * (PC - 0.06), s * (PC + 0.06)), Math.max(s * (PC - 0.06), s * (PC + 0.06)), brown, 'fblrd', 0); F.box(Q, -5.87, -5.73, 2.72, 2.86, -PC, PC, brown, 'lrd', 0); }
  // 牌子：門廊簷下朝馬路一塊、門上面一塊
  { const uv = kit.label('TANDAS AWAM', { w: 1.9, h: 0.36, px: 120, bg: '#f4f0e2', fg: '#1c6a3a', border: '#1c6a3a' }), G = site.sub(-4.72, Z - 0.12, 0); G.box(Q, -0.95, 0.95, 2.42, 2.78, -0.06, 0, steel, 'fblrtd', 0); panel(S, G, -0.94, 0.94, 2.43, 2.77, 0.014, uv, WHITE, 1.2);
    for (const x of [-0.8, 0.8]) G.box(n, x - 0.012, x + 0.012, 2.76, 2.92, -0.04, -0.016, steel, 'fblr', 0);
    left.box(Q, 1.35, 3.25, 2.5, 2.86, 0, 0.04, steel, 'flrtd', 0); panel(S, left, 1.36, 3.24, 2.51, 2.85, 0.054, uv, WHITE, 1.2);
    const ic = (woman) => kit.art(44, 60, (g, w, h) => { g.fillStyle = woman ? '#b03a5b' : '#2a5f9e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 13, 6, 0, 7); g.fill(); if (woman) { g.beginPath(); g.moveTo(w / 2 - 4, 21); g.lineTo(w / 2 + 4, 21); g.lineTo(w / 2 + 12, 42); g.lineTo(w / 2 - 12, 42); g.fill(); } else g.fillRect(w / 2 - 8, 21, 16, 19); g.fillRect(w / 2 - 6, 38, 5, 17); g.fillRect(w / 2 + 1, 38, 5, 17); });
    [[1.86, 0], [4.21, 1]].forEach(([x, f]) => { left.box(n, x - 0.14, x + 0.14, 1.5, 1.88, 0, 0.02, steel, 'flrtd', 0); panel(site.N('lsign'), left, x - 0.13, x + 0.13, 1.51, 1.87, 0.034, ic(f), WHITE, 1.2); }); }

  // ---- 無障礙坡道：從西邊斜上來，兩側鍍鋅鐵欄杆；門廊西邊也圍起來
  const RX = -7.6, R0 = 1.2, R1 = PZ;
  fan(P, [F.p(RX, 0.01, R1), F.p(PX, FL, R1), F.p(PX, FL, R0), F.p(RX, 0.01, R0)], conc, 1.02); fan(P, [F.p(RX, LO, R1), F.p(PX, LO, R1), F.p(PX, FL, R1), F.p(RX, 0.01, R1)], conc, 0.92); fan(P, [F.p(PX, LO, R0), F.p(RX, LO, R0), F.p(RX, 0.01, R0), F.p(PX, FL, R0)], conc, 0.7);
  const rail = (xa, za, ya, xb, zb, yb) => { const L = Math.hypot(xb - xa, zb - za), m = Math.max(1, Math.round(L / 1.25)), p = (t, h) => F.p(xa + (xb - xa) * t, ya + (yb - ya) * t + h, za + (zb - za) * t); for (const h of [0.28, 0.5, 0.72, 0.98]) rod(h > 0.9 ? Q : n, p(0, h), p(1, h), h > 0.9 ? 0.028 : 0.016, h > 0.9 ? 0.028 : 0.016, steel, { seg: h > 0.9 ? 6 : 4 }); for (let i = 0; i <= m; i++) rod(Q, p(i / m, -0.02), p(i / m, 0.98), 0.025, 0.025, steel, { seg: 6 }); site.seg(xa, za, xb, zb); };
  rail(RX + 0.08, R1 - 0.08, 0.02, PX, R1 - 0.08, FL); rail(PX, R1 - 0.08, FL, -6.08, R1 - 0.08, FL); rail(RX + 0.08, R0 + 0.05, 0.02, PX + 0.05, R0 + 0.05, FL); rail(PX + 0.05, R0 + 0.05, FL, PX + 0.05, -PZ + 0.08, FL); rail(PX + 0.05, -PZ + 0.08, FL, -6.08, -PZ + 0.08, FL);
  // 右邊外牆的小東西：水錶箱、水龍頭
  right.box(n, 3.9, 4.35, 0.9, 1.35, 0, 0.14, steel, 'flrtd', 0); rod(n, right.p(4.12, 0.1, 0.07), right.p(4.12, 0.9, 0.07), 0.02, 0.02, steel, { seg: 5 });

  site.solid(X0, X1, -Z, Z);
  for (const x of COL.slice(1, 3)) for (const s of [-1, 1]) site.post(x, s * Z, 0.27);
  if (kit.world.addGround) { const y = kit.baseY || 0; kit.world.addGround((x, z, py) => { const dx = x - F.ax, dz = z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz; if (Math.abs(v) > PZ || u < RX || u > X0 + 0.1) return -1e9; if (u < PX && v < R0) return -1e9; const h = y + (u < PX ? 0.01 + (FL - 0.01) * (u - RX) / (PX - RX) : FL); return h <= py + 1.3 ? h : -1e9; }); }
  for (const [B, k0] of used) for (let k = k0; k < B.u.length; k++) B.u[k] *= 0.0008;
}
