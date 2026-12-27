// 鳳山寺（Hong San Si Temple，1848）：海唇街／友海街轉角的福建廟。
// 前殿三段式綠琉璃瓦頂（中間高、兩旁低），每一段的屋脊中間下凹、兩端翹成燕尾，脊上擠滿龍、火珠、人物、花；
// 門廊是灰綠色的石雕（兩根盤龍柱、三個紅框的門、一條紅底金字的繡彩），側面和背面是大紅的素牆。左邊一間較矮的側廳，院子裡有三層的金爐。
// 參考：/home/claude/refs/landmarks/hongsansi_*.jpg
// 這個檔案前半是閩南、潮州廟宇共用的零件（屋頂、脊飾、龍、石獅、香爐…），上帝廟（siang_ti.js）也用。
import { C, paint, shade, wall, panel, column, cyl, box, fan, rectWalls, Frame } from '../lmkit.js';

// ================================================================ 共用零件
// 顏色
export const PAL = {
  green: C('#1f9a63'), greenD: C('#157a4c'), red: C('#c92a1c'), redW: paint('#c0261f', 1.3), cream: C('#e9dcc0'), pink: C('#d98a76'), coral: C('#cf6a52'),
  gold: C('#e8ac2c'), stone: C('#87958a'), stoneD: C('#5f6d64'), dark: C('#1c1512'), bronze: C('#9a7434'), wood: C('#7c241b'), blue: C('#2456b8'), teal: C('#1fa08e'), lion: C('#7d8781'),
};
const BRIGHT = ['#d8322a', '#e9b72f', '#2a63c4', '#25a06a', '#f0ead8', '#e67a34', '#d8322a', '#59b7c9', '#e58ba0', '#e9b72f'].map(C);
export const rng = (s) => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const lerp = (a, b, t) => a + (b - a) * t;

// 沿著一條折線掃過去的長方形斷面（脊、壓條、繩子）。pts：[x, y, z]（局部座標，y 是底面高度）；w 寬、h 高（數字，或 (i, n) => 數字）
export function ribbon(B, F, pts, w, h, col, o = {}) {
  const n = pts.length, W = typeof w === 'function' ? w : () => w, H = typeof h === 'function' ? h : () => h, S = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, hw = W(i, n) / 2, sx = -dz / l * hw, sz = dx / l * hw, p = pts[i], y1 = p[1] + H(i, n);
    S.push([F.p(p[0] + sx, p[1], p[2] + sz), F.p(p[0] + sx, y1, p[2] + sz), F.p(p[0] - sx, y1, p[2] - sz), F.p(p[0] - sx, p[1], p[2] - sz)]);
  }
  const k = o.k ?? 1;
  for (let i = 0; i < n - 1; i++) {
    const a = S[i], b = S[i + 1];
    fan(B, [a[0], b[0], b[1], a[1]], col, k); fan(B, [b[3], a[3], a[2], b[2]], col, k * 0.85); fan(B, [a[1], b[1], b[2], a[2]], o.top || col, k);
    if (o.under) fan(B, [a[3], b[3], b[0], a[0]], col, k * 0.6);
  }
  if (!o.open) { const a = S[0], b = S[n - 1]; fan(B, [a[3], a[0], a[1], a[2]], col, k * 0.9); fan(B, [b[0], b[3], b[2], b[1]], col, k * 0.9); }
}
// 沿著一條折線的圓管，每一點可以有自己的半徑（最後 r = 0 就收成尖的）
export function tube(B, F, pts, r, col, seg = 5, k = 1, caps = true) {
  const n = pts.length, R = typeof r === 'function' ? r : () => r, rings = [];
  for (let i = 0; i < n; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; let T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const l = Math.hypot(...T) || 1; T = T.map((v) => v / l);
    const ref = Math.abs(T[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], d = ref[0] * T[0] + ref[1] * T[1] + ref[2] * T[2];
    let U = ref.map((v, j) => v - T[j] * d); const ul = Math.hypot(...U); U = U.map((v) => v / ul);
    const V = [T[1] * U[2] - T[2] * U[1], T[2] * U[0] - T[0] * U[2], T[0] * U[1] - T[1] * U[0]], rr = R(i / (n - 1), i), q = [];
    for (let j = 0; j < seg; j++) { const t = Math.PI * 2 * j / seg, c = Math.cos(t) * rr, s = Math.sin(t) * rr; q.push(F.p(pts[i][0] + U[0] * c + V[0] * s, pts[i][1] + U[1] * c + V[1] * s, pts[i][2] + U[2] * c + V[2] * s)); }
    rings.push({ q, rr });
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) {
    const a = rings[i], b = rings[i + 1], j2 = (j + 1) % seg;
    if (b.rr < 1e-4) fan(B, [a.q[j], a.q[j2], b.q[j]], col, k); else if (a.rr < 1e-4) fan(B, [a.q[j], b.q[j2], b.q[j]], col, k); else fan(B, [a.q[j], a.q[j2], b.q[j2], b.q[j]], col, k);
  }
  if (caps && rings[0].rr > 1e-4) fan(B, [...rings[0].q].reverse(), col, k * 0.8);
  if (caps && rings[n - 1].rr > 1e-4) fan(B, rings[n - 1].q, col, k);
}
// 尖刺：從 (x, y, z) 往 (dx, dy, dz)
export const spike = (B, F, x, y, z, dx, dy, dz, r, col) => tube(B, F, [[x, y, z], [x + dx, y + dy, z + dz]], (t) => (t ? 0 : r), col, 3, 1, false);
// 一小團（八面體）
export function blob(B, F, x, y, z, r, col, ry = r, rz = r) {
  const e = [[0, rz], [r, 0], [0, -rz], [-r, 0]].map((a) => F.p(x + a[0], y, z + a[1])), t = F.p(x, y + ry, z), b = F.p(x, y - ry, z);
  for (let i = 0; i < 4; i++) { fan(B, [e[i], e[(i + 1) % 4], t], col, 1); fan(B, [e[(i + 1) % 4], e[i], b], col, 0.75); }
}

// 牆上的小凸花（朝 +z 的四角錐）
export function stud(B, G, x, y, z, r, ry, d, col) { const e = [[r, 0], [0, ry], [-r, 0], [0, -ry]].map((a) => G.p(x + a[0], y + a[1], z)), t = G.p(x, y, z + d); for (let i = 0; i < 4; i++) fan(B, [e[i], e[(i + 1) % 4], t], col, [1.1, 1.1, 0.8, 0.8][i]); }
// 兩座廟共用的圖：彩色花草（屋脊、樑枋）和對聯（只是筆畫的樣子，不是真的字）
const shared = new WeakMap();
export function templeArt(kit) {
  if (shared.has(kit)) return shared.get(kit);
  const flora = kit.art(256, 44, (g, W, H) => {
    const r = rng(77); g.fillStyle = '#e6d6ba'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
    for (let i = 0; i < 70; i++) { const x = r() * W, y = r() * H, a = r() * 6.3; g.strokeStyle = ['#2f8f5b', '#1f7a6a', '#3aa36c', '#b5653f'][i % 4]; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 5 + r() * 7, a, a + 2.6); g.stroke(); }
    const c = ['#cf2a22', '#e0a62a', '#2a5fc0', '#d9708a', '#cf2a22', '#1e9184', '#e67a34'];
    for (let i = 0; i < 26; i++) { const x = (i + 0.5) * W / 26 + (r() - 0.5) * 4, y = H * (0.3 + 0.4 * (i % 2)) + (r() - 0.5) * 6, q = 5 + r() * 3; g.fillStyle = c[i % 7]; for (let j = 0; j < 5; j++) { const a = j * 1.257 + i; g.beginPath(); g.arc(x + Math.cos(a) * q * 0.7, y + Math.sin(a) * q * 0.7, q * 0.55, 0, 7); g.fill(); } g.fillStyle = '#f7e3a0'; g.beginPath(); g.arc(x, y, q * 0.4, 0, 7); g.fill(); }
    g.fillStyle = '#b8443a'; g.fillRect(0, 0, W, 3); g.fillRect(0, H - 3, W, 3);
  });
  const verse = kit.art(28, 260, (g, W, H) => {
    const r = rng(31); g.fillStyle = '#26332c'; g.fillRect(0, 0, W, H); g.strokeStyle = '#7d8c80'; g.lineWidth = 2; g.strokeRect(2, 2, W - 4, H - 4); g.strokeStyle = '#efe9d6'; g.lineCap = 'round'; g.lineWidth = 2;
    for (let y = 14; y < H - 24; y += 26) for (let i = 0; i < 6; i++) { g.beginPath(); if (i < 3) { const v = y + i * 7 + r() * 3; g.moveTo(8 + r() * 4, v); g.lineTo(20 - r() * 4, v - 1); } else { const x = 9 + (i - 3) * 5; g.moveTo(x, y + r() * 5); g.lineTo(x + (r() - 0.5) * 6, y + 12 + r() * 6); } g.stroke(); }
  });
  const o = { flora, verse }; shared.set(kit, o); return o;
}
// 廟的屋頂：屋脊沿 x；屋面往下凹、兩端翹起來。
// o：{ x0, x1, z0 後簷, z1 前簷, zr 屋脊的 z, ye 簷高, yr 脊高（都是中央最低的地方）, lift 脊的兩端翹多少, el 簷角翹多少, sag 屋面凹多少, nx, nt, col, crest 脊飾高（0 = 不畫）, tail: [左, 右] 燕尾大小, inset 脊飾兩端往內縮多少（界牆邊的廟，燕尾才不會伸進隔壁）, verge: [左, 右] 要不要垂脊, discs: 前簷要不要瓦當 }
// 回傳 { y(x, z) 屋面高度, ridge(x), gable(xw, sign, za, zb, base) 山牆 }
export function templeRoof(site, o) {
  const F = site.F, T = site.K('tile'), P = site.K('prop'), n = site.N('prop'), { x0, x1, z0, z1, zr, ye, yr } = o;
  const lift = o.lift ?? 0.4, el = o.el ?? 0.25, sag = o.sag ?? 0.42, nx = o.nx || 10, nt = o.nt || 4, col = o.col || shade(PAL.green, 1.25), xc = (x0 + x1) / 2, hw = (x1 - x0) / 2, th = 0.2;
  const end = (x) => Math.pow(Math.min(1.1, Math.abs((x - xc) / hw)), 2.6);
  const S = (x, t) => ye + (yr - ye) * ((1 - t) - sag * t * (1 - t)) + end(x) * (lift * (1 - t) + el * t);
  const y = (x, z) => S(x, Math.min(1, z > zr ? (z - zr) / (z1 - zr) : (zr - z) / (zr - z0)));
  const ridge = (x) => S(x, 0);
  const X = Array.from({ length: nx + 1 }, (_, i) => lerp(x0, x1, i / nx));
  for (const s of [1, -1]) {
    const ze = s > 0 ? z1 : z0, Z = (t) => lerp(zr, ze, t), V = [0]; // V：從簷口算起的斜長
    for (let j = 1; j <= nt; j++) V.push(V[j - 1] + Math.hypot(Z(1) - Z(1 - 1 / nt), S(xc, 1 - j / nt) - S(xc, 1 - (j - 1) / nt)));
    const k = s > 0 ? 1 : 0.88;
    for (let i = 0; i < nx; i++) {
      const a = s > 0 ? X[i] : X[i + 1], b = s > 0 ? X[i + 1] : X[i];
      for (let j = 0; j < nt; j++) {
        const t0 = 1 - j / nt, t1 = 1 - (j + 1) / nt, u = (x) => s * x / 2.4;
        fan(T, [F.p(a, S(a, t0), Z(t0)), F.p(b, S(b, t0), Z(t0)), F.p(b, S(b, t1), Z(t1)), F.p(a, S(a, t1), Z(t1))], col, k, [[u(a), V[j] / 2.4], [u(b), V[j] / 2.4], [u(b), V[j + 1] / 2.4], [u(a), V[j + 1] / 2.4]]);
      }
      // 簷口：綠色瓦邊 + 紅色封簷板
      const q = (d0, d1, zz, c, kk) => fan(P, [F.p(a, S(a, 1) - d1, zz), F.p(b, S(b, 1) - d1, zz), F.p(b, S(b, 1) - d0, zz), F.p(a, S(a, 1) - d0, zz)], c, kk);
      q(0, 0.09, ze, PAL.greenD, k); q(0.09, 0.32, ze - s * 0.03, PAL.red, k);
    }
    // 簷下（切得比屋面粗）
    const mx = Math.ceil(nx / 2); for (let i = 0; i < mx; i++) for (const [t0, t1] of [[1, 0.5], [0.5, 0]]) {
      const p = lerp(x0, x1, i / mx), q = lerp(x0, x1, (i + 1) / mx), a = s > 0 ? p : q, b = s > 0 ? q : p, w = (x, t) => F.p(x, S(x, t) - th, Z(t) - (t === 1 ? s * 0.05 : 0));
      fan(P, [w(b, t0), w(a, t0), w(a, t1), w(b, t1)], PAL.wood, 0.75);
    }
    // 瓦當：一排圓圓的瓦頭
    if (s > 0 ? o.discs !== false : o.discs === 2) for (let x = Math.ceil((x0 + 0.05) / 0.3) * 0.3 - 0.15; x < x1 - 0.05; x += 0.3) if (x > x0 + 0.08) {
      const pts = []; for (let i = 0; i < 5; i++) { const a = Math.PI * (0.5 + 2 * i / 5); pts.push(F.p(x + s * Math.cos(a) * 0.105, S(x, 1) - 0.02 + Math.sin(a) * 0.105, ze + s * 0.02)); }
      fan(n, pts, shade(PAL.green, 1.5), 1);
    }
    // 山牆邊：紅色博風板（一段一段跟著屋面）
    for (const e of [-1, 1]) for (let j = 0; j < nt; j++) {
      const x = e < 0 ? x0 : x1, ta = j / nt, tb = (j + 1) / nt, flip = (e > 0) === (s > 0), a = flip ? tb : ta, b = flip ? ta : tb;
      const q = (d0, d1, c, xx = x) => fan(P, [F.p(xx, S(x, a) - d1, Z(a)), F.p(xx, S(x, b) - d1, Z(b)), F.p(xx, S(x, b) - d0, Z(b)), F.p(xx, S(x, a) - d0, Z(a))], c, 0.95);
      q(-0.02, 0.1, PAL.greenD); q(0.1, 0.34, PAL.red);
    }
  }
  // 垂脊：從屋脊順著山牆邊往下，末端翹一下
  [-1, 1].forEach((e, i) => {
    const v = (o.verge || [1, 1])[i]; if (!v) return;
    const x = (e < 0 ? x0 : x1) - e * 0.2;
    for (const s of [1, -1]) {
      if (s < 0 && o.verge && v === 2) continue; // 2 = 只畫前坡
      const pts = [0, 0.25, 0.5, 0.74, 0.86].map((t, j) => [x, S(x, t) - 0.03 + (j === 4 ? 0.14 : 0), lerp(zr, s > 0 ? z1 : z0, t)]);
      ribbon(P, F, pts, 0.28, 0.3, PAL.cream, { top: PAL.coral });
    }
  });
  if (o.crest !== 0) crest(site, ridge, x0 + (o.inset || 0), x1 - (o.inset || 0), zr, o.crest || 0.5, o.tail || [1, 1], nx);
  // 山牆：從 base（高度或函數）補到屋面底下。sign：+1 朝右、−1 朝左
  const gable = (xw, sign, za, zb, base, wc = PAL.redW, B = site.K('lwall')) => {
    const by = typeof base === 'function' ? base : () => base, zs = [...new Set([za, zb, zr, ...[0.25, 0.5, 0.75].flatMap((t) => [lerp(zr, z1, t), lerp(zr, z0, t)])])].filter((z) => z >= za && z <= zb).sort((a, b) => a - b);
    for (let i = 0; i < zs.length - 1; i++) {
      const a = sign > 0 ? zs[i + 1] : zs[i], b = sign > 0 ? zs[i] : zs[i + 1], ya = y(xw, a) - 0.06, yb = y(xw, b) - 0.06, ba = Math.min(by(a), ya), bb = Math.min(by(b), yb);
      if (ya - ba < 0.01 && yb - bb < 0.01) continue;
      fan(B, [F.p(xw, ba, a), F.p(xw, bb, b), F.p(xw, yb, b), F.p(xw, ya, a)], wc, 0.95, [[a / 3, ba / 3], [b / 3, bb / 3], [b / 3, yb / 3], [a / 3, ya / 3]]);
    }
  };
  return { y, ridge, gable, x0, x1, zr, top: (x) => ridge(x) + (o.crest || 0.5) + 0.1 };
}
// 屋脊：米色的脊身、彩色花磚、紅色壓條，兩端燕尾
export function crest(site, ridge, x0, x1, z, h, tail, nx = 10) {
  const F = site.F, P = site.K('prop'), n = site.N('prop'), pts = Array.from({ length: nx + 1 }, (_, i) => { const x = lerp(x0, x1, i / nx); return [x, ridge(x) - 0.06, z]; });
  ribbon(P, F, pts, 0.3, h + 0.06, PAL.cream);
  ribbon(P, F, pts.map((p) => [p[0], p[1] + h + 0.06, z]), 0.42, 0.09, PAL.cream, { top: PAL.coral });
  const A = templeArt(site.kit).flora, SG = site.K('lsign'), cut = 2.4 / (x1 - x0) * nx; // 花草：一張圖大約 2.4 公尺
  for (let i = 0; i < nx; i++) for (const s of [1, -1]) {
    const f = Math.floor(i / cut) * cut, u = (k) => lerp(A[0], A[2], Math.min(1, (k - f) / cut)), a = s > 0 ? i : i + 1, b = s > 0 ? i + 1 : i, q = (k, d) => F.p(pts[k][0], pts[k][1] + d, z + s * 0.165);
    fan(SG, [q(a, 0.08), q(b, 0.08), q(b, h + 0.04), q(a, h + 0.04)], { r: 1.2, g: 1.2, b: 1.2 }, 1, [[u(a), A[1]], [u(b), A[1]], [u(b), A[3]], [u(a), A[3]]]);
  }
  [-1, 1].forEach((e, i) => { // 燕尾：往外、往上翹，分成兩叉
    const g = tail[i]; if (!g) return;
    const x = e < 0 ? x0 : x1, y = ridge(x);
    for (const s of [1, -1]) {
      const q = (w) => [[x - e * 0.25, y + h * 0.35 + w, z + s * 0.08], [x + e * 0.12 * g, y + h * 0.7 + w, z + s * 0.09], [x + e * 0.42 * g, y + h * 0.7 + 0.62 * g + w, z + s * 0.15], [x + e * 0.5 * g, y + h * 0.7 + 1.55 * g + w, z + s * 0.28]];
      tube(P, F, q(0), (t) => (t === 1 ? 0 : lerp(0.17, 0.07, t)), PAL.cream, 4);
      tube(P, F, q(0.02).map((p) => [p[0] - e * 0.09, p[1] + 0.05, p[2]]), (t) => (t === 1 ? 0 : lerp(0.1, 0.045, t)), PAL.coral, 3);
    }
    crowd(n, F, (t) => [x + e * (0.16 + t * 0.3) * g, y + h * 0.7 + t * 0.95 * g, z], 3, 0.24 * g, Math.round(x * 7 + 99));
  });
}

// 一條龍（站在屋脊上，S 形，頭朝 dir）。x, y：中心、腳下的高度；L 長、h 高
export function dragon(B, F, x, y, z, dir, L, h, col, n = B) {
  const N = 12, pts = [];
  for (let i = 0; i <= N; i++) { const t = i / N; pts.push([x + dir * (t - 0.5) * L, y + h * (0.4 + 0.24 * Math.sin(t * 9.2 + 2.4) * (1 - t * 0.35) + t * t * 0.34 + (1 - t) * (1 - t) * 0.22), z + 0.1 * Math.sin(t * 7)]); }
  const r = (t) => (t === 0 ? 0 : h * lerp(0.1, 0.18, Math.min(1, t * 1.7)));
  tube(B, F, pts, r, col, 5);
  for (let i = 1; i < N; i++) { const p = pts[i], q = pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / l * dir, ny = (q[0] - p[0]) / l * dir; spike(n, F, p[0] + nx * h * 0.12, p[1] + ny * h * 0.12, p[2], nx * h * 0.24, ny * h * 0.24, 0, h * 0.09, i % 2 ? PAL.gold : PAL.red); }
  const e = pts[N], s = h * 0.23, hx = e[0] + dir * s * 0.7, hy = e[1] + s * 0.25; // 頭
  blob(B, F, hx, hy, e[2], s * 1.15, col, s * 0.95, s * 0.95); blob(B, F, hx + dir * s * 1.15, hy - s * 0.1, e[2], s * 0.85, PAL.gold, s * 0.42, s * 0.6); blob(n, F, hx + dir * s, hy - s * 0.65, e[2], s * 0.65, PAL.red, s * 0.25, s * 0.45);
  for (const g of [-1, 1]) { spike(n, F, hx, hy + s * 0.5, e[2] + g * s * 0.4, -dir * s * 1.3, s * 1.4, g * s * 0.5, s * 0.25, PAL.cream); blob(n, F, hx + dir * s * 0.5, hy + s * 0.55, e[2] + g * s * 0.5, s * 0.22, PAL.cream); }
  for (let i = 0; i < 4; i++) spike(n, F, hx - dir * s * 0.7, hy + s * (0.6 - i * 0.45), e[2], -dir * s * (1.5 - i * 0.1), s * (0.9 - i * 0.6), (i % 2 ? 1 : -1) * s * 0.5, s * 0.3, i % 2 ? PAL.red : PAL.gold); // 鬃毛
  for (const i of [3, 6, 9]) { const p = pts[i]; tube(B, F, [p, [p[0] + dir * h * 0.12, (p[1] + y) / 2 + h * 0.04, p[2] + 0.1], [p[0] + dir * h * 0.03, y, p[2] + 0.08]], (t) => h * lerp(0.1, 0.06, t), col, 3); } // 腳
  for (let i = 0; i < 3; i++) spike(n, F, pts[0][0] + dir * 0.05, pts[0][1], pts[0][2], -dir * h * (0.28 - i * 0.05), h * (0.05 + i * 0.13), 0, h * 0.05, i % 2 ? PAL.gold : PAL.red); // 尾巴
}
// 火珠：紅色的珠子，周圍一圈火焰
export function pearl(B, F, x, y, z, r) {
  for (let i = 0; i < 11; i++) { const a = Math.PI * (-0.15 + 1.3 * i / 10); spike(B, F, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, z, Math.cos(a) * r * (i % 2 ? 1.0 : 1.5), Math.sin(a) * r * (i % 2 ? 1.0 : 1.6), 0, r * 0.32, i % 2 ? PAL.gold : C('#ee5a3a')); }
  cylBall(B, F, x, y, z, r, C('#e0241c')); blob(B, F, x, y - r * 1.15, z, r * 0.9, PAL.teal, r * 0.35);
}
export function cylBall(B, F, x, y, z, r, col, seg = 7) { const R = [0, 0.71, 1, 0.71, 0], Y = [-1, -0.71, 0, 0.71, 1]; for (let i = 0; i < 4; i++) cyl(B, F, x, z, R[i] * r, R[i + 1] * r, y + Y[i] * r, y + Y[i + 1] * r, col, { seg, m: 0 }); }
// 小人偶：袍子 + 頭 + 帽
export function figure(B, F, x, y, z, h, col, r) {
  tube(B, F, [[x, y, z], [x, y + h * 0.7, z]], (t) => h * (t ? 0.13 : 0.26), col, 4, 1, false); blob(B, F, x, y + h * 0.8, z, h * 0.13, C('#eec9a4')); spike(B, F, x, y + h * 0.87, z, 0, h * 0.24, 0, h * 0.12, r() > 0.5 ? PAL.gold : PAL.blue);
  spike(B, F, x, y + h * 0.5, z, (r() - 0.5) * h * 0.9, h * 0.35, h * 0.12, h * 0.07, PAL.gold);
}
// 走獸／鳳凰：身體 + 四腳（或翅膀）+ 尾巴
export function beast(B, F, x, y, z, dir, s, col, wing) {
  tube(B, F, [[x - dir * s * 0.5, y + s * 0.5, z], [x - dir * s * 0.1, y + s * 0.45, z], [x + dir * s * 0.35, y + s * 0.6, z], [x + dir * s * 0.5, y + s * 0.95, z]], (t) => s * (t > 0.9 ? 0.1 : 0.18), col, 4);
  blob(B, F, x + dir * s * 0.58, y + s * 1.02, z, s * 0.2, col, s * 0.15, s * 0.14); spike(B, F, x + dir * s * 0.66, y + s, z, dir * s * 0.26, -s * 0.04, 0, s * 0.08, PAL.gold); spike(B, F, x + dir * s * 0.5, y + s * 1.12, z, -dir * s * 0.2, s * 0.3, 0, s * 0.07, PAL.red);
  for (let i = 0; i < 4; i++) spike(B, F, x - dir * s * 0.45, y + s * 0.5, z, -dir * s * (0.65 - i * 0.12), s * (0.05 + i * 0.24), (i % 2 - 0.5) * s * 0.2, s * 0.08, BRIGHT[i]);
  if (wing) for (const g of [-1, 1]) for (let i = 0; i < 3; i++) spike(B, F, x + dir * s * (0.1 - i * 0.12), y + s * 0.6, z + g * s * 0.12, -dir * s * (0.15 + i * 0.15), s * (0.8 - i * 0.2), g * s * 0.3, s * 0.1, BRIGHT[i + 1]);
  for (const a of [-0.35, 0.3]) spike(B, F, x + dir * s * a, y + s * 0.5, z, dir * s * 0.05, -s * 0.52, 0, s * 0.09, col);
}
// 一堆熱鬧的東西：沿著 at(t) → [x, y, z]，n 個；花、火焰、小人混著放。size：大小
export function crowd(B, F, at, n, size, seed) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const [x, y, z] = at((i + 0.5 + (r() - 0.5) * 0.5) / n), s = size * (0.75 + r() * 0.5), c = BRIGHT[Math.floor(r() * BRIGHT.length)], c2 = BRIGHT[Math.floor(r() * BRIGHT.length)], kind = r();
    if (kind < 0.3) figure(B, F, x, y - 0.03, z, s * 1.7, c, r);
    else if (kind < 0.65) { blob(B, F, x, y + s * 0.4, z, s * 0.48, c); blob(B, F, x + s * (r() - 0.5), y + s * 0.95, z, s * 0.32, c2); spike(B, F, x, y + s * 0.5, z, (r() - 0.5) * s * 1.6, s * 1.1, 0, s * 0.16, PAL.green); }
    else { blob(B, F, x, y + s * 0.3, z, s * 0.42, c); for (let j = 0; j < 3; j++) spike(B, F, x, y + s * 0.3, z, (j - 1) * s * 0.75 + (r() - 0.5) * s * 0.3, s * (1.2 + r() * 0.5), (r() - 0.5) * s * 0.4, s * 0.17, j === 1 ? c2 : c); }
  }
}
// 攢尖的小屋頂（香爐、金爐）：n 邊形，屋面往下凹、角翹起來。r 簷口半徑、y 簷高、rise 高、r1 頂端半徑
export function pavilionRoof(B, F, x, z, r, y, rise, col, o = {}) {
  const n = o.n || 6, lift = o.lift ?? r * 0.2, r1 = o.r1 ?? 0.05, a0 = o.a0 ?? 0, A = (i) => a0 + Math.PI * 2 * i / n;
  const ring = (rr, yy, li, mid) => { const q = []; for (let i = 0; i < n; i++) { q.push([Math.sin(A(i)) * rr, yy + li, Math.cos(A(i)) * rr]); const m = rr * Math.cos(Math.PI / n) * mid; q.push([Math.sin(A(i + 0.5)) * m, yy, Math.cos(A(i + 0.5)) * m]); } return q.map((p) => F.p(x + p[0], p[1], z + p[2])); };
  const R = [ring(r, y, lift, 0.96), ring(lerp(r, r1, 0.5), y + rise * 0.32, lift * 0.25, 1), ring(r1, y + rise, 0, 1)], N = n * 2, u = ring(r, y - 0.07, lift, 0.96), c = F.p(x, y - 0.07, z);
  for (let i = 0; i < N; i++) { const j = (i + 1) % N; for (let k = 0; k < 2; k++) fan(B, [R[k][i], R[k][j], R[k + 1][j], R[k + 1][i]], col, k ? 1 : 1.12); fan(B, [u[i], u[j], R[0][j], R[0][i]], o.edge || PAL.red, 1); fan(B, [u[j], u[i], c], o.under || PAL.wood, 0.6); }
}
// 石獅（朝 +z）。y：放在多高；s 大小；gx：頭歪向哪邊
export function lion(site, x, z, s, col, o = {}) {
  const F = site.F, P = site.K('prop'), n = site.N('prop'), h = o.ped ?? 0.7, w = 0.34 * s, y = h, stone = o.stone || PAL.stone;
  box(P, F, x - w * 1.25, x + w * 1.25, 0, 0.12, z - w * 1.7, z + w * 1.7, stone, 'fblrt', 0); box(P, F, x - w, x + w, 0.12, h - 0.1, z - w * 1.45, z + w * 1.45, stone, 'fblr', 0, 0.92); box(P, F, x - w * 1.2, x + w * 1.2, h - 0.1, h, z - w * 1.65, z + w * 1.65, stone, 'fblrtd', 0);
  tube(P, F, [[x, y + 0.16 * s, z - 0.42 * s], [x, y + 0.3 * s, z - 0.2 * s], [x, y + 0.62 * s, z + 0.12 * s], [x, y + 0.86 * s, z + 0.2 * s]], (t) => s * [0.2, 0.29, 0.26, 0.17][Math.round(t * 3)], col, 7); // 坐著的身體
  for (const g of [-1, 1]) { tube(P, F, [[x + g * 0.17 * s, y, z + 0.34 * s], [x + g * 0.17 * s, y + 0.55 * s, z + 0.22 * s]], () => 0.085 * s, col, 5); blob(P, F, x + g * 0.24 * s, y + 0.18 * s, z - 0.2 * s, 0.13 * s, col, 0.2 * s, 0.26 * s); box(n, F, x + g * 0.17 * s - 0.09 * s, x + g * 0.17 * s + 0.09 * s, y, y + 0.09 * s, z + 0.3 * s, z + 0.5 * s, col, 'flrt', 0); }
  cylBall(P, F, x, y + 1.02 * s, z + 0.24 * s, 0.27 * s, col, 8); box(P, F, x - 0.13 * s, x + 0.13 * s, y + 0.86 * s, y + 1.04 * s, z + 0.3 * s, z + 0.56 * s, col, 'flrtd', 0, 1.1);
  box(n, F, x - 0.1 * s, x + 0.1 * s, y + 0.9 * s, y + 0.945 * s, z + 0.5 * s, z + 0.567 * s, PAL.dark, 'flr', 0); // 嘴
  for (let i = 0; i < 7; i++) { const a = Math.PI * (-0.1 + 1.2 * i / 6); blob(n, F, x + Math.cos(a) * 0.27 * s, y + 1.02 * s + Math.sin(a) * 0.25 * s, z + 0.14 * s, 0.115 * s, col); } // 鬃毛
  for (const g of [-1, 1]) blob(n, F, x + g * 0.1 * s, y + 1.12 * s, z + 0.47 * s, 0.04 * s, PAL.gold);
  spike(n, F, x, y + 0.2 * s, z - 0.5 * s, 0, 0.55 * s, -0.1 * s, 0.12 * s, col);
  if (o.sash !== false) { cyl(n, F, x, z + 0.17 * s, 0.25 * s, 0.24 * s, y + 0.7 * s, y + 0.76 * s, PAL.red, { seg: 8, m: 0 }); blob(n, F, x, y + 0.7 * s, z + 0.44 * s, 0.09 * s, PAL.red); }
  site.post(x, z, 0.42 * s);
}
// 銅香爐：三隻腳、鼓肚子的爐身、四根細柱撐著小屋頂。tiers：幾層屋頂
export function burner(site, x, z, o = {}) {
  const F = site.F, P = site.K('prop'), n = site.N('prop'), c = o.col || PAL.bronze, s = o.s || 1, roof = o.roof || shade(c, 0.85), Y = (v) => v * s;
  cyl(P, F, x, z, 0.62 * s, 0.6 * s, 0, 0.1, PAL.stoneD, { seg: 10, m: 0, top: true });
  for (let i = 0; i < 3; i++) { const a = Math.PI * 2 * i / 3 + Math.PI / 6, X = Math.cos(a), Z = Math.sin(a); tube(P, F, [[x + X * 0.42 * s, 0.1, z + Z * 0.42 * s], [x + X * 0.36 * s, Y(0.3), z + Z * 0.36 * s], [x + X * 0.44 * s, Y(0.62), z + Z * 0.44 * s]], (t) => (0.07 + t * 0.06) * s, c, 5); }
  [[0.2, 0.42, 0.46, 0.58], [0.42, 0.54, 0.58, 0.8], [0.54, 0.46, 0.8, 0.98], [0.46, 0.6, 0.98, 1.08]].forEach(([a, b, y0, y1], i) => cyl(P, F, x, z, a * s, b * s, Y(y0), Y(y1), c, { seg: 12, m: 0, k0: 0.85, k1: 1.1, bottom: !i }));
  cyl(P, F, x, z, 0.54 * s, 0.54 * s, Y(1.0), Y(1.04), C('#b8aa92'), { seg: 12, m: 0, top: true }); // 香灰
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.1 + 0.035 * i; box(n, F, x + Math.cos(a) * r * s - 0.008, x + Math.cos(a) * r * s + 0.008, Y(1.04), Y(1.34 + (i % 3) * 0.07), z + Math.sin(a) * r * s - 0.008, z + Math.sin(a) * r * s + 0.008, i % 3 ? PAL.red : PAL.gold, 'fblr', 0); }
  for (let i = 0; i < 8; i++) { const a = Math.PI * 2 * i / 8; blob(n, F, x + Math.cos(a) * 0.54 * s, Y(0.8), z + Math.sin(a) * 0.54 * s, 0.07 * s, shade(c, 1.35)); }
  const tiers = o.tiers || 1; let y = 1.95, r = 0.86;
  for (const a of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) cyl(P, F, x + a[0] * 0.38 * s, z + a[1] * 0.38 * s, 0.035 * s, 0.035 * s, Y(1.05), Y(y + 0.05), o.post || c, { seg: 5, m: 0 });
  for (let i = 0; i < tiers; i++) {
    const last = i === tiers - 1, rise = last ? 0.55 : 0.36;
    pavilionRoof(P, F, x, z, r * s, Y(y), Y(rise), roof, { n: 6, r1: last ? 0.05 : r * 0.42 * s, edge: shade(roof, 0.7), under: shade(roof, 0.6) });
    if (!last) cyl(P, F, x, z, r * 0.4 * s, r * 0.4 * s, Y(y + rise - 0.05), Y(y + rise + 0.24), PAL.red, { seg: 6, m: 0 });
    y += rise + (last ? 0 : 0.2); r *= 0.74;
  }
  cylBall(P, F, x, Y(y + 0.05), z, 0.1 * s, o.knob || c, 6); spike(P, F, x, Y(y + 0.12), z, 0, 0.24 * s, 0, 0.05 * s, o.knob || c);
  site.post(x, z, 0.62 * s);
}
// 紅燈籠：掛在 y（頂端）
export function lantern(site, x, y, z, r = 0.24, long = 1) {
  const F = site.F, n = site.N('prop'), h = r * 0.9 * long, R = C('#dd2a1e');
  cyl(n, F, x, z, 0.008, 0.008, y - 0.18, y, PAL.dark, { seg: 3, m: 0 });
  [[0.5, 0.95], [0.95, 0.95], [0.95, 0.5]].forEach(([a, b], i) => { const Y0 = y - 0.18 - h * 2 * (3 - i) / 3, Y1 = Y0 + h * 2 / 3; cyl(n, F, x, z, r * a, r * b, Y0, Y1, R, { seg: 7, m: 0, k0: i ? 1 : 0.8 }); });
  cyl(n, F, x, z, r * 0.5, r * 0.5, y - 0.21, y - 0.15, PAL.gold, { seg: 5, m: 0, top: true }); cyl(n, F, x, z, r * 0.5, r * 0.5, y - 0.22 - h * 2, y - 0.17 - h * 2, PAL.gold, { seg: 5, m: 0, bottom: true });
  cyl(n, F, x, z, 0.05, 0.02, y - 0.52 - h * 2, y - 0.22 - h * 2, PAL.gold, { seg: 4, m: 0 });
}
// 圖集裡的圖：石雕（捲草、圓窗）和刺繡。seed 不同花樣不同
export function reliefArt(kit, w, h, seed, o = {}) {
  const base = o.base || '#6f7f74', hi = o.hi || ['#a9b7aa', '#93a396', '#bcc6b8'], lo = o.lo || '#35413a';
  return kit.art(w, h, (g, W, H) => {
    const r = rng(seed); g.fillStyle = base; g.fillRect(0, 0, W, H); g.lineCap = 'round';
    const n = Math.round(W * H / 420);
    for (let i = 0; i < n; i++) {
      const x = r() * W, y = r() * H, s = 5 + r() * 11, a = r() * 6.3, arc = 2.2 + r() * 2.6, lw = 2 + r() * 2.6;
      g.lineWidth = lw; g.strokeStyle = lo; g.beginPath(); g.arc(x + 1.2, y + 1.8, s, a, a + arc); g.stroke();
      g.strokeStyle = hi[Math.floor(r() * hi.length)]; g.beginPath(); g.arc(x, y, s, a, a + arc); g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x, y, 1.6 + r() * 2.4, 0, 7); g.fill();
    }
    g.strokeStyle = o.border || '#4c5a51'; g.lineWidth = 9; g.strokeRect(3, 3, W - 6, H - 6); g.strokeStyle = hi[0]; g.lineWidth = 2; g.strokeRect(9, 9, W - 18, H - 18);
  });
}
// 對聯：深色石板上一排淺色的小塊（不寫真的字）。G 牆面座標
export function couplet(site, G, xc, y0, y1, z, w = 0.3) {
  G.box(site.K('prop'), xc - w / 2, xc + w / 2, y0, y1, 0, z, PAL.stoneD, 'lrtd', 0); panel(site.K('lsign'), G, xc - w / 2, xc + w / 2, y0, y1, z, templeArt(site.kit).verse);
}
// 門：紅框、門檻、裡面暗暗的供桌。牆面座標 G，洞在 x0..x1、y0..y1，洞深 dp
export function doorway(site, G, x0, x1, y0, y1, dp, o = {}) {
  const P = site.K('prop'), n = site.N('prop'), f = o.frame ?? 0.16, c = o.col || PAL.red, p = 0.09, cx = (x0 + x1) / 2, w = x1 - x0;
  panel(P, G, x0, x1, y0, y1, -dp, null, C('#2a1410'));
  G.box(P, x0 - f, x0, y0, y1 + f, 0, p, c, 'flrt', 0); G.box(P, x1, x1 + f, y0, y1 + f, 0, p, c, 'flrt', 0); G.box(P, x0, x1, y1, y1 + f, 0, p, c, 'ftd', 0); G.box(P, x0, x1, y0, y0 + 0.1, -0.12, p, c, 'fbt', 0);
  // 兩扇往裡開的門板
  for (const s of [0, 1]) { const x = s ? x1 : x0; G.box(P, s ? x - 0.05 : x, s ? x : x + 0.05, y0 + 0.1, y1, -dp + 0.02, -0.1, C('#a5221a'), 'flr', 0); }
  G.box(P, cx - w * 0.32, cx + w * 0.32, y0, y0 + 0.85, -dp, -dp + 0.32, C('#c3261b'), 'flrt', 0); // 供桌
  G.box(n, cx - w * 0.32, cx + w * 0.32, y0 + 0.72, y0 + 0.8, -dp + 0.32, -dp + 0.335, PAL.gold, 'f', 0);
  G.box(n, cx - w * 0.24, cx + w * 0.24, y0 + 1.15, y0 + 1.95, -dp, -dp + 0.05, C('#b98622'), 'flrt', 0); G.box(n, cx - w * 0.15, cx + w * 0.15, y0 + 1.2, y0 + 1.75, -dp + 0.05, -dp + 0.06, C('#7a1b14'), 'f', 0); blob(n, G, cx, y0 + 1.45, -dp + 0.12, 0.13, PAL.gold, 0.26, 0.08);
  if (o.plaque) { G.box(P, cx - w * 0.4, cx + w * 0.4, y1 + f + 0.06, y1 + f + 0.34, 0, 0.07, PAL.dark, 'flrtd', 0); for (let i = -1; i <= 1; i++) blob(n, G, cx + i * w * 0.23, y1 + f + 0.2, 0.08, 0.075, PAL.gold, 0.075, 0.03); }
}
// 盤龍柱：石柱 + 一條繞上去的龍
export function dragonColumn(site, x, z, y0, y1, r, col, dcol, o = {}) {
  const F = site.F, P = site.K('prop'), n = site.N('prop'), L = site.K('lwall'), N = 17, turn = o.turn || 1, pts = [];
  cyl(L, F, x, z, r * 1.75, r * 1.55, y0, y0 + 0.3, col, { seg: 8, top: true }); column(L, F, x, z, y0 + 0.3, y1, col, { r, base: 0, cap: 0.16, seg: 8 });
  for (let i = 0; i <= N; i++) { const t = i / N, a = turn * t * Math.PI * 3.4 + 1.2; pts.push([x + Math.cos(a) * r * 1.05, lerp(y0 + 0.42, y1 - 0.5, t), z + Math.sin(a) * r * 1.05]); }
  tube(P, F, pts, (t) => r * lerp(0.34, 0.62, Math.sin(Math.min(1, t * 1.25) * Math.PI / 2)), dcol, 5);
  for (let i = 1; i < N; i++) { const p = pts[i], dx = p[0] - x, dz = p[2] - z; blob(n, F, x - dx * 1.0, p[1] + r * 0.2, z - dz * 1.0, r * (0.42 + 0.2 * (i % 2)), shade(dcol, i % 2 ? 0.85 : 1.1), r * 0.42); } // 鱗、雲
  blob(P, F, x, y0 + 1.95, z + r * 1.6, r * 0.62, shade(dcol, 1.15), r * 0.5); for (const g of [-1, 1]) spike(n, F, x + g * r * 0.3, y0 + 2.05, z + r * 1.6, g * r * 0.6, r * 1.2, 0, r * 0.2, shade(dcol, 1.25)); // 龍頭朝外
  site.post(x, z, r * 1.6);
}
// 不鏽鋼欄杆：兩點之間（局部座標）
export function railing(site, xa, za, xb, zb, h = 1.0) {
  const F = site.F, P = site.K('prop'), n = site.N('prop'), c = C('#aeb4b5'), L = Math.hypot(xb - xa, zb - za), a = F.p(xa, 0, za), tx = (xb - xa) / L, tz = (zb - za) / L;
  const w = (x, z) => [F.tx * x + F.nx * z, F.tz * x + F.nz * z], t = w(tx, tz), nn = w(-tz, tx), G = new Frame(a[0], a[2], t[0], t[1], nn[0], nn[1]), m = Math.max(1, Math.round(L / 1.6));
  for (const y of [0.14, h - 0.06]) G.box(P, 0, L, y, y + 0.05, -0.025, 0.025, c, 'fbtd', 0);
  for (let i = 0; i <= m; i++) { const x = L * i / m; cyl(P, G, x, 0, 0.04, 0.04, 0, h + 0.04, c, { seg: 6, m: 0 }); blob(n, G, x, h + 0.11, 0, 0.085, shade(c, 1.2)); }
  const b = Math.round(L / 0.3); for (let i = 1; i < b; i++) G.box(n, L * i / b - 0.011, L * i / b + 0.011, 0.19, h - 0.06, -0.011, 0.011, c, 'fblr', 0);
  site.seg(xa, za, xb, zb, 0, h + 0.1);
}

// ================================================================ 鳳山寺
export default function build(site, kit) {
  const F = site.F, L = site.K('lwall'), P = site.K('prop'), n = site.N('prop'), SG = site.K('lsign'), FL = site.K('floor');
  const red = PAL.redW, st = shade(PAL.stone, 1.25), stD = shade(PAL.stoneD, 1.25);
  const CX = 2.7;                          // 中軸（三個門、龍柱都對著它）
  const ZW = 2.4, ZC = 5.0, ZB = -2.4;     // 門牆、柱列、前殿後牆
  const relief = [reliefArt(kit, 120, 150, 7), reliefArt(kit, 120, 150, 23)], silk = reliefArt(kit, 90, 80, 5, { base: '#b81f1c', hi: ['#f2c33c', '#f7dc78', '#3aa36c', '#e9872f'], lo: '#7d0f10', border: '#e0a62a' });

  // ---- 屋頂
  const sl = templeRoof(site, { x0: -3.1, x1: 0.2, z0: -2.7, z1: 5.8, zr: 1.5, ye: 4.2, yr: 6.45, lift: 0.4, el: 0.12, nx: 5, crest: 0.42, tail: [0.75, 0], verge: [1, 0] });
  const sr = templeRoof(site, { x0: 5.2, x1: 8.5, z0: -2.7, z1: 5.8, zr: 1.5, ye: 4.2, yr: 6.45, lift: 0.4, el: 0.12, nx: 5, crest: 0.42, tail: [0, 0.75], verge: [0, 1] });
  const mid = templeRoof(site, { x0: -0.25, x1: 5.65, z0: -2.7, z1: 6.15, zr: 1.5, ye: 4.55, yr: 6.95, lift: 0.5, el: 0.5, nx: 10, crest: 0.5, tail: [0.85, 0.85] });
  const wing = templeRoof(site, { x0: -5.4, x1: -2.6, z0: -2.7, z1: 3.55, zr: 0.4, ye: 3.45, yr: 5.15, lift: 0.3, el: 0.1, nx: 6, crest: 0.36, tail: [0.75, 0], verge: [1, 0] });
  const rear = templeRoof(site, { x0: -3.0, x1: 8.75, z0: -9.55, z1: -2.35, zr: -5.9, ye: 5.0, yr: 7.95, lift: 0.65, el: 0.3, nx: 10, crest: 0.5, tail: [0.85, 0.85] });
  const w1 = templeRoof(site, { x0: -7.0, x1: -2.4, z0: -6.3, z1: -2.6, zr: -4.45, ye: 3.75, yr: 5.35, lift: 0.3, el: 0.12, nx: 6, crest: 0.34, tail: [0.65, 0], verge: [1, 0], nt: 3 });
  const w2 = templeRoof(site, { x0: -8.1, x1: -2.4, z0: -9.55, z1: -6.2, zr: -7.9, ye: 3.75, yr: 5.35, lift: 0.3, el: 0.12, nx: 6, crest: 0.34, tail: [0.65, 0], verge: [1, 0], nt: 3 });

  // ---- 山牆和外牆（大紅素牆，一路到地面）
  sr.gable(8.1, 1, ZB, ZC + 0.3, 0); sl.gable(-2.7, -1, ZB, ZC + 0.3, 0);
  mid.gable(5.4, 1, -2.5, 5.95, (z) => sr.y(5.4, z) - 0.15); mid.gable(0.0, -1, -2.5, 5.95, (z) => sl.y(0, z) - 0.15);
  wing.gable(-5.0, -1, ZB, 3.2, 0);
  rear.gable(8.45, 1, -9.2, -2.75, 0); rear.gable(-2.6, -1, -9.2, -2.75, 0);
  w1.gable(-6.6, -1, -6.05, -2.9, 0); w2.gable(-7.7, -1, -9.2, -6.05, 0);
  const plain = (xa, xb, z, y1, s) => { const G = rectWalls(F, xa, xb, z, z)[s > 0 ? 0 : 2].G; wall(L, G, 0, xb - xa, 0, y1, [], red, { k: s > 0 ? 1 : 0.9 }); return G; };
  const bg = plain(-2.6, 8.45, -9.2, 5.03, -1); plain(-7.7, -2.6, -9.2, 3.8, -1);
  plain(-7.7, -6.6, -6.05, 3.6, 1); plain(-6.6, -5.0, -2.9, 3.75, 1); plain(-2.6, 8.45, -2.75, 5.05, 1);
  // 前後殿中間的縫（側面看得到）：補一小段紅牆
  for (const [x, s] of [[8.1, 1], [-5.0, -1]]) { const G = rectWalls(F, x, x, -2.9, ZB)[s > 0 ? 1 : 3].G; wall(L, G, 0, 2.9 + ZB, 0, 3.6, [], red, { k: 0.95 }); }
  // 牆腳一道灰石、背後兩扇高窗
  const foot = (x0, x1, z0, z1) => box(L, F, x0, x1, 0, 0.32, z0, z1, stD, 'fblrt');
  foot(8.1, 8.16, ZB, ZC + 0.3); foot(8.45, 8.51, -9.2, -2.75); foot(-7.7, 8.45, -9.26, -9.2); foot(-7.76, -7.7, -9.2, -6.05); foot(-6.66, -6.6, -6.05, -2.9); foot(-5.06, -5.0, ZB, 3.2);
  for (const x of [2.4, 5.5, 8.6]) { bg.box(P, x - 0.55, x + 0.55, 2.6, 3.7, 0, 0.08, PAL.stone, 'flrtd', 0); bg.box(P, x - 0.45, x + 0.45, 2.7, 3.6, 0.02, 0.095, PAL.dark, 'f', 0); for (let i = -2; i <= 2; i++) bg.box(n, x + i * 0.18 - 0.03, x + i * 0.18 + 0.03, 2.7, 3.6, 0.08, 0.13, PAL.greenD, 'flr', 0); }
  // 右側（木匠街那面）的小邊門：紅門、石框、一片小雨披
  { const G = rectWalls(F, 8.1, 8.1, -1.4, 0)[1].G; G.box(P, 0, 1.4, 0, 2.55, 0, 0.1, PAL.stone, 'flrt', 0); for (const a of [0.14, 0.71]) G.box(P, a, a + 0.55, 0.12, 2.4, 0.05, 0.13, C('#9d1f17'), 'flrt', 0); fan(site.K('tile'), [G.p(-0.15, 2.7, 0.6), G.p(1.55, 2.7, 0.6), G.p(1.55, 3.1, 0.02), G.p(-0.15, 3.1, 0.02)], shade(PAL.green, 1.25), 1, [[0, 0], [0.7, 0], [0.7, 0.3], [0, 0.3]]); G.box(P, -0.15, 1.55, 2.58, 2.68, 0.5, 0.58, PAL.red, 'fblrd', 0); lantern(site, 8.45, 2.55, 0.55, 0.2); }

  // ---- 前殿門廊
  const fl = (x0, x1, z0, z1, y, B = FL, c = { r: 1, g: 1, b: 1 }) => fan(B, [F.p(x0, y, z1), F.p(x1, y, z1), F.p(x1, y, z0), F.p(x0, y, z0)], c, 1, [[x0 / 2.4, -z1 / 2.4], [x1 / 2.4, -z1 / 2.4], [x1 / 2.4, -z0 / 2.4], [x0 / 2.4, -z0 / 2.4]]);
  fl(-2.35, 7.75, ZW - 1.1, ZC + 0.5, 0.14); box(L, F, -2.7, 8.1, 0, 0.14, ZC + 0.5, ZC + 0.85, st, 'flrt'); box(L, F, -2.7, 8.1, 0, 0.07, ZC + 0.85, ZC + 1.2, st, 'flrt'); // 地板、一道淺淺的石階
  box(L, F, -2.7, -2.35, 0, 0.14, ZC + 0.3, ZC + 0.5, st, 'flrt'); box(L, F, 7.75, 8.1, 0, 0.14, ZC + 0.3, ZC + 0.5, st, 'flrt');
  const DW = rectWalls(F, -2.35, 7.75, ZB, ZW)[0].G, X = (x) => x + 2.35, H = 4.3;
  const doors = [[-0.95, 1.05, 2.65], [CX, 1.6, 2.95], [6.35, 1.05, 2.65]].map(([c, w, y1]) => ({ x0: X(c) - w / 2, x1: X(c) + w / 2, y0: 0.14, y1 }));
  wall(L, DW, 0, 10.1, 0.14, H, doors, stD, { depth: 1.1, kr: 0.45 });
  doors.forEach((d) => doorway(site, DW, d.x0, d.x1, d.y0, d.y1, 1.1, { plaque: true }));
  // 石雕牆板（門和門之間）+ 上面一排彩繪
  for (const [a, b, i] of [[0.0, 1.45, 0], [3.95, 5.4, 1], [-2.25, -1.75, 1], [7.15, 7.65, 0]]) {
    DW.box(L, X(a), X(b), 0.14, 0.85, 0, 0.12, st, 'flrt'); DW.box(L, X(a), X(b), 0.95, 2.85, 0, 0.07, st, 'flrtd');
    const u = relief[i], nar = b - a < 1, uu = nar ? [u[0], u[1], u[0] + (u[2] - u[0]) * 0.35, u[3]] : u; panel(SG, DW, X(a) + 0.06, X(b) - 0.06, 1.0, 2.8, 0.085, uu, C('#f4f8f2')); panel(SG, DW, X(a) + 0.06, X(b) - 0.06, 0.2, 0.8, 0.135, [uu[0], uu[1], uu[2], uu[1] + (uu[3] - uu[1]) * 0.35], C('#dfe6dc'));
  }
  for (const c of [CX - 0.98, CX + 0.98]) couplet(site, DW, X(c), 0.3, 2.95, 0.13, 0.22);
  // 門牆上緣：青、紅、金的彩繪帶
  const FA = templeArt(kit).flora, frieze = (G, x0, x1, y0, y1, z) => { const m = Math.max(1, Math.round((x1 - x0) / ((y1 - y0) * 5.8))), w = (x1 - x0) / m; for (let i = 0; i < m; i++) panel(SG, G, x0 + w * i, x0 + w * (i + 1), y0, y1, z, FA, C('#eef2ec')); };
  DW.box(P, 0, 10.1, 3.55, 3.95, 0, 0.1, C('#1d5a5c'), 'td', 0); frieze(DW, 0, 10.1, 3.55, 3.95, 0.1);
  // 兩邊的牆：朝裡是石雕，朝前是刻著對聯的石柱
  for (const s of [-1, 1]) {
    const xi = s < 0 ? -2.35 : 7.75, xo = s < 0 ? -2.7 : 8.1, G = s < 0 ? rectWalls(F, xi, xi, ZW, ZC + 0.3)[1].G : rectWalls(F, xi, xi, ZW, ZC + 0.3)[3].G;
    wall(L, G, 0, 2.9, 0, H, [], stD, { k: 0.95 }); G.box(L, 0.5, 2.3, 0.6, 2.95, 0, 0.06, st, 'flrtd'); panel(SG, G, 0.58, 2.22, 0.68, 2.87, 0.075, relief[s < 0 ? 0 : 1], C('#f4f8f2'));
    const E = rectWalls(F, Math.min(xi, xo), Math.max(xi, xo), ZC, ZC + 0.3)[0].G; wall(L, E, 0, 0.35, 0, 4.35, [], stD); couplet(site, E, 0.175, 0.5, 3.6, 0.05, 0.27);
  }
  // 天花、樑
  fan(P, [F.p(-2.35, H - 0.02, ZW), F.p(7.75, H - 0.02, ZW), F.p(7.75, H - 0.02, ZC), F.p(-2.35, H - 0.02, ZC)], PAL.wood, 0.75);
  const beam = (xa, xb, y0, y1, z, c) => box(P, F, xa, xb, y0, y1, z - 0.13, z + 0.13, c, 'fbd', 0);
  beam(-2.35, 0.45, 3.75, 4.32, ZC, C('#22575a')); beam(4.95, 7.75, 3.75, 4.32, ZC, C('#22575a')); beam(0.45, 4.95, 3.85, 4.8, ZC, C('#22575a'));
  beam(-2.35, 7.75, 3.72, 3.8, ZC + 0.02, PAL.red); box(P, F, 0, 5.4, 4.32, 4.4, ZC - 0.1, ZC + 0.19, PAL.gold, 'ftd', 0);
  { const G = rectWalls(F, 0, 1, 0, ZC + 0.145)[0].G; frieze(G, -2.35, 0.3, 3.84, 4.16, 0); frieze(G, 5.1, 7.75, 3.84, 4.16, 0); frieze(G, 0.5, 4.9, 4.4, 4.72, 0); for (let i = 0; i < 9; i++) stud(n, G, 0.7 + i * 0.5, 4.1, 0, 0.16, 0.14, 0.07, BRIGHT[(i * 7 + 2) % 10]); }
  // 盤龍柱、柱頭花籃和雀替
  for (const s of [-1, 1]) {
    const x = CX + s * 2.15; dragonColumn(site, x, ZC, 0.14, 3.78, 0.23, stD, shade(PAL.stone, 1.05), { turn: s });
    cyl(P, F, x, ZC + 0.02, 0.24, 0.34, 3.5, 3.85, PAL.teal, { seg: 6, m: 0, bottom: true }); for (const e of [-1, 1]) fan(site.K('awn'), [F.p(x + e * 0.25, 3.75, ZC), F.p(x + e * 0.25, 3.2, ZC), F.p(x + e * 0.95, 3.75, ZC)], PAL.gold, 0.9);
  }
  // 繡彩：中間是廟名，兩旁刺繡，下面一排彩色流蘇
  { const G = rectWalls(F, CX - 1.88, CX + 1.88, ZC, ZC + 0.2)[0].G, y0 = 3.02, y1 = 3.82, nm = kit.label('鳳山寺', { font: 'cjk', bg: '#b3261e', fg: '#f7d774', w: 2.6, h: 0.8 });
    G.box(P, 0, 3.76, y0, y1, -0.03, 0, PAL.red, 'blr', 0); panel(SG, G, 0.58, 3.18, y0, y1, 0, nm); panel(SG, G, 0, 0.58, y0, y1, 0, silk); panel(SG, G, 3.18, 3.76, y0, y1, 0, silk);
    G.box(P, -0.04, 3.8, y1, y1 + 0.07, -0.04, 0.04, PAL.gold, 'fblrt', 0); for (let i = 0; i < 32; i++) panel(site.N('awn'), G, i * 0.1175, i * 0.1175 + 0.1, y0 - 0.2, y0 + 0.06, -0.015, null, [PAL.cream, PAL.green, PAL.red, PAL.gold][i % 4]); }
  for (const x of [-0.95, 6.35]) lantern(site, x, 3.72, ZC - 0.3, 0.25);
  // ---- 左邊側廳
  { const G = rectWalls(F, -4.7, -2.7, ZB, 0.9)[0].G, d = [{ x0: 0.95, x1: 1.8, y0: 0.14, y1: 2.45 }]; fl(-4.7, -2.7, -0.1, 3.0, 0.14); box(L, F, -5.0, -2.7, 0, 0.14, 3.0, 3.3, st, 'flrt');
    wall(L, G, 0, 2, 0.14, 3.6, d, stD, { depth: 1, kr: 0.45 }); doorway(site, G, 0.95, 1.8, 0.14, 2.45, 1, { frame: 0.12 }); G.box(L, 0.06, 0.74, 0.7, 2.6, 0, 0.06, st, 'flrtd'); panel(SG, G, 0.1, 0.7, 0.75, 2.55, 0.075, [relief[0][0], relief[0][1], relief[0][0] + (relief[0][2] - relief[0][0]) * 0.45, relief[0][3]]);
    const I = rectWalls(F, -4.7, -4.7, 0.9, 3.2)[1].G; wall(L, I, 0, 2.3, 0, 3.6, [], stD, { k: 0.95 }); const E = rectWalls(F, -5.0, -4.7, 3, 3.2)[0].G; wall(L, E, 0, 0.3, 0, 3.62, [], stD); couplet(site, E, 0.15, 0.4, 3.0, 0.045, 0.24);
    fan(P, [F.p(-4.7, 3.55, 0.9), F.p(-2.7, 3.55, 0.9), F.p(-2.7, 3.55, 3.0), F.p(-4.7, 3.55, 3.0)], PAL.wood, 0.75); box(P, F, -4.7, -2.7, 3.15, 3.6, 2.9, 3.12, C('#22575a'), 'fbd', 0); frieze(rectWalls(F, -4.7, -2.7, 0, 3.135)[0].G, 0, 2, 3.2, 3.52, 0); lantern(site, -3.75, 3.15, 3.0, 0.22); }

  // ---- 脊飾
  const on = (R, a, b, z = 0) => (t) => { const x = lerp(a, b, t); return [x, R.top(x), R.zr + z]; };
  const top = (R, x) => R.top(x);
  dragon(P, F, 1.35, top(mid, 1.35) - 0.05, 1.5, 1, 1.9, 1.05, PAL.teal, n); dragon(P, F, 4.05, top(mid, 4.05) - 0.05, 1.5, -1, 1.9, 1.05, C('#2f9a4a'), n); pearl(P, F, CX, top(mid, CX) + 0.5, 1.5, 0.27);
  crowd(n, F, on(mid, 0.1, 5.3, -0.1), 15, 0.3, 11);
  beast(P, F, -1.5, top(sl, -1.5), 1.5, 1, 0.75, C('#d1762e'), true); beast(P, F, 7.0, top(sr, 7.0), 1.5, -1, 0.75, C('#2f63c0'), true);
  crowd(n, F, on(sl, -2.8, -0.4), 7, 0.31, 5); crowd(n, F, on(sr, 5.8, 8.2), 7, 0.31, 6);
  beast(P, F, -4.0, top(wing, -4.0), wing.zr, -1, 0.7, C('#2a4fb0'), false); crowd(n, F, on(wing, -5.1, -2.9), 6, 0.26, 9);
  dragon(P, F, 1.0, top(rear, 1.0) - 0.05, rear.zr, 1, 2.3, 1.05, PAL.blue, n); dragon(P, F, 4.85, top(rear, 4.85) - 0.05, rear.zr, -1, 2.3, 1.05, PAL.teal, n); pearl(P, F, 2.92, top(rear, 2.92) + 0.45, rear.zr, 0.27); crowd(n, F, on(rear, -2.4, 8.3), 20, 0.31, 13);
  beast(P, F, -5.0, top(w1, -5.0), w1.zr, -1, 0.6, C('#d1762e'), true); beast(P, F, -5.6, top(w2, -5.6), w2.zr, -1, 0.6, PAL.teal, true);
  // 垂脊末端的牌頭：一小堆人物、樓閣
  const heads = (R, x, z, seed, m = 5, s = 0.24) => { const y = R.y(x, z); box(P, F, x - 0.2, x + 0.2, y - 0.05, y + 0.42, z - 0.24, z + 0.24, PAL.pink, 'fblrt', 0); pavilionRoof(P, F, x, z, 0.36, y + 0.42, 0.26, PAL.green, { n: 4, a0: Math.PI / 4 }); { const e = x > (R.x0 + R.x1) / 2 ? -1 : 1, d = z > R.zr ? 1 : -1; crowd(n, F, (t) => { const X = x + e * 0.32, Z = z + d * (0.45 - t * 1.1); return [X, R.y(X, Z), Z]; }, m, s * 1.25, seed); } spike(P, F, x, y + 0.6, z, 0, 0.55, 0.1, 0.09, PAL.gold); };
  heads(mid, -0.05, 4.7, 21, 7, 0.27); heads(mid, 5.45, 4.7, 22, 7, 0.27); heads(sl, -2.9, 4.6, 23, 6); heads(sr, 8.3, 4.6, 24, 6); heads(wing, -5.2, 2.7, 25, 4, 0.2); heads(rear, 8.55, -3.6, 26, 5);

  // ---- 院子：地面、香爐、石獅、金爐、欄杆
  fan(L, [F.p(-3.7, 0.025, 9.1), F.p(8.5, 0.025, 9.1), F.p(8.55, 0.025, 6.2), F.p(-4.55, 0.025, 6.2)], C('#c9b6a4'), 1, [[-1.2, 0], [2.8, 0], [2.85, 1], [-1.5, 1]]);
  fan(L, [F.p(-4.55, 0.025, 6.2), F.p(-2.7, 0.025, 6.2), F.p(-2.7, 0.025, 3.3), F.p(-5.35, 0.025, 3.3)], C('#c9b6a4'), 1, [[-1.5, 0], [-0.9, 0], [-0.9, 1], [-1.8, 1]]);
  burner(site, 5.6, 7.35, { s: 1.15 }); lion(site, 0.45, 7.0, 1.0, PAL.lion, { ped: 0.55 }); lion(site, 4.1, 7.0, 1.0, PAL.lion, { ped: 0.55 });
  { const x = -3.0, z = 6.75; let y = 0; // 三層的金爐
    cyl(L, F, x, z, 1.02, 0.98, 0, 0.35, st, { seg: 6, top: true }); y = 0.35;
    [[0.74, 1.75, 1.28], [0.58, 1.0, 1.08], [0.46, 0.85, 0.9]].forEach(([r, h, R], i) => {
      cyl(L, F, x, z, r, r, y, y + h, paint('#c4513f', 1.1), { seg: 6 });
      const f = z + r * 0.866; if (!i) { box(P, F, x - 0.27, x + 0.27, y + 0.35, y + 1.15, f - 0.02, f + 0.03, PAL.stone, 'flrt', 0); box(P, F, x - 0.2, x + 0.2, y + 0.42, y + 1.07, f, f + 0.045, PAL.dark, 'f', 0); } else box(n, F, x - 0.17, x + 0.17, y + 0.25, y + h - 0.25, f - 0.02, f + 0.03, PAL.stoneD, 'flrt', 0);
      y += h - 0.08; pavilionRoof(P, F, x, z, R, y, i === 2 ? 0.75 : 0.42, shade(PAL.green, 1.1), { n: 6, a0: Math.PI / 6, r1: i === 2 ? 0.06 : [0.55, 0.44][i], lift: 0.26 });
      for (let j = 0; j < 6; j++) { const a = Math.PI / 6 + Math.PI / 3 * j, sx = Math.sin(a), sz = Math.cos(a); blob(n, F, x + sx * R * 0.86, y + 0.36, z + sz * R * 0.86, 0.13, BRIGHT[(j + i * 3) % 10]); spike(n, F, x + sx * R * 0.88, y + 0.34, z + sz * R * 0.88, sx * 0.2, 0.42, sz * 0.2, 0.09, BRIGHT[(j * 2 + 1) % 10]); }
      y += i === 2 ? 0.75 : 0.4;
    });
    cylBall(P, F, x, y + 0.12, z, 0.2, C('#e8842c'), 8); spike(P, F, x, y + 0.25, z, 0, 0.35, 0, 0.1, PAL.gold); site.post(x, z, 1.0); }
  railing(site, 4.9, 9.0, 8.35, 9.0); railing(site, 8.35, 9.0, 8.45, 6.0); railing(site, -3.55, 9.0, 0.6, 9.0); railing(site, -3.65, 8.9, -5.1, 3.9);

  // ---- 碰撞
  site.floor(-2.35, 7.75, ZW, ZC + 0.85); site.floor(-4.7, -2.7, 0.9, 3.3);
  site.solid(-2.7, 8.1, -2.9, ZW); site.solid(-2.7, -2.35, ZW, ZC + 0.3); site.solid(7.75, 8.1, ZW, ZC + 0.3);
  site.solid(-5.0, -2.7, -2.9, 0.9); site.solid(-5.0, -4.7, 0.9, 3.2);
  site.solid(-2.6, 8.45, -9.2, -2.75); site.solid(-6.6, -2.6, -6.05, -2.9); site.solid(-7.7, -2.6, -9.2, -6.05);
}
