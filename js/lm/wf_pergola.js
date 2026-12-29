// 河濱的棚架大排檔：比步道高三階（0.45 公尺）的平台，上面一座黑色鋼棚架（黑圓柱、下半截漆磚紅；大樑側面一排圓孔；兩端往上翹的弧形托架；
// 深色薄屋面、底下露出細格柵），樑下掛三角彩旗和一串白燈泡；底下是圓桌＋固定的磚紅圓凳；朝馬路（−z）那邊兩個小檔口（椰漿飯、甜玉米）；欄邊黑色弧形鐵條。
// 場地是一個點：原點在平台正中間的地面，+z 朝河。整塊佔地 x ±L/2、z ±3.5（三階台階在 z = 2.7～3.5，整面寬，走得上去），上面的翹角左右各多伸 0.75。
// 彩旗是紅白藍黃條紋的簡單三角旗，不是國旗。預設 L = 13；long 是 L = 17。參考：2024 年 2 月夜景、2024 年 9 月從馬路上看的空棚架。
import { shade, fan, cyl, rod, box, panel, rectWalls, WHITE } from '../lmkit.js';
import { begin, H, rnd, LAMP, INK, card, packet, bottle, can, stack, chair, crate, bulb, wire, turn } from './wf_parts.js';
const TAU = Math.PI * 2;

export function pergola(site, kit, L = 13) {
  const T = begin(site, kit), { F, A, a, S, s, art } = T, X = L / 2, FH = 0.45, RI = 0.15, SZ = 2.7, TR = 0.4, BK = -3.5, LO = -0.6;
  const blk = H('#2b2d31', 1.15), blkL = H('#3b3e43', 1.2), brick = H('#8e3b2c', 1.35), brickL = H('#a5493a', 1.4), roofC = H('#34363b', 1.15), white = H('#f1f2ee'), steel = H('#a4abae'), stone = [H('#a59c90', 1.12), H('#9a9186', 1.12), H('#aea598', 1.12), H('#958d83', 1.12)];

  // ---------------------------------------------------------------- 平台和三階台階
  { const nx = Math.round(L / 1.3), nz = 5; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x0 = -X + L * i / nx, x1 = x0 + L / nx, z0 = BK + (SZ - BK) * j / nz, z1 = z0 + (SZ - BK) / nz; box(A, F, x0, x1, 0, FH, z0, z1, stone[(i * 7 + j * 5 + ((i * j) % 3)) % 4], 't', 0); } } // 一塊一塊的石板
  box(A, F, -X, X, LO, FH, BK, SZ, stone[1], 'blr', 0, 0.92); box(A, F, -X, X, FH - RI, FH, BK, SZ, stone[0], 'f', 0, 0.86);
  for (let i = 1; i < 3; i++) { const z0 = SZ + TR * (i - 1), y = FH - RI * i; box(A, F, -X, X, y - (i === 2 ? 0.6 : RI), y, z0, z0 + TR, stone[i], 'ft', 0, i === 1 ? 0.97 : 1); box(A, F, -X, X, LO, y, z0, z0 + TR, stone[1], 'lr', 0, 0.92); }
  for (let i = 0; i < 3; i++) box(a, F, -X, X, FH - RI * i - 0.004, FH - RI * i + 0.006, SZ + TR * i - 0.07, SZ + TR * i + 0.004, H('#d9c25a'), 'ft', 0); // 每一階前緣的黃色止滑條

  // ---------------------------------------------------------------- 鋼棚架
  const ZF = 2.25, ZB = -2.35, BY = 3.12, BH = 0.42, TOP = BY + BH, nc = Math.max(2, Math.round((L - 1.4) / 4.6)), cx = Array.from({ length: nc + 1 }, (_, i) => -X + 0.7 + (L - 1.4) * i / nc);
  for (const z of [ZF, ZB]) for (const x of cx) { cyl(A, F, x, z, 0.1, 0.1, FH, 1.85, brick, { seg: 7, m: 0, k0: 0.85 }); cyl(a, F, x, z, 0.115, 0.115, 1.85, 1.95, blkL, { seg: 7, m: 0 }); cyl(A, F, x, z, 0.1, 0.1, 1.85, BY, blk, { seg: 7, m: 0 }); can(a, F, x, FH, z, 0.19, 0.06, blkL, blk, 7); site.post(x, z, 0.16); }
  // 大樑：上下兩條邊、中間一排圓孔（真的空的，前後兩面）；後面藏一串白燈泡，從圓孔裡透出來
  const holes = (G, x0, x1, n) => {
    const w = (x1 - x0) / n, r = 0.125, y0 = BY + 0.05, y1 = TOP - 0.05, cy = (y0 + y1) / 2, hx = w / 2, hy = (y1 - y0) / 2, out = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];
    for (let i = 0; i < n; i++) { const c = x0 + w * (i + 0.5), I = (k) => { const g = k * TAU / 8; return G.p(c + Math.cos(g) * r, cy + Math.sin(g) * r, 0); }, O = (k) => G.p(c + out[k][0] * hx, cy + out[k][1] * hy, 0); for (let k = 0; k < 8; k++) { const m = (k + 1) % 8; fan(A, [I(k), O(k), O(m), I(m)], blk, 1.05); } }
  };
  const nh = Math.round((L - 1.2) / (L > 15 ? 0.92 : 0.74));
  for (const z of [ZF, ZB]) {
    const W = rectWalls(F, -X + 0.6, X - 0.6, z - 0.05, z + 0.05); holes(W[0].G, 0, W[0].w, nh); holes(W[2].G, 0, W[2].w, nh);
    for (const y of [BY, TOP - 0.05]) box(A, F, -X + 0.6, X - 0.6, y, y + 0.05, z - 0.08, z + 0.08, blkL, 'fblrtd', 0);
    for (let i = 0; i < nh; i++) if (z > 0 || i % 2) bulb(a, F, -X + 0.6 + (L - 1.2) * (i + 0.5) / nh, BY + BH / 2, z, 0.06);
  }
  // 橫樑（柱頂）、屋面底下的細格柵、薄屋面（中間略高）
  const RY = TOP + 0.12, Z0 = -3.3, Z1 = 3.0, rise = 0.22, ry = (z) => RY + rise * (1 - Math.abs((z - (Z0 + Z1) / 2) / ((Z1 - Z0) / 2)));
  for (const x of cx) { box(A, F, x - 0.05, x + 0.05, TOP, TOP + 0.12, Z0 + 0.1, Z1 - 0.1, blkL, 'lrdfb', 0); for (const [z, q] of [[ZF, 1], [ZB, -1]]) rod(a, F.p(x, 2.75, z), F.p(x, TOP, z + q * 0.6), 0.03, 0.03, blk, { seg: 4 }); }
  const ns = Math.round((L + 0.5) / 0.54); for (let i = 0; i <= ns; i++) { const x = -X - 0.25 + (L + 0.5) * i / ns; for (const [z0, z1] of [[Z0, -0.15], [-0.15, Z1]]) { const g = [F.p(x, ry(z0) - 0.02, z0), F.p(x, ry(z1) - 0.02, z1), F.p(x, ry(z1) - 0.1, z1), F.p(x, ry(z0) - 0.1, z0)]; fan(A, g, blkL, 0.75); fan(A, g.slice().reverse(), blkL, 0.65); } }
  { const mid = (Z0 + Z1) / 2; for (const [z0, z1, k] of [[Z0, mid, 0.92], [mid, Z1, 1]]) { const y0 = ry(z0) + 0.005, y1 = ry(z1) + 0.005, u = [F.p(-X, y1, z1), F.p(X, y1, z1), F.p(X, y0, z0), F.p(-X, y0, z0)]; for (let i = 0; i < 4; i++) { const f = i / 4, g = (i + 1) / 4, P = (t, z, y) => F.p(-X + L * t, y, z); fan(A, [P(f, z1, y1), P(g, z1, y1), P(g, z0, y0), P(f, z0, y0)], roofC, k * (i % 2 ? 1.05 : 0.97)); } fan(A, u.slice().reverse(), shade(roofC, 0.8), 0.8); }
    box(A, F, -X, X, RY - 0.12, RY + 0.02, Z1, Z1 + 0.04, blk, 'fbdt', 0); box(A, F, -X, X, RY - 0.12, RY + 0.02, Z0 - 0.04, Z0, blk, 'fbdt', 0); for (const x of [-X, X]) for (const z of [Z0, mid, Z1]) box(a, F, x - 0.3, x + 0.3, ry(z) - 0.06, ry(z) - 0.01, z - 0.03, z + 0.03, blk, 'fblrd', 0); }
  // 兩端往外、往上翹的弧形托架（像水牛角，尖端圓圓的）
  for (const q of [-1, 1]) for (const z of [ZF, ZB]) {
    const P = Array.from({ length: 7 }, (_, i) => { const t = i / 6; return [q * (X - 0.75 + 1.45 * t), BY + 0.12 + 1.0 * t ** 1.9, z]; });
    for (let i = 0; i < 6; i++) { const [p, n] = [P[i], P[i + 1]], h0 = 0.2 - 0.022 * i, h1 = 0.2 - 0.022 * (i + 1), w = 0.055, g = (c, dy, dz) => F.p(c[0], c[1] + dy, c[2] + dz); const up = [g(p, h0, w), g(n, h1, w), g(n, h1, -w), g(p, h0, -w)], dn = [g(p, 0, -w), g(n, 0, -w), g(n, 0, w), g(p, 0, w)], fr = [g(p, 0, w), g(n, 0, w), g(n, h1, w), g(p, h0, w)], bk = [g(n, 0, -w), g(p, 0, -w), g(p, h0, -w), g(n, h1, -w)]; for (const [u, k] of [[up, 1.1], [dn, 0.6], [fr, 1], [bk, 0.75]]) fan(A, q > 0 ? u : u.slice().reverse(), blk, k); }
    const e = P[6]; bulb(A, F, e[0], e[1] + 0.05, z, 0.085, blkL);
  }

  // ---------------------------------------------------------------- 彩旗三排、燈泡一串
  const sx = X * 0.5; // 兩個小檔口的中心在 ∓sx；後面那一排旗子在招牌前面空開
  for (const [z, y, sag] of [[ZF - 0.02, 3.1, 0.05], [0, 3.36, 0.12], [ZB + 0.12, 3.1, 0.05]]) for (let i = 0; i < nc; i++) { const n = Math.round((cx[i + 1] - cx[i]) / 0.3), p = wire(a, F, [cx[i], y, z], [cx[i + 1], y, z], n, sag, 0); for (let j = 0; j < n; j++) if (z > -1 || Math.min(Math.abs(p[j][0] - sx), Math.abs(p[j][0] + sx)) > 1.5) kit.flags.string([F.p(...p[j]), F.p(...p[j + 1])], { cols: ['#d8322a,#ffffff,#1f56b0,#ffffff,#f4c51f,#d8322a', '#1f56b0,#f4c51f,#d8322a,#ffffff,#1f56b0,#f4c51f'], drop: 0.3, from: i + j }); }
  for (const z of [1.25, -1.15]) for (let i = 0; i < nc; i++) { const p = wire(a, F, [cx[i], 3.3, z], [cx[i + 1], 3.3, z], 4, 0.22, 0.008); for (let j = 1; j < 4; j++) bulb(a, F, p[j][0], p[j][1] - 0.07, z, 0.06); }

  // ---------------------------------------------------------------- 圓桌＋四個固定的磚紅圓凳
  const nt = Math.max(4, Math.round((L - 0.6) / 2.6)), foods = [H('#f3efe2'), H('#e0a83a'), H('#c23a1c'), H('#7cb342'), H('#a8602a')];
  const set = (x, z, k) => { // 桌子連凳子是一整座：中柱、四支彎臂、四個圓凳
    const y = FH, r = 0.5, top = k % 3 === 1 ? H('#c9ced1') : H('#b8bdbf'); cyl(A, F, x, z, 0.07, 0.055, y, y + 0.72, brick, { seg: 5, m: 0 }); can(a, F, x, y, z, 0.24, 0.04, brick, brickL, 6); can(A, F, x, y + 0.72, z, r, 0.045, top, shade(top, 1.12), 10);
    for (let i = 0; i < 4; i++) { const g = i * TAU / 4 + 0.785, sx = x + Math.cos(g) * 0.82, sz = z + Math.sin(g) * 0.82; box(a, turn(F, x, z, g), -0.03, 0.03, y + 0.06, y + 0.12, 0.05, 0.8, brick, 'lrt', 0); cyl(a, F, sx, sz, 0.035, 0.035, y, y + 0.42, brick, { seg: 3, m: 0 }); can(A, F, sx, y + 0.42, sz, 0.17, 0.045, brick, brickL, 6); site.post(sx, sz, 0.17); }
    // 桌上：盤子、飲料、醬料
    const n = [3, 1, 2, 3, 0, 2][k % 6]; for (let i = 0; i < n; i++) { const g = k + i * 2.2, px = x + Math.cos(g) * 0.27, pz = z + Math.sin(g) * 0.27, c = [white, H('#7cb342'), H('#e2487f')][(i + k) % 3]; can(a, F, px, y + 0.765, pz, 0.13, 0.018, c, c, 6); cyl(a, F, px, pz, 0.095, 0, y + 0.783, y + 0.84, foods[(i + k) % 5], { seg: 5, m: 0 }); } if (n) { can(a, F, x + 0.1, y + 0.765, z - 0.12, 0.036, 0.13, H(['#f29a1f', '#d8362a', '#7cb342'][k % 3]), white, 5); bottle(a, F, x - 0.08, y + 0.765, z + 0.02, 0.03, 0.18, H(k % 2 ? '#d8362a' : '#f2b81d'), white, 4); }
    site.post(x, z, 0.5);
  };
  let k = 0; for (const [z, off] of [[1.18, 0], [-1.0, 0.0]]) for (let i = 0; i < nt; i++) set(-X + 0.55 + (L - 1.1) * (i + 0.5) / nt + off, z, k++);

  // ---------------------------------------------------------------- 朝馬路那邊的兩個小檔口
  const stall = (cx0, w, o) => { // cx0 中心、w 寬；櫃檯面向裡（+z）；背板和招牌兩面都看得到
    const x0 = cx0 - w / 2, x1 = cx0 + w / 2, z0 = -3.38, z1 = -2.72, y = FH, cy = y + 0.92;
    box(A, F, x0, x1, y, cy - 0.05, z0 + 0.12, z1, o.body, 'fblr', 0); box(A, F, x0 - 0.05, x1 + 0.05, cy - 0.05, cy, z0 + 0.06, z1 + 0.06, H('#dfe2e0'), 'fblrtd', 0); box(a, F, x0 + 0.05, x1 - 0.05, y + 0.12, y + 0.2, z1, z1 + 0.012, o.trim, 'ftd', 0); box(a, F, x0 + 0.05, x1 - 0.05, y + 0.66, y + 0.74, z1, z1 + 0.012, o.trim, 'ftd', 0);
    for (const x of [x0 + 0.03, x1 - 0.03]) for (const z of [z0 + 0.05, z1 - 0.02]) rod(A, F.p(x, y, z), F.p(x, z < -3 ? 2.72 : 2.55, z), 0.022, 0.022, steel, { seg: 5 });
    // 條紋遮棚（往裡斜）
    const n = Math.round(w / 0.24); for (let i = 0; i < n; i++) { const xa = x0 - 0.08 + (w + 0.16) * i / n, xb = x0 - 0.08 + (w + 0.16) * (i + 1) / n, c = i % 2 ? white : o.stripe, q = [F.p(xa, 2.44, z1 + 0.42), F.p(xb, 2.44, z1 + 0.42), F.p(xb, 2.74, z0 + 0.02), F.p(xa, 2.74, z0 + 0.02)]; fan(A, q, c); fan(A, q.slice().reverse(), c, 0.7); const h = [F.p(xa, 2.3, z1 + 0.42), F.p((xa + xb) / 2, 2.26, z1 + 0.42), F.p(xb, 2.3, z1 + 0.42), q[1], q[0]]; fan(a, h, c, 0.95); fan(a, h.slice().reverse(), c, 0.65); }
    // 背板（朝馬路是招牌）
    box(A, F, x0, x1, y + 0.0, 2.05, z0, z0 + 0.04, o.back, 'fblrt', 0); const G = turn(F, cx0, z0, Math.PI); box(a, G, -w / 2 + 0.06, w / 2 - 0.06, y + 0.12, y + 0.72, 0, 0.012, o.trim, 'f', 0); for (let i = 0; i < 3; i++) card(s, G, -w / 2 + 0.2 + i * (w - 0.4) / 3 + 0.04, -w / 2 + 0.2 + (i + 1) * (w - 0.4) / 3 - 0.2, y + 0.16, y + 0.68, 0.025, o.pics[i], 1.2, false);
    box(A, F, cx0 - o.sw / 2 - 0.04, cx0 + o.sw / 2 + 0.04, 2.08, 2.08 + o.sh + 0.08, z0 - 0.02, z0 + 0.05, o.frame, 'fblrtd', 0); panel(S, G, -o.sw / 2, o.sw / 2, 2.12, 2.12 + o.sh, 0.035, o.sign, WHITE, 1.3); // 朝馬路那一面
    box(A, F, cx0 - o.sw / 2 - 0.04, cx0 + o.sw / 2 + 0.04, 2.45, 2.45 + o.sh + 0.08, z1 + 0.3, z1 + 0.36, o.frame, 'fblrtd', 0); panel(S, F, cx0 - o.sw / 2, cx0 + o.sw / 2, 2.49, 2.49 + o.sh, z1 + 0.375, o.sign, WHITE, 1.35); // 遮棚前緣上、朝座位和河那一面
    card(s, G, -0.62, 0.62, 1.3, 1.92, 0.012, o.big, 1.25, false);
    site.solid(x0 - 0.05, x1 + 0.05, z0 - 0.05, z1 + 0.06); return { x0, x1, z0, z1, cy, y };
  };
  { // 椰漿飯
    const sign = kit.label('NASI LEMAK CORNER', { w: 2.2, h: 0.42, px: 130, bg: '#1f7a3f', fg: '#fff3b0', border: '#fff3b0' }), leaf = [H('#3f8f3a'), H('#55a548'), H('#347a34')];
    const q = stall(-sx, 2.7, { body: H('#2f7d4a'), trim: H('#f2c53a'), stripe: H('#2e9b48'), back: H('#e9dcb4'), frame: H('#fff0b8'), sign, sw: 2.2, sh: 0.42, pics: [art.nasi, art.cup, art.satay], big: art.poster }), { x0, z1, cy } = q;
    for (let i = 0; i < 15; i++) { const lv = i < 9 ? 0 : i < 14 ? 1 : 2 , j = i - [0, 9, 14][lv], x = x0 + 0.24 + (lv === 0 ? (j % 5) * 0.15 + (j > 4 ? 0.075 : 0) : lv === 1 ? 0.06 + j * 0.14 : 0.36), z = z1 - 0.12 - (lv === 0 && j > 4 ? 0.14 : lv ? 0.06 : 0), y = cy + lv * 0.085, e = 0.07, ap = F.p(x, y + 0.13, z), c = [[-e, e], [e, e], [e, -e], [-e, -e]].map(([u, v]) => F.p(x + u, y, z + v)); for (let t = 0; t < 4; t++) fan(a, [c[t], c[(t + 1) % 4], ap], leaf[(i + t) % 3], 0.85 + 0.1 * (t % 3)); } // 一包一包的蕉葉飯
    cyl(A, F, x0 + 1.25, z1 - 0.3, 0.2, 0.2, cy, cy + 0.3, H('#c9ced1'), { seg: 10, m: 0, k0: 0.75 }); can(a, F, x0 + 1.25, cy + 0.3, z1 - 0.3, 0.21, 0.03, steel, H('#dfe3e4'), 10); can(a, F, x0 + 1.25, cy + 0.33, z1 - 0.3, 0.03, 0.04, INK, INK, 5);
    for (let i = 0; i < 6; i++) { const x = x0 + 1.62 + (i % 3) * 0.3, z = z1 - 0.12 - (i > 2 ? 0.28 : 0); box(a, F, x - 0.13, x + 0.13, cy, cy + 0.09, z - 0.12, z + 0.12, H('#c9ced1'), 'fblr', 0); box(a, F, x - 0.115, x + 0.115, cy, cy + 0.082, z - 0.105, z + 0.105, [H('#c23a1c'), H('#8a4a22'), H('#e9c04a'), H('#6fae3a'), H('#f3efe2'), H('#d5672c')][i], 't', 0); } // 配菜
    for (let i = 0; i < 6; i++) can(a, F, x0 + 1.55, cy + i * 0.02, z1 - 0.44, 0.13, 0.016, i % 2 ? H('#f2b81d') : white, white, 8); for (let i = 0; i < 6; i++) packet(s, F, x0 + 0.28 + i * 0.17, 1.72, q.z0 + 0.07, 0.15, 0.22, art.pk[(i * 3) % 8], { back: false }); }
  { // 甜玉米：黃色蒸箱、一杯一杯的玉米、整根的玉米
    const sign = kit.label('SWEET CORN', { w: 1.7, h: 0.42, px: 130, bg: '#f6c81e', fg: '#c62f1f', border: '#c62f1f' }), corn = H('#f6c21e', 1.6), husk = H('#6fae3a');
    const q = stall(sx, 2.3, { body: H('#e9b21c'), trim: H('#c8322a'), stripe: H('#f0bd1f'), back: H('#f3e3b0'), frame: H('#c8322a'), sign, sw: 1.7, sh: 0.42, pics: [art.corn, art.bowl, art.cup], big: art.poster }), { x0, z1, cy } = q;
    box(A, F, x0 + 0.12, x0 + 0.92, cy, cy + 0.3, z1 - 0.48, z1 - 0.06, H('#c9ced1'), 'fblrt', 0); box(a, F, x0 + 0.16, x0 + 0.88, cy + 0.3, cy + 0.34, z1 - 0.44, z1 - 0.1, corn, 'fblrt', 0, 1); for (let i = 0; i < 14; i++) { const x = x0 + 0.22 + (i % 7) * 0.1, z = z1 - 0.18 - (i > 6 ? 0.17 : 0); box(a, F, x - 0.035, x + 0.035, cy + 0.34, cy + 0.36 + 0.03 * rnd(i), z - 0.05, z + 0.05, i % 3 ? H('#ffd84a', 1.6) : H('#eda915', 1.6), 'flrt', 0); }
    const cob = (x, y, z, g) => { const M = turn(F, x, z, g); rod(a, M.p(0, y, -0.12), M.p(0, y, 0.02), 0.036, 0.04, corn, { seg: 6 }); rod(a, M.p(0, y, 0.02), M.p(0, y, 0.12), 0.04, 0.012, corn, { seg: 6 }); rod(a, M.p(0, y - 0.004, -0.17), M.p(0, y - 0.004, -0.03), 0.02, 0.05, husk, { seg: 5 }); };
    for (let i = 0; i < 9; i++) cob(x0 + 1.12 + (i % 4) * 0.1 + (i > 3 ? 0.05 : 0) + (i > 6 ? 0.06 : 0), cy + 0.045 + (i > 3 ? 0.07 : 0) + (i > 6 ? 0.07 : 0), z1 - 0.2, 0.12 * (i % 3 - 1));
    for (let i = 0; i < 6; i++) { const x = x0 + 1.62 + (i % 3) * 0.17, z = z1 - 0.1 - (i > 2 ? 0.18 : 0); cyl(a, F, x, z, 0.045, 0.06, cy, cy + 0.12, i % 2 ? white : H('#e2574a'), { seg: 6, m: 0 }); cyl(a, F, x, z, 0.056, 0.02, cy + 0.12, cy + 0.17, corn, { seg: 6, m: 0, top: true }); }
    for (let i = 0; i < 3; i++) stack(a, F, x0 + 1.55 + i * 0.16, cy, z1 - 0.5, 0.055, 0.22 + 0.06 * (i % 2), white); }
  // 檔口旁邊：籃子、瓦斯桶、水桶、立牌（圖案）、彩色塑膠椅
  crate(a, F, -sx + 1.5, -sx + 2.0, FH, FH + 0.32, -3.35, -2.95, H('#d23a2c')); crate(a, F, -sx + 1.52, -sx + 1.98, FH + 0.32, FH + 0.62, -3.33, -2.97, H('#2f6fb0')); site.solid(-sx + 1.45, -sx + 2.02, -3.4, -2.92);
  [[-X + 0.55, 2.35, 2.6, '#ef7a1a'], [X - 0.75, -1.95, -0.8, '#6fae3a'], [0.1, 0.1, 0.4, '#ef7a1a']].forEach(([x, z, g, c]) => { chair(a, F, x, z, g, H(c), FH); site.post(x, z, 0.26); });

  // ---------------------------------------------------------------- 欄邊的黑色弧形鐵條（一排彎出去的細鐵條、頂上一顆小球）、後面矮欄
  const rib = (x, z, dir) => { const p = [[0, 0], [0.03, 0.5], [0.17, 0.78], [0.44, 0.88]].map(([d, y]) => F.p(x + dir[0] * d, FH + y, z + dir[1] * d)); for (let i = 0; i < 3; i++) rod(a, p[i], p[i + 1], 0.018, 0.018, blk, { seg: 3 }); const e = [x + dir[0] * 0.44, z + dir[1] * 0.44]; bulb(a, F, e[0], FH + 0.88, e[1], 0.035, blkL); };
  for (const q of [-1, 1]) { const m = L > 15 ? 7 : 8; for (let i = 0; i <= m; i++) rib(q * (X - 0.12), -2.2 + 4.6 * i / m, [-q, 0]); rod(a, F.p(q * (X - 0.12), FH + 0.35, -2.2), F.p(q * (X - 0.12), FH + 0.35, 2.4), 0.02, 0.02, blk, { seg: 4 }); }
  { const gap = [[-X + 0.15, -sx - 1.45], [-sx + 2.1, sx - 1.25], [sx + 1.25, X - 0.15]]; for (const [x0, x1] of gap) { if (x1 - x0 < 0.4) continue; const m = Math.round((x1 - x0) / 0.58); for (let i = 0; i <= m; i++) rib(x0 + (x1 - x0) * i / m, BK + 0.12, [0, 1]); rod(a, F.p(x0, FH + 0.35, BK + 0.12), F.p(x1, FH + 0.35, BK + 0.12), 0.02, 0.02, blk, { seg: 4 }); } }

  // ---------------------------------------------------------------- 碰撞、走得上去的高度
  T.end();
  site.seg(-X, BK, X, BK); site.seg(-X, BK, -X, SZ + TR * 2); site.seg(X, BK, X, SZ + TR * 2);
  if (kit.world.addGround) { const base = kit.baseY || 0; kit.world.addGround((x, z, py, st) => { // 平台＋台階：一階一階（st，給腳掌用）或一片斜坡給高度
    const dx = x - F.ax, dz = z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz; if (u < -X || u > X || v < BK || v > SZ + TR * 2 + 0.1) return -1e9;
    const k = (v - SZ) / TR, h = base + (v <= SZ ? FH : st ? (k < 2 ? FH - RI * (1 + Math.floor(k)) : 0) : Math.max(0, Math.min(FH, FH - RI * (k + 0.5)))); return h <= py + 1.3 ? h : -1e9; }); }
}
export const long = (site, kit) => pergola(site, kit, 17);
export default (site, kit) => pergola(site, kit, 13);
