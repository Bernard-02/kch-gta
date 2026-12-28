// 海唇街 #3033：第三排東半、到 Wayang 街口的十二間（3-21～3-32）。使用者 2026-12-28：「它旁邊的店家，可以用Google map一個個幫我看過並還原」。
// 尺寸、顏色、招牌照 Google 街景 2024-09（筆記 /home/claude/refs/v35/NOTES_MB.md 的 A 段、照片 mb_*.jpg，只當參考）。零件在 bazaar_kit.js。
import { bazaar, C, WHITE, paint, shade, panel, cyl, disc, fan, rod, Frame } from './bazaar_kit.js';
import { lathe } from '../lmkit.js';

export default function build(site, kit) {
  const B = bazaar(site, kit, [[-180.12, -156.25], [-160.0, -164.6], [-144.2, -174.1], [-133.7, -186.3]], { dep: 14, seed: 11 });
  // 筆記的 s：96.8（隔壁 Kim Yong）～150.0（Peanuts Anchovies 的東牆）。外框到 153.1，平均放寬 5.8%，最後一間才會剛好收在街角、不留空隙
  const KS = B.len / (150.0 - 96.8), shop = (a, b, spec, more) => B.shop((a - 96.8) * KS, (b - 96.8) * KS, spec, more);
  const P = (h, k = 1.3) => paint(h, k), GREY = C('#d5d7d3'), PIPE = C('#c9cbc6'), LEAF = C('#5f8a3a');

  // ================================================================ 這一排自己的小零件
  // 貼在牆上的方柱（店和店的交界），上面有柱頭
  const pil = (T, x0, x1, y0, y1, c, d = 0.07) => { T.bx(T.W, x0, x1, y0, y1, 0, d, c, 'flrt'); T.bx(T.nw, x0 - 0.05, x1 + 0.05, y1 - 0.3, y1 - 0.18, 0, d + 0.06, c, 'flrtd'); T.bx(T.nw, x0 - 0.08, x1 + 0.08, y1 - 0.12, y1, 0, d + 0.1, c, 'flrtd'); };
  // 一叢葉子（爬藤、牆頭的小樹、屋瓦上的草）：撒在 x0～x1 × y0～y1 × z0～z1
  const leaves = (T, x0, x1, y0, y1, z0, z1, n, s = 0.2, c = LEAF) => { const r = T.rnd; for (let i = 0; i < n; i++) { const x = x0 + (x1 - x0) * r(), y = y0 + (y1 - y0) * r(), z = z0 + (z1 - z0) * r(), t = r() * 6.28, l = s * (0.7 + 0.6 * r()), a = Math.cos(t) * l, b = Math.sin(t) * l; fan(T.na, [T.G.p(x - b * 0.4, y + a * 0.4, z), T.G.p(x + a, y + b, z + 0.06), T.G.p(x + b * 0.4, y - a * 0.4, z + 0.03)], c, 0.6 + 0.7 * r()); } };
  const tree = (T, x, y, z, h) => { const g = T.G; rod(T.nq, g.p(x, y, z), g.p(x + 0.1, y + h * 0.6, z + 0.1), 0.03, 0.02, C('#6b5a42'), { seg: 3 }); for (const [a, b] of [[-0.5, 0.75], [0.55, 0.85], [0.05, 1]]) rod(T.nq, g.p(x + 0.05, y + h * 0.35, z), g.p(x + a * h * 0.6, y + h * b * 0.85, z + 0.15), 0.018, 0.01, C('#6b5a42'), { seg: 3 }); leaves(T, x - h * 0.55, x + h * 0.6, y + h * 0.35, y + h, z - 0.4, z + 0.45, Math.round(120 * h), 0.14, C('#6a9440')); };
  const wire = (T, x0, y0, x1, y1, sag = 0.12, z = 0.1) => { let p = T.G.p(x0, y0, z); for (let i = 1; i <= 3; i++) { const u = i / 3, q = T.G.p(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - sag * Math.sin(Math.PI * u), z); rod(T.nq, p, q, 0.012, 0.012, C('#222426'), { seg: 3 }); p = q; } };
  // 線腳上、窗台下發黑的霉斑：一排高低不齊的小塊
  const mold = (T, x0, x1, y, h, z = 0.02, k = 1) => { let x = x0; while (x < x1) { const g = Math.min(x1 - x, 0.08 + 0.22 * T.rnd()); if (T.rnd() < 0.78) panel(T.nw, T.G, x, x + g, y - h * (0.25 + 0.75 * T.rnd()), y, z, null, C('#77756b'), k * (0.7 + 0.75 * T.rnd())); x += g; } };
  // 側著掛的冷氣（風扇朝旁邊，從正面看是窄窄一條）
  const acSide = (T, x, y) => { T.bx(T.nq, x, x + 0.3, y, y + 0.58, 0.1, 0.9, C('#cfcfc6'), 'flrtd', 0.95); for (let i = 0; i < 5; i++) T.bx(T.nq, x + 0.03, x + 0.27, y + 0.08 + i * 0.1, y + 0.12 + i * 0.1, 0.9, 0.91, C('#5b5f60'), 'f'); T.bx(T.nq, x, x + 0.3, y - 0.05, y, 0, 0.9, C('#7d7a74'), 'fd'); };
  // 牆上淺浮雕的花（花瓣一圈）
  const floral = (T, x, y, r, c, m = 7) => { for (let i = 0; i < m; i++) { const t = 6.283 * i / m, a = Math.cos(t), b = Math.sin(t) * 0.7, k = 0.32 * r; fan(T.nw, [T.G.p(x + a * r * 0.25, y + b * r * 0.25, 0.02), T.G.p(x + a * r * 0.65 + b * k, y + b * r * 0.65 - a * k * 0.7, 0.035), T.G.p(x + a * r, y + b * r, 0.02), T.G.p(x + a * r * 0.65 - b * k, y + b * r * 0.65 + a * k * 0.7, 0.012)], c, i % 2 ? 0.86 : 0.97); } };
  // 直接寫在牆上的字：把字拆成一條一條的小長方形（不用底板，牆色不會有色差）
  const strokes = (T, s, x0, x1, y0, y1, c, z = 0.016) => {
    const n = s.length, R = 30, cv = document.createElement('canvas'); cv.width = R * n; cv.height = R; const g = cv.getContext('2d', { willReadFrequently: true }); g.font = `900 ${R * 0.94}px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...s].forEach((q, i) => g.fillText(q, R * (i + 0.5), R * 0.53));
    const d = g.getImageData(0, 0, R * n, R).data, W = R * n, on = (i, j) => i < W && j < R && d[(j * W + i) * 4 + 3] > 105 && !used[j * W + i], used = new Uint8Array(W * R), cw = (y1 - y0) / R, gap = (x1 - x0 - (y1 - y0)) / Math.max(1, n - 1), X = (i, e) => { const k = Math.min(n - 1, Math.floor((i - e) / R)); return x0 + gap * k + (i - R * k) * cw; };
    for (let j = 0; j < R; j++) for (let i = 0; i < W; i++) { if (!on(i, j)) continue; const lim = (Math.floor(i / R) + 1) * R; let a = i; while (a < lim && on(a, j)) a++; let b = j + 1; for (; b < R; b++) { let ok = true; for (let k = i; k < a && ok; k++) ok = on(k, b); if (!ok) break; } for (let v = j; v < b; v++) for (let k = i; k < a; k++) used[v * W + k] = 1; panel(T.nq, T.G, X(i, 0), X(a, 1), y1 - b * cw, y1 - j * cw, z, null, c); }
  };
  // 小格窗的粗直框（每 n 格一條），蓋在 T.win 的 grid 上面
  const mull = (T, x0, x1, y0, y1, n, c, w = 0.09, z = -0.07) => { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; T.bx(T.Q, Math.max(x0, x - w / 2), Math.min(x1, x + w / 2), y0, y1, -0.1, z, c, 'flr', 1); } for (const y of [y0, y1 - w]) T.bx(T.Q, x0, x1, y, y + w, -0.1, z, c, 'ftd', 1); };

  // ================================================================ 3-21 深灰樓：女兒牆兩端往下弧、白框大窗、青綠帆布捲
  { const g = P('#4b5a66', 1.08), gd = shade(g, 0.72), wt = C('#e8ebea');
    shop(96.8, 101.5, { h: 7.3, col: g, yb: 3.3, yl: 3.55, trim: shade(g, 1.05), side: shade(g, 0.95), roof: { k: 'zinc', col: C('#aab4b6'), rise: 1.35, over: -0.26 }, floor: C('#a8684c'),
      wins: [{ k: 'grid', x0: 1.12, x1: 4.05, y0: 4.7, y1: 6.1, n: 4, m: 1, fr: wt, gl: C('#2c3438'), t: 0.06 }],
      front: [{ k: 'gate', x0: 0.75, x1: 4.6, y1: 2.95, col: C('#a87c62'), n: 5 }] }, (T) => {
      const w = T.w, G = T.G; panel(T.Q, G, 1.12, 4.05, 5.56, 5.62, -0.075, null, wt);
      // 女兒牆：中間平、兩頭一個 S 形往下
      { const prof = [[0, 0.06], [0.42, 0.06], [0.6, 0.12], [0.78, 0.27], [0.96, 0.38], [1.2, 0.42]], L = [...prof, ...prof.map(([x, y]) => [w - x, y]).reverse()], y = 7.3;
        for (let i = 0; i < L.length - 1; i++) { const [xa, ya] = L[i], [xb, yb] = L[i + 1]; fan(T.W, [G.p(xa, y, 0), G.p(xb, y, 0), G.p(xb, y + yb, 0), G.p(xa, y + ya, 0)], g, 1); fan(T.W, [G.p(xb, y - 0.3, -0.2), G.p(xa, y - 0.3, -0.2), G.p(xa, y + ya, -0.2), G.p(xb, y + yb, -0.2)], g, 0.75); fan(T.W, [G.p(xa, y + ya, 0.04), G.p(xb, y + yb, 0.04), G.p(xb, y + yb, -0.2), G.p(xa, y + ya, -0.2)], g, 1.12); fan(T.W, [G.p(xa, y + ya - 0.07, 0.04), G.p(xb, y + yb - 0.07, 0.04), G.p(xb, y + yb, 0.04), G.p(xa, y + ya, 0.04)], g, 1.05); }
        for (const x of [0, w]) fan(T.W, x ? [G.p(x, y, 0), G.p(x, y, -0.2), G.p(x, y + 0.06, -0.2), G.p(x, y + 0.06, 0)] : [G.p(x, y, -0.2), G.p(x, y, 0), G.p(x, y + 0.06, 0), G.p(x, y + 0.06, -0.2)], g, 0.9); }
      pil(T, 0, 0.42, 3.55, 7.28, shade(g, 0.94), 0.06);
      T.bx(T.Q, 0.9, 4.32, 6.18, 6.28, 0, 0.32, gd, 'flrtd'); T.bx(T.Q, 4.22, 4.32, 4.55, 6.18, 0, 0.28, gd, 'flr'); T.bx(T.Q, 0.9, 0.98, 4.55, 6.18, 0, 0.12, gd, 'flr');
      T.ledge(4.42, 4.54, 0.1, shade(g, 0.9), 0.42, w); T.ledge(3.48, 3.6, 0.07, shade(g, 0.86), 0.42, w);
      T.bx(T.A, 0.78, 4.62, 2.86, 3.3, -0.12, 0.05, C('#1f9a86'), 'flrtd'); for (const y of [2.98, 3.12]) T.bx(T.nq, 0.78, 4.62, y, y + 0.03, 0.05, 0.065, C('#15786a'), 'ftd'); T.pipe(w - 0.08, 3.0, 7.2, shade(g, 1.35));
      wire(T, 0.5, 3.45, w, 3.42, 0.1); T.bin(4.1); T.plant(4.72, 0.45, 1.7);
    }); }

  // ================================================================ 3-22 奶油小樓：四扇弧頂小格窗、三台冷氣、兩支旗、黑階梯
  { const c = P('#e9dfc0', 1.35), wt = C('#f2f2ee');
    shop(101.5, 105.1, { h: 7.0, col: c, yb: 2.95, yl: 3.2, pier: P('#e6dcc0', 1.3), roof: { col: C('#8c7a68'), rise: 1.5, over: 0.5, fas: C('#8d8b84') }, inner: P('#5d6a78', 1.0), floor: C('#3b3a3a'),
      wins: [{ k: 'grid', x0: 0.62, x1: 2.78, y0: 4.7, y1: 5.95, n: 8, m: 4, fr: wt, gl: C('#39464c'), t: 0.035, sur: { c: wt, w: 0.05, d: 0.03 } }],
      front: [{ k: 'dark', x0: 0.42, x1: 1.25, y1: 2.5 }, { k: 'gate', x0: 1.45, x1: 3.45, y1: 2.6, col: C('#66686a'), n: 4 }] }, (T) => {
      const w = T.w, G = T.G; mull(T, 0.62, 2.78, 4.7, 5.95, 4, wt, 0.085);
      for (let i = 0; i < 4; i++) { const xa = 0.62 + 0.54 * i + 0.04, xb = xa + 0.46, y = 5.87, z = -0.068; fan(T.nq, [G.p(xa, y - 0.2, z), G.p(xa + 0.1, y - 0.05, z), G.p(xa + 0.23, y, z), G.p(xa, y, z)], wt); fan(T.nq, [G.p(xb, y - 0.2, z), G.p(xb, y, z), G.p(xa + 0.23, y, z), G.p(xb - 0.1, y - 0.05, z)], wt); }
      pil(T, 0, 0.24, 3.2, 6.7, c); pil(T, w - 0.3, w, 3.2, 6.7, c); T.ledge(3.9, 4.0, 0.08, shade(c, 0.97)); T.ledge(3.5, 3.58, 0.06, shade(c, 0.94));
      T.ac(2.86, 4.62); T.ac(1.55, 3.98); T.ac(2.9, 2.92, 0.02); T.pole(0.14, 4.7, 'my', 0.95); T.pole(2.72, 4.55, 'sw', 1.05);
      const bl = C('#3e6f9e'); T.bx(T.nq, 0.28, 0.36, 0.14, 2.75, -2.0, -1.93, bl, 'flr'); T.bx(T.nq, 1.3, 1.38, 0.14, 2.75, -2.0, -1.93, bl, 'flr'); T.bx(T.nq, 0.28, 1.38, 2.55, 2.65, -2.0, -1.93, bl, 'fd');
      for (let i = 0; i < 3; i++) T.bx(T.Q, 1.4, 3.5, 0.14, 0.3 + 0.13 * i, -1.99, -1.2 - 0.26 * i, C('#2a2a2b'), 'flrt', 1 + i * 0.12);
      T.grime(0, w, 6.62, 0.5, 0.72, c); mold(T, 0.26, w - 0.3, 3.9, 0.1, 0.021, 1.7); T.grime(0, w, 3.48, 0.25, 0.72, c); leaves(T, w - 0.45, w + 0.05, 5.9, 6.7, 0.1, 0.35, 80, 0.12); T.bx(T.nq, 0.05, 0.62, 0.14, 1.35, -0.3, -0.24, C('#33383d'), 'fblr'); T.bin(0.25, 0.8);
    }); }

  // ================================================================ 3-23 Ooo Haa：白灰牆、四片深色窗、黑匾、藍灰柱
  { const c = P('#d9dbd6', 1.24);
    shop(105.1, 109.1, { h: 6.8, col: c, pier: P('#8398ad', 1.2), beam: c, yb: 2.9, yl: 3.1, roof: { col: C('#5f463c'), rise: 1.6, over: 0.5, fas: C('#a5a39b') }, inner: P('#7f93a8', 1.0),
      wins: [{ k: 'grid', x0: 0.5, x1: 3.4, y0: 4.6, y1: 5.75, n: 4, m: 1, fr: C('#d9dbd8'), gl: C('#23292d'), t: 0.045 }],
      front: [{ k: 'gate', x0: 0.4, x1: 1.35, y1: 2.6, col: C('#c79b35'), n: 2 }, { k: 'glass', x0: 1.45, x1: 2.45, y1: 2.4, n: 1 }, { k: 'gate', x0: 2.55, x1: 3.85, y1: 2.6, col: C('#75706a'), n: 3 }] }, (T) => {
      const w = T.w; pil(T, 0, 0.3, 3.1, 6.55, c); pil(T, w - 0.34, w, 3.1, 6.55, c); T.ledge(4.42, 4.5, 0.06, c, 0.3, w - 0.34); T.ledge(3.72, 3.8, 0.05, c, 0.3, w - 0.34);
      for (const [x, r] of [[1.0, 0.24], [1.5, 0.3], [2.1, 0.36], [2.7, 0.3], [3.2, 0.24]]) floral(T, x, 6.15, r, c);
      T.sign(0.7, 3.5, 2.98, 3.62, '#17191b', (g, W, H, t) => {
        g.fillStyle = '#e8e4da'; g.beginPath(); g.arc(W * 0.115, H * 0.47, H * 0.4, 0, 7); g.fill(); g.fillStyle = '#4c9fb0'; g.beginPath(); g.arc(W * 0.115, H * 0.47, H * 0.36, 0, 7); g.fill(); g.fillStyle = '#b8602c'; g.beginPath(); g.ellipse(W * 0.115, H * 0.52, H * 0.24, H * 0.27, 0, 0, 7); g.fill(); g.fillStyle = '#e8b98c'; g.beginPath(); g.ellipse(W * 0.115, H * 0.58, H * 0.15, H * 0.15, 0, 0, 7); g.fill(); g.fillStyle = '#1c1512'; for (const s of [-1, 1]) { g.beginPath(); g.arc(W * 0.115 + s * H * 0.07, H * 0.45, H * 0.03, 0, 7); g.fill(); }
        t('OOO HAA', 0.24, 0.27, 0.34, '#f3f3ef', { al: 'left', max: 0.3 }); t('ADVENTURE TOURS SDN. BHD.', 0.98, 0.29, 0.22, '#f3f3ef', { al: 'right', max: 0.42 }); t('趴趴走旅遊假期有限公司', 0.61, 0.6, 0.26, '#f3f3ef', { f: 'cjk', max: 0.74 }); g.fillStyle = '#e4e4de'; g.fillRect(0, H * 0.82, W, H * 0.18); g.fillStyle = '#6b6f72'; g.fillRect(W * 0.32, H * 0.89, W * 0.36, H * 0.04); }, { px: 96, d: 0.08, z: 0.04 });
      T.ac(2.75, 3.9); T.ac(0.02, 2.72, 0.02); T.pipe(0.42, 0.2, 6.5, GREY); T.pipe(w - 0.1, 5.6, 6.6, GREY); wire(T, 0.4, 3.9, w, 3.75, 0.08);
      T.flag(0.08, 0.12, 0.5, 2.05, 2.6, '#1b1d20', (g, W, H) => { g.fillStyle = '#d8d6cc'; g.beginPath(); g.arc(W / 2, H * 0.42, W * 0.34, 0, 7); g.fill(); g.fillRect(W * 0.2, H * 0.8, W * 0.6, H * 0.06); }, { px: 60 });
      { const cl = C('#2f5f96'); for (let i = 0; i < 4; i++) T.bx(T.nq, 1.46 + 0.12 * i, 1.57 + 0.12 * i, 0.3, 2.3, -2.0, -1.96 + (i % 2) * 0.03, cl, 'flr', i % 2 ? 1.1 : 0.8); }
      T.grime(0, w, 6.6, 0.4, 0.74, c); T.plant(3.95, -0.2, 1.5); T.bin(0.1, 0.8); T.bx(T.nq, 3.2, 3.8, 0.14, 1.15, -0.5, -0.45, C('#d5d7d6'), 'fblr');
    }); }

  // ================================================================ 3-24、3-25 白牆藍窗兩間：方正的牆頂、寶藍小格窗
  { const c = P('#dfe6ec', 1.34), bl = C('#2060b2'), gl = C('#2b3b4a');
    shop(109.1, 112.6, { h: 7.6, col: c, yb: 3.2, yl: 3.35, roof: { k: 'flat', back: 0.5, lip: 0.06, fas: c }, floor: C('#b0603f'),
      wins: [{ k: 'grid', x0: 0.38, x1: 3.38, y0: 4.6, y1: 6.05, n: 10, m: 4, fr: bl, gl, t: 0.04 }],
      front: [{ k: 'gate', x0: 0.3, x1: 0.85, y1: 2.9, col: C('#c79b35'), n: 1 }, { k: 'wood', x0: 0.9, x1: 2.2, y1: 2.9, col: C('#6a4a34'), n: 5 }, { k: 'roller', x0: 2.3, x1: 3.4, y1: 2.9, col: C('#8d877c') }] }, (T) => {
      const w = T.w; mull(T, 0.38, 3.38, 4.6, 6.05, 5, bl, 0.1); T.ledge(6.15, 6.23, 0.09, c); T.ledge(4.4, 4.5, 0.1, c); T.ledge(3.3, 3.42, 0.09, c); T.bx(T.W, 0, 0.1, 3.42, 7.5, 0, 0.09, c, 'flr'); T.bx(T.W, w - 0.14, w, 3.42, 7.5, 0, 0.09, c, 'flr');
      T.blind(0.32, 3.3, 2.42, 3.2, C('#a58c6c')); T.grime(0.15, w - 0.15, 4.38, 0.3, 0.82, c); T.grime(0, w, 7.58, 0.35, 0.8, c, 0.1); T.bin(0.25, 0.8);
    });
    shop(112.6, 116.3, { h: 7.62, col: c, yb: 3.28, yl: 3.4, roof: { k: 'flat', back: 0.5, lip: 0.06, fas: c }, floor: C('#b0603f'),
      wins: [0, 1, 2].map((i) => ({ k: 'grid', x0: 0.36 + 1.12 * i, x1: 1.36 + 1.12 * i, y0: 5.0, y1: 6.42, n: 4, m: 4, fr: bl, gl, t: 0.045 })),
      front: [{ k: 'roller', x0: 0.4, x1: 2.6, y1: 3.0, col: C('#8d877c') }, { k: 'roller', x0: 2.7, x1: 3.6, y1: 3.0, col: C('#857f75') }] }, (T) => {
      const w = T.w; for (let i = 0; i < 3; i++) mull(T, 0.36 + 1.12 * i, 1.36 + 1.12 * i, 5.0, 6.42, 2, bl, 0.09);
      T.bx(T.Q, 0.2, 3.72, 6.42, 6.5, 0, 0.06, shade(c, 0.7), 'fd'); T.awn(0.1, 3.8, 6.82, 6.5, 0.62, C('#4a3e36'), { k: 'zinc', skirt: 0.05 }); T.ledge(4.82, 4.92, 0.1, c); T.ledge(3.34, 3.46, 0.08, c); T.bx(T.W, 0, 0.16, 3.46, 7.52, 0, 0.09, c, 'flr'); T.bx(T.W, w - 0.1, w, 3.46, 7.52, 0, 0.09, c, 'flr');
      T.blind(0.3, 3.62, 2.25, 3.28, C('#2f7a4c')); T.grime(0.18, w - 0.12, 4.8, 0.35, 0.82, c); T.grime(0, w, 7.6, 0.4, 0.8, c, 0.1); wire(T, w - 0.05, 7.4, w - 0.1, 3.6, 0.1, 0.18); wire(T, w - 0.16, 6.2, w - 0.2, 3.5, 0.06, 0.2); T.plant(3.72, 0.4, 0.75);
    }); }

  // ================================================================ 3-26 新生貿易公司 No.66：三層、藍窗、褐瓦披簷、深藍直招
  { const c = P('#e6ebf0', 1.3), bl = C('#2263b6'), pw = (x0, x1, y0, y1, mid) => ({ k: 'panel', x0, x1, y0, y1, n: 2, mid, fr: bl, gl: C('#33424d'), sill: c });
    shop(116.3, 120.4, { h: 10.0, col: c, yb: 2.95, yl: 3.15, roof: { k: 'zinc', col: C('#8b8780'), rise: 1.3, over: 0.4 }, floor: C('#b0603f'),
      wins: [pw(0.95, 1.95, 7.5, 8.65, 0.5), pw(2.6, 3.6, 7.5, 8.65, 0.5), pw(0.45, 1.42, 4.6, 5.85, 0.5), { ...pw(1.78, 2.76, 3.92, 5.88, 0.48), sill: null }, pw(3.12, 3.98, 4.6, 5.85, 0.5)],
      front: [{ k: 'gate', x0: 0.4, x1: 3.95, y1: 2.85, col: C('#6e6a66'), n: 5 }] }, (T) => {
      const w = T.w; pil(T, 0, 0.32, 3.15, 9.75, c); pil(T, w - 0.3, w, 3.15, 9.75, c);
      T.awn(0.02, w - 0.05, 6.72, 6.3, 0.58, C('#8f7d5e'), { k: 'tile' }); T.ledge(6.72, 6.82, 0.1, c); T.ledge(3.72, 3.86, 0.13, shade(c, 0.94)); T.ledge(3.12, 3.2, 0.07, c);
      for (const [x0, x1] of [[0.45, 1.42], [3.05, 3.9]]) for (const [a, b, u, v] of [[x0, x1, 4.36, 4.39], [x0, x1, 3.98, 4.01], [x0, x0 + 0.03, 4.01, 4.36], [x1 - 0.03, x1, 4.01, 4.36]]) T.bx(T.nw, a, b, u, v, 0, 0.03, c, 'flrtd');
      for (let i = 0; i < 7; i++) floral(T, 0.65 + i * 0.5, 3.46, i % 2 ? 0.2 : 0.25, shade(c, 0.95), 6);
      T.flag(w - 0.16, 0.18, 1.28, 4.0, 8.2, '#24386f', (g, W, H, t) => { g.strokeStyle = '#d9d6c4'; g.lineWidth = W * 0.035; g.strokeRect(W * 0.04, H * 0.01, W * 0.92, H * 0.98); g.fillStyle = '#e6e2d0'; g.beginPath(); g.ellipse(W * 0.5, H * 0.075, W * 0.3, H * 0.035, 0, 0, 7); g.fill(); g.fillStyle = '#24386f'; g.fillRect(W * 0.3, H * 0.068, W * 0.4, H * 0.012); [...'新生貿易公司'].forEach((s, i) => t(s, 0.5, 0.17 + i * 0.093, 0.088, '#ece7d2', { f: 'kai', wt: 900 })); g.fillStyle = '#d9d6c4'; g.fillRect(W * 0.04, H * 0.715, W * 0.92, H * 0.008); t('66', 0.5, 0.82, 0.17, '#ece7d2', { f: 'serif', max: 0.8 }); g.fillStyle = '#c9c5b2'; g.fillRect(W * 0.2, H * 0.94, W * 0.6, H * 0.012); }, { px: 80, side: '#8f8a78', d: 0.2 });
      for (const [x, y] of [[0.5, 8.75], [0.5, 9.35]]) { const V = T.V; V.box(T.nq, x, x + 0.8, y - 0.35, y + 0.2, 0.06, 0.4, C('#d2d2cb'), 'flrtd', 0); disc(T.nq, V, x + 0.32, y - 0.08, 0.2, 0.41, C('#4a4f52'), { seg: 7 }); }
      T.bx(T.A, 0.36, 4.0, 2.62, 2.95, -0.12, 0.02, C('#2f7a4c'), 'flrtd'); for (let i = 0; i < 3; i++) T.bx(T.nq, 0.36, 4.0, 2.68 + i * 0.09, 2.705 + i * 0.09, 0.02, 0.032, C('#22603a'), 'ftd');
      T.grime(0, w, 9.7, 0.45, 0.76, c); mold(T, 0, w, 3.72, 0.14, 0.021, 1.5); T.grime(0.3, w - 0.3, 3.7, 0.3, 0.7, c); T.patch(0.12, 2.6, 0.14, C('#b08a78')); wire(T, w - 0.32, 6.0, w - 0.3, 3.0, 0.08, 0.14); T.plant(0.15, 0.4, 1.7); T.bin(w - 0.4, 0.8);
    }); }

  // ================================================================ 3-27 綠百葉、3-28 Kelvin Gallery：同一排三層的老立面（灰白、發霉），一間草綠百葉、一間磚紅木窗
  { const c = P('#cfd0c8', 1.16), gr = C('#7f9a4a'), rd = C('#a5584f'), tile = { col: C('#7a6a5c'), rise: 1.5, over: 0.5, fas: C('#6f6a60') };
    const old = (T, h) => { const w = T.w; T.h = h; pil(T, 0, 0.32, 3.4, 9.85, c); pil(T, w - 0.32, w, 3.4, 9.85, c); T.ledge(6.86, 6.96, 0.1, c); T.ledge(6.42, 6.56, 0.16, shade(c, 0.86)); T.ledge(6.1 + 0.08, 6.26, 0.07, c, 0.32, w - 0.32); T.ledge(3.72, 3.88, 0.17, shade(c, 0.9)); T.ledge(3.36, 3.44, 0.09, c); T.ledge(9.5, 9.6, 0.08, c, 0.32, w - 0.32);
      T.grime(0, w, 6.84, 0.45, 0.4, c, 0.018); T.grime(0, w, 6.4, 0.55, 0.5, c, 0.02); T.grime(0, w, 3.7, 0.4, 0.45, c, 0.02); T.grime(0.3, w - 0.3, 9.48, 0.35, 0.72, c); mold(T, 0, w, 6.57, 0.13, 0.166); mold(T, 0, w, 6.42, 0.34, 0.021, 1.25); mold(T, 0, w, 3.89, 0.12, 0.176); mold(T, 0, w, 3.72, 0.26, 0.021, 1.3); mold(T, 0, w, 6.86, 0.2, 0.021, 1.35); mold(T, 0.34, w - 0.34, 9.5, 0.16, 0.021, 1.5);
      for (const [a, b, n] of [[0.1, 0.9, 40], [1.6, 2.2, 22], [3.0, w, 40]]) leaves(T, a, b, T.h + 0.02, T.h + 0.22, -0.25, 0.2, n, 0.11, C('#7b8a4a')); };
    shop(120.4, 124.0, { h: 10.0, col: c, pier: P('#e2e4e2', 1.35), yb: 2.95, yl: 3.3, roof: tile, inner: P('#77756e', 0.9),
      wins: [...[0.62, 2.1].map((x) => ({ k: 'panel', x0: x, x1: x + 1.0, y0: 7.55, y1: 8.85, n: 2, mid: 0.5, fr: gr, gl: C('#566570'), sill: c })), ...[0.6, 2.08].map((x) => ({ k: 'louvre', x0: x, x1: x + 1.05, y0: 3.95, y1: 6.1, n: 2, fr: gr, dp: 0.07 }))],
      front: [{ k: 'gate', x0: 0.4, x1: 3.4, y1: 2.85, col: C('#6e6a66'), n: 4 }] }, (T) => { old(T, 10.0); T.ac(0.12, 6.98, 0.04); T.ac(1.95, 7.0, 0.04); T.patch(3.6, 2.9, 0.16, C('#b3a99a')); T.plant(3.3, 0.35, 1.8); T.bin(0.1, 0.8); });
    shop(124.0, 128.1, { h: 10.2, col: c, pier: C('#2b2d30'), beam: C('#26282b'), yb: 2.95, yl: 3.62, roof: { ...tile, col: C('#6d6455') }, inner: C('#34363a'), floor: C('#8d8a82'),
      wins: [...[0.78, 2.42].map((x) => ({ k: 'panel', x0: x, x1: x + 1.05, y0: 7.55, y1: 9.0, n: 2, mid: 0.52, fr: rd, gl: C('#4c4a48'), sill: c })), ...[0.98, 2.5].map((x) => ({ k: 'panel', x0: x, x1: x + 1.0, y0: 3.92, y1: 5.95, n: 2, mid: 0.24, fr: rd, gl: C('#3a3d3f') }))],
      front: [{ k: 'gate', x0: 0.45, x1: 3.9, y1: 2.85, col: C('#5c5c5e'), n: 5 }] }, (T) => { old(T, 10.2); const w = T.w;
      for (const x of [0.98, 2.5]) for (const u of [0.25, 0.75]) { T.bx(T.nq, x + u - 0.02, x + u + 0.02, 4.45, 5.88, -0.08, -0.06, rd, 'f'); for (let j = 1; j < 4; j++) T.bx(T.nq, x + u - 0.22, x + u + 0.22, 4.44 + j * 0.36, 4.47 + j * 0.36, -0.08, -0.062, rd, 'f'); }
      T.ac(0.72, 6.98, 0.05); T.ac(0.36, 5.2, 0.05); T.ac(0.36, 2.32, 0.02); T.pipe(0.24, 0.3, 6.6, C('#a9aaa4'), 0.12);
      T.sign(1.05, 3.6, 3.08, 3.5, '#131415', (g, W, H, t) => { g.strokeStyle = '#eceae2'; g.lineWidth = H * 0.06; g.strokeRect(H * 0.07, H * 0.07, W - H * 0.14, H * 0.86); t('KELVIN GALLERY', 0.5, 0.53, 0.66, '#f2f0e8', { f: 'serif', max: 0.9 }); }, { px: 90, z: 0.03, d: 0.06 });
      T.blind(1.05, 3.9, 2.3, 2.92, C('#8d897c')); leaves(T, -0.05, 0.55, 2.2, 6.7, 0.08, 0.32, 420, 0.13, C('#557a34')); leaves(T, 0.5, 1.6, 6.0, 6.7, 0.08, 0.28, 90, 0.12, C('#557a34')); leaves(T, 3.5, 4.0, 3.75, 4.3, 0.1, 0.3, 50, 0.12);
      // 門口一尊石像（簡單的坐獸）
      { const s = C('#7d7a72'); T.bx(T.nq, 3.35, 3.8, 0.14, 0.7, -0.6, -0.15, s, 'flrt', 0.9); lathe(T.nq, T.G, 3.57, -0.38, [[0.2, 0.7], [0.23, 0.95], [0.13, 1.18], [0.17, 1.32], [0.13, 1.5], [0.02, 1.58]], s, { seg: 7 }); }
      T.plant(0.75, 0.4, 0.9);
    }); }

  // ================================================================ 3-29 楊裕豐：細高的方盒子、芥末黃凸邊
  { const c = P('#e4e4d2', 1.38), mu = C('#9d9060'), sur = { c: mu, w: 0.13, d: 0.14 };
    shop(128.1, 131.9, { h: 11.3, col: c, yb: 2.85, yl: 3.05, beam: mu, pier: P('#dcd9c4', 1.3), side: P('#d6cfae', 1.25), roof: { k: 'flat', back: 0.4, lip: 0.2, fas: mu },
      wins: [{ k: 'grid', x0: 0.92, x1: 3.0, y0: 7.35, y1: 8.75, n: 5, m: 3, fr: C('#77776c'), gl: C('#7f867c'), sur }, { k: 'grid', x0: 0.92, x1: 3.0, y0: 4.65, y1: 6.0, n: 8, m: 3, fr: C('#d5d8d2'), gl: C('#2f3638'), t: 0.035, sur: { ...sur, c: shade(mu, 0.92) } }],
      front: [{ k: 'gate', x0: 0.35, x1: 3.7, y1: 2.8, col: C('#6a6762'), n: 5 }] }, (T) => { const w = T.w, m2 = P('#a09262', 1.1);
      T.bx(T.W, 0, 0.16, 3.9, 11.3, 0, 0.18, m2, 'flr'); T.bx(T.W, w - 0.3, w, 3.9, 11.3, 0, 0.18, m2, 'flr'); T.bx(T.W, 0.16, w - 0.3, 11.12, 11.3, 0, 0.18, m2, 'fd');
      mull(T, 0.92, 3.0, 4.65, 6.0, 4, C('#d5d8d2'), 0.07); T.bx(T.Q, 0.75, 3.18, 4.36, 4.5, 0, 0.2, C('#d9d8c6'), 'flrtd');
      strokes(T, '豐裕楊', 0.8, 3.05, 6.42, 7.0, C('#b8483f')); for (const y of [5.3, 6.05, 6.75]) acSide(T, 3.3, y); wire(T, 3.4, 5.25, w - 0.1, 3.6, -0.1, 0.24);
      T.ledge(3.82, 3.94, 0.22, C('#8d8465')); T.bx(T.Q, 0.16, w - 0.1, 2.92, 3.76, 0, 0.16, C('#b49e66'), 'flrtd'); for (const y of [3.12, 3.34, 3.55]) T.bx(T.nq, 0.18, w - 0.12, y, y + 0.02, 0.16, 0.166, C('#8c7a4a'), 'f');
      T.grime(0.16, w - 0.3, 11.1, 0.9, 0.74, c); T.grime(0.16, w - 0.3, 4.34, 0.4, 0.62, c); T.grime(0.16, w - 0.1, 3.82, 0.3, 0.5, C('#8d8465'), 0.225); T.patch(1.0, 4.15, 0.16, P('#c9c2a8', 1.1)); mold(T, 0.16, w - 0.3, 4.02, 0.14, 0.02, 1.2); mold(T, 0.16, w - 0.3, 11.12, 0.3, 0.021, 1.7); leaves(T, 0.5, 3.4, 3.9, 4.02, 0.1, 0.25, 40, 0.13); T.plant(3.85, 0.4, 1.5); T.pipe(w - 0.12, 0.3, 3.0, PIPE, 0.05);
    }); }

  // ================================================================ 3-30 Fantasy Sarawak、3-31 矮樓：粉紅
  { const c = P('#e8a9d0', 1.25), or = C('#cf5534'), roof = { col: C('#5a463c'), rise: 1.4, over: 0.55, fas: C('#3f322c') };
    shop(131.9, 136.5, { h: 8.85, col: c, yb: 2.8, yl: 3.0, roof, inner: P('#b98aa6', 0.8), side: P('#bdb8b2', 1.15),
      wins: [{ k: 'none', x0: 0.68, x1: 4.12, y0: 6.86, y1: 8.6, dp: 0.45 }, ...[0.95, 2.72].map((x) => ({ k: 'grid', x0: x, x1: x + 1.0, y0: 4.52, y1: 5.72, n: 2, m: 1, fr: or, gl: C('#4d5658'), t: 0.1, dp: 0.08, bars: C('#c9c6be'), sur: { c: or, w: 0.11, d: 0.05 } }))],
      front: [{ k: 'dark', x0: 0.75, x1: 4.05, y1: 2.55 }] }, (T) => { const w = T.w, G = T.G, bk = C('#33262d');
      panel(T.Q, G, 0.68, 4.12, 6.86, 8.6, -0.44, null, bk);
      // 三組葫蘆欄杆、中間的短柱、扶手，上面一排深綠鏤空花磚
      for (const [a, b] of [[0.68, 0.8], [1.5, 1.8], [2.98, 3.28], [4.0, 4.12]]) T.bx(T.W, a, b, 6.86, 7.42, -0.2, -0.02, c, 'flr'); T.bx(T.W, 0.68, 4.12, 7.42, 7.56, -0.24, 0.03, c, 'fbtd');
      for (const [a, n] of [[0.8, 4], [1.8, 6], [3.28, 4]]) { const L = a === 1.8 ? 1.18 : a < 1 ? 0.7 : 0.72; for (let i = 0; i < n; i++) lathe(T.nw, G, a + L * (i + 0.5) / n, -0.11, [[0.05, 6.86], [0.075, 6.98], [0.03, 7.13], [0.055, 7.25], [0.04, 7.42]], c, { seg: 5 }); }
      { const uv = B.art(3.44, 0.6, '#1c2b2a', (g, W, H) => { const n = 12, s = W / n; g.strokeStyle = '#3f7a70'; g.lineWidth = s * 0.13; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const x = s * (i + 0.5), y = H * (j + 0.5) / 2; g.beginPath(); g.arc(x, y, s * 0.36, 0, 7); g.stroke(); g.beginPath(); g.moveTo(x - s / 2, y); g.lineTo(x + s / 2, y); g.moveTo(x, y - H / 4); g.lineTo(x, y + H / 4); g.stroke(); } }, 64); panel(T.S, G, 0.68, 4.12, 7.56, 8.16, -0.1, uv); T.bx(T.Q, 0.68, 4.12, 8.16, 8.22, -0.16, -0.06, shade(c, 0.8), 'ftd'); }
      T.ledge(6.7, 6.84, 0.1, c, 0.3, 4.3, T.W); T.ledge(6.3, 6.42, 0.14, c, 0.3, 4.3, T.W); T.ledge(3.72, 3.84, 0.12, c, 0.3, 4.3, T.W); T.ledge(3.0, 3.08, 0.05, c, 0.3, 4.3, T.W);
      pil(T, 0, 0.32, 3.0, 6.4, c); pil(T, 0.02, 0.3, 6.45, 8.6, c, 0.05);
      // 右邊的牆柱比屋頂高（跟楊裕豐中間那道防火牆）
      T.bx(T.W, w - 0.5, w, 3.0, 6.5, 0, 0.1, c, 'flrt'); T.bx(T.W, w - 0.5, w, 6.5, 10.4, -3.2, 0.06, c, 'fblrt'); T.bx(T.W, w - 0.6, w, 6.34, 6.52, 0, 0.2, c, 'flrtd'); T.bx(T.W, w - 0.58, w, 9.0, 9.12, -0.2, 0.15, c, 'flrtd');
      T.pipe(0.42, 3.9, 8.5, shade(c, 1.05)); T.pipe(0.5, 0.2, 3.9, shade(c, 0.95)); T.pipe(4.32, 0.3, 5.4, shade(c, 1.05)); T.ac(1.05, 3.9);
      T.sign(1.45, 3.35, 2.5, 2.78, '#1d6fa8', (g, W, H, t) => { const q = g.createLinearGradient(0, 0, W, 0); q.addColorStop(0, '#1d5fb0'); q.addColorStop(0.55, '#1f8fa0'); q.addColorStop(1, '#2f9a5a'); g.fillStyle = q; g.fillRect(0, 0, W, H); t('FANTASY SARAWAK', 0.5, 0.54, 0.74, '#10222e', { max: 0.9 }); }, { px: 90, z: -0.12, d: 0.06, side: '#1c4f74' });
      T.blind(1.3, 3.45, 1.55, 2.48, C('#a5603f'), { z: -0.2 });
      { const g2 = C('#d9d5cc'); for (let i = 0; i < 9; i++) T.bx(T.nq, 1.0 + i * 0.36, 1.025 + i * 0.36, 0.45, 2.45, -0.28, -0.26, g2, 'flr'); for (let j = 0; j < 5; j++) T.bx(T.nq, 0.9, 4.0, 0.6 + j * 0.42, 0.625 + j * 0.42, -0.28, -0.258, g2, 'ftd'); }
      for (const [y, q] of [[0.2, '#d8b52a'], [1.0, '#3a7ab0'], [1.7, '#c23b30']]) T.bx(T.nq, 0.62, 0.78, y, y + 0.72, -0.36, -0.2, C(q), 'flr');
      const br = C('#8d5a48'), pl = (x0, x1) => { T.bx(T.Q, x0, x1, 0.0, 0.62, -0.1, 0.5, br, 'flr'); for (let j = 0; j < 4; j++) T.bx(T.nq, x0, x1, 0.12 + j * 0.13, 0.135 + j * 0.13, 0.5, 0.506, C('#b9a596'), 'f'); T.bx(T.Q, x0, x1, 0.56, 0.62, -0.1, 0.5, C('#5a4636'), 't'); const p = T.at((x0 + x1) / 2, 0.2); kit.world.addCircle(p[0], -p[1], (x1 - x0) / 2); };
      pl(0.3, 1.25); pl(2.75, 3.35); leaves(T, 0.0, 1.35, 0.6, 1.35, -0.1, 0.6, 260, 0.22, C('#4f8a3c')); leaves(T, -0.3, 0.5, 0.4, 2.1, 0.2, 0.6, 130, 0.22, C('#5a8f44')); leaves(T, 2.75, 3.35, 0.6, 0.85, 0, 0.5, 30, 0.2);
      leaves(T, w - 0.6, w - 0.1, 2.4, 6.2, 0.12, 0.34, 230, 0.12, C('#6b7a3e')); T.bin(3.7, 0.85); T.grime(0.3, 4.3, 6.28, 0.35, 0.8, c); mold(T, 0.32, 4.3, 6.42, 0.05, 0.146, 1.3); mold(T, w - 0.48, w, 10.4, 0.3, 0.075, 1.3); T.grime(0, w, 2.98, 0.3, 0.75, c, 0.06); wire(T, 0.5, 3.6, 4.4, 3.2, 0.2);
    });
    const p = P('#e3a4c9', 1.22);
    shop(136.5, 140.7, { h: 6.4, col: p, yb: 2.75, yl: 3.0, roof: { col: C('#5f6048'), rise: 1.5, over: 0.55, fas: C('#4c3a32') }, inner: C('#6d5a52'), floor: C('#77736b'),
      front: [{ k: 'dark', x0: 0.4, x1: 4.0, y1: 2.6 }] }, (T) => { const w = T.w, s = C('#dd6a3e');
      for (const x of [0.85, 2.52]) { T.bx(T.Q, x - 0.05, x + 1.15, 3.7, 5.72, 0, 0.05, shade(s, 0.82), 'flrt'); for (let i = 0; i < 2; i++) { const xa = x + 0.56 * i, xb = xa + 0.54; T.bx(T.Q, xa, xb, 3.74, 5.68, 0.05, 0.08, s, 'flrtd'); for (const [a, b] of [[3.86, 4.6], [4.74, 5.56]]) panel(T.nq, T.G, xa + 0.09, xb - 0.09, a, b, 0.093, null, shade(s, 0.78)); } }
      pil(T, 0, 0.32, 3.0, 6.1, p); T.ledge(5.98, 6.1, 0.1, p, 0.32, w, T.W); T.ledge(3.5, 3.62, 0.12, p, 0.32, w, T.W); T.ac(0.3, 3.1, 0.03); T.bx(T.nq, 3.0, 3.04, 3.1, 3.65, 0.1, 0.14, C('#2a2a2a'), 'flr');
      T.awn(0.1, 4.0, 3.02, 2.72, 0.75, C('#e6e4da'), { skirt: 0.06 }); T.blind(0.5, 2.05, 0.6, 2.68, C('#5e3c2e'), { z: -0.15 }); T.blind(2.15, 3.95, 0.6, 2.68, C('#5e3c2e'), { z: -0.15 });
      fan(T.nq, [[2.5, 0.45], [3.7, 0.45], [3.7, 0.12], [2.5, 0.12]].map(([x, u]) => { const y = 6.4 + 1.5 / 6.3 * (u * 6.3), q = T.G.p(x, y + 0.03, -u * 6.3); return q; }).reverse(), C('#c9c9c0'));
      // 路邊的灰燈柱，掛著過節的燈線
      { const x = 3.95, z = 0.75, g = T.G, st = C('#a9aca9'); cyl(T.Q, new Frame(...((q) => [q[0], q[2]])(g.p(x, 0, z)), g.tx, g.tz, g.nx, g.nz), 0, 0, 0.09, 0.07, -0.1, 6.3, st, { seg: 7, m: 0 }); T.bx(T.nq, x - 0.1, x + 0.12, 5.4, 5.75, z - 0.1, z + 0.12, C('#c3c5c1'), 'fblrtd'); for (const [a, b, d, e] of [[0, 5.9, -1.5, 5.2], [-1.5, 5.2, -2.6, 6.0], [-2.6, 6.0, -3.9, 5.5], [0, 5.6, -1.2, 5.75], [-1.2, 5.75, -2.4, 5.1], [-2.4, 5.1, -3.6, 6.2]]) rod(T.nq, g.p(x + a, b, z), g.p(x + d, e, z), 0.014, 0.014, C('#77736a'), { seg: 3 }); const q = T.at(x, z); kit.world.addCircle(q[0], -q[1], 0.14); }
      T.grime(0.3, w, 5.96, 0.4, 0.76, p); T.grime(0, w, 3.48, 0.3, 0.72, p); T.plant(4.25, 0.5, 1.2);
    }); }

  // ================================================================ 3-32 Peanuts Anchovies（Wayang 街口轉角）：淡紫灰、全寬招牌、左半粗石面＋直鰭片、右半大窗
  { const c = P('#cdd0e4', 1.42), sd = shade(c, 1.04), dk = C('#232a30'), rough = shade(c, 0.9);
    shop(140.7, 150.0, { h: 8.8, col: c, yb: 2.95, yl: 3.1, pw: 0.7, floor: C('#a79f92'), inner: P('#ddd9c6', 1.1), endE: true, roof: { k: 'flat', back: 0.6, lip: 0.06, fas: c },
      wins: [...[1.42, 3.36].map((x) => ({ k: 'grid', x0: x, x1: x + 0.9, y0: 4.6, y1: 6.4, n: 2, m: 5, fr: C('#8d918f'), gl: C('#49544f'), t: 0.035, dp: 0.16 })), { k: 'grid', x0: 5.42, x1: 9.2, y0: 4.72, y1: 6.5, n: 4, m: 1, fr: C('#c9ccce'), gl: dk, t: 0.05, dp: 0.16, }],
      wE: [[1.2, 2.4], [4.4, 5.6], [7.6, 8.8], [10.9, 12.1]].map(([x0, x1]) => ({ k: 'grid', x0, x1, y0: 4.8, y1: 6.2, n: 2, m: 2, fr: C('#c9ccce'), gl: dk, hood: sd, sill: sd })),
      front: [{ k: 'glass', x0: 5.7, x1: 7.35, y1: 2.6, n: 2 }, { k: 'wood', x0: 8.35, x1: 9.3, y1: 2.5, col: C('#8b8c88'), n: 1 }] }, (T) => { const w = T.w, G = T.G;
      // 右半大窗：外面一圈凸出來的框、上面那一條橫格
      T.bx(T.W, 5.24, 9.38, 6.52, 6.7, 0, 0.32, sd, 'flrtd'); T.bx(T.W, 5.24, 9.38, 4.52, 4.7, 0, 0.32, sd, 'flrtd'); T.bx(T.W, 5.24, 5.4, 4.7, 6.52, 0, 0.32, sd, 'flr'); T.bx(T.W, 9.22, 9.38, 4.7, 6.52, 0, 0.32, sd, 'flr');
      T.bx(T.Q, 5.42, 9.2, 5.98, 6.04, -0.15, -0.12, C('#c9ccce'), 'ftd');
      // 左半：直鰭片、粗石面、上面一道外挑的平板
      for (const x of [0.12, 1.26, 2.36, 3.2, 4.3, 5.14]) T.bx(T.W, x, x + 0.09, 4.5, 8.0, 0, 0.3, sd, 'flr'); T.bx(T.W, 0.0, 5.26, 8.0, 8.12, 0, 0.4, sd, 'flrtd'); T.bx(T.W, 5.26, w, 7.62, 7.72, 0, 0.12, sd, 'flrtd');
      for (const [a, b] of [[0.21, 1.26], [2.45, 3.2], [4.39, 5.14]]) { panel(T.W, G, a, b, 4.5, 8.0, 0.02, null, rough); for (let i = 0; i < 60; i++) { const x = a + 0.07 + (b - a - 0.14) * T.rnd(), y = 4.6 + 3.3 * T.rnd(), r = 0.02 + 0.04 * T.rnd(); panel(T.nw, G, x - r, x + r, y - r, y + r, 0.034, null, rough, T.rnd() < 0.5 ? 0.86 : 1.1); } }
      for (const x of [1.42, 3.36]) T.bx(T.W, x - 0.07, x + 0.94, 4.48, 4.58, 0, 0.22, sd, 'ftd');
      T.sign(-0.05, w - 0.02, 3.1, 4.42, '#d9dbf6', (g, W, H, t) => {   // 圓形是自己畫的（芭蕉葉上一團飯），不是店家的商標
        const x = W * 0.215, y = H * 0.5, r = H * 0.45; g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#eceae0'; g.fill(); g.clip(); g.fillStyle = '#c98a52'; g.fillRect(x - r, y + r * 0.35, r * 2, r); g.fillStyle = '#3f8a4c'; g.beginPath(); g.ellipse(x, y + r * 0.35, r * 0.82, r * 0.3, 0, 0, 7); g.fill(); g.fillStyle = '#fbf8ee'; g.beginPath(); g.ellipse(x - r * 0.08, y + r * 0.3, r * 0.45, r * 0.62, 0, Math.PI, 0); g.fill(); g.fillStyle = '#b5442e'; g.beginPath(); g.ellipse(x + r * 0.45, y + r * 0.26, r * 0.2, r * 0.13, 0, 0, 7); g.fill(); g.restore(); g.strokeStyle = '#1f2230'; g.lineWidth = H * 0.035; g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke();
        t('Peanuts Anchovies', 0.555, 0.42, 0.44, '#20232f', { f: 'serif', max: 0.49 }); t('Nasi Lemak • Kopi • Toast', 0.545, 0.76, 0.15, '#20232f', { f: 'serif', max: 0.25 }); g.fillStyle = '#20232f'; g.fillRect(W * 0.315, H * 0.755, W * 0.1, H * 0.018); g.fillRect(W * 0.675, H * 0.755, W * 0.1, H * 0.018); }, { px: 64, z: 0.02, d: 0.42, side: '#c6c7da' });
      // 一樓：左半墨綠牆、兩面玻璃磚窗；中間、右邊的方柱
      T.bx(T.W, 4.75, 5.4, -0.6, 2.95, -0.5, 0, c, 'fblr'); { const q = T.at(5.07, -0.25); kit.world.addCircle(q[0], -q[1], 0.34); }
      panel(T.Q, G, 1.75, 4.9, 0.14, 2.95, -1.985, null, C('#41502f')); T.bx(T.nq, 1.75, 4.9, 0.14, 0.3, -1.985, -1.96, C('#c9b596'), 'ft');
      for (const x of [2.0, 3.55]) T.win({ k: 'grid', x0: x, x1: x + 0.85, y0: 1.25, y1: 2.75, n: 4, m: 7, fr: C('#b9bf9c'), gl: C('#9aa678'), t: 0.025, z: -1.87, dp: 0.08 });
      for (const x of [3.2, 4.65, 6.3, 7.0]) disc(T.K('light'), G, x, 2.5, 0.05, -1.95, C('#ffd9a0'), { seg: 6 }); T.bx(T.nq, 1.2, 1.55, 1.7, 2.3, -2.0, -1.86, C('#8f9597'), 'flrtd'); T.bx(T.nq, 7.65, 7.95, 2.0, 2.45, -2.0, -1.88, C('#6f7577'), 'flrtd');
      T.bx(T.Q, -0.14, 0.4, 1.6, 2.8, 0.0, 0.22, C('#8b979b'), 'flrtd'); T.bin(2.5, 0.42); T.bin(3.3, 0.42); T.plant(5.1, 0.35, 1.7); tree(T, w - 0.35, 7.0, 0.25, 1.9);
      // Wayang 街那一面：碟形天線、水管、牆頂的舊鐵皮邊
      { const H = T.E, m = C('#8a8d8e'); rod(T.nq, H.p(13.2, 3.7, 0), H.p(13.2, 3.9, 0.55), 0.03, 0.03, m, { seg: 4 }); const q = H.p(13.2, 4.0, 0.6), D = 0.4, n = 10, ax = [0.62, 0.45, 0.64]; const u = [ax[2], 0, -ax[0]].map((v) => v / Math.hypot(ax[0], ax[2])), v = [-u[2] * ax[1], u[2] * ax[0] - u[0] * ax[2], u[0] * ax[1]].map((s) => -s), ring = Array.from({ length: n }, (_, i) => { const t = 6.283 * i / n; return [0, 1, 2].map((k) => q[k] + (u[k] * Math.cos(t) + v[k] * Math.sin(t)) * D); }); fan(T.na, ring, C('#9da1a2')); for (const x of [2.9, 9.9]) rod(T.nq, H.p(x, 0.2, 0.07), H.p(x, 8.6, 0.07), 0.05, 0.05, PIPE, { seg: 5 }); }
      T.grime(5.3, w, 8.78, 0.5, 0.82, c); T.grime(5.6, 9.3, 7.6, 0.4, 0.84, c); T.grime(0, 5.2, 8.78, 0.35, 0.82, c); mold(T, 5.4, w, 7.62, 0.1, 0.021, 1.9);
    }); }
  B.done(); void WHITE;
}
