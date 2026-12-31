// 浮羅岸尾端：唐人街牌坊（尺寸是用 2026-02 六張街景交會量出來的，誤差大約 10 公分；中間的市徽不做，素面匾）
// 自己的座標：+x 是北（從東邊看在右手邊）、+z 是東面（正面）、y 從地面算起。整座左右對稱、東西兩面一樣，只有字不同。
import { canvasTexture } from '../util.js';
const THREE = window.THREE;
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// ───────── 收頂點的桶子：sx、sz 是左右／前後鏡射，同一段程式畫四個角 ─────────
class Bag {
  constructor(atlas) { this.p = []; this.n = []; this.c = []; this.u = []; this.sx = this.sz = 1; this.x0 = 0; this.atlas = atlas; }
  at(sx, sz, x0 = 0) { this.sx = sx; this.sz = sz; this.x0 = x0; return this; }   // x0：先平移、再鏡射之前的中心
  v(q, n, c, uv) {
    const x = (q[0] + this.x0) * this.sx, z = q[2] * this.sz; this.p.push(x, q[1], z); this.n.push(n[0] * this.sx, n[1], n[2] * this.sz); this.c.push(c.r, c.g, c.b);
    if (uv) this.u.push(uv[0], uv[1]); else { const ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]); if (ax > ay && ax > az) this.u.push(z / 2.4, q[1] / 2.4); else if (ay > az) this.u.push(x / 2.4, z / 2.4); else this.u.push(x / 2.4, q[1] / 2.4); }
  }
  tri(a, b, c, col, na, nb, nc, uv) {
    if (!na) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z); if (l < 1e-9) return; na = nb = nc = [x / l, y / l, z / l]; }
    const f = this.sx * this.sz < 0; this.v(a, na, col, uv && uv[0]); if (f) { this.v(c, nc, col, uv && uv[2]); this.v(b, nb, col, uv && uv[1]); } else { this.v(b, nb, col, uv && uv[1]); this.v(c, nc, col, uv && uv[2]); }
  }
  quad(a, b, c, d, col, n) { this.tri(a, b, c, col, ...(n ? [n[0], n[1], n[2]] : [])); this.tri(a, c, d, col, ...(n ? [n[0], n[2], n[3]] : [])); }
  box(x0, x1, y0, y1, z0, z1, col, o = {}) {
    this.quad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], col); if (!o.noBack) this.quad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], col);
    this.quad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], col); this.quad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], col);
    if (!o.noTop) this.quad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], o.top || col); if (!o.noBot) this.quad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], col);
  }
  // 一圈一圈疊上去的方柱：[y, 半寬, 半深, 這一段的顏色]
  stack(cx, rings, top) {
    for (let i = 0; i + 1 < rings.length; i++) { const [ya, wa, da] = rings[i], [yb, wb, db, , ] = rings[i + 1], col = rings[i + 1][3]; if (ya === yb && wa === wb && da === db) continue;
      const A = [[cx - wa, ya, da], [cx + wa, ya, da], [cx + wa, ya, -da], [cx - wa, ya, -da]], B = [[cx - wb, yb, db], [cx + wb, yb, db], [cx + wb, yb, -db], [cx - wb, yb, -db]];
      for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; this.quad(A[k], A[m], B[m], B[k], col); } }
    if (top) { const [y, w, d] = rings[rings.length - 1]; this.quad([cx - w, y, d], [cx + w, y, d], [cx + w, y, -d], [cx - w, y, -d], top); }
  }
  // 平面圖形推出厚度；m 把（圖形 u、圖形 v、厚度 w）換成座標。面在 w1 那一側，back = true 兩側都封
  prism(pts, w0, w1, col, side, m = (u, v, w) => [u, v, w], back) {
    let ar = 0; pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; ar += a[0] * b[1] - b[0] * a[1]; }); if (ar < 0) pts = [...pts].reverse();
    const V = pts.map((q) => new THREE.Vector2(q[0], q[1]));
    for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(V, [])) { this.tri(m(...pts[a], w1), m(...pts[b], w1), m(...pts[c], w1), col); if (back) this.tri(m(...pts[c], w0), m(...pts[b], w0), m(...pts[a], w0), col); }
    pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length]; this.quad(m(...a, w0), m(...b, w0), m(...b, w1), m(...a, w1), side || col); });
  }
  // 沿著折線凸起來的線條（金線、藍白線），轉角斜接
  line(pts, w, z0, z1, col, closed, m = (u, v, k) => [u, v, k]) {
    const n = pts.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const a = pts[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = pts[i], c = pts[closed ? (i + 1) % n : Math.min(n - 1, i + 1)];
      let d1 = [b[0] - a[0], b[1] - a[1]], d2 = [c[0] - b[0], c[1] - b[1]]; let l1 = Math.hypot(...d1), l2 = Math.hypot(...d2); if (l1 < 1e-6) { d1 = d2; l1 = l2; } if (l2 < 1e-6) { d2 = d1; l2 = l1; }
      const n1 = [-d1[1] / l1, d1[0] / l1], n2 = [-d2[1] / l2, d2[0] / l2]; let q = [n1[0] + n2[0], n1[1] + n2[1]]; const k = Math.min(2.2, 2 / Math.max(0.3, q[0] ** 2 + q[1] ** 2)); q = [q[0] * k * w / 2, q[1] * k * w / 2];
      L.push([b[0] + q[0], b[1] + q[1]]); R.push([b[0] - q[0], b[1] - q[1]]);
    }
    for (let i = 0; i < (closed ? n : n - 1); i++) { const j = (i + 1) % n; this.quad(m(...R[i], z1), m(...R[j], z1), m(...L[j], z1), m(...L[i], z1), col); this.quad(m(...R[i], z0), m(...R[j], z0), m(...R[j], z1), m(...R[i], z1), col); this.quad(m(...L[j], z0), m(...L[i], z0), m(...L[i], z1), m(...L[j], z1), col); }
  }
  // 沿路徑的方條（戧脊、角樑）：path 每點 [x, y, z, 半寬, 高, 往下多少]
  beam(path, col, capA, capB) {
    const S = path.map((q, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)]; let dx = b[0] - a[0], dz = b[2] - a[2]; const l = Math.hypot(dx, dz) || 1; const px = -dz / l * q[3], pz = dx / l * q[3], yb = q[1] - (q[5] || 0), yt = q[1] + q[4]; return [[q[0] - px, yb, q[2] - pz], [q[0] - px * 0.8, yt, q[2] - pz * 0.8], [q[0] + px * 0.8, yt, q[2] + pz * 0.8], [q[0] + px, yb, q[2] + pz]]; });
    for (let i = 0; i + 1 < S.length; i++) for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; this.quad(S[i][k], S[i][m], S[i + 1][m], S[i + 1][k], col); }
    if (capA) this.quad(...S[0], col); if (capB) this.quad(...S[S.length - 1], col);
  }
  sticker(x, y, z, w, h, col, r) { const [a, b, c, d] = r, q = [[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]], t = [[a, d], [c, d], [c, b], [a, b]].map(([s, v]) => [s / 1024, 1 - v / 1024]); this.tri(q[0], q[1], q[2], col, null, null, null, [t[0], t[1], t[2]]); this.tri(q[0], q[2], q[3], col, null, null, null, [t[0], t[2], t[3]]); }
  mesh(m) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); const q = new THREE.Mesh(g, m); q.castShadow = q.receiveShadow = true; return q; }
}

// ───────── 字：自己一筆一筆寫的行書（100 × 100 的格子，y 往下）。東面粗、西面細 ─────────
const WATER = [[[10, 8], [23, 18]], [[6, 32], [8, 60], [14, 90], [22, 72], [32, 52]]];
const INK = {
  洲: [[[12, 13], [25, 20]], [[7, 32], [8, 58], [15, 82], [30, 68], [44, 40]], [[45, 22], [46, 44], [40, 68]], [[54, 36], [61, 45]], [[69, 20], [69, 44], [64, 66]], [[76, 34], [81, 41]], [[93, 5], [89, 40], [90, 97]]],
  瀛: [...WATER, [[59, 0], [63, 8]], [[36, 17], [78, 12]], [[45, 17], [43, 28], [80, 25]], [[47, 36], [75, 34], [73, 46], [47, 47], [47, 36]], [[38, 56], [37, 78], [32, 95]], [[38, 56], [50, 55], [50, 93]], [[39, 68], [49, 67]], [[39, 79], [49, 78]], [[59, 54], [56, 74], [67, 90]], [[67, 56], [63, 78], [53, 93]], [[53, 69], [71, 66]], [[76, 55], [76, 74], [71, 92]], [[76, 55], [86, 53], [86, 76], [93, 95], [101, 82]], [[79, 66], [82, 73]]],
  海: [...WATER, [[57, 1], [52, 14], [42, 25]], [[50, 13], [87, 9]], [[56, 27], [53, 48], [47, 71]], [[56, 27], [86, 26], [83, 60], [78, 95], [68, 88]], [[37, 51], [100, 45]], [[47, 71], [88, 68]], [[68, 33], [70, 42]], [[65, 55], [67, 64]]],
  南: [[[28, 17], [73, 12]], [[51, 0], [46, 29]], [[18, 36], [17, 62], [11, 93]], [[18, 37], [50, 30], [89, 34], [87, 66], [84, 93], [73, 86]], [[37, 42], [42, 50]], [[63, 40], [57, 50]], [[31, 58], [71, 55]], [[29, 72], [73, 69]], [[51, 53], [50, 95]]],
  寶: [[[49, 0], [52, 8]], [[19, 30], [23, 18], [54, 14], [86, 13], [79, 27]], [[29, 34], [53, 32]], [[31, 44], [52, 42]], [[41, 33], [40, 54]], [[26, 57], [55, 53]], [[66, 29], [60, 39], [84, 36]], [[57, 48], [88, 45]], [[72, 37], [71, 56]], [[62, 50], [62, 58], [82, 56], [82, 49]], [[37, 64], [36, 86]], [[37, 64], [67, 62], [66, 86]], [[37, 71], [66, 70]], [[37, 79], [66, 77]], [[42, 87], [38, 93], [26, 100]], [[58, 87], [68, 92], [78, 100]]],
  天: [[[18, 17], [50, 9], [84, 10]], [[10, 43], [50, 37], [92, 36]], [[52, 10], [47, 44], [34, 70], [10, 93]], [[49, 42], [64, 70], [94, 91]]],
  華: [[[22, 15], [80, 10]], [[38, 3], [41, 23]], [[63, 1], [58, 21]], [[16, 35], [86, 30]], [[35, 28], [36, 57]], [[65, 26], [64, 55]], [[27, 47], [74, 43]], [[8, 64], [94, 57]], [[29, 77], [73, 73]], [[51, 22], [50, 60], [50, 100]]],
  物: [[[19, 11], [15, 24], [8, 36]], [[13, 28], [41, 24]], [[28, 4], [28, 60], [26, 95]], [[5, 65], [43, 50]], [[60, 4], [54, 24], [43, 42]], [[55, 22], [94, 19], [92, 60], [87, 91], [74, 82]], [[69, 24], [62, 48], [47, 68]], [[82, 22], [74, 58], [56, 88]]],
};
function ink(g, strokes, x, y, s, w0) {      // 起筆重、中段輕、收筆尖一點
  strokes.forEach((pts, k) => { const cr = new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(q[0], q[1], 0)), false, 'catmullrom', 0.35), n = Math.ceil(cr.getLength() * 1.6) + 3;
    for (let i = 0; i <= n; i++) { const t = i / n, q = cr.getPoint(t), w = w0 * (1.08 - 0.3 * Math.sin(Math.PI * Math.min(1, t * 1.1)) - 0.25 * t * t + 0.1 * hash(k + 3)); g.beginPath(); g.ellipse(x + q.x * s, y + q.y * s, w * s * 0.62, w * s * 0.46, -0.7, 0, 7); g.fill(); } });
}
const R_WORD = [[0, 0, 1024, 128], [0, 128, 1024, 256]], R_FLOWER = (i) => [i * 72 + 2, 866, i * 72 + 62, 1022], R_MARK = (i) => [i * 96 + 3, 771, i * 96 + 93, 859], CH = [...'洲瀛海南寶天華物'], R_CH = (c) => { const i = CH.indexOf(c); return [i % 4 * 256, 256 + (i >> 2) * 256, i % 4 * 256 + 256, 512 + (i >> 2) * 256]; };
function atlas() {
  return canvasTexture(1024, 1024, (g) => {
    g.fillStyle = 'rgba(255,255,255,0.02)'; g.fillRect(0, 0, 1024, 1024); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
    ['SELAMAT DATANG', 'SELAMAT JALAN'].forEach((t, i) => { const [a, b] = t.split(' '), y = 104 + i * 128; g.font = '700 118px "Times New Roman","Liberation Serif","Noto Serif",serif'; for (const [s, x0, x1] of [[a, 14, 494], [b, i ? 620 : 574, 1010]]) { g.save(); g.translate(x0, y); g.scale((x1 - x0) / g.measureText(s).width, 1); g.fillText(s, 0, 0); g.restore(); } });
    CH.forEach((c, i) => ink(g, INK[c], i % 4 * 256 + 24, 256 + (i >> 2) * 256 + 24, 2.08, i < 4 ? 10.5 : 7));
    for (let i = 0; i < 10; i++) { const s = [], h = (j) => hash(i * 53 + j * 1.7 + 4); for (let k = 0; k < 8; k++) { const x = 14 + (k % 2) * 40 + h(k) * 26, y = 12 + (k >> 1) * 21 + h(k + 9) * 8, up = h(k + 20) > 0.5, b = (h(k + 30) - 0.5) * 12; s.push(up ? [[x, y - 9], [x + b, y + 5], [x - b * 0.6, y + 19]] : [[x - 17, y + 5], [x, y + b * 0.5], [x + 18, y - 2]]); } ink(g, s, i * 96 + 9, 774, 0.78, 6.2); }   // 對聯：不成字的刻痕
    for (let i = 0; i < 6; i++) { const x = i * 72; g.fillStyle = '#5f8068'; g.fillRect(x, 864, 72, 160); g.fillStyle = '#b05f4d'; g.fillRect(x + 11, 872, 42, 144);      // 斗拱：紅底彩花、綠邊
      for (let k = 0; k < 5; k++) { const cx = x + 32 + (hash(i * 9 + k) - 0.5) * 9, cy = 886 + k * 29; for (let j = 0; j < 5; j++) { const a = j * 1.257 + i + k; g.fillStyle = ['#cf8a6c', '#cfa074', '#c67a68'][(k + i) % 3]; g.beginPath(); g.ellipse(cx + Math.cos(a) * 8, cy + Math.sin(a) * 8, 7, 5.5, a, 0, 7); g.fill(); } g.fillStyle = '#e3cb86'; g.beginPath(); g.arc(cx, cy, 4, 0, 7); g.fill(); g.fillStyle = '#6f9a5c'; g.beginPath(); g.ellipse(cx + (k % 2 ? 15 : -15), cy + 14, 6, 3, k % 2 ? 0.7 : -0.7, 0, 7); g.fill(); } }
  });
}
// 灰泥：淡淡的斑駁和水痕（乘在顏色上）
const plaster = () => { const t = canvasTexture(512, 512, (g, W, H) => { g.fillStyle = '#f4f3f0'; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { const x = hash(i) * W, y = hash(i + 0.37) * H, r = 14 + hash(i + 0.71) * 54, d = hash(i + 0.13) > 0.5; for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { if (x + ox < -r || x + ox > W + r || y + oy < -r || y + oy > H + r) continue; const q = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); q.addColorStop(0, d ? 'rgba(255,255,255,.06)' : 'rgba(120,108,92,.016)'); q.addColorStop(1, 'rgba(128,120,110,0)'); g.fillStyle = q; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
  for (let i = 0; i < 2600; i++) { g.fillStyle = hash(i + 0.5) > 0.5 ? 'rgba(255,255,255,.2)' : 'rgba(90,80,70,.07)'; g.fillRect(hash(i + 5000) * W, hash(i + 9000) * H, 1.6, 1.6); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };

export function buildArch(scene, world, c) {
  const C = (h) => new THREE.Color(h), K = {
    blue: C(0x324a72), pan: C(0x23365a), ridge: C(0x4c6a94), ridgeD: C(0x344e78), yel: C(0xdccb86), yelD: C(0xc2aa64), sof: C(0x8d6453), cream: C(0xe6d898), pink: C(0xcda49a), rose: C(0xba887f), roseD: C(0xb07a70), maroon: C(0x96544c), red: C(0xb05e57), redD: C(0xa0544e),
    green: C(0x93b096), dark: C(0x68715f), board: C(0x65736a), boardL: C(0x76877b), wall: C(0x8aa1b6), wallD: C(0x55687e), gold: C(0xdcc067), ltblue: C(0xb4c9d6), plaque: C(0x945050), bronze: C(0x9c7a34), letter: C(0xd2ae4e), char: C(0xe6cb6a), lamp: C(0x4a4b48), white: C(0xf2ece4) };
  const B = new Bag(), T = new Bag(), S = new Bag(true), FACES = [[1, 1], [-1, -1]], FOUR = [[1, 1], [-1, 1], [1, -1], [-1, -1]];

  // ───────── 屋頂 ─────────
  // 一個角（+x、+z 那一角）：o.rx 脊的半長、o.rz/o.yr 坡頂、o.ex/o.ez 簷口（中段）、o.cx/o.cz 簷角、o.ye 簷口瓦面的高、o.lift 起翹；o.cut：那一端切齊
  function corner(o, sx, sz, x0) {
    T.at(sx, sz, x0); B.at(sx, sz, x0); S.at(sx, sz, x0);
    const P = o.p || 1.75, H = o.yr - o.ye, tx = (x) => o.cut ? 0 : clamp((x - o.bx) / (o.cx - o.bx), 0, 1), tz = (z) => clamp((z - o.bz) / (o.cz - o.bz), 0, 1), up = (t) => o.lift * t ** 2.1;
    const zE = (x) => o.ez + (o.cz - o.ez) * tx(x) ** 2, xE = (z) => o.ex + (o.cx - o.ex) * tz(z) ** 2;
    const prof = (d) => o.yr - H * (1 - (1 - d) ** P);
    const top = (x, d) => prof(d) + up(tx(x)) * d ** 1.6, side = (z, d) => prof(d) + up(tz(z)) * d ** 1.6;
    // 戧脊線：s = 0 在脊頭、1 在簷角
    const hx = (s) => lerp(o.rx, lerp(o.ex, o.cx, s * s), s), hz = (s) => lerp(o.rz, lerp(o.ez, o.cz, s * s), s), inv = (f, v) => { let a = 0, b = 1; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (f(m) < v) a = m; else b = m; } return (a + b) / 2; };
    // 瓦：先一片底（板瓦），上面一壟一壟的筒瓦（半圓、一節一節疊），簷口圓瓦當＋兩壟中間的滴水
    const rows = (max, start, eave, yOf, pt, end) => {
      const NS = 6, R = 0.076, PITCH = end / max;
      for (let i = 0; i < max; i++) {
        const w = PITCH / 2, a = w + i * PITCH, a0 = a - w, a1 = a + w, r0 = start(a), e0 = eave(a), len = e0 - r0; if (len < 0.1) continue;
        const D = (q, v) => (v - o.rzs(q)) / (eave(q) - o.rzs(q));
        const sA = Math.min(start(a0), eave(a0)), sB = Math.min(start(a1), eave(a1)), n = Math.max(2, Math.ceil(NS * Math.min(1, len / 1.5)));
        for (let k = 0; k < n; k++) { const f = (q, s, t) => { const v = lerp(s, eave(q), t); return pt(q, yOf(q, clamp(D(q, v), 0, 1)) - 0.012, v); }; T.quad(f(a0, sA, k / n), f(a0, sA, (k + 1) / n), f(a1, sB, (k + 1) / n), f(a1, sB, k / n), K.pan); }
        const m = n + 1, prev = []; for (let k = 0; k <= m; k++) { const v = lerp(r0 - 0.03, e0 + 0.045, k / m), v2 = v + 0.02, y = yOf(a, clamp(D(a, v), 0, 1)), dy = (yOf(a, clamp(D(a, v2), 0, 1)) - yOf(a, clamp(D(a, v2 - 0.04), 0, 1))) / 0.04, l = Math.hypot(1, dy) || 1; prev.push({ v, y, nx: -dy / l, ny: 1 / l }); }
        const ARC = [[-1, -0.1], [-0.62, 0.78], [0.62, 0.78], [1, -0.1]], ring = (q, r) => ARC.map(([u, h]) => pt(a + u * r, q.y + h * r * q.ny, q.v + h * r * q.nx)), nor = (q) => ARC.map(([u, h]) => { const z = pt(u, Math.max(0.1, h) * q.ny, Math.max(0.1, h) * q.nx), O = pt(0, 0, 0), l = Math.hypot(z[0] - O[0], z[1], z[2] - O[2]) || 1; return [(z[0] - O[0]) / l, z[1] / l, (z[2] - O[2]) / l]; });
        for (let k = 0; k < m; k++) { const A = ring(prev[k], R), Q = ring(prev[k + 1], R * 1.12), na = nor(prev[k]), nb = nor(prev[k + 1]); for (let j = 0; j < 3; j++) { if (o.flip(pt)) T.quad(A[j], Q[j], Q[j + 1], A[j + 1], K.blue, [na[j], nb[j], nb[j + 1], na[j + 1]]); else T.quad(A[j + 1], Q[j + 1], Q[j], A[j], K.blue, [na[j + 1], nb[j + 1], nb[j], na[j]]); } }
        const q = prev[m], cy = q.y + 0.012, disc = []; for (let j = 0; j < 7; j++) { const t = j / 7 * 6.283 + 0.45; disc.push(pt(a + Math.sin(t) * 0.094, cy + Math.cos(t) * 0.094, q.v + 0.012)); } for (let j = 1; j < 6; j++) T.tri(disc[0], disc[j], disc[j + 1], K.ridge);
        const b = a + w; if (b < o.lim(pt) - 0.05) { const v = eave(b) + 0.02, y = yOf(b, 1); T.tri(pt(b - 0.075, y + 0.03, v), pt(b, y - 0.115, v + 0.012), pt(b + 0.075, y + 0.03, v), K.blue); }
      }
    };
    const pF = (a, y, v) => [a, y, v], pS = (a, y, v) => [v, y, a]; o.flip = (p) => p === pF; o.lim = (p) => p === pF ? (o.cut ? o.rx : o.cx) : o.cz;
    const X1 = o.cut ? o.rx : o.cx, nF = Math.round(X1 / 0.262);
    o.rzs = () => o.rz; rows(nF, (x) => x <= o.rx ? o.rz : hz(inv(hx, x)), zE, top, pF, X1 - 0.02);
    if (!o.cut) { o.rzs = () => o.rx; rows(Math.round(o.cz / 0.262), (z) => z <= o.rz ? o.rx : hx(inv(hz, z)), xE, side, pS, o.cz - 0.02); }
    // 封簷板（鮮黃、上緣凸線、下面一截一截的椽頭）、椽條、簷底
    const FT = 0.05, FB = o.fb, yF = (y) => y - FT, sof = { x: o.wx, z: o.wz, y: o.ys };
    const eaves = (E, yOf, lim, pt, inner, wl) => {
      const N = Math.max(4, Math.ceil(lim / 0.42)); let last;
      for (let i = 0; i <= N; i++) { const a = lim * i / N, v = E(a) - 0.035, y = yOf(a, 1), q = [pt(a, yF(y), v), pt(a, y - FB, v), pt(a, y - FB, v - 0.07), pt(a, y - FB - 0.018, v + 0.022), pt(a, y - FB + 0.045, v + 0.022)]; if (last) { B.quad(last[1], q[1], q[0], last[0], K.yel); B.quad(last[2], q[2], q[1], last[1], K.yelD); B.quad(last[3], q[3], q[4], last[4], K.cream); B.quad(last[4], q[4], pt(a, y - FB + 0.045, v), last[5], K.cream); } last = [...q.slice(0, 5), pt(a, y - FB + 0.045, v)]; }
      const soff = (a, v) => { const e = E(a) - 0.1, d = clamp((v - wl) / (e - wl), 0, 1); return lerp(sof.y, yOf(a, 1) - FB + 0.05, d); };
      for (let i = 0; i < N; i++) { const a = lim * i / N, b = lim * (i + 1) / N, va = Math.min(inner(a), E(a) - 0.1), vb = Math.min(inner(b), E(b) - 0.1), M = 2; for (let k = 0; k < M; k++) { const f = (q, s, t) => { const v = lerp(s, E(q) - 0.1, t); return pt(q, soff(q, v), v); }; B.quad(f(a, va, k / M), f(b, vb, k / M), f(b, vb, (k + 1) / M), f(a, va, (k + 1) / M), pt === pF ? K.sof : K.yelD); } }
      const RP = 0.262 * 1.5, w = 0.055, n = Math.floor((lim - 0.12) / RP + 0.5);
      for (let i = 0; i < n; i++) { const a = RP / 2 + i * RP, s = inner(a), e = E(a) - 0.012; if (e - s < 0.15) continue; const M = 2, h = 0.085, at = (t) => { const v = lerp(s, e, t); return [v, soff(a, Math.min(v, E(a) - 0.1))]; };
        for (let k = 0; k < M; k++) { const [v0, y0] = at(k / M), [v1, y1] = at((k + 1) / M); B.quad(pt(a - w, y0 - h, v0), pt(a + w, y0 - h, v0), pt(a + w, y1 - h, v1), pt(a - w, y1 - h, v1), K.yel); for (const g of [-w, w]) B.quad(pt(a + g, y0 - h, v0), pt(a + g, y1 - h, v1), pt(a + g, y1, v1), pt(a + g, y0, v0), K.yelD); }
        const [v, y] = at(1); B.quad(pt(a - w, y - h, v), pt(a + w, y - h, v), pt(a + w, y + 0.02, v), pt(a - w, y + 0.02, v), K.cream); }
    };
    B.box(0, (o.cut ? o.rx : sof.x) + 0.01, sof.y - 0.08, sof.y + 0.07, 0, sof.z, K.yel, { noBack: 1 });      // 牆頭的壓板：從底下看不進屋頂裡面
    const dg = (s) => [lerp(sof.x, o.cx, s), lerp(sof.z, o.cz, s)];
    eaves(zE, top, X1, pF, (x) => x <= sof.x || o.cut ? sof.z : lerp(sof.z, o.cz, (x - sof.x) / (o.cx - sof.x)), sof.z);
    if (!o.cut) {
      eaves(xE, side, o.cz, pS, (z) => z <= sof.z ? sof.x : lerp(sof.x, o.cx, (z - sof.z) / (o.cz - sof.z)), sof.x);
      // 角樑（簷底斜的那一根）＋簷角的黃色方塊
      const yc = o.ye + o.lift; const path = [0, 0.25, 0.5, 0.75, 0.95].map((s) => { const [x, z] = dg(s); return [x, lerp(sof.y, yc - FB + 0.05, s) - 0.05, z, 0.1, 0.05, 0.13]; }); B.beam(path, K.yel, 0, 0);
      const q = [o.cx - 0.13, o.cz - 0.13]; B.beam([[q[0], yc - FB - 0.06, q[1], 0.12, FB + 0.02, 0.03], [o.cx + 0.045, yc - FB - 0.03, o.cz + 0.045, 0.12, FB + 0.03, 0.03]], K.cream, 0, 1);
      // 戧脊：順著斜脊往下、過了簷角再往外往上挑出去，尾端是方的尖
      const hp = []; for (let i = 0; i <= 8; i++) { const s = i / 8, x = hx(s), z = hz(s); hp.push([x, prof(s) + up(s) * s ** 1.6, z, 0.115, lerp(0.17, 0.2, s), 0.03]); }
      const e = hp[8], g = o.tip; hp.push([e[0] + g * 0.4, e[1] + g * 0.36, e[2] + g * 0.3, 0.115, 0.2, 0.06], [e[0] + g * 0.72, e[1] + g * 0.76, e[2] + g * 0.52, 0.11, 0.2, 0.06], [e[0] + g * 0.86, e[1] + g * 1.0, e[2] + g * 0.62, 0.1, 0.19, 0.05]); T.beam(hp, K.ridgeD, 0, 1);
      T.beam(hp.slice(0, 11).map((q) => [q[0], q[1] + q[4], q[2], 0.06, 0.06, 0]), K.ridge, 1, 1);
    } else {
      // 切齊的那一端：深綠側板（雲形階梯托架）＋黃邊＋藍色垂脊＋簷口立起來的黃色方板
      const x = o.rx, yz = (z) => prof(clamp((z - o.rz) / (o.ez - o.rz), 0, 1)), cur = []; for (let i = 0; i <= 8; i++) { const z = lerp(0, o.ez - 0.12, i / 8); cur.push([z, i ? yz(z) : o.yr + 0.1]); }
      const g = o.yb, cloud = [[o.ez - 0.12, g + 1.17], [o.ez - 0.3, g + 1.13], [o.ez - 0.36, g + 1.0], [1.32, g + 0.97], [1.16, g + 0.9], [1.1, g + 0.76], [0.9, g + 0.72], [0.82, g + 0.66], [0.78, g + 0.5], [0.66, g + 0.46], [0.6, g + 0.38], [0.58, g + 0.12], [0.52, g], [0, g]], m = (u, v, w) => [w, v, u];
      B.prism([...cur, ...cloud], x - 0.13, x + 0.07, K.board, K.boardL, m, true);
      for (const w of [[x + 0.07, x + 0.09], [x - 0.13, x - 0.15]]) B.line(cloud.slice(1, 13), 0.035, w[0], w[1], K.boardL, false, m);
      B.line(cur.slice(1).map(([z, y]) => [z, y - 0.09]), 0.13, x + 0.07, x + 0.095, K.yel, false, m);
      T.beam(cur.map(([z, y], i) => [x - 0.01, y + 0.01, z, 0.12, i === 8 ? 0.2 : 0.17, 0.02]), K.ridgeD, 0, 1);
      const y = o.ye, z = o.ez; B.box(x - 0.13, x + 0.1, y - FB - 0.02, y + 0.3, z - 0.09, z + 0.02, K.yel); B.box(x - 0.105, x + 0.075, y + 0.3, y + 0.36, z - 0.075, z + 0.005, K.yel); B.box(x - 0.06, x + 0.03, y + 0.36, y + 0.42, z - 0.06, z - 0.01, K.cream);
      B.line([[x - 0.015, y - FB + 0.05], [x - 0.015, y + 0.26]], 0.035, z + 0.02, z + 0.034, K.yelD);
    }
  }
  // 主屋頂的正脊：四道疊澀的厚脊（斜的）、兩頭立起來往外撇的脊頭
  function ridge(cx, hw, y) {
    for (const [sx, sz] of FOUR) { T.at(sx, sz, cx * sx); const pr = [[0.5, y - 0.14], [0.39, y + 0.1], [0.43, y + 0.11], [0.34, y + 0.29], [0.375, y + 0.3], [0.285, y + 0.48], [0.32, y + 0.49], [0.25, y + 0.66], [0.27, y + 0.67], [0.24, y + 0.71], [0, y + 0.72]], x1 = hw - 0.34;
      for (let i = 0; i + 1 < pr.length; i++) T.quad([0, pr[i][1], pr[i][0]], [x1, pr[i][1], pr[i][0]], [x1, pr[i + 1][1], pr[i + 1][0]], [0, pr[i + 1][1], pr[i + 1][0]], i % 2 ? K.ridgeD : K.ridge);
      const en = [[0, y - 0.2], [0.62, y - 0.2], [0.6, y - 0.06], [0.5, y + 0.12], [0.43, y + 0.36], [0.39, y + 0.66], [0.37, y + 1.0], [0.3, y + 1.045], [0, y + 1.045]]; T.prism(en, x1, hw, K.ridge, K.ridge, (u, v, w) => [w + (v > y + 0.3 ? 0.03 : 0), v, u], true);
      T.line(en.slice(2, 7).map(([z, v]) => [z - 0.07, v]), 0.045, hw + 0.02, hw + 0.045, K.ridgeD, false, (u, v, w) => [w, v, u]);
      T.box(hw - 0.08, hw + 0.13, y - 0.2, y + 0.02, 0, 0.44, K.ridgeD); }
  }
  // 小屋頂的正脊：矮的方脊，上下兩道線
  const lowRidge = (x0, x1, y) => { for (const [sx, sz] of FOUR) { T.at(sx, sz); T.box(x0, x1, y - 0.32, y, 0, 0.15, K.ridge, { noBack: 1 }); T.box(x0, x1 + 0.03, y, y + 0.07, 0, 0.2, K.ridgeD, { noBack: 1 }); T.box(x0, x1 + 0.02, y - 0.36, y - 0.27, 0, 0.2, K.ridgeD, { noBack: 1 }); } };
  const ZE = 2.3, ZC = 2.45, XM = 6.51;
  const big = { rx: 2.42, rz: 0.4, yr: 12.0, ex: 3.98, ez: ZE, cx: 4.25, cz: ZC, bx: 1.7, bz: 0.5, ye: 10.63, lift: 0.6, fb: 0.27, wx: 2.62, wz: 0.62, ys: 10.72, tip: 0.42, p: 1.8 };
  const mid = { ...big, rx: 1.74, yr: 11.0, ex: 3.0, cx: 3.24, bx: 1.1, ye: 9.72, lift: 0.52, wx: 1.86, ys: 9.8, tip: 0.36 };
  const small = { rx: 1.5, rz: 0.14, yr: 9.46, ex: 3.75, ez: 1.9, cx: 4.0, cz: 2.05, bx: 0.9, bz: 0.3, ye: 8.44, lift: 0.5, fb: 0.25, wx: 2.05, wz: 0.5, ys: 8.34, tip: 0.36, p: 1.7, yb: 7.0 };
  for (const [sx, sz] of FOUR) {
    corner({ ...mid }, sx, sz, 0);
    corner({ ...big }, sx, sz, XM); corner({ ...big }, -sx, sz, -XM);                                                                   // 主屋頂：外半、內半
    corner({ ...small }, sx, sz, 10.5); corner({ ...small, rx: 1.5, cut: 1 }, -sx, sz, -10.5);                                          // 外側小屋頂：外端翹角、內端切齊
    corner({ ...small, rx: 1.24, cut: 1 }, sx, sz, 2.82); corner({ ...small, rx: 1.24, cut: 1 }, -sx, sz, -2.82);                       // 內側小屋頂：兩端切齊
  }
  ridge(XM, 2.47, 11.93); ridge(-XM, 2.47, 11.93); ridge(0, 1.77, 10.91);
  lowRidge(8.95, 12.05, 9.7); lowRidge(1.6, 4.08, 9.7);

  // ───────── 牆身、斗拱、彩畫、匾 ─────────
  const bracket = (x, y0, y1, zw, d, i, yt) => {         // 下垂的斗拱塊：綠側面、底下圓角、正面彩花；上面藍灰帽子接到黃色的齒
    const w = 0.13, zf = zw + d; S.at(B.sx, B.sz, B.x0);
    B.prism([[zw, y0 + 0.1], [zf - 0.1, y0], [zf - 0.02, y0 + 0.05], [zf, y0 + 0.13], [zf, y1], [zw, y1]], x - w, x + w, K.boardL, K.boardL, (u, v, k) => [k, v, u], true);
    S.sticker(x, (y0 + y1) / 2 + 0.05, zf + 0.016, w * 2 - 0.02, y1 - y0 - 0.14, K.white, R_FLOWER(i % 6));
    B.box(x - w - 0.025, x + w + 0.025, y1, y1 + 0.09, zw, zf + 0.05, K.wall); B.box(x - w - 0.02, x + w + 0.02, y1 + 0.09, yt, zw, zf + 0.09, K.yel);
  };
  const row = (x0, x1, n, y0, yt, zw, wide) => {        // 一排斗拱：上面一條黃枋、齒中間是暗的
    for (let i = 0; i < n; i++) bracket(lerp(x0, x1, n > 1 ? i / (n - 1) : 0.5), y0, yt - 0.28, zw, 0.32, i + n, yt);
    B.box(x0 - wide, x1 + wide, yt - 0.1, yt + 0.12, zw - 0.02, zw + 0.44, K.yel); B.box(x0 - wide, x1 + wide, yt - 0.52, yt - 0.1, zw, zw + 0.02, K.wallD);
  };
  const notch = (a, y0, y1, u, v) => [[-a + u, y0], [a - u, y0], [a - u, y0 + v], [a, y0 + v], [a, y1 - v], [a - u, y1 - v], [a - u, y1], [-a + u, y1], [-a + u, y1 - v], [-a, y1 - v], [-a, y0 + v], [-a + u, y0 + v]];
  const pill = (a, h, y) => { const q = [], r = h * 0.42; for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const s = []; for (let i = 0; i <= 3; i++) { const t = i / 3 * Math.PI / 2; s.push([sx * (a - r + Math.sin(t) * r * 0.99), y + sy * (h - r + Math.cos(t) * r * 0.99 - r * 0.55 * 0)]); } const st = [[sx * (a - r * 2.1), y + sy * h], [sx * (a - r * 1.9), y + sy * h * 0.72], ...s.slice(1).map((p) => [p[0], y + (p[1] - y) * 0.72])]; q.push(...(sx * sy > 0 ? st.reverse() : st)); } return q; };   // 長圓框：兩頭收一級再圓
  const plaque = (a, y0, y1, z, chars) => {
    const P = notch(a, y0, y1, 0.16, 0.2); B.prism(P, z, z + 0.05, K.plaque, K.gold); B.line(notch(a - 0.02, y0 + 0.02, y1 - 0.02, 0.16, 0.2), 0.045, z + 0.05, z + 0.07, K.gold, true);
    B.box(-a + 0.1, a - 0.1, y0 - 0.2, y0 - 0.15, z, z + 0.12, K.lamp); if (chars) [...chars].forEach((ch, i) => { const x = (i - 0.5) * 1.44, y = (y0 + y1) / 2 + 0.01; [0, 1, 2, 3].forEach((k) => S.sticker(x, y, z + 0.066 + k * 0.011, 0.68, 0.68, k === 3 ? K.char : K.bronze, R_CH(ch))); });
  };
  const TXT = [['洲瀛', '海南'], ['寶天', '華物']];
  B.at(1, 1);
  B.box(-1.65, 1.65, 7.0, 9.78, -0.2, 0.2, K.wall); for (const s of [1, -1]) { B.box(s * XM - 2.41, s * XM + 2.41, 7.25, 10.7, -0.2, 0.2, K.wall); B.at(s, 1); B.box(8.9, 12.55, 7.25, 8.4, -0.18, 0.18, K.wall); B.box(1.6, 4.12, 7.25, 8.4, -0.18, 0.18, K.wall); B.at(1, 1); }
  FACES.forEach(([sx, sz], f) => {
    // 中間那一座：素面深紅匾（實物上是市徽，不做）
    B.at(sx, sz); S.at(sx, sz); B.box(-1.5, 1.5, 7.0, 8.52, 0.19, 0.235, K.green); plaque(1.41, 7.24, 8.36, 0.235); B.line([[-1.5, 8.52], [1.5, 8.52]], 0.05, 0.2, 0.26, K.boardL); row(-1.25, 1.25, 6, 8.9, 9.76, 0.2, 0.42);
    [-1, 1].forEach((s, j) => {
      const x0 = s * XM * sx; B.at(sx, sz, x0 * sx); S.at(sx, sz, x0 * sx);
      B.box(-2.41, 2.41, 7.3, 8.74, 0.19, 0.235, K.green); B.line([[-2.41, 8.74], [2.41, 8.74]], 0.05, 0.2, 0.26, K.boardL); plaque(2.09, 7.54, 8.62, 0.235, TXT[f][j]);
      // 匾上方的彩畫帶：中間長八角、兩側六角、藍白人字紋
      const y0 = 8.79, y1 = 9.5, ym = (y0 + y1) / 2, z = 0.2, h = (y1 - y0) / 2 - 0.02; B.line([[-2.41, 9.53], [2.41, 9.53]], 0.04, z, z + 0.03, K.boardL);
      const oct = [[-1.24, ym], [-1.05, ym - h], [1.05, ym - h], [1.24, ym], [1.05, ym + h], [-1.05, ym + h]]; B.prism(oct, z, z + 0.025, K.rose, K.gold); B.line(oct, 0.03, z + 0.025, z + 0.04, K.gold, true); B.line(pill(0.94, 0.17, ym), 0.03, z + 0.025, z + 0.045, K.gold, true);
      for (const k of [1, -1]) { const X = (q) => q.map(([x, y]) => [x * k, ym + y]); B.line(X([[1.17, h], [1.36, 0], [1.17, -h]]), 0.075, z, z + 0.028, K.ltblue);
        B.prism(X([[1.3, h], [1.72, h], [1.6, 0], [1.72, -h], [1.3, -h], [1.47, 0]]), z, z + 0.02, K.rose, K.roseD);
        const hx6 = X([[1.69, 0], [1.81, h * 0.92], [2.07, h * 0.92], [2.19, 0], [2.07, -h * 0.92], [1.81, -h * 0.92]]); B.prism(hx6, z, z + 0.025, K.rose, K.gold); B.line(hx6, 0.028, z + 0.025, z + 0.04, K.gold, true); B.line(X([[1.8, 0], [1.87, h * 0.55], [2.01, h * 0.55], [2.08, 0], [2.01, -h * 0.55], [1.87, -h * 0.55]]), 0.02, z + 0.025, z + 0.037, K.gold, true);
        B.prism(X([[2.17, h], [2.41, h], [2.41, -h], [2.17, -h], [2.29, 0]]), z, z + 0.018, K.dark); B.line(X([[2.2, h], [2.33, 0], [2.2, -h]]), 0.03, z + 0.018, z + 0.034, K.gold); }
      row(-1.96, 1.96, 9, 9.76, 10.68, 0.2, 0.5);
    });
    for (const s of [1, -1]) { B.at(sx, sz, 0); for (const [a, b, n, w] of [[2.24, 3.4, 3, 0.45], [9.5, 12.2, 6, 0.35]]) { const l = s > 0 ? [a, b] : [-b, -a]; row(l[0], l[1], n, 7.47, 8.32, 0.18, w); } }
  });
  // 牆角斜出去的小斗拱（接角樑）
  for (const [sx, sz] of FOUR) for (const [x0, wx, y] of [[0, 1.66, 9.62], [XM, 2.42, 10.54], [-XM, 2.42, 10.54]]) { B.at(sx, sz, x0); for (const [k, r, h] of [[0, 0.26, 0.13], [1, 0.4, 0.13], [2, 0.54, 0.12]]) { const yy = y - 0.52 + k * 0.17; B.beam([[wx - 0.1, yy, 0.1, 0.085, h, 0], [wx - 0.1 + r * 0.72, yy + 0.02, 0.1 + r * 0.72, 0.085, h - 0.02, 0]], k % 2 ? K.board : K.maroon, 0, 1); } B.box(wx - 0.02, wx + 0.3, y - 0.36, y, -0.02, 0.16, K.maroon); }

  // ───────── 橫樑、額枋、雀替、圓拱 ─────────
  for (const s of [1, -1]) {
    B.at(s, 1); B.box(1.55, 2.14, 6.9, 7.27, -0.3, 0.3, K.yel);      // 額枋和黃色壓頂中間那一小段
    B.at(1, 1); const a = s > 0 ? 2.1 : -10.95, b = s > 0 ? 10.95 : -2.1; B.box(a, b, 6.03, 6.99, -0.24, 0.24, K.dark, { noTop: 1 }); B.stack((a + b) / 2, [[6.98, (b - a) / 2, 0.24, K.yel], [7.0, (b - a) / 2, 0.31, K.yel], [7.22, (b - a) / 2, 0.31, K.yel], [7.3, (b - a) / 2, 0.26, K.cream]], K.yel);
    for (const [sx, sz] of FACES) { B.at(sx, sz, s * XM); const z = 0.24, y0 = 6.05, y1 = 6.97, W = 4.34;
      const cen = [[2.58, 6.13], [2.69, 6.24], [2.47, 6.5], [2.69, 6.76], [2.58, 6.88]], M = cen.map(([x, y]) => [-x, y]).reverse(); B.prism([...cen, ...M], z, z + 0.03, K.rose, K.roseD); B.line([...cen, ...M], 0.022, z + 0.03, z + 0.044, K.gold, true); B.line(pill(1.96, 0.21, 6.5), 0.04, z + 0.03, z + 0.055, K.gold, true);
      for (const k of [1, -1]) { const X = (q) => q.map(([x, y]) => [x * k, y]); B.line(X([[2.62, y1], [2.92, 6.75], [2.64, 6.5], [2.92, 6.25], [2.6, y0]]), 0.07, z, z + 0.022, K.ltblue); B.line(X([[2.7, y1], [2.99, 6.75], [2.72, 6.5], [2.99, 6.25], [2.68, y0]]), 0.03, z, z + 0.03, K.wallD);
        const pc = X([[3.76, y0 + 0.02], [3.0, y0 + 0.02], [3.22, 6.27], [2.99, 6.5], [3.22, 6.74], [3.0, y1 - 0.02], [3.76, y1 - 0.02]]); B.prism(pc, z, z + 0.026, K.rose, K.roseD); B.line(pc, 0.026, z + 0.026, z + 0.04, K.gold, true); for (const y of [6.27, 6.74]) B.line(X([[3.22, y], [3.76, y]]), 0.02, z + 0.026, z + 0.038, K.gold);
        B.line(X([[4.13, y0], [4.13, y1]]), 0.03, z, z + 0.018, K.gold); } }
    // 雀替：階梯狀的雲頭，深紅側邊、粉色面、金線和螺旋
    for (const [xe, d] of [[10.83, -1], [2.12, 1]]) { B.at(s, 1); const Q = [[0, 0.03], [1.42, 0.03], [1.42, -0.17], [1.15, -0.17], [1.12, -0.33], [1.03, -0.43], [0.7, -0.46], [0.61, -0.6], [0.47, -0.69], [0.4, -0.72], [0.34, -0.86], [0.22, -0.97], [0, -1.0]], I = [[0.03, -0.03], [1.36, -0.03], [1.36, -0.12], [1.09, -0.12], [1.06, -0.3], [0.99, -0.37], [0.66, -0.4], [0.56, -0.55], [0.42, -0.64], [0.35, -0.67], [0.28, -0.81], [0.18, -0.91], [0.03, -0.93]], m = (u, v, w) => [xe + d * u, 6.0 + v, w];
      B.prism(Q, -0.17, 0.17, K.maroon, K.maroon, m, true); for (const e of [1, -1]) { const me = (u, v, w) => [xe + d * u, 6.0 + v, w * e]; B.prism(I, 0.17, 0.195, K.rose, K.roseD, me); B.line(I.map(([u, v]) => [lerp(u, 0.42, 0.07), lerp(v, -0.35, 0.07)]), 0.024, 0.195, 0.211, K.gold, true, me);
        const sp = []; for (let i = 0; i <= 26; i++) { const t = i / 26, an = 0.6 + t * 11.8, r = 0.2 * (1 - t * 0.86); sp.push([0.33 + Math.cos(an) * r, -0.36 + Math.sin(an) * r]); } B.line(sp, 0.022, 0.195, 0.213, K.gold, false, me); } }
  }
  // 中間的黃色額枋＋浮雕字；下面兩根中柱中間是圓拱
  B.at(1, 1); B.stack(0, [[6.06, 2.14, 0.48, K.yel], [6.1, 2.18, 0.52, K.yel], [6.97, 2.18, 0.52, K.yel], [7.02, 2.14, 0.48, K.cream]], K.cream); B.quad([-2.14, 6.06, -0.48], [2.14, 6.06, -0.48], [2.14, 6.06, 0.48], [-2.14, 6.06, 0.48], K.yelD);
  FACES.forEach(([sx, sz], f) => { S.at(sx, sz); for (let k = 0; k < 4; k++) S.sticker(0.03, 6.545, 0.535 + k * 0.012, 3.55, 0.5, k === 3 ? K.letter : K.bronze, R_WORD[f]); });
  { const arc = []; for (let i = 0; i <= 14; i++) { const t = Math.PI * (1 - i / 14); arc.push([Math.cos(t) * 0.7, 4.62 + Math.sin(t) * 0.52]); } B.prism([[0.74, 6.08], [-0.74, 6.08], [-0.74, 4.5], [-0.7, 4.5], ...arc, [0.7, 4.5], [0.74, 4.5]], -0.2, 0.2, K.rose, K.roseD, undefined, true); for (const [sx, sz] of FACES) { B.at(sx, sz); B.line([[-0.7, 4.5], ...arc, [0.7, 4.5]].map(([x, y]) => [x * 0.97, 4.5 + (y - 4.5) * 1.03]), 0.09, 0.2, 0.235, K.maroon); } }

  // ───────── 四根柱子 ─────────
  // SHIFT：整座沿著自己的長邊往北移幾公尺。遊戲的分隔島在中心的 −0.8～+5.2，街景量出來的牌坊也偏北約 2.7；北邊那根柱子站的草地尖端在 build_outer.py 的 cutIsles 補長了
  const a = 1.154, SHIFT = 2.3, x0 = c[0] + Math.cos(a) * SHIFT, z0 = -c[1] - Math.sin(a) * SHIFT, OUT = 11.78, IN = 1.42;
  for (const [px, hw, cap] of [[OUT, 0.87, 1], [-OUT, 0.87, 1], [IN, 0.7, 0], [-IN, 0.7, 0]]) {
    B.at(1, 1); const hd = 0.38, bw = hw + 0.27, bd = hd + 0.27;
    B.stack(px, [[-0.4, bw, bd, K.red], [0.62, bw, bd, K.red], [0.7, bw - 0.06, bd - 0.06, K.redD], [1.22, bw - 0.07, bd - 0.07, K.red], [1.3, hw + 0.03, hd + 0.03, K.redD], [1.3, hw, hd, K.redD], [6.1, hw, hd, K.pink]]);
    if (cap) B.stack(px, [[6.04, hw, hd, K.yel], [6.09, 0.92, 0.44, K.yelD], [7.06, 0.92, 0.44, K.yel], [7.07, 0.945, 0.465, K.yel], [7.13, 0.945, 0.465, K.yel], [7.14, 0.87, 0.4, K.yelD], [7.25, 0.89, 0.42, K.rose], [7.26, 0.86, 0.39, K.yel], [7.35, 0.86, 0.39, K.yel], [7.36, 0.9, 0.43, K.rose], [7.5, 0.92, 0.45, K.rose]], K.rose);
    // 金線框：四角往內凹；框裡兩行不成字的刻痕。側面也有一圈細框
    const F = (w, r) => { const q = [], y0 = 1.52, y1 = 5.86; for (const [sx, sy] of [[1, 1], [-1, 1], [-1, -1], [1, -1]]) { const cx = sx * w, cy = sy > 0 ? y1 : y0, s = []; for (let i = 0; i <= 5; i++) { const t = i / 5 * Math.PI / 2; s.push([cx - sx * Math.sin(t) * r, cy - sy * Math.cos(t) * r]); } q.push(...(sx * sy > 0 ? s : s.reverse())); } return q; };
    FACES.forEach(([sx, sz], f) => { B.at(sx, sz, px * 1); B.x0 = px * sx; S.at(sx, sz, px * sx); B.line(F(hw - 0.15, 0.13), 0.032, hd, hd + 0.02, K.gold, true); B.line(F(hw - 0.2, 0.12), 0.012, hd, hd + 0.015, K.yelD, true);
      const n = cap ? 11 : 12; for (let r = 0; r < n; r++) for (const s of [-1, 1]) { const y = 5.5 - r * 3.72 / (n - 1), id = Math.floor(hash(px * 3 + f * 7 + r * 2.3 + s) * 10); S.sticker(s * (cap ? 0.21 : 0.17), y, hd + 0.016, 0.24, 0.24, K.bronze, R_MARK(id)); S.sticker(s * (cap ? 0.21 : 0.17) , y, hd + 0.026, 0.24, 0.24, K.letter, R_MARK(id)); } });
    for (const s of [1, -1]) if (cap || s * px > 0) { B.at(s, 1, px * s); const m = (u, v, w) => [w, v, u]; B.line([[-0.24, 1.55], [0.24, 1.55], [0.24, 5.82], [-0.24, 5.82]], 0.026, hw, hw + 0.018, K.gold, true, m); }
    for (const q of [-1, 0, 1]) world.addCircle(x0 + Math.cos(a) * (px + q * (bw - bd)), z0 - Math.sin(a) * (px + q * (bw - bd)), bd + 0.03);
  }

  const g = new THREE.Group(), pl = plaster(), std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, side: THREE.DoubleSide, ...o });
  g.position.set(x0, world.hAt(x0, z0), z0); g.rotation.y = a;
  g.add(B.mesh(std({ map: pl, roughness: 0.85, envMapIntensity: 2.3 })), T.mesh(std({ map: pl, roughness: 0.62, envMapIntensity: 1.9 })), S.mesh(std({ map: atlas(), alphaTest: 0.4, alphaToCoverage: true, roughness: 0.6, envMapIntensity: 2 })));
  scene.add(g);
}
