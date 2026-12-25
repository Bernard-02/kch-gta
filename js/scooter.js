// 摩托車（kapcai）：馬來西亞街上最常見的彎梁車，原創造型，沒有廠牌。
// 跟汽車一樣用橫切面疊出平滑的殼：腿盾、前罩、車身、坐墊、龍頭罩都是一片一片的曲面，
// 管子（前叉、排氣管、扶手）沿著曲線長出來，彩條貼在曲面上。車頭朝 +Z，左邊是 +X。
import { lerp, mat, plateTexture, canvasTexture } from './util.js';
import { SIT_HIP } from './character.js';
import { Vehicle } from './vehicles.js';
const THREE = window.THREE;
const { sin, cos, PI, hypot, abs, sign, max, min, pow } = Math;

// ------------------------------------------------------------ 尺寸（公尺）
const R = 0.29, AXF = 0.62, AXR = -0.615; // 輪胎外半徑、前後輪軸
const RAKE = 0.462; // 前叉後傾角
const axisZ = (y) => 0.695 - y * Math.tan(RAKE); // 轉向軸在高度 y 的 z
const LEAN = -0.19; // 停車時靠側柱往左傾

// 車色與彩條：烤漆、彩條
export const SCOOTER_COLORS = [
  { name: '紅', paint: 0xb8141a, accent: 0xf2efe6 },
  { name: '藍', paint: 0x1746a8, accent: 0xdfe5ea },
  { name: '黑', paint: 0x17191d, accent: 0xc8202a },
  { name: '白', paint: 0xeceae3, accent: 0x1f57b8 },
  { name: '綠', paint: 0x0f6a45, accent: 0xe9d36a },
  { name: '深灰', paint: 0x4a5058, accent: 0xe8701c },
  { name: '酒紅', paint: 0x6d1424, accent: 0xd8b56a },
];
const schemeOf = (color) => SCOOTER_COLORS.find((c) => c.paint === color) || { paint: color, accent: 0xf2efe6 };

// ------------------------------------------------------------ 工具
// 平滑曲線（Catmull-Rom，斜率有節制，不會過頭）：pts = [[t, 值], ...]
function smooth(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0]), n = p.length;
  const d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
  for (let i = 0; i < n; i++) {
    if (i === 0) m.push(d[0]); else if (i === n - 1) m.push(d[n - 2]);
    else m.push(d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]));
  }
  return (t) => {
    if (t <= p[0][0]) return p[0][1];
    for (let i = 1; i < n; i++) if (t <= p[i][0]) {
      const h = p[i][0] - p[i - 1][0], s = (t - p[i - 1][0]) / h, s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * p[i - 1][1] + (s3 - 2 * s2 + s) * h * m[i - 1] + (3 * s2 - 2 * s3) * p[i][1] + (s3 - s2) * h * m[i];
    }
    return p[n - 1][1];
  };
}
const range = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
// 超橢圓一圈：p = 2 是橢圓，越大越方
function ring(n, hw, hh, p = 2.6) {
  const o = [];
  for (let i = 0; i < n; i++) {
    const t = ((i + 0.5) / n) * 2 * PI, c = cos(t), s = sin(t);
    o.push([hw * sign(c) * pow(abs(c), 2 / p), hh * sign(s) * pow(abs(s), 2 / p)]);
  }
  return o;
}

// 零件收集器：每種材質一組，自己算平滑法線（同一個曲面換材質時，明暗不會斷掉）
class Kit {
  constructor() { this.g = {}; this.flip = 1; }
  put(k, pos, nor, idx) {
    const G = this.g[k] || (this.g[k] = { p: [], n: [], i: [] }), s = G.p.length / 3;
    for (const q of pos) G.p.push(...q);
    for (const q of nor) G.n.push(...q);
    for (const q of idx) G.i.push(q + s);
  }
  // 左右各做一次：f(+1)、f(-1)
  both(f) { f(1); f(-1); }
  // 把一圈一圈的切面接成曲面。k 可以是字串，或 (第幾段, 第幾格) => 材質
  // o.closed：每圈頭尾相接；o.cap：兩端封起來；o.dir：開放的曲面要朝哪一邊
  loft(k, rings, o = {}) {
    const closed = o.closed !== false, n = rings[0].length, m = rings.length, w = closed ? n : n - 1;
    const pos = rings.flat(), nor = pos.map(() => [0, 0, 0]), faces = [];
    const c = [0, 0, 0];
    for (const q of pos) for (let a = 0; a < 3; a++) c[a] += q[a] / pos.length;
    let vol = 0;
    for (let i = 0; i < m - 1; i++) for (let j = 0; j < w; j++) {
      const a = i * n + j, b = i * n + ((j + 1) % n), d = (i + 1) * n + j, e = (i + 1) * n + ((j + 1) % n);
      for (const t of [[a, b, e], [a, e, d]]) {
        const N = cross(sub(pos[t[1]], pos[t[0]]), sub(pos[t[2]], pos[t[0]]));
        if (dot(N, N) < 1e-16) continue;
        vol += o.dir ? dot(N, o.dir) : dot(N, sub(pos[t[0]], c));
        for (const v of t) for (let x = 0; x < 3; x++) nor[v][x] += N[x];
        faces.push([t, i, j]);
      }
    }
    const s = (vol < 0) !== !!o.flip ? -1 : 1, nn = nor.map((q) => unit([q[0] * s, q[1] * s, q[2] * s]));
    const by = {};
    for (const [t, i, j] of faces) {
      const kk = typeof k === 'function' ? k(i, j) : k;
      if (kk) (by[kk] || (by[kk] = [])).push(...(s > 0 ? t : [t[0], t[2], t[1]]));
    }
    for (const kk in by) {
      const map = new Map(), P = [], N = [];
      const I = by[kk].map((v) => { let q = map.get(v); if (q === undefined) { q = P.length; map.set(v, q); P.push(pos[v]); N.push(nn[v]); } return q; });
      this.put(kk, P, N, I);
    }
    if (o.cap) for (const [q, other] of [[rings[0], rings[1]], [rings[m - 1], rings[m - 2]]]) {
      const cc = [0, 1, 2].map((a) => q.reduce((t, v) => t + v[a], 0) / n), co = [0, 1, 2].map((a) => other.reduce((t, v) => t + v[a], 0) / n);
      let N = [0, 0, 0];
      for (let j = 0; j < n; j++) { const e = cross(sub(q[j], cc), sub(q[(j + 1) % n], cc)); N = [N[0] + e[0], N[1] + e[1], N[2] + e[2]]; }
      if (dot(N, N) < 1e-16) continue;
      const f = dot(N, sub(cc, co)) < 0, un = unit(f ? [-N[0], -N[1], -N[2]] : N), I = [];
      for (let j = 1; j < n - 1; j++) I.push(...(f ? [0, j + 1, j] : [0, j, j + 1]));
      this.put(typeof o.cap === 'string' ? o.cap : typeof k === 'function' ? k(0, 0) : k, q, q.map(() => un), I);
    }
  }
  // 沿曲線的管子，r 可以是函數（0..1）
  tube(k, pts, r, seg = 6, div = 0, cap = true) {
    const P = pts.map((q) => new THREE.Vector3(...q)), rf = typeof r === 'function' ? r : () => r;
    const line = P.length === 2 ? new THREE.LineCurve3(P[0], P[1]) : new THREE.CatmullRomCurve3(P, false, 'centripetal');
    const n = div || (P.length === 2 ? 1 : (P.length - 1) * 4), rings = [];
    let u = null;
    for (let i = 0; i <= n; i++) {
      const t = i / n, q = line.getPoint(t), T = line.getTangent(t).toArray();
      if (!u) u = unit(cross(T, abs(T[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]));
      u = unit(sub(u, T.map((v) => v * dot(u, T))));
      const v = cross(T, u), rr = rf(t);
      rings.push(range(0, 1, seg).slice(0, seg).map((a) => { const c = cos(a * 2 * PI) * rr, s = sin(a * 2 * PI) * rr; return [q.x + u[0] * c + v[0] * s, q.y + u[1] * c + v[1] * s, q.z + u[2] * c + v[2] * s]; }));
    }
    this.loft(k, rings, { cap });
  }
  // 沿一根軸車出來的零件：prof = [[半徑, 沿軸位置], ...]；同一個點寫兩次就是銳利的稜線
  // o.p：切面方圓程度；o.up：切面的「上」；o.sx：橫向比例
  lathe(k, at, axis, prof, seg = 12, o = {}) {
    const T = unit(axis), ref = o.up || (abs(T[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]);
    const u = unit(cross(ref, T)), v = cross(T, u);
    const rings = prof.map(([r, t]) => ring(seg, r * (o.sx || 1), r, o.p || 2).map(([a, b]) => [0, 1, 2].map((x) => at[x] + T[x] * t + u[x] * a + v[x] * b)));
    this.loft(k, rings, { cap: o.cap === undefined ? true : o.cap });
  }
  // 貼在曲面上的貼片：f(s, t) 給出曲面上的點，s、t 都是 0..1
  patch(k, f, ns, nt, dir) {
    const list = (n) => (Array.isArray(n) ? n : range(0, 1, n));
    this.loft(k, list(ns).map((s) => list(nt).map((t) => f(s, t))), { closed: false, dir });
  }
  geometry(k, M) {
    const G = this.g[k];
    if (!G) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(G.n, 3));
    g.setIndex(G.i);
    if (M) g.applyMatrix4(M);
    return g;
  }
}

// ------------------------------------------------------------ 車身曲面
// 車身主體：從龍頭管往下、經過跨越的低處、再往後升到坐墊下面和尾巴
const BODY = {
  top: smooth([[0.27, 0.79], [0.2, 0.715], [0.12, 0.625], [0.04, 0.565], [-0.04, 0.55], [-0.1, 0.59], [-0.15, 0.675], [-0.2, 0.708], [-0.45, 0.712], [-0.7, 0.745], [-0.9, 0.79], [-0.985, 0.8]]),
  bot: smooth([[0.27, 0.64], [0.2, 0.58], [0.12, 0.5], [0.04, 0.435], [-0.04, 0.405], [-0.14, 0.41], [-0.26, 0.45], [-0.42, 0.52], [-0.6, 0.585], [-0.8, 0.665], [-0.92, 0.71], [-0.985, 0.74]]),
  w: smooth([[0.27, 0.05], [0.15, 0.056], [0.04, 0.062], [-0.05, 0.076], [-0.15, 0.102], [-0.3, 0.117], [-0.5, 0.12], [-0.7, 0.11], [-0.85, 0.09], [-0.95, 0.07], [-0.985, 0.055]]),
  p: smooth([[0.27, 2.2], [0, 2.4], [-0.2, 2.9], [-0.9, 2.7]]),
};
const bodyRing = (n, z) => { const t = BODY.top(z), b = BODY.bot(z); return ring(n, BODY.w(z), (t - b) / 2, BODY.p(z)).map(([x, y]) => [x, (t + b) / 2 + y, z]); };
// 車身側面在 (z, y) 的 x
function bodyX(z, y) {
  const t = BODY.top(z), b = BODY.bot(z), p = BODY.p(z), h = (t - b) / 2, q = min(0.985, abs(y - (t + b) / 2) / h);
  return BODY.w(z) * pow(1 - pow(q, p), 1 / p);
}
// 高度用比例寫：0 = 車身下緣，1 = 上緣
const bodyAt = (sd, z, f, e) => { const y = lerp(BODY.bot(z), BODY.top(z), f); return [sd * (bodyX(z, y) + e), y, z]; };

const ZS = [0.26, 0.17, 0.1, 0.04, -0.025, -0.09, -0.145, -0.2, -0.36, -0.54, -0.72, -0.88, -0.985]; // 車身的切面位置

// 前罩：包住前叉上段的鼻子
const NOSE = {
  zf: smooth([[0.945, 0.325], [0.9, 0.365], [0.8, 0.425], [0.7, 0.476], [0.64, 0.505], [0.615, 0.5]]),
  w: smooth([[0.945, 0.068], [0.88, 0.098], [0.79, 0.12], [0.7, 0.117], [0.64, 0.096], [0.615, 0.08]]),
};
const NY = [0.945, 0.91, 0.86, 0.79, 0.72, 0.66, 0.63, 0.615];
const noseAt = (y, a, e = 0) => { // a：-1（右邊）..0（正前方）..1（左邊）
  const t = a * PI / 2, s = sin(t), c = cos(t), w = NOSE.w(y) + e, zb = min(0.3, WING.zc(y) - WING.sw(y) * pow(NOSE.w(y) / WING.xo(y), 2.3) - 0.004), d = NOSE.zf(y) - zb + e;
  return [w * sign(s) * pow(abs(s), 0.85), y, zb + d * pow(abs(c), 0.95)];
};
// 腿盾：左右兩片，往後彎著包住騎士的小腿
const WING = {
  zc: smooth([[0.9, 0.262], [0.8, 0.3], [0.7, 0.325], [0.6, 0.327], [0.5, 0.31], [0.4, 0.283], [0.3, 0.25], [0.25, 0.232]]),
  xo: smooth([[0.9, 0.115], [0.84, 0.165], [0.76, 0.2], [0.65, 0.215], [0.5, 0.21], [0.38, 0.195], [0.3, 0.172], [0.25, 0.145]]),
  xi: smooth([[0.9, 0.0], [0.6, 0.0], [0.53, 0.035], [0.45, 0.078], [0.3, 0.092], [0.25, 0.1]]),
  sw: smooth([[0.9, 0.06], [0.75, 0.115], [0.55, 0.135], [0.4, 0.125], [0.25, 0.09]]),
};
const WY = [0.9, 0.84, 0.74, 0.62, 0.5, 0.38, 0.3, 0.25]; // 腿盾的切面高度（彩條要用同一組，才會貼合）
const wingAt = (sd, y, u, e = 0) => { // u：0 內緣 .. 1 外緣
  const xo = WING.xo(y), x = lerp(WING.xi(y), xo, u), q = x / xo;
  return [sd * (x + e * 0.6 * q), y, WING.zc(y) - WING.sw(y) * pow(q, 2.3) + e * (1 - 0.4 * q)];
};

// ------------------------------------------------------------ 輪子（輪軸在原點）
function buildWheel(lod, front) {
  const K = new Kit(), seg = [8, 12, 24][lod];
  const lathe = (k, prof, s, cap) => K.loft(k, prof.map(([r, x]) => range(0, 1, s).slice(0, s).map((a) => [x, sin(a * 2 * PI) * r, cos(a * 2 * PI) * r])), { cap });
  const torus = (k, prof, s, flip) => { // 輪廓繞一圈；法線在接縫處要接得起來，所以沿輪廓方向疊
    K.loft(k, prof.map(([r, x]) => range(0, 1, s).slice(0, s).map((a) => [x, sin(a * 2 * PI) * r, cos(a * 2 * PI) * r])), { flip });
  };
  const band = (k, prof, s, sd) => K.loft(k, prof.map(([r, x]) => range(0, 1, s).slice(0, s).map((a) => [x, sin(a * 2 * PI) * r, cos(a * 2 * PI) * r])), { dir: [sd, 0, 0] });
  if (lod === 0) {
    torus('tire', [[R - 0.055, 0.036], [R, 0], [R - 0.055, -0.036]], 8);
    return K;
  }
  // 輪胎：圓弧胎面、胎壁（內側被鋼圈蓋住，不用做）
  torus('tire', lod === 2 ? [[R - 0.05, 0.034], [R - 0.018, 0.032], [R, 0], [R - 0.018, -0.032], [R - 0.05, -0.034]]
    : [[R - 0.053, 0.036], [R, 0], [R - 0.053, -0.036]], seg);
  // 鍍鉻鋼圈
  if (lod === 2) torus('chrome', [[R - 0.049, 0.036], [R - 0.074, 0.013], [R - 0.074, -0.013], [R - 0.049, -0.036]], seg, true); // 看得到的是朝輪軸的那一面
  else for (const sd of [1, -1]) band('chrome', [[R - 0.051, sd * 0.037], [R - 0.074, sd * 0.012]], seg, sd);
  // 鼓式煞車的輪轂
  const s = lod === 2 ? 10 : 6, r = front ? 0.062 : 0.07;
  if (lod === 2) lathe('alu', [[0.03, -0.062], [r, -0.047], [r, -0.012], [0.036, 0.0], [0.036, 0.02], [r - 0.012, 0.038]], s, true);
  else lathe('alu', [[r, -0.045], [r, -0.01], [0.04, 0.04]], s, true);
  // 鋼絲：交叉編，左右兩面各一半
  const n = lod === 2 ? 28 : 8, q = lod === 2 ? 0.0024 : 0.0045;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * PI, sd = i % 2 ? 1 : -1, tw = (i % 4 < 2 ? 1 : -1) * (lod === 2 ? 0.62 : 0.3);
    const h = [sd * 0.034, sin(a + tw) * (r - 0.014), cos(a + tw) * (r - 0.014)], e = [sd * 0.006, sin(a) * (R - 0.073), cos(a) * (R - 0.073)];
    { const u = unit([0, -(e[2] - h[2]), e[1] - h[1]]).map((v) => v * q); K.patch('chrome', (S, t) => { const b = t ? e : h, g = S ? 1 : -1; return [b[0], b[1] + u[1] * g, b[2] + u[2] * g]; }, 1, 1, [sd, 0, 0]); }
  }
  return K;
}

// 貼著輪子的土除：角度從 a0 到 a1（0 = 正前方，90 度 = 正上方），切面是倒 U 形
function fender(K, k, cy, cz, rad, a0, a1, hw, drop, n, m) {
  const rows = range(0, 1, n).map((t) => {
    const a = lerp(a0, a1, t), e = pow(abs(t * 2 - 1), 6), w = hw * (1 - 0.28 * e), dr = drop * (1 - 0.35 * e);
    const outer = range(-1, 1, m).map((u) => { const r = rad - dr * pow(abs(u), 3.2); return [w * sign(u) * pow(abs(u), 0.8), cy + sin(a) * r, cz + cos(a) * r]; });
    const inner = [0].map((u) => { const r = rad - 0.007 - dr * (u ? 0.8 : 0); return [w * u, cy + sin(a) * r, cz + cos(a) * r]; });
    return [...outer, ...inner];
  });
  K.loft((i, j) => (j < m ? k : 'dark'), rows, { cap: k });
}

// ------------------------------------------------------------ 不會轉的部分
function buildBody(lod) {
  const K = new Kit(), D = lod === 2, F = lod >= 1;

  // 車身
  const zs = D ? ZS
    : F ? [0.26, 0.12, 0.02, -0.06, -0.16, -0.36, -0.7, -0.985] : [0.25, 0.02, -0.16, -0.985];
  K.loft('paint', zs.map((z) => bodyRing(D ? 12 : F ? 6 : 4, z)), { cap: true });

  // 坐墊：前窄後寬的雙人長坐墊，後座高一階，前端往下包
  const ST = smooth([[-0.085, 0.70], [-0.11, 0.738], [-0.16, 0.758], [-0.25, 0.762], [-0.42, 0.768], [-0.5, 0.792], [-0.62, 0.803], [-0.76, 0.812], [-0.82, 0.802], [-0.85, 0.77]]);
  const SW = smooth([[-0.085, 0.04], [-0.12, 0.07], [-0.25, 0.108], [-0.4, 0.124], [-0.55, 0.12], [-0.76, 0.105], [-0.82, 0.088], [-0.85, 0.06]]);
  const seatB = (z) => BODY.top(z) - 0.028;
  const sz = D ? [-0.085, -0.105, -0.155, -0.27, -0.42, -0.53, -0.67, -0.79, -0.85] : F ? [-0.085, -0.14, -0.42, -0.52, -0.79, -0.85] : [-0.09, -0.45, -0.85];
  const seatRing = (z, n) => { const t = ST(z), b = min(seatB(z), t - 0.01); return ring(n, SW(z), (t - b) / 2, 3.1).map(([x, y]) => [x * (y > 0 ? 0.94 : 1), (t + b) / 2 + y, z]); };
  K.loft('seat', sz.map((z) => seatRing(z, D ? 12 : F ? 6 : 4)), { cap: true });
  if (D) K.both((sd) => { // 坐墊下緣的滾邊
    const line = [-0.13, -0.17, -0.25, -0.41, -0.54, -0.68, -0.79, -0.83].map((z) => { const b = seatB(z), t = ST(z), h = (t - b) / 2, y = max(b + 0.02, BODY.top(z) - 0.006); const q = min(0.98, abs(y - (t + b) / 2) / h); return [sd * (SW(z) * pow(1 - pow(q, 3.1), 1 / 3.1) + 0.003), y, z]; });
    K.patch('grey', (s, t) => { const q = line[Math.round(s * 7)]; return [q[0], q[1] + (t - 0.5) * 0.008, q[2]]; }, 7, 1, [sd, 0, 0]);
  });

  // 腿盾
  const wy = D ? WY : F ? [0.9, 0.8, 0.6, 0.42, 0.25] : [0.9, 0.6, 0.25];
  const wn = D ? 4 : F ? 2 : 1;
  K.both((sd) => {
    const rows = wy.map((y) => {
      const fr = range(0, 1, wn).map((u) => wingAt(sd, y, u));
      const bk = range(1, 0, D ? 2 : 1).map((u) => { const q = wingAt(sd, y, u * 0.97 + 0.01, -0.012); return [q[0], q[1] + 0.001, q[2] - 0.002]; });
      return [...fr, ...bk];
    });
    K.loft((i, j) => (j < wn || j === rows[0].length - 1 ? 'paint' : 'grey'), rows, { cap: 'paint' });
  });
  // 前罩
  const ny = D ? NY : F ? [0.945, 0.86, 0.75, 0.615] : [0.945, 0.8, 0.615];
  const nn = D ? 8 : F ? 4 : 2;
  K.loft('paint', ny.map((y) => range(-1, 1, nn).map((a) => noseAt(y, a))), { cap: 'dark', closed: false, dir: [0, 0, 1] });

  // 彩條：前罩兩側一道往後掃的斜帶、腿盾一道、側蓋一道長箭形
  if (F) {
    const E = 0.0045, inside = (list, a, b) => [a, ...list.filter((q) => q > min(a, b) + 0.012 && q < max(a, b) - 0.012).sort((p, q) => (b > a ? p - q : q - p)), b];
    K.both((sd) => {
      // 前罩：由下往上收尖的一道斜帶
      const n0 = inside(NY, 0.645, 0.9).map((y) => (y - 0.645) / 0.255);
      K.patch('accent', (s, t) => { const y = 0.645 + s * 0.255; return noseAt(y, sd * lerp(0.26 + s * 0.42, 0.62 + s * 0.12, t), E); }, D ? n0 : 2, D ? 2 : 1, [sd * 0.5, 0, 1]);
      if (D) K.patch('dark', (s, t) => noseAt(0.645 + s * 0.255, sd * (0.66 + s * 0.12 + t * 0.05 * (1 - s)), E), n0, 1, [sd, 0, 0.3]);
      // 腿盾：沿外緣往下掃的尖條
      const stripe = (k, y0, y1, u0, u1) => { const L = inside(WY, y0, y1); K.patch(k, (s, t) => { const y = lerp(y0, y1, s), w = pow(sin(PI * min(1, 0.12 + s * 0.88)), 0.7); return wingAt(sd, y, lerp(u0, u0 + (u1 - u0) * w, t), E); }, D ? L.map((y) => (y - y0) / (y1 - y0)) : 3, D ? 2 : 1, [sd * 0.4, 0, 1]); };
      stripe('accent', 0.3, 0.74, 0.84, 0.6);
      if (D) stripe('dark', 0.32, 0.7, 0.535, 0.475);
      // 側蓋：一道往車尾收尖的速度線，上下各配一條細線
      const band = (k, f0, f1, g0, g1, z0, z1, skew = 0) => K.patch(k, (s, t) => { const z = lerp(z0, z1, s) + skew * t * (1 - s), a = lerp(f0, g0, s), b = lerp(f1, g1, s); return bodyAt(sd, z, lerp(a, b, t), E); }, D ? inside(ZS, z0, z1).map((z) => (z - z0) / (z1 - z0)) : 3, D && f1 - f0 > 0.1 ? 2 : 1, [sd, 0, 0]);
      band('accent', 0.18, 0.5, 0.56, 0.62, -0.2, -0.95, 0.045);
      if (D) {
        band('dark', 0.09, 0.13, 0.42, 0.47, -0.2, -0.84);
        band('accent', 0.57, 0.605, 0.69, 0.7, -0.2, -0.84);
        K.patch('seam', (s, t) => bodyAt(sd, -0.115 - s * 0.035 + t * 0.005, lerp(0.06, 0.93, s), 0.003), 5, 1, [sd, 0, 0]); // 側蓋的接縫
      }
    });
  }

  // 後土除：貼著後輪的黑色內土除，往後延伸成車牌板
  fender(K, 'dark', R, AXR, 0.332, D ? 0.12 : 0.2, PI - 0.36, 0.056, 0.035, D ? 9 : F ? 6 : 2, D ? 5 : 2);
  // 尾燈：順著車尾包起來
  if (F) {
    const lens = [[-0.955, 1.06], [-0.982, 1.09], [-0.984, 1.0], [-1.004, 0.9], [-1.012, 0.55]].filter((_, i) => D || (i > 0 && i < 4)).map(([z, s]) => ring(D ? 8 : 6, 0.062 * s, 0.033 * s, 3).map(([x, y]) => [x, 0.772 + y, z]));
    K.loft((i) => (i < (D ? 2 : 1) ? 'dark' : 'tail'), lens, { cap: 'tail' });
    K.both((sd) => { // 方向燈：短桿 + 水滴形燈殼
      K.tube('dark', [[sd * 0.05, 0.705, -0.92], [sd * 0.115, 0.7, -0.94]], 0.008, D ? 4 : 3, 1, false);
      if (D) K.lathe('dark', [sd * 0.135, 0.7, -0.905], [0, 0, -1], [[0.014, 0], [0.027, 0.04]], 7, { sx: 1.25, p: 2.4 });
      K.lathe('amber', [sd * 0.135, 0.7, -0.945], [0, 0, -1], D ? [[0.027, 0], [0.022, 0.013], [0.01, 0.018]] : [[0.027, -0.03], [0.024, 0.012]], D ? 7 : 4, { sx: 1.25, p: 2.4 });
    });
  } else K.loft('tail', [-0.96, -1.0].map((z) => ring(4, 0.075, 0.04, 2).map(([x, y]) => [x, 0.772 + y, z])), { cap: true });
  // 車牌板
  {
    const w = 0.108, y0 = 0.51, y1 = 0.645, z0 = -0.985, z1 = -0.955;
    if (!F) K.patch('dark', (s, t) => [lerp(-w, w, t), lerp(y0, y1, s), lerp(z0, z1, s)], 1, 1, [0, 0, -1]);
    else K.loft('dark', [0, 0.012].map((d) => [[-w, y0, z0 + d], [w, y0, z0 + d], [w, y1, z1 + d], [-w, y1, z1 + d]]), { cap: true });
    if (F) K.tube('dark', [[0, 0.7, -0.89], [0, 0.6, -0.955]], 0.022, D ? 5 : 3, 1, false);
    if (!D) { // 遠看的車牌：黑底兩行白字
      const strip = (a, b, hw) => K.patch('white', (s, t) => [lerp(-hw, hw, t), lerp(y0, y1, lerp(a, b, s)), lerp(z0, z1, lerp(a, b, s)) - 0.004], 1, 1, [0, 0, -1]);
      if (F) { strip(0.14, 0.42, 0.07); strip(0.58, 0.86, 0.055); }
    }
  }
  // 後扶手
  if (F) K.tube('chrome', [[0.108, 0.722, -0.56], [0.134, 0.77, -0.68], [0.13, 0.822, -0.82], [0.1, 0.848, -0.93], [0, 0.853, -0.965], [-0.1, 0.848, -0.93], [-0.13, 0.822, -0.82], [-0.134, 0.77, -0.68], [-0.108, 0.722, -0.56]], 0.0098, D ? 4 : 3, D ? 12 : 6, false);
  else K.tube('chrome', [[0.12, 0.76, -0.68], [0, 0.85, -0.96], [-0.12, 0.76, -0.68]], 0.012, 3, 2, false);

  // ---------- 引擎：圓滑的曲軸箱、左右圓蓋、往前躺的汽缸（一片片散熱片）
  if (F) {
    const out = [[0.1, 0.35], [0.115, 0.3], [0.095, 0.23], [0.03, 0.182], [-0.08, 0.17], [-0.17, 0.195], [-0.215, 0.255], [-0.21, 0.325], [-0.15, 0.375], [-0.03, 0.39], [0.05, 0.385]];
    const ec = [-0.05, 0.28];
    K.loft('alu', (D ? [[-0.09, 0.86], [-0.066, 1], [0.066, 1], [0.09, 0.86]] : [[-0.09, 0.9], [0.09, 0.9]])
      .map(([x, s]) => out.filter((_, i) => D || i % 2 === 0).map(([z, y]) => [x, ec[1] + (y - ec[1]) * s, ec[0] + (z - ec[0]) * s])), { cap: true });
    const sc = D ? 12 : 6;
    K.lathe('alu', [-0.085, 0.278, -0.095], [-1, 0, 0], D ? [[0.088, 0], [0.087, 0.018], [0.07, 0.033], [0.07, 0.033], [0.062, 0.026]] : [[0.088, 0], [0.08, 0.03]], sc); // 離合器蓋（右）
    K.lathe('alu', [0.085, 0.285, -0.01], [1, 0, 0], D ? [[0.078, 0], [0.077, 0.02], [0.056, 0.037], [0.056, 0.037], [0.05, 0.032]] : [[0.078, 0], [0.07, 0.034]], sc); // 發電機蓋（左）
    if (D) {
    }
    const ax = unit([0, 0.14, 1]), C0 = [0, 0.315, 0.09], fins = [];
    if (D) for (let i = 0; i < 5; i++) { const t = i * 0.0172; fins.push([0.047, t], [0.067, t + 0.0086]); }
    else fins.push([0.06, 0], [0.06, 0.085]);
    K.lathe('alu', C0, ax, fins, D ? 7 : 4, { p: 3.4, cap: false });
    K.lathe('alu', C0, ax, D ? [[0.05, 0.085], [0.059, 0.09], [0.059, 0.125], [0.04, 0.156]] : [[0.058, 0.085], [0.045, 0.15]], D ? 8 : 4, { p: 3 });
    if (D) {
      K.lathe('chrome', [0, 0.365, 0.2], [0, 1, 0.1], [[0.024, 0], [0.02, 0.024]], 7);
      K.lathe('chrome', [0.05, 0.335, 0.195], [1, 0.1, 0], [[0.026, 0], [0.022, 0.013]], 8);
      // 化油器、進氣管、火星塞線
      K.tube('dark', [[0, 0.37, 0.17], [0.015, 0.42, 0.13], [0.02, 0.43, 0.06]], 0.017, 5, 4, false);
      K.lathe('alu', [0.02, 0.445, 0.05], [0, -1, 0], [[0.024, 0], [0.026, 0.03], [0.018, 0.055]], 6);
      K.tube('dark', [[-0.055, 0.33, 0.2], [-0.09, 0.36, 0.17], [-0.06, 0.43, 0.09]], 0.004, 3, 4, false);
    }
    // 引擎和車身之間的車架與吊架
    K.tube('dark', [[0, 0.46, 0.02], [0, 0.4, -0.12], [0, 0.42, -0.25]], 0.034, D ? 6 : 3, 2, false);
    K.both((sd) => K.tube('dark', [[sd * 0.045, 0.32, -0.2], [sd * 0.06, 0.44, -0.24], [sd * 0.075, 0.56, -0.36]], 0.016, D ? 5 : 3, D ? 2 : 1, false));
  } else K.loft('alu', [[-0.1, 0.8], [0, 1.1], [0.1, 0.8]].map(([x, s]) => [[0.24, 0.32], [0.05, 0.18], [-0.18, 0.2], [-0.2, 0.36], [0.05, 0.42]].map(([z, y]) => [x, 0.3 + (y - 0.3) * s, z])), { cap: true });

  // ---------- 排氣管（右側）
  const M0 = [-0.142, 0.222, -0.235], Mx = unit([-0.012, 0.115, -0.62]);
  if (F) {
    K.tube('chrome', [[-0.012, 0.28, 0.205], [-0.03, 0.215, 0.215], [-0.075, 0.165, 0.15], [-0.105, 0.155, 0.02], [-0.125, 0.18, -0.12], M0], 0.0145, D ? 6 : 3, D ? 10 : 5, false);
    K.lathe('dark', M0, Mx, D ? [[0.016, -0.02], [0.032, 0.035], [0.046, 0.1], [0.048, 0.57], [0.048, 0.57], [0.051, 0.575], [0.045, 0.6]] : [[0.016, -0.02], [0.046, 0.1], [0.045, 0.6]], D ? 10 : 5);
    if (D) K.lathe('chrome', M0, Mx, [[0.014, 0.6], [0.014, 0.635]], 7, { cap: 'seam' });
    // 隔熱板：罩在消音器外側的弧形鋼片，中間有散熱孔
    const u = unit(cross([0, 1, 0], Mx)), v = cross(Mx, u);
    const hs = (t, a, r) => [0, 1, 2].map((q) => M0[q] + Mx[q] * t + (-u[q] * sign(u[0]) * cos(a) + v[q] * sin(a)) * r);
    const tipw = (s) => 0.98 * pow(max(0, 1 - pow(abs(s * 2 - 1), 5)), 0.4) + 0.12;
    K.patch('chrome', (s, t) => hs(lerp(0.1, 0.47, s), (t * 2 - 1) * tipw(s) + 0.18, 0.056), D ? [0, 0.06, 0.2, 0.8, 0.94, 1] : 1, D ? 4 : 1, [-1, 0.15, 0]);
    if (D) for (let i = 0; i < 6; i++) K.patch('dark', (s, t) => hs(0.165 + i * 0.045 + s * 0.022 + t * 0.012, 0.18 + (t - 0.5) * 0.75, 0.0605), 1, 2, [-1, 0.15, 0]);
  } else K.loft('dark', [[-0.1, 0.17, 0.12, 0.02], [-0.142, 0.22, -0.26, 0.045], [-0.155, 0.335, -0.85, 0.05]].map(([x, y, z, r]) => ring(4, r, r, 2).map(([a, b]) => [x + a, y + b, z])), { cap: true });

  // ---------- 搖臂、鏈條蓋（左側，全包式）、雙避震
  if (F) {
    K.both((sd) => K.tube('dark', [[sd * 0.07, 0.315, -0.17], [sd * (sd > 0 ? 0.108 : 0.088), 0.3, -0.36], [sd * (sd > 0 ? 0.108 : 0.092), R, AXR - 0.03]], (t) => 0.018 - t * 0.003, D ? 5 : 3, D ? 2 : 1, false));
    const m = D ? 6 : 2, out = [], a = [-0.145, 0.292, 0.066], b = [AXR, R, 0.056]; // [z, y, 半徑]
    for (let i = 0; i <= m; i++) { const t = -PI / 2 + (i / m) * PI; out.push([a[0] + cos(t) * a[2], a[1] + sin(t) * a[2], a]); }
    for (let i = 0; i <= m; i++) { const t = PI / 2 + (i / m) * PI; out.push([b[0] + cos(t) * b[2], b[1] + sin(t) * b[2], b]); }
    const cc = (x, d) => out.map(([z, y, c]) => { const l = hypot(z - c[0], y - c[1]) || 1; return [x, y - ((y - c[1]) / l) * d, z - ((z - c[0]) / l) * d]; });
    K.loft('trim', D ? [cc(0.068, 0), cc(0.09, 0), cc(0.098, 0.009)] : [cc(0.068, 0), cc(0.096, 0.004)], { cap: true });
    K.lathe('chrome', [-0.125, R, AXR], [1, 0, 0], [[0.012, 0], [0.012, 0.25]], D ? 6 : 3);
    K.both((sd) => {
      const p0 = [sd * 0.127, 0.6, -0.515], p1 = [sd * 0.122, 0.318, AXR + 0.012], ax = sub(p1, p0), L = hypot(...ax);
      if (!D) { K.lathe('chrome', p0, ax, [[0.024, 0], [0.024, L * 0.4]], 4, { cap: false }); K.lathe('red', p0, ax, [[0.021, L * 0.4], [0.021, L * 0.9]], 4, { cap: false }); return; }
      K.lathe('chrome', p0, ax, [[0.017, -0.006], [0.026, 0.004], [0.026, 0.104]], 7);
      const n = 5, pr = [];
      for (let i = 0; i < n; i++) { const t = 0.104 + i * 0.027; pr.push([0.0145, t], [0.024, t + 0.0135]); }
      K.lathe('red', p0, ax, pr, 5, { cap: false });
      K.lathe('dark', p0, ax, [[0.025, 0.238], [0.013, 0.253], [0.013, L]], 6, { cap: false });
    });
    // 後煞車拉桿、扭力臂
    if (D) { K.tube('dark', [[-0.075, 0.225, AXR + 0.05], [-0.072, R, AXR]], 0.007, 4, 1, false); }
  } else K.both((sd) => K.tube('chrome', [[sd * 0.127, 0.6, -0.51], [sd * 0.12, 0.3, AXR]], 0.024, 4, 1, false));

  // ---------- 腳踏、踏板桿
  if (F) {
    K.tube('dark', [[-0.13, 0.262, -0.02], [-0.1, 0.225, -0.02], [0.1, 0.225, -0.02], [0.13, 0.262, -0.02]], 0.009, D ? 4 : 3, D ? 5 : 1, false);
    K.both((sd) => {
      K.lathe('trim', [sd * 0.125, 0.262, -0.02], [sd, 0, 0], D ? [[0.0165, 0], [0.018, 0.1], [0.013, 0.108]] : [[0.017, 0], [0.017, 0.106]], D ? 6 : 3, { sx: 1.3 });
      if (D) K.lathe('trim', [sd * 0.112, 0.335, -0.31], [sd * 0.75, 0.2, -0.6], [[0.013, 0], [0.013, 0.076]], 6); // 後座腳踏（收起）
    });
    if (D) {
      K.both((sd) => K.tube('dark', [[sd * 0.08, 0.4, -0.27], [sd * 0.105, 0.36, -0.29], [sd * 0.112, 0.335, -0.31]], 0.009, 4, 1, false));
      K.tube('chrome', [[-0.09, 0.225, -0.06], [-0.135, 0.215, 0.04], [-0.145, 0.235, 0.12]], 0.006, 4, 3, false); // 後煞車踏板
      K.lathe('trim', [-0.115, 0.24, 0.125], [-1, 0, 0], [[0.012, 0], [0.012, 0.05]], 5, { sx: 1.6 });
      K.tube('chrome', [[0.1, 0.225, -0.06], [0.135, 0.222, -0.05], [0.138, 0.225, 0.07], [0.138, 0.232, 0.1]], 0.006, 4, 3, false); // 打檔踏板
      K.lathe('trim', [0.12, 0.238, 0.1], [1, 0, 0], [[0.01, 0], [0.01, 0.05]], 5);
      K.tube('chrome', [[-0.1, 0.27, -0.17], [-0.135, 0.29, -0.175], [-0.14, 0.35, -0.21], [-0.145, 0.405, -0.225]], 0.0065, 4, 4, false); // 發動桿
      K.lathe('trim', [-0.14, 0.408, -0.226], [-1, 0.1, 0], [[0.009, 0], [0.009, 0.05]], 5);
    }
  }
  return K;
}

function buildStand(lod) {
  const K = new Kit();
  if (lod === 2) {
    K.tube('dark', [[0.085, 0.235, -0.115], [0.16, 0.14, -0.135], [0.248, 0.052, -0.165]], 0.009, 4, 2, false);
    K.lathe('dark', [0.25, 0.058, -0.165], [0.19, -1, 0], [[0.022, 0], [0.022, 0.01]], 6, { sx: 1.5 });
  } else K.tube('dark', [[0.085, 0.235, -0.115], [0.248, 0.046, -0.165]], 0.011, 3, 1, false);
  return K;
}

// ------------------------------------------------------------ 會跟著龍頭轉的部分（座標跟車身一樣，直行時的位置）
function buildSteer(lod) {
  const K = new Kit(), D = lod === 2, F = lod >= 1;
  const forkZ = (y) => AXF - (y - R) * Math.tan(RAKE);

  // 前叉：上段鍍鉻內管，下段鋁外管，輪軸
  K.both((sd) => {
    const x = sd * 0.068, at = (y) => [x, y, forkZ(y)];
    if (F) {
      const T = unit([0, cos(RAKE), -sin(RAKE)]);
      K.tube('chrome', [at(0.5), at(0.84)], 0.0135, D ? 7 : 3, 1, false);
      K.lathe('alu', [x, R - 0.02, forkZ(R) + 0.008], T, D ? [[0.014, -0.012], [0.021, 0], [0.0195, 0.225], [0.0245, 0.232], [0.0245, 0.255]] : [[0.02, -0.01], [0.022, 0.255]], D ? 6 : 4, { cap: false });
    } else K.tube('alu', [at(0.27), at(0.7)], 0.02, 3, 1, false);
  });
  if (D) K.lathe('chrome', [-0.095, R, AXF], [1, 0, 0], [[0.011, 0], [0.011, 0.19]], 5);
  // 前土除
  fender(K, 'paint', R, AXF, 0.322, 0.62, PI + 0.12, 0.056, 0.05, D ? 12 : F ? 6 : 3, D ? 6 : 2);
  if (D) {
    K.patch('accent', (s, t) => { const a = lerp(0.75, 2.0, s); return [(t - 0.5) * 0.02, R + sin(a) * 0.3245, AXF + cos(a) * 0.3245]; }, 8, 1, [0, 1, 0.2]); // 中線彩條
    K.tube('dark', [[-0.075, 0.42, 0.52], [-0.082, 0.62, 0.44], [-0.05, 0.8, 0.36]], 0.004, 3, 4, false); // 煞車線
    K.tube('dark', [[-0.052, R + 0.03, AXF - 0.03], [-0.08, 0.36, 0.56], [-0.075, 0.42, 0.52]], 0.004, 3, 2, false);
  }

  // ---------- 龍頭罩：沿左右方向疊切面，中間厚、兩邊收細
  const C = {
    z: smooth([[0, 0.222], [0.07, 0.217], [0.12, 0.2], [0.16, 0.18], [0.215, 0.152]]),
    y: smooth([[0, 1.0], [0.1, 0.998], [0.16, 0.99], [0.215, 0.984]]),
    a: smooth([[0, 0.092], [0.06, 0.088], [0.11, 0.07], [0.16, 0.045], [0.2, 0.03], [0.215, 0.024]]),
    b: smooth([[0, 0.064], [0.06, 0.061], [0.11, 0.046], [0.16, 0.031], [0.215, 0.02]]),
  };
  const cxs = D ? [-0.215, -0.165, -0.115, -0.06, 0, 0.06, 0.115, 0.165, 0.215] : F ? [-0.215, -0.09, 0.09, 0.215] : [-0.215, 0, 0.215];
  const cowl = (x, n) => { const q = abs(x); return ring(n, C.a(q), C.b(q), 2.3).map(([z, y]) => [x, C.y(q) + y + z * 0.12, C.z(q) + z]); };
  K.loft('paint', cxs.map((x) => cowl(x, D ? 12 : F ? 6 : 4)), { cap: true });
  // 車頭燈的燈座、鍍鉻框、燈罩（圓角梯形）
  const tilt = 0.1, HL = (z, s, w = 0.09, h = 0.064, n = D ? 14 : F ? 8 : 4) => ring(n, w * s, h * s, 2.7).map(([x, y]) => [x * (1 + y * 1.3), 0.99 + y + (z - 0.24) * -tilt + y * 0.0, z - y * 0.35]);
  if (F) K.loft('paint', (D ? [[0.25, 1.06], [0.3, 1.05], [0.33, 1.0]] : [[0.22, 1.04], [0.33, 1.02]]).map(([z, s]) => HL(z, s)));
  if (D) K.loft('chrome', [[0.328, 1.01], [0.338, 0.97], [0.334, 0.9]].map(([z, s]) => HL(z, s)));
  K.loft('head', (D ? [[0.333, 0.91], [0.346, 0.7], [0.3535, 0]] : F ? [[0.331, 1.0], [0.345, 0.6]] : [[0.24, 1.05], [0.34, 0.95]]).map(([z, s]) => HL(z, s)), { cap: true });
  if (F) K.both((sd) => { // 龍頭罩兩側的方向燈
    K.patch('amber', (s, t) => { const x = lerp(0.122, 0.188, s), a = lerp(-0.42, 0.62, t) * (1 - s * 0.25), e = 1.035 + 0.12 * sin(PI * s) * sin(PI * t); return [sd * x, C.y(x) + sin(a) * C.b(x) * e, C.z(x) + cos(a) * C.a(x) * e + 0.002]; }, D ? 4 : 1, D ? 4 : 1, [sd * 0.4, 0, 1]);
  });
  // 龍頭立管
  if (F) K.tube('dark', [[0, 0.72, axisZ(0.72)], [0, 0.97, axisZ(0.97)]], 0.035, D ? 7 : 3, 1, false);

  // ---------- 儀表座
  if (F) {
    const up = unit([0, 0.86, -0.5]);
    K.lathe('trim', [0, 1.035, 0.178], up, D ? [[0.052, -0.01], [0.05, 0.02], [0.045, 0.026]] : [[0.05, -0.01], [0.046, 0.026]], D ? 11 : 5, { sx: 1.5, p: 2.6, up: [0, 0, 1] });
  }
  // ---------- 把手：車把往後彎，橡膠握把、開關座、拉桿
  if (F) K.both((sd) => {
    const g0 = [sd * 0.2, 0.983, 0.155], g1 = [sd * 0.333, 0.972, 0.098], ax = sub(g1, g0), L = hypot(...ax);
    K.lathe('trim', g0, ax, D ? [[0.0235, 0], [0.0235, 0.028], [0.0165, 0.034], [0.018, 0.08], [0.0195, L]] : [[0.02, 0], [0.018, L]], D ? 7 : 4);
    // 拉桿
    if (D) {
      K.tube('dark', [[sd * 0.212, 0.985, 0.155], [sd * 0.222, 0.984, 0.185]], 0.011, 4, 1, false);
      K.tube('chrome', [[sd * 0.222, 0.984, 0.183], [sd * 0.262, 0.98, 0.182], [sd * 0.31, 0.974, 0.158], [sd * 0.342, 0.97, 0.152]], (t) => (t > 0.97 ? 0.0075 : 0.0055), 3, 5, false);
    } else K.tube('chrome', [[sd * 0.222, 0.984, 0.18], [sd * 0.338, 0.97, 0.15]], 0.007, 3, 1, false);
    // 後照鏡：細桿往外上彎，圓角鏡殼
    K.tube('trim', [[sd * 0.205, 0.995, 0.165], [sd * 0.222, 1.07, 0.172], [sd * 0.262, 1.135, 0.165], [sd * 0.285, 1.165, 0.158]], 0.0055, 3, D ? 5 : 1, false);
    const mc = [sd * 0.292, 1.188, 0.148], mr = (z, s, n) => ring(n, 0.058 * s, 0.037 * s, 2.7).map(([x, y]) => [mc[0] + x * cos(0.2) + sd * z * sin(0.2) * -1, mc[1] + y + x * sd * 0.12, mc[2] + z * cos(0.2) + x * sd * -0.2 + y * 0.08]);
    const n = D ? 10 : 5;
    K.loft('trim', (D ? [[0.026, 0.45], [0.018, 0.82], [-0.004, 1]] : [[0.02, 0.6], [-0.004, 1]]).map(([z, s]) => mr(z, s, n)), { cap: true });
    if (D) K.loft('mirror', [mr(-0.0055, 0.9, n), mr(-0.0065, 0, n)], { dir: [0, 0, -1] });
  }); else {
    K.tube('trim', [[-0.335, 0.973, 0.1], [0, 0.99, 0.2], [0.335, 0.973, 0.1]], 0.018, 3, 2, false);
    K.both((sd) => K.loft('trim', [0.17, 0.13].map((z, i) => ring(4, i ? 0.06 : 0.01, i ? 0.04 : 0.09, 2).map(([x, y]) => [sd * (i ? 0.29 : 0.22) + x, (i ? 1.185 : 1.08) + y, z]))));
  }
  return K;
}

// 前籃：鐵絲編的菜籃，掛在前罩前面，兩根支架撐到前輪軸
function buildBasket(lod) {
  const K = new Kit(), D = lod === 2;
  const y0 = 0.705, y1 = 0.915, zc = 0.625;
  const rect = (f, n) => { // f：0 底 .. 1 頂；圓角矩形
    const hw = lerp(0.125, 0.165, f), hd = lerp(0.095, 0.125, f), y = lerp(y0, y1, f);
    if (n === 4) return [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, c]) => [a * hw, y, zc + c * hd + f * 0.012]);
    const k = n / 4, rr = 0.045, o = [];
    for (let c = 0; c < 4; c++) for (let i = 0; i < k; i++) { const a = (c + i / (k - 1)) * PI / 2, q = (c + 0.5) * PI / 2; o.push([sign(cos(q)) * (hw - rr) + cos(a) * rr, y, zc + sign(sin(q)) * (hd - rr) + sin(a) * rr + f * 0.012]); }
    return o;
  };
  // 鐵絲做成薄片（材質雙面），框和支架是管子
  const loop = (f, n, r) => { const P = rect(f, n); K.loft('wire', [-r, r].map((d) => [...P, P[0]].map((q) => [q[0], q[1] + d, q[2]])), { closed: false, dir: [0, 0, 1] }); };
  if (lod === 0) { loop(0.95, 4, 0.012); loop(0.1, 4, 0.01); return K; } // 遠看只剩上下兩圈框
  const hoop = (f, n, r) => { const P = rect(f, n); K.loft('wire', [...P, P[0]].map((q) => { const d = unit([q[0], 0, q[2] - zc]); return [[1, 0], [-0.5, 0.87], [-0.5, -0.87]].map(([o, u]) => [q[0] + d[0] * o * r, q[1] + u * r, q[2] + d[2] * o * r]); })); };
  const nn = D ? 22 : 8, w = D ? 0.0021 : 0.004, T8 = rect(1, 8), B8 = rect(0, 8);
  // 直的鐵絲沿著四邊平均分
  const along = (P, t) => { const L = P.map((q, i) => hypot(P[(i + 1) % 8][0] - q[0], P[(i + 1) % 8][2] - q[2])); let d = t * L.reduce((x, y) => x + y, 0), i = 0; while (i < 7 && d > L[i]) d -= L[i++]; return [0, 1, 2].map((x) => lerp(P[i][x], P[(i + 1) % 8][x], min(1, d / L[i]))); };
  hoop(1, D ? 12 : 8, D ? 0.0058 : 0.008);
  loop(0, D ? 12 : 4, D ? 0.004 : 0.005);
  for (const f of D ? [0.25, 0.5, 0.75] : [0.5]) loop(f, D ? 12 : 8, w);
  for (let i = 0; i < nn; i++) { const a = along(B8, (i + 0.5) / nn), b = along(T8, (i + 0.5) / nn), u = unit([-(a[2] - zc), 0, a[0]]).map((v) => v * w); K.patch('wire', (s, t) => { const q = s ? b : a, g = t ? 1 : -1; return [q[0] + u[0] * g, q[1], q[2] + u[2] * g]; }, 1, 1, [a[0], 0, a[2] - zc]); }
  if (D) {
    for (const x of [-0.075, -0.025, 0.025, 0.075]) K.patch('wire', (s, t) => [x + (t - 0.5) * 0.004, y0, zc + (s - 0.5) * 0.186], 1, 1, [0, 1, 0]);
    for (const z of [-0.04, 0.04]) K.patch('wire', (s, t) => [(s - 0.5) * 0.244, y0, zc + z + (t - 0.5) * 0.004], 1, 1, [0, 1, 0]);
  }
  K.both((sd) => {
    K.tube('wire', D ? [[sd * 0.095, R + 0.01, AXF], [sd * 0.1, 0.5, AXF + 0.005], [sd * 0.1, y0, zc + 0.02]] : [[sd * 0.095, R + 0.01, AXF], [sd * 0.1, y0, zc]], 0.0055, D ? 4 : 3, D ? 2 : 1, false);
    if (D) K.tube('wire', [[sd * 0.05, 0.84, 0.38], [sd * 0.06, 0.835, zc - 0.11]], 0.0055, 4, 1, false);
  });
  return K;
}

// ------------------------------------------------------------ 可以騎的車
const COLORS = {
  dark: 0x1b1d20, trim: 0x24272b, seam: 0x0b0c0d, seat: 0x17181a, grey: 0x8b9094, chrome: 0xc4cace, alu: 0x9aa0a4, tire: 0x17181a, rim: 0x9aa0a4,
  head: 0xf3f1e6, tail: 0xc4201a, amber: 0xf08a12, mirror: 0x9fb4c2, white: 0xe8e6de, red: 0xb51d1d, wire: 0x2a2d31,
};
let serial = 0;
const plateText = (n) => { const h = (Math.imul(n + 11, 2654435761) >>> 0); return ['QA' + 'ABCDEFGHJKLM'[h % 12], String(1000 + ((h >>> 5) % 8999))]; };

export function createScooter(color, opts = {}) {
  const id = serial++;
  if (color === undefined) color = SCOOTER_COLORS[id % SCOOTER_COLORS.length].paint;
  const scheme = schemeOf(color);
  const v = new Vehicle('scooter', {
    label: '摩托車', mass: 110, wheelbase: 1.24, wheelR: 0.3,
    maxSpeed: 30, accel: 8.2, brake: 15, maxReverse: 2.2, reverseAccel: 4,
    roll: 0.35, drag: 0.0012, hbDecel: 5.5,
    grip: 9.5, gripDrift: 2.6, maxSteer: 0.62, latAcc: 9.5,
    steerRate: 3.6, steerReturn: 6.5, bounce: 0.25, diveK: 0.004,
    circles: [-0.5, 0.45], radius: 0.42,
    seatPos: [0, 0.868 - SIT_HIP, -0.285], exit: [[0.85, 0, -0.1], [-0.85, 0, -0.1], [0, 0, -1.5]],
    reach: 2.1, camDist: 5.6, camHeight: 1.25,
  });
  v.color = color;
  const C = COLORS, decal = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 };
  const mats = {
    paint: mat(scheme.paint, { roughness: 0.26, metalness: 0.2, side: THREE.DoubleSide }), accent: mat(scheme.accent, { roughness: 0.3, metalness: 0.1, ...decal }),
    dark: mat(C.dark, { roughness: 0.7 }), trim: mat(C.trim, { roughness: 0.55 }), seam: mat(C.seam, decal), seat: mat(C.seat, { roughness: 0.62 }), grey: mat(C.grey, { roughness: 0.65 }),
    chrome: mat(0xd2d7db, { roughness: 0.22, metalness: 0.65, side: THREE.DoubleSide }), alu: mat(0xa4aaae, { roughness: 0.42, metalness: 0.45 }), tire: mat(C.tire, { roughness: 0.95 }),
    head: mat(0xfdfbf0, { emissive: 0x8f8a78, roughness: 0.12, metalness: 0.2 }), tail: mat(0xd01f18, { emissive: 0x5a0a07, roughness: 0.2 }), amber: mat(C.amber, { emissive: 0x5a3000, roughness: 0.25, ...decal }),
    mirror: mat(C.mirror, { roughness: 0.08, metalness: 0.8 }), red: mat(C.red, { roughness: 0.4, metalness: 0.1 }), wire: mat(C.wire, { roughness: 0.5, metalness: 0.4, side: THREE.DoubleSide }),
  };
  const SHADOW = new Set(['paint', 'dark', 'seat', 'tire', 'alu', 'trim']);
  const mount = (K, parent) => { for (const k of Object.keys(K.g)) { const m = new THREE.Mesh(K.geometry(k), mats[k]); m.castShadow = SHADOW.has(k); m.receiveShadow = true; parent.add(m); } };

  const B = v.body;
  B.position.y = 0.022; // 路面比地面高幾公分，輪胎才不會陷進去
  mount(buildBody(2), B);
  v.stand = new THREE.Group();
  mount(buildStand(2), v.stand);
  B.add(v.stand);

  // 真的有字的車牌（機車牌兩行）
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.125), mat(0xffffff, { map: plateTexture(opts.plate || plateText(id)), roughness: 0.5 }));
  plate.position.set(0, 0.5775, -0.974);
  plate.rotation.order = 'YXZ';
  plate.rotation.set(-0.219, PI, 0);
  B.add(plate);

  // 轉向：真的沿著後傾的轉向軸轉
  const H = new THREE.Vector3(0, 0.8, axisZ(0.8));
  const head = new THREE.Group(), pivot = new THREE.Group(), steer = new THREE.Group();
  head.position.copy(H); head.rotation.x = -RAKE;
  steer.rotation.x = RAKE;
  steer.position.copy(H).negate().applyAxisAngle(new THREE.Vector3(1, 0, 0), RAKE);
  B.add(head); head.add(pivot); pivot.add(steer);
  v.steerPivots.push(pivot);
  mount(buildSteer(2), steer);
  if (opts.basket !== false) mount(buildBasket(2), steer);
  // 儀表面板
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.118, 0.076), mat(0xffffff, { map: dialTexture(), roughness: 0.25, emissive: 0x222222 }));
  const n = unit([0, 0.86, -0.5]);
  dial.position.set(0, 1.035 + n[1] * 0.0275, 0.178 + n[2] * 0.0275);
  dial.up.set(0, 0, 1);
  dial.lookAt(n[0] * 9, dial.position.y + n[1] * 9, dial.position.z + n[2] * 9);
  steer.add(dial);

  for (const [parent, z, front] of [[steer, AXF, true], [B, AXR, false]]) {
    const w = new THREE.Group();
    w.position.set(0, R, z);
    mount(buildWheel(2, front), w);
    parent.add(w);
    v.spinners.push(w);
  }

  const spot = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  v.anchors = { handL: spot(steer, 0.298, 1.01, 0.056), handR: spot(steer, -0.294, 0.992, 0.052), footL: spot(B, 0.178, 0.365, -0.075), footR: spot(B, -0.178, 0.365, -0.075) };
  v.lean = 0.2; // 騎車時上半身往前傾
  v.seat.position.set(...v.P.seatPos);
  return v;
}

let dialTex = null;
function dialTexture() {
  return dialTex || (dialTex = canvasTexture(256, 164, (g, w, h) => {
    g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h * 0.86;
    g.strokeStyle = '#f2f0e6'; g.fillStyle = '#f2f0e6'; g.lineWidth = 3; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'bold 17px Arial, sans-serif';
    for (let i = 0; i <= 12; i++) {
      const a = PI + (i / 12) * PI, r = i % 2 ? 100 : 94;
      g.beginPath(); g.moveTo(cx + cos(a) * r, cy + sin(a) * r); g.lineTo(cx + cos(a) * 108, cy + sin(a) * 108); g.stroke();
      if (i % 2 === 0) g.fillText(String(i * 10), cx + cos(a) * 76, cy + sin(a) * 76);
    }
    g.strokeStyle = '#e0341f'; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx - 84, cy - 14); g.stroke();
    g.fillStyle = '#25282c'; g.beginPath(); g.arc(cx, cy, 12, 0, 7); g.fill();
    for (const [x, c] of [[24, '#2fae52'], [w - 24, '#e08a1a']]) { g.fillStyle = c; g.beginPath(); g.arc(x, 24, 8, 0, 7); g.fill(); }
  }));
}

// ------------------------------------------------------------ 路邊停放用（給 InstancedMesh）
// lod 1 = 近處，lod 0 = 遠處。已經靠側柱往左傾好，原點在兩輪中間的地面。
// 回傳 { paint, accent, rest, basket }：
//   paint、accent：沒有顏色，用 instanceColor 染車色和彩條（顏色配對在 SCOOTER_COLORS；遠處版沒有彩條，accent 是 null）
//   rest、basket：頂點色（vertexColors）。鋼絲和菜籃是薄片，材質要用 side: DoubleSide
//   basket 分開給，這樣可以只有一部分的車有前籃；沒有籃子的車開走時用 createScooter(color, { basket: false })
export function parkedScooterGeometry(lod = 1) {
  const L = new THREE.Matrix4().makeRotationZ(LEAN);
  const T = (m) => new THREE.Matrix4().multiplyMatrices(L, m);
  // 停著的時候龍頭往左打一點
  const h = [0, 0.8, axisZ(0.8)], ax = new THREE.Vector3(0, cos(RAKE), -sin(RAKE));
  const turn = new THREE.Matrix4().makeTranslation(...h).multiply(new THREE.Matrix4().makeRotationAxis(ax, 0.22)).multiply(new THREE.Matrix4().makeTranslation(-h[0], -h[1], -h[2]));
  const I = new THREE.Matrix4(), at = (z) => new THREE.Matrix4().makeTranslation(0, R, z);
  const parts = [
    [buildBody(lod), T(I)], [buildSteer(lod), T(turn)], [buildWheel(lod, false), T(at(AXR))],
    [buildWheel(lod, true), T(turn.clone().multiply(at(AXF)))],
  ];
  if (lod) parts.push([buildStand(lod), T(I)]);
  const merge = (list, pick, colored) => {
    const p = [], n = [], c = [], idx = [], col = new THREE.Color();
    for (const [K, M] of list) for (const k of Object.keys(K.g)) {
      if (!pick(k)) continue;
      const g = K.geometry(k, M), s = p.length / 3;
      for (const q of g.attributes.position.array) p.push(q);
      for (const q of g.attributes.normal.array) n.push(q);
      if (colored) { col.set(COLORS[k]); for (let i = 0; i < g.attributes.position.count; i++) c.push(col.r, col.g, col.b); }
      for (const q of g.index.array) idx.push(q + s);
    }
    const o = new THREE.BufferGeometry();
    o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
    o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
    if (colored) o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    o.setIndex(idx);
    return o;
  };
  const has = parts.some(([K]) => K.g.accent);
  return {
    paint: merge(parts, (k) => k === 'paint'),
    accent: has ? merge(parts, (k) => k === 'accent') : null,
    rest: merge(parts, (k) => k !== 'paint' && k !== 'accent', true),
    basket: merge([[buildBasket(lod), T(turn)]], () => true, true),
  };
}
