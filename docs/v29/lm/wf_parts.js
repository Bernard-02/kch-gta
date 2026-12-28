// 河濱檔口共用的小零件（wf_kiosk_drinks / wf_kiosk_maroon / wf_tent / wf_pergola / wf_kiosk_green / wf_table 都用它）。
// 顏色都丟進 lwall（貼圖座標收成一個點 = 乾淨的純色）和 lsign（一張自己畫的小圖：零食包、圖案小卡、彩旗、盾牌、T 恤圖案；沒有字、沒有商標），
// 所以每個檔口只用到兩種材質。永遠畫的放 A / S，95 公尺內才畫的放 a / s。
// 每個函數的座標：x 往右、y 向上、z 朝顧客那一面；(B, F, …) B 是容器、F 是座標系。
import { C, shade, fan, cyl, rod, lathe, Frame, WHITE } from '../lmkit.js';
const TAU = Math.PI * 2;
export const H = (hex, k = 1.45) => shade(C(hex), k);           // 純色（lwall 的灰泥貼圖本身偏灰，要提亮）
export const rnd = (a, b = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + 1.7) * 43758.5453; return s - Math.floor(s); };
export const LAMP = { r: 4.4, g: 4.3, b: 3.9 };               // 亮著的燈
export const INK = H('#1d1d21');

export function begin(site, kit) {
  const T = { site, kit, F: site.F, A: site.K('lwall'), a: site.N('lwall'), S: site.K('lsign'), s: site.N('lsign'), art: sheet(kit) };
  const from = [T.A, T.a].map((B) => B.u.length);
  T.end = () => [T.A, T.a].forEach((B, i) => { for (let k = from[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
  return T;
}
// 轉一個角度的子座標（ang 弧度：正的 = 正面轉向右邊）
export const turn = (F, x, z, ang = 0) => {
  const p = F.p(x, 0, z), c = Math.cos(ang), s = Math.sin(ang);
  return new Frame(p[0], p[2], F.tx * c - F.nx * s, F.tz * c - F.nz * s, F.nx * c + F.tx * s, F.nz * c + F.tz * s);
};

// ---------------------------------------------------------------- 布和板子
// 平滑的一張面：rows[j][i] 是世界座標的點（從外面看 i 往右、j 往上）。flip = 朝裡的那一面
export function skin(B, rows, col, ks = () => 1, flip = false) {
  const J = rows.length, I = rows[0].length, N = rows.map((r) => r.map(() => [0, 0, 0])), idx = [];
  const tri = (a, b, c) => {
    const p = rows[a[0]][a[1]], q = rows[b[0]][b[1]], r = rows[c[0]][c[1]], u = [0, 1, 2].map((k) => q[k] - p[k]), v = [0, 1, 2].map((k) => r[k] - p[k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    if (Math.hypot(...m) < 1e-7) return;
    for (const [y, x] of [a, b, c]) for (let k = 0; k < 3; k++) N[y][x][k] += m[k];
    idx.push([a, b, c].map(([y, x]) => y * I + x));
  };
  for (let j = 0; j < J - 1; j++) for (let i = 0; i < I - 1; i++) { tri([j, i], [j, i + 1], [j + 1, i + 1]); tri([j, i], [j + 1, i + 1], [j + 1, i]); }
  const s = B.p.length / 3, g = flip ? -1 : 1;
  rows.forEach((r, j) => r.forEach((p, i) => { const q = N[j][i], l = Math.hypot(...q) || 1, k = ks(i, j); B.p.push(...p); B.n.push(g * q[0] / l, g * q[1] / l, g * q[2] / l); B.c.push(col.r * k, col.g * k, col.b * k); B.u.push(0, 0); }));
  for (const [a, b, c] of idx) B.i.push(s + a, s + (flip ? c : b), s + (flip ? b : c));
}
// 帆布頂：長方形的簷口往上收到一點（rx = 0）或一小段屋脊（rx = 半長）。prof：高度曲線（越凹越像尖頂帳篷）。四邊各一張，稜線是利的
// o：{ x0, x1, z0, z1, y 簷口, top 頂, rx, cols, rows, col, inn 底面顏色, prof, sag 每一面中間往下垂多少, seam 接縫的明暗 }
export function canvasRoof(B, F, o) {
  const { x0, x1, z0, z1, y, top, rx = 0, cols = 4, rows = 3, col, inn = shade(o.col, 0.72), prof = (t) => t, sag = 0, seam = 0.06 } = o, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2;
  [[x0, z1, x1, z1, 1], [x1, z1, x1, z0, 0.95], [x1, z0, x0, z0, 0.9], [x0, z0, x0, z1, 0.95]].forEach(([ax, az, bx, bz, kk]) => {
    const R = Array.from({ length: rows + 1 }, (_, j) => Array.from({ length: cols + 1 }, (_, i) => {
      const t = j / rows, s = i / cols, px = ax + (bx - ax) * s, pz = az + (bz - az) * s, qx = xc + Math.max(-rx, Math.min(rx, px - xc));
      return F.p(px + (qx - px) * t, y + (top - y) * prof(t) - sag * Math.sin(Math.PI * s) * Math.sin(Math.PI * Math.min(1, t * 0.9 + 0.1)), pz + (zc - pz) * t);
    }));
    const ks = (i, j) => kk * (i % 2 ? 1 + seam : 1 - seam) * (0.95 + 0.07 * j / rows);
    skin(B, R, col, ks); if (inn) skin(B, R, inn, ks, true);
  });
}
// 沿著一條線垂下來的布邊（雙面）。pts：世界座標的上緣（從外面看左到右）；d 垂多長；wave > 0 = 每一段中間多垂一點（荷葉邊）
export function hem(B, pts, d, col, o = {}) {
  const w = o.wave || 0, k = o.k ?? 1;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], c = o.cols ? o.cols[i % o.cols.length] : col, q = [[a[0], a[1] - d, a[2]], ...(w ? [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - d - w, (a[2] + b[2]) / 2]] : []), [b[0], b[1] - d, b[2]], b, a];
    fan(B, q, c, k * (i % 2 ? 0.95 : 1.03)); fan(B, q.slice().reverse(), c, k * 0.7);
  }
}
export const line = (F, a, b, n) => Array.from({ length: n + 1 }, (_, i) => F.p(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, a[2] + (b[2] - a[2]) * i / n));
// 斜的薄板（四個局部座標的角，上面看逆時針），有厚度
export function slab(B, F, q, t, col, under = shade(col, 0.6)) {
  const u = q.map((p) => F.p(...p)), l = q.map((p) => F.p(p[0], p[1] - t, p[2]));
  fan(B, u, col); fan(B, l.slice().reverse(), under);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fan(B, [l[i], l[j], u[j], u[i]], col, 0.85); }
}
// 雙面的圖案卡（貼 lsign）：x0..x1、y0..y1，立在 z；朝前朝後都看得到
export function card(s, F, x0, x1, y0, y1, z, uv, k = 1.25, back = true) {
  F.face(s, x0, x1, y0, y1, z, uv, WHITE, [k, k, k, k]);
  if (back) s.quad(F.p(x1, y0, z - 0.012), F.p(x0, y0, z - 0.012), F.p(x0, y1, z - 0.012), F.p(x1, y1, z - 0.012), [uv[2], uv[1], uv[0], uv[3]], WHITE, [k * 0.8, k * 0.8, k * 0.8, k * 0.8]);
}

// ---------------------------------------------------------------- 吃的、喝的
// 一包零食：中間鼓起來的枕頭形，正面貼 art.pk[i]。(x, y) 是底邊中心
export function packet(s, F, x, y, z, w, h, uv, o = {}) {
  const d = o.d ?? 0.028, l = o.lean || 0, k = o.k ?? 1.3, P = (a, b, c) => F.p(x + a, y + b, z + c - l * b / h), q = [P(-w / 2, 0, 0), P(w / 2, 0, 0), P(w / 2, h, 0), P(-w / 2, h, 0)], m = P(0, h / 2, d), t = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]], c = [(uv[0] + uv[2]) / 2, (uv[1] + uv[3]) / 2];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fan(s, [q[i], q[j], m], WHITE, [k * 0.86, k * 0.92, k * 1.05], [t[i], t[j], c]); }
  if (o.back !== false) fan(s, [q[1], q[0], q[3], q[2]], WHITE, k * 0.7, [t[0], t[1], t[2], t[3]]);
}
export function bottle(B, F, x, y, z, r, h, col, cap, seg = 5) {
  cyl(B, F, x, z, r, r, y, y + h * 0.62, col, { seg, m: 0, k0: 0.85 }); cyl(B, F, x, z, r, r * 0.38, y + h * 0.62, y + h * 0.86, col, { seg, m: 0, k1: 1.15 });
  cyl(B, F, x, z, r * 0.45, r * 0.45, y + h * 0.86, y + h, cap, { seg: 4, m: 0, top: true });
}
export const can = (B, F, x, y, z, r, h, col, top = H('#c9cdd0'), seg = 6) => { cyl(B, F, x, z, r, r, y, y + h, col, { seg, m: 0, k0: 0.85 }); fan(B, Array.from({ length: seg }, (_, i) => { const a = -TAU * i / seg; return F.p(x + Math.cos(a) * r, y + h, z + Math.sin(a) * r); }), top); };
export function jar(B, F, x, y, z, r, h, food, lid) { // 罐裝餅乾：下面是餅乾色、上面一截透明的淺色、彩色蓋子
  cyl(B, F, x, z, r, r, y, y + h * 0.7, food, { seg: 6, m: 0, k0: 0.82 }); cyl(B, F, x, z, r, r * 0.94, y + h * 0.7, y + h * 0.84, H('#e6dfcf'), { seg: 6, m: 0 }); can(B, F, x, y + h * 0.84, z, r * 1.04, h * 0.16, lid, lid);
}
export const stack = (B, F, x, y, z, r, h, col) => { cyl(B, F, x, z, r * 0.8, r, y, y + h, col, { seg: 6, m: 0, k0: 0.88 }); can(B, F, x, y + h, z, r * 1.06, 0.012, col, shade(col, 0.78)); }; // 一疊杯子
// 竹籃＋一堆炸物
export function basket(B, F, x, y, z, r, h, food, seed = 1, o = {}) {
  const seg = o.seg || 9, w = o.col || H('#b98c4e'), P = (a, rr, yy) => F.p(x + Math.cos(a) * rr, yy, z + Math.sin(a) * rr);
  cyl(B, F, x, z, r * 0.7, r, y, y + h, w, { seg, m: 0, k0: 0.7, k1: 1.05 }); cyl(B, F, x, z, r * 1.05, r * 1.05, y + h, y + h + 0.022, shade(w, 1.15), { seg, m: 0 });
  const top = y + h + (o.heap ?? r * 0.45), ring = [[r * 1.04, y + h + 0.02], [r * 0.66, y + h + (top - y - h) * 0.7]].map(([rr, yy], j) => Array.from({ length: seg }, (_, i) => P(-TAU * i / seg, rr * (j ? 0.85 + 0.3 * rnd(i + seed, 3) : 1), yy + (j ? 0.03 * (rnd(i, seed) - 0.5) : 0)))), tip = F.p(x, top, z);
  for (let i = 0; i < seg; i++) { const j = (i + 1) % seg, k = 0.85 + 0.35 * rnd(i, seed + 5); fan(B, [ring[0][i], ring[0][j], ring[1][j], ring[1][i]], food, k); fan(B, [ring[1][i], ring[1][j], tip], food, k * 1.08); }
  for (let i = 0; i < (o.bits ?? 5); i++) { // 上面幾片立起來的
    const a = i * 2.4 + seed, rr = r * (0.2 + 0.5 * rnd(i, seed)), G = turn(F, x + Math.cos(a) * rr, z + Math.sin(a) * rr, a * 1.7), yy = top - 0.05 - 0.25 * (rr / r) * (top - y - h), e = r * 0.24;
    G.box(B, -e, e, yy, yy + e * 0.9, -e * 0.5, e * 0.5, o.bit || shade(food, 1.18), 'fblrt', 0);
  }
}
// 一盤東西（圓盤＋一小堆）
export const plate = (B, F, x, y, z, r, col, food, hh = 0.05) => { cyl(B, F, x, z, r * 0.7, r, y, y + 0.02, col, { seg: 7, m: 0 }); can(B, F, x, y + 0.008, z, r * 0.97, 0.01, col, col, 7); if (food) cyl(B, F, x, z, r * 0.68, r * 0.25, y + 0.018, y + 0.018 + hh, food, { seg: 6, m: 0, top: true }); };
export function tub(B, F, x, y, z, r, h, col, lid) { // 塑膠桶
  cyl(B, F, x, z, r * 0.86, r, y, y + h, col, { seg: 8, m: 0, k0: 0.8 }); can(B, F, x, y + h, z, r * 1.07, 0.03, lid || shade(col, 1.15), lid || shade(col, 0.5), 8);
}

// ---------------------------------------------------------------- 家具、雜物
export const wheel = (B, F, x, y, z, r, w = 0.05, col = INK) => { // 小輪子（軸沿 x）
  rod(B, F.p(x - w / 2, y, z), F.p(x + w / 2, y, z), r, r, col, { seg: 8 });
  for (const s of [-1, 1]) fan(B, Array.from({ length: 8 }, (_, i) => { const a = -s * TAU * i / 8; return F.p(x + s * w / 2, y + Math.sin(a) * r, z + Math.cos(a) * r); }), H('#8a8d90'));
};
export function chair(B, F, x, z, ang, col, y0 = 0) { // 一體成形的塑膠椅（y0：地板高度）
  const G = turn(F, x, z, ang), w = 0.22, sh = y0 + 0.43;
  G.box(B, -w, w, sh, sh + 0.03, -0.2, 0.22, col, 'fblrtd', 0);
  const R = [[-0.2, sh + 0.02], [-0.25, sh + 0.2], [-0.3, sh + 0.42]].map(([z0, y], j) => [-1, -0.4, 0.4, 1].map((s) => G.p(s * (w - (j === 2 ? 0.03 : 0)), y + (j === 2 && Math.abs(s) < 1 ? 0.03 : 0), z0 + (Math.abs(s) === 1 ? 0.05 : 0))));
  skin(B, R, col, () => 1); skin(B, R, col, () => 0.75, true);
  for (const s of [-1, 1]) { rod(B, G.p(s * (w + 0.03), y0, 0.22), G.p(s * (w - 0.03), sh, 0.18), 0.024, 0.03, col, { seg: 3 }); rod(B, G.p(s * (w + 0.03), y0, -0.27), G.p(s * (w - 0.03), sh, -0.17), 0.024, 0.03, col, { seg: 3 }); }
}
export function stool(B, F, x, z, r, h, col, leg = col, seg = 8) { cyl(B, F, x, z, 0.035, 0.035, 0, h - 0.05, leg, { seg: 5, m: 0 }); can(B, F, x, h - 0.05, z, r, 0.05, col, shade(col, 1.12), seg); }
export function foldTable(B, F, x0, x1, z0, z1, h, col, leg = H('#9aa0a4')) {
  F.box(B, x0, x1, h - 0.045, h, z0, z1, col, 'fblrtd', 0);
  for (const x of [x0 + 0.12, x1 - 0.12]) { for (const z of [z0 + 0.08, z1 - 0.08]) rod(B, F.p(x, 0, z), F.p(x, h - 0.04, z), 0.016, 0.016, leg, { seg: 4 }); rod(B, F.p(x, 0.22, z0 + 0.08), F.p(x, 0.22, z1 - 0.08), 0.012, 0.012, leg, { seg: 3 }); }
}
export function crate(B, F, x0, x1, y0, y1, z0, z1, col, fill = shade(col, 0.4)) { // 塑膠籃：四面有條縫
  F.box(B, x0, x1, y0, y1, z0, z1, col, 'fblr', 0); F.box(B, x0 + 0.02, x1 - 0.02, y0, y1 - 0.012, z0 + 0.02, z1 - 0.02, fill, 't', 0);
  const d = shade(col, 0.45), hh = (y1 - y0) / 4; for (const y of [y0 + hh * 0.7, y0 + hh * 1.9]) { F.box(B, x0 + 0.05, x1 - 0.05, y, y + hh * 0.7, z0 - 0.012, z1 + 0.012, d, 'fb', 0); F.box(B, x0 - 0.012, x1 + 0.012, y, y + hh * 0.7, z0 + 0.05, z1 - 0.05, d, 'lr', 0); }
}
export function gas(B, F, x, z, col, k = 1) { // 瓦斯桶
  lathe(B, F, x, z, [[0.13 * k, 0], [0.15 * k, 0.05], [0.15 * k, 0.42 * k], [0.1 * k, 0.52 * k], [0.03, 0.55 * k]], col, { seg: 8, k: (j) => [0.7, 0.9, 1.05, 1.1, 0.9][j] });
  cyl(B, F, x, z, 0.085 * k, 0.085 * k, 0.52 * k, 0.64 * k, shade(col, 0.85), { seg: 6, m: 0 }); rod(B, F.p(x, 0.53 * k, z), F.p(x, 0.62 * k, z), 0.025, 0.02, H('#b9a35a'), { seg: 4 });
}
export function bulb(B, F, x, y, z, r, col = LAMP) { // 燈泡（八面體）
  const t = F.p(x, y + r, z), b = F.p(x, y - r * 1.15, z), q = [0, 1, 2, 3].map((i) => F.p(x + Math.sin(i * Math.PI / 2) * r, y, z + Math.cos(i * Math.PI / 2) * r));
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fan(B, [q[i], q[j], t], col, 0.95); fan(B, [q[j], q[i], b], col, 1.05); }
}
// 垂著的電線（回傳每一段的點，局部座標），n 段、中間垂 sag
export function wire(B, F, a, b, n, sag, r, col = INK) {
  const p = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; });
  if (r) for (let i = 0; i < n; i++) rod(B, F.p(...p[i]), F.p(...p[i + 1]), r, r, col, { seg: 3 });
  return p;
}
// 三角彩旗：沿著 p（局部座標的點）一格一面，雙面。uvs：旗面圖案
export function bunting(s, F, p, w, h, uvs, k = 1.35) {
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, f = Math.min(1, w / L) / 2, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], u = uvs[i % uvs.length], e = 0.05 * Math.sin(i * 2.1);
    const l = F.p(m[0] - (b[0] - a[0]) * f, m[1], m[2] - (b[2] - a[2]) * f), r = F.p(m[0] + (b[0] - a[0]) * f, m[1], m[2] + (b[2] - a[2]) * f), t = F.p(m[0], m[1] - h, m[2] + e), uv = [[u[0], u[3]], [u[2], u[3]], [(u[0] + u[2]) / 2, u[1]]];
    fan(s, [t, r, l], WHITE, k, [uv[2], uv[1], uv[0]]); fan(s, [t, l, r], WHITE, k * 0.85, [uv[2], uv[0], uv[1]]);
  }
}
// 人字立牌（兩片斜靠著的板子，圖在 lsign）
export function aboard(B, s, F, x, z, ang, w, h, uv, frame, uvBack = uv) {
  const G = turn(F, x, z, ang), d = h * 0.2;
  for (const q of [1, -1]) {
    const P = (a, y, o = 0) => G.p(a * q, y, q * (d * (1 - y / h) + 0.012 + o)), t = 0.05, u = q > 0 ? uv : uvBack;
    fan(B, [P(-w / 2, 0.05), P(w / 2, 0.05), P(w / 2, h), P(-w / 2, h)], frame); fan(B, [P(w / 2, 0.05, -0.02), P(-w / 2, 0.05, -0.02), P(-w / 2, h, -0.02), P(w / 2, h, -0.02)], frame, 0.6);
    fan(s, [P(-w / 2 + t, 0.2, 0.012), P(w / 2 - t, 0.2, 0.012), P(w / 2 - t, h - t, 0.012), P(-w / 2 + t, h - t, 0.012)], WHITE, 1.3, [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]]);
  }
}

// ---------------------------------------------------------------- 一張小圖集（自己畫的，8 × 4 格、每格 64 像素），所有檔口共用一塊
const sheets = new WeakMap();
function sheet(kit) {
  if (!sheets.has(kit)) sheets.set(kit, kit.art(512, 256, draw));
  const [u0, v0, u1, v1] = sheets.get(kit), at = (c, r, w = 1, h = 1) => [u0 + (u1 - u0) * (c * 64 + 1.5) / 512, v1 - (v1 - v0) * ((r + h) * 64 - 1.5) / 256, u0 + (u1 - u0) * ((c + w) * 64 - 1.5) / 512, v1 - (v1 - v0) * (r * 64 + 1.5) / 256];
  return {
    pk: [0, 1, 2, 3, 4, 5, 6, 7].map((i) => at(i, 0)),
    nasi: at(0, 1), corn: at(1, 1), cone: at(2, 1), cup: at(3, 1), satay: at(4, 1), bowl: at(5, 1), bubble: at(6, 1), fry: at(7, 1),
    shield: [at(0, 2, 1, 2), at(1, 2, 1, 2)], batik: at(2, 2), weave: at(3, 2), tee: [at(4, 2), at(5, 2)], poster: at(6, 2, 2, 1),
    flag: [at(2, 3), at(3, 3)], board: at(4, 3, 2, 1), beads: at(6, 3), menu: at(7, 3),
  };
}
function draw(g) {
  const cell = (c, r, w, h, f) => { g.save(); g.translate(c * 64, r * 64); g.beginPath(); g.rect(0, 0, w * 64, h * 64); g.clip(); f(); g.restore(); };
  const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, O = (c, x, y, a, b = a, t = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t, 0, 7); g.fill(); };
  const Y = (c, ...p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const L = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  // 第一排：八種零食包
  const chip = (x, y, t) => { O('#c98a1e', x, y + 1, 9, 6, t); O('#f3c443', x, y, 8, 5, t); }, prawn = (x, y) => { g.strokeStyle = '#d9572b'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 9, 0.6, 5); g.stroke(); g.strokeStyle = '#f39a63'; g.lineWidth = 2; for (let a = 1; a < 5; a += 0.8) { g.beginPath(); g.moveTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.lineTo(x + Math.cos(a) * 12, y + Math.sin(a) * 12); g.stroke(); } };
  [['#d8281f', '#ffd23c', 0], ['#f2b81d', '#d8362a', 1], ['#2e9b48', '#f6e25a', 2], ['#1f63b5', '#ffffff', 0], ['#ef7a1a', '#fff0b8', 3], ['#7b3fa0', '#ffc7e6', 4], ['#e2487f', '#fff', 1], ['#20262e', '#e9b72c', 3]].forEach(([bg, hi, kind], i) => cell(i, 0, 1, 1, () => {
    R(bg, 0, 0, 64, 64); g.globalAlpha = 0.25; Y('#fff', [0, 0], [26, 0], [8, 64], [0, 64]); g.globalAlpha = 0.3; R('#000', 54, 0, 10, 64); g.globalAlpha = 1;
    Y(hi, [0, 40], [64, 26], [64, 40], [0, 54]); O('#ffffff', 32, 36, 19, 15); O(hi, 32, 36, 17, 13);
    if (kind === 0) { chip(25, 34, 0.4); chip(38, 32, -0.3); chip(32, 42, 0.1); } else if (kind === 1) { prawn(30, 36); } else if (kind === 2) for (const [x, y] of [[24, 36], [32, 32], [40, 36], [28, 43], [37, 43]]) { O('#23702f', x, y, 5); O('#7ccc52', x - 1, y - 1, 3.4); }
    else if (kind === 3) { for (const x of [20, 27, 34, 41]) { L('#9c5a18', 6, [x, 44], [x + 5, 27]); L('#e8a13c', 3, [x, 44], [x + 5, 27]); } } else { O('#8a4b22', 32, 37, 11); O('#fff3', 29, 33, 4); for (const [x, y] of [[28, 38], [35, 34], [36, 42]]) O('#3c1d0d', x, y, 2); }
    R(hi, 12, 10, 40, 7); R(bg, 17, 12, 30, 3); // 名稱的位置只畫一條色帶
    for (const y of [0, 59]) { R('#d9dde0', 0, y, 64, 5); for (let x = 0; x < 64; x += 4) R('#9aa0a5', x, y, 1.5, 5); }
  }));
  // 第二排：圖案小卡（吃的）
  const bgc = (a, b) => { R(a, 0, 0, 64, 64); g.strokeStyle = b; g.lineWidth = 3; g.strokeRect(3, 3, 58, 58); };
  cell(0, 1, 1, 1, () => { bgc('#2f8b46', '#f6e58a'); O('#e9efe6', 32, 35, 25, 20); O('#3c9a3f', 32, 35, 22, 17); O('#fdfbf3', 27, 32, 12, 10); O('#c23a1c', 42, 34, 7, 6); O('#fff', 37, 45, 6, 5); O('#f4b41f', 37, 45, 3); for (const x of [18, 23]) O('#8fcf6a', x, 44, 4, 3); });
  cell(1, 1, 1, 1, () => { bgc('#f7d23a', '#d8472b'); Y('#e6e9ea', [18, 34], [46, 34], [41, 58], [23, 58]); Y('#d8472b', [19, 40], [45, 40], [43.5, 47], [20.5, 47]); for (let i = 0; i < 16; i++) O(i % 3 ? '#f4a91a' : '#ffe06a', 20 + (i % 6) * 4.8, 32 - Math.floor(i / 6) * 5 - (i % 2), 3.6); O('#58a63c', 14, 22, 4, 12, 0.5); });
  cell(2, 1, 1, 1, () => { bgc('#fbe3ea', '#d9468c'); Y('#c98645', [20, 36], [44, 36], [32, 61]); L('#8f5a26', 1.5, [25, 38], [34, 56]); L('#8f5a26', 1.5, [39, 38], [30, 56]); O('#fffaf0', 32, 33, 14, 7); O('#fffaf0', 32, 25, 11, 6); O('#fffaf0', 32, 17, 7, 5); Y('#fffaf0', [28, 15], [36, 15], [33, 7]); L('#7a3d14', 3, [22, 30], [30, 24], [38, 28], [44, 33]); L('#7a3d14', 2.5, [27, 19], [33, 15], [37, 20]); });
  cell(3, 1, 1, 1, () => { bgc('#bfe6ee', '#1f7fa8'); L('#d8362a', 3, [36, 24], [42, 6]); Y('#fff', [17, 20], [47, 20], [42, 58], [22, 58]); Y('#e8852b', [19, 28], [45, 28], [41, 55], [23, 55]); Y('#c46a1c', [21, 42], [43, 42], [41, 55], [23, 55]); R('#fff', 14, 17, 36, 5); for (const [x, y] of [[26, 34], [35, 38], [30, 47]]) { R('#ffd49a', x, y, 6, 6); } });
  cell(4, 1, 1, 1, () => { bgc('#8e2f1d', '#f0b63a'); for (let i = 0; i < 5; i++) { const y = 15 + i * 7; L('#e6cf9a', 2, [8, y + 9], [58, y - 2]); for (let k = 0; k < 4; k++) { O('#5a2a12', 28 + k * 7, y + 4 - k * 1.55, 4.5, 4); O('#b96a2a', 27.5 + k * 7, y + 3 - k * 1.55, 3, 2.4); } } O('#f3efe2', 17, 51, 10, 7); O('#a85a1c', 17, 50, 8, 5); });
  cell(5, 1, 1, 1, () => { bgc('#fff1c9', '#c9372c'); Y('#3f7fc0', [10, 36], [54, 36], [44, 56], [20, 56]); Y('#fdfdfb', [12, 36], [52, 36], [40, 14], [30, 11], [20, 20]); O('#d43c55', 24, 24, 5); O('#4aa84c', 40, 27, 5); O('#7a3d14', 33, 17, 5); O('#f4c22c', 32, 31, 5); });
  cell(6, 1, 1, 1, () => { bgc('#6a3fb0', '#ffd84a'); for (const [x, y, r, c] of [[20, 22, 11, '#8fe3f5'], [42, 17, 7, '#ffa8dc'], [44, 40, 12, '#b9f59a'], [20, 46, 8, '#ffe27a']]) { O(c, x, y, r); O('#6a3fb0', x + 1, y + 1, r - 2.5); O('#fff', x - r * 0.4, y - r * 0.4, r * 0.25); } });
  cell(7, 1, 1, 1, () => { bgc('#2a6f9e', '#ffe08a'); Y('#f6efe0', [14, 32], [50, 32], [45, 57], [19, 57]); Y('#2e9b48', [16, 40], [48, 40], [46.5, 46], [17.5, 46]); for (let i = 0; i < 7; i++) { L('#a8621a', 6, [17 + i * 5, 34], [15 + i * 5.6, 14 + (i % 3) * 4]); L('#eeb14a', 3.5, [17 + i * 5, 34], [15 + i * 5.6, 14 + (i % 3) * 4]); } });
  // 長盾牌（自己設計的捲紋）
  const curl = (x, y, r, s, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let t = 0; t < 9; t += 0.3) { const q = r * (1 - t / 10); g.lineTo(x + s * Math.cos(t) * q, y + Math.sin(t) * q); } g.stroke(); };
  [['#8a3b1f', '#1f1712', '#f0dfb6'], ['#2a1a12', '#b4381f', '#f0c65a']].forEach(([a, b, c], i) => cell(i, 2, 1, 2, () => {
    R(a, 0, 0, 64, 128); g.strokeStyle = c; g.lineWidth = 3; g.strokeRect(4, 4, 56, 120);
    for (const y of [26, 102]) for (const s of [-1, 1]) { curl(32 + s * 13, y, 11, s, b, 6); curl(32 + s * 13, y, 11, s, c, 2.6); }
    O(b, 32, 64, 19, 23); O(c, 32, 64, 16, 20); O(a, 32, 64, 13, 17); for (const s of [-1, 1]) { O('#fff', 32 + s * 6, 58, 4.4); O('#111', 32 + s * 6, 58, 2.2); L(c, 2.5, [32 + s * 4, 72], [32 + s * 9, 76], [32 + s * 6, 81]); }
    R(c, 25, 70, 14, 3); for (let x = 26; x < 39; x += 4) R(b, x, 70, 1.4, 3); for (const y of [44, 84]) for (let x = 10; x < 56; x += 8) Y(i ? '#f0c65a' : '#d8a04a', [x, y - 3], [x + 4, y + 3], [x - 4, y + 3]);
  }));
  cell(2, 2, 1, 1, () => { R('#1d4f7a', 0, 0, 64, 64); for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 16 + 8, Yy = y * 16 + 8; for (let k = 0; k < 5; k++) { const a = k * 1.257 + x; O(['#f2b43a', '#e8694a', '#f4e9cf'][(x + y) % 3], X + Math.cos(a) * 4, Yy + Math.sin(a) * 4, 2.8); } O('#fff', X, Yy, 1.8); } });
  cell(3, 2, 1, 1, () => { R('#a8763a', 0, 0, 64, 64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { R((x + y) % 2 ? '#d7a75e' : '#8a5a28', x * 8 + 0.8, y * 8 + 0.8, 6.6, 6.6); R((x + y) % 2 ? '#eec684' : '#a06d34', x * 8 + 1, y * 8 + 1, (x + y) % 2 ? 6 : 2, (x + y) % 2 ? 2 : 6); } });
  // T 恤的圖案：一隻貓、一艘舢舨
  cell(4, 2, 1, 1, () => { R('#ffffff', 0, 0, 64, 64); O('#e8772e', 32, 30, 24); O('#2b2320', 32, 36, 13, 11); Y('#2b2320', [20, 31], [22, 16], [31, 26]); Y('#2b2320', [44, 31], [42, 16], [33, 26]); for (const s of [-1, 1]) { O('#f9d84a', 32 + s * 5, 34, 3); O('#111', 32 + s * 5, 34, 1.2, 2.6); } O('#e88', 32, 39, 1.6); R('#e8772e', 14, 58, 36, 3); });
  cell(5, 2, 1, 1, () => { R('#ffffff', 0, 0, 64, 64); O('#f6b52f', 32, 26, 20); Y('#7a3520', [6, 38], [58, 34], [48, 47], [16, 47]); Y('#b23a2a', [18, 30], [46, 28], [44, 38], [20, 38]); for (const y of [50, 55]) L('#1f7fa8', 3, [8, y], [18, y - 2], [28, y], [38, y - 2], [48, y], [57, y - 2]); });
  // 海報：河、橋、夕陽
  cell(6, 2, 2, 1, () => { const s = g.createLinearGradient(0, 0, 0, 64); s.addColorStop(0, '#f28a3c'); s.addColorStop(0.55, '#fbd27a'); s.addColorStop(0.56, '#2f7f9a'); s.addColorStop(1, '#1d566f'); g.fillStyle = s; g.fillRect(0, 0, 128, 64); O('#fff0b0', 84, 28, 10); Y('#2f5a3a', [0, 36], [0, 22], [18, 18], [40, 28], [58, 36]); Y('#f0c23a', [18, 24], [28, 24], [23, 4]); R('#e8e2d0', 16, 24, 14, 10); Y('#4a2418', [58, 48], [104, 46], [96, 54], [66, 54]); Y('#c8402c', [68, 41], [94, 40], [92, 47], [70, 47]); for (let i = 0; i < 9; i++) R('#ffe6a055', 70 + i * 3, 38 + (i % 4) * 6, 14, 1.5); });
  // 彩旗：紅白藍黃條紋
  cell(2, 3, 1, 1, () => { ['#d8322a', '#ffffff', '#1f56b0', '#ffffff', '#f4c51f', '#d8322a'].forEach((c, i) => R(c, 0, i * 10.67, 64, 10.8)); });
  cell(3, 3, 1, 1, () => { ['#1f56b0', '#f4c51f', '#d8322a', '#ffffff', '#1f56b0', '#f4c51f'].forEach((c, i) => R(c, 0, i * 10.67, 64, 10.8)); });
  // 磁鐵、鑰匙圈板子
  cell(4, 3, 2, 1, () => { R('#f2ead6', 0, 0, 128, 64); const cs = ['#d8362a', '#f2b81d', '#2e9b48', '#1f63b5', '#e2487f', '#7b3fa0', '#ef7a1a', '#1f9a9a']; for (let y = 0; y < 5; y++) for (let x = 0; x < 11; x++) { const i = x * 3 + y * 5, X = 8 + x * 11.2, Yy = 8 + y * 12; if (i % 4 === 0) O(cs[i % 8], X, Yy, 4.4); else if (i % 4 === 1) R(cs[i % 8], X - 4, Yy - 4, 8, 8); else if (i % 4 === 2) Y(cs[i % 8], [X, Yy - 5], [X + 5, Yy + 4], [X - 5, Yy + 4]); else { O(cs[i % 8], X, Yy + 1, 4, 3.4); Y(cs[i % 8], [X - 4, Yy], [X - 3, Yy - 5], [X, Yy - 2]); Y(cs[i % 8], [X + 4, Yy], [X + 3, Yy - 5], [X, Yy - 2]); } O('#fff', X - 1, Yy - 1, 1.3); } });
  cell(6, 3, 1, 1, () => { R('#231d1b', 0, 0, 64, 64); const cs = ['#d8322a', '#f4c51f', '#ffffff', '#1f8f5a', '#2f6fd0', '#ef7a1a']; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) O(cs[(Math.abs(x - 4.5) + Math.abs(y % 6 - 2.5)) % 6 | 0], x * 6.4 + 3.2, y * 6.4 + 3.2, 2.7); });
  // 黑板菜單：只有小圖和一條一條的粉筆線
  cell(7, 3, 1, 1, () => { R('#23332c', 0, 0, 64, 64); R('#f2e6a8', 12, 6, 40, 4); [['#f0a33a', 18], ['#e2574a', 30], ['#8fd06a', 42], ['#8fd3f0', 54]].forEach(([c, y]) => { O(c, 11, y, 4.5); R('#e9efe8', 20, y - 2, 24, 2.2); R('#9fb0a6', 20, y + 1.5, 16, 1.6); R(c, 50, y - 2, 8, 4); }); });
}

// ---------------------------------------------------------------- 第二批用的（K3～K8、N1、D3、D4、F2）
// 手推櫃的箱體：前緣上角是圓的（從側面看），o：{ seams 直的接縫幾條, wheel 輪子半徑, dark 接縫和踢腳的顏色 }
export function cart(B, b, F, x0, x1, y0, h, z0, z1, col, o = {}) {
  const pr = [[z1, y0], [z1, h - 0.17], [z1 - 0.045, h - 0.06], [z1 - 0.14, h], [z0, h]], P = (x, i) => F.p(x, pr[i][1], pr[i][0]), dk = o.dark || shade(col, 0.62);
  for (let i = 0; i < 4; i++) fan(B, [P(x0, i), P(x1, i), P(x1, i + 1), P(x0, i + 1)], col, [1, 1.08, 1.14, 1.1][i]);
  fan(B, [F.p(x1, y0, z0), F.p(x0, y0, z0), F.p(x0, h, z0), F.p(x1, h, z0)], col, 0.75);
  fan(B, [F.p(x1, y0, z1), F.p(x1, y0, z0), P(x1, 4), P(x1, 3), P(x1, 2), P(x1, 1)], col, 0.9); fan(B, [F.p(x0, y0, z0), F.p(x0, y0, z1), P(x0, 1), P(x0, 2), P(x0, 3), P(x0, 4)], col, 0.9);
  F.box(b, x0 - 0.01, x1 + 0.01, y0, y0 + 0.05, z0 - 0.01, z1 + 0.012, dk, 'fblr', 0); const n = o.seams ?? 2; for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / (n + 1); F.box(b, x - 0.008, x + 0.008, y0 + 0.05, h - 0.17, z1, z1 + 0.008, dk, 'flr', 0); }
  const r = o.wheel ?? 0.08; if (r) for (const x of [x0 + 0.16, x1 - 0.16]) for (const z of [z0 + 0.12, z1 - 0.12]) wheel(b, F, x, r, z, r);
}
// 直立玻璃門冰櫃：frame 門框、side 側面的顏色；沒有商標和字。面朝 +z
export function fridge(T, F, x0, x1, z0, z1, h, o = {}) {
  const { A, a } = T, fr = o.frame || H('#1f2124'), sd = o.side || fr, ix0 = x0 + 0.06, ix1 = x1 - 0.06, y0 = 0.36, y1 = h - 0.26, zi = z1 - 0.36, inn = H('#eef6f8', 1.7), W = H('#f1f2ee');
  F.box(A, x0, x1, 0.06, h, z0, z1, sd, 'blrt', 0); F.box(A, x0, x1, 0.06, y0, z1 - 0.02, z1, fr, 'f', 0); F.box(A, x0, x1, y1, h, z1 - 0.02, z1, fr, 'f', 0); F.box(A, x0, ix0, y0, y1, zi, z1, fr, 'f', 0); F.box(A, ix1, x1, y0, y1, zi, z1, fr, 'f', 0); F.box(A, x0, ix0, y0, y1, zi, z1, inn, 'r', 0); F.box(A, ix1, x1, y0, y1, zi, z1, inn, 'l', 0);
  F.box(A, ix0, ix1, y0, y1, zi - 0.02, zi, inn, 'f', 0); F.box(A, ix0, ix1, y0 - 0.02, y0, zi, z1, inn, 't', 0); F.box(A, ix0, ix1, y1, y1 + 0.02, zi, z1, inn, 'd', 0, 1.6); F.box(A, x0 + 0.03, x1 - 0.03, 0, 0.06, z0 + 0.05, z1 - 0.05, INK, 'fblr', 0);
  F.box(a, x0 + 0.05, x1 - 0.05, y1 + 0.05, h - 0.05, z1, z1 + 0.014, o.head || H('#3fae5a', 1.7), 'flrtd', 0); for (let i = 0; i < 4; i++) F.box(a, x0 + 0.1, x1 - 0.1, 0.12 + i * 0.045, 0.135 + i * 0.045, z1, z1 + 0.006, H('#5a5f62'), 'f', 0);
  const cs = (o.drinks || ['#38a852', '#f29a1f', '#e2382c', '#f3d02c', '#2f6fd0', '#e2487f', '#7a3b22', '#dfe9ee']).map((c) => H(c, 1.6)), rows = o.rows || 5, st = (y1 - y0) / rows, n = Math.floor((ix1 - ix0) / 0.102);
  for (let r = 0; r < rows; r++) { const y = y0 + r * st; if (r) F.box(a, ix0, ix1, y - 0.012, y, zi, z1 - 0.05, H('#cfd8dc'), 'ftd', 0); for (let i = 0; i < n; i++) { const x = ix0 + (ix1 - ix0) * (i + 0.5) / n, c = cs[(i + r * 3 + (i >> 1) + (o.seed || 0)) % cs.length]; if ((r + (o.seed || 0)) % 2) can(a, F, x, y, z1 - 0.12, 0.042, 0.14, c, undefined, 5); else bottle(a, F, x, y, z1 - 0.13, 0.042, Math.min(0.22, st - 0.03), c, r === 2 ? W : H('#d8362a')); } }
  for (const [xa, xb] of [[ix0, ix0 + 0.028], [ix1 - 0.028, ix1]]) F.box(a, xa, xb, y0, y1, z1 - 0.02, z1 + 0.004, INK, 'flr', 0); for (const [ya, yb] of [[y0, y0 + 0.028], [y1 - 0.028, y1]]) F.box(a, ix0, ix1, ya, yb, z1 - 0.02, z1 + 0.004, INK, 'ftd', 0);
  F.box(a, ix1 - 0.06, ix1 - 0.035, y0 + 0.45, y0 + 0.9, z1, z1 + 0.05, H('#d9dcdd'), 'flrtd', 0); F.box(a, ix0 + 0.035, ix0 + 0.05, y0 + 0.03, y1 - 0.03, z1 - 0.03, z1 - 0.018, LAMP, 'fr', 0);
}
// 摺椅（鐵管＋兩片板子）
export function foldChair(B, b, F, x, z, ang, col, leg = H('#a9afb3'), y = 0) {
  const G = turn(F, x, z, ang), w = 0.2, P = (u, v, d) => G.p(u, y + v, d); G.box(B, -w, w, y + 0.43, y + 0.46, -0.18, 0.2, col, 'fblrtd', 0);
  const q = [P(-w, 0.6, -0.24), P(w, 0.6, -0.24), P(w, 0.86, -0.3), P(-w, 0.86, -0.3)]; fan(B, q, col, 1.1); fan(B, q.slice().reverse(), col, 0.75);
  for (const s of [-1, 1]) { rod(b, P(s * w, 0, 0.24), P(s * w, 0.88, -0.31), 0.013, 0.013, leg, { seg: 3 }); rod(b, P(s * (w - 0.02), 0, -0.26), P(s * (w - 0.02), 0.45, 0.16), 0.013, 0.013, leg, { seg: 3 }); }
}
// 紅色塑膠凳（方的，四面往下張開）
export function redStool(B, F, x, z, ang, col = H('#c8261f', 1.5), y = 0, h = 0.45) {
  const G = turn(F, x, z, ang), a = 0.135, b = 0.18, up = [[-a, a], [a, a], [a, -a], [-a, -a]], lo = [[-b, b], [b, b], [b, -b], [-b, -b]];
  fan(B, up.map(([u, v]) => G.p(u, y + h, v)), col, 1.1); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, m = (p, q, t) => p.map((c, k) => c + (q[k] - c) * t), U = G.p(up[i][0], y + h, up[i][1]), V = G.p(up[j][0], y + h, up[j][1]), L = G.p(lo[i][0], y, lo[i][1]), R = G.p(lo[j][0], y, lo[j][1]), top = 0.3; fan(B, [m(U, L, top), m(V, R, top), V, U], col, 0.95); fan(B, [L, m(L, R, 0.26), m(m(U, L, top), m(V, R, top), 0.2), m(U, L, top)], col, 0.85); fan(B, [m(L, R, 0.74), R, m(V, R, top), m(m(U, L, top), m(V, R, top), 0.8)], col, 0.85); }
}
export function hat(B, F, x, y, z, r, col, band) { // 草帽
  lathe(B, F, x, z, [[r, y], [r * 0.52, y + 0.025], [r * 0.46, y + 0.1], [0.01, y + 0.135]], col, { seg: 8, k: (j) => [0.85, 0.9, 1.05, 1.12][j] }); cyl(B, F, x, z, r * 0.535, r * 0.5, y + 0.025, y + 0.055, band, { seg: 8, m: 0 });
}
// 掛著的包包：(x, y, z) 是掛鉤的位置，袋口離掛鉤 st；w 寬、h 高、d 厚。o：{ uv 正面貼的花紋, strap 背帶顏色, flap 蓋子顏色 }
export function bag(B, s, G, x, y, z, w, h, d, col, o = {}) {
  const st = o.st ?? 0.2, y1 = y - st, y0 = y1 - h, w1 = w * 0.42, w0 = w * 0.5, P = (u, v, e) => G.p(x + u, v, z + e), f = [P(-w0, y0, d / 2), P(w0, y0, d / 2), P(w1, y1, d * 0.3), P(-w1, y1, d * 0.3)], b = [P(w0, y0, -d / 2), P(-w0, y0, -d / 2), P(-w1, y1, -d * 0.3), P(w1, y1, -d * 0.3)];
  fan(B, f, col); fan(B, b, col, 0.7); fan(B, [f[1], b[0], b[3], f[2]], col, 0.85); fan(B, [b[1], f[0], f[3], b[2]], col, 0.85); fan(B, [f[3], f[2], b[3], b[2]], col, 0.6);
  const sc = o.strap || shade(col, 0.6); for (const q of [-1, 1]) rod(B, P(q * w1 * 0.8, y1, 0), P(0, y, 0), 0.012, 0.01, sc, { seg: 3 });
  if (o.uv) { const e = 0.008, u = o.uv, q = [[-0.4, 0.1], [0.4, 0.1], [0.36, 0.86], [-0.36, 0.86]].map(([m, t]) => P(m * w, y0 + h * t, d / 2 - (d * 0.2) * t + e)); fan(s, q, WHITE, 1.3, [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]]); }
  if (o.flap) { const e = 0.01, q = [[-0.44, 0.52], [0.44, 0.52], [0.42, 1.0], [-0.42, 1.0]].map(([m, t]) => P(m * w, y0 + h * t, d / 2 - d * 0.2 * t + e)); fan(B, q, o.flap); fan(B, [P(-0.03, y0 + h * 0.46, d * 0.42 + 0.02), P(0.03, y0 + h * 0.46, d * 0.42 + 0.02), P(0.03, y0 + h * 0.6, d * 0.4 + 0.02), P(-0.03, y0 + h * 0.6, d * 0.4 + 0.02)], H('#d9b36a')); }
}
