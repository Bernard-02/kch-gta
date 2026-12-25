// 汽車車身：用「一片一片橫切面」疊出來的殼（像做船的肋骨），所以引擎蓋、擋風玻璃、車頂、
// 車尾都有弧度，輪拱是真的挖進去的。車燈、水箱罩、門縫、把手這些細節再貼在殼的表面上。
// 六種都是原創車款，比例參考馬來西亞路上最常見的車型。車頭朝 +Z，右駕。
import { clamp, lerp } from './util.js';
const THREE = window.THREE;

// 折線函數：pts = [[z, 值], ...]
function curve(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0]);
  const f = (z) => {
    if (z <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (z <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (z - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
    return p[p.length - 1][1];
  };
  f.keys = p.map((q) => q[0]);
  return f;
}

// ------------------------------------------------------------ 車款
// top：車身中線的上緣高度；belt：車窗下緣；w：腰線半寬；wr：車頂（或引擎蓋）邊緣半寬；bot：車身下緣
const SPEC = {
  // 九〇年代的方正小車
  mini: {
    label: '迷你小車', R: 0.265, axF: 1.08, axR: -1.2, zF: 1.68, zR: -1.69,
    top: [[1.68, 0.75], [1.64, 0.81], [1.45, 0.84], [1.1, 0.87], [0.9, 0.9], [0.55, 1.2], [0.33, 1.375], [0, 1.41], [-1.1, 1.405], [-1.33, 1.375], [-1.38, 1.34], [-1.62, 0.93], [-1.67, 0.9], [-1.69, 0.86]],
    belt: [[0.9, 0.86], [0, 0.875], [-1.3, 0.885], [-1.62, 0.88], [-1.69, 0.8]],
    w: [[1.68, 0.615], [1.63, 0.668], [1.5, 0.69], [1.2, 0.698], [0, 0.7], [-1.3, 0.698], [-1.55, 0.688], [-1.64, 0.665], [-1.69, 0.62]],
    wr: [[1.68, 0.52], [1.1, 0.64], [0.9, 0.63], [0.55, 0.57], [0.33, 0.535], [0, 0.545], [-1.1, 0.545], [-1.38, 0.53], [-1.62, 0.58], [-1.69, 0.52]],
    bot: [[1.68, 0.27], [1.6, 0.2], [-1.6, 0.2], [-1.69, 0.28]],
    cowl: 0.9, roofF: 0.33, rearT: -1.38, rearB: -1.62, glassR: -1.3, pillars: [-0.2], seams: [0.78, -0.2, -1.02],
    head: { y0: 0.56, y1: 0.71, inner: 0.54, wrap: 0.16, sweep: 0 }, tail: { y0: 0.6, y1: 0.86, inner: 0.72, wrap: 0.1 },
    grille: [0.585, 0.69, 0.5], intake: [0.3, 0.43, 0.6], plateF: 0.5, plateR: 0.66,
    hip: [-0.31, 0.5, 0.06], mass: 720, maxSpeed: 36, accel: 6.2, cam: [7, 1.3],
  },
  // 國民掀背車
  hatch: {
    label: '國民掀背車', R: 0.295, axF: 1.2, axR: -1.3, zF: 1.95, zR: -1.95,
    top: [[1.95, 0.8], [1.9, 0.865], [1.7, 0.9], [1.25, 0.955], [0.95, 0.995], [0.6, 1.22], [0.27, 1.435], [-0.1, 1.505], [-0.7, 1.515], [-1.25, 1.485], [-1.5, 1.455], [-1.56, 1.42], [-1.86, 0.995], [-1.93, 0.975], [-1.95, 0.94]],
    belt: [[0.95, 0.955], [0.2, 0.975], [-1.0, 1.01], [-1.55, 1.04], [-1.86, 0.95], [-1.95, 0.9]],
    w: [[1.95, 0.735], [1.9, 0.8], [1.76, 0.838], [1.5, 0.86], [1.1, 0.8675], [-1.2, 0.8675], [-1.65, 0.855], [-1.86, 0.81], [-1.95, 0.75]],
    wr: [[1.95, 0.6], [1.25, 0.78], [0.95, 0.77], [0.6, 0.665], [0.27, 0.585], [-0.1, 0.6], [-1.25, 0.6], [-1.56, 0.575], [-1.86, 0.66], [-1.95, 0.62]],
    bot: [[1.95, 0.27], [1.85, 0.2], [-1.82, 0.2], [-1.95, 0.3]],
    cowl: 0.95, roofF: 0.27, rearT: -1.56, rearB: -1.86, glassR: -1.42, pillars: [-0.12, -1.0], seams: [0.86, -0.12, -1.0],
    head: { y0: 0.61, y1: 0.75, inner: 0.5, wrap: 0.46, sweep: 0.09 }, tail: { y0: 0.7, y1: 0.9, inner: 0.58, wrap: 0.32 },
    grille: [0.6, 0.725, 0.46], intake: [0.3, 0.47, 0.66], plateF: 0.53, plateR: 0.63,
    hip: [-0.38, 0.57, 0.08], mass: 1000, maxSpeed: 43, accel: 7.2, cam: [7.6, 1.35],
  },
  // 小型四門房車
  sedan: {
    label: '國產房車', R: 0.295, axF: 1.33, axR: -1.2, zF: 2.14, zR: -2.19,
    top: [[2.14, 0.77], [2.09, 0.835], [1.85, 0.875], [1.4, 0.93], [1.05, 0.97], [0.72, 1.2], [0.4, 1.4], [0, 1.475], [-0.55, 1.485], [-0.95, 1.44], [-1.1, 1.4], [-1.55, 1.06], [-1.65, 1.035], [-2.1, 1.02], [-2.17, 0.99], [-2.19, 0.94]],
    belt: [[1.05, 0.93], [0.3, 0.95], [-0.9, 0.985], [-1.5, 1.0], [-2.19, 0.9]],
    w: [[2.14, 0.715], [2.09, 0.778], [1.94, 0.817], [1.65, 0.838], [1.2, 0.845], [-1.3, 0.845], [-1.85, 0.835], [-2.08, 0.795], [-2.19, 0.73]],
    wr: [[2.14, 0.58], [1.4, 0.76], [1.05, 0.75], [0.72, 0.655], [0.4, 0.575], [0, 0.59], [-0.95, 0.585], [-1.1, 0.575], [-1.55, 0.7], [-2.1, 0.74], [-2.19, 0.62]],
    bot: [[2.14, 0.27], [2.04, 0.2], [-2.05, 0.2], [-2.19, 0.3]],
    cowl: 1.05, roofF: 0.4, rearT: -1.1, rearB: -1.55, glassR: -1.08, pillars: [-0.02], seams: [0.96, -0.02, -0.92],
    head: { y0: 0.59, y1: 0.725, inner: 0.52, wrap: 0.44, sweep: 0.08 }, tail: { y0: 0.7, y1: 0.9, inner: 0.52, wrap: 0.32 },
    grille: [0.58, 0.7, 0.48], intake: [0.3, 0.455, 0.64], plateF: 0.51, plateR: 0.62,
    hip: [-0.37, 0.55, 0.2], mass: 1080, maxSpeed: 46, accel: 7.4, cam: [8, 1.35],
  },
  // 七人座
  mpv: {
    label: '七人座', R: 0.31, axF: 1.38, axR: -1.37, zF: 2.21, zR: -2.21,
    top: [[2.21, 0.85], [2.16, 0.92], [1.95, 0.96], [1.55, 1.015], [1.3, 1.055], [0.95, 1.35], [0.68, 1.585], [0.3, 1.655], [-1.4, 1.665], [-1.85, 1.63], [-1.92, 1.59], [-2.13, 1.08], [-2.19, 1.05], [-2.21, 1.0]],
    belt: [[1.3, 1.015], [0.5, 1.04], [-1.5, 1.065], [-1.9, 1.08], [-2.13, 1.03], [-2.21, 0.95]],
    w: [[2.21, 0.745], [2.16, 0.803], [2.0, 0.842], [1.7, 0.858], [1.3, 0.865], [-1.5, 0.865], [-1.95, 0.855], [-2.12, 0.818], [-2.21, 0.765]],
    wr: [[2.21, 0.61], [1.55, 0.78], [1.3, 0.77], [0.95, 0.68], [0.68, 0.61], [0.3, 0.625], [-1.85, 0.625], [-1.92, 0.6], [-2.13, 0.68], [-2.21, 0.63]],
    bot: [[2.21, 0.28], [2.1, 0.21], [-2.08, 0.21], [-2.21, 0.31]],
    cowl: 1.3, roofF: 0.68, rearT: -1.92, rearB: -2.13, glassR: -1.82, pillars: [0.18, -0.95], seams: [1.2, 0.18, -0.95],
    head: { y0: 0.65, y1: 0.8, inner: 0.52, wrap: 0.46, sweep: 0.09 }, tail: { y0: 0.74, y1: 1.02, inner: 0.74, wrap: 0.16 },
    grille: [0.64, 0.775, 0.48], intake: [0.31, 0.5, 0.66], plateF: 0.565, plateR: 0.72,
    hip: [-0.38, 0.68, 0.45], mass: 1300, maxSpeed: 41, accel: 6.2, cam: [8.4, 1.5],
  },
  // 小型休旅車
  suv: {
    label: '國產休旅車', R: 0.34, axF: 1.28, axR: -1.32, zF: 2.08, zR: -2.1,
    top: [[2.08, 0.96], [2.03, 1.03], [1.8, 1.06], [1.35, 1.1], [1.05, 1.13], [0.7, 1.36], [0.4, 1.56], [0, 1.62], [-0.9, 1.615], [-1.45, 1.57], [-1.62, 1.54], [-1.68, 1.5], [-2.0, 1.13], [-2.08, 1.1], [-2.1, 1.05]],
    belt: [[1.05, 1.085], [0.2, 1.105], [-1.0, 1.15], [-1.6, 1.2], [-2.0, 1.09], [-2.1, 1.0]],
    w: [[2.08, 0.775], [2.03, 0.832], [1.88, 0.866], [1.55, 0.885], [1.2, 0.89], [-1.3, 0.89], [-1.8, 0.88], [-2.02, 0.84], [-2.1, 0.785]],
    wr: [[2.08, 0.64], [1.35, 0.8], [1.05, 0.79], [0.7, 0.68], [0.4, 0.6], [0, 0.615], [-1.45, 0.61], [-1.68, 0.585], [-2.0, 0.69], [-2.1, 0.65]],
    bot: [[2.08, 0.36], [1.96, 0.27], [-1.96, 0.27], [-2.1, 0.38]],
    cowl: 1.05, roofF: 0.4, rearT: -1.68, rearB: -2.0, glassR: -1.55, pillars: [-0.06, -1.0], seams: [0.95, -0.06, -1.0],
    head: { y0: 0.81, y1: 0.915, inner: 0.52, wrap: 0.5, sweep: 0.07 }, tail: { y0: 0.86, y1: 1.02, inner: 0.5, wrap: 0.36 },
    grille: [0.66, 0.9, 0.5], intake: [0.4, 0.57, 0.7], plateF: 0.6, plateR: 0.76, cladding: true,
    hip: [-0.39, 0.7, 0.15], mass: 1350, maxSpeed: 45, accel: 7.6, cam: [8.2, 1.5],
  },
  // 雙廂四驅皮卡
  pickup: {
    label: '四驅皮卡', R: 0.385, axF: 1.72, axR: -1.37, zF: 2.65, zR: -2.68,
    top: [[2.65, 1.0], [2.6, 1.07], [2.35, 1.11], [1.8, 1.16], [1.5, 1.2], [1.18, 1.52], [0.92, 1.76], [0.55, 1.815], [-0.35, 1.81], [-0.6, 1.77], [-0.66, 1.3], [-2.62, 1.3], [-2.68, 1.27]],
    belt: [[1.5, 1.16], [0.5, 1.19], [-0.6, 1.215], [-0.66, 1.25], [-2.68, 1.25]],
    w: [[2.65, 0.815], [2.6, 0.872], [2.42, 0.906], [2.1, 0.922], [1.6, 0.9275], [-2.45, 0.9275], [-2.62, 0.91], [-2.68, 0.88]],
    wr: [[2.65, 0.68], [1.8, 0.83], [1.5, 0.82], [1.18, 0.72], [0.92, 0.65], [0.55, 0.665], [-0.35, 0.665], [-0.6, 0.65], [-0.66, 0.86], [-2.68, 0.84]],
    bot: [[2.65, 0.5], [2.52, 0.4], [-2.5, 0.42], [-2.68, 0.52]],
    bed: [[-0.72, 0], [-0.74, 0.42], [-2.6, 0.42], [-2.62, 0]],
    cowl: 1.5, roofF: 0.92, rearT: -9, rearB: -9, glassR: -0.5, pillars: [0.42], seams: [1.4, 0.42, -0.6],
    head: { y0: 0.86, y1: 0.98, inner: 0.56, wrap: 0.4, sweep: 0.05 }, tail: { y0: 0.82, y1: 1.2, inner: 0.82, wrap: 0.1 },
    grille: [0.72, 0.97, 0.54], intake: [0.52, 0.66, 0.7], plateF: 0.6, plateR: 0.72, cladding: true, chromeBumper: true,
    hip: [-0.42, 0.86, 0.62], mass: 1900, maxSpeed: 44, accel: 6.8, cam: [9.2, 1.6], maxSteer: 0.52,
  },
};

export const CAR_TYPES = {};
for (const [name, S] of Object.entries(SPEC)) {
  const T = { ...S, name };
  for (const k of ['top', 'belt', 'w', 'wr', 'bot']) T[k] = curve(S[k]);
  T.bed = S.bed ? curve(S.bed) : null;
  T.L = S.zF - S.zR;
  T.W = Math.max(...S.w.map((q) => q[1])) * 2;
  T.H = Math.max(...S.top.map((q) => q[1]));
  T.Ra = S.R + 0.055;
  T.wheelbase = S.axF - S.axR;
  const c = (S.zF + S.zR) / 2, half = T.L / 2 - 0.85;
  T.circles = T.L > 4.8 ? [c - half, c - half / 3, c + half / 3, c + half] : [c - half, c, c + half];
  T.radius = T.W / 2 + 0.06;
  CAR_TYPES[name] = T;
}

// 橫切面：右半邊九個點，從車頂中線一路到車身下緣
function section(T, z) {
  const t = T.top(z), w = T.w(z), bot = T.bot(z);
  const b = Math.min(T.belt(z), t - 0.045);
  const wr = Math.min(T.wr(z), w - 0.03);
  const dip = T.bed ? T.bed(z) : 0;
  const yRE = t - 0.04;
  const y3 = Math.max(b, yRE - 0.05), s = clamp((y3 - b) / 0.25, 0, 1);
  const mid = lerp(bot, b, 0.5);
  const P = [
    [0, t - dip], [wr * (dip ? 0.94 : 0.6), t - 0.012 - dip], [wr, yRE],
    [lerp(w - 0.02, wr + 0.03, s), y3], [w - 0.012, b], [w, b - 0.05],
    [w + 0.018, mid], [w + 0.004, bot + 0.09], [w - 0.05, bot],
  ];
  for (const ax of [T.axF, T.axR]) {
    const dz = z - ax;
    if (Math.abs(dz) >= T.Ra) continue;
    const ya = T.R + Math.sqrt(T.Ra * T.Ra - dz * dz);
    for (let k = 5; k < 9; k++) if (P[k][1] < ya) { P[k][1] = Math.min(ya, P[4][1] - 0.01 * (k - 4)); P[k][0] = w + 0.02; }
  }
  return P;
}

// 車身側面在高度 y 的 x（往外推一點點，給貼片用）
function sideX(P, y) {
  for (let k = 2; k < 8; k++) {
    const a = P[k], b = P[k + 1];
    if (y <= a[1] && y >= b[1]) return a[1] === b[1] ? Math.max(a[0], b[0]) : lerp(a[0], b[0], (a[1] - y) / (a[1] - b[1]));
  }
  return y > P[2][1] ? P[2][0] : P[8][0];
}

// 收集三角形：每種材質一組，同位置的頂點共用（才能算出平滑的法線）
class Shell {
  constructor() { this.g = {}; }
  group(k) { return this.g[k] || (this.g[k] = { pos: [], idx: [], map: new Map() }); }
  vert(G, p) {
    const key = `${Math.round(p[0] * 2000)},${Math.round(p[1] * 2000)},${Math.round(p[2] * 2000)}`;
    let i = G.map.get(key);
    if (i === undefined) { i = G.pos.length / 3; G.pos.push(p[0], p[1], p[2]); G.map.set(key, i); }
    return i;
  }
  tri(k, a, b, c, dir) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-12) return;
    const G = this.group(k), ia = this.vert(G, a), ib = this.vert(G, b), ic = this.vert(G, c);
    if (ia === ib || ib === ic || ia === ic) return;
    if (nx * dir[0] + ny * dir[1] + nz * dir[2] < 0) G.idx.push(ia, ic, ib); else G.idx.push(ia, ib, ic);
  }
  quad(k, a, b, c, d, dir) { this.tri(k, a, b, c, dir); this.tri(k, a, c, d, dir); }
  // 兩側各貼一片
  both(k, a, b, c, d, dir) {
    this.quad(k, a, b, c, d, dir);
    const m = (p) => [-p[0], p[1], p[2]];
    this.quad(k, m(a), m(b), m(c), m(d), [-dir[0], dir[1], dir[2]]);
  }
  box(k, cx, cy, cz, sx, sy, sz) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    const q = (a, b, c, d, dir) => { // 盒子的角要銳利，所以不共用頂點
      const G = this.group(k), s = G.pos.length / 3;
      G.pos.push(...a, ...b, ...c, ...d);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      const f = (uy * vz - uz * vy) * dir[0] + (uz * vx - ux * vz) * dir[1] + (ux * vy - uy * vx) * dir[2] >= 0;
      if (f) G.idx.push(s, s + 1, s + 2, s, s + 2, s + 3); else G.idx.push(s, s + 2, s + 1, s, s + 3, s + 2);
    };
    q([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]);
    q([x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [-1, 0, 0]);
    q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]);
    q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    q([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]);
  }
  geometry(k) {
    const G = this.g[k];
    if (!G || !G.idx.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3));
    geo.setIndex(G.idx);
    geo.computeVertexNormals();
    return geo;
  }
}

// 輪子：輪胎 + 五爪鋁圈。回傳以輪軸為中心、朝 +X 為外側的零件
function addWheel(S, T, x, z, lod) {
  const detail = lod === 2;
  const R = T.R, tw = R > 0.36 ? 0.25 : 0.2, out = Math.sign(x), n = detail ? 18 : lod === 1 ? 10 : 7;
  if (lod === 0) { // 遠處：一個胎面圓筒加一片輪圈
    const y0 = R, Q = (r, a, xx) => [xx, y0 + Math.sin(a) * r, z + Math.cos(a) * r];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
      S.quad('tire', Q(R, a0, x - out * tw), Q(R, a1, x - out * tw), Q(R, a1, x), Q(R, a0, x), [0, Math.sin(am), Math.cos(am)]);
      S.tri(i % 2 ? 'rim' : 'tire', Q(R * 0.72, a0, x), Q(R * 0.72, a1, x), [x, y0, z], [out, 0, 0]);
      S.quad('tire', Q(R, a0, x), Q(R, a1, x), Q(R * 0.72, a1, x), Q(R * 0.72, a0, x), [out, 0, 0]);
    }
    return;
  }
  const xi = x - out * tw, y = R, rr = R * 0.66;
  const P = (r, a, xx) => [xx, y + Math.sin(a) * r, z + Math.cos(a) * r];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    const dir = [0, Math.sin(am), Math.cos(am)];
    // 胎面、胎肩、胎壁
    S.quad('tire', P(R, a0, xi + out * 0.02), P(R, a1, xi + out * 0.02), P(R, a1, x - out * 0.03), P(R, a0, x - out * 0.03), dir);
    S.quad('tire', P(R, a0, x - out * 0.03), P(R, a1, x - out * 0.03), P(R - 0.03, a1, x), P(R - 0.03, a0, x), [out, dir[1], dir[2]]);
    S.quad('tire', P(R - 0.03, a0, x), P(R - 0.03, a1, x), P(rr, a1, x - out * 0.004), P(rr, a0, x - out * 0.004), [out, 0, 0]);
    // 輪圈外緣往內凹
    S.quad('rim', P(rr, a0, x - out * 0.004), P(rr, a1, x - out * 0.004), P(rr - 0.02, a1, x - out * 0.045), P(rr - 0.02, a0, x - out * 0.045), [out, -dir[1], -dir[2]]);
    S.tri('rimDark', P(rr - 0.02, a0, x - out * 0.045), P(rr - 0.02, a1, x - out * 0.045), [x - out * 0.05, y, z], [out, 0, 0]);
    if (detail) S.tri('tire', P(R, a0, xi + out * 0.02), P(R, a1, xi + out * 0.02), [xi + out * 0.02, y, z], [-out, 0, 0]);
  }
  // 五根輪爪
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3, da = 0.2, db = 0.11, xs = x - out * 0.03;
    S.quad('rim', P(0.05, a - 0.5, xs), P(0.05, a + 0.5, xs), P(rr - 0.015, a + db, xs - out * 0.008), P(rr - 0.015, a - db, xs - out * 0.008), [out, 0, 0]);
    void da;
  }
  S.box('rimDark', x - out * 0.022, y, z, 0.02, 0.07, 0.07);
}

// 車殼 + 細節。detail=false 是給整排路邊停車用的省面數版本
// lod：2 = 可以開的車（含車內）；1 = 近處的路邊停車；0 = 遠處的路邊停車（只剩輪廓和車燈）
export function buildCar(type, lod = 2) {
  const T = CAR_TYPES[type], S = new Shell(), detail = lod === 2, fine = lod >= 1;
  const { zF, zR, axF, axR, Ra, R } = T;

  // ---------- 切片位置
  const zs = new Set();
  const addZ = (z) => { if (z <= zF + 1e-6 && z >= zR - 1e-6) zs.add(Math.round(z * 1000) / 1000); };
  for (const k of fine ? ['top', 'belt', 'w', 'wr', 'bot'] : ['top']) T[k].keys.forEach(addZ);
  if (T.bed) T.bed.keys.forEach(addZ);
  addZ(zF); addZ(zR);
  const na = detail ? 10 : fine ? 6 : 2;
  for (const ax of [axF, axR]) for (let i = 0; i <= na; i++) addZ(ax + Ra * Math.cos((i / na) * Math.PI));
  [T.cowl, T.roofF, T.rearT, T.rearB, T.glassR].forEach(addZ);
  if (fine) { addZ(zF - T.head.wrap); addZ(zR + T.tail.wrap); for (const p of T.pillars) { addZ(p + 0.05); addZ(p - 0.05); } }
  const Z = [...zs].sort((a, b) => b - a);
  const secs = Z.map((z) => section(T, z));

  // ---------- 殼
  const cy = (T.H + 0.2) / 2;
  const STRIPS = fine ? [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]] : [[0, 2], [2, 3], [3, 4], [4, 6], [6, 8]];
  for (let i = 0; i < Z.length - 1; i++) {
    const z0 = Z[i], z1 = Z[i + 1], zm = (z0 + z1) / 2, A = secs[i], B = secs[i + 1];
    const inBed = T.bed && T.bed(zm) > 0.2;
    for (const [k, k2] of STRIPS) {
      let m = 'paint';
      if (k < 2) {
        if ((zm < T.cowl && zm > T.roofF) || (zm < T.rearT && zm > T.rearB)) m = 'glass';
        else if (inBed) m = 'trim';
      } else if (k === 3) {
        m = zm < T.cowl && zm > T.glassR && !(fine && T.pillars.some((p) => Math.abs(zm - p) < 0.05)) ? 'glass' : 'paint';
      } else if (k === 7) m = 'trim';
      else if (T.cladding && k === 6) m = 'trim';
      const a = [A[k][0], A[k][1], z0], b = [A[k2][0], A[k2][1], z0], c = [B[k2][0], B[k2][1], z1], d = [B[k][0], B[k][1], z1];
      const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + b[1] + c[1] + d[1]) / 4;
      const dir = k < 2 ? [0, 1, 0] : [mx, (my - cy) * 0.3, 0];
      S.both(m, a, b, c, d, dir);
    }
  }
  // 車頭、車尾的封面
  for (const [idx, sgn] of [[0, 1], [Z.length - 1, -1]]) {
    const P = secs[idx], z = Z[idx];
    for (const [k, k2] of STRIPS) {
      const m = k === 7 ? 'trim' : T.chromeBumper && k === 6 ? 'chrome' : 'paint';
      S.quad(m, [-P[k][0], P[k][1], z], [P[k][0], P[k][1], z], [P[k2][0], P[k2][1], z], [-P[k2][0], P[k2][1], z], [0, 0, sgn]);
    }
  }
  // 底盤和輪拱內側（深色），免得從輪拱看穿車身
  const wIn = T.W / 2 - 0.3;
  S.box('trim', 0, T.bot(0) + 0.06, (zF + zR) / 2, T.W - 0.2, 0.1, T.L - 0.3);
  if (fine) for (const ax of [axF, axR]) S.box('trim', 0, R + Ra / 2, ax, wIn * 2, Ra + 0.04, Ra * 2 + 0.1);

  // ---------- 貼片
  const E = 0.007;
  const surf = (z, y, e = E) => { const P = section(T, z); return [sideX(P, y) + e, y, z]; };
  // 沿車身側面的一條帶子：z 從 za 到 zb，上下緣高度由函數決定
  const band = (k, za, zb, yT, yB, e = E, steps = 0) => {
    const n = fine ? steps || Math.max(1, Math.ceil(Math.abs(za - zb) / (detail ? 0.12 : 0.3))) : 1;
    for (let i = 0; i < n; i++) {
      const z0 = lerp(za, zb, i / n), z1 = lerp(za, zb, (i + 1) / n);
      S.both(k, surf(z0, yT(z0), e), surf(z1, yT(z1), e), surf(z1, yB(z1), e), surf(z0, yB(z0), e), [1, 0, 0]);
    }
  };
  // 車頭／車尾平面上的多邊形：點寫成 [寬度比例, 高度]，比例 1 就是車身邊緣
  const face = (k, front, pts, e = E) => {
    const P = front ? secs[0] : secs[secs.length - 1], z = (front ? zF : zR) + (front ? e : -e);
    const q = pts.map(([f, y]) => [f * sideX(P, y), y, z]);
    for (let i = 1; i < q.length - 1; i++) S.tri(k, q[0], q[i], q[i + 1], [0, 0, front ? 1 : -1]);
  };
  const faceBoth = (k, front, pts, e) => { face(k, front, pts, e); face(k, front, pts.map(([f, y]) => [-f, y]), e); };

  // 車頭燈：正面一塊，再沿著葉子板往後收尖
  const H = T.head;
  faceBoth('head', true, [[H.inner, H.y0 + 0.012], [H.inner + 0.04, H.y1 - 0.01], [1, H.y1], [1, H.y0]]);
  band('head', zF, zF - H.wrap, (z) => H.y1 + ((zF - z) / H.wrap) * H.sweep, (z) => lerp(H.y0, H.y1 + H.sweep - 0.012, Math.pow((zF - z) / H.wrap, 0.8)));
  if (fine) faceBoth('amber', true, [[H.inner + 0.3, H.y0 + 0.004], [H.inner + 0.3, H.y0 + 0.034], [0.99, H.y0 + 0.034], [0.99, H.y0 + 0.004]], E * 2);
  // 水箱罩、鍍鉻飾條、廠徽
  const [gy0, gy1, gf] = T.grille;
  face('grille', true, [[-gf, gy1], [gf, gy1], [gf - 0.05, gy0], [-(gf - 0.05), gy0]]);
  if (fine) face('chrome', true, [[-gf, gy1 + 0.012], [gf, gy1 + 0.012], [gf, gy1 - 0.014], [-gf, gy1 - 0.014]], E * 2);
  if (detail) for (let i = 1; i < 4; i++) { const y = lerp(gy0, gy1, i / 4); face('trim2', true, [[-gf + 0.04, y + 0.006], [gf - 0.04, y + 0.006], [gf - 0.04, y - 0.006], [-gf + 0.04, y - 0.006]], E * 2); }
  const by = (gy0 + gy1) / 2;
  if (fine) face('chrome', true, [[-0.075, by + 0.03], [0.075, by + 0.03], [0.1, by], [0.075, by - 0.03], [-0.075, by - 0.03], [-0.1, by]], E * 3);
  // 下進氣口和霧燈
  const [iy0, iy1, inf] = T.intake;
  face('grille', true, [[-inf, iy1], [inf, iy1], [inf - 0.1, iy0], [-(inf - 0.1), iy0]]);
  if (fine) faceBoth('head', true, [[inf + 0.06, iy1 - 0.02], [inf + 0.2, iy1 - 0.02], [inf + 0.18, iy1 - 0.075], [inf + 0.06, iy1 - 0.075]], E * 2);
  // 車牌（前）
  const pw = 0.235 / sideX(secs[0], T.plateF);
  face('plate', true, [[-pw, T.plateF + 0.058], [pw, T.plateF + 0.058], [pw, T.plateF - 0.058], [-pw, T.plateF - 0.058]], E * 3);

  // 尾燈：車尾一塊，再繞到側面
  const Q = T.tail;
  faceBoth('tail', false, [[Q.inner, Q.y0 + 0.01], [Q.inner, Q.y1 - 0.012], [1, Q.y1], [1, Q.y0]]);
  band('tail', zR, zR + Q.wrap, () => Q.y1, (z) => lerp(Q.y0, Q.y1 - 0.03, Math.pow((z - zR) / Q.wrap, 0.9)));
  if (fine) faceBoth('amber', false, [[Q.inner + 0.03, Q.y0 + 0.02], [Q.inner + 0.03, Q.y0 + 0.055], [0.97, Q.y0 + 0.055], [0.97, Q.y0 + 0.02]], E * 2);
  if (fine) faceBoth('white', false, [[Q.inner + 0.03, Q.y0 + 0.062], [Q.inner + 0.03, Q.y0 + 0.09], [0.97, Q.y0 + 0.09], [0.97, Q.y0 + 0.062]], E * 2);
  // 後車牌、牌上方的飾條、後保桿下緣和反光片
  const Pr = secs[secs.length - 1], rw = 0.235 / sideX(Pr, T.plateR);
  if (fine) face('trim', false, [[-rw * 1.3, T.plateR + 0.085], [rw * 1.3, T.plateR + 0.085], [rw * 1.2, T.plateR - 0.075], [-rw * 1.2, T.plateR - 0.075]]);
  face('plate', false, [[-rw, T.plateR + 0.058], [rw, T.plateR + 0.058], [rw, T.plateR - 0.058], [-rw, T.plateR - 0.058]], E * 3);
  if (fine) face('chrome', false, [[-rw * 1.5, T.plateR + 0.115], [rw * 1.5, T.plateR + 0.115], [rw * 1.5, T.plateR + 0.09], [-rw * 1.5, T.plateR + 0.09]], E * 2);
  const ry = T.bot(zR) + 0.13;
  if (fine) faceBoth('tail', false, [[0.62, ry + 0.02], [0.9, ry + 0.02], [0.9, ry - 0.02], [0.62, ry - 0.02]], E * 2);
  if (detail) S.box('chrome', T.W / 2 - 0.42, T.bot(zR) + 0.02, zR + 0.08, 0.07, 0.05, 0.2); // 排氣管

  const beltY = (z) => Math.min(T.belt(z), T.top(z) - 0.045);
  if (fine) {
  // 側面：窗下緣的膠條、B 柱、門縫、門把、方向燈
  band('trim', T.cowl - 0.02, T.glassR, (z) => beltY(z) + 0.012, (z) => beltY(z) - 0.014);
  for (const p of T.pillars) {
    const P = section(T, p);
    S.both('trim', [P[3][0] + E, P[3][1] - 0.004, p + 0.05], [P[3][0] + E, P[3][1] - 0.004, p - 0.05], [P[4][0] + E, P[4][1], p - 0.05], [P[4][0] + E, P[4][1], p + 0.05], [1, 0, 0]);
  }
  for (const zs2 of T.seams) {
    const arch = Math.min(Math.abs(zs2 - axF), Math.abs(zs2 - axR)) < Ra ? R + Math.sqrt(Math.max(0, Ra * Ra - Math.pow(Math.min(Math.abs(zs2 - axF), Math.abs(zs2 - axR)), 2))) + 0.03 : 0;
    band('seam', zs2 + 0.006, zs2 - 0.006, (z) => beltY(z) - 0.02, (z) => Math.max(T.bot(z) + 0.1, arch), 0.004, 1);
  }
  band('seam', T.seams[0], T.seams[T.seams.length - 1], (z) => T.bot(z) + 0.112, (z) => T.bot(z) + 0.1, 0.004);
  for (let i = 1; i < T.seams.length; i++) {
    const z = T.seams[i] + 0.2, y = beltY(z) - 0.1;
    band('handle', z + 0.075, z - 0.075, () => y + 0.02, () => y - 0.02, 0.022, 1);
  }
  // 車身側面的一道折線，從前輪拱後面拉到尾燈
  band('seam', axF - Ra - 0.06, axR - Ra * 0.2, (z) => beltY(z) - 0.2, (z) => beltY(z) - 0.208, 0.004);
  band('amber', axF - 0.02, axF - 0.12, (z) => beltY(z) - 0.1, (z) => beltY(z) - 0.135, E, 1);
  if (T.cladding) for (const ax of [axF, axR]) { // 輪拱的黑色護板
    const n = detail ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI, a1 = ((i + 1) / n) * Math.PI;
      const p = (a, r) => { const z = ax + Math.cos(a) * r, y = R + Math.sin(a) * r; return [T.w(z) + 0.03, Math.max(y, T.bot(z) + 0.02), z]; };
      S.both('trim', p(a0, Ra + 0.075), p(a1, Ra + 0.075), p(a1, Ra - 0.005), p(a0, Ra - 0.005), [1, 0, 0]);
    }
  }
  // 後照鏡
  const mz = T.cowl - 0.2, mb = beltY(mz), mw = T.w(mz);
  for (const sd of [1, -1]) {
    S.box('paint', sd * (mw + 0.1), mb + 0.075, mz, 0.17, 0.105, 0.075);
    S.box('trim', sd * (mw + 0.02), mb + 0.04, mz + 0.01, 0.07, 0.035, 0.04);
    S.box('mirror', sd * (mw + 0.1), mb + 0.075, mz - 0.04, 0.14, 0.08, 0.004);
  }
  // 雨刷、天線、第三煞車燈
  if (detail) {
    const wz = T.cowl - 0.06, wy = T.top(wz) + 0.012;
    for (const [x0, x1] of [[-0.55, -0.05], [0.0, 0.5]]) {
      const a = [x0 * 0.9, wy, wz + 0.03], b = [x1 * 0.9, T.top(wz - 0.12) + 0.012, wz - 0.12];
      S.quad('trim', [a[0], a[1], a[2] + 0.012], [b[0], b[1], b[2] + 0.012], [b[0], b[1], b[2] - 0.012], [a[0], a[1], a[2] - 0.012], [0, 1, 0.5]);
    }
    if (!T.bed) {
      const az = T.rearT + 0.25;
      S.box('trim', 0, T.top(az) + 0.07, az, 0.014, 0.16, 0.014);
      S.box('tail', 0, T.top(T.rearT + 0.02) - 0.035, T.rearT - 0.012, 0.3, 0.022, 0.02);
    }
  }
  if (T.bed) {
    // 貨斗內壁、尾門把手、車頂後方的煞車燈
    S.box('trim', 0, T.top(-1.6) - 0.4, (T.bed.keys[0] + zR) / 2, T.W - 0.24, 0.02, T.bed.keys[0] - zR - 0.1);
    S.box('glass', 0, 1.56, -0.668, 1.06, 0.3, 0.012);
    S.box('trim', 0, 1.1, zR - 0.006, 0.2, 0.04, 0.02);
  }

  }

  // ---------- 輪子
  const wheels = [];
  for (const [ax, steer] of [[axF, true], [axR, false]]) for (const sd of [1, -1]) {
    const x = sd * (T.w(ax) + 0.012);
    wheels.push({ x, z: ax, steer });
  }

  // ---------- 車內（只有可以開的車才做）
  if (detail) {
    const [sx, hy, sz] = T.hip, fy = T.bot(0) + 0.14, cb = beltY(0);
    S.box('cabin', 0, fy, (T.cowl + T.glassR) / 2, T.W - 0.3, 0.04, T.cowl - T.glassR);
    S.box('cabin', 0, cb - 0.1, T.cowl - 0.12, T.W - 0.36, 0.22, 0.3); // 儀表板
    for (const x of [sx, -sx]) {
      S.box('seat', x, hy - 0.15, sz + 0.12, 0.46, 0.12, 0.5);
      S.box('seat', x, hy + 0.2, sz - 0.2, 0.44, 0.6, 0.1);
      S.box('seat', x, hy + 0.58, sz - 0.22, 0.2, 0.15, 0.08);
    }
    if (T.glassR < sz - 1.05) S.box('seat', 0, hy + 0.05, sz - 1.0, T.W - 0.5, 0.52, 0.2);
  }
  return { T, S, wheels };
}

const COLORS = {
  trim: 0x16181b, trim2: 0x30343a, seam: 0x0d0e10, grille: 0x0c0d0f, glass: 0x1a2a33, head: 0xf1efe4, tail: 0xc8261e, amber: 0xf09a1a, white: 0xe8e6de,
  chrome: 0xc9ced3, handle: 0x2a2d31, plate: 0x0c0c0d, tire: 0x1a1b1e, rim: 0xb9bfc4, rimDark: 0x34373c, mirror: 0x9fb4c2, cabin: 0x25272b, seat: 0x3a3d42,
};
export const PART_COLORS = COLORS;

// 路邊停車用：整台車只有兩個幾何（烤漆；其他全部寫進頂點色）
export function parkedCarGeometry(type, lod = 1) {
  const { T, S, wheels } = buildCar(type, lod);
  for (const w of wheels) addWheel(S, T, w.x, w.z, lod);
  const p = [], n = [], c = [], col = new THREE.Color();
  for (const k of Object.keys(S.g)) {
    if (k === 'paint') continue;
    const geo = S.geometry(k);
    if (!geo) continue;
    const g = geo.toNonIndexed(), pos = g.attributes.position.array, nor = g.attributes.normal.array;
    col.set(COLORS[k]);
    for (let i = 0; i < pos.length; i++) { p.push(pos[i]); n.push(nor[i]); }
    for (let i = 0; i < pos.length / 3; i++) c.push(col.r, col.g, col.b);
  }
  const rest = new THREE.BufferGeometry();
  rest.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  rest.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  rest.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return { paint: S.geometry('paint'), rest, T };
}

export { addWheel, Shell };
