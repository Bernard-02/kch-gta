// 華族歷史文物館（Chinese History Museum，1912，前身是華人法庭）：路口轉角一棟粉紅色的平房。
// 平面是 T 字形：中間一長條比較高的大廳（粉紅牆、白線腳、女兒牆上一圈浮雕、四角寶瓶），靠河那一頭左右各一間矮的白色側翼。
// 街面（+z）兩個門口上面有深深挑出來的弧形雨披，中間一塊黑底金字的直匾；背面（−z）朝河邊草地，是參觀的入口。
// 參考：/home/claude/refs/landmarks/chinese_museum_streetview.png（主要）、chinesemuseum_front.jpg（河邊那一面）
import { C, paint, shade, wall, fan, panel, cyl, lathe, hipRoof, rod, rectWalls } from '../lmkit.js';

// 牆上的立體字：每個字母幾筆 [x0, y0, x1, y1, 粗細]，高度 1。直接用面拼，不會有一塊跟牆不同色的底
const TK = 0.17, TN = 0.085;
const poly = (p, t = TK) => p.slice(1).map((q, i) => [p[i][0], p[i][1], q[0], q[1], t]);
const oval = (a0, a1, n) => { const p = []; for (let i = 0; i <= n; i++) { const a = (a0 + (a1 - a0) * i / n) * Math.PI / 180; p.push([0.38 + 0.32 * Math.cos(a), 0.5 + 0.45 * Math.sin(a)]); } return poly(p, 0.14); };
const V = (x, t = TK, y0 = 0, y1 = 1) => [[x, y0, x, y1, t], ...(y0 === 0 && t !== TN ? [[x - 0.15, 0.03, x + 0.15, 0.03, 0.06]] : []), ...(y1 === 1 && t !== TN ? [[x - 0.15, 0.97, x + 0.15, 0.97, 0.06]] : [])];
const GLYPH = {
  A: [0.78, [[0.04, 0, 0.38, 1, TN], [0.36, 1, 0.7, 0, TK], [0.16, 0.34, 0.58, 0.34, TN]]],
  C: [0.72, oval(48, 312, 8)], O: [0.78, oval(0, 360, 10)],
  E: [0.66, [...V(0.15), [0.1, 0.96, 0.6, 0.96, TN], [0.1, 0.5, 0.5, 0.5, TN], [0.1, 0.04, 0.62, 0.04, TN]]],
  H: [0.84, [...V(0.16), ...V(0.68), [0.16, 0.5, 0.68, 0.5, TN]]], I: [0.32, V(0.16)],
  J: [0.5, [...V(0.32, TK, 0.2), ...poly([[0.32, 0.22], [0.2, 0.03], [0.03, 0.1]], 0.11)]],
  M: [0.98, [...V(0.14, TN), [0.14, 1, 0.48, 0.06, TK], [0.48, 0.06, 0.82, 1, TN], ...V(0.83)]],
  N: [0.84, [...V(0.14, TN), [0.14, 1, 0.7, 0, TK], ...V(0.7, TN)]],
  R: [0.78, [...V(0.15), ...poly([[0.15, 0.95], [0.46, 0.95], [0.6, 0.84], [0.6, 0.64], [0.46, 0.52], [0.15, 0.52]], 0.12), [0.36, 0.52, 0.7, 0, TK]]],
  S: [0.66, poly([[0.55, 0.8], [0.4, 0.95], [0.2, 0.92], [0.1, 0.76], [0.2, 0.59], [0.44, 0.44], [0.56, 0.25], [0.46, 0.07], [0.25, 0.04], [0.07, 0.2]], 0.13)],
  T: [0.72, [...V(0.35, TK, 0, 0.98), [0.02, 0.95, 0.68, 0.95, TN]]],
  U: [0.82, [...V(0.16, TK, 0.24), ...poly([[0.16, 0.26], [0.26, 0.07], [0.42, 0.03], [0.58, 0.09], [0.66, 0.26]], 0.12), ...V(0.66, TN, 0.24)]],
  Y: [0.74, [[0.04, 1, 0.36, 0.45, TK], [0.68, 1, 0.36, 0.45, TN], ...V(0.36, TK, 0, 0.5)]],
  Z: [0.7, [[0.05, 0.96, 0.62, 0.96, TN], [0.6, 0.97, 0.08, 0.03, TK], [0.05, 0.04, 0.64, 0.04, TN]]],
};
function letters(B, G, text, cx, y, h, width, z, col) {
  const gap = 0.13, adv = (c) => (c === ' ' ? 0.42 : GLYPH[c][0] + gap);
  let total = 0; for (const c of text) total += adv(c);
  const sx = width / total; let x = cx - width / 2;
  for (const c of text) {
    if (c !== ' ') for (const [xa, ya, xb, yb, t] of GLYPH[c][1]) {
      const ax = x + xa * sx, bx = x + xb * sx, ay = y + ya * h, by = y + yb * h, dx = bx - ax, dy = by - ay, l = Math.hypot(dx, dy) || 1;
      const px = -dy / l * t * h / 2 * 0.85, py = dx / l * t * h / 2;
      B.quad(G.p(ax - px, ay - py, z), G.p(bx - px, by - py, z), G.p(bx + px, by + py, z), G.p(ax + px, ay + py, z), null, col);
    }
    x += adv(c) * sx;
  }
}
// 固定的亂數（每次載入長得一樣）
const hash = (a, b, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), Q = site.K('prop'), S = site.K('lsign'), n = site.N('prop'), nt = site.N('lwall'), na = site.N('awn');
  const pink = paint('#f0c2ca', 1.5), white = paint('#f6f3ee', 1.95), pale = paint('#f3dfe0', 1.75), pipeC = paint('#e2bdc0', 1.6), stone = C('#8d8375'), step = C('#b9b4aa');
  const door = C('#5b2f2b'), dark = C('#1e1e1e'), gold = C('#d9b23f'), hoodC = C('#8b6864'), iron = paint('#f1eae6', 1.15), red = C('#a3231e'), glass = C('#2c363a'), bronze = C('#33241f'), roofC = C('#a3a49f');
  const HX = 5.6, Z1 = 9.4, Z0 = -10.2, WX = 8.6, WZ = -3.0; // 大廳半寬、街面、河邊那一面、側翼外側、側翼朝街那一面
  const PL = 0.6, CY = 5.2, TOP = 6.6, WY = 3.72, WTOP = 4.6; // 台基、大廳線腳底、大廳牆頂、側翼線腳底、側翼牆頂

  // ---------------- 小工具
  // 平面多邊形：頂點是牆面座標，dir 是它該朝哪邊（順序錯了自動反過來）
  const pg = (B, G, pts, dir, col, k = 1) => {
    let nx = 0, ny = 0, nz = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]); });
    const r = nx * dir[0] + ny * dir[1] + nz * dir[2] < 0 ? [...pts].reverse() : pts, ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
    fan(B, r.map((p) => G.p(p[0], p[1], p[2])), col, k, r.map((p) => (ay > ax && ay > az ? [p[0] / 3, p[2] / 3] : ax > az ? [p[2] / 3, p[1] / 3] : [p[0] / 3, p[1] / 3])));
  };
  // 弓形拱的點：弦的半寬 a、拱高 h；t 往內縮多少（兩端永遠落在 y 這條水平線上）
  const arcPts = (cx, y, a, h, t, seg) => {
    const R = (a * a + h * h) / (2 * h), cy = y + h - R, r = R - t, b = Math.asin(Math.min(1, (y - cy) / r)), out = [];
    for (let i = 0; i <= seg; i++) { const q = Math.PI - b - (Math.PI - 2 * b) * i / seg; out.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
    return out;
  };
  // 拱形線腳：外緣 (a, h)、寬 t，從 z0 到 z1
  const arch = (B, G, cx, y, a, h, t, z0, z1, col, seg = 10, back = false, top = true) => {
    const o = arcPts(cx, y, a, h, 0, seg), n0 = arcPts(cx, y, a, h, t, seg);
    for (let i = 0; i < seg; i++) {
      const [p, q, r, s] = [n0[i], n0[i + 1], o[i + 1], o[i]], u = [(r[0] + s[0]) / 2 - cx, (r[1] + s[1]) / 2 - y + 0.5, 0];
      pg(B, G, [[...p, z1], [...q, z1], [...r, z1], [...s, z1]], [0, 0, 1], col);
      if (top) pg(B, G, [[...s, z1], [...r, z1], [...r, z0], [...s, z0]], u, col, 0.97);
      pg(B, G, [[...p, z1], [...q, z1], [...q, z0], [...p, z0]], [-u[0], -u[1], 0], col, 0.75);
      if (back) pg(B, G, [[...p, z0], [...q, z0], [...r, z0], [...s, z0]], [0, 0, -1], col, 0.8);
    }
  };
  const tymp = (G, cx, y, a, h, t, z, col, seg = 10) => pg(P, G, arcPts(cx, y, a, h, t, seg).map((p) => [...p, z]), [0, 0, 1], col, 0.96);
  // 壁柱：柱礎、柱身、柱頭
  const pilaster = (G, x0, x1, y0, y1, pr = 0.1, col = white) => {
    G.box(P, x0, x1, y0 + 0.24, y1 - 0.16, 0, pr, col, 'flr');
    G.box(P, x0 - 0.05, x1 + 0.05, y0, y0 + 0.24, 0, pr + 0.06, white, 'flrt');
    G.box(P, x0 - 0.03, x1 + 0.03, y1 - 0.16, y1 - 0.08, 0, pr + 0.04, white, 'flrd'); G.box(P, x0 - 0.07, x1 + 0.07, y1 - 0.08, y1, 0, pr + 0.08, white, 'flrtd');
  };
  // 牆上一圈細框（鑲板）
  const frame = (B, G, x0, x1, y0, y1, z, t, pr, col) => {
    G.box(B, x0, x1, y1 - t, y1, z, z + pr, col, 'ftd'); G.box(B, x0, x1, y0, y0 + t, z, z + pr, col, 'ft');
    G.box(B, x0, x0 + t, y0 + t, y1 - t, z, z + pr, col, 'flr'); G.box(B, x1 - t, x1, y0 + t, y1 - t, z, z + pr, col, 'flr');
  };
  // 棗紅色木門：三扇，每扇上面一格玻璃、下面兩塊鑲板
  const leaves = (G, h, z, o = {}) => {
    const m = o.n || 3, w = (h.x1 - h.x0) / m, H = h.y1 - h.y0, col = o.col || door;
    panel(Q, G, h.x0, h.x1, h.y0, h.y1, z, null, shade(col, 0.8));
    for (let i = 0; i < m; i++) {
      const a = h.x0 + w * i, b = a + w, g = h.y1 - 0.72;
      G.box(n, a + 0.09, b - 0.09, h.y0 + 0.12, h.y0 + H * 0.34, z, z + 0.03, col, 'ft', 0, 1.15); G.box(n, a + 0.09, b - 0.09, h.y0 + H * 0.34 + 0.12, g - 0.1, z, z + 0.03, col, 'ft', 0, 1.15);
      panel(Q, G, a + 0.12, b - 0.12, g + 0.06, h.y1 - 0.2, z + 0.022, null, o.lights === false ? shade(col, 1.15) : C('#8d8a80'));
      if (i) G.box(n, a - 0.018, a + 0.018, h.y0, h.y1, z, z + 0.045, shade(col, 0.55), 'flr', 0);
    }
  };
  // 白鐵柵門：尖頭直桿、兩排圓圈、中間菱形
  const grille = (G, x0, x1, y0, z, fancy = true) => {
    for (const y of [0.04, 0.68]) G.box(n, x0, x1, y0 + y, y0 + y + 0.035, z, z + 0.03, iron, 'ft', 0);
    const m = Math.round((x1 - x0) / 0.22), w = (x1 - x0) / m, q = (a, b, c, d) => n.quad(G.p(a, b, z + 0.02), G.p(c, d, z + 0.02), G.p(c, d + 0.03, z + 0.02), G.p(a, b + 0.03, z + 0.02), null, iron);
    for (let i = 0; i <= m; i++) { const x = x0 + w * i; if (i && i < m) { G.box(n, x - 0.011, x + 0.011, y0, y0 + 0.8, z, z + 0.025, iron, 'f', 0); pg(n, G, [[x - 0.03, y0 + 0.78, z + 0.026], [x + 0.03, y0 + 0.78, z + 0.026], [x, y0 + 0.92, z + 0.026]], [0, 0, 1], iron); } }
    for (let i = 0; i < m; i++) {
      const x = x0 + w * i, c = x + w / 2;
      if (!fancy) { q(x, y0 + 0.08, x + w, y0 + 0.64); q(x, y0 + 0.64, x + w, y0 + 0.08); continue; }
      for (const y of [0.18, 0.57]) for (let j = 0; j < 6; j++) { const a = j * Math.PI / 3, b = a + Math.PI / 3, r = 0.09, s = 0.062, f = (rr, t) => G.p(c + Math.cos(t) * rr, y0 + y + Math.sin(t) * rr, z + 0.02); n.quad(f(s, a), f(r, a), f(r, b), f(s, b), null, iron); }
      q(x + 0.01, y0 + 0.36, c, y0 + 0.47); q(c, y0 + 0.47, x + w - 0.01, y0 + 0.36); q(x + 0.01, y0 + 0.36, c, y0 + 0.25); q(c, y0 + 0.25, x + w - 0.01, y0 + 0.36);
    }
  };
  const hole = (cx, w, y0, y1) => ({ x0: cx - w / 2, x1: cx + w / 2, y0, y1 });
  // 貼牆的門：壁柱 + 楣樑 + 弓形山花（pd 山花高，0 = 不要）
  const surround = (G, h, pd, inner = pink, pw = 0.26) => {
    const cx = (h.x0 + h.x1) / 2, a = (h.x1 - h.x0) / 2 + 0.08 + pw, y = h.y1 + 0.06;
    pilaster(G, cx - a, cx - a + pw, PL, y); pilaster(G, cx + a - pw, cx + a, PL, y);
    G.box(P, cx - a - 0.06, cx + a + 0.06, y, y + 0.12, 0, 0.16, white, 'flrd'); G.box(P, cx - a - 0.13, cx + a + 0.13, y + 0.12, y + 0.22, 0, 0.25, white, 'flrtd');
    if (pd) { arch(P, G, cx, y + 0.22, a + 0.1, pd, 0.11, 0, 0.21, white, 8); arch(P, G, cx, y + 0.22, a - 0.01, pd - 0.11, 0.09, 0, 0.13, white, 8, false, false); tymp(G, cx, y + 0.22, a - 0.01, pd - 0.11, 0.08, 0.04, inner, 8); }
  };
  // 台基：粗石、縫線，上面一道淺色的石板
  const plinth = (G, w, a = 0, b = 0) => {
    G.box(P, -a, w + b, 0, PL - 0.1, 0, 0.05, stone, 'flr', 1.1); G.box(P, -a * 2.2, w + b * 2.2, PL - 0.1, PL, 0, 0.11, pale, 'flrtd');
    G.box(n, 0, w, 0.24, 0.256, 0.05, 0.062, shade(stone, 0.6), 'f', 0);
    for (let x = 0.5, i = 0; x < w - 0.2; x += 0.85, i++) G.box(n, x, x + 0.014, i % 2 ? 0.256 : 0, i % 2 ? PL - 0.1 : 0.24, 0.05, 0.062, shade(stone, 0.6), 'f', 0);
  };
  const pipe = (G, x, y1, y0 = 0.25) => {
    const p = G.p(x, 0, 0.13), X = (p[0] - F.ax) * F.tx + (p[2] - F.az) * F.tz, Z = (p[0] - F.ax) * F.nx + (p[2] - F.az) * F.nz;
    cyl(P, F, X, Z, 0.055, 0.055, y0, y1 - 0.2, pipeC, { seg: 6 }); G.box(P, x - 0.15, x + 0.15, y1 - 0.12, y1, 0, 0.27, pipeC, 'flrd'); G.box(P, x - 0.09, x + 0.09, y1 - 0.28, y1 - 0.12, 0.03, 0.21, pipeC, 'flrd');
    for (const y of [0.8, 2.2, 3.7]) if (y < y1 - 0.5) G.box(nt, x - 0.12, x + 0.12, y, y + 0.07, 0, 0.21, pipeC, 'fltr');
  };

  // ---------------- 圖：浮雕兩種、直匾、對聯、門上的小匾
  const relief = (draw, w) => kit.art(w, 64, (g, W, H) => {
    g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, W, H); g.fillStyle = '#f0e4e2'; g.beginPath(); g.moveTo(10, 3); g.lineTo(W - 10, 3); g.lineTo(W - 3, 10); g.lineTo(W - 3, H - 10); g.lineTo(W - 10, H - 3); g.lineTo(10, H - 3); g.lineTo(3, H - 10); g.lineTo(3, 10); g.fill();
    for (const [c, d, lw] of [['#c9b5b3', 1.6, 6], ['#fbf8f4', 0, 5]]) { g.save(); g.translate(d, d); g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; draw(g, W, H); g.restore(); }
  });
  const scroll = relief((g, W, H) => {
    for (let i = 0; i < 6; i++) { const x = W * (i + 0.5) / 6, u = i % 2 ? 1 : -1; g.beginPath(); for (let a = 0; a <= 9.5; a += 0.4) { const r = 2 + a * 1.55; g.lineTo(x + Math.cos(a) * r, H / 2 + u * (Math.sin(a) * r + 2)); } g.stroke(); g.beginPath(); g.arc(x + 19, H / 2 - u * 11, 6, 0, 4); g.stroke(); }
  }, 256);
  const medal = relief((g, W, H) => { for (let i = 0; i < 5; i++) { const x = W * (i + 0.5) / 5; g.lineWidth *= 0.8; g.beginPath(); g.arc(x, H / 2, 20, 0, 7); g.stroke(); for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 0.78; g.beginPath(); g.arc(x + Math.cos(a) * 7, H / 2 + Math.sin(a) * 7, 4, 0, 7); g.stroke(); } g.lineWidth /= 0.8; } }, 256);
  const rosette = relief((g, W, H) => { for (let j = 0; j < 4; j++) { const a = j * Math.PI / 2 + 0.78; g.beginPath(); g.arc(W / 2 + Math.cos(a) * 14, H / 2 + Math.sin(a) * 14, 9, 0, 7); g.stroke(); } }, 64);
  const cjk = '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", serif', NAME = [...'華族歷史文物館'];
  const name = kit.art(64, 372, (g, W, H) => { g.fillStyle = '#15171a'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8bd55'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 44px ${cjk}`; NAME.forEach((s, i) => g.fillText(s, W / 2, H * (i + 0.5) / 7)); });
  const board = kit.art(200, 40, (g, W, H) => { g.fillStyle = '#7c1a17'; g.fillRect(0, 0, W, H); g.strokeStyle = '#d9b23f'; g.lineWidth = 3; g.strokeRect(2, 2, W - 4, H - 4); g.fillStyle = '#f0c75e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 24px ${cjk}`; NAME.forEach((s, i) => g.fillText(s, W * (i + 0.8) / 7.6, H / 2 + 1)); });
  const verse = kit.art(44, 252, (g, W, H) => { g.fillStyle = '#b3241f'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8bd55'; for (let i = 0; i < 9; i++) { const y = H * (i + 0.5) / 9, q = (i * 5) % 4, X = W / 2; g.fillRect(X - 9, y - 7 + q, 18, 2.4); g.fillRect(X - 6 + q, y + 1, 13 - q, 2.2); g.fillRect(X - 10, y + 7 - (q >> 1), 20, 2.4); g.fillRect(X - 1.2 + (q - 1.5) * 2, y - 11, 2.6, 21); g.fillRect(X - 8 + q, y + 1, 2.2, 8); if (q > 1) g.fillRect(X + 5, y - 5, 2.2, 13); } });
  const leaf = kit.art(128, 128, (g, W, H) => { // 樹籬的葉子
    g.fillStyle = '#4d6b26'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { const x = hash(i, 1) * W, y = hash(i, 2) * H, l = 34 + 24 * i / 420 + 8 * hash(i, 3); g.fillStyle = `hsl(${80 + 16 * hash(i, 4)},52%,${l}%)`; g.save(); g.translate(x, y); g.rotate(hash(i, 5) * 6.3); g.beginPath(); g.ellipse(0, 0, 7, 3.4, 0, 0, 7); g.fill(); g.restore(); }
  });
  const plaque = (G, cx, y0, y1, w, z, bg, uv) => { G.box(Q, cx - w / 2, cx + w / 2, y0, y1, 0, z, bg, 'flrtd', 0); panel(S, G, cx - w / 2 + 0.02, cx + w / 2 - 0.02, y0 + 0.03, y1 - 0.03, z + 0.02, uv, shade({ r: 1, g: 1, b: 1 }, 1.25)); };

  // ---------------- 街面的弧形雨披：楣樑 + 前面的弓形山花 + 褐粉色的拱頂 + 兩片斜切的側板（白色捲渦托座）
  const PR = 1.38, canopy = (G, cx) => {
    const a = 1.5, y = 3.42, ye = 3.66, h = 0.87, px = 1.16;
    G.box(P, cx - a + 0.08, cx + a - 0.08, y, y + 0.08, 0, PR - 0.08, white, 'flr'); G.box(P, cx - a + 0.04, cx + a - 0.04, y + 0.08, y + 0.16, 0, PR - 0.04, white, 'flrd'); G.box(P, cx - a, cx + a, y + 0.16, ye, 0, PR, white, 'flrtd');
    G.box(P, cx - a + 0.08, cx + a - 0.08, y, y + 0.05, 0, PR - 0.08, pink, 'd', 3, 1.3);
    arch(P, G, cx, ye, a - 0.02, h, 0.1, PR - 0.16, PR - 0.01, white, 12, true); arch(P, G, cx, ye, a - 0.12, h - 0.1, 0.09, PR - 0.16, PR - 0.05, white, 12, false, false); tymp(G, cx, ye, a - 0.12, h - 0.1, 0.08, PR - 0.1, pink, 12);
    pg(P, G, arcPts(cx, ye, a - 0.06, h - 0.05, 0, 8).map((p) => [...p, PR - 0.14]), [0, 0, -1], pink); // 山花的背板（擋住從後面漏進來的陽光）
    const o = arcPts(cx, ye + 0.05, a - 0.06, h - 0.07, 0, 12); // 拱頂：一條一條深淺不一（雨水和灰塵的痕跡）
    for (let i = 0; i < 12; i++) { const p = o[i], q = o[i + 1], u = [(p[0] + q[0]) / 2 - cx, 0.6, 0]; for (const [za, zb, j] of [[0, 0.62, 1], [0.62, PR - 0.16, 2]]) pg(P, G, [[...p, zb], [...q, zb], [...q, za], [...p, za]], u, hoodC, 1.05 + 0.3 * hash(i, j, cx)); }
    for (const s of [-1, 1]) G.box(P, s < 0 ? cx - a + 0.02 : cx + a - 0.12, s < 0 ? cx - a + 0.12 : cx + a - 0.02, ye, ye + 0.07, 0, PR - 0.16, hoodC, 'flrt');
    for (const s of [-1, 1]) {
      const c = cx + s * px, xo = c + s * 0.05, xi = c - s * 0.05;
      pilaster(G, c - 0.13, c + 0.13, PL, y, 0.12);
      // 側板下緣：從前端斜下來、捲一下、再彎回柱子上（z, y）
      const L = [[PR - 0.16, y], [PR - 0.2, 3.28], [0.58, 2.46], [0.5, 2.36], [0.36, 2.3], [0.24, 2.16], [0.2, 1.98]];
      for (const [x, d] of [[xo, s], [xi, -s]]) { pg(P, G, [[x, y, 0.1], ...L.slice(0, 3).map(([z, yy]) => [x, yy, z]), [x, 2.46, 0.1]], [d, 0, 0], pink, 0.94); pg(P, G, [[x, 2.46, 0.1], ...L.slice(2).map(([z, yy]) => [x, yy, z]), [x, 1.98, 0.1]], [d, 0, 0], white, 0.94); }
      for (let i = 0; i < L.length - 1; i++) { // 白色的邊條（比側板寬、包住下緣）
        const [z0, y0] = L[i], [z1, y1] = L[i + 1], dz = z1 - z0, dy = y1 - y0, l = Math.hypot(dz, dy), nz = -dy / l, ny = dz / l, t = 0.05, r = 0.07, xs = [c - 0.09, c + 0.09];
        const q = (z, yy, k) => [z + nz * k, yy + ny * k], o0 = q(z0, y0, t), o1 = q(z1, y1, t), i0 = q(z0, y0, -r), i1 = q(z1, y1, -r);
        pg(P, G, [[xs[0], o0[1], o0[0]], [xs[1], o0[1], o0[0]], [xs[1], o1[1], o1[0]], [xs[0], o1[1], o1[0]]], [0, ny, nz], white, 0.95);
        for (const [x, d] of [[xs[0], -1], [xs[1], 1]]) pg(P, G, [[x, o0[1], o0[0]], [x, o1[1], o1[0]], [x, i1[1], i1[0]], [x, i0[1], i0[0]]], [d, 0, 0], white);
      }
      const R = []; for (let j = 0; j < 6; j++) R.push([Math.cos(j * Math.PI / 3) * 0.1 + 0.6, Math.sin(j * Math.PI / 3) * 0.1 + 2.43]); // 捲渦
      for (const [x, d] of [[c - 0.12, -1], [c + 0.12, 1]]) pg(P, G, R.map(([z, yy]) => [x, yy, z]), [d, 0, 0], white, 0.96);
      R.forEach(([z, yy], j) => { const [z2, y2] = R[(j + 1) % 6]; pg(P, G, [[c - 0.12, yy, z], [c + 0.12, yy, z], [c + 0.12, y2, z2], [c - 0.12, y2, z2]], [0, (yy + y2) / 2 - 2.43, (z + z2) / 2 - 0.6], white, 0.9); });
      G.box(nt, c - 0.07, c + 0.07, y - 0.2, y, PR - 0.22, PR - 0.1, white, 'fblrd'); // 前端垂下來的小墜子
    }
  };

  // ---------------- 台階（牆面座標，往外）：n 階，第一階是門口的平台
  const stairs = (G, cx, w, m, tr) => { for (let i = 0; i < m; i++) { const e = 0.16 * i; G.box(P, cx - w / 2 - e, cx + w / 2 + e, 0, (PL - 0.03) * (m - i) / m, 0.05, 0.05 + tr * (i + 1) + 0.1, step, 'flrt', 2, i % 2 ? 0.94 : 1); } };

  // ---------------- 大廳
  for (const { G, w, side } of rectWalls(F, -HX, HX, Z0, Z1)) {
    if (side === 'front') {
      const ds = [w / 2 - 2.6, w / 2 + 2.6].map((c) => hole(c, 1.6, PL, 3.36));
      wall(P, G, 0, w, PL, CY, ds, pink, { depth: 0.34 }); plinth(G, w, 0.05, 0.05);
      for (const h of ds) { const c = (h.x0 + h.x1) / 2; leaves(G, h, -0.33); grille(G, h.x0, h.x1, PL + 0.04, -0.06); canopy(G, c); stairs(G, c, 2.3, 4, 0.37); }
      const c = w / 2; pilaster(G, c - 0.3, c + 0.3, PL, CY, 0.08, pink); frame(P, G, c - 0.27, c + 0.27, 1.05, 4.75, 0.08, 0.05, 0.03, white); // 中間的壁柱和直匾
      plaque(G, c, 1.4, 4.1, 0.45, 0.17, dark, name);
      letters(Q, G, 'MUZIUM SEJARAH CINA', c - 2.42, 4.86, 0.27, 2.95, 0.035, bronze); letters(Q, G, 'CHINESE HISTORY MUSEUM', c + 2.42, 4.86, 0.27, 3.35, 0.035, bronze);
    } else if (side === 'back') {
      const ds = [w / 2 - 2.6, w / 2 + 2.6].map((c) => hole(c, 1.75, PL, 3.3));
      wall(P, G, 0, w, PL, CY, ds, pink, { depth: 0.4 }); plinth(G, w);
      ds.forEach((h, i) => {
        const c = (h.x0 + h.x1) / 2, m = 2.72; // 紅框玻璃門，左邊那個是入口、門楣上一塊匾
        panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.39, null, glass);
        for (const x of [h.x0, h.x0 + 0.36, h.x1 - 0.43, h.x1 - 0.07]) G.box(Q, x, x + 0.07, h.y0, h.y1, -0.39, -0.33, red, 'flr', 0);
        for (const y of [h.y0, m, h.y1 - 0.07]) G.box(Q, h.x0, h.x1, y, y + 0.07, -0.39, -0.325, red, 'ftd', 0);
        G.box(Q, c - 0.02, c + 0.02, h.y0, m, -0.39, -0.35, dark, 'flr', 0); for (const s of [-1, 1]) G.box(n, c + s * 0.1 - 0.02, c + s * 0.1 + 0.02, 1.3, 2.1, -0.35, -0.31, iron, 'flr', 0);
        if (!i) { G.box(Q, h.x0 + 0.08, h.x1 - 0.08, m + 0.02, m + 0.42, -0.33, -0.12, red, 'flrtd', 0); panel(S, G, h.x0 + 0.1, h.x1 - 0.1, m + 0.04, m + 0.4, -0.1, board, C('#ffffff')); }
        surround(G, h, 0.62); stairs(G, c, 2.4, 4, 0.22);
        for (const s of [-1, 1]) { const x = c + s * 1.12, a = G.p(x, 1.45, 0.25), b = G.p(x, 1.05, 0.95); rod(n, a, b, 0.025, 0.025, dark); rod(n, G.p(x, 0.5, 0.25), a, 0.022, 0.022, dark); rod(n, G.p(x, 0.1, 0.95), b, 0.022, 0.022, dark); }
      });
      for (const x of [0.02, w - 0.34]) pilaster(G, x, x + 0.32, PL, CY, 0.1);
      pilaster(G, w / 2 - 0.3, w / 2 + 0.3, PL, CY, 0.07, pink); plaque(G, w / 2, 1.25, 4.3, 0.42, 0.17, dark, name);
      for (const x of [0.72, w - 0.72]) plaque(G, x, 1.25, 4.3, 0.4, 0.09, red, verse);
      for (const x of [1.12, w - 1.12]) pipe(G, x, CY, 0.62);
    } else {
      const X = side === 'right' ? (z) => Z1 - z : (z) => z - Z0, d = hole(X(3.0), 1.65, PL, 3.42), yw = X(WZ);
      wall(P, G, side === 'right' ? 0 : yw, side === 'right' ? yw : w, PL, CY, [d], pink, { depth: 0.34 });
      wall(P, G, side === 'right' ? yw : 0, side === 'right' ? w : yw, 3.9, CY, [], pink); // 側翼上面露出來的那一段
      if (side === 'right') plinth(G, yw, 0.05); else plinth(site.sub(-HX, WZ, 3), w - yw, 0, 0.05);
      leaves(G, d, -0.33); grille(G, d.x0, d.x1, PL + 0.04, -0.06, side === 'right'); surround(G, d, 0.85, pink, 0.3);
      const c = X(-1.65); pilaster(G, c - 0.24, c + 0.24, PL, CY, 0.09, pale); frame(P, G, c - 0.17, c + 0.17, 1.2, 4.7, 0.09, 0.05, 0.025, white);
      pipe(G, X(8.05), CY); pipe(G, X(-2.65), CY);
      if (side === 'right') { // 電表箱
        const m = X(7.25); G.box(Q, m - 0.28, m + 0.28, 1.45, 2.15, 0.02, 0.24, paint('#e2d3d1', 1.3), 'flrtd', 0); G.box(n, m + 0.08, m + 0.2, 1.9, 2.05, 0.24, 0.255, C('#4a5056'), 'f', 0);
        for (const x of [-0.1, 0.04]) G.box(n, m + x, m + x + 0.07, 0.05, 1.45, 0.12, 0.19, paint('#e2d3d1', 1.3), 'flr', 0);
      }
    }
  }
  // 街面兩個轉角的大壁柱：轉角整塊凸出來，兩面都有鑲板
  for (const s of [-1, 1]) {
    const W = 1.2, D = 1.02, bx = (y0, y1, p, f = 'fblr') => F.box(P, s > 0 ? HX - W - (p - 0.1) : -HX - p, s > 0 ? HX + p : -HX + W + (p - 0.1), y0, y1, Z1 - D - (p - 0.1), Z1 + p, white, f);
    bx(PL, CY, 0.1); bx(PL, PL + 0.24, 0.18, 'fblrt'); bx(1.28, 1.36, 0.16, 'fblrtd'); bx(4.72, 4.8, 0.16, 'fblrtd'); bx(4.8, 4.86, 0.19, 'fblrtd');
    for (const { G, w, side } of rectWalls(F, -HX, HX, Z0, Z1)) {
      const at = side === 'front' ? (s > 0 ? [w - W, w + 0.1] : [-0.1, W]) : side === 'right' && s > 0 ? [-0.1, D] : side === 'left' && s < 0 ? [w - D, w + 0.1] : null;
      if (at) { panel(P, G, at[0] + 0.22, at[1] - 0.22, 1.56, 4.54, 0.122, [at[0] / 3, 0.52, at[1] / 3, 1.51], white, 0.8); frame(P, G, at[0] + 0.18, at[1] - 0.18, 1.52, 4.58, 0.1, 0.05, 0.055, white); }
    }
  }
  // 線腳、女兒牆、壓頂。clip：側翼貼著大廳的那一側不往裡面凸
  const ring = (x0, x1, z0, z1, layers, cl = [1, 1]) => { layers.forEach(([a, b, p], i) => F.box(P, x0 - p * cl[0], x1 + p * cl[1], a, b, z0 - p, z1 + p, white, i < layers.length - 1 ? 'fblrd' : 'fblrtd')); };
  const parapet = (x0, x1, z0, z1, y0, y1, t, sides) => {
    if (sides.includes('f')) F.box(P, x0, x1, y0, y1, z1 - t, z1, white, 'fblr'); if (sides.includes('b')) F.box(P, x0, x1, y0, y1, z0, z0 + t, white, 'fblr');
    const c = (a, b, u, v) => F.box(P, a, b, y1, y1 + 0.1, u, v, white, 'fblrtd'), e = 0.08, xa = sides.includes('l') ? x0 - e : x0, xb = sides.includes('r') ? x1 + e : x1;
    c(xa, xb, z1 - t - e, z1 + e); c(xa, xb, z0 - e, z0 + t + e);
    if (sides.includes('l')) { F.box(P, x0, x0 + t, y0, y1, z0 + t, z1 - t, white, 'lr'); c(x0 - e, x0 + t + e, z0 + t + e, z1 - t - e); }
    if (sides.includes('r')) { F.box(P, x1 - t, x1, y0, y1, z0 + t, z1 - t, white, 'lr'); c(x1 - t - e, x1 + e, z0 + t + e, z1 - t - e); }
  };
  ring(-HX, HX, Z0, Z1, [[CY, CY + 0.1, 0.08], [CY + 0.1, CY + 0.2, 0.14], [CY + 0.2, CY + 0.32, 0.21], [CY + 0.32, CY + 0.42, 0.29], [CY + 0.42, CY + 0.5, 0.35]]);
  const FY = CY + 0.5; parapet(-HX, HX, Z0, Z1, FY, TOP - 0.1, 0.28, 'fblr');
  hipRoof(site.K('tile'), F, -HX + 0.2, HX - 0.2, Z0 + 0.2, Z1 - 0.2, FY + 0.2, 1.05, 0, roofC);
  for (const { G, w } of rectWalls(F, -HX, HX, Z0, Z1)) { // 女兒牆上的浮雕：捲草、團花輪流
    const m = Math.round((w - 1.9) / 1.75) | 1, d = (w - 1.9) / m; for (let i = 0; i < m; i++) panel(S, G, 0.95 + d * i + 0.08, 0.95 + d * (i + 1) - 0.08, FY + 0.18, TOP - 0.2, 0.022, i % 2 ? medal : scroll, shade(C('#ffffff'), 1.9));
  }
  // 四角：線腳跟著凸出來、方座、寶瓶
  for (const sx of [-1, 1]) for (const sz of [0, 1]) {
    const b = (w, o, y0, y1, f = 'fblrt') => { const zf = sz ? Z1 : Z0, zi = sz ? -1 : 1; const xs = [sx * (HX + o), sx * (HX + o - w)].sort((a, c) => a - c), zs = [zf - zi * o, zf - zi * (o - w)].sort((a, c) => a - c); F.box(P, xs[0], xs[1], y0, y1, zs[0], zs[1], white, f); };
    if (sz) for (const [a, c, p] of [[0, 0.1, 0.14], [0.1, 0.2, 0.2], [0.2, 0.32, 0.27], [0.32, 0.42, 0.35], [0.42, 0.52, 0.41]]) b(1.18 + p, p, CY + a, CY + c, a < 0.4 ? 'fblrd' : 'fblrtd');
    b(0.86, 0.1, FY, TOP + 0.02); b(0.98, 0.16, TOP + 0.02, TOP + 0.1, 'fblrtd');
    const x = sx * (HX - 0.32), z = sz ? Z1 - 0.32 : Z0 + 0.32, Y = TOP + 0.1, r = 0.3;
    F.box(P, x - r, x + r, Y, Y + 0.48, z - r, z + r, white, 'fblr'); F.box(P, x - r - 0.05, x + r + 0.05, Y + 0.48, Y + 0.54, z - r - 0.05, z + r + 0.05, white, 'fblrtd');
    for (const { G, w } of rectWalls(F, x - r, x + r, z - r, z + r)) panel(site.N('lsign'), G, 0.1, w - 0.1, Y + 0.05, Y + 0.44, 0.022, rosette, shade(C('#ffffff'), 1.9));
    lathe(P, F, x, z, [[0.15, 0.54], [0.27, 0.66], [0.27, 0.77], [0.12, 0.87], [0.18, 0.94], [0.17, 1.03], [0.001, 1.09]].map(([a, y]) => [a, Y + y]), white, { seg: 8 });
  }
  { // 右前角女兒牆上的鍛鐵飾件
    const x = HX - 0.14, z = Z1 - 1.25, g = C('#cdb67a'), q = (za, ya, zb, yb, r = 0.014) => rod(n, F.p(x, ya, za), F.p(x, yb, zb), r, r, g, { seg: 3 });
    q(z, TOP, z, 8.2, 0.02); rod(n, F.p(x, 8.2, z), F.p(x, 8.42, z), 0.02, 0.001, g, { seg: 3 });
    for (const [a, b, c, d] of [[-0.2, 7.5, 0.2, 7.5], [-0.2, 7.78, 0.2, 7.78], [-0.2, 7.5, -0.2, 7.78], [0.2, 7.5, 0.2, 7.78], [-0.2, 7.5, 0, 7.78], [0, 7.5, 0.2, 7.78]]) q(z + a, b, z + c, d);
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const f = (j) => [z + s * (0.1 + Math.cos(j * 1.2) * 0.085), 6.84 + Math.sin(j * 1.2) * 0.085], a = f(i), b = f(i + 1); q(a[0], a[1], b[0], b[1]); }
    for (const s of [-1, 1]) q(z, 7.05, z + s * 0.12, 7.22);
  }

  // ---------------- 兩間白色側翼：三面都有一個門，上面一道彎的小山牆
  const gable = (G, cx, a, h) => { // 山牆比女兒牆高一點：前面的拱、裡面的板、背面也封起來
    const y = WY + 0.32; arch(P, G, cx, y, a, h, 0.1, -0.24, 0.13, white, 8); tymp(G, cx, y, a, h, 0.09, 0.05, white, 8);
    pg(P, G, arcPts(cx, y, a, h, 0, 8).map((p) => [...p, -0.24]), [0, 0, -1], white, 0.9);
    G.box(nt, cx - 0.09, cx + 0.09, y + h - 0.24, y + h + 0.05, 0.1, 0.19, white, 'flrtd'); // 拱心石
  };
  for (const s of [-1, 1]) {
    const x0 = s < 0 ? -WX : HX, x1 = s < 0 ? -HX : WX, out = s < 0 ? 'left' : 'right';
    for (const { G, w, side } of rectWalls(F, x0, x1, Z0, WZ)) {
      if (side !== 'front' && side !== 'back' && side !== out) continue;
      const o = side === out, c = o ? w / 2 : side === 'front' ? w / 2 - s * 0.1 : w / 2 - 0.05, h = hole(c, o ? 1.3 : 1.05, PL, o ? 2.88 : 3.05);
      wall(P, G, 0, w, PL, WY, [h], white, { depth: 0.26 }); plinth(G, w, o || (side === 'front') === (s < 0) ? 0.05 : 0, o || (side === 'front') === (s > 0) ? 0.05 : 0);
      leaves(G, h, -0.25, { n: 2, lights: false, col: side === 'back' ? C('#6a4433') : door });
      if (side === 'back') grille(G, h.x0, h.x1, PL + 0.04, -0.05, false);
      surround(G, h, o ? 0.42 : 0, white, 0.22); gable(G, c, o ? 1.05 : 0.95, 0.72);
      const e = (side === 'front') === (s > 0); // 轉角壁柱（貼著大廳的那一端不要）
      for (const x of o ? [0, w - 0.36] : [e ? w - 0.36 : 0]) pilaster(G, x, x + 0.36, PL, WY, 0.09);
    }
    const cl = s < 0 ? [1, 0] : [0, 1];
    ring(x0, x1, Z0, WZ, [[WY, WY + 0.08, 0.07], [WY + 0.08, WY + 0.18, 0.13], [WY + 0.18, WY + 0.26, 0.2], [WY + 0.26, WY + 0.32, 0.25]], cl);
    parapet(x0, x1, Z0, WZ, WY + 0.32, WTOP - 0.1, 0.22, s < 0 ? 'fbl' : 'fbr');
    pg(P, F, [[x0, WY + 0.36, Z0], [x1, WY + 0.36, Z0], [x1, WY + 0.36, WZ], [x0, WY + 0.36, WZ]], [0, 1, 0], roofC, 1);
  }

  // ---------------- 兩個花圃：石邊、土、修剪過的樹籬、黑鐵欄杆（金色尖頭）、外圈一排矮的草花
  const green = shade(C('#7d9f3e'), 0.95);
  const hedge = (x0, x1, z0, z1, y1) => { // 表面坑坑窪窪的方塊：同一個點的抖動一樣，不會裂開
    const nx = Math.max(2, Math.round((x1 - x0) / 0.44)), nz = Math.max(2, Math.round((z1 - z0) / 0.44)), ny = 2, y0 = 0.1;
    const v = (i, j, k) => { const X = x0 + (x1 - x0) * i / nx, Z = z0 + (z1 - z0) * k / nz, r = (q) => (hash(X * 3.1 + q, Z * 2.7, j) - 0.5) * 0.26; return F.p(X + r(1), y0 + (y1 - y0) * j / ny + (j ? r(5) : 0), Z + r(9)); };
    const f = (a, b, c, d, g) => { const k = (0.6 + 0.5 * g) * (0.65 + 0.75 * hash(a[0], a[2], a[1])); S.quad(a, b, c, d, leaf, { r: 1.1, g: 1.1, b: 1.1 }, [k * (g < 0.4 ? 0.7 : 1), k * (g < 0.4 ? 0.7 : 1), k, k]); };
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) { f(v(i, j, nz), v(i + 1, j, nz), v(i + 1, j + 1, nz), v(i, j + 1, nz), j / ny); f(v(i + 1, j, 0), v(i, j, 0), v(i, j + 1, 0), v(i + 1, j + 1, 0), j / ny); }
      for (let k = 0; k < nz; k++) { f(v(nx, j, k + 1), v(nx, j, k), v(nx, j + 1, k), v(nx, j + 1, k + 1), j / ny); f(v(0, j, k), v(0, j, k + 1), v(0, j + 1, k + 1), v(0, j + 1, k), j / ny); }
    }
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) f(v(i, ny, k + 1), v(i + 1, ny, k + 1), v(i + 1, ny, k), v(i, ny, k), 1);
  };
  const GX = 8.0, GZ = 3.7, BZ = 4.5, BX = 8.75; // 欄杆的外緣、花圃石邊的外緣
  for (const s of [-1, 1]) {
    const X = (a, b) => (s > 0 ? [a, b] : [-b, -a]), bx = (B, a, b, y0, y1, z0, z1, col, f = 'fblrt', m = 0) => { const [p, q] = X(a, b); F.box(B, p, q, y0, y1, z0, z1, col, f, m); };
    bx(P, BX - 0.14, BX, 0, 0.15, WZ + 0.13, BZ, step, 'fblrt', 2); bx(P, HX + 0.12, BX - 0.14, 0, 0.15, BZ - 0.14, BZ, step, 'fblrt', 2);
    bx(Q, HX + 0.05, BX - 0.14, 0, 0.09, WZ + 0.06, BZ - 0.14, C('#5b4030'), 't');
    const H = (a, b, z0, z1, y) => { const [p, q] = X(a, b); hedge(p, q, z0, z1, y); };
    H(6.2, 7.75, 1.55, 3.45, 1.12); H(6.35, 7.75, -1.15, 0.95, 1.05);
    const bar = (x, z) => { // 直桿：十字交叉的兩片
      const w = 0.013; for (const [dx, dz] of [[w, 0], [0, w]]) { na.quad(F.p(x - dx, 0.1, z - dz), F.p(x + dx, 0.1, z + dz), F.p(x + dx, 1.42, z + dz), F.p(x - dx, 1.42, z - dz), null, dark); } na.quad(F.p(x - 0.024, 1.45, z + 0.024 * s), F.p(x, 1.4, z), F.p(x + 0.024, 1.45, z - 0.024 * s), F.p(x, 1.6, z), null, gold);
    };
    const m1 = 9, m2 = 25; for (let i = 0; i < m1; i++) bar(s * (HX + 0.32 + (GX - HX - 0.32) * i / m1), GZ); for (let i = 0; i <= m2; i++) bar(s * GX, GZ - (GZ - WZ - 0.1) * i / m2);
    for (const y of [0.3, 1.28]) { bx(Q, HX + 0.2, GX, y, y + 0.05, GZ - 0.02, GZ + 0.02, dark, 'fbtd'); bx(Q, GX - 0.02, GX + 0.02, y, y + 0.05, WZ + 0.02, GZ, dark, 'lrtd'); }
    for (const [x, z] of [[HX + 0.24, GZ], [GX, GZ], [GX, 0.4], [GX, WZ + 0.14]]) bx(Q, x - 0.04, x + 0.04, 0.09, 1.46, z - 0.04, z + 0.04, dark);
    const tuft = (x, z, i) => { for (let j = 0; j < 4; j++) { const a = j * 1.57 + hash(i, j) * 0.8, r = 0.16 + 0.12 * hash(j, i), h = 0.24 + 0.2 * hash(i, j, 3), c = Math.cos(a), d = Math.sin(a), k = 0.8 + 0.5 * hash(i, j, 7); na.quad(F.p(x - d * 0.03, 0.09, z + c * 0.03), F.p(x + d * 0.03, 0.09, z - c * 0.03), F.p(x + c * r * 0.6 + d * 0.025, 0.09 + h, z + d * r * 0.6 - c * 0.025), F.p(x + c * r, 0.06 + h * 0.9, z + d * r), null, green, [k * 0.6, k * 0.6, k * 1.1, k * 1.2]); } };
    for (let i = 0; i < 7; i++) tuft(s * (6.0 + i * 0.34), 4.06 + 0.1 * (hash(i, 1) - 0.5), i); for (let i = 0; i < 17; i++) tuft(s * (8.32 + 0.1 * (hash(i, 2) - 0.5)), 3.95 - i * 0.4, i + 20);
  }

  // ---------------- 碰撞：大廳、側翼整塊實心；花圃欄杆和石邊；雨披的柱子貼著牆；台階擋住
  site.solid(-HX, HX, Z0 - 0.1, Z1 + 0.1); site.solid(-WX, -HX, Z0, WZ); site.solid(HX, WX, Z0, WZ);
  for (const s of [-1, 1]) {
    site.seg(s * HX, GZ, s * GX, GZ); site.seg(s * GX, GZ, s * GX, WZ);
    for (const d of [-1, 1]) site.post(s * 2.6 + d * 1.16, Z1 + 0.12, 0.2);
    site.solid(s * 2.6 - 1.55, s * 2.6 + 1.55, Z1, Z1 + 1.55); site.solid(s * 2.6 - 1.55, s * 2.6 + 1.55, Z0 - 0.98, Z0);
  }
}
