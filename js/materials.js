// 材質：全部在載入時用程式算出來（不下載圖片）。
// 做法：先算一張可以無縫拼接的雜訊，再用它畫出磚、鋪面、鐵捲門、屋瓦、灰泥…，需要的再從高度算出法線貼圖。
import { seeded } from './util.js';
const THREE = window.THREE;

const t0 = () => performance.now();
export const timing = { total: 0, list: {} };
export function timed(name, fn) {
  const a = t0(), r = fn(), d = t0() - a;
  timing.list[name] = Math.round(d); timing.total += d;
  return r;
}

// ------------------------------------------------------------ 無縫雜訊（256×256）
const N = 256, NM = 255;
function fbm(seed, base, oct, gain = 0.55) {
  const out = new Float32Array(N * N);
  const r = seeded(seed);
  let amp = 1, f = base, sum = 0;
  for (let o = 0; o < oct && f <= 128; o++, f *= 2, amp *= gain) {
    const g = new Float32Array(f * f);
    for (let i = 0; i < g.length; i++) g[i] = r();
    const st = f / N;
    for (let y = 0; y < N; y++) {
      const fy = y * st, y0 = fy | 0, y1 = (y0 + 1) % f; let ty = fy - y0; ty = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < N; x++) {
        const fx = x * st, x0 = fx | 0, x1 = (x0 + 1) % f; let tx = fx - x0; tx = tx * tx * (3 - 2 * tx);
        const a = g[y0 * f + x0], b = g[y0 * f + x1], c = g[y1 * f + x0], d = g[y1 * f + x1];
        out[y * N + x] += amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty);
      }
    }
    sum += amp;
  }
  // 拉到 0~1
  let lo = 1e9, hi = -1e9;
  for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; }
  for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo);
  return out;
}
let NOISE = null;
const noise = () => (NOISE = NOISE || { a: fbm(11, 4, 6), b: fbm(23, 8, 5), c: fbm(37, 32, 3) });
const at = (n, x, y) => { // 雙線性取樣（座標以 256 為週期）
  const x0 = Math.floor(x), y0 = Math.floor(y), tx = x - x0, ty = y - y0;
  const i = (y0 & NM) * N, j = ((y0 + 1) & NM) * N, k = x0 & NM, l = (x0 + 1) & NM;
  return (n[i + k] * (1 - tx) + n[i + l] * tx) * (1 - ty) + (n[j + k] * (1 - tx) + n[j + l] * tx) * ty;
};
const h2 = (a, b) => { let h = Math.imul(a + 101, 374761393) ^ Math.imul(b + 57, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// ------------------------------------------------------------ 逐像素產生貼圖
function toTexture(canvas, srgb, repeat = true) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.encoding = THREE.sRGBEncoding;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
// fn(x, y, o) 把顏色（0~255）和高度寫進 o = [r, g, b, h]；post 可以用 canvas 再畫上去
function bake(w, h, fn, { normal = 0, post, repeat = true } = {}) {
  const c = newCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  const H = normal ? new Float32Array(w * h) : null, o = [0, 0, 0, 0];
  for (let y = 0, i = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4, k++) {
    fn(x, y, o);
    d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; d[i + 3] = 255;
    if (H) H[k] = o[3];
  }
  g.putImageData(im, 0, 0);
  if (post) post(g, w, h);
  return { map: toTexture(c, true, repeat), normalMap: H ? normalMap(H, w, h, normal, repeat) : null };
}
function normalMap(H, w, h, k, repeat) {
  const c = newCanvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
  for (let y = 0, i = 0; y < h; y++) {
    const up = ((y + h - 1) % h) * w, dn = ((y + 1) % h) * w, me = y * w;
    for (let x = 0; x < w; x++, i += 4) {
      const dx = (H[me + (x + w - 1) % w] - H[me + (x + 1) % w]) * k, dy = (H[dn + x] - H[up + x]) * k;
      const l = 127.5 / Math.sqrt(dx * dx + dy * dy + 1);
      d[i] = 127.5 + dx * l; d[i + 1] = 127.5 + dy * l; d[i + 2] = 127.5 + l; d[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  return toTexture(c, false, repeat);
}
const smooth = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------ 地面
// 方塊鋪面：一張 4 公尺，每塊 50 公分
export const paver = () => {
  const n = noise(), S = 1024, C = 128;
  return bake(S, S, (x, y, o) => {
    const i = x >> 7, j = y >> 7, fx = x & 127, fy = y & 127;
    const r = h2(i, j), r2 = h2(i + 40, j);
    const e = Math.min(fx, fy, C - 1 - fx, C - 1 - fy) + (at(n.c, x * 0.5, y * 0.5) - 0.5) * 2.4;
    const flat = smooth(0.6, 3.4, e), sp = n.c[((y & NM) * N) + (x & NM)], a = at(n.a, x * 0.25, y * 0.25);
    const grain = (h2(x, y) - 0.5) * 30 + (sp - 0.5) * 26;
    const dirt = smooth(0.52, 0.9, a) * 26 + (1 - smooth(3, 22, e)) * 13;
    let v = 136 + (r - 0.5) * 34 + grain - dirt * 1.3;
    if (r2 > 0.93) v -= 24;
    const w = (r2 - 0.5) * 12;
    o[0] = (v + 8 + w) * flat + 98 * (1 - flat); o[1] = (v + 1) * flat + 89 * (1 - flat); o[2] = (v - 13 - w) * flat + 76 * (1 - flat);
    o[3] = flat * (3 + r * 0.8) + sp * 0.5 * flat + (fx * (r - 0.5) + fy * (r2 - 0.5)) * 0.008;
  }, { normal: 0.5 });
};
// 碎石拼花（北岸大旗桿的廣場、河邊步道）：大大小小不規則的石片、灰色的縫。一張 2.4 公尺；顏色由頂點給，貼圖本身是接近白的灰
export const crazy = () => {
  const n = noise(), S = 512, G = 9, q = S / G, px = new Float32Array(G * G), py = new Float32Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { px[j * G + i] = (i + 0.12 + 0.76 * h2(i + 3, j + 11)) * q; py[j * G + i] = (j + 0.12 + 0.76 * h2(i + 40, j + 5)) * q; }
  return bake(S, S, (x, y, o) => {
    const ci = Math.floor(x / q), cj = Math.floor(y / q); let d1 = 1e9, d2 = 1e9, id = 0;
    for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) { const i = (ci + a + G) % G, j = (cj + b + G) % G, k = j * G + i, dx = px[k] + (ci + a - i) * q - x, dy = py[k] + (cj + b - j) * q - y, d = Math.sqrt(dx * dx + dy * dy); if (d < d1) { d2 = d1; d1 = d; id = k; } else if (d < d2) d2 = d; }
    const e = smooth(1.2, 4.2, d2 - d1), t = h2(id, 7), sp = n.c[((y & NM) * N) + (x & NM)], v = (168 + t * 44 + (sp - 0.5) * 26) * e + 112 * (1 - e), w = (h2(id, 19) - 0.5) * 12 * e;
    o[0] = v + w; o[1] = v; o[2] = v - w; o[3] = e * (2 + t) + sp * 0.4;
  }, { normal: 0.45 });
};
// 後院、停車空地：舊水泥地。一張 8 公尺，每 4 公尺一道伸縮縫；油漬、補過的痕跡、細裂縫
export const yard = () => {
  const n = noise(), S = 1024;
  return bake(S, S, (x, y, o) => {
    const a = at(n.a, x * 0.25, y * 0.25), b = at(n.b, x * 0.5 + 90, y * 0.5 + 20), c = n.c[((y & NM) * N) + (x & NM)], d = at(n.c, x * 0.5, y * 0.5);
    const fx = x & 511, fy = y & 511, e = Math.min(fx, fy, 511 - fx, 511 - fy) + (d - 0.5) * 2, slab = h2(x >> 9, y >> 9);
    let v = 97 + (slab - 0.5) * 10 + (c - 0.5) * 24 + (h2(x, y) - 0.5) * 20 - smooth(0.45, 0.9, a) * 30 + smooth(0.55, 0.85, b) * 12;
    if (at(n.b, x + 300, y + 210) > 0.86) v -= 26;                               // 油漬
    const crack = Math.abs(at(n.a, x * 0.5 + 40, y * 0.5 + 120) - 0.5); if (crack < 0.003 && b > 0.45) v -= 34;
    if (e < 2.4) v *= 0.62;
    o[0] = v + 2; o[1] = v - 1; o[2] = v - 8; o[3] = c * 0.8 + (e < 2.4 ? 0 : 1.6);
  }, { normal: 0.35 });
};
// 紅磚人行道：一張 3.2 公尺，磚 20×10 公分
export const brick = () => {
  const n = noise(), S = 1024;
  return bake(S, S, (x, y, o) => {
    const j = y >> 5, xx = (x + (j & 1) * 32) & 1023, i = xx >> 6, fx = xx & 63, fy = y & 31;
    const r = h2(i, j + 9), r2 = h2(i + 70, j);
    const e = Math.min(fx, fy, 63 - fx, 31 - fy) + (at(n.c, x * 0.5, y * 0.5) - 0.5) * 1.6;
    const flat = smooth(0.4, 2.6, e), sp = n.c[((y & NM) * N) + (x & NM)], a = at(n.a, x * 0.25, y * 0.25);
    const k = 0.8 + r * 0.34 + (sp - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.12 - smooth(0.5, 0.95, a) * 0.24;
    const grey = r2 > 0.9 ? 0.55 : r2 > 0.8 ? 0.2 : 0;
    const R = 158 * k, G = 93 * k, B = 70 * k, m = 118 * k;
    o[0] = (R + (m - R) * grey) * flat + 60 * (1 - flat); o[1] = (G + (m * 0.92 - G) * grey) * flat + 50 * (1 - flat); o[2] = (B + (m * 0.8 - B) * grey) * flat + 42 * (1 - flat);
    o[3] = flat * (2.4 + r) + sp * 0.5 * flat;
  }, { normal: 0.55 });
};
// 浮羅岸的人行道（使用者 2026-12-28：「那一區的地磚應該是有點墨綠色的，也比較大」）：墨綠灰的石板，一排 40 公分寬、一塊 50～70 公分長、一排一排錯開；
// 每塊深淺不同，有的偏黑綠、有的偏褐。一張 4.8 公尺（12 排，每排 8 塊）。貼圖的 x 沿著路
export const slate = () => {
  const n = noise(), S = 1024, m = S / 4.8;                                          // m：一公尺幾個像素
  const rows = Array.from({ length: 12 }, (_, j) => { const o = h2(j, 5) * 0.6, c = Array.from({ length: 8 }, (_, i) => (o + i * 0.6 + (h2(i, j + 20) - 0.5) * 0.2) * m); return c; });
  const pal = [[98, 110, 94], [86, 100, 84], [110, 118, 99], [72, 88, 75], [59, 74, 64], [104, 105, 88], [92, 93, 78], [116, 123, 104]];
  return bake(S, S, (x, y, o) => {
    const wob = (at(n.c, x * 0.25, y * 0.25) - 0.5) * 5, wx = x + (at(n.c, y * 0.25 + 77, x * 0.25) - 0.5) * 5, yy = (y + wob + S) % S, j = Math.min(11, Math.floor(yy / S * 12)), fy = yy - j * S / 12, R = rows[j];
    let i = 7, a = R[7] - S, b = R[0]; for (let k = 0; k < 8; k++) if (wx >= R[k]) { i = k; a = R[k]; b = k < 7 ? R[k + 1] : R[0] + S; }
    const e = Math.min(wx - a, b - wx, fy, S / 12 - fy), r = h2(i, j + 3), r2 = h2(i + 31, j), p = pal[Math.floor(r * 7.99)], flat = smooth(0.8, 3.6, e);
    const sp = n.c[((y & NM) * N) + (x & NM)], big = at(n.a, x * 0.25 + r * 90, y * 0.25), rip = at(n.b, x * 0.9 + r2 * 200, y * 0.4);   // 石板表面一層一層剝開的紋
    const k = 0.86 + (r2 - 0.5) * 0.2 + (sp - 0.5) * 0.2 + (big - 0.5) * 0.34 + (rip - 0.5) * 0.22 + (h2(x, y) - 0.5) * 0.09, moss = smooth(0.62, 0.9, at(n.b, x * 0.25 + 40, y * 0.25 + 9)) * 0.35;
    for (let q = 0; q < 3; q++) { const c = p[q] * k; o[q] = (c + ([84, 98, 74][q] - c) * moss) * flat + [52, 56, 48][q] * (1 - flat); }
    o[3] = flat * (3 + r * 1.6) + (rip - 0.5) * 1.6 * flat + sp * 0.5;
  }, { normal: 0.5 });
};
// 石板旁邊那一條粉紅地磚：30 公分方的，上面一格一格的菱形線。一張 1.2 公尺（4 塊）
export const roseTile = () => {
  const n = noise(), S = 256;
  return bake(S, S, (x, y, o) => {
    const fx = x & 63, fy = y & 63, r = h2(x >> 6, (y >> 6) + 3), e = Math.min(fx, fy, 63 - fx, 63 - fy), flat = smooth(0.2, 1.8, e), sp = n.c[((y & NM) * N) + (x & NM)];
    const g = Math.min(Math.abs(((fx + fy) & 15) - 8), Math.abs(((fx - fy + 64) & 15) - 8)) < 1 ? 0.9 : 1, k = (0.92 + (r - 0.5) * 0.16 + (sp - 0.5) * 0.24 - smooth(0.5, 0.95, at(n.a, x, y)) * 0.18) * g;
    o[0] = 198 * k * flat + 104 * (1 - flat); o[1] = 158 * k * flat + 92 * (1 - flat); o[2] = 142 * k * flat + 80 * (1 - flat); o[3] = 0;
  });
};
// Jalan Bukit Mata 的人行道：紅色壓花的八角磚（35 公分）、四塊中間一個小方塊。一張 2.8 公尺（8 塊）
export const octagon = () => {
  const n = noise(), S = 1024;
  return bake(S, S, (x, y, o) => {
    const i = x >> 7, j = y >> 7, fx = (x & 127) - 63.5, fy = (y & 127) - 63.5, ax = Math.abs(fx), ay = Math.abs(fy), wob = (at(n.c, x * 0.5, y * 0.5) - 0.5) * 3;
    const side = Math.min(64 - ax, 64 - ay), diag = (100 - ax - ay) * 0.707, inOct = diag > 0, e = (inOct ? Math.min(side, diag) : -diag) + wob;   // 斜邊切掉四個角；角落剩下的三角形跟隔壁三塊拼成小方塊
    const r = inOct ? h2(i, j + 5) : h2((x + 64) >> 7, ((y + 64) >> 7) + 40), flat = smooth(0.8, 4.2, e), sp = n.c[((y & NM) * N) + (x & NM)], a = at(n.a, x * 0.25, y * 0.25);
    const k = 0.92 + (r - 0.5) * 0.16 + (sp - 0.5) * 0.26 + (h2(x, y) - 0.5) * 0.1 - smooth(0.5, 0.95, a) * 0.26;
    o[0] = 176 * k * flat + 92 * (1 - flat); o[1] = 92 * k * flat + 72 * (1 - flat); o[2] = 68 * k * flat + 54 * (1 - flat); o[3] = flat * 3.4 + sp * 0.8 * flat;
  }, { normal: 0.55 });
};
// 舊法庭東邊人行道的深灰小磚（20 × 10 公分）：一張 1.6 公尺
export const greyBrick = () => {
  const n = noise(), S = 512;
  return bake(S, S, (x, y, o) => {
    const j = y >> 5, xx = (x + (j & 1) * 32) & 511, i = xx >> 6, fx = xx & 63, fy = y & 31, r = h2(i, j + 9), r2 = h2(i + 70, j), e = Math.min(fx, fy, 63 - fx, 31 - fy) + (at(n.c, x, y) - 0.5) * 1.6;
    const flat = smooth(0.4, 2.6, e), sp = n.c[((y & NM) * N) + (x & NM)], k = 0.8 + r * 0.32 + (sp - 0.5) * 0.3 + (h2(x, y) - 0.5) * 0.12 - smooth(0.5, 0.95, at(n.a, x * 0.5, y * 0.5)) * 0.22, w = (r2 - 0.5) * 12;
    o[0] = (122 + w) * k * flat + 56 * (1 - flat); o[1] = 119 * k * flat + 53 * (1 - flat); o[2] = (109 - w) * k * flat + 48 * (1 - flat); o[3] = flat * (2.4 + r) + sp * 0.5 * flat;
  }, { normal: 0.55 });
};
// 舊法庭前庭：60 公分的方石板，深灰、中灰兩種排成斜的大菱形，零星一片暗紅、暗黃褐。一張 9.6 公尺（16 塊）
export const courtSlab = () => {
  const n = noise(), S = 1024;
  return bake(S, S, (x, y, o) => {
    const i = x >> 6, j = y >> 6, fx = x & 63, fy = y & 63, u = (i + 0.5) * 0.6, v = (j + 0.5) * 0.6, dia = (Math.floor((u + v) / 4.8) + Math.floor((u - v + 9.6) / 4.8)) & 1, r = h2(i, j + 2), r2 = h2(i + 33, j);
    const e = Math.min(fx, fy, 63 - fx, 63 - fy) + (at(n.c, x * 0.5, y * 0.5) - 0.5) * 1.2, flat = smooth(0.2, 1.8, e), sp = n.c[((y & NM) * N) + (x & NM)], a = at(n.a, x * 0.25, y * 0.25), b = at(n.b, x * 0.12 + 50, y * 0.12);
    const c = r2 > 0.975 ? [122, 92, 88] : r2 > 0.96 ? [128, 115, 90] : dia ? [99, 101, 104] : [118, 119, 118], k = 0.92 + (r - 0.5) * 0.12 + (sp - 0.5) * 0.2 + (h2(x, y) - 0.5) * 0.08 - smooth(0.45, 0.95, a) * 0.2 - smooth(0.6, 0.9, b) * 0.12;
    for (let q = 0; q < 3; q++) o[q] = c[q] * k * flat + [58, 57, 54][q] * (1 - flat);
    o[3] = flat * (2 + r * 0.6) + sp * 0.4;
  }, { normal: 0.4 });
};
// 舊法庭前面馬路上的波浪石磚：10 公分的小方石，深灰、褐、淺灰一條一條彎彎的帶子橫過馬路。一張 10.24 公尺；貼圖 x 沿著路
export const waveSetts = () => {
  const n = noise(), S = 1024;
  return bake(S, S, (x, y, o) => {
    const wob = (at(n.c, x * 0.5, y * 0.5) - 0.5) * 2, i = Math.floor((x + wob) / 10.24), j = Math.floor((y + wob) / 10.24), fx = x + wob - i * 10.24, fy = y + wob - j * 10.24, T = Math.PI * 2 / 100, r = h2(i, j), r2 = h2(i + 200, j);
    const t = (((i + 13 * Math.sin(j * T) + 5 * Math.sin(j * T * 2 + 1)) % 100) + 100) % 100, c = t < 24 ? [90, 90, 90] : t < 45 ? [134, 116, 94] : t < 66 ? [138, 136, 130] : t < 82 ? [92, 92, 92] : [130, 112, 92];
    const e = Math.min(fx, fy, 10.24 - fx, 10.24 - fy), flat = smooth(0.1, 1.5, e), sp = n.c[((y & NM) * N) + (x & NM)], k = 0.86 + (r - 0.5) * 0.24 + (sp - 0.5) * 0.24 + (r2 > 0.94 ? -0.14 : 0) - smooth(0.5, 0.95, at(n.a, x * 0.25, y * 0.25)) * 0.16;
    for (let q = 0; q < 3; q++) o[q] = c[q] * k * flat + 50 * (1 - flat);
    o[3] = flat * (2 + r) + sp * 0.4;
  }, { normal: 0.45 });
};
// 修剪過的樹籬：密密麻麻的小葉子（一張 0.8 公尺）。每一格撒一片橢圓的葉子，高的蓋住低的，縫裡是暗的
export const hedge = () => {
  const S = 256, C = 11, G = Math.floor(S / C), Q = S / G;
  return bake(S, S, (x, y, o) => {
    const gx = Math.floor(x / Q), gy = Math.floor(y / Q); let best = 0, k = 0.3, t = 0;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const cx = gx + i, cy = gy + j, hx = (cx + G) % G, hy = (cy + G) % G, a = h2(hx, hy) * 6.283, dx = x - (cx + 0.2 + 0.6 * h2(hx + 40, hy)) * Q, dy = y - (cy + 0.2 + 0.6 * h2(hx, hy + 40)) * Q, u = dx * Math.cos(a) + dy * Math.sin(a), v = -dx * Math.sin(a) + dy * Math.cos(a), d = (u * u) / 64 + (v * v) / 20, z = h2(hx + 9, hy + 70);
      if (d < 1 && z + 0.15 > best) { best = z + 0.15; k = 0.5 + 0.62 * z + (v > 0 ? 0.1 : -0.06) - d * 0.12; t = h2(hx + 3, hy + 21); }
    }
    o[0] = (118 + t * 40) * k; o[1] = (168 + t * 24) * k; o[2] = (62 + t * 14) * k; o[3] = best * 3;
  }, { normal: 0.6 });
};
// 碼頭的木板：一張 2 公尺。板寬 12.5 公分，板子順著貼圖的 y 方向，接頭每塊錯開
export const planks = () => {
  const n = noise(), S = 512;
  return bake(S, S, (x, y, o) => {
    const i = x >> 5, fx = x & 31;
    const r = h2(i, 3), r2 = h2(i + 50, 7);
    const joint = (r2 * S) | 0, dj = Math.min((y - joint + S) % S, (joint - y + S) % S);
    const e = Math.min(fx, 31 - fx, dj * 1.4) + (at(n.c, x * 0.5, y * 0.5) - 0.5) * 1.1;
    const flat = smooth(0.5, 2.4, e);
    const grain = (at(n.a, x * 4 + i * 53, y * 0.5) - 0.5) * 0.36 + (at(n.c, x * 2 + i * 17, y * 0.5) - 0.5) * 0.14; // 木紋順著板子
    const worn = smooth(0.5, 0.95, at(n.a, x * 0.25, y * 0.25));
    const k = 0.8 + r * 0.34 + grain - worn * 0.16 + (h2(x, y) - 0.5) * 0.06;
    const grey = r2 > 0.7 ? 0.5 : 0.18; // 有些板子曬得比較白
    const R = 146 * k, G = 112 * k, B = 80 * k, m = 150 * k;
    o[0] = (R + (m - R) * grey) * flat + 34 * (1 - flat); o[1] = (G + (m * 0.96 - G) * grey) * flat + 27 * (1 - flat); o[2] = (B + (m * 0.9 - B) * grey) * flat + 21 * (1 - flat);
    o[3] = flat * (2.2 + r * 0.7) + grain * 0.9;
  }, { normal: 0.6 });
};
// 柏油：一張 6 公尺。顆粒為主，明顯的補丁、裂縫留給大尺度的變化，避免重複
export const asphalt = () => {
  const n = noise(), S = 1024;
  return bake(S, S, (x, y, o) => {
    const g = h2(x, y), g2 = h2(x >> 1, y >> 1), a = at(n.a, x * 0.25, y * 0.25), b = at(n.b, x * 0.5, y * 0.5);
    let v = 64 + (a - 0.5) * 16 + (b - 0.5) * 12 + (g - 0.5) * 24;
    if (g2 > 0.9) v += 26 * (g2 - 0.9) * 10; else if (g2 < 0.12) v -= 14;
    // 細裂縫：雜訊等高線
    const c = Math.abs(at(n.a, x * 0.25 + 97, y * 0.25 + 31) - 0.5), m = at(n.b, x * 0.25, y * 0.25 + 90);
    if (c < 0.004 && m > 0.6) v -= 26;
    o[0] = v + 1; o[1] = v; o[2] = v + 1; o[3] = 0;
  });
};
// 路緣石：一張 2 公尺（黑 1 白 1），漆剝落露出水泥
export const kerbstone = () => {
  const n = noise(), W = 512, H = 128;
  return bake(W, H, (x, y, o) => {
    const black = x < 256, fx = x & 255, e = Math.min(fx, 255 - fx);
    const a = at(n.a, x * 0.5, y * 0.8), b = at(n.b, x * 2, y * 2), sp = h2(x, y);
    const con = 142 + (a - 0.5) * 44 + (sp - 0.5) * 26;
    const wear = smooth(0.62, 0.8, a * 0.45 + b * 0.55 + (y < 14 ? 0.1 : 0)) * 0.85;
    const p = black ? 38 + b * 22 : 186 - b * 34;
    let v = p + (con - p) * wear;
    v -= smooth(80, 128, y) * 46 * (0.5 + a);
    if (e < 3) v *= 0.42;
    o[0] = v + (black ? 1 : 3); o[1] = v; o[2] = v - (black ? 0 : 8); o[3] = 0;
  });
};
export const grass = () => {
  const n = noise(), S = 512;
  return bake(S, S, (x, y, o) => {
    const a = at(n.a, x * 0.5, y * 0.5), b = at(n.c, x, y), g = h2(x, y >> 1);
    const k = 0.66 + a * 0.3 + b * 0.34 + (g - 0.5) * 0.3, dry = smooth(0.6, 0.95, a) * 0.5;
    o[0] = (84 + dry * 62) * k; o[1] = (122 + dry * 6) * k; o[2] = (50 + dry * 20) * k; o[3] = 0;
  });
};
// 五腳基地磚：一張 2.4 公尺，八塊 30 公分，整片同一種（顏色由頂點色乘上去：紅缸磚、水泥灰、米白…）。
// 以前是紅、米白一塊隔一塊的棋盤，跟外面的紅磚人行道排在一起很亂（使用者 2026-12-28：「有的時候紅磚跟白磚會mix在一起，但不是這樣的」）
export const floorTile = () => {
  const n = noise(), S = 512;
  return bake(S, S, (x, y, o) => {
    const i = x >> 6, j = y >> 6, fx = (x & 63) - 31.5, fy = (y & 63) - 31.5, e = 31.5 - Math.max(Math.abs(fx), Math.abs(fy));
    const r = h2(i, j), a = at(n.a, x * 0.5, y * 0.5), b = at(n.c, x, y);
    const k = (0.88 + r * 0.14 + (b - 0.5) * 0.16 + (h2(x, y) - 0.5) * 0.08 - smooth(0.4, 0.9, a) * 0.26) * (e < 1.4 ? 0.6 : e < 2.6 ? 0.92 : 1);
    o[0] = 184 * k; o[1] = 178 * k; o[2] = 168 * k; o[3] = 0;
  });
};

// ------------------------------------------------------------ 牆、屋頂、門
// 舊灰泥：白底（顏色由頂點色乘上去），一張 3 公尺
export const plaster = () => {
  const n = noise(), S = 512;
  return bake(S, S, (x, y, o) => {
    const a = at(n.a, x * 0.5, y * 0.5), b = at(n.b, x * 0.5 + 60, y * 0.5), s = at(n.b, x * 1.5, y * 0.125 + 30), c = n.c[((y & NM) * N) + (x & NM)];
    let v = 218 - smooth(0.4, 0.9, a) * 34 - smooth(0.6, 1, s) * 24 + (c - 0.5) * 20 + (h2(x, y) - 0.5) * 14;
    const patch = smooth(0.66, 0.69, b);
    v += patch * 9;
    const crack = Math.abs(at(n.a, x * 0.5 + 40, y * 0.5 + 120) - 0.47);
    if (crack < 0.0022 && b > 0.62) v -= 34;
    o[0] = v + 3; o[1] = v; o[2] = v - 8 + patch * 3; o[3] = c * 1.1 + a * 1.6 + patch * 0.7;
  }, { normal: 0.45 });
};
// 陶瓦：一張 2.4 公尺，八排筒瓦、七列；白底可乘色
export const roofTile = () => {
  const n = noise(), S = 512, R = 512 / 7;
  return bake(S, S, (x, y, o) => {
    const i = x >> 6, u = ((x & 63) - 32) / 32, yy = y / R, j = Math.floor(yy), v = yy - j;
    const barrel = Math.sqrt(Math.max(0, 1 - Math.min(1, Math.abs(u) / 0.62) ** 2)), pan = Math.max(0, (Math.abs(u) - 0.62) / 0.38);
    const r = h2(i, j), a = at(n.a, x * 0.5, y * 0.5), c = n.c[((y & NM) * N) + (x & NM)];
    let k = 0.62 + barrel * 0.28 - pan * 0.12 + (r - 0.5) * 0.26 + (c - 0.5) * 0.2 - smooth(0.5, 0.95, a) * 0.34;
    if (v > 0.93) k *= 0.45; else if (v < 0.1) k *= 0.8;
    const m = smooth(0.62, 0.95, a) * 0.2;
    o[0] = 255 * k; o[1] = 255 * k * (1 + m * 0.4); o[2] = 255 * k * (1 + m * 0.3); o[3] = barrel * 9 + v * 5 + c;
  }, { normal: 0.35 });
};
// 鐵捲門：左右兩種（各 512 寬），銹、灰塵、貼紙和噴漆
export const shutter = () => {
  const n = noise(), W = 1024, H = 512, r = seeded(77);
  const NOTE = (g, x, y, w, h, bg, fg, lines, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = 0.86;
    g.fillStyle = bg; g.fillRect(-w / 2, -h / 2, w, h);
    g.strokeStyle = fg; g.lineWidth = 2; g.strokeRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8);
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    lines.forEach((t, i) => { g.font = `900 ${Math.floor((h - 14) / lines.length * 0.82)}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",Arial,sans-serif`; g.fillText(t, 0, (i - (lines.length - 1) / 2) * (h - 14) / lines.length, w - 14); });
    g.restore();
  };
  return bake(W, H, (x, y, o) => {
    const p = (y % 16) / 16, prof = Math.sin(p * Math.PI), a = at(n.a, x * 0.5, y * 0.5), s = at(n.b, x * 1.4, y * 0.1 + 80), c = h2(x, y);
    let v = 150 + prof * 44 + (c - 0.5) * 16 - (a - 0.5) * 46 - smooth(0.45, 0.9, at(n.b, x * 0.6 + 33, y * 0.6)) * 34;
    if ((y % 16) < 2) v *= 0.55;
    const low = smooth(400, 512, y), rust = Math.min(1, smooth(0.55, 0.85, s) * (0.4 + y / 560) + smooth(0.35, 0.7, a) * low + (p < 0.3 ? smooth(0.5, 0.75, a) * 0.6 : 0) + smooth(0.74, 0.8, at(n.b, x * 1.2, y * 1.2)) * 0.7);
    v *= 1 - low * 0.3;
    o[0] = v + (142 * (0.7 + c * 0.4) - v) * rust * 0.8 + 3; o[1] = v + (88 * (0.7 + c * 0.4) - v) * rust * 0.8; o[2] = v + (52 * (0.7 + c * 0.4) - v) * rust * 0.8 - 5;
    if (((x + 2) & 511) < 6) { o[0] *= 0.5; o[1] *= 0.5; o[2] *= 0.5; }
    o[3] = prof * 4;
  }, { normal: 0.8, repeat: false, post: (g) => {
    NOTE(g, 250, 170, 168, 58, '#e9e3d2', '#b3261e', ['DILARANG', 'LETAK KERETA'], -0.02);
    NOTE(g, 120, 262, 62, 34, '#d9b23a', '#22201c', ['招租'], 0.05);
    NOTE(g, 402, 246, 58, 40, '#dfe6ea', '#2a5f9e', ['水電', '通渠'], -0.05);
    NOTE(g, 370, 326, 46, 26, '#e9e3d2', '#b3261e', ['SEWA'], 0.04);
    g.save(); g.translate(512 + 256, 200); g.rotate(-0.03); g.globalAlpha = 0.6; g.fillStyle = '#a8261c'; g.textAlign = 'center';
    g.font = '900 62px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.fillText('請勿停車', 0, 0); g.font = '700 28px Arial,sans-serif'; g.fillText('NO PARKING', 0, 40); g.restore();
    NOTE(g, 512 + 420, 300, 60, 40, '#d9b23a', '#22201c', ['補習', '英 數'], 0.06);
    NOTE(g, 512 + 96, 290, 54, 34, '#e9e3d2', '#1f5d3a', ['搬家'], -0.04);
    // 噴漆、鎖孔
    g.fillStyle = 'rgba(30,28,26,0.8)'; for (const x of [256, 768]) { g.fillRect(x - 14, 430, 28, 12); g.fillStyle = 'rgba(200,190,170,0.9)'; g.fillRect(x - 4, 433, 8, 5); g.fillStyle = 'rgba(30,28,26,0.8)'; }
    for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(235,228,210,${0.1 + r() * 0.2})`; g.fillRect(r() * W, 120 + r() * 300, 8 + r() * 26, 5 + r() * 14); }
  } });
};
// 木百葉窗扇（白底可乘色）、有人住的暗窗、鐵窗花、伸縮鐵門、樹葉：畫在一張小圖集裡（上色靠頂點色）
// 格子：0 百葉扇  1 窗玻璃（窗簾）  2 鋁窗  3 伸縮鐵門（透空）  4 樹叢（透空）  5 開花的樹叢（透空）  6 鐵窗花（透空）  7 通風磚  8 木箱  9 紙箱  10 木櫃台  11 塑膠籃  12 松樹的一團針葉（透空）  13 竹葉（透空，往下垂）  14 棕竹的扇形葉（透空，葉柄在下面中間）
export const PARTS = { LOUVRE: 0, GLASS: 1, ALU: 2, GATE: 3, SHRUB: 4, FLOWER: 5, CAGE: 6, VENT: 7, CRATE: 8, CARTON: 9, PANEL: 10, BASKET: 11, PINE: 12, BAMBOO: 13, FAN: 14, FROND: 15 };
export const partUV = (i) => { const x = i % 4, y = i >> 2, p = (i === 4 || i === 5 ? 9 : 1.5) / 256; return [(x + p) / 4, 1 - (y + 1 - p) / 4, (x + 1 - p) / 4, 1 - (y + p) / 4]; };
export const parts = () => {
  const r = seeded(5), c = newCanvas(1024, 1024), g = c.getContext('2d');
  const cell = (i, fn) => { g.save(); g.translate((i % 4) * 256, (i >> 2) * 256); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); fn(); g.restore(); };
  cell(0, () => {
    g.fillStyle = '#e8e6df'; g.fillRect(0, 0, 256, 256);
    for (const [y0, y1] of [[18, 118], [136, 238]]) for (let y = y0; y < y1; y += 10) {
      const gr = g.createLinearGradient(0, y, 0, y + 10); gr.addColorStop(0, '#f6f4ec'); gr.addColorStop(0.55, '#b5b2a8'); gr.addColorStop(0.75, '#3a3936'); gr.addColorStop(1, '#6a6862');
      g.fillStyle = gr; g.fillRect(34, y, 188, 10);
    }
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(34, 14, 188, 5); g.fillRect(34, 132, 188, 5); g.fillRect(30, 14, 4, 226); g.fillRect(0, 0, 5, 256); g.fillRect(251, 0, 5, 256);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(60,50,40,${r() * 0.22})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 5, 10 + r() * 50); }
  });
  const room = (cur) => {
    const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0d1114'); gr.addColorStop(1, '#2a2c2b'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = cur; for (const [a, w] of [[0, 70], [192, 64]]) { for (let x = 0; x < w; x += 10) { g.globalAlpha = 0.5 + (x % 20) * 0.02; g.fillRect(a + x, 0, 8, 256); } } g.globalAlpha = 1;
  };
  cell(1, () => {
    room('#6f6552'); g.fillStyle = '#d8d2c2';
    for (const x of [0, 122, 244]) g.fillRect(x, 0, 12, 256); for (const y of [0, 80, 162, 246]) g.fillRect(0, y, 256, 9);
  });
  cell(2, () => {
    room('#5d6a70'); const gl = g.createLinearGradient(0, 0, 256, 256); gl.addColorStop(0, 'rgba(150,190,210,0.4)'); gl.addColorStop(0.5, 'rgba(120,160,180,0.05)'); gl.addColorStop(1, 'rgba(150,190,210,0.25)'); g.fillStyle = gl; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#aeb4b6'; for (const x of [0, 82, 166, 248]) g.fillRect(x, 0, 8, 256); for (const y of [0, 70, 247]) g.fillRect(0, y, 256, 8);
  });
  cell(3, () => {
    g.strokeStyle = '#6d675c'; g.lineWidth = 7; for (let x = 8; x < 256; x += 32) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    g.lineWidth = 5; g.strokeStyle = '#857d6e'; for (let y = -32; y < 256; y += 64) for (let x = 8; x < 250; x += 32) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 32, y + 32); g.lineTo(x, y + 64); g.stroke(); }
    g.fillStyle = '#5a5449'; g.fillRect(0, 0, 256, 10); g.fillRect(0, 246, 256, 10);
  });
  const shrub = (flower) => {
    for (let i = 0; i < 260; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * 106, x = 128 + Math.cos(a) * d * 1.05, y = 150 + Math.sin(a) * d * 0.9, top = 1 - (y - 40) / 220, l = 24 + top * 34 + r() * 16;
      g.save(); g.translate(x, y); g.rotate(Math.atan2(y - 200, x - 128) + (r() - 0.5));
      g.fillStyle = `rgb(${l * 0.9 + 14},${l * 1.55 + 26},${l * 0.5 + 12})`; g.beginPath(); g.ellipse(0, 0, 19, 7, 0, 0, 7); g.fill();
      g.strokeStyle = 'rgba(190,210,140,0.28)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(-16, 0); g.lineTo(16, 0); g.stroke(); g.restore();
    }
    if (flower) for (let i = 0; i < 54; i++) {
      const a = r() * 6.28, d = Math.sqrt(r()) * 96, x = 128 + Math.cos(a) * d, y = 120 + Math.sin(a) * d * 0.75;
      for (let k = 0; k < 4; k++) { g.fillStyle = ['#b3265f', '#cf3f7c', '#d9648f'][Math.floor(r() * 3)]; g.beginPath(); g.ellipse(x + (r() - 0.5) * 13, y + (r() - 0.5) * 13, 6, 4.4, r() * 3, 0, 7); g.fill(); }
    }
  };
  cell(4, () => shrub(false)); cell(5, () => shrub(true));
  cell(6, () => {
    g.strokeStyle = '#c4c0b4'; g.lineWidth = 6; for (let x = 4; x <= 256; x += 31) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 256); g.stroke(); }
    for (const y of [4, 64, 128, 192, 252]) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke(); }
    for (let x = 35; x < 256; x += 62) for (const y of [96, 160]) { g.beginPath(); g.arc(x, y, 15, 0, 7); g.stroke(); }
  });
  cell(7, () => {
    g.fillStyle = '#d9d5c8'; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = '#2a2723'; g.beginPath(); g.arc(x * 64 + 32, y * 64 + 32, 22, 0, 7); g.fill(); g.fillStyle = '#d9d5c8'; g.fillRect(x * 64 + 29, y * 64 + 8, 6, 48); g.fillRect(x * 64 + 8, y * 64 + 29, 48, 6); }
  });
  // 木紋：一條一條的板子，每條深淺不同，帶木節和釘孔
  const grain = (x, y, w, h, base, vert) => {
    const k = 0.78 + r() * 0.4, [R, G, B] = base; g.fillStyle = `rgb(${R * k | 0},${G * k | 0},${B * k | 0})`; g.fillRect(x, y, w, h);
    for (let i = 0; i < (vert ? w : h) * 1.1; i++) { const d = r() > 0.4, a = r() * 0.24; g.fillStyle = d ? `rgba(40,24,12,${a})` : `rgba(240,214,170,${a * 0.5})`; if (vert) { const l = h * (0.3 + r() * 0.7); g.fillRect(x + r() * w, y + r() * (h - l), 1 + r(), l); } else { const l = w * (0.3 + r() * 0.7); g.fillRect(x + r() * (w - l), y + r() * h, l, 1 + r()); } }
    if (r() > 0.5) { const nx = x + w * r(), ny = y + h * r(); g.fillStyle = 'rgba(42,24,12,0.6)'; g.beginPath(); g.ellipse(nx, ny, 5, 3.4, 0, 0, 7); g.fill(); }
    g.fillStyle = 'rgba(16,10,6,0.75)'; if (vert) g.fillRect(x + w - 2, y, 2, h); else g.fillRect(x, y + h - 2, w, 2);
  };
  cell(8, () => {
    g.fillStyle = '#1a120b'; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5; i++) grain(0, i * 51 + 3, 256, 44, [168, 126, 80], false);
    for (const x of [4, 222]) { g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x + 30, 0, 5, 256); grain(x, 0, 30, 256, [150, 108, 66], true); g.fillStyle = '#4a4038'; for (let i = 0; i < 5; i++) { g.fillRect(x + 8, i * 51 + 14, 4, 4); g.fillRect(x + 19, i * 51 + 30, 4, 4); } }
    g.save(); g.translate(128, 132); g.rotate(-0.04); g.fillStyle = 'rgba(40,22,14,0.62)'; g.font = '900 40px Arial'; g.textAlign = 'center'; g.fillText('SARAWAK', 0, 4, 170); g.font = '700 22px Arial'; g.fillText('No. 27', 0, 32); g.restore();
  });
  cell(9, () => {
    g.fillStyle = '#a9835a'; g.fillRect(0, 0, 256, 256); for (let y = 0; y < 256; y += 5) { g.fillStyle = `rgba(70,44,22,${0.04 + r() * 0.08})`; g.fillRect(0, y, 256, 2); }
    for (let i = 0; i < 240; i++) { g.fillStyle = `rgba(${r() > 0.5 ? '60,38,20' : '220,190,150'},${r() * 0.13})`; g.fillRect(r() * 256, r() * 256, 4 + r() * 30, 2 + r() * 10); }
    g.fillStyle = 'rgba(214,190,140,0.75)'; g.fillRect(0, 108, 256, 34); g.fillStyle = 'rgba(255,240,210,0.25)'; g.fillRect(0, 108, 256, 4);
    g.fillStyle = 'rgba(50,30,18,0.72)'; g.fillRect(24, 26, 88, 10); g.fillRect(24, 44, 60, 7); g.fillRect(24, 58, 72, 7); g.font = '900 40px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif'; g.fillText('小心輕放', 34, 208, 190);
    const e = g.createLinearGradient(0, 190, 0, 256); e.addColorStop(0, 'rgba(30,20,10,0)'); e.addColorStop(1, 'rgba(30,20,10,0.5)'); g.fillStyle = e; g.fillRect(0, 190, 256, 66); g.strokeStyle = 'rgba(40,24,12,0.7)'; g.lineWidth = 5; g.strokeRect(0, 0, 256, 256);
  });
  cell(10, () => {
    for (let i = 0; i < 6; i++) grain(i * 43, 0, 43, 256, [132, 92, 60], true); grain(0, 0, 256, 26, [150, 106, 70], false); grain(0, 226, 256, 30, [96, 66, 44], false);
    for (const x of [22, 140]) { g.strokeStyle = 'rgba(14,8,4,0.7)'; g.lineWidth = 6; g.strokeRect(x, 44, 94, 160); g.strokeStyle = 'rgba(240,206,160,0.22)'; g.lineWidth = 2; g.strokeRect(x + 5, 49, 84, 150); }
    const e = g.createLinearGradient(0, 120, 0, 256); e.addColorStop(0, 'rgba(20,14,8,0)'); e.addColorStop(1, 'rgba(20,14,8,0.6)'); g.fillStyle = e; g.fillRect(0, 120, 256, 136);
  });
  cell(11, () => {
    g.fillStyle = '#e2e2de'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#1b1a18'; for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) g.fillRect(18 + x * 25, 62 + y * 34, 16, 24);
    g.fillRect(84, 18, 88, 24); g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 6; g.strokeRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, 4, 256, 5); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, 48, 256, 6);
    for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(50,40,30,${r() * 0.25})`; g.fillRect(r() * 256, r() * 256, 3 + r() * 14, 2 + r() * 8); }
  });
  const q = seeded(77); // 另外一組亂數：前面那些格子畫出來的樣子才不會變
  cell(12, () => { // 一團長針葉：從中間往四面放射，上面多、下面少
    g.lineCap = 'round';
    for (let i = 0; i < 560; i++) {
      const a = -Math.PI / 2 + (q() + q() + q() - 1.5) * 2.3, r0 = q() * 42, L = 48 + 62 * q(), s = 0.5 + 0.75 * q(), x = 128 + Math.cos(a + (q() - 0.5)) * r0, y = 150 + Math.sin(a + (q() - 0.5)) * r0 * 0.8, b = a + (q() - 0.5) * 0.5;
      g.strokeStyle = `rgb(${78 * s + 20 | 0},${100 * s + 24 | 0},${48 * s + 14 | 0})`; g.lineWidth = 1.9 + q() * 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(b) * L * 0.6, y + Math.sin(b) * L * 0.6, x + Math.cos(b) * L, y + Math.sin(b) * L + 7); g.stroke();
    }
  });
  cell(13, () => {
    g.lineCap = 'round';
    for (let b = 0; b < 6; b++) { const a = 0.5 + b * 0.42, X = 128 + Math.cos(a) * 100, Y = 20 + Math.sin(a) * 190; g.strokeStyle = '#8f8a45'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(128, 6); g.quadraticCurveTo((128 + X) / 2, 30, X, Y); g.stroke(); }
    for (let i = 0; i < 150; i++) {
      const b = i % 6, a = 0.5 + b * 0.42, t = 0.2 + 0.8 * q(), X = 128 + Math.cos(a) * 100 * t, Y = 8 + (Math.sin(a) * 190 + 12) * t * (0.55 + 0.45 * t), s = 0.7 + q() * 0.55;
      g.save(); g.translate(X, Y); g.rotate(Math.PI / 2 + (q() - 0.5) * 1.9 - Math.cos(a) * 0.5); g.fillStyle = `rgb(${108 * s | 0},${142 * s | 0},${52 * s | 0})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(16, -7, 40 + 14 * q(), 0); g.quadraticCurveTo(16, 7, 0, 0); g.fill(); g.restore();
    }
  });
  cell(14, () => {
    g.strokeStyle = '#6f8a3c'; g.lineWidth = 6; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 150); g.stroke();
    for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.42, L = 138 - Math.abs(i - 4) * 7, s = 0.75 + 0.4 * q(); g.save(); g.translate(128, 152); g.rotate(a); g.fillStyle = `rgb(${70 * s | 0},${124 * s | 0},${44 * s | 0})`; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(L * 0.5, -17, L, -4); g.lineTo(L, 4); g.quadraticCurveTo(L * 0.5, 17, 0, 0); g.fill(); g.strokeStyle = 'rgba(200,220,140,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(8, 0); g.lineTo(L * 0.9, 0); g.stroke(); g.restore(); }
  });
  // 15 羽狀葉（紅柄椰子）：葉柄從下面中間往上，兩邊一排一排細長的小葉
  cell(15, () => {
    g.strokeStyle = '#8f9a44'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, 256); g.lineTo(128, 14); g.stroke(); g.lineCap = 'round';
    for (let i = 0; i < 21; i++) for (const s of [-1, 1]) { const y = 244 - i * 11, L = 112 * Math.sin(Math.PI * Math.min(1, 0.2 + i / 21 * 0.86)) + 8, k = 0.62 + 0.45 * r(); g.strokeStyle = `rgb(${88 * k | 0},${140 * k | 0},${50 * k | 0})`; g.lineWidth = 5; g.beginPath(); g.moveTo(128, y); g.quadraticCurveTo(128 + s * L * 0.55, y - 16, 128 + s * L, y - 4 + 12 * r()); g.stroke(); }
  });
  return toTexture(c, true, false);
};

// ------------------------------------------------------------ 地面貼片（人孔蓋、水溝蓋、導盲磚、油漬、陰影）
// 0 圓人孔蓋  1 方孔蓋  2 水溝柵  3 導盲磚
export const decalUV = (i) => { const p = 1 / 128; return [(i + p) / 4, p, (i + 1 - p) / 4, 1 - p]; };
export const decals = () => {
  const c = newCanvas(1024, 256), g = c.getContext('2d'), r = seeded(9);
  const cell = (i, fn) => { g.save(); g.translate(i * 256, 0); g.beginPath(); g.rect(0, 0, 256, 256); g.clip(); fn(); g.restore(); };
  const speck = (n, a) => { for (let i = 0; i < n; i++) { const v = r() > 0.5 ? 255 : 0; g.fillStyle = `rgba(${v},${v},${v},${r() * a})`; g.fillRect(r() * 256, r() * 256, 2 + r() * 4, 2 + r() * 3); } };
  cell(0, () => {
    g.fillStyle = '#7d776c'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#2a2826'; g.beginPath(); g.arc(128, 128, 116, 0, 7); g.fill(); g.fillStyle = '#565049'; g.beginPath(); g.arc(128, 128, 109, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(128, 128, 98, 0, 7); g.clip(); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.fillStyle = (x + y) & 1 ? '#6b645a' : '#3d3934'; g.fillRect(x * 16 + 3, y * 16 + 3, 10, 10); } g.restore();
    g.fillStyle = '#5d574e'; g.fillRect(70, 104, 116, 48); g.fillStyle = '#2f2c29'; g.font = '900 36px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('AIR', 128, 130); speck(300, 0.14);
  });
  cell(1, () => {
    g.fillStyle = '#8b857a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#2e2b27'; g.lineWidth = 6; g.strokeRect(10, 10, 236, 236); g.strokeStyle = '#5a554c'; g.lineWidth = 8; g.strokeRect(18, 18, 220, 220);
    g.fillStyle = '#35312c'; for (const y of [60, 196]) g.fillRect(112, y - 6, 32, 12); speck(500, 0.16);
  });
  cell(2, () => {
    g.fillStyle = '#8f897d'; g.fillRect(0, 0, 256, 256); speck(300, 0.14); g.fillStyle = '#3c3833'; g.fillRect(0, 0, 4, 256); g.fillRect(252, 0, 4, 256);
    g.fillStyle = '#4a453e'; g.fillRect(24, 40, 208, 176); g.fillStyle = '#12110f'; for (let x = 34; x < 226; x += 20) g.fillRect(x, 50, 11, 156);
  });
  cell(3, () => {
    g.fillStyle = '#a8842a'; g.fillRect(0, 0, 256, 256);
    for (let k = 0; k < 2; k++) for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 64 + 32, Y = y * 64 + 32; if (!k) { g.fillStyle = 'rgba(50,34,6,0.55)'; g.beginPath(); g.arc(X + 3, Y + 4, 19, 0, 7); g.fill(); } else { g.fillStyle = '#c9a23c'; g.beginPath(); g.arc(X, Y, 17, 0, 7); g.fill(); } }
    g.strokeStyle = 'rgba(40,30,12,0.6)'; g.lineWidth = 4; g.strokeRect(0, 0, 256, 256); speck(800, 0.16);
  });
  return toTexture(c, true, false);
};
// 乘上去的暗處：左半是柔邊陰影（車底、花盆底），右半是一塊塊油漬水漬
export const shade = () => {
  const n = noise();
  return bake(256, 128, (x, y, o) => {
    let v;
    if (x < 128) { const u = Math.abs(x - 63.5) / 64, w = Math.abs(y - 63.5) / 64, d = Math.max(0, 1 - Math.pow(u, 2.6)) * Math.max(0, 1 - Math.pow(w, 2.6)); v = 255 - 178 * smooth(0, 0.85, d); }
    else { const d = 1 - Math.hypot(x - 191.5, y - 63.5) / 62, a = at(n.a, x * 2, y * 2); v = 255 - 62 * smooth(0.42, 0.95, d * 0.75 + a * 0.55) * smooth(0, 0.2, d); }
    o[0] = v; o[1] = v; o[2] = v; o[3] = 0;
  }, { repeat: false }).map;
};
// 水面波紋的法線
export const ripple = () => {
  const n = noise(), H = new Float32Array(N * N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) H[y * N + x] = at(n.b, x, y * 2) * 5 + n.c[y * N + x] * 1.2;
  return normalMap(H, N, N, 0.5, true);
};

// ------------------------------------------------------------ 大尺度的髒污：用世界座標再乘一層變化
// 同一張貼圖鋪滿整座城也看不出重複；牆腳發黑、雨水直流的痕跡也在這裡做，所有的牆都吃得到。
let macroTex = null;
const macro = () => {
  if (macroTex) return macroTex;
  const n = noise(), c = newCanvas(N, N), g = c.getContext('2d'), im = g.createImageData(N, N);
  for (let i = 0; i < N * N; i++) { im.data[i * 4] = n.a[i] * 255; im.data[i * 4 + 1] = n.b[i] * 255; im.data[i * 4 + 2] = n.c[i] * 255; im.data[i * 4 + 3] = 255; }
  g.putImageData(im, 0, 0);
  macroTex = toTexture(c, false);
  macroTex.anisotropy = 1;
  return macroTex;
};
// 取樣次數是手機的主要負擔，所以每種最多三次，一次取三個頻率（r 粗、g 中、b 細）
const CHUNK = {
  wall: `vec3 m1 = texture2D(kMacro, kUv / 4.7 + 0.37).rgb, m2 = texture2D(kMacro, kUv / 0.56).rgb;
    float mS = texture2D(kMacro, vec2(kUv.x / 2.3, kUv.y / 31.0)).g, mB = m1.g;
    float kD = smoothstep(0.35, 0.95, m1.r) * 0.24 + smoothstep(0.55, 0.95, mS) * 0.24 + (mB - 0.5) * 0.10;
    float kBase = (1.0 - smoothstep(0.0, 1.5, kPos.y + (mB - 0.5) * 1.3)) * step(-0.05, kPos.y);
    diffuseColor.rgb *= mix(vec3(1.0), vec3(0.50, 0.46, 0.40), clamp(kD + kBase * 0.75, 0.0, 1.0) * kAmt);
    diffuseColor.rgb *= 0.82 + m2.b * 0.24 + m1.b * 0.14; kR = (m2.g - 0.5) * 0.25;`,
  prop: `vec3 m1 = texture2D(kMacro, kUv / 0.55).rgb; float mS = texture2D(kMacro, vec2(kUv.x / 0.9, kUv.y / 7.0)).g, mB = texture2D(kMacro, kUv / 1.7).g;
    float kD = smoothstep(0.42, 0.85, mS) * 0.5 + smoothstep(0.5, 0.9, mB) * 0.35;
    diffuseColor.rgb *= 0.72 + m1.b * 0.40 + m1.g * 0.14;
    diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.52, 0.45, 0.36), kD * kAmt);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.34, 0.31, 0.27), smoothstep(0.62, 0.84, m1.b * 0.5 + mB * 0.55) * 0.22 * kAmt);
    kR = (mB - 0.4) * 0.5;`,
  card: `if (abs(dot(normalize(cross(dFdx(kPos), dFdy(kPos))), normalize(cameraPosition - kPos))) < 0.3) discard;
    diffuseColor.rgb *= 0.8 + texture2D(kMacro, kPos.xz / 1.1).b * 0.5;`,
  car: `float mB = texture2D(kMacro, kPos.xz / 1.9).g;
    float kL = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.26, 0.20), (1.0 - smoothstep(0.1, 0.75, kPos.y + mB * 0.3)) * 0.22 + smoothstep(0.55, 0.9, mB) * 0.06);
    diffuseColor.rgb *= 0.84;
    if (kAmt > 0.5 && kPos.y > 0.75 && kL < 0.16) { kR = -0.4; diffuseColor.rgb *= 0.55; }`,
  ground: `vec3 m1 = texture2D(kMacro, kPos.xz / 33.0).rgb, m2 = texture2D(kMacro, kPos.xz / 5.3 + 0.21).rgb;
    diffuseColor.rgb *= 1.0 + ((m1.r - 0.5) * 0.42 + (m1.g - 0.5) * 0.24 + (m2.g - 0.5) * 0.12 - smoothstep(0.62, 0.9, m2.r * 0.6 + m1.g * 0.5) * 0.24) * kAmt;`,
  leaf: `vec3 kB = kN * kN; vec3 t1 = texture2D(kMacro, kPos.zy / 5.0).rgb * kB.x + texture2D(kMacro, kPos.xz / 5.0).rgb * kB.y + texture2D(kMacro, kPos.xy / 5.0).rgb * kB.z;
    vec3 t2 = texture2D(kMacro, kPos.zy / 1.9 + 0.3).rgb * kB.x + texture2D(kMacro, kPos.xz / 1.9 + 0.3).rgb * kB.y + texture2D(kMacro, kPos.xy / 1.9 + 0.3).rgb * kB.z;
    float mA = t1.b, mB = t1.g, mC = t2.b;
    float kE = abs(dot(normalize(vNormal), normalize(vViewPosition)));
    if (kE < 0.42 && mA * 0.6 + mC * 0.5 > 0.32 + kE) discard;
    diffuseColor.rgb *= 0.12 + mA * 0.75 + mC * 0.55 + (mB - 0.5) * 0.7; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.25, 1.12, 0.6), smoothstep(0.5, 0.8, mB) * 0.5);`,
  paint: `float mA = texture2D(kMacro, kPos.xz / 1.3).b * 0.6 + texture2D(kMacro, kPos.xz / 4.1).g * 0.5;
    if (mA > 0.70) discard;
    diffuseColor.rgb *= 1.0 - smoothstep(0.35, 0.70, mA) * 0.45;`,
};
const NRM = `vec3 kN = abs(normalize(cross(dFdx(kPos), dFdy(kPos))));
        vec2 kUv = kN.y > 0.7 ? kPos.xz : vec2(kN.x > kN.z ? kPos.z : kPos.x, kPos.y);`;
export function weather(m, kind = 'wall', amount = 1) {
  m.userData.weather = [kind, amount]; // 打包材質用（js/pack.js）
  m.onBeforeCompile = (s) => {
    s.uniforms.kMacro = { value: macro() };
    s.uniforms.kAmt = { value: amount };
    // 樹叢是雙面的薄片：背面不要把法線翻過去，不然一片亮一片黑
    if (kind === 'card') s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', 'normal = normalize(vNormal);').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor = vec3(0.0); material.specularF90 = 0.0;'); // 葉子不要反光
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 kPos;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      vec4 kW = vec4(transformed, 1.0);
      #ifdef USE_INSTANCING
      kW = instanceMatrix * kW;
      #endif
      kPos = (modelMatrix * kW).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 kPos;\nuniform sampler2D kMacro;\nuniform float kAmt;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      { ${kind === 'wall' || kind === 'prop' || kind === 'leaf' ? NRM : ''}
        ${CHUNK[kind]} }`)
      .replace('void main() {', 'float kR = 0.0;\nvoid main() {')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + kR, 0.05, 1.0);');
  };
  m.customProgramCacheKey = () => 'weather-' + kind;
  return m;
}
