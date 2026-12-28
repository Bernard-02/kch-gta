// 大伯公廟（壽山亭）B：主殿、拜亭、過年的紅燈籠串、雨棚、後棚、戲台「福德台」。
// 平面和高度在 tpk_plan.js（座標 T：x 往右、z 往前，原點 = 主殿中心的街道地面）；照片和量的數字在 /home/claude/refs/landmarks/NOTES_tpk.md。
// 平台的地面、側牆、石欄杆是 tpk_ground.js 畫的，這裡從 Y.hall（4.2）往上蓋；後棚、戲台自己往下做到 −1。
import { C, shade, box, fan, panel, cyl, lathe, rod, rectWalls, Frame } from '../lmkit.js';
import { T, Y, STAGE, SHED } from './tpk_plan.js';
import { rng, ribbon, tube, spike, blob, cylBall, dragon } from './hong_san_si.js';

const FESTIVE = true;   // 過年的燈籠串和白鐵桿（2020、2026 年 1～2 月的樣子）。false = 平常（只剩拜亭簷下的燈籠）

const lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
const K = {
  tile: shade(C('#24705a'), 1.34), rim: C('#7fb39c'), rimD: C('#2f7560'), red: C('#c9261f'), redD: C('#8e1b18'), post: C('#b3352f'), clay: C('#b54f3b'), cream: C('#ddd3b6'), blue: C('#3f78bd'), blueD: C('#24509a'),
  teal: C('#3aa58a'), green: C('#2f9a55'), gold: C('#dcae38'), orange: C('#e0702c'), white: C('#f0efe8'), dark: C('#1a1110'), soffit: C('#23100e'), stone: C('#8f9391'), gran: C('#a8a297'), steel: C('#8f979a'),
  lamp: C('#e5241c'), pinkRoof: C('#b58a80'), zinc: C('#857a74'), iron: C('#a8322b'), canvas: C('#5f6446'), pink: C('#e58a96'), sky: C('#8fc0dc'),
};

// ================================================================ 小工具
// 在 F 裡 (x, z) 開一個轉了角度 a 的子座標：新的 +x 朝著原本的 (cos a, sin a)（x 往 z 的方向轉），y 不變
const turn = (F, x, z, a) => { const p = F.p(x, 0, z), c = Math.cos(a), s = Math.sin(a); return new Frame(p[0], p[2], F.tx * c + F.nx * s, F.tz * c + F.nz * s, F.nx * c - F.tx * s, F.nz * c - F.tz * s); };
const quad = (B, F, a, b, c, d, col, k = 1, uv = null) => fan(B, [F.p(...a), F.p(...b), F.p(...c), F.p(...d)], col, k, uv);
// 凸多邊形切掉直線 (ax, ay)→(bx, by) 右手邊的部分
function clip(P, ax, ay, bx, by) {
  const s = (p) => (bx - ax) * (p[1] - ay) - (by - ay) * (p[0] - ax), R = [];
  for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], a = s(p), b = s(q); if (a >= -1e-9) R.push(p); if ((a > 1e-9 && b < -1e-9) || (a < -1e-9 && b > 1e-9)) { const t = a / (a - b); R.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }
  return R;
}
// 把一塊凸多邊形（平面座標，逆時針）鋪滿圖集裡的一格：一格 w × h 公尺、超出去就重複。to(x, y) → 世界座標
function tiled(B, P, to, w, h, U, col, k = 1) {
  const X = P.map((p) => p[0]), V = P.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...V), y1 = Math.max(...V);
  for (let i = Math.floor(x0 / w + 1e-6); i * w < x1 - 1e-4; i++) for (let j = Math.floor(y0 / h + 1e-6); j * h < y1 - 1e-4; j++) {
    const a = i * w, b = j * h; let q = clip(P, a, b, a + w, b); q = clip(q, a + w, b, a + w, b + h); q = clip(q, a + w, b + h, a, b + h); q = clip(q, a, b + h, a, b);
    if (q.length < 3) continue;
    let ar = 0; q.forEach((p, m) => { const r = q[(m + 1) % q.length]; ar += p[0] * r[1] - r[0] * p[1]; }); if (ar < 0.004) continue;
    fan(B, q.map((p) => to(p[0], p[1])), col, k, q.map((p) => [lerp(U[0], U[2], (p[0] - a) / w), lerp(U[1], U[3], (p[1] - b) / h)]));
  }
}
// 圓柱貼圖（石柱）：整張圖繞一圈，接縫在後面（−z）
function cylArt(B, F, x, z, r0, r1, y0, y1, U, col, seg = 12) {
  const s = B.p.length / 3;
  for (let i = 0; i <= seg; i++) { const a = TAU * i / seg - Math.PI / 2, c = Math.cos(a), n = Math.sin(a), nx = F.tx * c + F.nx * n, nz = F.tz * c + F.nz * n; for (const [r, y, v] of [[r0, y0, U[1]], [r1, y1, U[3]]]) { B.p.push(...F.p(x + c * r, y, z + n * r)); B.n.push(nx, 0, nz); B.c.push(col.r, col.g, col.b); B.u.push(lerp(U[2], U[0], i / seg), v); } }
  for (let i = 0; i < seg; i++) { const a = s + i * 2; B.i.push(a + 2, a, a + 1, a + 2, a + 1, a + 3); }
}
// 圓滾滾的東西（燈籠）：幾圈頂點、法線往外，面數少也是圓的。rings：[半徑, 高度, 明暗]，從下到上
function puff(B, F, x, y, z, rings, seg, col, a0 = 0, sq = 1) {
  const s = B.p.length / 3, n = rings.length;
  for (let j = 0; j < n; j++) { const [r, h, k] = rings[j]; for (let i = 0; i < seg; i++) { const a = a0 + TAU * i / seg, c = Math.cos(a), d = Math.sin(a), ny = sq * (j - (n - 1) / 2) / n * 1.7, l = Math.hypot(1, ny); B.p.push(...F.p(x + c * r, y + h, z + d * r)); B.n.push((F.tx * c + F.nx * d) / l, ny / l, (F.tz * c + F.nz * d) / l); B.c.push(col.r * k, col.g * k, col.b * k); B.u.push(0, 0); } }
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const a = s + j * seg + i, b = s + j * seg + (i + 1) % seg; B.i.push(b, a, a + seg, b, a + seg, b + seg); }
}

// ================================================================ 圖集：一條 2040 × 146，裡面自己再分格
const CELLS = {}; { let x = 0; const put = (n, w, h = 146, y = 0, adv = true) => { CELLS[n] = [x, y, w, h]; if (adv) x += w + 2; };
  put('brick', 328); put('flower', 420, 46, 0, false); put('golden', 420, 46, 48, false); put('carve', 420, 50, 96); put('ban1', 420, 62, 0, false); put('fringe', 420, 34, 64, false); put('ban2', 420, 46, 100);
  put('stone', 110); put('sages', 84); put('cp1', 30); put('cp2', 30); put('plaque', 150, 82, 0, false); put('fret', 150, 62, 84); put('altar', 190); put('col', 96); put('corr', 90); put('flat', 12); put('palace', 56, 80, 0, false); put('gran', 56, 64, 82); }
function atlas(kit) {
  const r = rng(4242), F = '"Noto Serif TC","Songti TC","PMingLiU","Noto Serif CJK TC","Noto Sans TC","PingFang TC","Microsoft JhengHei",serif';
  const flowers = (g, W, H, n, cs, q0) => { for (let i = 0; i < n; i++) { const x = (i + 0.5) * W / n + (r() - 0.5) * 5, y = H * (0.36 + 0.3 * (i % 2)) + (r() - 0.5) * 6, q = q0 + r() * 2.5; g.fillStyle = cs[i % cs.length]; for (let j = 0; j < 6; j++) { const a = j * 1.047 + i; g.beginPath(); g.arc(x + Math.cos(a) * q * 0.72, y + Math.sin(a) * q * 0.72, q * 0.5, 0, 7); g.fill(); } g.fillStyle = '#fbe7a2'; g.beginPath(); g.arc(x, y, q * 0.4, 0, 7); g.fill(); } };
  const leaves = (g, W, H, n, cs) => { g.lineCap = 'round'; for (let i = 0; i < n; i++) { const x = r() * W, y = H * 0.15 + r() * H * 0.7, a = r() * 6.3; g.strokeStyle = cs[i % cs.length]; g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 4 + r() * 7, a, a + 2.4); g.stroke(); } };
  const edge = (g, W, H, a, b) => { g.fillStyle = a; g.fillRect(0, 0, W, 5); g.fillRect(0, H - 5, W, 5); g.fillStyle = b; g.fillRect(0, 5, W, 1.5); g.fillRect(0, H - 6.5, W, 1.5); };
  const D = {
    brick: (g, W, H) => { // 紅釉磚：30 × 10 公分，錯縫
      g.fillStyle = '#651317'; g.fillRect(0, 0, W, H); const bw = 40, bh = 11.5;
      for (let j = -1; j < 14; j++) for (let i = -1; i < 10; i++) { const jj = (j + 12) % 12, ii = (i + 8) % 8, q = rng(jj * 31 + ii * 7 + 5), k = (q(), q(), 0.9 + q() * 0.2); g.fillStyle = `rgb(${Math.round(170 * k)},${Math.round(34 * k)},${Math.round(40 * k)})`; const x = 4 + i * bw + (jj % 2) * 20, y = 4 + j * bh; g.fillRect(x + 0.6, y + 0.6, bw - 1.2, bh - 1.2); g.fillStyle = 'rgba(255,190,180,0.20)'; g.fillRect(x + 1.2, y + 1.2, bw - 2.6, 1.4); }
    },
    flower: (g, W, H) => { g.fillStyle = '#4f8cc9'; g.fillRect(0, 0, W, H); leaves(g, W, H, 80, ['#2f8f5b', '#7fc6b4', '#e9efe2', '#2f8f5b', '#3466ac']); flowers(g, W, H, 24, ['#d4322a', '#e9b330', '#e58ba0', '#d4322a', '#f2f0e4', '#e67a34'], 6); edge(g, W, H, '#f1ead4', '#3aa58a'); },
    golden: (g, W, H) => { g.fillStyle = '#e9dfc2'; g.fillRect(0, 0, W, H); leaves(g, W, H, 90, ['#d9a52f', '#c9832a', '#2f8f5b', '#e2bb4a', '#c84530']); flowers(g, W, H, 30, ['#cf3a24', '#dba52c', '#e8c55a', '#c8551f', '#2f6db2'], 6.5); edge(g, W, H, '#f4eedc', '#3f78bd'); },
    carve: (g, W, H) => { // 金色木雕：暗紅底、捲草
      g.fillStyle = '#3a0f0c'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
      for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { const x = (i + 0.5) * W / 17 + s * 6, y = H / 2 + s * 5; g.lineWidth = 5; g.strokeStyle = '#7a4c12'; g.beginPath(); g.arc(x + 1, y + 1.5, 9, i + s, i + s + 4.4); g.stroke(); g.lineWidth = 3.6; g.strokeStyle = i % 3 ? '#e2b13a' : '#f3cf62'; g.beginPath(); g.arc(x, y, 9, i + s, i + s + 4.4); g.stroke(); g.fillStyle = '#ffe28a'; g.beginPath(); g.arc(x, y, 2.6, 0, 7); g.fill(); }
      g.fillStyle = '#d3a02f'; g.fillRect(0, 0, W, 3); g.fillRect(0, H - 3, W, 3);
    },
    ban1: (g, W, H) => { // 布幔：紅底金字（由右到左）
      g.fillStyle = '#b8191d'; g.fillRect(0, 0, W, H); leaves(g, W, H, 60, ['#8d1115', '#d8433a', '#2f8f5b', '#c98f2a']); flowers(g, W, H, 11, ['#3f8fd0', '#e58ba0', '#f0ead8', '#3aa36c'], 7);
      g.fillStyle = '#f5cb4a'; g.strokeStyle = '#7d0f10'; g.lineWidth = 5; g.lineJoin = 'round'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 40px ${F}`; [...'安平境合'].forEach((t, i) => { const x = W * (0.14 + 0.24 * i); g.strokeText(t, x, H * 0.52); g.fillText(t, x, H * 0.52); }); g.fillStyle = '#e8b83c'; g.fillRect(0, 0, W, 4); g.fillRect(0, H - 4, W, 4);
    },
    fringe: (g, W, H) => { g.fillStyle = '#3c0c10'; g.fillRect(0, 0, W, H); const c = ['#e8b83c', '#2f9a6a', '#d8322a', '#2f6db2', '#e58ba0', '#f0ead8', '#7a3f9a']; for (let i = 0; i < 70; i++) { g.fillStyle = c[(i * 5) % 7]; g.fillRect(i * 6 + 0.8, 5, 4.2, H - 8 - (i % 3) * 4); } g.fillStyle = '#f0c74c'; g.fillRect(0, 0, W, 6); },
    ban2: (g, W, H) => { g.fillStyle = '#a5141a'; g.fillRect(0, 0, W, H); leaves(g, W, H, 80, ['#d9a52f', '#e8c55a', '#7d0f10', '#3aa36c']); flowers(g, W, H, 14, ['#e8b83c', '#3f8fd0', '#e58ba0'], 6); g.fillStyle = '#f0c74c'; for (let i = 0; i < 60; i++) g.fillRect(i * 7, H - 11, 5, 11); g.fillRect(0, 0, W, 4); g.fillRect(0, H - 14, W, 3); },
    stone: (g, W, H) => { // 石雕龍：自己畫的一條盤起來的龍，上面祥雲、下面海浪、底下回紋
      g.fillStyle = '#4d4a44'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
      for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H * 0.84, a = r() * 6; g.lineWidth = 3; g.strokeStyle = i % 2 ? '#7c776c' : '#696459'; g.beginPath(); g.arc(x, y, 4 + r() * 7, a, a + 3.4); g.stroke(); }
      const path = [[30, 112], [70, 118], [92, 96], [64, 80], [26, 72], [24, 48], [56, 42], [84, 34], [74, 16]], line = (w, c, dx, dy) => { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.moveTo(path[0][0] + dx, path[0][1] + dy); for (let i = 1; i < path.length - 1; i++) g.quadraticCurveTo(path[i][0] + dx, path[i][1] + dy, (path[i][0] + path[i + 1][0]) / 2 + dx, (path[i][1] + path[i + 1][1]) / 2 + dy); g.stroke(); };
      line(18, '#2c2a26', 2, 3); line(14, '#9c9485', 0, 0); line(5, '#c4bba8', -1, -3); g.setLineDash([2, 5]); line(12, 'rgba(60,54,44,0.55)', 0, 1); g.setLineDash([]);
      g.fillStyle = '#b9ae99'; g.beginPath(); g.arc(72, 22, 11, 0, 7); g.fill(); g.strokeStyle = '#d2c8b4'; g.lineWidth = 2.6; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(72, 22); g.lineTo(72 + Math.cos(i * 0.9) * 20, 22 + Math.sin(i * 0.9) * 16); g.stroke(); } g.fillStyle = '#2a2622'; g.beginPath(); g.arc(69, 20, 2, 0, 7); g.arc(77, 20, 2, 0, 7); g.fill();
      g.fillStyle = '#5b584f'; g.fillRect(0, H - 20, W, 20); g.strokeStyle = '#a9a292'; g.lineWidth = 2; for (let x = 8; x < W - 10; x += 19) { g.strokeRect(x, H - 15, 13, 10); g.strokeRect(x + 4, H - 11, 5, 3); } g.strokeStyle = '#8b8578'; g.lineWidth = 5; g.strokeRect(2, 2, W - 4, H - 4);
    },
    sages: (g, W, H) => { // 紅框彩色人物浮雕：松樹、祥雲、五個穿袍子的人
      g.fillStyle = '#4f8fc4'; g.fillRect(0, 0, W, H); g.fillStyle = '#5a4a3a'; g.fillRect(8, 0, 6, 62); for (let i = 0; i < 26; i++) { g.fillStyle = ['#2f8a3c', '#4fae4a', '#226b34'][i % 3]; g.beginPath(); g.ellipse(8 + r() * W * 0.8, 8 + r() * 24, 9, 4.5, 0, 0, 7); g.fill(); }
      for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#e8e6ea' : '#d9a9a4'; g.beginPath(); g.arc(r() * W, 40 + r() * 100, 5 + r() * 5, 0, 7); g.fill(); }
      [[58, 34, '#2f63c4', '#e0a62a'], [28, 52, '#e58ba0', '#f3e6e0'], [58, 72, '#e6bb3c', '#7a3f9a'], [26, 92, '#c62f28', '#2f8f5b'], [56, 112, '#2f8f5b', '#d8322a'], [28, 126, '#6a3f9c', '#e9e2cf']].forEach(([x, y, c, d]) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 8); g.quadraticCurveTo(x + 19, y, x + 16, y + 26); g.lineTo(x - 16, y + 26); g.quadraticCurveTo(x - 19, y, x, y - 8); g.fill(); g.strokeStyle = d; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 5, y - 6); g.lineTo(x + 5, y + 22); g.stroke(); g.fillStyle = '#efc9a2'; g.beginPath(); g.arc(x, y - 11, 6.2, 0, 7); g.fill(); g.fillStyle = '#1c1512'; g.beginPath(); g.arc(x, y - 15, 5.6, 3.1, 6.3); g.fill(); g.beginPath(); g.arc(x, y - 20, 2.6, 0, 7); g.fill(); });
      g.strokeStyle = '#c4231d'; g.lineWidth = 9; g.strokeRect(3, 3, W - 6, H - 6); g.strokeStyle = '#6f0f10'; g.lineWidth = 1.6; g.strokeRect(8, 8, W - 16, H - 16);
    },
    plaque: (g, W, H) => { g.fillStyle = '#a3222a'; g.fillRect(0, 0, W, H); g.fillStyle = '#f4f1ea'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 40px ${F}`; [...'台德福'].forEach((t, i) => g.fillText(t, W * (0.2 + 0.3 * i), H * 0.52)); },
    fret: (g, W, H) => { g.fillStyle = '#6f2229'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9d0cc'; g.lineWidth = 2; for (let i = 0; i < 4; i++) for (const s of [0, 1]) { const x = s ? W - 8 - i * 16 : 8 + i * 16, d = s ? -1 : 1, y = 8 + (i % 2) * 8; g.beginPath(); g.moveTo(x, H - y); g.lineTo(x, y); g.lineTo(x + d * 11, y); g.lineTo(x + d * 11, H - y - 8); g.lineTo(x + d * 5, H - y - 8); g.lineTo(x + d * 5, y + 10); g.stroke(); } g.beginPath(); g.moveTo(W / 2, 10); g.lineTo(W / 2 + 15, H / 2); g.lineTo(W / 2, H - 10); g.lineTo(W / 2 - 15, H / 2); g.closePath(); g.stroke(); g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4); },
    altar: (g, W, H) => { // 殿內：暗紅底、金匾（福德正神，由右到左）、繡帳、金身、燭光
      g.fillStyle = '#1c0a09'; g.fillRect(0, 0, W, H); g.fillStyle = '#3d0f0d'; g.fillRect(12, 0, W - 24, H); g.fillStyle = '#b01a1c'; g.fillRect(38, 6, W - 76, 26); g.strokeStyle = '#d9ab3a'; g.lineWidth = 3; g.strokeRect(38, 6, W - 76, 26); g.fillStyle = '#ffd968'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 20px ${F}`; [...'神正德福'].forEach((t, i) => g.fillText(t, 58 + i * 25, 20));
      g.fillStyle = '#a31418'; g.fillRect(44, 40, W - 88, 15); for (let i = 0; i < 17; i++) { g.fillStyle = ['#e8b83c', '#2f9a6a', '#2f6db2'][i % 3]; g.fillRect(45 + i * 6, 55, 4, 9); }
      const gl = g.createRadialGradient(W / 2, 98, 4, W / 2, 98, 52); gl.addColorStop(0, 'rgba(255,190,80,0.95)'); gl.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = gl; g.fillRect(30, 60, W - 60, 84);
      for (const [x, s] of [[W / 2, 1], [W / 2 - 34, 0.7], [W / 2 + 34, 0.7]]) { const y = 134 - 46 * s, e = (cx, cy, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, rx * s, ry * s, 0, 0, 7); g.fill(); }; g.fillStyle = s === 1 ? '#c9882a' : '#a8321f'; g.beginPath(); g.moveTo(x - 9 * s, y + 6 * s); g.quadraticCurveTo(x - 25 * s, y + 12 * s, x - 23 * s, 134); g.lineTo(x + 23 * s, 134); g.quadraticCurveTo(x + 25 * s, y + 12 * s, x + 9 * s, y + 6 * s); g.fill(); e(x - 13 * s, y + 24 * s, 7, 5, '#8c4f16'); e(x + 13 * s, y + 24 * s, 7, 5, '#8c4f16'); g.strokeStyle = '#ffd98a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, y + 14 * s); g.lineTo(x, 132); g.moveTo(x - 14 * s, y + 36 * s); g.lineTo(x + 14 * s, y + 36 * s); g.stroke(); e(x, y - 11 * s, 9.5, 5, '#d9a83a'); e(x, y - 8 * s, 8.5, 6, '#1b1110'); e(x, y, 7.5, 8.5, '#e0a877'); g.fillStyle = '#efe9df'; g.beginPath(); g.moveTo(x - 6 * s, y + 4 * s); g.lineTo(x + 6 * s, y + 4 * s); g.lineTo(x, y + 20 * s); g.fill(); g.fillStyle = '#2a1512'; g.fillRect(x - 4 * s, y - 1.5, 2.2 * s, 1.6); g.fillRect(x + 2 * s, y - 1.5, 2.2 * s, 1.6); }
      for (const x of [20, W - 34]) { g.fillStyle = '#12305e'; g.fillRect(x, 6, 14, 124); g.fillStyle = '#e8c766'; for (let i = 0; i < 6; i++) g.fillRect(x + 4, 14 + i * 19, 6, 9); }
      g.fillStyle = '#ffce6a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(22 + i * 18.5, 134, 3, 0, 7); g.fill(); }
    },
    col: (g, W, H) => { // 青石柱淺雕：雲和龍身的淺色細線
      g.fillStyle = '#767d7b'; g.fillRect(0, 0, W, H); for (let i = 0; i < 420; i++) { g.fillStyle = r() > 0.5 ? 'rgba(170,178,176,0.28)' : 'rgba(70,78,78,0.25)'; g.fillRect(r() * W, r() * H, 2, 2); } g.lineCap = 'round';
      for (let i = 0; i < 80; i++) { const x = r() * W, y = r() * H, a = r() * 6; g.strokeStyle = 'rgba(206,214,210,0.42)'; g.lineWidth = 1; for (const q of [2.5, 5]) { g.beginPath(); g.arc(x, y, q, a, a + 3.6); g.stroke(); } }
      for (const o of [-6, 0, 6]) { g.strokeStyle = o ? 'rgba(218,224,220,0.5)' : 'rgba(84,92,92,0.5)'; g.lineWidth = o ? 1.2 : 6; g.beginPath(); for (let y = 0; y <= H; y += 4) g[y ? 'lineTo' : 'moveTo'](W / 2 + Math.sin(y / 17) * W * 0.3 + o * Math.cos(y / 17), y); g.stroke(); }
    },
    flat: (g, W, H) => { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); },
    corr: (g, W, H) => { for (let x = 0; x < W; x++) { const v = 150 + 80 * Math.sin(x / 9 * TAU); g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, 1, H); } for (let i = 0; i < 46; i++) { g.fillStyle = `rgba(${r() > 0.6 ? '80,50,40' : '255,250,240'},${0.05 + r() * 0.09})`; g.fillRect(Math.floor(r() * 10) * 9, r() * H, 9, 10 + r() * 60); } },
    palace: (g, W, H) => { g.fillStyle = '#efe2a8'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8902a'; g.fillRect(0, 0, W, 7); g.fillRect(0, H - 7, W, 7); g.lineCap = 'round'; for (let i = 0; i < 4; i++) { const x = (i + 0.5) * W / 4; g.strokeStyle = i % 2 ? '#2f9a55' : '#c62f28'; g.lineWidth = 3; g.beginPath(); g.arc(x, H * 0.42, 6, 0.4, 5.6); g.stroke(); g.beginPath(); g.moveTo(x - 6, H * 0.62); g.quadraticCurveTo(x + 8, H * 0.7, x - 2, H * 0.84); g.stroke(); g.fillStyle = '#e07a2a'; g.beginPath(); g.arc(x, H * 0.42, 2.8, 0, 7); g.fill(); } },
    gran: (g, W, H) => { g.fillStyle = '#a59f96'; g.fillRect(0, 0, W, H); for (let i = 0; i < 1500; i++) { g.fillStyle = ['rgba(70,66,62,0.35)', 'rgba(225,220,212,0.4)', 'rgba(170,140,128,0.35)'][i % 3]; g.fillRect(r() * W, r() * H, 1.4, 1.4); } },
  };
  for (const [n, s] of [['cp1', '風調雨順'], ['cp2', '國泰民安']]) D[n] = (g, W, H) => { g.fillStyle = '#16365f'; g.fillRect(0, 0, W, H); g.strokeStyle = '#c99c36'; g.lineWidth = 2; g.strokeRect(1.5, 1.5, W - 3, H - 3); g.fillStyle = '#f2cf62'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 25px ${F}`; [...s].forEach((t, i) => g.fillText(t, W / 2, H * (0.14 + 0.24 * i))); };
  const A = kit.art(2040, 146, (g) => { g.fillStyle = '#6a3a34'; g.fillRect(0, 0, 2040, 146); for (const n in CELLS) { const c = CELLS[n]; g.save(); g.translate(c[0], c[1]); g.beginPath(); g.rect(0, 0, c[2], c[3]); g.clip(); D[n](g, c[2], c[3]); g.restore(); } });
  const U = (n, m = 1) => { const [x, y, w, h] = CELLS[n], u = (p) => lerp(A[0], A[2], (p - 0.5) / 2039), v = (p) => lerp(A[3], A[1], (p - 0.5) / 145); return [u(x + m), v(y + h - m), u(x + w - m), v(y + m)]; };
  const out = {}; for (const n in CELLS) out[n] = U(n, n === 'brick' ? 4 : 1); return out;
}
const part = (U, a, b, c = 0, d = 1) => [lerp(U[0], U[2], a), lerp(U[1], U[3], c), lerp(U[0], U[2], b), lerp(U[1], U[3], d)];

export default function build(site, kit) {
  const F = T, W = Object.create(site); W.F = T;     // W：用 T 座標的場地（零件和碰撞都用它）
  const P = site.K('prop'), n = site.N('prop'), L = site.K('lwall'), TL = site.K('tile'), SG = site.K('lsign'), sg = site.N('lsign'), AW = site.K('awn'), aw = site.N('awn'), A = atlas(kit), WH = { r: 1.12, g: 1.12, b: 1.12 };
  const H0 = Y.hall, FU = part(A.flat, 0.5, 0.5, 0.5, 0.5), dark = (G, a, b, c, d, col, k = 1) => fan(SG, [G.p(...a), G.p(...b), G.p(...c), G.p(...d)], col, k, [[FU[0], FU[1]], [FU[0], FU[1]], [FU[0], FU[1]], [FU[0], FU[1]]]);   // dark：素色的大片暗面

  // ================================================================ 脊飾的零件（站在屋頂上的東西；G 的 +x = 面朝的方向）
  // 鳳凰，背上騎著一個人
  const phoenix = (x, y, z, a, s, rider = true, c = K.orange) => {
    const G = turn(F, x, z, a), q = (X, V, Z = 0) => [X * s, y + V * s, Z * s];
    G.box(P, -0.15 * s, 0.15 * s, y - 0.1, y + 0.12 * s, -0.14 * s, 0.14 * s, K.blue, 'fblr', 0); for (const g of [-1, 1]) blob(n, G, g * 0.13 * s, y + 0.18 * s, 0, 0.17 * s, g > 0 ? K.white : K.sky, 0.12 * s, 0.16 * s);
    for (const g of [-1, 1]) tube(n, G, [q(0.02, 0.2, g * 0.07), q(0.03, 0.52, g * 0.07)], 0.03 * s, K.gold, 3, 1, false);
    tube(P, G, [q(-0.36, 0.6), q(-0.05, 0.52), q(0.2, 0.66), q(0.28, 0.95), q(0.38, 1.16)], (t) => s * [0.05, 0.18, 0.16, 0.08, 0.06][Math.round(t * 4)], c, 5, 1, false);
    blob(P, G, 0.42 * s, y + 1.19 * s, 0, 0.11 * s, K.gold, 0.09 * s, 0.08 * s); spike(n, G, 0.48 * s, y + 1.18 * s, 0, 0.18 * s, -0.05 * s, 0, 0.045 * s, K.red); for (let i = 0; i < 3; i++) spike(n, G, (0.4 - i * 0.04) * s, y + 1.24 * s, 0, (-0.06 - i * 0.1) * s, (0.22 - i * 0.05) * s, 0, 0.035 * s, i % 2 ? K.gold : K.red);
    // 翅膀：往上張開的翅骨、後緣一排彩羽
    for (const g of [-1, 1]) { const w = (l, col, B = AW) => fan(B, l.map((p) => G.p(...p)), col, 1), at = (t, b = 0) => q(lerp(0.16, 0.04, t) - b, lerp(0.6, 1.36, t), g * lerp(0.12, 0.6, t)); w([at(0), at(0, 0.24), at(0.55, 0.22), at(1, 0.06), at(1)], c); for (let i = 0; i < 5; i++) { const t = 0.02 + i * 0.2, b = 0.2 - i * 0.03, p0 = at(t, b), p1 = at(t + 0.21, b - 0.02); w([p0, q(-0.42 + i * 0.03, 0.62 + i * 0.2, g * (0.24 + i * 0.13)), q(-0.4 + i * 0.05, 0.72 + i * 0.2, g * (0.28 + i * 0.13)), p1], [K.blueD, K.green, K.gold, K.green, K.blue][i]); } }
    // 長尾巴：往上捲的彩羽
    [[K.green, 0, 0.07], [K.blueD, 0.14, -0.08], [K.orange, -0.14, 0]].forEach(([col, d, zz], i) => tube(i === 2 ? n : P, G, [q(-0.3, 0.6, zz), q(-0.62, 0.66 + d, zz), q(-0.78, 0.96 + d, zz * 1.8), q(-0.72, 1.24 + d, zz * 2.4), q(-0.92, 1.4 + d, zz * 2.6), q(-1.06, 1.26 + d, zz * 2.6)], (t) => s * [0.07, 0.085, 0.08, 0.075, 0.07, 0.02][Math.round(t * 5)], col, 3, 1, false));
    if (rider) { tube(P, G, [q(-0.04, 0.66), q(-0.02, 1.14)], (t) => s * (t ? 0.08 : 0.15), K.blueD, 5, 1, false); blob(P, G, -0.02 * s, y + 1.25 * s, 0, 0.09 * s, C('#efc9a2'), 0.105 * s); spike(P, G, -0.02 * s, y + 1.32 * s, 0, 0, 0.16 * s, 0, 0.065 * s, K.gold); for (const g of [-1, 1]) spike(n, G, -0.02 * s, y + 1.06 * s, g * 0.06 * s, 0.14 * s, (g > 0 ? 0.3 : -0.06) * s, g * 0.24 * s, 0.05 * s, K.red); }
  };
  // 簷角的捲龍：一條往外往上甩的龍，裡面鏤空的捲草
  const scroll = (B, G, cx, cy, z, r, a0, a1, w, col, seg = 5) => tube(B, G, Array.from({ length: seg + 1 }, (_, i) => { const t = i / seg, a = lerp(a0, a1, t), q = r * lerp(1, 0.45, t); return [cx + Math.cos(a) * q, cy + Math.sin(a) * q, z]; }), (t) => w * lerp(1, 0.55, t), col, 3, 1, false);
  const curlDragon = (x, y, z, a, s) => {
    const G = turn(F, x, z, a), q = (X, V, Z = 0) => [X * s, y + V * s, Z * s];
    tube(P, G, [q(-0.6, 0.02), q(-0.2, 0.06), q(0.15, 0.22), q(0.38, 0.55), q(0.42, 0.95), q(0.62, 1.22)], (t) => s * [0.06, 0.1, 0.11, 0.1, 0.08, 0][Math.round(t * 5)], K.blueD, 4, 1, false);
    tube(P, G, [q(-0.5, 0.12), q(-0.16, 0.2), q(0.06, 0.42), q(0.12, 0.72), q(0.0, 0.98), q(0.12, 1.2)], (t) => s * [0.08, 0.11, 0.115, 0.11, 0.1, 0.09][Math.round(t * 5)], K.red, 4, 1, false);
    blob(P, G, 0.16 * s, y + 1.3 * s, 0, 0.14 * s, K.pink, 0.11 * s, 0.1 * s); spike(P, G, 0.26 * s, y + 1.32 * s, 0, 0.2 * s, 0.06 * s, 0, 0.05 * s, K.gold); for (const g of [-1, 1]) spike(n, G, 0.1 * s, y + 1.38 * s, g * 0.05 * s, -0.16 * s, 0.22 * s, g * 0.08 * s, 0.04 * s, K.cream);
    scroll(P, G, -0.42 * s, y + 0.24 * s, 0, 0.18 * s, 5.0, -0.2, 0.075 * s, K.green); scroll(P, G, -0.1 * s, y + 0.62 * s, 0, 0.17 * s, 0.4, 5.4, 0.065 * s, K.white); scroll(P, G, 0.3 * s, y + 0.8 * s, 0, 0.14 * s, 3.6, 8.4, 0.065 * s, K.teal); scroll(P, G, -0.24 * s, y + 0.96 * s, 0, 0.14 * s, -0.8, 4.0, 0.06 * s, K.gold); scroll(n, G, 0.46 * s, y + 0.4 * s, 0, 0.13 * s, 2.2, 7.0, 0.055 * s, K.red);
  };
  // 藍白浪：同心的半圓片一層一層疊（兩面都看得到）
  const wave = (x, y, z, r, B = AW) => { [[1, K.white, 0.05], [0.8, K.blueD, 0.066], [0.6, K.white, 0.082], [0.42, K.blue, 0.098]].forEach(([k, c, d]) => { for (const s of [1, -1]) { const q = []; for (let i = 0; i <= 5; i++) { const a = Math.PI * i / 5; q.push(F.p(x + s * Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.95, z + s * d)); } fan(B, q, c, 1); } }); };
  const waves = (x0, x1, y, z, r, m) => { for (let i = 0; i < m; i++) { const t = m > 1 ? i / (m - 1) : 0.5; wave(lerp(x0, x1, t), y(lerp(x0, x1, t)) - 0.02, z + (i % 2 ? 0.02 : -0.02), r * (0.7 + 0.5 * Math.sin(Math.PI * t))); } };

  // ================================================================ 正脊：磚紅底座、藍底彩花、米白壓條，兩端燕尾
  // yr(x) 屋面在脊上的高度；X 脊的半長；bh 彩帶高；up 燕尾比彩帶頂高多少
  const crest = (zr, yr, X, bh, up, mid) => {
    const N = 12, base = (x) => 0.16 + 0.26 * Math.pow(Math.abs(x / X), 3), pt = Array.from({ length: N + 1 }, (_, i) => { const x = lerp(-X, X, i / N); return [x, yr(x) - 0.06, zr, base(x) + 0.06]; });
    ribbon(P, F, pt, 0.34, (i) => pt[i][3], K.clay, { open: true }); const p1 = pt.map((p) => [p[0], p[1] + p[3], zr]); ribbon(P, F, p1, 0.24, bh, K.blue, { open: true });
    ribbon(P, F, p1.map((p) => [p[0], p[1] + bh, zr]), 0.34, 0.07, K.teal, { top: K.cream, open: true });
    for (let i = 0; i < N; i++) for (const s of [1, -1]) { const m = i >= mid[0] && i < mid[1], U = m ? A.golden : A.flower, a = s > 0 ? i : i + 1, b = s > 0 ? i + 1 : i, w = 2 * X / N / 4.2, u0 = (i * w * 1.0) % (1 - w), Z = zr + s * 0.133, q = (k, d) => F.p(p1[k][0], p1[k][1] + d, Z), g = part(U, u0, u0 + w); fan(SG, [q(a, 0.035), q(b, 0.035), q(b, bh), q(a, bh)], WH, 1, [[g[0], g[1]], [g[2], g[1]], [g[2], g[3]], [g[0], g[3]]]); }
    const topY = (x) => yr(x) + base(x) + bh + 0.07;
    for (const e of [-1, 1]) { // 燕尾：內緣、外緣兩條線之間的一片彎角，越上面越薄
      const yb = yr(X) - 0.06, yt = topY(X), I = [[X - 0.22, yt - 0.02], [X + 0.0, yt + 0.12], [X + 0.2, yt + up * 0.34], [X + 0.32, yt + up * 0.66], [X + 0.38, yt + up]], O = [[X + 0.1, yb], [X + 0.24, yt - 0.18], [X + 0.4, yt + up * 0.26], [X + 0.45, yt + up * 0.62], [X + 0.44, yt + up]], hw = [0.17, 0.16, 0.11, 0.07, 0.035], M = I.map((p, i) => [lerp(p[0], O[i][0], 0.42), lerp(p[1], O[i][1], 0.42)]);
      const p = (q, i, s) => F.p(e * q[i][0], q[i][1], zr + s * hw[i]), face = (a, b, c, d, col, k, fl) => fan(P, fl ? [d, c, b, a] : [a, b, c, d], col, k);
      { const s0 = [[X - 0.22, yb + 0.08], [X - 0.22, yt - 0.02]]; for (const s of [1, -1]) face(F.p(e * s0[0][0], s0[0][1], zr + s * 0.172), p(O, 0, s), p(M, 0, s), F.p(e * s0[1][0], s0[1][1], zr + s * 0.172), K.clay, 1, (e > 0) !== (s > 0)); }
      for (let i = 0; i < 4; i++) { for (const s of [1, -1]) { const fl = (e > 0) !== (s > 0); face(p(M, i, s), p(O, i, s), p(O, i + 1, s), p(M, i + 1, s), i ? K.teal : K.clay, 1, fl); face(p(I, i, s), p(M, i, s), p(M, i + 1, s), p(I, i + 1, s), K.cream, 1, fl); } face(p(O, i, 1), p(O, i, -1), p(O, i + 1, -1), p(O, i + 1, 1), i < 2 ? K.clay : K.blueD, 0.95, e < 0); face(p(I, i, -1), p(I, i, 1), p(I, i + 1, 1), p(I, i + 1, -1), K.cream, 1, e < 0); }
      for (const s of [1, -1]) tube(P, F, [[e * (X + 0.4), yt + up - 0.12, zr + s * 0.03], [e * (X + 0.42), yt + up + 0.18, zr + s * 0.05], [e * (X + 0.39), yt + up + 0.4, zr + s * 0.075]], (t) => [0.026, 0.02, 0][Math.round(t * 2)], K.red, 3, 1, false);
      blob(P, F, e * (X + 0.02), yt - 0.12, zr, 0.17, K.gold, 0.15, 0.26); for (let i = 0; i < 5; i++) { const a = i * 1.257; for (const s of [1, -1]) blob(n, F, e * (X + 0.02) + Math.cos(a) * 0.12, yt - 0.12 + Math.sin(a) * 0.12, zr + s * 0.17, 0.065, i % 2 ? K.red : K.orange); }
      [[-0.1, 0.12, 0.13, K.orange], [0.03, 0.3, 0.11, K.pink], [0.12, 0.47, 0.08, K.gold]].forEach(([dx, dy, q, c], i) => { blob(n, F, e * (X + dx), yt + dy, zr, q, c, q * 1.2, 0.12); spike(n, F, e * (X + dx - 0.04), yt + dy, zr, -e * 0.24, 0.1 + i * 0.05, 0, 0.05, [K.green, K.red, K.blue][i]); });   // 燕尾彎裡的彩色小獸
    }
    return topY;
  };
  // 垂脊、戧脊：藍色的脊身、米白壓條
  const rib = (l, w = 0.22, h = 0.3) => { const hh = typeof h === 'function' ? h : () => h; ribbon(P, F, l, w, hh, K.blue); ribbon(P, F, l.map((p, i) => [p[0], p[1] + hh(i, l.length), p[2]]), w + 0.05, 0.05, K.cream); };
  // 一根筒瓦：沿著 path（[x, z] 屋簷 → 屋脊）凸起來的瓦壟，y(x, z) 屋面高度；d = 橫的方向 [dx, dz]
  const barrel = (B, y, path, d, uc, col, k = 1, faces = 3) => {
    const w = 0.092, h = 0.085, S = faces === 3 ? [[-w, 0], [-w * 0.55, h], [w * 0.55, h], [w, 0]] : [[-w, 0], [0, h], [w, 0]]; let v = 0; const V = path.map((p, i) => { if (i) { const q = path[i - 1]; v += Math.hypot(p[0] - q[0], p[1] - q[1], y(...p) - y(...q)); } return v / 2.4; });
    const q = (i, s) => { const p = path[i]; return F.p(p[0] + d[0] * s[0], y(p[0], p[1]) + s[1] - 0.004, p[1] + d[1] * s[0]); }, U = (i, s) => [(uc + s[0] * 0.9) / 2.4, V[i]];
    for (let i = 0; i < path.length - 1; i++) for (let j = 0; j < S.length - 1; j++) fan(B, [q(i, S[j]), q(i, S[j + 1]), q(i + 1, S[j + 1]), q(i + 1, S[j])], col, k * (faces === 3 ? [0.86, 1.18, 0.92][j] : [0.95, 1.1][j]), [U(i, S[j]), U(i, S[j + 1]), U(i + 1, S[j + 1]), U(i + 1, S[j])]);
  };
  // 瓦當和滴水：一個圓片、一個半月形。at：[x, y, z]，out：朝外的方向 [dx, dz]
  const rim = (B, B2, x, y, z, o, half = 0.15) => {
    const tx = o[1], tz = -o[0], q = (a, b, d) => F.p(x + tx * a + o[0] * d, y + b, z + tz * a + o[1] * d), l = []; for (let i = 0; i < 6; i++) { const a = TAU * i / 6 + 0.52; l.push(q(Math.cos(a) * 0.098, 0.035 + Math.sin(a) * 0.098, 0.045)); } fan(B, l, K.rim, 1);
    fan(B2, [q(half - 0.095, 0.03, 0.03), q(half - 0.075, -0.045, 0.034), q(half, -0.095, 0.036), q(half + 0.075, -0.045, 0.034), q(half + 0.095, 0.03, 0.03)], K.rim, 0.82);
  };

  // ================================================================ 主殿的屋頂（兩坡）
  const HX = 4.78, HZ = 4.5, hallY = (x, z) => { const t = Math.min(1.05, Math.abs(z) / HZ), e = Math.pow(Math.abs(x) / HX, 2.6); return 7.86 + 2.4 * ((1 - t) - 0.3 * t * (1 - t)) + e * 0.36; };
  { const nx = 10, nt = 5, X = Array.from({ length: nx + 1 }, (_, i) => lerp(-HX, HX, i / nx));
    for (const s of [1, -1]) {
      const V = [0]; for (let j = 1; j <= nt; j++) V.push(V[j - 1] + Math.hypot(HZ / nt, hallY(0, HZ * (1 - j / nt)) - hallY(0, HZ * (1 - (j - 1) / nt)))); const k = s > 0 ? 1 : 0.9;
      for (let i = 0; i < nx; i++) {
        const a = s > 0 ? X[i] : X[i + 1], b = s > 0 ? X[i + 1] : X[i];
        for (let j = 0; j < nt; j++) { const za = s * HZ * (1 - j / nt), zb = s * HZ * (1 - (j + 1) / nt), g = (x, v) => [s * x / 2.4, v / 2.4]; fan(TL, [F.p(a, hallY(a, za), za), F.p(b, hallY(b, za), za), F.p(b, hallY(b, zb), zb), F.p(a, hallY(a, zb), zb)], K.tile, k, [g(a, V[j]), g(b, V[j]), g(b, V[j + 1]), g(a, V[j + 1])]); }
        const q = (d0, d1, zz, c, kk) => quad(P, F, [a, hallY(a, HZ) - d1, zz], [b, hallY(b, HZ) - d1, zz], [b, hallY(b, HZ) - d0, zz], [a, hallY(a, HZ) - d0, zz], c, kk); q(0, 0.07, s * HZ, K.rimD, k); q(0.07, 0.34, s * (HZ - 0.03), K.red, k);
      }
      for (let i = 0; i < 4; i++) for (const [ta, tb] of [[1, 0.5], [0.5, 0]]) { const a0 = lerp(-HX, HX, i / 4), b0 = lerp(-HX, HX, (i + 1) / 4), a = s > 0 ? a0 : b0, b = s > 0 ? b0 : a0, g = (x, t) => [x, hallY(x, t * HZ) - 0.2, s * t * HZ * (t === 1 ? 0.99 : 1)]; quad(P, F, g(b, ta), g(a, ta), g(a, tb), g(b, tb), K.soffit, 1); }
      for (let i = -16; i < 16; i++) { const x = (i + 0.5) * 0.3; if (Math.abs(x) > HX - 0.06) continue; if (!(Math.abs(x) > 4.55)) barrel(site.N('tile'), hallY, s > 0 ? [[x, HZ + 0.02], [x, HZ * 0.66], [x, HZ * 0.33], [x, 0.1]] : [[x, -HZ - 0.02], [x, -HZ * 0.5], [x, -0.1]], [s, 0], s * x, K.tile, k * 1.04, 2); if (s < 0 || Math.abs(x) > 3.7) rim(s > 0 ? P : n, n, x, hallY(x, HZ), s * HZ, [0, s]); }
      // 山牆邊：綠瓦邊、紅博風板、底面
      for (const e of [-1, 1]) for (let j = 0; j < nt; j++) {
        const fl = (e > 0) === (s > 0), a = s * HZ * (fl ? 1 - j / nt : 1 - (j + 1) / nt), b = s * HZ * (fl ? 1 - (j + 1) / nt : 1 - j / nt), ya = hallY(HX, a), yb = hallY(HX, b), q = (d0, d1, X0, c, k2 = 1) => quad(P, F, [e * X0, ya - d1, a], [e * X0, yb - d1, b], [e * X0, yb - d0, b], [e * X0, ya - d0, a], c, k2);
        q(-0.02, 0.08, HX, K.rimD); q(0.08, 0.36, HX - 0.02, K.red); quad(P, F, [e * 4.5, ya - 0.36, a], [e * 4.5, yb - 0.36, b], [e * (HX - 0.02), yb - 0.36, b], [e * (HX - 0.02), ya - 0.36, a], K.redD, 0.6);
        { const cl = (z) => Math.max(-4.1, Math.min(4.2, z)), a2 = cl(a), b2 = cl(b), y2 = hallY(HX, a2), y3 = hallY(HX, b2), q2 = (d0, d1, X0, c) => quad(P, F, [e * X0, y2 - d1, a2], [e * X0, y3 - d1, b2], [e * X0, y3 - d0, b2], [e * X0, y2 - d0, a2], c, 1); q2(0.38, 0.66, 4.515, K.redD); q2(0.66, 0.73, 4.54, K.gran); quad(P, F, [e * 4.5, y2 - 0.73, a2], [e * 4.5, y3 - 0.73, b2], [e * 4.54, y3 - 0.73, b2], [e * 4.54, y2 - 0.73, a2].map((v) => v), K.gran, 0.6); }
      }
      for (const e of [-1, 1]) { for (let i = 0; i < 15; i++) { const z = s * (0.16 + i * 0.3); rim(P, n, e * HX, hallY(HX, z), z, [e, 0]); } for (let i = 0; i < 16; i++) { const z = s * (0.12 + i * 0.265); if (Math.abs(z) > 3.9) continue; const d = (hallY(HX, z + 0.05) - hallY(HX, z - 0.05)) / 0.1 * 0.065; for (const [q, c] of [[0, K.rimD], [0.13, C('#8d9a8c')]]) { const za = z + s * q, yq = hallY(HX, za) - 0.55, r = (a, b) => F.p(e * 4.528, yq + b + (a / 0.065) * d, za + a); fan(n, e > 0 ? [r(0.055, -0.075), r(-0.055, -0.075), r(-0.055, 0.075), r(0.055, 0.075)] : [r(-0.055, -0.075), r(0.055, -0.075), r(0.055, 0.075), r(-0.055, 0.075)], c, 1); } } }
    }
  }
  const hallTop = crest(0, (x) => hallY(x, 0), 4.4, 0.46, 0.62, [3, 9]);
  // 脊上：紅太陽火珠、兩條相對的綠龍（腳下藍白浪）
  { const y = hallTop(0), top = (x) => hallTop(x); waves(-0.4, 0.4, top, 0, 0.26, 3); for (let i = 0; i < 16; i++) { const a = TAU * i / 16; spike(P, F, Math.cos(a) * 0.24, y + 0.72 + Math.sin(a) * 0.24, 0, Math.cos(a) * (i % 2 ? 0.16 : 0.24), Math.sin(a) * (i % 2 ? 0.16 : 0.24), 0, 0.055, i % 2 ? K.pink : K.red); } cylBall(P, F, 0, y + 0.72, 0, 0.25, K.lamp, 8); blob(n, F, 0, y + 0.72, 0, 0.12, K.gold, 0.12, 0.29);
    for (const e of [-1, 1]) { const x = e * 2.05; dragon(P, F, x, top(x) + 0.14, 0, -e, 1.6, 0.95, K.green, n); waves(x - 0.55, x + 0.55, top, 0, 0.2, 4); for (let i = 0; i < 3; i++) spike(P, F, x + e * 0.78, top(x) + 0.62, 0, e * (0.3 - i * 0.08), 0.05 + i * 0.17, 0, 0.07, i === 1 ? K.gold : K.red); } }
  // 垂脊和末端的鳳凰（前坡、後坡、兩邊）；前坡裡側再一隻小的
  for (const e of [-1, 1]) for (const s of [1, -1]) {
    const x = 4.42, ze = s > 0 ? 3.42 : 3.85, l = [0.12, 0.26, 0.45, 0.68, 0.9, 1].map((t, i) => [e * x, hallY(x, ze * t) - 0.02 + [0.22, 0.05, 0, 0, 0.05, 0.14][i], s * ze * t]); rib(l, 0.22, 0.3);
    F.box(P, e * x - 0.18, e * x + 0.18, hallY(x, ze) - 0.05, hallY(x, ze) + 0.36, s * ze - 0.12, s * ze + 0.2, K.blue, 'fblr', 0); F.box(P, e * x - 0.23, e * x + 0.23, hallY(x, ze) + 0.36, hallY(x, ze) + 0.42, s * ze - 0.17, s * ze + 0.25, K.cream, 'fblrtd', 0);
    phoenix(e * x, hallY(x, ze) + 0.46, s * (ze + 0.02), s > 0 ? Math.PI / 2 : -Math.PI / 2, 0.86, false, s > 0 ? K.orange : K.red);
  }

  // ================================================================ 主殿的牆：兩面紅釉磚山牆、後牆、前面的花崗岩大方柱
  const wallTop = (z) => hallY(4.5, z) - 0.42;
  for (const e of [-1, 1]) {
    const cut = [-4.1, -2.7, -1.35, 0, 1.35, 2.7, 3.3];
    for (let i = 0; i < cut.length - 1; i++) { const a = cut[i], b = cut[i + 1]; // e > 0：從 +x 看過去，右邊是 −z
      const poly = e > 0 ? [[-b, 4.05], [-a, 4.05], [-a, wallTop(a)], [-b, wallTop(b)]] : [[a, 4.05], [b, 4.05], [b, wallTop(b)], [a, wallTop(a)]]; tiled(SG, poly, (u, v) => F.p(e * 4.5, v, e > 0 ? -u : u), 2.4, 1.2, A.brick, { r: 1.1, g: 1.1, b: 1.1 }); }
    // 山牆頂的花籃和彩雲（淺浮雕）
    const G = rectWalls(F, -4.5, 4.5, 0, 0)[e > 0 ? 1 : 3].G, yb = 9.02, gem = (B, x, y, r, ry, c, d = 0.05) => { const q = []; for (let i = 0; i < 6; i++) { const a = TAU * i / 6; q.push(G.p(x + Math.cos(a) * r, y + Math.sin(a) * ry, 0.014)); } const t = G.p(x, y, d); for (let i = 0; i < 6; i++) fan(B, [q[i], q[(i + 1) % 6], t], c, 0.85 + 0.25 * Math.max(0, Math.sin(TAU * (i + 0.5) / 6))); };
    gem(P, 0, yb - 0.22, 0.19, 0.1, K.sky, 0.09); gem(P, 0, yb - 0.02, 0.17, 0.15, K.white, 0.1); gem(P, 0, yb + 0.2, 0.2, 0.14, K.orange, 0.1); gem(P, -0.1, yb + 0.36, 0.11, 0.1, K.red, 0.09); gem(P, 0.11, yb + 0.36, 0.11, 0.1, K.gold, 0.09); gem(P, 0, yb + 0.52, 0.09, 0.1, K.green, 0.08);
    for (const s of [-1, 1]) [[0.42, 0.33, K.teal], [0.44, 0.03, K.orange], [0.72, 0.18, K.sky], [0.86, 0.34, K.teal], [0.98, 0.02, K.white], [1.2, 0.16, K.gold]].forEach(([x, y, c], i) => { gem(P, s * x, yb + y * 0.9 - x * 0.12, 0.12, 0.062, c, 0.045); gem(n, s * (x + 0.09), yb + y * 0.9 - x * 0.12 - 0.05, 0.07, 0.04, i % 2 ? K.cream : K.pink, 0.04); });
    // 花崗岩大方柱（柱身四面、上下各一圈）
    const x0 = e > 0 ? 3.8 : -4.53, x1 = e > 0 ? 4.53 : -3.8; for (const { G: g, w, side } of rectWalls(F, x0, x1, 3.3, 4.23)) if (side !== 'back') tiled(SG, [[0, 4.05], [w, 4.05], [w, 7.72], [0, 7.72]], (u, v) => g.p(u, v, 0), 1.02, 0.93, A.gran, WH, side === 'front' ? 1.05 : 1); box(P, F, x0 - 0.04, x1 + 0.04, 4.05, 4.4, 3.27, 4.27, C('#8f8a82'), 'flrt', 0); box(P, F, x0 - 0.03, x1 + 0.03, 7.44, 7.72, 3.28, 4.26, C('#9a948b'), 'flrd', 0);
    box(P, F, e * 4.16 - 0.4, e * 4.16 + 0.4, 7.72, 7.98, 3.3, 4.3, K.red, 'flrt', 0);
  }
  { const G = rectWalls(F, -4.5, 4.5, -4.1, 4)[2].G; tiled(SG, [[0, 4.05], [9, 4.05], [9, 7.78], [0, 7.78]], (u, v) => G.p(u, v, 0), 2.4, 1.2, A.brick, { r: 0.8, g: 0.8, b: 0.8 }); }

  // ================================================================ 主殿正立面（z = 3.0 是門牆，兩側的大方柱往前凸 1.2 公尺）
  const ZD = 3.0, FR0 = rectWalls(F, 0, 1, 0, ZD)[0].G, CEIL = 7.5;   // FR0：門牆，x 直接用 T 的 x
  { const st = C('#6d6a62'), wallR = (x0, x1, y0, y1, c, B = P, z = 0) => FR0.box(B, x0, x1, y0, y1, z - 0.02, z, c, 'f', 0);
    for (const e of [-1, 1]) {
      const X = (a, b) => (e > 0 ? [a, b] : [-b, -a]); const [a0, a1] = X(1.95, 3.8); wallR(a0, a1, 4.05, CEIL, st);
      const [b0, b1] = X(2.5, 3.72); FR0.box(L, b0, b1, 4.2, 4.36, 0, 0.14, K.gran, 'flrt'); panel(SG, FR0, b0 + 0.03, b1 - 0.03, 4.4, 6.72, 0.05, A.stone, { r: 1.25, g: 1.25, b: 1.22 }); FR0.box(L, b0, b1, 6.72, 6.84, 0, 0.12, K.gran, 'flrtd'); for (const x of [b0, b1 - 0.04]) FR0.box(L, x, x + 0.04, 4.36, 6.72, 0, 0.1, K.gran, 'flr');
      const cx = e * 2.24; FR0.box(P, cx - 0.2, cx + 0.2, 4.36, 6.7, 0, 0.07, K.dark, 'lrtd', 0); panel(SG, FR0, cx - 0.2, cx + 0.2, 4.36, 6.7, 0.07, e < 0 ? A.cp1 : A.cp2, WH);
      const [d0, d1] = X(1.95, 3.8); FR0.box(P, d0, d1, 6.86, 7.12, 0, 0.16, K.red, 'ftd', 0); panel(SG, FR0, d0, d1, 7.14, 7.46, 0.05, part(A.golden, 0, 0.42), WH);
      // 側牆：花崗岩面＋紅框的彩色人物浮雕
      const S = e > 0 ? rectWalls(F, 3.8, 3.8, ZD, 4.23)[3].G : rectWalls(F, -3.8, -3.8, ZD, 4.23)[1].G; tiled(SG, [[0, 4.05], [0.3, 4.05], [0.3, CEIL], [0, CEIL]], (u, v) => S.p(u, v, 0), 1.02, 0.93, A.gran, WH);
      const s0 = 0.2, s1 = 1.02; S.box(P, s0, s1, 4.5, 6.5, 0, 0.09, K.red, 'lrtd', 0); panel(SG, S, s0, s1, 4.5, 6.5, 0.09, A.sages, WH);
    }
    // 門：三個門口（中間寬），紅門柱、門檻；門上一道紅樑
    for (const x of [-1.86, -0.72, 0.72, 1.86]) FR0.box(P, x - 0.09, x + 0.09, 4.2, 6.9, -0.1, 0.09, K.post, 'flr', 0); FR0.box(P, -1.95, 1.95, 6.62, 6.9, -0.06, 0.06, K.red, 'fd', 0); FR0.box(P, -1.95, 1.95, 4.2, 4.32, -0.08, 0.05, K.redD, 'fbt', 0);
    panel(SG, FR0, -1.95, 1.95, 6.92, 7.46, 0.0, part(A.carve, 0, 0.9), WH); FR0.box(L, -3.78, 3.78, 4.06, 4.29, 0, 0.36, K.gran, 'ft');
    // 殿內：暗的盒子、神桌、金身、燭光
    const zb = 0.9, ink = C('#241110'); dark(F, [-1.95, 4.2, zb], [1.95, 4.2, zb], [1.95, 6.9, zb], [-1.95, 6.9, zb], ink, 0.7); dark(F, [-1.95, 4.2, ZD - 0.02], [-1.95, 4.2, zb], [-1.95, 6.9, zb], [-1.95, 6.9, ZD - 0.02], ink, 0.8); dark(F, [1.95, 4.2, zb], [1.95, 4.2, ZD - 0.02], [1.95, 6.9, ZD - 0.02], [1.95, 6.9, zb], ink, 0.8); dark(F, [-1.95, 6.9, zb], [1.95, 6.9, zb], [1.95, 6.9, ZD - 0.02], [-1.95, 6.9, ZD - 0.02], ink, 0.5); dark(F, [-1.95, 4.27, ZD - 0.02], [1.95, 4.27, ZD - 0.02], [1.95, 4.27, zb], [-1.95, 4.27, zb], C('#4a2a22'), 0.9);
    const B0 = rectWalls(F, 0, 1, 0, zb)[0].G; panel(SG, B0, -1.35, 1.35, 4.75, 6.8, 0.03, A.altar, { r: 1.5, g: 1.4, b: 1.3 }); F.box(n, -0.95, 0.95, 5.12, 5.2, 1.35, 1.95, C('#2a1512'), 'flrtd', 0); F.box(n, -0.9, 0.9, 4.86, 5.12, 1.86, 1.9, K.dark, 'lrd', 0); panel(sg, rectWalls(F, 0, 1, 0, 1.905)[0].G, -0.9, 0.9, 4.86, 5.12, 0, part(A.carve, 0, 0.75), WH); for (const x of [-0.88, 0.8]) F.box(n, x, x + 0.08, 4.27, 5.12, 1.8, 1.88, K.dark, 'flr', 0); F.box(n, -0.7, 0.7, 4.27, 4.52, 1.95, 2.35, C('#a3161c'), 'flrt', 0);
    const glow = { r: 3.4, g: 2.0, b: 0.7 }; for (const x of [-0.75, -0.5, -0.28, 0, 0.28, 0.5, 0.75]) { F.box(n, x - 0.035, x + 0.035, 5.2, 5.32, 1.7, 1.77, Math.abs(x) > 0.6 ? K.red : K.gold, 'flrt', 0); blob(n, F, x, 5.38, 1.735, 0.03, glow, 0.055); }
    // 天花（門牆到前緣）、前緣的紅樑和金雕
    quad(P, F, [-3.8, CEIL, ZD], [3.8, CEIL, ZD], [3.8, CEIL, 4.23], [-3.8, CEIL, 4.23], K.redD, 0.55);
    F.box(P, -3.8, 3.8, 7.02, 7.26, 3.96, 4.2, K.red, 'fbd', 0); F.box(P, -3.8, 3.8, 7.26, 7.86, 4.0, 4.14, K.redD, 'fb', 0); panel(sg, rectWalls(F, 0, 1, 0, 4.16)[0].G, -3.7, 0, 7.3, 7.6, 0, part(A.carve, 0, 0.98), WH); panel(sg, rectWalls(F, 0, 1, 0, 4.16)[0].G, 0, 3.7, 7.3, 7.6, 0, part(A.carve, 0, 0.98), WH);
    // 布幔：前面一條（字）、裡面一條；下緣的彩色流蘇
    const hang = (z, y0, y1, x, U, fr) => { const G = rectWalls(F, 0, 1, 0, z)[0].G, Q = rectWalls(F, 0, 1, z - 0.02, 0)[2].G; panel(SG, G, -x, x, y0, y1, 0, U, WH); Q.box(P, -x - 0, x + 0, y0, y1, -0.015, 0, K.redD, 'f', 0); panel(SG, G, -x, x, y0 - fr, y0, -0.012, A.fringe, WH); };
    hang(4.02, 6.42, 7.0, 2.3, A.ban1, 0.24); hang(3.3, 6.12, 6.62, 1.9, A.ban2, 0.26);
  }

  // ================================================================ 拜亭的屋頂（歇山）
  const PX = 3.7, ZR = 6.6, PD = 2.4, EX = 3.02, GX = 2.72, HP = PX - EX;   // 半寬、脊的 z、半深、上段屋面的半寬、紅山花的 x、裙簷寬
  const prof = (d) => { const t = 1 - d / PD; return 7.72 + 1.55 * ((1 - t) - 0.36 * t * (1 - t)); };
  const lift = (x, z) => { const a = Math.min(1.08, Math.abs(x) / PX), b = Math.min(1.08, Math.abs(z - ZR) / PD); return Math.pow(a, 4) * Math.pow(b, 4) * (z > ZR ? 0.62 : 0.2) + 0.2 * Math.pow(Math.min(1, a * 1.23), 3) * Math.pow(Math.max(0, 1 - b), 1.5); };
  const mainY = (x, z) => prof(PD - Math.abs(z - ZR)) + lift(x, z), skirtY = (x, z) => prof(PX - Math.abs(x)) + lift(x, z), porchY = (x, z) => (Math.abs(x) > EX ? Math.min(mainY(x, z), skirtY(x, z)) : mainY(x, z));
  { const T0 = [0, 0.26, 0.52, 1 - HP / PD, 0.86, 1], wt = (t) => (t <= T0[3] ? EX : EX + (t - T0[3]) * PD), nx = 12;
    for (const s of [1, -1]) {
      const V = [0]; for (let j = T0.length - 1; j > 0; j--) V.push(V[V.length - 1] + Math.hypot((T0[j] - T0[j - 1]) * PD, prof(PD * (1 - T0[j - 1])) - prof(PD * (1 - T0[j]))));
      for (let j = T0.length - 1, m = 0; j > 0; j--, m++) for (let i = 0; i < nx; i++) {
        const q = (ii, t, v) => { const x = lerp(-1, 1, ii / nx) * wt(t), z = ZR + s * t * PD; return { p: F.p(x, mainY(x, z), z), u: [s * x / 2.4, v / 2.4] }; }, a = s > 0 ? i : i + 1, b = s > 0 ? i + 1 : i, l = [q(a, T0[j], V[m]), q(b, T0[j], V[m]), q(b, T0[j - 1], V[m + 1]), q(a, T0[j - 1], V[m + 1])]; fan(TL, l.map((o) => o.p), K.tile, 1, l.map((o) => o.u));
        const l2 = [T0[j], T0[j - 1]].map((t) => [a, b].map((ii) => { const x = lerp(-1, 1, ii / nx) * wt(t) * (t > 0.99 ? 0.992 : 1), z = ZR + s * t * PD * (t > 0.99 ? 0.988 : 1); return F.p(x, mainY(x, z) - 0.13, z); })); if (i % 2 === 0) { const e2 = (t, ii) => { const x = lerp(-1, 1, ii / nx) * wt(t) * 0.992, z = ZR + s * t * PD * 0.99; return F.p(x, mainY(x, z) - 0.13, z); }, A1 = s > 0 ? i : i + 2, B1 = s > 0 ? i + 2 : i; fan(P, [e2(T0[j], B1), e2(T0[j], A1), e2(T0[j - 1], A1), e2(T0[j - 1], B1)], K.soffit, 1); }
      }
      // 筒瓦：前坡一根一根都做出來（三個面，看得到圓）
      for (let i = -13; i < 13; i++) { const x = (i + 0.5) * 0.3, ax = Math.abs(x); if (ax > PX - 0.08) continue; const t0 = ax > EX - 0.2 ? Math.max(0.52, T0[3] + (ax - EX) / PD + 0.03) : 0.05, ts = s > 0 ? [1.008, 0.84, 0.66, 0.44, 0.22, 0.05] : [1.008, 0.6, 0.05], pts = [...ts.filter((t) => t > t0 + 0.04), t0].map((t) => [x, ZR + s * t * PD]); barrel(s > 0 ? TL : site.N('tile'), mainY, pts, [s, 0], s * x, K.tile, 1.08, s > 0 ? 3 : 2); if (s > 0) rim(P, n, x, mainY(x, ZR + PD), ZR + PD, [0, 1]); }
      // 前（後）簷口：綠瓦邊、紅封簷板（跟著翹角）
      const fz = ZR + s * PD; for (let i = 0; i < nx; i++) { const u = (ii) => lerp(-PX, PX, ii / nx), a = u(s > 0 ? i : i + 1), b = u(s > 0 ? i + 1 : i), q = (d0, d1, zz, c, k2) => quad(P, F, [a, mainY(a, fz) - d1, zz], [b, mainY(b, fz) - d1, zz], [b, mainY(b, fz) - d0, zz], [a, mainY(a, fz) - d0, zz], c, k2); q(0, 0.06, fz, K.rimD, 1); q(0.06, 0.34, fz - s * 0.025, K.red, 1.05); if (s > 0) { quad(P, F, [b, mainY(b, fz) - 0.34, fz - 0.025], [a, mainY(a, fz) - 0.34, fz - 0.025], [a, mainY(a, fz) - 0.34, fz - 0.12], [b, mainY(b, fz) - 0.34, fz - 0.12], K.redD, 0.7); quad(P, F, [b, mainY(b, fz) - 0.34, fz - 0.12], [a, mainY(a, fz) - 0.34, fz - 0.12], [a, mainY(a, fz) - 0.1, fz - 0.12], [b, mainY(b, fz) - 0.1, fz - 0.12], K.redD, 0.7); } }
      // 上段屋面的山牆邊：綠瓦邊＋窄的紅板
      for (const e of [-1, 1]) { const Z = [0, 0.26, 0.52, T0[3]]; for (let j = 0; j < 3; j++) { const fl = (e > 0) === (s > 0), a = ZR + s * PD * Z[fl ? j + 1 : j], b = ZR + s * PD * Z[fl ? j : j + 1], q = (d0, d1, X0, c) => quad(P, F, [e * X0, mainY(EX, a) - d1, a], [e * X0, mainY(EX, b) - d1, b], [e * X0, mainY(EX, b) - d0, b], [e * X0, mainY(EX, a) - d0, a], c, 1); q(-0.02, 0.07, EX, K.rimD); q(0.07, 0.24, EX - 0.02, K.red); } for (let i = 0; i < 5; i++) { const z = ZR + s * (0.18 + i * 0.3); rim(P, n, e * EX, mainY(EX, z), z, [e, 0]); } }
    }
    // 兩側的裙簷、紅山花
    for (const e of [-1, 1]) {
      const DD = [0, 0.24, 0.46, HP, PX - GX], nz = 8, v = [0]; for (let j = 1; j < 5; j++) v.push(v[j - 1] + Math.hypot(DD[j] - DD[j - 1], prof(DD[j]) - prof(DD[j - 1])));
      const at = (d, u) => { const x = e * (PX - d), z = ZR + u * (PD - d); return [x, skirtY(x, z), z]; };
      for (let j = 0; j < 4; j++) for (let i = 0; i < nz; i++) { const a = lerp(1, -1, (e > 0 ? i : i + 1) / nz) * 1, b = lerp(1, -1, (e > 0 ? i + 1 : i) / nz), l = [at(DD[j], a), at(DD[j], b), at(DD[j + 1], b), at(DD[j + 1], a)]; fan(TL, l.map((p) => F.p(...p)), K.tile, 0.97, l.map((p, m) => [-e * p[2] / 2.4, v[m < 2 ? j : j + 1] / 2.4]));
        if (j === 0) { const lo = (u, d, dy) => { const p = at(d, u); return [p[0], p[1] - dy, p[2]]; }, q = (d0, d1, X0, c, k2) => { const A0 = at(0, a), B1 = at(0, b); quad(P, F, [e * X0, A0[1] - d1, A0[2]], [e * X0, B1[1] - d1, B1[2]], [e * X0, B1[1] - d0, B1[2]], [e * X0, A0[1] - d0, A0[2]], c, k2); }; q(0, 0.06, PX, K.rimD, 1); q(0.06, 0.34, PX - 0.025, K.red, 1); quad(P, F, lo(b, 0.012, 0.13), lo(a, 0.012, 0.13), lo(a, PX - GX, 0.13), lo(b, PX - GX, 0.13), C('#17382c'), 1); { const A0 = at(0, a), B1 = at(0, b), X1 = e * (PX - 0.025), X2 = e * (PX - 0.12); quad(P, F, [X1, B1[1] - 0.34, B1[2]], [X1, A0[1] - 0.34, A0[2]], [X2, A0[1] - 0.34, A0[2]], [X2, B1[1] - 0.34, B1[2]], K.redD, 0.7); quad(P, F, [X2, B1[1] - 0.34, B1[2]], [X2, A0[1] - 0.34, A0[2]], [X2, A0[1] - 0.1, A0[2]], [X2, B1[1] - 0.1, B1[2]], K.redD, 0.7); } } }
      for (let i = -8; i < 8; i++) { const z = (i + 0.5) * 0.3, az = Math.abs(z); if (az > PD - 0.08) continue; const dm = Math.min(PX - GX, PD - az - 0.04), y = (x, zz) => skirtY(x, zz), pts = [[e * (PX + 0.018), ZR + z], [e * (PX - dm * 0.5), ZR + z], [e * (PX - dm), ZR + z]]; barrel(TL, y, dm > 0.35 ? pts : [pts[0], pts[2]], [0, -e], -e * (ZR + z), K.tile, 1.05, 2); rim(P, n, e * PX, skirtY(e * PX, ZR + z), ZR + z, [e, 0]); }
      { const l = [-1, -0.5, 0, 0.5, 1].map((u) => ZR + u * (T0[3] * PD - 0.02)), yb = prof(PX - GX) + 0.02; for (let i = 0; i < 4; i++) { const a = e > 0 ? l[i + 1] : l[i], b = e > 0 ? l[i] : l[i + 1]; quad(P, F, [e * GX, Math.min(yb, mainY(GX, a) - 0.1), a], [e * GX, Math.min(yb, mainY(GX, b) - 0.1), b], [e * GX, mainY(GX, b) - 0.1, b], [e * GX, mainY(GX, a) - 0.1, a], K.post, 1.05); quad(P, F, [e * (GX - 0.02), Math.min(yb - 0.15, mainY(GX, b) - 0.1), b], [e * (GX - 0.02), Math.min(yb - 0.15, mainY(GX, a) - 0.1), a], [e * (GX - 0.02), mainY(GX, a) - 0.1, a], [e * (GX - 0.02), mainY(GX, b) - 0.1, b], K.soffit, 1); } }
    }
  }
  const porchTop = crest(ZR, (x) => mainY(x, ZR), 2.56, 0.42, 0.62, [0, 0]);
  // 垂脊 → 騎鳳凰的人物 → 戧脊往簷角翹出去 → 紅綠捲龍
  for (const e of [-1, 1]) {
    const x = 2.86; rib([[0.1, 0.2], [0.3, 0.04], [0.52, 0], [0.7, 0.03], [0.74, 0.08]].map(([t, u]) => [e * x, mainY(x, ZR + t * PD) - 0.02 + u, ZR + t * PD]), 0.2, 0.28); rib([[0.1, 0.2], [0.34, 0.03], [0.6, 0], [0.8, 0.02]].map(([t, u]) => [e * x, mainY(x, ZR - t * PD) - 0.02 + u, ZR - t * PD]), 0.2, 0.26);
    const zp = ZR + 0.77 * PD, yp = mainY(x, zp); F.box(P, e * x - 0.17, e * x + 0.17, yp - 0.05, yp + 0.34, zp - 0.16, zp + 0.16, K.blue, 'fblr', 0); F.box(P, e * x - 0.22, e * x + 0.22, yp + 0.34, yp + 0.4, zp - 0.21, zp + 0.21, K.cream, 'fblrtd', 0);
    phoenix(e * x, yp + 0.44, zp, e > 0 ? 0.9 : Math.PI - 0.9, 0.95, true, e > 0 ? K.red : K.orange);
    const dg = [[2.98, 0.0, 0.26], [3.2, 0.02, 0.28], [3.45, 0.1, 0.32], [3.7, 0.3, 0.36], [3.92, 0.62, 0.34]]; rib(dg.map(([q, u]) => { const z = ZR + PD - PX + q; return [e * q, porchY(Math.min(PX, q), Math.min(ZR + PD, z)) - 0.03 + u, z]; }), 0.22, (i) => dg[i][2]);
    curlDragon(e * 3.86, porchY(PX, ZR + PD) + 0.96, ZR + PD + 0.16, e > 0 ? Math.PI / 4 : Math.PI * 3 / 4, 0.8);
    { const z0 = ZR - PD, l = [[2.98, 0.65, 0], [3.25, 0.4, 0.02], [3.55, 0.15, 0.06], [3.8, -0.02, 0.12]].map(([q, d, u]) => [e * q, porchY(Math.min(q, PX), z0 + Math.max(0, d)) + u, z0 + d]); rib(l, 0.2, 0.22); }
    // 白色投射燈箱
    for (const [a, z, w] of [[3.72, 9.28, 0.6], [2.45, 8.95, 0.2]]) { const G = turn(F, e * a, z, e * -w), y = porchY(Math.min(a, PX), 8.9) + (a > 3 ? 0.34 : 0.12); G.box(P, -0.16, 0.16, y, y + 0.24, -0.05, 0.09, K.white, 'fblrt', 0); G.box(n, -0.13, 0.13, y + 0.03, y + 0.21, 0.09, 0.103, C('#9aa4a8'), 'f', 0); }
  }
  // 正脊上：小牌樓、兩條鯉魚（頭往內往上跳）、藍白浪
  { const y = porchTop(0) + 0.02; waves(-0.62, 0.62, porchTop, ZR, 0.3, 5); wave(0, y - 0.02, ZR + 0.08, 0.34);
    const roofS = (x, yy, w, d, h) => { const e = [[-w, d], [w, d], [w, -d], [-w, -d]], m = [[-w * 0.5, 0], [w * 0.5, 0]], c = C('#3d6f63'); const U = e.map((q) => F.p(x + q[0], yy + 0.055, ZR + q[1])), M = m.map((q) => F.p(x + q[0], yy + h, ZR)), D = [[0, d], [0, -d]].map((q) => F.p(x + q[0], yy, ZR + q[1])); fan(P, [U[0], D[0], M[1], M[0]], c, 1.1); fan(P, [D[0], U[1], M[1]], c, 1.1); fan(P, [U[2], D[1], M[0], M[1]], c, 1); fan(P, [D[1], U[3], M[0]], c, 1); fan(P, [U[1], U[2], M[1]], c, 1); fan(P, [U[3], U[0], M[0]], c, 1); fan(P, [U[3], D[1], U[2], U[1], D[0], U[0]], C('#41524c'), 1); for (const s of [-1, 1]) spike(P, F, x + s * w * 0.5, yy + h - 0.03, ZR, s * w * 0.3, 0.12, 0, 0.03, K.teal); };
    for (const [x, h] of [[-0.44, 0.5], [0.44, 0.5], [-0.2, 0.62], [0.2, 0.62]]) for (const s of [-1, 1]) F.box(P, x - 0.028, x + 0.028, y, y + h, ZR + s * 0.09 - 0.026, ZR + s * 0.09 + 0.026, K.sky, 'fblr', 0);
    for (const s of [-1, 1]) roofS(s * 0.44, y + 0.5, 0.29, 0.2, 0.15); F.box(P, -0.24, 0.24, y + 0.6, y + 0.72, ZR - 0.1, ZR + 0.1, K.cream, 'fblrd', 0); F.box(n, -0.14, 0.14, y + 0.62, y + 0.7, ZR + 0.1, ZR + 0.113, K.red, 'f', 0); F.box(n, -0.42, 0.42, y + 0.4, y + 0.46, ZR - 0.08, ZR + 0.08, K.blue, 'fbtd', 0); roofS(0, y + 0.72, 0.42, 0.25, 0.23);
    for (const e of [-1, 1]) { const x = e * 1.32, yy = porchTop(x), q = (a, b) => [x + e * a, yy + b, ZR]; waves(x - 0.42, x + 0.42, porchTop, ZR, 0.22, 4);
      tube(P, F, [q(0.16, 0.26), q(0.24, 0.46), q(0.18, 0.72), q(0.0, 0.95), q(-0.16, 1.06), q(-0.24, 1.08)], (t) => [0.05, 0.12, 0.17, 0.15, 0.09, 0.05][Math.round(t * 5)], shade(K.lamp, 0.92), 6); tube(n, F, [q(0.13, 0.44), q(0.07, 0.7), q(-0.07, 0.87)], (t) => [0.05, 0.13, 0.08][Math.round(t * 2)], K.gold, 5, 1, false);
      for (const [dx, dy, c] of [[0.3, -0.06, K.red], [0.24, 0.1, K.gold], [-0.24, -0.06, K.red]]) spike(P, F, ...q(0.16, 0.28), e * dx, dy, 0, 0.075, c); for (let i = 0; i < 5; i++) spike(P, F, ...q([0.33, 0.33, 0.26, 0.16, 0.05][i], 0.46 + i * 0.13), e * 0.1, 0.09, 0, 0.06, i % 2 ? K.gold : K.blueD); for (const g of [-1, 1]) { blob(n, F, x - e * 0.13, yy + 1.08, ZR + g * 0.085, 0.032, K.white); spike(n, F, x + e * 0.06, yy + 0.74, ZR + g * 0.14, -e * 0.16, -0.18, g * 0.1, 0.06, K.green); } } }

  // ================================================================ 拜亭底下：石柱、樑、斗栱、吊筒、椽條、燈籠
  const CXZ = [[-2.4, 7.4], [2.4, 7.4], [-2.4, 5.2], [2.4, 5.2]];
  for (const [x, z] of CXZ) {
    lathe(L, F, x, z, [[0.36, H0 - 0.05], [0.4, H0 + 0.05], [0.43, H0 + 0.14], [0.41, H0 + 0.25], [0.32, H0 + 0.32], [0.285, H0 + 0.36]], shade(K.stone, 0.85), { seg: 12 }); cylArt(SG, F, x, z, 0.285, 0.268, H0 + 0.34, 6.98, A.col, { r: 1.12, g: 1.12, b: 1.12 }, 12); cyl(L, F, x, z, 0.3, 0.34, 6.9, 7.1, shade(K.stone, 0.9), { seg: 12, bottom: true, top: true });
    W.solid(x - 0.3, x + 0.3, z - 0.3, z + 0.3, H0 - 0.5, 8);
  }
  { const beam = (B, x0, x1, y0, y1, z0, z1, c, f = 'fblrtd', k = 1) => F.box(B, x0, x1, y0, y1, z0, z1, c, f, 0, k);
    // 額枋：前後左右一圈，接回主殿的大方柱
    for (const z of [7.4, 5.2]) { beam(P, -2.75, 2.75, 7.1, 7.36, z - 0.1, z + 0.1, K.red); beam(P, -2.3, 2.3, 7.58, 7.74, z - 0.08, z + 0.08, K.red, 'fbtd'); for (const s of [1, -1]) panel(sg, rectWalls(F, 0, 1, z - 0.05, z + 0.05)[s > 0 ? 0 : 2].G, s > 0 ? -2.3 : -1.3, s > 0 ? 2.3 : 3.3, 7.36, 7.58, 0, A.carve, WH); }
    for (const x of [-2.4, 2.4]) { beam(P, x - 0.1, x + 0.1, 7.12, 7.38, 4.2, 7.95, K.red); beam(P, x - 0.08, x + 0.08, 7.58, 7.76, 4.3, 7.7, K.red, 'lrtd'); }
    // 挑出去的簷桁（紅，下緣一條金線）
    beam(P, -3.35, 3.35, 7.46, 7.62, 8.14, 8.3, K.red); beam(n, -3.3, 3.3, 7.445, 7.46, 8.17, 8.27, K.gold, 'fbd'); for (const e of [-1, 1]) { beam(P, e * 3.22 - 0.07, e * 3.22 + 0.07, 7.46, 7.62, 4.45, 8.14, K.red); }
    beam(P, -2.6, 2.6, 8.96, 9.1, ZR - 0.07, ZR + 0.07, K.redD, 'fblrd'); for (const z of [5.95, 7.25]) beam(P, -2.6, 2.6, 8.4, 8.54, z - 0.07, z + 0.07, K.red, 'fblrd');
    // 斗栱：從柱頂往前、往旁邊挑兩層，端頭藍白收邊
    const arm = (x, y, z, dx, dz, l, h, w = 0.09) => { const G = turn(F, x, z, Math.atan2(dz, dx)); G.box(n, -0.1, l, y, y + h, -w / 2, w / 2, K.red, 'fbrtd', 0); G.box(n, l, l + 0.03, y - 0.02, y + h + 0.02, -w / 2 - 0.02, w / 2 + 0.02, K.white, 'fbrtd', 0); G.box(n, l + 0.03, l + 0.06, y, y + h, -w / 2, w / 2, K.blue, 'fbrtd', 0); };
    for (const [x, z] of CXZ) { const e = Math.sign(x); arm(x, 7.02, z, e, 0, 0.62, 0.13); arm(x, 7.4, z, e, 0, 0.74, 0.13); if (z > 7) { arm(x, 7.02, z, 0, 1, 0.55, 0.13); arm(x, 7.4, z, 0, 1, 0.74, 0.13); arm(x, 7.42, z, e, 1, 1.05, 0.12); } arm(x, 7.4, z, -e, 0, 0.5, 0.15, 0.15); F.box(n, x - 0.17, x + 0.17, 7.36, 7.42, z - 0.17, z + 0.17, K.blue, 'fblrtd', 0); F.box(n, x - 0.14, x + 0.14, 7.76, 8.36, z - 0.06, z + 0.06, K.red, 'fblr', 0); }
    // 瓜筒和金獅：橫樑上托著桁條的木雕
    for (const x of [-1.2, 1.2]) for (const z of [5.95, 7.25]) { F.box(n, x - 0.07, x + 0.07, 7.74, 8.4, z - 0.07, z + 0.07, K.red, 'fblr', 0); blob(n, F, x, 7.92, z, 0.2, K.gold, 0.17, 0.14); } for (const x of [-1.2, 1.2]) { beam(n, x - 0.07, x + 0.07, 7.74, 7.9, 5.2, 7.4, K.red, 'lrtd'); F.box(n, x - 0.07, x + 0.07, 7.9, 8.96, ZR - 0.07, ZR + 0.07, K.red, 'fblr', 0); blob(n, F, x, 8.1, ZR, 0.2, K.gold, 0.2, 0.18); }
    // 蓮花吊筒：紅方柱、金蓮花
    const lotus = (x, z, y1, s = 1) => { F.box(n, x - 0.065 * s, x + 0.065 * s, y1 - 0.62, y1, z - 0.065 * s, z + 0.065 * s, K.red, 'fblr', 0); lathe(n, F, x, z, [[0.02, y1 - 1.02], [0.085 * s, y1 - 0.95], [0.115 * s, y1 - 0.86], [0.09 * s, y1 - 0.845], [0.13 * s, y1 - 0.76], [0.1 * s, y1 - 0.745], [0.125 * s, y1 - 0.66], [0.08 * s, y1 - 0.62]], K.gold, { seg: 7, k: (j) => [0.6, 0.8, 1.35, 0.5, 1.35, 0.5, 1.3, 1][j] }); };
    for (const x of [-2.4, -1.0, 1.0, 2.4]) lotus(x, 8.22, 7.5, 1.05); for (const e of [-1, 1]) for (const z of [5.2, 7.4]) lotus(e * 3.22, z, 7.5, 0.9);
    // 雀替：柱頭兩側的金色鏤空木雕；簷桁下面一條金雕
    const wing = (x, z, dx, dz) => { const l = [[0, 7.1], [0, 6.7], [0.2, 6.8], [0.42, 6.95], [0.62, 7.1]], U = part(A.carve, 0.02, 0.17, 0.05, 0.95), uv = l.map(([a, y]) => [lerp(U[0], U[2], a / 0.62), lerp(U[1], U[3], (y - 6.7) / 0.4)]), pt = (o) => l.map(([a, y]) => F.p(x + dx * a + dz * o, y, z + dz * a + dx * o)); const f = dx + dz > 0; fan(sg, dx ? (f ? pt(0.012) : pt(0.012).reverse()) : (f ? pt(-0.012).reverse() : pt(-0.012)), WH, 1.2, uv); fan(sg, dx ? (f ? pt(-0.012).reverse() : pt(-0.012)) : (f ? pt(0.012) : pt(0.012).reverse()), WH, 1.2, uv); }; for (const [x, z] of CXZ) { const e = Math.sign(x); wing(x - e * 0.27, z, -e, 0); wing(x, z + (z > 7 ? -0.27 : 0.27), 0, z > 7 ? -1 : 1); }
    const FB = rectWalls(F, 0, 1, 0, 8.31)[0].G; for (const [a, b] of [[-2.33, -1.07], [-0.93, 0.93], [1.07, 2.33]]) panel(sg, FB, a, b, 7.27, 7.46, -0.09, part(A.carve, 0, (b - a) / 4.6), WH);
    // 椽條：前後坡、兩側裙簷（紅色一根一根，中間暗綠）
    for (let i = 0; i < 19; i++) { const x = (i - 9) * 0.33; for (const s of [1, -1]) { const l = (s > 0 ? [0.985, 0.62, 0.05] : [0.96, 0.05]).map((t) => ZR + s * t * PD); for (let j = 0; j < l.length - 1; j++) { const a = l[j], b = l[j + 1], ya = mainY(x, a) - 0.135, yb = mainY(x, b) - 0.135, h = 0.075, w = 0.04; quad(n, F, [x - s * w, ya - h, a], [x - s * w, yb - h, b], [x + s * w, yb - h, b], [x + s * w, ya - h, a], K.red, 0.9); quad(n, F, [x + w, ya - h, a], [x + w, yb - h, b], [x + w, yb, b], [x + w, ya, a].map((v) => v), K.redD, s > 0 ? 1 : 1); quad(n, F, [x - w, yb - h, b], [x - w, ya - h, a], [x - w, ya, a], [x - w, yb, b], K.redD, 1); } } }
    for (const e of [-1, 1]) for (let i = 0; i < 15; i++) { const z = ZR + (i - 7) * 0.3, d1 = Math.min(PX - GX, PD - Math.abs(z - ZR)), a = e * (PX - 0.03), b = e * (PX - d1); if (d1 < 0.15) continue; const ya = skirtY(a, z) - 0.135, yb = skirtY(b, z) - 0.135, h = 0.075, w = 0.04, f = (l, c, k2) => fan(n, (e > 0 ? l : l.slice().reverse()).map((p) => F.p(...p)), c, k2); f([[a, ya - h, z + w], [b, yb - h, z + w], [b, yb - h, z - w], [a, ya - h, z - w]], K.red, 0.95); f([[b, yb - h, z + w], [a, ya - h, z + w], [a, ya, z + w], [b, yb, z + w]], K.redD, 1); f([[a, ya - h, z - w], [b, yb - h, z - w], [b, yb, z - w], [a, ya, z - w]], K.redD, 1); }
    // 角樑：往簷角挑的紅色斜樑
    for (const e of [-1, 1]) { const l = [[2.4, 7.4, 7.62], [3.05, 8.25, 7.68], [3.62, 8.9, 8.0]]; ribbon(P, F, l.map((p) => [e * p[0], p[2], p[1]]), 0.13, 0.15, K.red, { under: true }); }
    // 簷下的紅色長筒燈籠：一排一排，下面吊白紙條
    const tube1 = (x, y, z) => { puff(n, F, x, y, z, [[0.055, -0.44, 0.7], [0.112, -0.37, 0.85], [0.118, -0.12, 1.05], [0.06, -0.04, 1.1]], 6, C('#c81f1b')); fan(aw, [F.p(x - 0.022, y - 0.68, z), F.p(x + 0.022, y - 0.68, z), F.p(x + 0.022, y - 0.52, z), F.p(x - 0.022, y - 0.52, z)], K.cream, 1); fan(aw, [F.p(x, y - 0.53, z - 0.008), F.p(x, y - 0.53, z + 0.008), F.p(x, y - 0.42, z + 0.008), F.p(x, y - 0.42, z - 0.008)], K.gold, 1); };
    for (let i = -7; i <= 7; i++) { const x = i * 0.29; tube1(x, 7.42, 7.93); tube1(x + 0.13, 7.56, 6.95); tube1(x, 7.56, 6.35); } for (const e of [-1, 1]) for (let i = 0; i < 8; i++) tube1(e * 2.86, 7.44, 5.0 + i * 0.4);
    // 兩個大宮燈、中間的玻璃六角燈、吊燈
    for (const e of [-1, 1]) { const x = e * 1.15, z = 5.0; cylArt(sg, F, x, z, 0.27, 0.27, 5.72, 6.44, A.palace, { r: 1.25, g: 1.2, b: 1.05 }, 10); for (const [r0, r1, y0, y1] of [[0.18, 0.27, 5.64, 5.72], [0.27, 0.16, 6.44, 6.52]]) cyl(n, F, x, z, r0, r1, y0, y1, K.gold, { seg: 10, m: 0, bottom: y0 < 6, top: y0 > 6 }); cyl(n, F, x, z, 0.008, 0.008, 6.5, 7.1, K.dark, { seg: 3, m: 0 }); cyl(n, F, x, z, 0.05, 0.015, 5.46, 5.64, K.red, { seg: 5, m: 0 }); }
    { const x = 0, z = 8.22, c = C('#4a4642'); cyl(site.N('glass'), F, x, z, 0.12, 0.22, 6.42, 6.98, C('#c9d3d0'), { seg: 6, m: 0 }); for (let i = 0; i < 6; i++) { const a = TAU * i / 6; rod(n, F.p(x + Math.cos(a) * 0.125, 6.42, z + Math.sin(a) * 0.125), F.p(x + Math.cos(a) * 0.225, 6.98, z + Math.sin(a) * 0.225), 0.012, 0.012, c, { seg: 3 }); } cyl(n, F, x, z, 0.24, 0.06, 6.98, 7.1, c, { seg: 6, m: 0, bottom: true }); cyl(n, F, x, z, 0.012, 0.012, 7.1, 7.46, c, { seg: 3, m: 0 }); cyl(n, F, x, z, 0.02, 0.12, 6.3, 6.42, c, { seg: 6, m: 0 }); cylBall(n, F, x, 6.66, z, 0.06, { r: 2, g: 1.7, b: 1 }, 5); }
    { const x = 0, z = 6.0; cyl(n, F, x, z, 0.012, 0.012, 6.95, 7.9, K.dark, { seg: 3, m: 0 }); for (let i = 0; i < 6; i++) { const a = TAU * i / 6, c = Math.cos(a) * 0.32, s = Math.sin(a) * 0.32; rod(n, F.p(x, 6.95, z), F.p(x + c, 6.9, z + s), 0.018, 0.014, K.dark, { seg: 3 }); cyl(n, F, x + c, z + s, 0.05, 0.085, 6.92, 7.04, K.white, { seg: 6, m: 0, bottom: true }); } cylBall(n, F, x, 6.82, z, 0.13, K.white, 7); }
    // 不鏽鋼香案（兩張，中間留縫）：擋人
    for (const [a, b] of [[-1.3, -0.12], [0.12, 1.3]]) { F.box(P, a, b, 5.12, 5.16, 6.95, 7.55, K.steel, 'fblrtd', 0); F.box(P, a + 0.06, b - 0.06, 4.45, 5.12, 7.0, 7.5, shade(K.steel, 0.72), 'fblr', 0); for (const x of [a + 0.02, b - 0.07]) for (const z of [6.97, 7.48]) F.box(n, x, x + 0.05, 4.2, 5.12, z, z + 0.05, K.steel, 'fblr', 0); for (let i = 0; i < 4; i++) { const x = lerp(a + 0.15, b - 0.15, i / 3); F.box(n, x - 0.018, x + 0.018, 5.16, 5.42 + (i % 2) * 0.05, 7.2, 7.236, K.red, 'fblrt', 0); blob(n, F, x, 5.46 + (i % 2) * 0.05, 7.218, 0.016, { r: 3, g: 1.8, b: 0.6 }, 0.03); } }
    W.solid(-1.32, 1.32, 6.92, 7.58, H0 - 0.3, 5.6);
  }

  // ================================================================ 過年的紅燈籠串：拜亭簷口 → 前平台外圈的白鐵桿，扇形、好幾排
  if (FESTIVE) {
    const R = rng(88), NP = site.N('prop'), lamp = (x, y, z, B) => { // B：高的兩排永遠畫，低的那排近看才畫；流蘇、白紙條、底近看才畫
      const a = R() * 3, r = 0.145 + R() * 0.012, c = Math.cos(a) * 0.016, s = Math.sin(a) * 0.016; puff(B, F, x, y - 0.17, z, [[r * 0.52, -0.118, 0.8], [r, 0, 1.12], [r * 0.52, 0.118, 1.2]], 4, K.lamp, a); fan(NP, [0, 1, 2, 3].map((i) => F.p(x + Math.cos(a + i * 1.571) * r * 0.52, y - 0.288, z + Math.sin(a + i * 1.571) * r * 0.52)), K.redD, 0.9);
      fan(aw, [F.p(x - c, y - 0.5, z - s), F.p(x + c, y - 0.5, z + s), F.p(x + c * 0.5, y - 0.29, z + s * 0.5), F.p(x - c * 0.5, y - 0.29, z - s * 0.5)], K.red, 1.1); if (R() > 0.45) fan(aw, [F.p(x - s * 1.6, y - 0.6, z + c * 1.6), F.p(x + s * 1.6, y - 0.6, z - c * 1.6), F.p(x + s * 1.6, y - 0.46, z - c * 1.6), F.p(x - s * 1.6, y - 0.46, z + c * 1.6)], K.white, 0.95); };
    const string = (a, b, sag, gap = 0.5, B = P) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sag * 4 * t * (1 - t), lerp(a[2], b[2], t)], m = Math.max(2, Math.round(l / gap)), k = l > 4 ? 6 : 4; for (let i = 0; i < m; i++) lamp(...at((i + 0.5) / m), B); for (let i = 0; i < k; i++) { const p = at(i / k), q = at((i + 1) / k); fan(aw, [F.p(p[0], p[1] - 0.012, p[2]), F.p(q[0], q[1] - 0.012, q[2]), F.p(q[0], q[1] + 0.006, q[2]), F.p(p[0], p[1] + 0.006, p[2])], K.dark, 1); } };
    const poles = [[-6.15, 9.55], [-6.7, 11.7], [-4.65, 14.6], [-1.45, 14.9], [2.1, 14.9], [4.95, 14.6], [7.2, 12.5], [8.05, 9.9]], TOP = 7.55;
    poles.forEach(([x, z]) => { cyl(P, F, x, z, 0.035, 0.03, Y.front - 0.05, TOP, K.white, { seg: 5, m: 0 }); blob(n, F, x, TOP + 0.02, z, 0.05, K.white); W.solid(x - 0.09, x + 0.09, z - 0.09, z + 0.09, Y.front - 0.2, TOP); });
    for (let i = 0; i < poles.length - 1; i++) { const a = poles[i], b = poles[i + 1]; [7.42, 6.85, 6.3].forEach((y, j) => { if (j === 2 && i === 3) return; string([a[0], y, a[1]], [b[0], y - (i % 2 ? 0.1 : -0.04), b[1]], 0.14 + 0.06 * j + (i % 3) * 0.05, 0.51, j === 2 ? NP : P); }); }
    // 扇形：簷口上的一點 → 鐵桿（高的一條、低的一條）
    const eave = [[-3.6, 8.2], [-3.4, 8.9], [-2.6, 9.06], [-1.0, 9.06], [1.0, 9.06], [2.4, 9.06], [3.5, 8.9], [3.68, 7.9]];
    poles.forEach(([x, z], i) => { const e = eave[i], y = porchY(e[0], Math.min(9, e[1])) - 0.12; string([e[0], y, e[1]], [x, 7.5, z], 0.36, 0.5); if (i !== 3) string([e[0], y - 0.22, e[1]], [x, 6.6, z], 0.22, 0.52, NP); });
    string([-3.62, 8.0, 9.12], [3.62, 8.0, 9.12], 0.62, 0.44);
    // 西南側走道：再往後拉到雨棚的紅柱子
    { const p = [7.28, 4.6]; cyl(P, F, p[0], p[1], 0.035, 0.03, H0 - 0.05, TOP, K.white, { seg: 5, m: 0 }); W.solid(p[0] - 0.09, p[0] + 0.09, p[1] - 0.09, p[1] + 0.09, H0 - 0.2, TOP); string([8.05, 7.45, 9.9], [p[0], 7.5, p[1]], 0.4, 0.5); string([8.05, 6.85, 9.9], [p[0], 6.9, p[1]], 0.3, 0.52, NP); string([p[0], 7.5, p[1]], [6.42, 7.25, -4.92], 0.6, 0.52); }
  }

  // ================================================================ 雨棚（主殿和後棚之間）和後棚
  const corr = (poly, to, col, k = 1, w = 1.8, h = 3.6) => tiled(SG, poly, to, w, h, A.corr, col, k);
  const RUST = shade(C('#74302b'), 2.0), ROOF = shade(K.pinkRoof, 1.45);
  { const sy = (z) => 9.75 - Math.abs(z + 13.1) * 0.235, S = SHED, wallE = (a, b, yf, col, k = 1) => { // a → b：從外面看由左到右
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, P2 = [[0, -1], [l, -1], [l, yf(b[1])], [0, yf(a[1])]], cr = (a[1] + 13.1) * (b[1] + 13.1) < 0 ? (-13.1 - a[1]) / (b[1] - a[1]) * l : 0; if (cr) P2.splice(3, 0, [cr, yf(-13.1)]); corr(P2, (u, v) => F.p(a[0] + dx * u, v, a[1] + dz * u), col, k); };
    const w = (z) => sy(z) - 0.1; wallE(S[0], S[1], w, RUST); wallE(S[1], S[2], w, RUST, 0.8); wallE(S[2], S[3], w, RUST, 0.8); wallE(S[3], S[4], w, RUST, 0.85); wallE(S[4], S[0], w, RUST, 0.75);
    // 屋頂：屋脊沿 x，兩坡，四周出簷 45 公分；底下一片暗的
    const front = [[-6.55, -13.1], [-6.35, -6.95], [7.05, -7.3], [6.75, -13.1]], back = [[-6.55, -13.1], [6.75, -13.1], [6.2, -20.25], [-0.95, -20.3], [-6.6, -12.9]].filter((p) => p[1] <= -13.1 + 1e-6 || p[1] > 0); const up = (l) => l.map((p) => [p[0], -p[1]]), ccw = (l) => { let a = 0; l.forEach((p, i) => { const q = l[(i + 1) % l.length]; a += p[0] * q[1] - q[0] * p[1]; }); return a > 0 ? l : l.slice().reverse(); };
    for (const l of [front, back]) { const q = ccw(up(l)); corr(q, (u, v) => F.p(u, sy(-v), -v), ROOF); fan(P, q.slice().reverse().map((p) => F.p(p[0], sy(-p[1]) - 0.06, -p[1])), C('#2a1c1a'), 1); for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length]; if (Math.abs(a[1] - 13.1) < 0.01 && Math.abs(b[1] - 13.1) < 0.01) continue; quad(P, F, [a[0], sy(-a[1]) - 0.12, -a[1]], [b[0], sy(-b[1]) - 0.12, -b[1]], [b[0], sy(-b[1]) + 0.005, -b[1]], [a[0], sy(-a[1]) + 0.005, -a[1]], C('#4a2a28'), 1); } }
    ribbon(P, F, [[-6.5, sy(-13.1) - 0.03, -13.1], [6.75, sy(-13.1) - 0.03, -13.1]], 0.34, 0.09, shade(K.pinkRoof, 0.95));
    // 側面（Lebuh Temple 那邊）：一個小通風窗、紅色斜撐、水管
    const G = new Frame(...(() => { const a = S[0], b = S[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = F.p(a[0], 0, a[1]), w2 = (x, z) => [F.tx * x + F.nx * z, F.tz * x + F.nz * z], tt = w2(...t), nn = w2(-t[1], t[0]); return [p[0], p[2], tt[0], tt[1], nn[0], nn[1]]; })());
    for (const x of [4.6, 8.4]) { G.box(P, x, x + 0.7, 7.3, 8.0, 0, 0.05, C('#4a3a36'), 'flrtd', 0); G.box(n, x + 0.06, x + 0.64, 7.36, 7.94, 0.05, 0.062, C('#8f9a9c'), 'f', 0); for (let i = 1; i < 4; i++) G.box(n, x + i * 0.17 - 0.012, x + i * 0.17 + 0.012, 7.36, 7.94, 0.062, 0.08, C('#4a3a36'), 'flr', 0); }
    for (const x of [0.05, 5.9, 11.7]) G.box(P, x, x + 0.1, -1, 8.4, 0, 0.09, K.iron, 'flr', 0); G.box(P, 0, 11.8, 6.3, 6.42, 0, 0.06, K.iron, 'ftd', 0);
    W.seg(S[0][0], S[0][1], S[1][0], S[1][1], -2, 12); W.seg(S[1][0], S[1][1], S[2][0], S[2][1], -2, 12); W.seg(S[2][0], S[2][1], S[3][0], S[3][1], -2, 12); W.seg(S[3][0], S[3][1], S[4][0], S[4][1], -2, 12);
    // 雨棚：微斜的鐵皮、紅鐵柱、底下暗的（日光燈、後棚的門口）
    const cy = (z) => 7.72 + (z + 4.1) * 0.1, q = [[-5.9, 3.95], [6.75, 3.95], [6.75, 7.55], [-5.9, 7.55]]; corr(q, (u, v) => F.p(u, cy(-v), -v), ROOF, 0.95); fan(P, q.slice().reverse().map((p) => F.p(p[0], cy(-p[1]) - 0.05, -p[1])), C('#33201d'), 1);
    quad(P, F, [6.75, cy(-3.95) - 0.16, -3.95], [6.75, cy(-7.55) - 0.16, -7.55], [6.75, cy(-7.55) + 0.01, -7.55], [6.75, cy(-3.95) + 0.01, -3.95], K.iron, 1); quad(P, F, [-5.9, cy(-7.55) - 0.16, -7.55], [-5.9, cy(-3.95) - 0.16, -3.95], [-5.9, cy(-3.95) + 0.01, -3.95], [-5.9, cy(-7.55) + 0.01, -7.55], K.iron, 1); for (const s of [[-5.9, -4.5], [4.5, 6.75]]) quad(P, F, [s[0], cy(-3.95) - 0.16, -3.95], [s[1], cy(-3.95) - 0.16, -3.95], [s[1], cy(-3.95) + 0.01, -3.95], [s[0], cy(-3.95) + 0.01, -3.95], K.iron, 1);
    for (const [x, z] of [[6.42, -4.92], [6.42, -7.2], [-5.6, -4.5]]) F.box(P, x - 0.05, x + 0.05, 4.1, cy(z) - 0.05, z - 0.05, z + 0.05, K.iron, 'fblr', 0);
    { const G5 = rectWalls(F, 3.3, 3.3, -7.3, -4.12)[1].G; for (const y of [4.62, 5.1]) G5.box(P, 0, 3.18, y, y + 0.06, -0.03, 0.03, K.iron, 'fbtd', 0); for (let i = 0; i <= 4; i++) G5.box(P, i * 0.76, i * 0.76 + 0.05, 4.15, 5.1, -0.025, 0.025, K.iron, 'fblr', 0); } F.box(P, -7.05, -4.5, 4.1, 5.0, -4.2, -4.12, K.iron, 'fbt', 0); F.box(P, -7.05, -4.5, 6.9, 7.1, -4.2, -4.12, K.iron, 'fbd', 0); for (let i = 0; i < 9; i++) F.box(n, -6.9 + i * 0.29, -6.87 + i * 0.29, 5.0, 6.9, -4.18, -4.15, K.iron, 'fblr', 0); dark(F, [-7.05, -1, -12.6], [-6.1, -1, -12.6], [-6.1, 7.6, -12.6], [-7.05, 7.6, -12.6], C('#3a1a18')); dark(F, [-6.1, -1, -12.7], [-7.05, -1, -12.7], [-7.05, 7.6, -12.7], [-6.1, 7.6, -12.7], C('#3a1a18')); W.seg(-7.05, -12.65, -6.1, -12.65, -2, 9);
    for (const x of [-2.5, 0.5, 3.6]) F.box(n, x - 0.6, x + 0.6, 6.95, 7.0, -5.9, -5.84, { r: 2.2, g: 2.3, b: 2.3 }, 'fblrd', 0);
    dark(F, [-5.2, 4.2, -7.34], [5.9, 4.2, -7.34], [5.9, 7.2, -7.34], [-5.2, 7.2, -7.34], C('#1d1312')); for (const x of [-0.9, 3.9]) { F.box(P, x, x + 1.5, 4.2, 6.5, -7.33, -7.29, C('#7a2a24'), 'ft', 0); F.box(n, x + 0.73, x + 0.77, 4.2, 6.5, -7.29, -7.275, C('#2a1210'), 'f', 0); for (const d of [0.12, 0.86]) F.box(n, x + d, x + d + 0.52, 5.2, 6.3, -7.29, -7.277, C('#4d1a17'), 'f', 0); }   // 後棚的紅門
    for (let i = 0; i < 6; i++) F.box(P, -5.0 + i * 2.05, -4.88 + i * 2.05, 4.2, 7.2, -7.36, -7.26, K.iron, 'flr', 0);
  }

  // ================================================================ 戲台「福德台」
  { const z0 = -1.03, x0 = -12.8, x1 = -7.05, zB = -12.95, XL = (z) => lerp(STAGE[0][0], STAGE[3][0], (z - STAGE[0][1]) / (STAGE[3][1] - STAGE[0][1])), FL = 3.8, xc = (x0 + x1) / 2, bar = (x, y0, y1, z, c = K.iron, w = 0.09, B = P) => F.box(B, x - w, x + w, y0, y1, z - w, z + w, c, 'fblr', 0);
    // 三段鐵皮屋頂：每段中間高、兩邊低，後面兩段高一點
    const seg3 = [[-0.55, -4.3, 7.72, 8.2], [-3.9, -8.6, 8.0, 8.55], [-8.2, -13.35, 7.9, 8.45]];
    for (const [za, zb, ye, yr] of seg3) for (const e of [-1, 1]) {
      const xe = (z) => (e < 0 ? XL(z) - 0.55 : x1 + 0.4), Yy = (x, z) => lerp(yr, ye, Math.abs(x - xc) / Math.abs(xe(z) - xc)), l = e < 0 ? [[xe(za), -za], [xc, -za], [xc, -zb], [xe(zb), -zb]] : [[xc, -za], [xe(za), -za], [xe(zb), -zb], [xc, -zb]], to = (a, b) => F.p(-b, Yy(-b, -a), -a);   // 浪板的紋路順著斜坡（沿 x）
      tiled(SG, l.map((p) => [p[1], -p[0]]), to, 1.8, 3.6, A.corr, shade(K.zinc, 1.35), 1); fan(P, l.slice().reverse().map((p) => F.p(p[0], Yy(p[0], -p[1]) - 0.06, -p[1])), C('#2c2523'), 1);
      const ed = (a, b) => quad(P, F, [a[0], Yy(a[0], -a[1]) - 0.1, -a[1]], [b[0], Yy(b[0], -b[1]) - 0.1, -b[1]], [b[0], Yy(b[0], -b[1]) + 0.01, -b[1]], [a[0], Yy(a[0], -a[1]) + 0.01, -a[1]], C('#5d524c'), 1); for (let i = 0; i < 4; i++) { const a = l[i], b = l[(i + 1) % 4]; if (Math.abs(a[0] - xc) < 1e-6 && Math.abs(b[0] - xc) < 1e-6) continue; ed(a, b); }
    }
    // 台面、台子底下的紅鐵柵、兩側和後面
    quad(P, F, [XL(z0), FL, z0], [x1, FL, z0], [x1, FL, zB], [XL(zB), FL, zB], C('#5a3a2c'), 1); F.box(P, x0 - 0.02, x1 + 0.02, FL - 0.22, FL + 0.012, z0, z0 + 0.07, K.iron, 'flrtd', 0); dark(F, [x0, -1, z0 - 0.12], [x1, -1, z0 - 0.12], [x1, FL - 0.2, z0 - 0.12], [x0, FL - 0.2, z0 - 0.12], C('#241513')); for (let i = 0; i <= 28; i++) { const x = lerp(x0 + 0.09, x1 - 0.09, i / 28); F.box(i % 7 ? n : P, x - (i % 7 ? 0.015 : 0.05), x + (i % 7 ? 0.015 : 0.05), i % 7 ? 2.4 : -1, FL - 0.2, z0 - 0.06, z0 - 0.01, K.iron, 'flr', 0); }
    const LG = (() => { const a = [XL(zB), zB], b = [XL(z0), z0], l = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], p = F.p(a[0], 0, a[1]), w = (x, z) => [F.tx * x + F.nx * z, F.tz * x + F.nz * z], tt = w(...t), nn = w(-t[1], t[0]); return { G: new Frame(p[0], p[2], tt[0], tt[1], nn[0], nn[1]), l }; })(), G = LG.G, LW = LG.l;
    corr([[0, -1], [LW, -1], [LW, FL], [0, FL]], (u, v) => G.p(u, v, 0), shade(K.iron, 0.75), 0.85); for (let i = 0; i <= 6; i++) G.box(P, LW * i / 6 - 0.05, LW * i / 6 + 0.05, -1, i === 6 ? FL + 0.85 : 7.75, -0.02, 0.08, K.iron, 'flrt', 0); // 朝河那一側
    G.box(P, 0, LW, FL + 0.75, FL + 0.82, 0.0, 0.07, K.iron, 'ftd', 0); G.box(P, 0, LW, FL + 0.05, FL + 0.6, -0.03, 0.02, C('#a8824e'), 'ft', 0); for (let i = 0; i < 40; i++) G.box(n, (i + 0.5) * LW / 40 - 0.014, (i + 0.5) * LW / 40 + 0.014, FL, FL + 0.75, 0.03, 0.06, K.iron, 'flr', 0);
    dark(G, [0, FL, -0.05], [LW - 2.1, FL, -0.05], [LW - 2.1, 7.8, -0.05], [0, 7.8, -0.05], C('#1c1513')); dark(G, [LW - 2.1, FL, -0.07], [0, FL, -0.07], [0, 7.8, -0.07], [LW - 2.1, 7.8, -0.07], C('#1c1513'));
    // 三片橄欖綠帆布：上緣綁在屋簷、下緣往外斜出來
    for (let i = 0; i < 3; i++) { const a = LW - 1.5 - i * 2.75 - 2.6, b = a + 2.6 - i * 0.05, y0 = 4.55 + (i % 2) * 0.12, d = 0.34; const q = (u, t) => G.p(u, lerp(y0, 7.72, t), lerp(d + (i === 1 ? 0.06 : 0), 0.12, t) + Math.sin(t * Math.PI) * -0.06); for (let j = 0; j < 2; j++) fan(AW, [q(a, j / 2), q(b, j / 2), q(b, (j + 1) / 2), q(a, (j + 1) / 2)], K.canvas, j ? 0.95 : 1.1); for (let m = 1; m < 9; m++) { const u = lerp(a, b, m / 9); for (const [t0, t1] of [[0, 0.5], [0.5, 1]]) { const o = (uu, t) => { const v = q(uu, t); return [v[0] + G.nx * 0.014, v[1], v[2] + G.nz * 0.014]; }; fan(aw, [o(u - 0.012, t0), o(u + 0.012, t0), o(u + 0.012, t1), o(u - 0.012, t1)], K.canvas, 0.62); } } }
    { const G2 = rectWalls(F, x0, x1, zB, z0)[1].G, l = z0 - zB; corr([[0, -1], [l, -1], [l, FL], [0, FL]], (u, v) => G2.p(u, v, 0), shade(K.iron, 0.75), 0.8); corr([[2.2, FL], [l, FL], [l, 7.8], [2.2, 7.8]], (u, v) => G2.p(u, v, -0.03), RUST, 0.7); for (let i = 0; i <= 4; i++) G2.box(P, 0.06 + (l - 0.16) * i / 4 - 0.05, 0.06 + (l - 0.16) * i / 4 + 0.05, -1, 7.75, -0.02, 0.06, K.iron, 'flrt', 0); G2.box(P, 0, 2.2, FL + 0.8, FL + 0.87, -0.02, 0.04, K.iron, 'ftd', 0); const G3 = rectWalls(F, XL(zB), x1, zB, z0)[2].G; corr([[0, -1], [x1 - XL(zB), -1], [x1 - XL(zB), 7.95], [0, 7.95]], (u, v) => G3.p(u, v, 0), RUST, 0.75); }
    // 台口：退後兩公尺的紅柱、紅樑（直條紋）、暗的台內
    const zp = -3.1; for (const x of [-12.35, -7.55]) { F.box(P, x - 0.17, x + 0.17, FL, 7.3, zp - 0.17, zp + 0.17, K.post, 'fblr', 0); for (let i = -2; i <= 2; i++) F.box(n, x + i * 0.065 - 0.016, x + i * 0.065 + 0.016, FL, 7.2, zp + 0.17, zp + 0.185, K.redD, 'flr', 0); } F.box(P, -12.52, -7.38, 6.85, 7.25, zp - 0.12, zp + 0.12, K.post, 'fbtd', 0); for (let i = 0; i < 34; i++) F.box(n, -12.1 + i * 0.13, -12.05 + i * 0.13, 6.9, 7.2, zp + 0.12, zp + 0.135, i % 9 > 5 ? K.gold : K.redD, 'f', 0);
    dark(F, [XL(-5.2), FL, -5.2], [x1, FL, -5.2], [x1, 7.9, -5.2], [XL(-5.2), 7.9, -5.2], C('#1a1311'), 1); dark(F, [x1 - 0.06, FL, z0 - 2.2], [x1 - 0.06, FL, -5.2], [x1 - 0.06, 7.8, -5.2], [x1 - 0.06, 7.8, z0 - 2.2].map((v) => v), C('#241a17'), 1); dark(F, [x1 - 0.06, FL, -5.2], [x1 - 0.06, FL, z0 - 2.2], [x1 - 0.06, 7.8, z0 - 2.2], [x1 - 0.06, 7.8, -5.2], C('#1c1412'), 1);
    F.box(n, -9.6, -7.9, FL, FL + 1.0, -4.6, -4.2, C('#6a4a30'), 'flrt', 0); for (const [x, e] of [[-12.35, -1], [-7.55, 1]]) { for (const [y, d] of [[7.0, 0], [7.5, 0.2]]) rod(P, F.p(x, y - d * 1.6, zp), F.p(x + e * 0.3, 7.72, z0 + 0.1), 0.03, 0.03, K.iron, { seg: 4 }); rod(n, F.p(x, 6.4, zp + 0.1), F.p(x + e * 0.15, 7.6, zp + 1.1), 0.025, 0.025, K.iron, { seg: 4 }); }
    // 三折的紅牌匾：中間弧頂寫字，兩邊白色回紋；白框、尖尖的垂飾
    const PZ = z0 + 0.12, face = (a, b, za, zb, y0, y1, U, arch) => { const l = Math.hypot(b - a, zb - za), t = [(b - a) / l, (zb - za) / l], p = F.p(a, 0, za), w = (x, z) => [F.tx * x + F.nx * z, F.tz * x + F.nz * z], tt = w(...t), nn = w(-t[1], t[0]), Q = new Frame(p[0], p[2], tt[0], tt[1], nn[0], nn[1]), m = arch ? 6 : 1, h = (i, base) => base + (arch ? Math.sin(Math.PI * i / m) * 0.2 : 0);
      for (let i = 0; i < m; i++) { const xa = l * i / m, xb = l * (i + 1) / m; fan(SG, [Q.p(xa, h(i, y0), 0), Q.p(xb, h(i + 1, y0), 0), Q.p(xb, h(i + 1, y1), 0), Q.p(xa, h(i, y1), 0)], WH, 1, [[lerp(U[0], U[2], i / m), U[1]], [lerp(U[0], U[2], (i + 1) / m), U[1]], [lerp(U[0], U[2], (i + 1) / m), U[3]], [lerp(U[0], U[2], i / m), U[3]]]); fan(P, [Q.p(xb, h(i + 1, y0), -0.06), Q.p(xa, h(i, y0), -0.06), Q.p(xa, h(i, y1), -0.06), Q.p(xb, h(i + 1, y1), -0.06)], C('#4a2422'), 1); for (const [yy, d] of [[y0, -0.09], [y1, 0]]) for (const [p0, p1, p2, p3] of [[[xa, h(i, yy) + d, 0.03], [xb, h(i + 1, yy) + d, 0.03], [xb, h(i + 1, yy) + d + 0.09, 0.03], [xa, h(i, yy) + d + 0.09, 0.03]], [[xa, h(i, yy) + d, -0.08], [xb, h(i + 1, yy) + d, -0.08], [xb, h(i + 1, yy) + d, 0.03], [xa, h(i, yy) + d, 0.03]], [[xa, h(i, yy) + d + 0.09, 0.03], [xb, h(i + 1, yy) + d + 0.09, 0.03], [xb, h(i + 1, yy) + d + 0.09, -0.08], [xa, h(i, yy) + d + 0.09, -0.08]]]) fan(P, [Q.p(...p0), Q.p(...p1), Q.p(...p2), Q.p(...p3)], K.white, 1); } };
    const px = [-12.75, -11.0, -8.85, -7.1]; face(px[0], px[1], PZ - 0.3, PZ, 6.92, 7.6, A.fret); face(px[1], px[2], PZ, PZ, 6.88, 7.72, A.plaque, true); face(px[2], px[3], PZ, PZ - 0.3, 6.92, 7.6, A.fret); px.forEach((x, i) => { const z = i === 0 || i === 3 ? PZ - 0.3 : PZ; F.box(P, x - 0.06, x + 0.06, 6.72, 7.84, z - 0.07, z + 0.07, K.white, 'fblrtd', 0); lathe(n, F, x, z, [[0.01, 6.44], [0.055, 6.54], [0.02, 6.64], [0.05, 6.72]], K.white, { seg: 5 }); });
    // 台口兩個紅圓燈籠、前簷兩個金色長燈籠
    const round = (x, y, z, r) => { puff(P, F, x, y, z, [[r * 0.45, -r * 0.8, 0.8], [r * 0.95, -r * 0.35, 1], [r * 0.95, r * 0.35, 1.1], [r * 0.45, r * 0.8, 1.15]], 8, K.lamp); cyl(n, F, x, z, 0.09, 0.09, y - r * 0.95, y - r * 0.78, K.gold, { seg: 6, m: 0 }); cyl(n, F, x, z, 0.05, 0.07, y - r * 0.95 - 0.24, y - r * 0.95, K.gold, { seg: 5, m: 0, bottom: true }); cyl(n, F, x, z, 0.008, 0.008, y + r * 0.7, y + r * 0.7 + 0.5, K.dark, { seg: 3, m: 0 }); }; round(-11.6, 6.25, zp + 0.2, 0.3); round(-8.3, 6.25, zp + 0.2, 0.3);
    for (const x of [-11.9, -7.8]) { cylArt(sg, F, x, z0 - 0.15, 0.16, 0.16, 5.95, 6.5, A.palace, { r: 1.2, g: 1.05, b: 0.7 }, 8); cyl(n, F, x, z0 - 0.15, 0.16, 0.08, 6.5, 6.56, K.gold, { seg: 8, m: 0, top: true }); cyl(n, F, x, z0 - 0.15, 0.08, 0.16, 5.89, 5.95, K.gold, { seg: 8, m: 0, bottom: true }); cyl(n, F, x, z0 - 0.15, 0.008, 0.008, 6.56, 6.95, K.dark, { seg: 3, m: 0 }); }
    W.seg(x0, z0, x1, z0, -2, 9); W.seg(x1, z0, x1, zB, -2, 9); W.seg(x1, zB, XL(zB), zB, -2, 9); W.seg(XL(zB), zB, x0, z0, -2, 9);
  }

  // ================================================================ 碰撞：主殿、大方柱、雨棚底下
  W.solid(-4.53, 4.53, -4.1, ZD + 0.36, H0 - 1.8, 12); for (const e of [-1, 1]) W.solid(e > 0 ? 3.76 : -4.57, e > 0 ? 4.57 : -3.76, ZD, 4.27, H0 - 0.5, 9);
  W.solid(-7.05, 3.3, -7.95, -4.1, H0 - 1.8, 9); W.seg(3.3, -7.3, 7.0, -7.3, H0 - 1.8, 9);   // 雨棚底下：右邊那一段是 A 的紅階梯上來的地方，走得過去；x < 3.3 用紅欄杆擋住
}
