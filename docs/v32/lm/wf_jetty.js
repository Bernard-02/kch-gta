// 河濱公園的碼頭亭（三座一樣的：Penambang 舢舨渡船、遊河船上下船的地方）：蓋在水上的平台，深灰四坡金屬頂、米黃簷板、四根粉紅圓柱（黃環、黑柱腳）。
// 參考：/home/claude/refs/waterfront/wf_jetty_roof_2024.jpg、wf_jetty_east_2024.jpg（近看）、wf_road_2024_jetty.jpg（遠看）、wf_sat_z20_B.jpg（量大小：屋頂 7 × 7 公尺）。
// 原點 = 亭子中心、步道的高度；+z 朝河。平台 x ±4、z −6.8（接岸）～ +4，水面在 y = −1.25。欄杆和舷梯不在這裡（js/riverrail.js）。
import { C, shade, fan, cyl, rod, panel, WHITE } from '../lmkit.js';

// 正方形的四坡金屬板屋頂：簷口半寬 h、簷口高 y、頂比簷口高 rise。ribs 每一面幾條直的凸條；底下是米黃簷板（高 fh）和平的天花
// o：{ ribs, SB 簷板用的容器, fascia, fh, soffit, cap 頂上的小帽子, k }。河邊白塔也用它。
// B 用 tile（屋瓦材質）：貼圖座標固定在一片瓦的正中央，等於素面、又有大片深淺的變化；prop、lwall 的髒污放在深色屋頂上會像石頭
export const plain = (B, pts, col, k) => fan(B, pts, col, k, pts.map(() => [0.0625, 0.9286]));
export function metalHip(B, F, h, y, rise, col, o = {}) {
  const fan = plain;
  const L = Math.hypot(h, rise), rib = shade(col, o.rk ?? 0.72), t = o.t ?? 0.055, w = o.w ?? 0.035, n = o.ribs ?? 7, top = o.top ?? 0; // top：頂端平掉的半寬（上面要放別的東西）
  for (const [dx, dz, k] of [[0, 1, 1], [1, 0, 0.95], [0, -1, 0.88], [-1, 0, 0.95]]) {
    const ex = dz, ez = -dx, ny = h / L * t, nd = rise / L * t, q1 = h - top;
    const P = (s, q, up = 0) => F.p(dx * (h - q + up * nd) + ex * s, y + rise * q / h + up * ny, dz * (h - q + up * nd) + ez * s);
    fan(B, top ? [P(-h, 0), P(h, 0), P(top, q1), P(-top, q1)] : [P(-h, 0), P(h, 0), P(0, h)], col, top ? [k * 0.93, k * 0.93, k * 1.05, k * 1.05] : [k * 0.93, k * 0.93, k * 1.06]);
    for (let i = 0; i < n; i++) {
      const s = -h + (2 * h) * (i + 0.5) / n, e = Math.min(q1, h - Math.abs(s) - 0.02), a = -0.03; if (e < 0.25) continue;
      fan(B, [P(s - w, a, 1), P(s + w, a, 1), P(s + w, e, 1), P(s - w, e, 1)], rib, k * 1.12);
      fan(B, [P(s + w, a), P(s + w, e), P(s + w, e, 1), P(s + w, a, 1)], rib, k * 0.8); fan(B, [P(s - w, e), P(s - w, a), P(s - w, a, 1), P(s - w, e, 1)], rib, k * 0.8);
      fan(B, [P(s - w, a), P(s + w, a), P(s + w, a, 1), P(s - w, a, 1)], rib, k * 0.7);
    }
    tube(B, F.p(dx * h + ex * h, y + 0.01, dz * h + ez * h), F.p(dx * top + ex * top, y + rise * q1 / h + 0.01, dz * top + ez * top), 0.06, 0.05, rib, { seg: 5, k: k * 1.05 });
    if (o.SB) { // 簷板：立著的一圈，外面、下緣、裡面
      const m = h - 0.05, f = o.fascia, b = y - o.fh, th = 0.06, Q = (s, yy, r) => F.p(dx * r + ex * s, yy, dz * r + ez * s);
      fan(o.SB, [Q(-m, b, m), Q(m, b, m), Q(m, y + 0.015, m), Q(-m, y + 0.015, m)], f, k);
      fan(o.SB, [Q(-m, b, m), Q(-m + th, b, m - th), Q(m - th, b, m - th), Q(m, b, m)], f, 0.6);
      fan(o.SB, [Q(m - th, b, m - th), Q(-m + th, b, m - th), Q(-m + th, y, m - th), Q(m - th, y, m - th)], f, 0.55);
      if (o.lip !== false) fan(B, [Q(-h, y, h), Q(-m, y, m), Q(m, y, m), Q(h, y, h)], rib, 0.5); // 屋頂板凸出簷板那 5 公分的底面
    }
  }
  if (o.soffit) { const s = h - 0.11, yy = y - (o.sy ?? 0.1); fan(o.SB, [F.p(-s, yy, -s), F.p(s, yy, -s), F.p(s, yy, s), F.p(-s, yy, s)], o.soffit, 0.62); }
}
export const tube = (B, a, b, r0, r1, col, o) => { const s = B.u.length; rod(B, a, b, r0, r1, col, o); for (let i = s; i < B.u.length; i += 2) { B.u[i] = 0.0625; B.u[i + 1] = 0.9286; } };
// 粉紅圓柱：黑色喇叭形柱腳、黃環、粉紅柱身
export function pinkColumn(B, F, x, z, y0, y1, pal, o = {}) {
  const r = o.r ?? 0.145, s = o.seg ?? 10, f = o.foot ?? 0.42;
  cyl(B, F, x, z, r * 1.75, r * 1.18, y0, y0 + f, pal.black, { seg: s, m: 0, k0: 0.9, k1: 1.15 });
  cyl(B, F, x, z, r * 1.3, r * 1.3, y0 + f, y0 + f + r * 0.62, pal.yellow, { seg: s, m: 0, top: true });
  cyl(B, F, x, z, r, r, y0 + f + r * 0.62, y1, pal.pink, { seg: s, m: 0, k0: 0.96, k1: 1 });
}
// 長椅（鑄鐵架＋木條）：G 的原點在靠背底下，坐的人面朝 +z；len 長、y 地面高。back = false 就沒有靠背
export function bench(B, G, len, y, back = true) {
  const slat = C('#7d5c40'), h = len / 2, r = (a, c) => rod(B, G.p(...a), G.p(...c), 0.024, 0.024, PAL.iron, { seg: 4 });
  for (let i = 0; i < 4; i++) G.box(B, -h, h, y + 0.43, y + 0.47, 0.06 + i * 0.12, 0.16 + i * 0.12, slat, 'fblrtd', 0);
  if (back) for (let i = 0; i < 3; i++) G.box(B, -h, h, y + 0.54 + i * 0.13, y + 0.64 + i * 0.13, -0.05 - i * 0.02, -0.015 - i * 0.02, slat, 'fblrtd', 0);
  for (const x of [-h + 0.2, 0, h - 0.2]) { r([x, y, 0.5], [x, y + 0.42, 0.46]); r([x, y + 0.41, 0.46], [x, y + 0.41, 0.02]); r([x, y, 0.02], [x, y + 0.48, back ? -0.02 : 0.05]); if (back) r([x, y + 0.48, -0.02], [x, y + 0.94, -0.1]); }
}
export const PAL = { roof: C('#464b51'), cream: shade(C('#eadfb4'), 1.3), pink: shade(C('#dc9c97'), 1.25), yellow: shade(C('#e2b32a'), 1.2), black: C('#2b2b2d'), iron: C('#26282b'), soffit: shade(C('#cdbf9a'), 1.2) };

const signs = new WeakMap(); // 三座共用同一塊牌子的圖
const signUV = (kit) => {
  if (!signs.has(kit)) signs.set(kit, kit.art(260, 176, (g, w, h) => {
    g.fillStyle = '#17405a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e9e2cb'; g.lineWidth = 4; g.strokeRect(7, 7, w - 14, h - 14);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f7f3e6'; g.font = '700 54px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('PENAMBANG', w / 2, 44, w - 36);
    g.fillStyle = '#f2c23c'; g.font = '700 36px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('SAMPAN RIDE', w / 2, h - 28, w - 60);
    g.fillStyle = '#e9e2cb'; g.beginPath(); g.moveTo(70, 100); g.quadraticCurveTo(130, 126, 194, 98); g.quadraticCurveTo(178, 118, 160, 119); g.lineTo(100, 119); g.quadraticCurveTo(80, 116, 70, 100); g.fill(); // 舢舨的剪影：船身、頂棚、撐篙
    g.beginPath(); g.moveTo(98, 88); g.quadraticCurveTo(130, 72, 162, 88); g.lineTo(162, 92); g.lineTo(98, 92); g.fill(); for (const x of [103, 129, 155]) g.fillRect(x, 90, 3, 20);
    g.strokeStyle = '#7fb3c8'; g.lineWidth = 3; g.beginPath(); for (let x = 28; x <= w - 28; x += 4) { const y = 128 + Math.sin(x / 9) * 3; x === 28 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
  }));
  return signs.get(kit);
};

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop'), n = site.N('prop'), np = site.N('lwall');
  const used = [P, np].map((B) => [B, B.u.length]);
  const conc = shade(C('#a9a59b'), 1.3), wood = C('#523e31'), pile = shade(C('#8f8b81'), 1.15);
  const X = 4, Z0 = -6.8, Z1 = 4, Y = 0.02, E = 0.32;
  const rnd = (i, j) => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

  // ---- 平台：四周一圈混凝土邊，中間一塊一塊深褐木板（橫的，接頭錯開）
  const flat = (B, x0, x1, z0, z1, y, c, k) => fan(B, [F.p(x0, y, z1), F.p(x1, y, z1), F.p(x1, y, z0), F.p(x0, y, z0)], c, k);
  flat(P, -X, X, Z1 - E, Z1, Y, conc, 1); flat(P, -X, X, Z0, Z0 + E, Y, conc, 1); flat(P, -X, -X + E, Z0 + E, Z1 - E, Y, conc, 0.98); flat(P, X - E, X, Z0 + E, Z1 - E, Y, conc, 0.98);
  const N = 44, W = (Z1 - Z0 - E * 2) / N, xi = X - E;
  flat(Q, -xi, xi, Z0 + E, Z1 - E, Y - 0.014, C('#15100d'), 1);                      // 板子中間的縫
  for (let i = 0; i < N; i++) {
    const z = Z0 + E + W * i, cut = [-xi, -xi + 2 * xi * (0.22 + 0.16 * rnd(i, 1) + (i % 3) * 0.13), xi];
    for (let j = 0; j < 2; j++) flat(Q, cut[j] + 0.006, cut[j + 1] - 0.006, z + 0.009, z + W - 0.009, Y, wood, 0.95 + 0.45 * (rnd(i, j + 5) - 0.5));
  }
  // 底下：一圈邊樑、橫樑、圓樁（伸進水裡）
  F.box(P, -X, X, -0.5, Y, Z0, Z1, conc, 'fblr', 3, 0.9); fan(P, [F.p(-X, -0.5, Z0), F.p(X, -0.5, Z0), F.p(X, -0.5, Z1), F.p(-X, -0.5, Z1)], conc, 0.45);
  F.box(P, -X - 0.05, X + 0.05, -0.12, Y - 0.004, Z1 - 0.1, Z1 + 0.07, conc, 'flrtd', 3, 1.05);
  for (const z of [-5.4, -2.2, 0.9, 3.2]) {
    F.box(P, -X + 0.25, X - 0.25, -0.86, -0.5, z - 0.22, z + 0.22, pile, 'fblrd', 3, 0.85);
    for (const x of [-3.2, 0, 3.2]) { cyl(P, F, x, z, 0.23, 0.23, -3, -0.86, pile, { seg: 8, m: 0, k0: 0.55, k1: 0.95 }); cyl(np, F, x, z, 0.245, 0.245, -1.5, -1.02, C('#4d4c3a'), { seg: 8, m: 0 }); } // 水線上一圈深色的水漬
  }
  for (const x of [-3.3, -1.1, 1.1, 3.3]) F.box(Q, x - 0.11, x + 0.11, -2.0, -0.06, Z1 + 0.07, Z1 + 0.27, C('#3c3029'), 'flrt', 0); // 靠船的木護舷
  for (const x of [-2.2, 2.2]) { cyl(n, F, x, Z1 - 0.2, 0.07, 0.07, Y, 0.2, PAL.iron, { seg: 6, m: 0 }); F.box(n, x - 0.2, x + 0.2, 0.2, 0.27, Z1 - 0.26, Z1 - 0.14, PAL.iron, 'fblrt', 0); } // 繫船的羊角

  // ---- 亭子
  const H = 3.55, EY = 3.12, CX = 2.3;
  metalHip(T, F, H, EY, 2.05, PAL.roof, { ribs: 7, SB: P, fascia: PAL.cream, fh: 0.34, soffit: PAL.soffit, sy: 0.12 });
  { const y = EY + 2.05, r = 0.3, c = shade(PAL.roof, 0.9); for (const [a, b] of [[[-1, 1], [1, 1]], [[1, 1], [1, -1]], [[1, -1], [-1, -1]], [[-1, -1], [-1, 1]]]) { plain(T, [F.p(a[0] * r, y - 0.13, a[1] * r), F.p(b[0] * r, y - 0.13, b[1] * r), F.p(0, y + 0.12, 0)], c, 1.05); plain(T, [F.p(a[0] * r, y - 0.2, a[1] * r), F.p(b[0] * r, y - 0.2, b[1] * r), F.p(b[0] * r, y - 0.13, b[1] * r), F.p(a[0] * r, y - 0.13, a[1] * r)], c, 0.7); } }
  for (const x of [-CX, CX]) for (const z of [-CX, CX]) {
    F.box(np, x - 0.36, x + 0.36, Y, Y + 0.05, z - 0.36, z + 0.36, conc, 'fblrt', 3, 0.95);
    pinkColumn(P, F, x, z, Y + 0.05, EY - 0.3, PAL); F.box(np, x - 0.2, x + 0.2, EY - 0.38, EY - 0.3, z - 0.2, z + 0.2, PAL.cream, 'fblrd', 0, 0.9);
    site.post(x, z, 0.24);
  }
  for (const s of [-1, 1]) { // 柱頂的大樑
    F.box(P, -CX - 0.9, CX + 0.9, EY - 0.3, EY - 0.12, s * CX - 0.1, s * CX + 0.1, PAL.cream, 'fblrd', 0, 0.82); F.box(P, s * CX - 0.1, s * CX + 0.1, EY - 0.29, EY - 0.12, -CX - 0.9, CX + 0.9, PAL.cream, 'fblrd', 0, 0.82);
    rod(np, F.p(s * CX, EY - 0.14, s * CX), F.p(0, EY - 0.14, 0), 0.05, 0.05, PAL.cream, { seg: 4, k: 0.7 }); rod(np, F.p(s * CX, EY - 0.14, -s * CX), F.p(0, EY - 0.14, 0), 0.05, 0.05, PAL.cream, { seg: 4, k: 0.7 });
  }
  cyl(n, F, 0, 0, 0.2, 0.16, EY - 0.24, EY - 0.12, shade(WHITE, 1.4), { seg: 8, m: 0, bottom: true }); // 天花的燈

  // ---- 兩張長椅：靠背朝外、面朝裡
  for (const s of [-1, 1]) { bench(n, site.sub(s * 2.35, 0, s > 0 ? 3 : 1), 2.7, Y); site.solid(s * 2.1 - 0.35, s * 2.1 + 0.35, -1.38, 1.38, -0.5, 1.4); }

  // ---- 航線告示牌：從岸上走過來的左手邊，兩面都有字
  { const x0 = 2.05, x1 = 3.35, z = -3.5, uv = signUV(kit), S = site.K('lsign'), G = site.sub((x0 + x1) / 2, z, 2), G2 = site.sub((x0 + x1) / 2, z, 0), hw = 0.65;
    for (const s of [-1, 1]) { rod(Q, F.p((x0 + x1) / 2 + s * (hw + 0.04), Y, z), F.p((x0 + x1) / 2 + s * (hw + 0.04), 2.2, z), 0.04, 0.04, PAL.iron, { seg: 6 }); cyl(n, F, (x0 + x1) / 2 + s * (hw + 0.04), z, 0.1, 0.05, Y, 0.16, PAL.iron, { seg: 6, m: 0 }); }
    F.box(Q, x0, x1, 1.12, 2.0, z - 0.03, z + 0.03, PAL.iron, 'fblrtd', 0); for (const g of [G, G2]) panel(S, g, -hw + 0.03, hw - 0.03, 1.15, 1.97, 0.045, uv, WHITE, 1.15);
    F.box(n, x0 - 0.1, x1 + 0.1, 2.08, 2.13, z - 0.14, z + 0.14, PAL.roof, 'fblrtd', 0);
    site.seg(x0 - 0.05, z, x1 + 0.05, z); }

  // ---- 走得上去的平台
  if (kit.world.addGround) { const y = (kit.baseY || 0) + Y; kit.world.addGround((x, z, py) => { const dx = x - F.ax, dz = z - F.az, u = dx * F.tx + dz * F.tz, v = dx * F.nx + dz * F.nz; return u > -X && u < X && v > Z0 && v < Z1 && y <= py + 1.3 ? y : -1e9; }); }
  for (const [B, k0] of used) for (let k = k0; k < B.u.length; k++) B.u[k] *= 0.0008;
}
