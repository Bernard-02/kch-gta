// 浮羅岸圓環的大白貓（Great Cat of Kuching）：照 2020／2025 的照片和 2026-02 街景重做，做沒穿衣服的樣子。
// 做法：整隻貓是一條「離表面多遠」的函數（橢圓體、圓錐柱平滑地融在一起，再挖出耳窩、眼窩、嘴溝），
//       用不等距的格子（頭細、身體粗）取一次表面，所以全身是一張連續的皮。臉上的線畫在貼圖上，眼睛、肉墊、鬍鬚另外貼著表面做。
// 座標（貓自己的）：+z 前、+x 貓的左手邊、y 從台座頂面算起，公尺。先照「頭身都朝正前方」蓋，最後 turn() 把上半身和頭往貓的右邊轉（照片裡就是這樣扭著的）。
import { mat, canvasTexture } from '../util.js';
const THREE = window.THREE;

const HEAD_TURN = 0.1, PLINTH = 0.34;   // 頭比腳往右轉多少；台座多高
const AX = 0.3;                          // 扭轉、貼圖座標的中心軸（x = 0、z = AX）
const PINK = 0xffd3d8;                 // 耳朵裡、鼻子、肉墊都是同一種粉（使用者 2027-01-01）
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const hash = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };

// ---------------------------------------------------------------- 形狀
// 頭（含五官、鬍鬚）用自己的尺寸寫，再放大兩成擺到脖子上
const S = 1.2, hy = (y) => 2.48 + (y - 2.42) * S, hz = (z) => 0.4 + (z - 0.42) * S;
const HEAD = [], ops = [];   // 依序融合；kind 0 橢圓體、1 圓錐柱、2 耳朵；cut = 挖掉
const ball = (x, y, z, a, b, c, k = 0.1, cut = 0) => ops.push({ kind: 0, x, y, z, a, b, c, k, cut });
const limb = (x, y, z, r, X, Y, Z, R, k = 0.1, cut = 0) => { const dx = X - x, dy = Y - y, dz = Z - z, l2 = dx * dx + dy * dy + dz * dz; ops.push({ kind: 1, x, y, z, r, dx, dy, dz, l2, rr: R - r, k, cut }); };
const hball = (x, y, z, a, b, c, k, cut) => ball(x * S, hy(y), hz(z), a * S, b * S, c * S, k, cut);
const ear = (s, cut) => { // 又尖又挺的三角耳朵：往前傾（側面看，耳尖在耳根的前面）、開口朝前外側，背面鼓、裡面凹
  const nrm = (v) => { const l = Math.hypot(...v); return v.map((q) => q / l); }, up = nrm([s * 0.1, 0.84, 0.5]), f = [s * 0.42, -0.3, 1], e = f[0] * up[0] + f[1] * up[1] + f[2] * up[2], n = nrm(f.map((q, i) => q - up[i] * e)), u = [up[1] * n[2] - up[2] * n[1], up[2] * n[0] - up[0] * n[2], up[0] * n[1] - up[1] * n[0]];
  ops.push({ kind: 2, x: s * 0.268, y: cut ? 2.7 : 2.6, z: cut ? 0.5 : 0.465, up, n, u, h: cut ? 0.4 : 0.54, w: cut ? 0.152 : 0.2, t: cut ? 0.13 : 0.19, off: cut ? 0.145 : 0, k: cut ? 0.03 : 0.1, cut });
};
// 尾巴：從後面貼著台座繞過貓的右邊，到前面往上翹、尖端勾一下 [x, y, z, 粗]
const PAW = [0.6, 1.66, 0.7];
const TAIL = [[0.05, 0.2, -0.52, 0.13], [-0.27, 0.13, -0.72, 0.125], [-0.56, 0.115, -0.5, 0.115], [-0.67, 0.1, -0.12, 0.105], [-0.66, 0.11, 0.2, 0.095], [-0.6, 0.27, 0.43, 0.082], [-0.55, 0.52, 0.52, 0.067], [-0.52, 0.71, 0.6, 0.053], [-0.505, 0.76, 0.68, 0.042], [-0.5, 0.745, 0.75, 0.032]];
{
  // 身體照 2020 年側面照的輪廓量（每 1 公尺 295 像素）：背是一條從後腦斜斜滑到屁股的線，脖子跟頭一樣粗，胸口往前頂
  ball(0, 0.5, -0.24, 0.6, 0.56, 0.56); ball(0, 1.0, -0.15, 0.52, 0.62, 0.54, 0.2); ball(0, 1.42, 0.0, 0.46, 0.5, 0.56, 0.2);
  ball(0, 1.68, 0.1, 0.39, 0.42, 0.47, 0.2); ball(0, 1.2, 0.22, 0.36, 0.55, 0.33, 0.18);
  ball(0, 1.98, 0.22, 0.335, 0.42, 0.44, 0.16);
  for (const s of [1, -1]) { ball(s * 0.36, 0.48, -0.14, 0.27, 0.47, 0.5, 0.1); ball(s * 0.33, 1.42, -0.04, 0.22, 0.42, 0.42, 0.16); }   // 大腿、肩膀
  // 站著的右前腳是一根直直的柱子；左後腳在它旁邊、後面一點；右後腳收在尾巴旁邊
  limb(-0.14, 1.25, 0.32, 0.23, -0.1, 0.2, 0.44, 0.145, 0.12); limb(0.34, 0.4, -0.02, 0.26, 0.24, 0.17, 0.22, 0.14, 0.1);
  const foot = (x, z, w, l) => { ball(x, 0.1, z, w, 0.13, l, 0.06); for (const [q, e] of [[-0.69, -0.03], [-0.24, 0], [0.24, 0], [0.69, -0.03]]) ball(x + q * w, 0.08, z + l * 0.72 + e, w * 0.29, 0.105, 0.1, 0.02); };
  foot(-0.1, 0.52, 0.175, 0.2); foot(0.26, 0.3, 0.165, 0.2); foot(-0.42, 0.2, 0.115, 0.18);
  limb(0, 0.2, -0.55, 0.15, -0.2, 0.14, -0.7, 0.1, 0.1);   // 尾巴的根部（尾巴本身是一條管子，見 buildCat）
  const h0 = ops.length;
  // 頭：大、前後長（鼻尖到後腦一公尺），頭頂平、兩側直，額頭到鼻子一路往前斜下去，下巴厚
  ball(0, 2.35, 0.4, 0.42, 0.385, 0.42, 0.14); ball(0, 2.3, 0.6, 0.385, 0.36, 0.35, 0.1); ball(0, 2.5, 0.58, 0.35, 0.235, 0.28, 0.1);
  for (const s of [1, -1]) ball(s * 0.2, 2.2, 0.5, 0.225, 0.3, 0.33, 0.1);
  limb(0, 2.42, 0.76, 0.15, 0, 2.24, 0.93, 0.095, 0.12); ball(0, 2.02, 0.6, 0.32, 0.17, 0.32, 0.1);
  for (const s of [1, -1]) ball(s * 0.1, 2.115, 0.885, 0.14, 0.115, 0.14, 0.05);
  ball(0, 1.96, 0.83, 0.16, 0.095, 0.13, 0.07); ball(0, 2.265, 0.99, 0.085, 0.05, 0.055, 0.025);
  HEAD.push(...ops.slice(h0));
  // 舉起來的左手：手肘收在身體後面，前臂平平往前伸、手掌立在下巴旁邊
  limb(0.36, 1.5, -0.12, 0.22, 0.47, 1.17, -0.34, 0.19, 0.1); limb(0.47, 1.19, -0.36, 0.19, 0.57, 1.46, 0.4, 0.15, 0.06); ball(PAW[0], PAW[1], PAW[2] - 0.12, 0.235, 0.25, 0.15, 0.07);
  for (const [x, y, r] of [[-0.155, 0.12, 0.074], [-0.058, 0.2, 0.08], [0.058, 0.2, 0.08], [0.155, 0.12, 0.074]]) ball(PAW[0] + x, PAW[1] + y, PAW[2] - 0.1, r, r * 1.15, 0.1, 0.025);
  ear(1, 0); ear(-1, 0); ear(1, 1); ear(-1, 1);
  for (const s of [1, -1]) ball(s * 0.245, 2.405, 0.91, 0.13, 0.066, 0.085, 0.05, 1);   // 眼窩
}
const one = (o, x, y, z) => {
  const px = x - o.x, py = y - o.y, pz = z - o.z;
  if (o.kind === 0) { const a = px / o.a, b = py / o.b, c = pz / o.c, k0 = Math.sqrt(a * a + b * b + c * c), A = a / o.a, B = b / o.b, C = c / o.c, k1 = Math.sqrt(A * A + B * B + C * C); return k1 < 1e-6 ? -Math.min(o.a, o.b, o.c) : (k0 * (k0 - 1)) / k1; }
  if (o.kind === 1) { const t = clamp((px * o.dx + py * o.dy + pz * o.dz) / o.l2, 0, 1), a = px - o.dx * t, b = py - o.dy * t, c = pz - o.dz * t; return Math.sqrt(a * a + b * b + c * c) - o.r - o.rr * t; }
  const u = px * o.u[0] + py * o.u[1] + pz * o.u[2], v = px * o.up[0] + py * o.up[1] + pz * o.up[2], q = px * o.n[0] + py * o.n[1] + pz * o.n[2] - o.off, h = v / o.h, f = Math.max(0.04, 1 - Math.max(0, h) ** 1.35) ** 0.8, w = o.w * f * (v < 0 ? (o.cut ? Math.sqrt(Math.max(0.02, 1 - (v * v) / 0.0144)) : Math.max(0.3, 1 + v * 3.2)) : 1), t = o.t * (0.2 + 0.8 * f) * (o.cut ? f * (0.5 + 0.5 * clamp(v / 0.16, 0, 1)) : 1), e = Math.sqrt((u * u) / (w * w) + (q * q) / (t * t)), d = (e - 1) * Math.min(w, t) * 0.9;
  return Math.max(d, v - o.h, -v - 0.2);
};
const field = (x, y, z, list) => {
  let d = 9;
  for (let i = 0; i < list.length; i++) {
    const o = list[i], k = o.k; let b = one(o, x, y, z);
    if (o.cut) { b = -b; const h = k - Math.abs(d - b); d = Math.max(d, b); if (h > 0) d += (h * h) / (4 * k); }
    else { const h = k - Math.abs(d - b); d = Math.min(d, b); if (h > 0) d -= (h * h) / (4 * k); }
  }
  return d;
};
const G = [0, 0, 0, 0];
const grad = (x, y, z, list, e = 0.006) => { // 四點取斜率；回傳長度，方向放在 G，第四個是離表面多遠
  const a = field(x + e, y - e, z - e, list), b = field(x - e, y - e, z + e, list), c = field(x - e, y + e, z - e, list), d = field(x + e, y + e, z + e, list);
  const gx = a - b - c + d, gy = -a - b + c + d, gz = -a + b - c + d, l = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1; G[0] = gx / l; G[1] = gy / l; G[2] = gz / l; G[3] = (a + b + c + d) / 4; return l / (4 * e);
};

// ---------------------------------------------------------------- 取表面
const lines = (...seg) => { const o = [seg[0][0]]; for (const [a, b, d] of seg) { const n = Math.ceil((b - a) / d); for (let i = 1; i <= n; i++) o.push(a + ((b - a) * i) / n); } return o; };
function skin() {
  const X = lines([-0.72, -0.42, 0.05], [-0.42, 0.42, 0.035], [0.42, 0.92, 0.045]), Y = lines([-0.03, 0.24, 0.036], [0.24, 1.42, 0.08], [1.42, 1.7, 0.045], [1.7, 3.2, 0.036]), Z = lines([-0.96, 0.24, 0.075], [0.24, 1.16, 0.0375]);
  const nx = X.length, ny = Y.length, nz = Z.length, V = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k), B = 4, bx = Math.ceil(nx / B), by = Math.ceil(ny / B), bz = Math.ceil(nz / B), lists = new Array(bx * by * bz);
  // 一塊一塊來：離表面遠的整塊跳過，近的只算附近那幾個零件
  for (let c = 0; c < bz; c++) for (let b = 0; b < by; b++) for (let a = 0; a < bx; a++) {
    const i0 = a * B, j0 = b * B, k0 = c * B, i1 = Math.min(i0 + B, nx - 1), j1 = Math.min(j0 + B, ny - 1), k1 = Math.min(k0 + B, nz - 1);
    const cx = (X[i0] + X[i1]) / 2, cy = (Y[j0] + Y[j1]) / 2, cz = (Z[k0] + Z[k1]) / 2, half = Math.hypot(X[i1] - cx, Y[j1] - cy, Z[k1] - cz), f = field(cx, cy, cz, ops), ie = Math.min(i0 + B, nx), je = Math.min(j0 + B, ny), ke = Math.min(k0 + B, nz);
    if (Math.abs(f) > half * 1.5 + 0.03) { for (let k = k0; k < ke; k++) for (let j = j0; j < je; j++) V.fill(f, at(i0, j, k), at(ie - 1, j, k) + 1); continue; }
    const lim = Math.max(f, 0) + half * 2, wide = [], list = []; for (const o of ops) { const e = one(o, cx, cy, cz) - o.k; if (e < lim + 0.1) { wide.push(o); if (e < lim) list.push(o); } } lists[a + bx * (b + by * c)] = wide;   // wide：之後算陰影要往外多看一點
    for (let k = k0; k < ke; k++) for (let j = j0; j < je; j++) for (let i = i0; i < ie; i++) V[at(i, j, k)] = field(X[i], Y[j], Z[k], list);
  }
  const v = new Float32Array(8), id = new Int32Array(nx * ny * nz).fill(-1), P = [], near = [], I = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = at(i, j, k), o2 = o + nx * ny; v[0] = V[o]; v[1] = V[o + 1]; v[2] = V[o + nx]; v[3] = V[o + nx + 1]; v[4] = V[o2]; v[5] = V[o2 + 1]; v[6] = V[o2 + nx]; v[7] = V[o2 + nx + 1];
    let m = 0; for (let q = 0; q < 8; q++) if (v[q] < 0) m |= 1 << q; if (m === 0 || m === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (let q = 0; q < 8; q++) for (let b = 1; b < 8; b <<= 1) if (!(q & b)) { const r = q | b; if (v[q] < 0 === v[r] < 0) continue; const t = v[q] / (v[q] - v[r]); sx += (q & 1) + (b === 1 ? t : 0); sy += ((q >> 1) & 1) + (b === 2 ? t : 0); sz += ((q >> 2) & 1) + (b === 4 ? t : 0); n++; }
    id[o] = P.length / 3; P.push(X[i] + (X[i + 1] - X[i]) * (sx / n), Y[j] + (Y[j + 1] - Y[j]) * (sy / n), Z[k] + (Z[k + 1] - Z[k]) * (sz / n));
    near.push(lists[Math.floor(i / B) + bx * (Math.floor(j / B) + by * Math.floor(k / B))] || ops);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = at(i, j, k), s = V[o] < 0, y = nx, z = nx * ny;
    if (j && k && s !== V[o + 1] < 0) quad(id[o - y - z], id[o - z], id[o], id[o - y], !s);
    if (i && k && s !== V[o + y] < 0) quad(id[o - 1 - z], id[o - 1], id[o], id[o - z], !s);
    if (i && j && s !== V[o + z] < 0) quad(id[o - 1 - y], id[o - y], id[o], id[o - 1], !s);
  }
  return { P, near, I };
}

// ---------------------------------------------------------------- 扭轉：腳不動，往上慢慢轉到頭
const turn = (p, n, i, y0 = p[i + 1]) => {
  const w = clamp((y0 - 0.4) / 1.3, 0, 1), a = -HEAD_TURN * w * w * (3 - 2 * w), da = y0 > 0.4 && y0 < 1.7 ? (-HEAD_TURN * 6 * w * (1 - w)) / 1.3 : 0, c = Math.cos(a), s = Math.sin(a), x = p[i], z = p[i + 2] - AX, X = x * c + z * s, Z = -x * s + z * c;
  p[i] = X; p[i + 2] = Z + AX;
  if (n) { const nx = n[i] * c + n[i + 2] * s, nz = -n[i] * s + n[i + 2] * c, ny = n[i + 1] - da * (Z * nx - X * nz), l = Math.hypot(nx, ny, nz) || 1; n[i] = nx / l; n[i + 1] = ny / l; n[i + 2] = nz / l; }
};

// ---------------------------------------------------------------- 貼圖：整隻貓捲成一張（正面、頭占的位置放大）
const MAP = 1024, uOf = (x, z) => { const f = Math.atan2(x, z - AX) / Math.PI, s = Math.abs(f); return 0.5 + (0.5 * (s < 0.36 ? s * 1.9 : 0.684 + (s - 0.36) * 0.49375)) * Math.sign(f); }, vOf = (y) => (y < 1.62 ? ((y + 0.05) / 1.67) * 0.3 : 0.3 + ((y - 1.62) / 1.62) * 0.7);
const front = (x, y, from = 1.3) => { let z = from; for (let i = 0; i < 40; i++) { const d = field(x, y, z, HEAD); if (d < 0.0008) break; z -= d * 0.8; if (z < 0) break; } return z; };
const LIP = [[0, 2.105], [0.03, 2.075], [0.07, 2.045], [0.115, 2.036], [0.15, 2.045], [0.18, 2.066]];
function paint(g, W, H) {
  const at = (x, y) => [uOf(x * S, front(x * S, hy(y))) * W, (1 - vOf(hy(y))) * H];
  g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, W, H); g.lineCap = g.lineJoin = 'round';
  for (let i = 0; i < 2400; i++) { // 刷痕：順著毛往下，一撮一撮
    const x = hash(i) * W, y = hash(i + 5000) * H, low = y > H * 0.7 ? 0.34 : 1, l = (12 + hash(i + 9000) * 26) * low, b = (hash(i + 13000) - 0.5) * 9 * low; g.strokeStyle = i % 3 ? (low < 1 ? 'rgba(120,123,134,.11)' : 'rgba(120,123,134,.09)') : 'rgba(255,255,255,.5)'; g.lineWidth = 1 + hash(i + 17000) * 1.4;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + b, y + l * 0.5, x + b * 0.4, y + l); g.stroke();
  }
  const path = (pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...at(...p)) : g.moveTo(...at(...p)))); g.stroke(); };
  const blot = (x, y, rx, ry, col) => { const [cx, cy] = at(x, y), [ex] = at(x + rx, y), [, ey] = at(x, y - ry), a = Math.abs(ex - cx), b = Math.abs(ey - cy); g.save(); g.translate(cx, cy); g.scale(1, b / a); const q = g.createRadialGradient(0, 0, 0, 0, 0, a); q.addColorStop(0, col); q.addColorStop(1, col.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(-a, -a, a * 2, a * 2); g.restore(); };
  blot(0, 1.93, 0.22, 0.05, 'rgba(110,112,122,.30)');
  const lip = new THREE.CatmullRomCurve3(LIP.map(([x, y]) => new THREE.Vector3(x, y, 0))).getPoints(16);
  for (const s of [1, -1]) {
    blot(s * 0.215, 2.37, 0.17, 0.12, 'rgba(120,118,126,.26)'); blot(s * 0.09, 2.3, 0.05, 0.09, 'rgba(120,118,126,.20)');
    for (let i = 0; i < 9; i++) path([[s * (0.1 + i * 0.012), 2.475 + i * 0.004], [s * (0.12 + i * 0.016), 2.5 + i * 0.002]], 1.3, 'rgba(120,120,130,.32)');                                      // 眉毛
    for (let i = 0; i < 20; i++) { const x = 0.12 + hash(i + 70) * 0.13, y = 2.04 + hash(i + 170) * 0.12, l = 0.03 + hash(i + 270) * 0.04; path([[s * x, y], [s * (x + l * 0.3), y - l * 0.5], [s * (x + l * 0.4), y - l]], 1.2, 'rgba(110,112,122,.30)'); }   // 腮邊的毛
    for (let i = 0; i < 9; i++) { const [x, y] = at(s * (0.1 + (i % 3) * 0.03), 2.1 + Math.floor(i / 3) * 0.022); g.fillStyle = 'rgba(120,100,105,.55)'; g.beginPath(); g.arc(x, y, 1.7, 0, 7); g.fill(); }                                                      // 鬍鬚孔
    path(lip.map((p) => [s * p.x * 0.8, p.y]), 8, '#db9da3'); path(lip.map((p) => [s * p.x * 0.8, p.y + 0.003]), 4, '#f6c4c9');
  }
  // 鼻子：上寬下窄，下面接人中
  const nose = [[-0.035, 2.275], [0.035, 2.275], [0.07, 2.262], [0.084, 2.238], [0.07, 2.213], [0.042, 2.2], [0.03, 2.175], [0.022, 2.14], [0.008, 2.105], [-0.008, 2.105], [-0.022, 2.14], [-0.03, 2.175], [-0.042, 2.2], [-0.07, 2.213], [-0.084, 2.238], [-0.07, 2.262]];
  g.fillStyle = '#ffd3d8'; g.beginPath(); nose.forEach(([x, y], i) => (i ? g.lineTo(...at(x * 0.84, y)) : g.moveTo(...at(x * 0.84, y)))); g.closePath(); g.fill(); g.strokeStyle = 'rgba(214,148,156,.8)'; g.lineWidth = 2.5; g.stroke();
  for (const s of [1, -1]) path([[s * 0.035, 2.214], [s * 0.052, 2.222], [s * 0.066, 2.232]], 5, '#b07a7b'); path([[0, 2.185], [0, 2.1]], 3.5, '#d9999f');
}
function iris(g, W, H) { // 眼珠：米白色、黑色直瞳孔（使用者 2027-01-01；2020 年的照片）
  const cx = W * 0.5, cy = H * 0.5, R = W * 0.5, q = g.createRadialGradient(cx, cy, 0, cx, cy, R); q.addColorStop(0, '#f7f0dc'); q.addColorStop(0.6, '#efe5cb'); q.addColorStop(1, '#c9bb9a'); g.fillStyle = q; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2 + hash(i) * 0.06; g.strokeStyle = i % 2 ? 'rgba(255,252,240,.5)' : 'rgba(150,128,90,.2)'; g.lineWidth = W / 130; g.beginPath(); g.moveTo(cx + Math.cos(a) * R * 0.32, cy + Math.sin(a) * R * 0.32); g.lineTo(cx + Math.cos(a) * R * 0.9, cy + Math.sin(a) * R * 0.9); g.stroke(); }
  g.fillStyle = '#0d0c0b'; g.beginPath(); g.ellipse(cx, cy, R * 0.24, R * 0.62, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.ellipse(cx - R * 0.12, cy - R * 0.26, R * 0.085, R * 0.11, 0.4, 0, 7); g.fill();
}

// ---------------------------------------------------------------- 收頂點
const bag = () => ({ p: [], n: [], c: [], t: [], i: [] });
const done = (b, m, shadow = true) => {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3)); if (b.c.length) g.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3)); if (b.t.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(b.t, 2)); g.setIndex(b.i);
  if (b.n.length) g.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3)); else g.computeVertexNormals();
  const q = new THREE.Mesh(g, m); q.castShadow = shadow; q.receiveShadow = true; return q;
};
// 貼著皮膚的一片：outline(角度) → 平面上的 [u, v]；中間鼓起 bulge。c = 大概的中心，f = 朝哪邊看
function patch(b, c, f, outline, bulge, lift, { rings = 5, seg = 28, col, uv, r0 = 0, side = null } = {}) {
  const l = Math.hypot(...f), F = f.map((v) => v / l), rl = Math.hypot(F[2], F[0]), R = [F[2] / rl, 0, -F[0] / rl], U = [F[1] * R[2] - F[2] * R[1], F[2] * R[0] - F[0] * R[2], F[0] * R[1] - F[1] * R[0]], base = b.p.length / 3, wide = seg + 1, near = ops.filter((o) => one(o, ...c) < 0.42);
  for (let j = 0; j <= rings; j++) for (let i = 0; i <= seg; i++) {
    const a = (i / seg) * Math.PI * 2, r = r0 + (1 - r0) * (j / rings), [ou, ov] = outline(a), u = ou * r, v = ov * r; let x = c[0] + R[0] * u + U[0] * v + F[0] * 0.2, y = c[1] + R[1] * u + U[1] * v + F[1] * 0.2, z = c[2] + R[2] * u + U[2] * v + F[2] * 0.2;
    for (let k = 0; k < 26; k++) { const d = field(x, y, z, near); if (d < 0.0008) break; x -= F[0] * d * 0.85; y -= F[1] * d * 0.85; z -= F[2] * d * 0.85; }
    const h = lift + bulge * Math.sqrt(Math.max(0, 1 - r * r)) - (r > 0.999 ? lift + 0.012 : 0); b.p.push(x + F[0] * h, y + F[1] * h, z + F[2] * h);
    if (uv) b.t.push(...uv(u, v)); if (col) { const k = side && r > 0.999 ? side : col; b.c.push(...k); }
  }
  for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) { const o = base + j * wide + i; b.i.push(o, o + wide, o + wide + 1, o, o + wide + 1, o + 1); }
}
const rgb = (h) => new THREE.Color(h).toArray();

export function buildCat(scene, world, x, z) {
  const g = new THREE.Group(), cat = new THREE.Group();
  // ---- 皮
  const { P, near, I } = skin(), n0 = P.length / 3, N = new Array(P.length), C = new Array(P.length), T = new Array(n0 * 2), pink = rgb(PINK), ears = ops.filter((o) => o.kind === 2 && !o.cut);
  for (let i = 0; i < n0; i++) {
    const q = i * 3, L = near[i]; let px = P[q], py = P[q + 1], pz = P[q + 2]; const s = grad(px, py, pz, L), d = clamp(G[3] / Math.max(0.5, s), -0.02, 0.02);
    px = P[q] = px - G[0] * d; py = P[q + 1] = py - G[1] * d; pz = P[q + 2] = pz - G[2] * d;
    const nx = G[0], ny = G[1], nz = G[2], tuft = 0.08 * smooth(0.15, 0.4, py) * smooth(1.95, 1.6, py) * Math.sin(Math.atan2(px, pz - AX) * 17 + Math.sin(py * 7) * 1.6);   // tuft：一撮一撮毛的淺淺起伏（只動法線）
    N[q] = nx + nz * tuft; N[q + 1] = ny; N[q + 2] = nz - nx * tuft;
    // 凹的地方深一點：往外走兩步，看離表面的距離有沒有跟著變大；朝下和貼近台座的也深一點
    const a1 = field(px + nx * 0.05, py + ny * 0.05, pz + nz * 0.05, L) / 0.05, a2 = field(px + nx * 0.14, py + ny * 0.14, pz + nz * 0.14, L) / 0.14, ao = (0.7 + 0.3 * smooth(0.1, 0.9, a1)) * (0.76 + 0.24 * smooth(0.05, 0.9, a2)) * (0.92 + 0.08 * smooth(-0.9, 0.2, ny)) * (0.8 + 0.2 * smooth(-0.02, 0.22, py));
    let k = 0; if (py > 2.6) for (const o of ears) { // 耳朵朝前那一面，除了邊邊一圈白的，整片粉
      const ex = px - o.x, ey = py - o.y, ez = pz - o.z, u = ex * o.u[0] + ey * o.u[1] + ez * o.u[2], h = (ex * o.up[0] + ey * o.up[1] + ez * o.up[2]) / o.h, w = o.w * Math.max(0.04, 1 - Math.max(0, h) ** 1.35) ** 0.8, face = nx * o.n[0] + ny * o.n[1] + nz * o.n[2];
      if (Math.abs(u) < o.w * 1.2) k = Math.max(k, smooth(0.86, 0.66, Math.abs(u) / w) * smooth(0.22, 0.36, h) * smooth(0.93, 0.8, h) * smooth(-0.15, 0.15, face));
    }
    for (let c = 0; c < 3; c++) C[q + c] = (ao + (1 - ao) * 0.85 * k) ** (c === 2 ? 0.88 : 1) * (1 + (pink[c] - 1) * k);
    T[i * 2] = uOf(px, pz); T[i * 2 + 1] = vOf(py);
  }
  // 背後的接縫：跨過去的三角形另外給一份貼圖座標
  const twin = new Map(); for (let i = 0; i < I.length; i += 3) { const u = [0, 1, 2].map((k) => T[I[i + k] * 2]); if (Math.max(...u) - Math.min(...u) < 0.5) continue; for (let k = 0; k < 3; k++) if (u[k] < 0.5) { const v = I[i + k]; let w = twin.get(v); if (w === undefined) { w = P.length / 3; twin.set(v, w); for (let c = 0; c < 3; c++) { P.push(P[v * 3 + c]); N.push(N[v * 3 + c]); C.push(C[v * 3 + c]); } T.push(T[v * 2] + 1, T[v * 2 + 1]); } I[i + k] = w; } }
  // 尾巴後半截：一條越來越細的管子，根部埋在屁股裡
  { const at = (a) => new THREE.CatmullRomCurve3(TAIL.map((q) => new THREE.Vector3(a ? q[3] : q[0], a ? 0 : q[1], a ? 0 : q[2]))), c = at(0), w = at(1), S = 32, R = 10, b0 = P.length / 3, p = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3(), v = new THREE.Vector3(1, 0, 0);
    for (let j = 0; j <= S; j++) { const e = j / S; c.getPoint(e, p); c.getTangent(e, t); u.crossVectors(t, v).normalize(); v.crossVectors(u, t).normalize(); const r = j === S ? 0.001 : w.getPoint(e).x * (j === S - 1 ? 0.75 : 1);
      for (let k = 0; k < R; k++) { const a = (k / R) * Math.PI * 2, m = [0, 1, 2].map((q) => u.getComponent(q) * Math.cos(a) + v.getComponent(q) * Math.sin(a)); P.push(p.x + m[0] * r, p.y + m[1] * r, p.z + m[2] * r); if (j === S) N.push(t.x, t.y, t.z); else N.push(...m); const y = p.y + m[1] * r, o = (0.72 + 0.28 * smooth(-0.02, 0.2, y)) * (0.92 + 0.08 * smooth(-0.9, 0.2, m[1])); C.push(o, o, o); T.push(0.03 + (k < 6 ? k : 10 - k) * 0.01, 0.02 + (j / S) * 0.28); } }
    for (let j = 0; j < S; j++) for (let k = 0; k < R; k++) { const a = b0 + j * R + k, b = b0 + j * R + ((k + 1) % R); I.push(a, a + R, b, b, a + R, b + R); } }
  const tex = canvasTexture(MAP, MAP, paint); tex.wrapS = THREE.RepeatWrapping; tex.anisotropy = 8;
  const skinMat = mat(0xf7f9fd, { map: tex, vertexColors: true, roughness: 0.46, envMapIntensity: 1.3 });
  // ---- 眼睛、眼線、肉墊
  const E = bag(), K = bag(), dark = rgb(0x2b2320), tan = rgb(0x9c7f66), pad = rgb(PINK), padEdge = rgb(0xe9b9b9);
  for (const s of [1, -1]) {
    const c = [s * 0.238, 2.41, hz(0.78)], f = [s * 0.42, 0.04, 1], tilt = s * 0.3, almond = (k) => (a) => { const u = Math.cos(a), v = Math.sin(a), w = (0.113 * k + 0.004) * u * (u * s > 0 ? 1.08 : 0.95), h = 0.064 * k * Math.sign(v) * Math.abs(v) ** 1.45 * (v > 0 ? 0.88 : 1.02); return [w * Math.cos(tilt) - h * Math.sin(tilt), w * Math.sin(tilt) + h * Math.cos(tilt)]; };
    patch(E, c, f, almond(1), 0.014, 0.004, { rings: 5, seg: 28, uv: (u, v) => [0.5 + u / 0.24, 0.5 + v / 0.15] });
    patch(K, c, f, almond(1.12), 0, 0.006, { rings: 2, seg: 28, r0: 0.84, col: dark }); 
  }
  const c0 = PAW, face = [0, 0.04, 1], toe = (u, v, rx, ry, a0) => patch(K, [c0[0] + u, c0[1] + v, c0[2]], face, (a) => { const p = Math.cos(a) * rx, q = Math.sin(a) * ry; return [p * Math.cos(a0) - q * Math.sin(a0), p * Math.sin(a0) + q * Math.cos(a0)]; }, 0.02, 0.004, { rings: 4, seg: 18, col: pad, side: padEdge });
  toe(-0.15, 0.06, 0.033, 0.05, 0.3); toe(-0.056, 0.15, 0.036, 0.06, 0.08); toe(0.056, 0.15, 0.036, 0.06, -0.08); toe(0.15, 0.06, 0.033, 0.05, -0.3);
  patch(K, [c0[0], c0[1] - 0.075, c0[2]], face, (a) => { const r = 0.1 + 0.022 * Math.cos(3 * (a - Math.PI / 2)); return [Math.cos(a) * r * 1.12, Math.sin(a) * r * 0.95]; }, 0.03, 0.004, { rings: 5, seg: 36, col: pad, side: padEdge });
  // ---- 鬍鬚、眉毛上的長毛：細長、往下彎
  const Wk = bag(), hair = (o, d, len, r, sag) => { const l = Math.hypot(...d), D = d.map((v) => v / l), b0 = Wk.p.length / 3, M = 5; for (let j = 0; j <= M; j++) { const t = j / M, px = o[0] + D[0] * len * t, py = o[1] + D[1] * len * t - sag * t * t, pz = o[2] + D[2] * len * t, w = r * (1 - 0.8 * t); for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2, u = Math.cos(a) * w, v = Math.sin(a) * w, rl = Math.hypot(D[0], D[2]) || 1; Wk.p.push(px + (D[2] / rl) * u, py + v, pz - (D[0] / rl) * u); Wk.n.push((D[2] / rl) * Math.cos(a), Math.sin(a), (-D[0] / rl) * Math.cos(a)); } } for (let j = 0; j < M; j++) for (let k = 0; k < 3; k++) { const a = b0 + j * 3 + k, b = b0 + j * 3 + ((k + 1) % 3); Wk.i.push(a, b, a + 3, b, b + 3, a + 3); } };
  for (const s of [1, -1]) {
    for (let i = 0; i < 12; i++) { const h = hash(i * 7 + (s > 0 ? 1 : 300)), row = Math.floor(i / 4), px = 0.12 + (i % 4) * 0.022, py = 2.145 - row * 0.035, pz = front(s * px * S, hy(py)); hair([s * px * S, hy(py), pz - 0.01], [s * (0.75 + 0.35 * h), 0.12 - row * 0.3 - h * 0.12, 0.75 - (i % 4) * 0.28], 0.36 + 0.2 * hash(i * 3 + 50 + s), 0.0042, 0.03 + row * 0.03 + 0.04 * h); }
    for (let i = 0; i < 4; i++) { const px = 0.17 + i * 0.02, py = 2.485, pz = front(s * px * S, hy(py)); hair([s * px * S, hy(py), pz - 0.01], [s * (0.55 + i * 0.2), 0.5 - i * 0.1, 0.55], 0.3 + 0.08 * hash(i + 400 + s), 0.0036, 0.05); }
  }
  for (const b of [E, K]) for (let i = 0; i < b.p.length; i += 3) turn(b.p, null, i); for (let i = 0; i < Wk.p.length; i += 3) turn(Wk.p, Wk.n, i, 2.2); for (let i = 0; i < P.length; i += 3) turn(P, N, i);
  cat.add(done({ p: P, n: N, c: C, t: T, i: I }, skinMat));
  cat.add(done(E, mat(0xffffff, { map: canvasTexture(256, 256, iris), roughness: 0.12, envMapIntensity: 1.3 }), false), done(K, mat(0xffffff, { vertexColors: true, roughness: 0.6, envMapIntensity: 1.5 }), false), done(Wk, mat(0xf6f5f2, { roughness: 0.5 }), false));
  cat.position.y = PLINTH; g.add(cat);
  // ---- 台座：下面一階、上面出簷的石板，前面中間是斜坡，嵌一塊深色石牌
  const stone = mat(0xd9d2c4, { roughness: 0.9 }), base = new THREE.Group(), w = 0.9, zb = -0.95, zf = 1.12, r = 0.44, zr = 0.66;
  const U = (e) => { const s = new THREE.Shape(); [[-w - e, -zb + e], [-w - e, -zf - e], [-r, -zf - e], [-r, -zr], [r, -zr], [r, -zf - e], [w + e, -zf - e], [w + e, -zb + e]].forEach((q, i) => (i ? s.lineTo(...q) : s.moveTo(...q))); return s; };
  const slab = (e, y0, y1, b) => { const q = new THREE.ExtrudeGeometry(U(e - b), { depth: y1 - y0 - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 2 }); q.rotateX(-Math.PI / 2); q.translate(0, y0 + b, 0); return q; };
  const rise = PLINTH - 0.075, ramp = new THREE.ExtrudeGeometry(new THREE.Shape([[zr - 0.05, -0.1], [zf + 0.05, -0.1], [zf + 0.05, 0.075], [zf + 0.01, 0.085], [zr, PLINTH - 0.01], [zr - 0.05, PLINTH - 0.01]].map((q) => new THREE.Vector2(...q))), { depth: r * 2 + 0.02, bevelEnabled: false }); ramp.rotateY(-Math.PI / 2); ramp.translate(r + 0.01, 0, 0);
  const all = { p: [], n: [], c: [], t: [], i: [] }; for (const q of [slab(-0.045, -0.1, 0.2, 0.012), slab(0, 0.2, PLINTH, 0.018), ramp]) all.p.push(...(q.index ? q.toNonIndexed() : q).attributes.position.array);
  const top = PLINTH; for (let i = 0; i < all.p.length; i += 3) { all.i.push(i / 3); const k = 0.9 + 0.1 * smooth(0, top, all.p[i + 1]); all.c.push(k, k, k); } stone.vertexColors = true; base.add(done(all, stone));
  const len = Math.hypot(zf + 0.01 - zr, rise), plate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.03, len - 0.13), mat(0x3f4248, { roughness: 0.35 })); plate.rotation.x = Math.atan2(rise - 0.02, zf + 0.01 - zr); plate.position.set(0, (0.085 + PLINTH - 0.01) / 2 + 0.008, (zr + zf + 0.01) / 2); plate.receiveShadow = true; base.add(plate);
  g.add(base);
  const face0 = 0.58; base.rotation.y = 1.17;   // 貓臉朝東南（方位約 147 度），台座的斜坡朝東
  g.position.set(x, world.hAt(x, z), z); g.rotation.y = face0; scene.add(g); world.addCircle(x, z, 1.5);
}
