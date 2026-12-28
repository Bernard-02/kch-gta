// 大伯公廟 C 部分：山門（壽山亭）、慈善信託委員會、紅圍牆、圓拱棚、綠色拱形雨廊、花崗岩門柱和鐵門、兩座六角化寶爐、銅香爐、不鏽鋼三層香爐。
// 平面和高度在 tpk_plan.js；參考照片和尺寸在 /home/claude/refs/landmarks/NOTES_tpk.md（tpk_cm_gate_*、tpk_sv7～sv11、tpk_pano1_*）。
// 門神、壁上的人物、石雕窗、魚脊都是自己設計的，不是照片。
// 山門的座標 Q：原點 = 兩根紅磚柱「前緣線」的中點，x 往右（站在 Jalan Bukit Mata 看）、z 往馬路。
import { C, shade, fan, cyl, lathe, rod, wall, panel, Frame } from '../lmkit.js';
import { T, Y, L, BED, WALL, BURNER_S, BURNER_N, CENSER_BRONZE, CENSER_STEEL, GATE, CHARITY } from './tpk_plan.js';
import { tube, blob, spike, rng } from './hong_san_si.js';

const lerp = (a, b, t) => a + (b - a) * t, PI = Math.PI, R3 = Math.cos(PI / 6);
const X = { // 顏色
  tile: C('#2a8a4e'), tileD: C('#17603a'), red: C('#b01e24'), redD: C('#7d1a1c'), wood: C('#6e1c1a'), purple: C('#6a3338'), cream: C('#e6dcc0'), blue: C('#1f5fa8'), gold: C('#d9a930'),
  dragon: C('#2f9a58'), fire: C('#d8342a'), orange: C('#e2762a'), yellow: C('#ecc238'), sky: C('#4f97c8'), white: C('#e9e7de'), skin: C('#d9a184'), dark: C('#1d1413'),
  carved: C('#4d534f'), ramp: C('#cf7a42'), burnT: C('#285243'), soot: C('#1f1a18'), gourd: C('#c2453f'), bronze: C('#7a6a56'),
};
const HI = { r: 1, g: 1, b: 1 };
// 轉一個角度的子座標：新的正面（z）= 原來的 z 往 x 轉 a
const turn = (F, x, z, a = 0) => { const p = F.p(x, 0, z), c = Math.cos(a), s = Math.sin(a); return new Frame(p[0], p[2], F.tx * c - F.nx * s, F.tz * c - F.nz * s, F.nx * c + F.tx * s, F.nz * c + F.tz * s); };
// 平面圖上兩點（T 的 [x, z]，從外面看左 → 右）的牆面座標
const edge = (a, b) => { const p = T.p(a[0], 0, a[1]), q = T.p(b[0], 0, b[1]), l = Math.hypot(q[0] - p[0], q[2] - p[2]), tx = (q[0] - p[0]) / l, tz = (q[2] - p[2]) / l; const G = new Frame(p[0], p[2], tx, tz, -tz, tx); G.w = l; return G; };
const inv = (G, F, p) => { const q = F.p(p[0], 0, p[1]), dx = q[0] - G.ax, dz = q[2] - G.az; return [dx * G.tx + dz * G.tz, dx * G.nx + dz * G.nz]; }; // F 的 [x, z] → G 的 [x, z]
const bx = (B, F, x0, x1, y0, y1, z0, z1, c, f = 'fblrt', k = 1) => F.box(B, x0, x1, y0, y1, z0, z1, c, f, 0, k);
const nrm = (v) => { const l = Math.hypot(...v) || 1; return v.map((c) => c / l); };

// ---------------------------------------------------------------- 筒瓦
// 一條半圓的瓦管：pts 由簷口往上；s = 橫的方向。用平滑法線，每段只要 4 個三角形；每一片瓦下緣亮、上緣暗，看得出一節一節
function rib(B, F, pts, s, r, col, k = 1) {
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1], d = nrm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]], q = B.p.length / 3;
    for (const [p, rr, kk] of [[a, r * 1.05, 1.08], [b, r * 0.9, 0.84]]) for (const [e, h, m] of [[-1, 0, 0.55], [0, 1, 1.2], [1, 0, 0.62]]) {
      const w = F.p(p[0] + (s[0] * e + u[0] * h) * rr, p[1] + (s[1] * e + u[1] * h) * rr, p[2] + (s[2] * e + u[2] * h) * rr), n = nrm([s[0] * e * 0.8 + u[0] * (0.55 + h), s[1] * e * 0.8 + u[1] * (0.55 + h), s[2] * e * 0.8 + u[2] * (0.55 + h)]), c = k * kk * m;
      B.p.push(w[0], w[1], w[2]); B.n.push(F.tx * n[0] + F.nx * n[2], n[1], F.tz * n[0] + F.nz * n[2]); B.c.push(col.r * c, col.g * c, col.b * c); B.u.push(0, 0);
    }
    B.i.push(q, q + 1, q + 4, q, q + 4, q + 3, q + 1, q + 2, q + 5, q + 1, q + 5, q + 4);
  }
}
// 一片瓦屋面。S(c, v) → [x, y, z]：c 沿簷口第幾條瓦（0..n，站在外面看由左到右）、v 由簷口（0）到上緣（1）。
// o：{ col 瓦色, k 明暗, m 底面切幾段, rs 瓦管幾段（0 = 不畫瓦管）, r 瓦管半徑, ends 要不要瓦當滴水, board 封簷板顏色, under 簷下顏色, sag 簷下離屋面多少, us 簷下切幾段 }
function roofFace(site, F, S, n, o) {
  const K = site.K('tile'), P = site.K('prop'), N = site.N('prop'), m = o.m || 2, r = o.r || 0.1, col = o.col, tc = shade(col, 1.55), k = o.k ?? 1, W = (p, dy = 0) => F.p(p[0], p[1] + dy, p[2]);
  const V = [0], c = n / 2, cs = o.cs || 1; for (let j = 1; j <= m; j++) { const a = S(c, (j - 1) / m), b = S(c, j / m); V.push(V[j - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 2.4); }
  for (let i = 0; i < n; i += cs) { const e = Math.min(n, i + cs); for (let j = 0; j < m; j++) fan(K, [W(S(i, j / m)), W(S(e, j / m)), W(S(e, (j + 1) / m)), W(S(i, (j + 1) / m))], tc, k, [[i / 8, V[j]], [e / 8, V[j]], [e / 8, V[j + 1]], [i / 8, V[j + 1]]]); }
  for (let i = 0; i < n; i++) {
    const a = S(i + 0.5, 0), b = S(i + 0.5, 0.15), l = S(i + 0.3, 0), q = S(i + 0.7, 0), s = nrm([q[0] - l[0], q[1] - l[1], q[2] - l[2]]);
    if (o.rs) rib(N, F, Array.from({ length: o.rs + 1 }, (_, j) => S(i + 0.5, j / o.rs)), s, r, col, k);
    if (o.ends !== false) { // 瓦當（圓）和滴水（尖）
      const d = nrm([a[0] - b[0], 0, a[2] - b[2]]), at = (cx, cy, z = 0.03) => F.p(a[0] + s[0] * cx + d[0] * z, a[1] + s[1] * cx + cy, a[2] + s[2] * cx + d[2] * z), h = r * 1.12, w = Math.hypot(...[0, 1, 2].map((j) => S(i + 1, 0)[j] - S(i, 0)[j]));
      fan(N, Array.from({ length: 5 }, (_, j) => { const t = PI * (0.5 + 2 * j / 5); return at(Math.cos(t) * h, r * 0.4 + Math.sin(t) * h); }), shade(col, 1.35), k);
      if (i < n - 1 || o.last) fan(N, [at(w / 2 - w * 0.46, 0.015, 0.015), at(w / 2, -r * 1.05, 0.015), at(w / 2 + w * 0.46, 0.015, 0.015)], shade(col, 1.1), k);
    }
  }
  const st = o.bs || 2; if (o.board) for (let i = 0; i < n; i += st) { // 簷口：瓦邊 + 封簷板
    const j = Math.min(n, i + st), a = S(i, 0), b = S(j, 0), a2 = S(i, 0.03), b2 = S(j, 0.03), q = (p0, p1, d0, d1, cc) => fan(P, [W(p0, -d1), W(p1, -d1), W(p1, -d0), W(p0, -d0)], cc, k);
    q(a, b, 0, 0.07, X.tileD); q(a2, b2, 0.07, o.bh || 0.24, o.board);
  }
  if (o.under) { const nu = o.un || Math.ceil(n / 3), us = o.us || 1, g = o.sag || 0.2; for (let i = 0; i < nu; i++) for (let j = 0; j < us; j++) { const a = n * i / nu, b = n * (i + 1) / nu, t0 = lerp(0.03, 1, j / us), t1 = lerp(0.03, 1, (j + 1) / us), ka = o.uk ?? 0.7; fan(P, [W(S(b, t0), -g), W(S(a, t0), -g), W(S(a, t1), -g), W(S(b, t1), -g)], o.under, ka); } }
}
// 彩色的脊：紫紅底、藍底彩花、米白壓邊、深紫的頂。pts：底面中心的折線；h 高、w 寬；A 圖、rep 一張圖幾公尺（0 = 整條用一張）
function sash(site, F, pts, h, w, A, o = {}) {
  const P = site.K('prop'), SG = site.K('lsign'), n = pts.length, H = typeof h === 'function' ? h : () => h, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(...[0, 1, 2].map((j) => pts[i][j] - pts[i - 1][j])));
  const total = len[n - 1], rep = o.rep || total, y1 = o.base ?? 0.3, y2 = 0.8;
  const at = (i, s, f, ww) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, p = pts[i]; return F.p(p[0] + (b[2] - a[2]) / l * s * ww, p[1] + H(i) * f, p[2] - (b[0] - a[0]) / l * s * ww); };
  for (let i = 0; i < n - 1; i++) {
    for (const s of [1, -1]) {
      const a = s > 0 ? i : i + 1, b = s > 0 ? i + 1 : i, u0 = (len[i] % rep) / rep, u1 = Math.min(1, u0 + (len[i + 1] - len[i]) / rep), U = (j) => lerp(A[0], A[2], j === i ? u0 : u1), q = (f0, f1, ww) => [at(a, -s, f0, ww), at(b, -s, f0, ww), at(b, -s, f1, ww), at(a, -s, f1, ww)];
      fan(P, q(-0.25, y1, w / 2 + 0.02), X.purple, s > 0 ? 1 : 0.9); fan(SG, q(y1, y2, w / 2), HI, s > 0 ? 1.12 : 1, [[U(a), A[1]], [U(b), A[1]], [U(b), A[3]], [U(a), A[3]]]); fan(P, q(y2, 1, w / 2 + 0.05), X.cream, 1);
    }
    const c = w / 2 + 0.05; fan(P, [at(i, 1, 1, c), at(i + 1, 1, 1, c), at(i + 1, -1, 1, c), at(i, -1, 1, c)].reverse(), X.purple, 1.15);
  }
  for (const [i, f] of o.caps || [[0, 0], [n - 1, 1]]) { const q = (f0, f1, ww, c) => { const v = [at(i, 1, f0, ww), at(i, -1, f0, ww), at(i, -1, f1, ww), at(i, 1, f1, ww)]; fan(P, f ? v : v.reverse(), c, 0.95); }; q(-0.25, y1, w / 2 + 0.02, X.purple); q(y1, y2, w / 2, X.blue); q(y2, 1, w / 2 + 0.05, X.cream); }
}
// 有圖的浮雕：一片格子，照 z(u, v) 凸出來，平滑的法線（門神、牆上的人物）
function relief(B, G, x0, x1, y0, y1, z, uv, nx, ny) {
  const s = B.p.length / 3, e = 0.01, P = (u, v) => [lerp(x0, x1, u), lerp(y0, y1, v), z(u, v)];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
    const u = i / nx, v = j / ny, p = P(u, v), dx = (z(Math.min(1, u + e), v) - z(Math.max(0, u - e), v)) / (2 * e * (x1 - x0)), dy = (z(u, Math.min(1, v + e)) - z(u, Math.max(0, v - e))) / (2 * e * (y1 - y0)), n = nrm([-dx * 0.8, -dy * 0.8, 1]), w = G.p(...p), t = uv(u, v);
    B.p.push(w[0], w[1], w[2]); B.n.push(G.tx * n[0] + G.nx * n[2], n[1], G.tz * n[0] + G.nz * n[2]); B.c.push(1.08, 1.08, 1.08); B.u.push(t[0], t[1]);
  }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = s + j * (nx + 1) + i; B.i.push(q, q + 1, q + nx + 2, q, q + nx + 2, q + nx + 1); }
}

// ---------------------------------------------------------------- 圖（都是自己畫的）
const curl = (g, x, y, r, dir = 1) => { g.beginPath(); for (let i = 0; i <= 14; i++) { const t = i / 14, a = dir * t * 7.5, q = r * (1 - t * 0.85); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } g.stroke(); };
const dot = (g, x, y, rx, ry, c, a = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry ?? rx, a, 0, 7); g.fill(); };
const poly = (g, pts, c, line) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } if (line) { g.strokeStyle = line; g.stroke(); } };
function makeArt(kit) {
  const brick = kit.art(130, 104, (g, W, H) => { // 紅色釉面磚：一排十層
    const r = rng(5); g.fillStyle = '#651a1b'; g.fillRect(0, 0, W, H); const h = H / 10, w = W / 4;
    for (let j = 0; j < 10; j++) for (let i = -1; i < 5; i++) { const x = (i + (j % 2) / 2) * w, v = r(); g.fillStyle = `rgb(${150 + v * 36 | 0},${26 + v * 16 | 0},${28 + v * 14 | 0})`; g.fillRect(x + 0.7, j * h + 0.7, w - 1.4, h - 1.4); g.fillStyle = 'rgba(255,150,130,0.16)'; g.fillRect(x + 1, j * h + 1, w - 2, 1.6); }
  });
  const tiles = kit.art(104, 104, (g, W, H) => { // 山門的紅方磚（20 公分）
    const r = rng(9); g.fillStyle = '#d2574f'; g.fillRect(0, 0, W, H); const s = W / 5;
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const v = r(); g.fillStyle = `rgb(${168 + v * 22 | 0},${20 + v * 10 | 0},${26 + v * 10 | 0})`; g.fillRect(i * s + 0.6, j * s + 0.6, s - 1.2, s - 1.2); }
  });
  const fish = kit.art(440, 42, (g, W, H) => { // 正脊：藍底、一排紅金魚、下面白浪
    const r = rng(21); g.fillStyle = '#1c5a9f'; g.fillRect(0, 0, W, H); g.lineCap = 'round';
    g.strokeStyle = '#3f8ad0'; g.lineWidth = 1.5; for (let i = 0; i < 40; i++) curl(g, r() * W, r() * H * 0.6, 4 + r() * 4, i % 2 ? 1 : -1);
    for (let i = 0; i < 30; i++) { const x = (i + 0.5) * W / 30; g.strokeStyle = '#eef3f4'; g.lineWidth = 2.6; g.beginPath(); g.arc(x, H + 2, 9, PI, PI * 2); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = '#a9cfe6'; g.beginPath(); g.arc(x, H + 2, 5, PI, PI * 2); g.stroke(); dot(g, x + 7, H - 11, 1.8, 1.8, '#ffffff'); }
    for (let i = 0; i < 13; i++) { const x = (i + 0.5) * W / 13, y = 13 + (i % 2) * 6, d = i < 6.5 ? 1 : -1, c = ['#e2452a', '#ee7a2c'][i % 2]; dot(g, x, y, 8, 4.6, c, 0.15 * d); poly(g, [[x - 6 * d, y], [x - 14 * d, y - 6], [x - 12 * d, y], [x - 14 * d, y + 6]], c); poly(g, [[x - 3, y - 4], [x + 3 * d, y - 9], [x + 4, y - 3]], '#f3b23c'); dot(g, x + 5 * d, y - 1, 1.2, 1.2, '#20120e'); }
    g.fillStyle = '#ece3c8'; g.fillRect(0, 0, W, 3); g.fillRect(0, H - 2, W, 2);
  });
  const flower = kit.art(256, 28, (g, W, H) => { // 垂脊、戧脊：藍底小花
    const r = rng(33); g.fillStyle = '#1f5fa8'; g.fillRect(0, 0, W, H); g.strokeStyle = '#4f9ad6'; g.lineWidth = 1.6; g.lineCap = 'round'; for (let i = 0; i < 26; i++) curl(g, r() * W, H / 2 + (r() - 0.5) * 12, 3 + r() * 4, i % 2 ? 1 : -1);
    for (let i = 0; i < 8; i++) { const x = (i + 0.5) * W / 8, y = H / 2, c = ['#d8322a', '#eebf3a'][i % 2]; for (let j = 0; j < 5; j++) dot(g, x + Math.cos(j * 1.257) * 4, y + Math.sin(j * 1.257) * 4, 3.2, 3.2, c); dot(g, x, y, 2, 2, i % 2 ? '#c2401f' : '#f5dc8a'); g.fillStyle = '#3a9a58'; g.fillRect(x + 8, y - 1, 5, 2.4); }
    g.fillStyle = '#ece3c8'; g.fillRect(0, 0, W, 2.5); g.fillRect(0, H - 3, W, 3);
  });
  const lotus = kit.art(160, 66, (g, W, H) => { // 山花：藍底紅蓮花、綠葉
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#2f86b8'); q.addColorStop(1, '#6fc3cf'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.lineCap = 'round';
    for (const s of [-1, 1]) { g.strokeStyle = '#2d7a3c'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2, H * 0.86); g.quadraticCurveTo(W / 2 + s * 34, H * 0.5, W / 2 + s * 70, H * 0.84); g.stroke(); for (let i = 0; i < 6; i++) { const x = W / 2 + s * (24 + i * 9), y = H * (0.72 + 0.1 * Math.sin(i * 2)) - (i < 4 ? 7 : 0); dot(g, x, y, 7, 4, i % 2 ? '#3a9a48' : '#2a7f3e', s * (0.6 - i * 0.3)); } }
    for (const [n, r0, c, y] of [[7, 21, '#c8301f', 0], [5, 16, '#e25238', 3], [3, 11, '#f08a68', 6]]) for (let i = 0; i < n; i++) { const a = PI * (0.08 + 0.84 * i / (n - 1)); g.save(); g.translate(W / 2, H * 0.8 + y * 0.4); g.rotate(-a + PI / 2); poly(g, [[0, 0], [-4.5, -r0 * 0.55], [0, -r0], [4.5, -r0 * 0.55]], c, '#8e1e14'); g.restore(); }
    g.fillStyle = '#e6dcc0'; g.fillRect(0, H - 3, W, 3);
  });
  const plaque = kit.art(200, 84, (g, W, H) => { // 木匾：亭山壽（右到左）
    g.fillStyle = '#c99a2e'; g.fillRect(0, 0, W, H); g.fillStyle = '#4a2016'; g.fillRect(6, 6, W - 12, H - 12); g.strokeStyle = '#e8c25a'; g.lineWidth = 1.5; g.strokeRect(9.5, 9.5, W - 19, H - 19);
    g.font = '900 46px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'亭山壽'].forEach((t, i) => { const x = W * (0.25 + 0.25 * i), y = H * 0.53; g.fillStyle = '#2a0f0a'; g.fillText(t, x + 1.5, y + 1.8); g.fillStyle = '#f0c755'; g.fillText(t, x, y); });
  });
  const red = '#b0443a', zh = kit.art(480, 42, (g, W, H) => { g.fillStyle = red; g.fillRect(0, 0, W, H); g.font = '900 36px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; const s = '古晉華人慈善信託委員會'; [...s].forEach((t, i) => { const x = W * (i + 0.5) / s.length, y = H * 0.54; g.fillStyle = '#6b3a12'; g.fillText(t, x + 1.4, y + 1.6); g.fillStyle = '#eab93a'; g.fillText(t, x, y); }); });
  const en = kit.art(620, 26, (g, W, H) => { g.fillStyle = red; g.fillRect(0, 0, W, H); g.font = '700 25px "Barlow Condensed", "Arial Narrow", sans-serif'; g.textBaseline = 'middle'; const s = 'THE KUCHING CHINESE COMMUNITY CHARITABLE TRUST BOARD', m = g.measureText(s).width, k = (W - 6) / m; g.save(); g.translate(3, H * 0.56); g.scale(k, 1); g.fillStyle = '#6b3a12'; g.fillText(s, 1, 1); g.fillStyle = '#eab93a'; g.fillText(s, 0, 0); g.restore(); });
  const blank = kit.art(14, 26, (g, W, H) => { g.fillStyle = red; g.fillRect(0, 0, W, H); });
  const leaf = kit.art(116, 104, (g, W, H) => { // 樹籬的葉子
    const r = rng(17); g.fillStyle = '#26330f'; g.fillRect(0, 0, W, H); for (let i = 0; i < 620; i++) { const t = i / 620; dot(g, r() * W, r() * H, 3.4 + r() * 2, 1.7 + r(), [`rgb(${50 + t * 60 | 0},${72 + t * 62 | 0},22)`, `rgb(${84 + t * 80 | 0},${112 + t * 66 | 0},34)`, `rgb(${70 + t * 50 | 0},${98 + t * 50 | 0},30)`][i % 3], r() * 3.2); }
  });
  const lattice = kit.art(84, 42, (g, W, H) => { g.fillStyle = '#2a100d'; g.fillRect(0, 0, W, H); g.strokeStyle = '#a3402f'; g.lineWidth = 3.2; for (let x = -H; x < W + H; x += 10.5) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + H, H); g.moveTo(x + H, 0); g.lineTo(x, H); g.stroke(); } g.lineWidth = 4; g.strokeRect(1, 1, W - 2, H - 2); });
  const carved = kit.art(76, 104, (g, W, H) => { // 灰色石雕花窗：鏤空的花草和格子（自己設計）
    const r = rng(61); g.fillStyle = '#23231f'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; g.strokeStyle = '#7f847f'; g.lineWidth = 4; for (const x of [0.04, 0.35, 0.65, 0.96]) { g.beginPath(); g.moveTo(W * x, 0); g.lineTo(W * x, H); g.stroke(); } for (const y of [0.03, 0.26, 0.74, 0.97]) { g.beginPath(); g.moveTo(0, H * y); g.lineTo(W, H * y); g.stroke(); }
    for (let i = 0; i < 34; i++) { const x = r() * W, y = r() * H, s = 5 + r() * 5; g.strokeStyle = '#4b4f4b'; g.lineWidth = 3.4; curl(g, x + 1, y + 1.4, s, i % 2 ? 1 : -1); g.strokeStyle = ['#9ba19b', '#8b918c', '#adb2ab'][i % 3]; g.lineWidth = 2.4; curl(g, x, y, s, i % 2 ? 1 : -1); }
    for (let j = 0; j < 6; j++) dot(g, W / 2 + Math.cos(j * 1.047) * 10, H / 2 + Math.sin(j * 1.047) * 10, 7, 5, '#a2a8a1', j * 1.047); dot(g, W / 2, H / 2, 6, 6, '#c0c5bd');
  });
  const cstone = kit.art(64, 104, (g, W, H) => { // 內側石柱的淺浮雕：雲和盤繞的龍身（自己設計）
    const r = rng(47); g.fillStyle = '#474d49'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = r() * W, y = r() * H, q = 5 + r() * 4; g.strokeStyle = '#2b302d'; g.lineWidth = 3; curl(g, x + 1, y + 1.3, q, i % 2 ? 1 : -1); g.strokeStyle = ['#737b75', '#646c66', '#828a83'][i % 3]; g.lineWidth = 1.8; curl(g, x, y, q, i % 2 ? 1 : -1); }
    for (const [c, w, d] of [['#262b28', 13, 1.5], ['#79817b', 10, 0], ['#5f6761', 5, 1]]) { g.strokeStyle = c; g.lineWidth = w; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(-6, H * (0.9 + k) + d); g.lineTo(W + 6, H * (0.1 + k) + d); g.stroke(); } }
  });
  const bronze = kit.art(180, 64, (g, W, H) => { // 銅香爐肚子的浮雕：正臉的龍、雲、兩個小人（自己設計），整圈重複三次
    const r = rng(83), hi = '#b9a68a', md = '#94836a', lo = '#4a3f31'; g.fillStyle = '#7d6d58'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; for (let i = 0; i < 60; i++) { const x = r() * W, y = r() * H, q = 4 + r() * 4; g.strokeStyle = lo; g.lineWidth = 2.6; curl(g, x + 0.8, y + 1.2, q, i % 2 ? 1 : -1); g.strokeStyle = i % 3 ? md : hi; g.lineWidth = 1.5; curl(g, x, y, q, i % 2 ? 1 : -1); }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { g.strokeStyle = lo; g.lineWidth = 5; g.beginPath(); g.moveTo(60 + s * 12, 26 + i * 5); g.quadraticCurveTo(60 + s * 28, 16 + i * 7, 60 + s * (36 - i * 2), 26 + i * 9); g.stroke(); g.strokeStyle = hi; g.lineWidth = 2.6; g.stroke(); }
    dot(g, 60, 34, 17, 15, lo); dot(g, 60, 33, 15, 13, md); dot(g, 60, 41, 11, 7, hi); dot(g, 60, 45, 8, 3, lo); for (const s of [-1, 1]) { dot(g, 60 + s * 7, 29, 4.4, 3.6, hi); dot(g, 60 + s * 7, 29, 1.8, 1.8, lo); dot(g, 60 + s * 4, 39, 2, 1.6, lo); poly(g, [[60 + s * 8, 23], [60 + s * 14, 8], [60 + s * 12, 24]], hi); }
    for (const x of [122, 146]) { dot(g, x + 1, 40, 8, 17, lo); poly(g, [[x - 6, 30], [x + 6, 30], [x + 8, 56], [x - 8, 56]], md); dot(g, x, 22, 5, 6, hi); g.strokeStyle = hi; g.lineWidth = 2; g.beginPath(); g.moveTo(x - 6, 34); g.lineTo(x + 3, 42); g.moveTo(x + 6, 34); g.lineTo(x - 2, 44); g.moveTo(x - 3, 46); g.lineTo(x - 4, 56); g.moveTo(x + 3, 46); g.lineTo(x + 4, 56); g.stroke(); }
    g.fillStyle = hi; g.fillRect(0, 0, W, 2); g.fillStyle = lo; g.fillRect(0, 2, W, 2);
  });
  // 門神：直的畫（100 × 320 的格子），存進圖集時轉成橫的。每扇門一尊
  const god = (o) => kit.art(330, 104, (g, W, H) => {
    g.transform(0, 1, 1, 0, 0, 0); g.scale(H / 100, W / 320); const J = '#e0ad34', J2 = '#9c6a1c';
    g.fillStyle = '#b01f1d'; g.fillRect(0, 0, 100, 320); g.fillStyle = '#8c1716'; g.fillRect(0, 0, 100, 4); g.fillRect(0, 314, 100, 6); g.strokeStyle = '#7d1413'; g.lineWidth = 1.5; g.strokeRect(3, 8, 94, 303);
    if (o.flip) { g.translate(100, 0); g.scale(-1, 1); }
    for (const [x, y, r] of [[22, 284, 13], [42, 292, 14], [64, 288, 15], [80, 278, 11], [34, 274, 11], [56, 276, 12], [16, 270, 8]]) { dot(g, x, y, r, r * 0.72, '#eef0ec'); g.strokeStyle = '#5d9cc4'; g.lineWidth = 1.7; curl(g, x, y, r * 0.62, 1); }
    for (const [x, a] of [[20, -0.42], [34, -0.16], [62, 0.16], [76, 0.42]]) { g.save(); g.translate(x, 92); g.rotate(a); poly(g, [[-6, 0], [-7, -34], [0, -52], [7, -34], [6, 0]], ['#2f6fae', '#2f8a50'][x % 4 ? 0 : 1], J2); poly(g, [[-3, -46], [0, -60], [3, -46]], '#f2efe2'); dot(g, 0, -24, 3, 6, J); g.restore(); } // 背旗
    g.strokeStyle = o.sash; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(22, 108); g.bezierCurveTo(2, 130, 14, 170, 6, 210); g.moveTo(78, 108); g.bezierCurveTo(99, 130, 86, 176, 95, 214); g.stroke(); // 飄帶
    for (const x of [36, 62]) { poly(g, [[x - 8, 232], [x + 8, 232], [x + 10, 264], [x - 9, 264]], '#2b2622'); poly(g, [[x - 11, 262], [x + 12, 262], [x + 17, 272], [x - 12, 272]], o.alt); g.fillStyle = J; g.fillRect(x - 9, 242, 18, 4); g.fillRect(x - 9, 252, 18, 3); }
    poly(g, [[28, 156], [12, 206], [16, 238], [32, 230], [40, 160]], o.alt, '#f2ead4'); poly(g, [[72, 156], [88, 206], [84, 238], [68, 230], [60, 160]], o.alt, '#f2ead4'); poly(g, [[33, 160], [24, 212], [30, 224], [40, 168]], J, J2); poly(g, [[67, 160], [76, 212], [70, 224], [60, 168]], J, J2);
    poly(g, [[36, 156], [30, 210], [40, 240], [50, 250], [60, 240], [70, 210], [64, 156]], o.robe, '#f0dca0'); g.strokeStyle = o.dark; g.lineWidth = 1.6; for (const x of [42, 50, 58]) { g.beginPath(); g.moveTo(x, 164); g.quadraticCurveTo(50 + (x - 50) * 2.1, 205, 50 + (x - 50) * 1.2, 242); g.stroke(); }
    poly(g, [[30, 100], [70, 100], [74, 130], [66, 160], [34, 160], [26, 130]], o.alt, J2); dot(g, 34, 108, 12, 9, J, -0.5); dot(g, 66, 108, 12, 9, J, 0.5); g.strokeStyle = J2; g.lineWidth = 1; for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { g.beginPath(); g.arc(50 + s * 16, 104 + i * 4, 6, 0.3, 2.8); g.stroke(); }
    dot(g, 50, 132, 13, 14, J); dot(g, 50, 134, 9, 9, '#c4872a'); for (const s of [-1, 1]) dot(g, 50 + s * 4, 130, 2, 2, '#fff6dc'); poly(g, [[44, 138], [56, 138], [50, 144]], '#8e1e14'); g.fillStyle = J; g.fillRect(30, 152, 40, 7); g.fillStyle = o.robe; dot(g, 50, 155, 5, 5, '#d8322a');
    poly(g, [[26, 104], [10, 128], [14, 150], [36, 148], [40, 136]], o.robe, '#f0dca0'); poly(g, [[74, 104], [90, 126], [86, 150], [66, 148], [62, 136]], o.robe, '#f0dca0'); poly(g, [[14, 142], [4, 172], [20, 168], [30, 148]], '#f0eee4', '#8fb4cc'); poly(g, [[86, 142], [97, 176], [82, 170], [72, 148]], '#f0eee4', '#8fb4cc'); dot(g, 34, 146, 6, 5, o.face); dot(g, 78, 146, 6, 6, o.face); // 袖子、手
    g.fillStyle = J2; g.fillRect(75.5, 44, 8, 104); g.fillStyle = '#f0c24c'; g.fillRect(76.5, 44, 5, 104); g.fillStyle = J2; for (let y = 52; y < 146; y += 9) g.fillRect(75, y, 9, 2.2); dot(g, 79.5, 42, 3.4, 5, '#f0c24c'); dot(g, 79.5, 150, 7, 6, '#c8322a'); g.fillStyle = J; g.fillRect(77, 154, 5, 16); // 金鐧
    dot(g, 50, 84, 15, 17, o.face); dot(g, 36, 84, 3, 5, o.face); dot(g, 64, 84, 3, 5, o.face); g.fillStyle = '#17120f'; poly(g, [[37, 90], [43, 94], [50, 91], [57, 94], [63, 90], [60, 106], [50, 118], [40, 106]], '#17120f'); for (const s of [-1, 1]) { poly(g, [[50 + s * 3, 80], [50 + s * 12, 74], [50 + s * 12, 78]], o.brow); dot(g, 50 + s * 6.5, 82, 3, 2, '#fbf7ea'); dot(g, 50 + s * 6.5, 82, 1.4, 1.6, '#17120f'); } dot(g, 50, 88, 2.6, 2, o.nose); dot(g, 50, 96, 3.4, 1.4, '#c03a30');
    poly(g, [[34, 74], [36, 60], [50, 50], [64, 60], [66, 74], [50, 68]], J, J2); dot(g, 50, 60, 5, 5, '#d8322a'); for (const s of [-1, 1]) { dot(g, 50 + s * 12, 58, 4, 4, '#2f7fc0'); dot(g, 50 + s * 17, 68, 4, 4, '#e8e2cc'); } poly(g, [[46, 52], [50, 34], [54, 52]], '#f2efe2', J2);
  });
  const gods = [god({ robe: '#a51e22', dark: '#6d1014', alt: '#2f5f9a', sash: '#2e8a5c', face: '#d9977c', brow: '#17120f', nose: '#c27c62' }), god({ flip: true, robe: '#2a8fd0', dark: '#165a8c', alt: '#23395e', sash: '#c0665e', face: '#3b2a26', brow: '#cfc6b4', nose: '#5a413a' })];
  // 牆上的人物（自己設計的四個老神仙：葫蘆、扇子、笛子、花籃）
  const sage = (o) => kit.art(68, 104, (g, W, H) => {
    g.scale(W / 100, H / 152); const q = g.createLinearGradient(0, 0, 0, 152); q.addColorStop(0, '#4d86b4'); q.addColorStop(0.6, '#7fa9c4'); q.addColorStop(1, '#2c3a4a'); g.fillStyle = q; g.fillRect(0, 0, 100, 152); g.lineCap = 'round'; g.strokeStyle = '#dfe8ea'; g.lineWidth = 3; curl(g, 16, 28, 10); curl(g, 84, 22, 9, -1); curl(g, 88, 70, 8);
    poly(g, [[0, 152], [0, 122], [22, 112], [50, 118], [80, 110], [100, 124], [100, 152]], '#3a3d3c'); poly(g, [[50, 52], [28, 66], [18, 108], [26, 132], [76, 132], [84, 106], [72, 66]], o.robe, '#22160f'); poly(g, [[44, 56], [56, 56], [60, 126], [40, 126]], o.in); g.strokeStyle = 'rgba(20,12,8,0.55)'; g.lineWidth = 1.8; for (const x of [30, 68, 76]) { g.beginPath(); g.moveTo(x, 78); g.lineTo(x + 3, 128); g.stroke(); }
    poly(g, [[28, 68], [14, 96], [30, 102], [48, 90]], o.robe, '#22160f'); poly(g, [[72, 68], [88, 92], [72, 102], [54, 90]], o.robe, '#22160f'); dot(g, 44, 94, 5, 5, o.skin); dot(g, 60, 92, 5, 5, o.skin); dot(g, 50, 40, 12, 14, o.skin); poly(g, [[39, 44], [61, 44], [56, 66], [50, 74], [44, 66]], o.beard); dot(g, 50, 26, 11, 7, o.hair); dot(g, 50, 19, 5, 5, o.hair); g.fillStyle = '#17120f'; g.fillRect(43, 37, 5, 2); g.fillRect(53, 37, 5, 2);
    if (o.p === 0) { dot(g, 24, 106, 9, 10, '#c9892f'); dot(g, 24, 92, 6, 6, '#d99b3a'); } else if (o.p === 1) { poly(g, [[62, 92], [74, 50], [94, 58], [84, 80]], '#8a5a34', '#e6cf9a'); } else if (o.p === 2) { g.strokeStyle = '#d8b55a'; g.lineWidth = 4; g.beginPath(); g.moveTo(26, 78); g.lineTo(84, 60); g.stroke(); } else { dot(g, 72, 102, 13, 8, '#a8702e'); for (let i = 0; i < 6; i++) dot(g, 63 + i * 4, 94 - (i % 2) * 4, 4, 4, ['#e2574a', '#f0c24c', '#f4efe2'][i % 3]); }
  });
  const sages = [sage({ p: 0, robe: '#a8443c', in: '#d8b48a', skin: '#c58a68', beard: '#1e1814', hair: '#1e1814' }), sage({ p: 1, robe: '#3f6fa2', in: '#e2ddcc', skin: '#d8a582', beard: '#efece2', hair: '#e8e4d8' }), sage({ p: 2, robe: '#3f8a5c', in: '#e6cf8a', skin: '#d8a582', beard: '#2a211c', hair: '#2f5f9a' }), sage({ p: 3, robe: '#c08a34', in: '#8a3430', skin: '#dcae90', beard: '#dcae90', hair: '#1e1814' })];
  return { brick, tiles, fish, flower, lotus, plaque, zh, en, blank, leaf, lattice, carved, cstone, bronze, gods, sages };
}
// 有磚紋的牆面：把一塊磚圖鋪滿 x0..x1 × y0..y1（一張圖 w × h 公尺；邊邊用切掉的）
function brickFace(B, G, x0, x1, y0, y1, z, A, w, h, col = HI, k = 1) {
  const nx = Math.max(1, Math.round((x1 - x0) / w)), ny = Math.max(1, Math.round((y1 - y0) / h)), dx = (x1 - x0) / nx, dy = (y1 - y0) / ny, K = typeof k === 'function' ? k : () => k, fu = Math.min(1, dx / w), fv = Math.min(1, dy / h);
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = x0 + i * dx, b = y0 + j * dy; G.face(B, a, a + dx, b, b + dy, z, [A[0], A[1], lerp(A[0], A[2], fu), lerp(A[1], A[3], fv)], col, [K(b), K(b), K(b + dy), K(b + dy)]); }
}

// ================================================================ 山門
function gatehouse(site, Q, A) {
  const K = site.K('prop'), N = site.N('prop'), SG = site.K('lsign'), R = turn(Q, 0, -1.57), ex = 3.6, ez = 2.5, sx = 1.5, sz = 1.05, xg = ex - sx, ye = 4.3, rise = 1.62;
  const prof = (d) => { const t = d / ez; return ye + rise * (0.74 * t + 0.26 * t * t); }, up = (h, d) => 0.36 * Math.max(0, 1 - h / 1.5) ** 2 * Math.max(0, 1 - d);
  // ---- 屋面：前後兩坡 + 左右兩片披簷（歇山）。R 的原點 = 屋頂中心
  const tl = { col: X.tile, board: X.redD, under: X.wood, r: 0.1, last: false };
  for (const s of [0, 1]) {
    const G = turn(R, 0, 0, s * PI), k = s ? 0.92 : 1;
    roofFace(site, G, (c, v) => { const x = -xg + 0.3 * c, d = v * ez, h = (ex - Math.abs(x)) / sx; return [x, prof(d) + up(h, d / sz), ez - d]; }, 14, { ...tl, k, m: 3, rs: 4, last: true, us: 2, un: 3, cs: 2, bs: 5 });
    for (const e of [-1, 1]) roofFace(site, G, (c, v) => { const x = e < 0 ? -ex + 0.3 * c : xg + 0.3 * c, h = Math.max(0, (ex - Math.abs(x)) / sx), d = v * sz * h; return [x, prof(d) + up(h, d / sz), ez - d]; }, 5, { ...tl, k, m: 1, rs: 1, last: e < 0, un: 3 });
    const S = turn(R, 0, 0, s ? -PI / 2 : PI / 2);
    roofFace(site, S, (c, v) => { const w = -ez + ez / 8 * c, h = Math.max(0, Math.min(1, (ez - Math.abs(w)) / sz)), t = v * h; return [w, prof(t * sz) + up((ez - Math.abs(w)) / sz, t), ex - t * sx]; }, 16, { ...tl, k: 0.96, m: 1, rs: 1, cs: 2, bs: 3 });
    // 山花：紫紅底、綠瓦眉、藍底紅蓮花
    const zz = Array.from({ length: 7 }, (_, i) => -1.42 + 2.84 * i / 6), gp = (z, y) => S.p(z, y, xg - 0.12), top = zz.map((z) => gp(z, prof(ez - Math.abs(z)) + 0.1)), base = prof(sz) - 0.12;
    for (let i = 0; i < 6; i++) { const q = [gp(zz[i], base), gp(zz[i + 1], base), top[i + 1], top[i]]; fan(K, q, X.purple, 0.95); fan(K, q.slice().reverse(), X.wood, 0.6); }
    const ay = base + 0.15, hh = (x, h) => (1 - Math.abs(x) ** 2.4) * h, arc = (t, r, d) => { const x = Math.cos(PI * (1 - t)); return S.p(x * r, ay + hh(x, 0.5 * r / 0.9), xg - 0.12 + d); }, M = 10;
    for (let i = 0; i < M; i++) { const a = i / M, b = (i + 1) / M; fan(K, [arc(a, 0.88, 0.12), arc(b, 0.88, 0.12), arc(b, 0.95, 0.12), arc(a, 0.95, 0.12)], X.red); fan(K, [arc(a, 0.88, 0), arc(b, 0.88, 0), arc(b, 0.88, 0.12), arc(a, 0.88, 0.12)], X.redD, 0.8); fan(K, [arc(a, 0.94, 0.19), arc(b, 0.94, 0.19), arc(b, 1.12, 0.02), arc(a, 1.12, 0.02)], X.tile, i % 2 ? 1 : 1.15); }
    { const P = Array.from({ length: 13 }, (_, i) => { const x = Math.cos(PI * (1 - i / 12)); return [x * 0.87, hh(x, 0.47)]; }), u = (p) => [lerp(A.lotus[0], A.lotus[2], 0.5 + p[0] / 1.76), lerp(A.lotus[1], A.lotus[3], p[1] / 0.5)]; fan(SG, P.map((p) => S.p(p[0], ay + p[1], xg - 0.09)).reverse(), HI, 1.15, P.map(u).reverse()); }
    for (let i = 0; i < 11; i++) { const x = Math.cos(PI * (1 - (i + 0.5) / 11)), y = ay + hh(x, 0.55); fan(N, Array.from({ length: 5 }, (_, j) => { const q = PI * 2 * j / 5 - PI / 2; return S.p(x * 0.98 + Math.cos(q) * 0.085, y + 0.02 + Math.sin(q) * 0.095, xg + 0.08); }), X.tile, i % 2 ? 1.3 : 1.05); }
  }
  // ---- 正脊：兩端往上翹，燕尾；垂脊、戧脊
  const rl = (x) => 0.42 * Math.pow(Math.abs(x) / xg, 2.3), RX = Array.from({ length: 9 }, (_, i) => -xg + xg * i / 4), ry = prof(ez) - 0.02;
  sash(site, R, RX.map((x) => [x, ry + rl(x), 0]), 0.46, 0.24, A.fish, { base: 0.22, caps: [] });
  for (const e of [-1, 1]) for (const g of [-1, 1]) {
    const y = ry + 0.46 + 0.42; tube(K, R, [[e * (xg - 0.45), y - 0.22, g * 0.06], [e * (xg + 0.02), y - 0.04, g * 0.07], [e * (xg + 0.36), y + 0.18, g * 0.1], [e * (xg + 0.6), y + 0.55, g * 0.17]], (t) => (t === 1 ? 0 : lerp(0.11, 0.05, t)), g > 0 ? X.purple : X.fire, 4); // 燕尾
  }
  for (const e of [-1, 1]) { const E = turn(R, e * (xg - 0.02), 0, e * PI / 2), u = A.flower, y0 = ry - 0.2, y1 = ry + 0.42 + 0.44; bx(K, E, -0.13, 0.13, y0, y1, -0.3, 0.12, X.purple, 'flr'); fan(SG, [E.p(-0.09, y0 + 0.24, 0.135), E.p(0.09, y0 + 0.24, 0.135), E.p(0.09, y1 - 0.02, 0.135), E.p(-0.09, y1 - 0.02, 0.135)], HI, 1.1, [[u[0], u[1]], [u[0], u[3]], [lerp(u[0], u[2], 0.38), u[3]], [lerp(u[0], u[2], 0.38), u[1]]]); }
  const vy = (z) => prof(ez - Math.abs(z)) - 0.02;
  for (const e of [-1, 1]) for (const g of [-1, 1]) {
    const zf = ez - sz; // 垂脊腳
    sash(site, R, [0.1, 0.5, 0.95, zf + 0.06].map((z, i) => [e * (xg + 0.01 * i), vy(z) + (i ? 0 : 0.12), g * z]), (i) => [0.5, 0.36, 0.33, 0.34][i], 0.2, A.flower, { rep: 2.3, caps: [] });
    sash(site, R, [0.98, 0.66, 0.34, 0.06].map((h, i) => [e * (ex - sx * h), prof(h * sz) + up(h, h) - 0.02 + (i === 3 ? 0.05 : 0), g * (ez - sz * h)]), (i) => [0.3, 0.29, 0.28, 0.27][i], 0.17, A.flower, { rep: 2.3, caps: [[3, 1]] });
    const bz = zf + 0.1, by = prof(sz) - 0.12, B = turn(R, e * xg, g * bz, g > 0 ? 0 : PI); // 垂脊腳的墩子
    bx(K, B, -0.17, 0.17, by, by + 0.22, -0.14, 0.17, X.purple, 'flr'); bx(K, B, -0.14, 0.14, by + 0.22, by + 0.56, -0.12, 0.14, X.blue, 'flr'); bx(K, B, -0.2, 0.2, by + 0.56, by + 0.64, -0.16, 0.2, X.cream, 'fblrt'); rider(K, N, B, 0, by + 0.64, 0.02, 1.15);
    const c = [e * (ex - 0.42), prof(0.28 * sz) + up(0.28, 0.28) + 0.24, g * (ez - 0.29)]; scroll(K, N, turn(R, c[0], c[2], Math.atan2(e * sx, g * sz)), c[1], 0.92); // 角上的捲草
  }
  for (const e of [-1, 1]) ridgeDragon(K, N, turn(R, 0, 0, e > 0 ? 0 : PI), 2.04, ry + 0.46, rl);
  { const y = ry + 0.44; cloud(K, R, 0, y, 0, 0.3); cylBall(K, R, 0, y + 0.55, 0, 0.17, X.fire); for (let i = 0; i < 11; i++) { const a = PI * (-0.12 + 1.24 * i / 10), q = i % 2 ? 0.26 : 0.4; spike(K, R, Math.cos(a) * 0.13, y + 0.53 + Math.sin(a) * 0.13, 0, Math.cos(a) * q, Math.sin(a) * q * 1.05, 0, 0.08, i % 2 ? X.orange : X.fire); } blob(N, R, 0, y + 0.55, 0.15, 0.06, X.white); }

  // ---- 牆、柱（紅方磚）。門洞 1.5 × 2.45
  const G0 = turn(Q, 0, 0), dz = -1.25, dw = 0.75, dt = 3.06, fl = Y.court, tw = 5.0, br = (G, x0, x1, y0, y1, z, k = 1) => brickFace(SG, G, x0, x1, y0, y1, z, A.tiles, 1, 1, HI, k);
  for (const e of [-1, 1]) {
    const a = e < 0 ? -2.2 : 1.6, b = a + 0.6; br(G0, a, b, -1, 4.55, 0); br(turn(Q, 0, 0, PI), -b, -a, 0.3, 4.9, 1.75, 0.8); br(turn(Q, b, 0, PI / 2), 0, 1.75, -1, 4.7, 0, 0.95); br(turn(Q, a, 0, -PI / 2), -1.75, 0, -1, 4.7, 0, 0.95);
    br(turn(Q, 0, dz), e < 0 ? -1.6 : dw, e < 0 ? -dw : 1.6, 0.3, dt, 0); br(turn(Q, 0, dz - 0.25, PI), e < 0 ? dw : -1.6, e < 0 ? 1.6 : -dw, 0.3, dt, 0, 0.85); br(turn(Q, e * dw, dz, -e * PI / 2), e < 0 ? 0 : -0.25, e < 0 ? 0.25 : 0, 0.3, dt, 0, 0.8);
    bx(K, Q, a - 0.02, b + 0.02, 4.42, 4.55, -1.77, 0.02, X.wood, 'flr');
  }
  br(turn(Q, 0, dz), -1.6, 1.6, dt, tw + 0.3, 0); br(turn(Q, 0, dz - 0.25, PI), -1.6, 1.6, dt, tw + 0.3, 0, 0.85); G0.box(K, -dw, dw, dt - 0.005, dt, dz - 0.25, dz, X.redD, 'd', 0);
  // 門框、門檻、門楣
  for (const [z0, z1] of [[dz, dz + 0.05], [dz - 0.3, dz - 0.25]]) { bx(K, Q, -dw - 0.13, -dw, fl, dt + 0.13, z0, z1, X.redD, 'fblr'); bx(K, Q, dw, dw + 0.13, fl, dt + 0.13, z0, z1, X.redD, 'fblr'); bx(K, Q, -dw, dw, dt, dt + 0.13, z0, z1, X.redD, 'fbd'); }
  bx(K, Q, -dw, dw, fl - 0.1, fl + 0.05, dz - 0.27, dz + 0.02, X.redD, 'fbt'); bx(N, Q, -1.15, 1.15, dt + 0.13, dt + 0.26, dz - 0.36, dz - 0.25, X.redD, 'blrtd');
  // 兩扇開著的門和門神
  for (const e of [-1, 1]) {
    const D = turn(Q, e * dw, dz - 0.27, -e * 1.95), x0 = e < 0 ? 0.02 : -0.74, x1 = e < 0 ? 0.74 : -0.02, u = A.gods[e < 0 ? 0 : 1], hw = (v) => (v > 0.68 && v < 0.88 ? 0.2 : v > 0.45 ? 0.44 : v > 0.2 ? 0.4 : v > 0.1 ? 0.42 : 0);
    bx(K, D, x0, x1, fl + 0.03, dt - 0.02, -0.06, 0, X.red, 'blrtd');
    relief(SG, D, x0, x1, fl + 0.03, dt - 0.02, (s, v) => { const h = hw(v), q = h ? 1 - ((s - 0.5) / h) ** 2 : 0; return q > 0 ? 0.1 * Math.sqrt(q) * Math.min(1, (v - 0.07) * 14) * Math.min(1, (0.89 - v) * 16) : 0; }, (s, v) => [lerp(u[0], u[2], 1 - v), lerp(u[3], u[1], s)], 4, 11);
    site.seg(e * dw, dz - 0.27, e * (dw + 0.27), dz - 0.95, 0, 4, Q);
  }
  // 門兩側的人物浮雕
  { const bump = (s, v) => { const q = 1 - ((s - 0.5) / 0.36) ** 2 - ((v - 0.48) / 0.46) ** 2; return 0.02 + (q > 0 ? 0.09 * Math.sqrt(q) : 0); }, uv = (u) => (s, v) => [lerp(u[0], u[2], s), lerp(u[1], u[3], v)], W0 = turn(Q, 0, dz), n = site.N('lsign');
    [[W0, -1.52, -0.94, 0], [W0, 0.94, 1.52, 1], [turn(Q, -1.6, 0, PI / 2), 0.28, 0.9, 2], [turn(Q, 1.6, 0, -PI / 2), -0.9, -0.28, 3]].forEach(([G, a, b, i]) => { relief(n, G, a, b, 1.55, 2.48, bump, uv(A.sages[i]), 4, 5); bx(N, G, a - 0.04, b + 0.04, 1.49, 1.55, 0, 0.06, X.redD, 'flrt'); bx(N, G, a - 0.04, b + 0.04, 2.48, 2.53, 0, 0.06, X.redD, 'flrd'); }); }
  // 匾、樑、燈籠
  bx(K, Q, -0.84, 0.84, 3.24, 3.95, dz, dz + 0.1, X.gold, 'flrtd'); panel(SG, turn(Q, 0, dz), -0.82, 0.82, 3.26, 3.93, 0.115, A.plaque, HI, 1.15);
  bx(K, Q, -1.6, 1.6, 4.12, 4.42, -0.3, -0.12, X.red, 'fbd', 0.9); bx(N, Q, -1.6, 1.6, 4.2, 4.26, -0.12, -0.09, X.gold, 'ftd'); bx(K, Q, -1.6, 1.6, 4.05, 4.2, -0.95, -0.8, X.redD, 'fbd'); for (const e of [-1, 1]) lamp(N, Q, e * 1.08, 4.06, -0.32, 0.31);
  for (const e of [-1, 1]) { bx(N, Q, e * 1.9 - 0.09, e * 1.9 + 0.09, 4.02, 4.32, 0, 0.12, X.sky, 'flrd'); bx(N, Q, e * 1.9 - 0.06, e * 1.9 + 0.06, 3.86, 4.02, 0, 0.09, X.white, 'flrd'); }
  // 內側兩根深灰雕花石柱、樑和藍白邊的斗栱
  const cz = -3.45, cx = 1.85;
  for (const e of [-1, 1]) {
    lathe(K, Q, e * cx, cz, [[0.33, fl - 0.05], [0.33, fl + 0.06], [0.37, fl + 0.15], [0.29, fl + 0.27], [0.21, fl + 0.32]], X.carved, { seg: 8, k: (j) => [0.8, 1, 1.15, 1, 0.8][j] });
    for (let i = 0; i < 10; i++) { const G = turn(Q, e * cx, cz, e * i * PI / 5), h = 0.215 * Math.tan(PI / 10), u = A.cstone; for (let j = 0; j < 2; j++) G.face(SG, -h, h, fl + 0.32 + j * 1.62, fl + 1.94 + j * 1.62, 0.215, [lerp(u[0], u[2], (e > 0 ? i : 9 - i) / 10), u[1], lerp(u[0], u[2], ((e > 0 ? i : 9 - i) + 1) / 10), u[3]], HI, [1.15, 1.15, 1.15, 1.15]); }
    bx(K, Q, e * cx - 0.1, e * cx + 0.1, 4.1, 4.36, cz, -1.75, X.redD, 'lrd'); bx(N, Q, e * cx - 0.12, e * cx + 0.12, 3.95, 4.3, cz - 0.42, cz - 0.2, X.sky, 'fblrd'); bx(N, Q, e * cx - 0.08, e * cx + 0.08, 3.78, 3.95, cz - 0.38, cz - 0.22, X.white, 'fblrd');
    site.solid(e * cx - 0.22, e * cx + 0.22, cz - 0.22, cz + 0.22, 0, 4.5, Q); site.solid(e < 0 ? -2.2 : 1.6, e < 0 ? -1.6 : 2.2, -1.75, 0, -1, 4.5, Q); site.solid(e < 0 ? -1.6 : dw, e < 0 ? -dw : 1.6, dz - 0.25, dz, -1, 4.5, Q);
  }
  bx(K, Q, -cx, cx, 4.1, 4.36, cz - 0.1, cz + 0.1, X.redD, 'fbd'); for (const e of [-1, 1]) lamp(N, Q, e * 0.95, 4.02, -2.6, 0.27);
  // 簷下：一根根椽子、一排紅色小燈泡
  for (const [a, w, d, n, m] of [[0, ex, ez, 20, 0], [PI, ex, ez, 20, 0], [PI / 2, ez, ex, 14, 1], [-PI / 2, ez, ex, 14, 1]]) { const G = turn(R, 0, 0, a); for (let i = 0; i < n; i++) { if (a && a !== -PI / 2 && i % 2) continue; const x = -w + 2 * w * (i + 0.5) / n, h = (w - Math.abs(x)) / (m ? sz : sx), y = ye + up(h, 0) - 0.27; if (!m || i % 2 || a > 0) blob(N, G, x, y - 0.025, d - 0.04, 0.04, C('#ee4632'), 0.045); if (Math.abs(x) < w - 0.5) fan(N, [G.p(x + 0.04, y - 0.0, d - 0.12), G.p(x - 0.04, y, d - 0.12), G.p(x - 0.04, y + (m ? 0.42 : 0.6), d - (m ? 1.1 : 1.0)), G.p(x + 0.04, y + (m ? 0.42 : 0.6), d - (m ? 1.1 : 1.0))], X.red, 0.8); } }
  // 門前兩側的橘色斜板（跨水溝）
  for (const e of [-1, 1]) { const a = e < 0 ? -2.72 : 2.3, b = a + 0.42, q = (x, y, z) => Q.p(x, y, z), f = e * 0.16; fan(K, [q(a + f, 0.03, 1.5), q(b + f, 0.03, 1.5), q(b, 0.5, 0), q(a, 0.5, 0)], X.ramp, 1.1); fan(K, [q(b + f, 0.03, 1.5), q(b + f, -0.3, 1.5), q(b, -0.3, 0), q(b, 0.5, 0)], X.ramp, 0.75); fan(K, [q(a + f, -0.3, 1.5), q(a + f, 0.03, 1.5), q(a, 0.5, 0), q(a, -0.3, 0)], X.ramp, 0.75); }
}
const cylBall = (B, F, x, y, z, r, c, seg = 8) => lathe(B, F, x, z, [[0.001, y - r], [r * 0.7, y - r * 0.7], [r, y], [r * 0.7, y + r * 0.7], [0.001, y + r]], c, { seg, k: (j) => 0.75 + j * 0.1 });
// 一朵雲：藍白黃的小團
function cloud(B, F, x, y, z, s) { blob(B, F, x, y + s * 0.35, z, s * 0.85, X.sky, s * 0.4, s * 0.5); for (const e of [-1, 1]) { blob(B, F, x + e * s * 0.55, y + s * 0.34, z + 0.02, s * 0.52, X.white, s * 0.36, s * 0.45); } }
// 大紅燈籠：y = 掛鉤的高度，r 半徑
function lamp(N, F, x, y, z, r) {
  rod(N, F.p(x, y + 0.3, z), F.p(x, y, z), 0.012, 0.012, X.gold, { seg: 3 }); lathe(N, F, x, z, [[r * 0.36, y - r * 1.66], [r * 0.8, y - r * 1.42], [r, y - r * 0.86], [r * 0.8, y - r * 0.3], [r * 0.36, y - r * 0.06]], C('#d8261c'), { seg: 8, k: (j) => [0.7, 0.9, 1.05, 1.1, 0.95][j] });
  cyl(N, F, x, z, r * 0.38, r * 0.38, y - r * 0.08, y + r * 0.08, X.gold, { seg: 5, m: 0, top: true }); cyl(N, F, x, z, r * 0.3, r * 0.4, y - r * 1.95, y - r * 1.62, X.gold, { seg: 5, m: 0 }); cyl(N, F, x, z, 0.012, 0.03, y - r * 2.9, y - r * 1.95, X.gold, { seg: 3, m: 0 });
}
// 正脊上的龍：頭朝中間（x = 0），身體往 −x… 由 F 決定左右。x1 = 尾巴在多外面；y = 脊頂中央的高度；up(x) = 脊往外翹多少
function ridgeDragon(K, N, F, x1, y, up) {
  const S = [[0, 0.7], [0.08, 0.62], [0.17, 0.52], [0.26, 0.6], [0.34, 0.74], [0.43, 0.72], [0.51, 0.52], [0.58, 0.34], [0.66, 0.32], [0.73, 0.46], [0.77, 0.66], [0.82, 0.78]], at = (u, h, z = 0) => { const x = lerp(x1, 0.34, u); return [x, y + up(x) * 0.92 + h, z]; };
  const pts = S.map(([u, h], i) => at(u, h, 0.07 * Math.sin(i * 1.1))), r = (t) => (t === 0 ? 0.035 : lerp(0.075, 0.13, Math.min(1, t * 2)) * (t > 0.9 ? 0.85 : 1)); tube(K, F, pts, r, X.dragon, 5);
  for (let i = 1; i < 11; i++) { const p = pts[i], q = pts[i + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (q[1] - p[1]) / l, ny = -(q[0] - p[0]) / l; spike(N, F, p[0] + nx * 0.08, p[1] + ny * 0.08, p[2], nx * 0.13 + 0.04, ny * 0.13, 0, 0.075, X.fire); spike(N, F, (p[0] + q[0]) / 2 + nx * 0.1, (p[1] + q[1]) / 2 + ny * 0.1, p[2], nx * 0.1 + 0.04, ny * 0.1, 0, 0.06, X.fire); }
  const h = pts[11], hx = h[0] - 0.1, hy = h[1] + 0.05; blob(K, F, hx, hy, 0, 0.17, X.dragon, 0.13, 0.12); blob(K, F, hx - 0.17, hy + 0.03, 0, 0.15, X.dragon, 0.055, 0.085); blob(K, F, hx - 0.13, hy - 0.09, 0, 0.13, C('#2a5fb4'), 0.04, 0.07); blob(N, F, hx - 0.14, hy - 0.035, 0, 0.1, X.fire, 0.035, 0.06); blob(N, F, hx - 0.3, hy + 0.07, 0, 0.045, C('#2a5fb4'));
  for (let i = 0; i < 6; i++) spike(K, F, hx + 0.06, hy + 0.08 - i * 0.05, (i % 2 - 0.5) * 0.08, 0.28 - i * 0.02, 0.2 - i * 0.09, (i % 2 - 0.5) * 0.22, 0.05, i % 3 === 2 ? X.orange : X.fire); // 鬃毛
  for (const g of [-1, 1]) { spike(N, F, hx + 0.02, hy + 0.1, g * 0.05, 0.14, 0.2, g * 0.06, 0.025, X.white); blob(N, F, hx - 0.05, hy + 0.09, g * 0.075, 0.032, X.white); spike(N, F, hx - 0.28, hy + 0.04, g * 0.05, -0.06, 0.18, g * 0.1, 0.014, X.white); spike(N, F, hx - 0.08, hy - 0.12, g * 0.04, 0.02, -0.16, g * 0.03, 0.035, C('#2a5fb4')); }
  for (let i = 0; i < 4; i++) spike(K, F, pts[0][0] - 0.03, pts[0][1], 0, 0.26 - i * 0.05, 0.02 + i * 0.09, (i % 2 - 0.5) * 0.12, 0.05, i % 2 ? X.yellow : X.fire); // 尾巴
  for (const [i, g] of [[2, 1], [3, -1], [7, 1], [8, -1]]) { const p = pts[i]; tube(N, F, [p, [p[0] + 0.06, p[1] - 0.18, g * 0.13], [p[0] - 0.05, y + up(p[0]) + 0.14, g * 0.14]], (t) => 0.05 - t * 0.02, X.dragon, 4); }
  for (const u of [0.17, 0.62]) { const p = at(u, 0); cloud(K, F, p[0], p[1] - 0.05, 0, 0.27); blob(N, F, p[0] + 0.12, p[1] + 0.07, 0.12, 0.08, X.yellow); blob(N, F, p[0] - 0.12, p[1] + 0.07, -0.12, 0.08, X.yellow); }
}
// 騎仙鶴的藍衣老人，面朝 z
function rider(K, N, F, x, y, z, s) {
  const p = (a, b, c) => [x + a * s, y + b * s, z + c * s], gr = C('#c3c4bb'), dk = C('#53595c'); tube(K, F, [p(0, 0.16, -0.32), p(0, 0.24, -0.04), p(0, 0.25, 0.16), p(0, 0.4, 0.3), p(0, 0.54, 0.31)], (t) => s * [0.02, 0.14, 0.1, 0.045, 0.045][Math.round(t * 4)], gr, 5); spike(N, F, ...p(0, 0.54, 0.33), 0, -0.05 * s, 0.17 * s, 0.025 * s, dk); blob(N, F, ...p(0, 0.6, 0.3), 0.032 * s, X.fire);
  for (const g of [-1, 1]) { spike(K, F, ...p(g * 0.08, 0.25, 0), g * 0.36 * s, 0.13 * s, -0.12 * s, 0.1 * s, gr); spike(N, F, ...p(g * 0.08, 0.24, -0.1), g * 0.26 * s, 0.06 * s, -0.22 * s, 0.08 * s, dk); spike(N, F, ...p(g * 0.05, 0.18, 0.02), 0, -0.18 * s, 0.03 * s, 0.03 * s, dk); blob(K, F, ...p(g * 0.13, 0.36, 0.08), 0.085 * s, C('#c22a26'), 0.075 * s, 0.17 * s); spike(N, F, ...p(g * 0.1, 0.66, 0.02), g * 0.12 * s, -0.17 * s, 0.17 * s, 0.06 * s, X.blue); }
  tube(K, F, [p(0, 0.32, 0), p(0, 0.52, 0), p(0, 0.72, -0.01)], (t) => s * (t > 0.9 ? 0.09 : t > 0.4 ? 0.15 : 0.17), C('#2a63ae'), 6); blob(K, F, ...p(0, 0.83, 0.01), 0.09 * s, X.skin, 0.11 * s); blob(N, F, ...p(0, 0.92, -0.03), 0.05 * s, X.dark, 0.04 * s); spike(N, F, ...p(0, 0.79, 0.08), 0, -0.2 * s, 0.06 * s, 0.05 * s, X.white); blob(N, F, ...p(0, 0.55, 0.15), 0.06 * s, X.orange);
}
// 屋角的捲草：紅黃藍的火焰捲，順著 z（朝角外）
function scroll(K, N, F, y, s) {
  const c = [[-0.42, 0.04], [-0.1, 0.06], [0.2, 0.12], [0.33, 0.34], [0.2, 0.55], [-0.04, 0.55], [-0.13, 0.36], [0.0, 0.25], [0.12, 0.33]]; tube(K, F, c.map(([a, b]) => [0, y + b * s, a * s]), (t) => s * lerp(0.075, 0.045, t), C('#d9482c'), 3, 1, false);
  spike(K, F, 0, y + 0.57 * s, 0.02 * s, 0, 0.38 * s, 0.12 * s, 0.075 * s, X.orange); spike(K, F, 0, y + 0.46 * s, 0.28 * s, 0, 0.26 * s, 0.26 * s, 0.07 * s, X.blue); spike(K, F, 0, y + 0.2 * s, 0.28 * s, 0, 0.02 * s, 0.34 * s, 0.07 * s, C('#c8281f')); spike(N, F, 0, y + 0.32 * s, 0.32 * s, 0, 0.12 * s, 0.24 * s, 0.05 * s, X.yellow);
  spike(N, F, 0, y + 0.52 * s, -0.08 * s, 0, 0.24 * s, -0.12 * s, 0.05 * s, X.yellow); for (const [a, k, col] of [[-0.35, 0.3, X.blue], [-0.5, 0.22, X.yellow], [-0.24, 0.2, X.fire]]) spike(N, F, 0, y + 0.06 * s, a * s, 0, k * s, -0.1 * s, 0.05 * s, col);
}

// ================================================================ 紅圍牆：綠筒瓦壓頂、綠竹節欄杆、紅菱格花磚
// G 的 x0..x1，牆中心在 z = 0（厚 0.24）。bays 幾格；two = 後面也畫瓦
function fence(site, G, x0, x1, bays, A, o = {}) {
  const K = site.K('prop'), N = site.N('prop'), SG = site.K('lsign'), t = 0.12, top = o.top ?? 2.24, cr = top + 0.36, col = o.col || shade(C('#a83c32'), 1.15), w = (x1 - x0) / bays, b0 = 1.5, b1 = 1.94, holes = [], H = turn(G, 0, 0, PI);
  for (let i = 0; i < bays; i++) holes.push({ x0: x0 + w * i + (i || o.ends ? 0.16 : 0.1), x1: x0 + w * (i + 1) - 0.16, y0: b0, y1: b1 });
  wall(K, G, x0, x1, -1, top, holes, col, { z: t, depth: 2 * t, m: 0 }); wall(K, H, -x1, -x0, -1, top, holes.map((h) => ({ x0: -h.x1, x1: -h.x0, y0: h.y0, y1: h.y1 })), col, { z: t, depth: 0, m: 0, k: 0.85 });
  holes.forEach((h, i) => {
    const L0 = h.x1 - h.x0, n = Math.max(2, Math.round(L0 / 0.23)); for (let j = 0; j < n; j++) { const x = h.x0 + L0 * (j + 0.5) / n; cyl(N, G, x, 0, 0.045, 0.045, b0, b1, C('#1f6a48'), { seg: 3, m: 0, a0: PI / 2, a1: PI * 2.5 }); for (const y of [0.5]) bx(N, G, x - 0.045, x + 0.045, lerp(b0, b1, y) - 0.012, lerp(b0, b1, y) + 0.012, 0.02, 0.045, C('#2f8a5c'), 'f'); }
    const lw = Math.min(1.35, L0 * 0.8), c = (h.x0 + h.x1) / 2; if (o.lat !== false) for (const S of [G, H]) { const cc = S === G ? c : -c, y0 = 0.72, y1 = 1.3; S.box(K, cc - lw / 2 - 0.03, cc + lw / 2 + 0.03, y0 - 0.03, y1 + 0.03, t, t + 0.02, shade(col, 0.8), 'flrtd', 0); const m = Math.max(1, Math.round(lw / 1.1)); for (let j = 0; j < m; j++) panel(SG, S, cc - lw / 2 + lw * j / m, cc - lw / 2 + lw * (j + 1) / m, y0, y1, t + 0.035, A.lattice); }
    if (i) { bx(K, G, x0 + w * i - 0.13, x0 + w * i + 0.13, -1, top, t, t + 0.05, col, 'flr'); }
  });
  const n = Math.max(2, Math.round((x1 - x0) / 0.27)), dx = (x1 - x0) / n; // 壓頂：兩面斜的筒瓦 + 中間一條脊
  for (const [S, e] of [[G, 1], [H, 0]]) roofFace(site, S, (c, v) => [(e ? x0 : -x1) + c * dx, top + 0.02 + 0.28 * v, 0.42 - 0.34 * v], n, { col: C('#256f4c'), m: 1, rs: e || o.back ? 1 : 0, r: 0.075, k: e ? 1 : 0.9, ends: !!e || !!o.back, last: true, board: e ? C('#7a201e') : null, bh: 0.15, bs: n, cs: n, under: X.redD, un: 1, sag: 0.03 });
  bx(K, G, x0 - 0.02, x1 + 0.02, cr - 0.08, cr + 0.12, -0.1, 0.1, C('#24664a'), 'fblr'); bx(K, G, x0 - 0.02, x1 + 0.02, cr + 0.12, cr + 0.17, -0.13, 0.13, C('#2f8a5c'), 'fblrtd');
  for (const x of [x0, x1]) { const s = x === x1 ? 1 : -1, E = turn(G, x, 0, s * PI / 2); fan(K, [E.p(-t, -1, 0), E.p(t, -1, 0), E.p(t, top, 0), E.p(-t, top, 0)], col, 0.9); fan(K, [E.p(-0.42, top, 0), E.p(0.42, top, 0), E.p(0.08, cr, 0), E.p(-0.08, cr, 0)], X.redD, 0.8); }
  site.solid(x0, x1, -t, t, -1, 3, G);
}

// ================================================================ 六角化寶爐（南、北各一座）：s 平面縮放、hs 高度縮放、door 爐口朝第幾面
function burnerTower(site, p, s, hs, door, A, a0 = 0) { // a0：整座轉幾度（弧度；0 = 一個角正對廟的正前方）
  const K = site.K('prop'), N = site.N('prop'), SG = site.K('lsign'), y0 = Y.low, V = (y) => y0 + y * hs, tan = Math.tan(PI / 6), up = C('#8d2424');
  const F6 = Array.from({ length: 6 }, (_, i) => turn(T, p[0], p[1], a0 + PI / 6 + i * PI / 3)), V6 = Array.from({ length: 6 }, (_, i) => turn(T, p[0], p[1], a0 + i * PI / 3));
  const ring = (a0, ya, a1, yb, col, k) => F6.forEach((G, i) => fan(K, [G.p(-a0 * tan, ya, a0), G.p(a0 * tan, ya, a0), G.p(a1 * tan, yb, a1), G.p(-a1 * tan, yb, a1)], col, k * [1, 0.96, 0.92, 0.9, 0.94, 0.98][i]));
  const aB = 1.42 * s, aM = 1.53 * s, a1 = 1.3 * s, a2 = 1.05 * s, half = (a) => a * tan;
  F6.forEach((G, i) => {
    brickFace(SG, G, -half(aB), half(aB), y0, V(0.92), aB, A.brick, 1.6, 1.04, HI, 0.95); // 底座
    brickFace(SG, G, -half(a1), half(a1), V(1.06), V(2.72), a1, A.brick, 1.5, 1.04, HI, (y) => (i === door ? 0.55 : i === (door + 1) % 6 || i === (door + 5) % 6 ? lerp(1, 0.72, (y - V(1.06)) / 2) : 1)); // 爐身
    brickFace(SG, G, -half(a2), half(a2), V(2.7), V(4.25), a2, A.brick, 1.2, 1.35, HI, (y) => (y < V(3) ? 0.95 : 0.22)); // 第二層：越上面燻得越黑
    fan(N, Array.from({ length: 8 }, (_, j) => { const t = PI * 2 * j / 8; return G.p(Math.cos(t) * 0.16 * s, V(3.42) + Math.sin(t) * 0.16 * s, a2 + 0.03); }), X.soot, 0.6); fan(N, [G.p(-0.1 * s, V(3.05), a2 + 0.013), G.p(0.08 * s, V(2.96), a2 + 0.013), G.p(0.13 * s, V(3.4), a2 + 0.013), G.p(-0.13 * s, V(3.4), a2 + 0.013)], C('#3a1615'), 1); // 排煙孔和流下來的煙垢
    if (i === door) { bx(K, G, -0.42 * s, 0.42 * s, V(1.12), V(2.05), a1, a1 + 0.05, C('#5e5a55'), 'flrt'); bx(K, G, -0.32 * s, 0.32 * s, V(1.2), V(1.94), a1 + 0.05, a1 + 0.065, X.soot, 'f', 0.55); fan(K, [G.p(-0.5 * s, V(2.06), a1 + 0.02), G.p(0.5 * s, V(2.06), a1 + 0.02), G.p(0.36 * s, V(2.6), a1 + 0.02), G.p(-0.36 * s, V(2.6), a1 + 0.02)], C('#2b1413')); }
  });
  ring(aB, V(0.92), aM, V(0.98), X.red, 0.7); ring(aM, V(0.98), aM, V(1.08), X.red, 1); ring(aM, V(1.08), a1, V(1.14), C('#b5544c'), 1.1);
  // 兩層綠瓦：Re 簷口（邊到中心）、rt 上緣、ye 簷高、rise
  const roof = (Re, rt, ye, rise, a, lift, n, m, rs, under, uk, bh) => {
    const S = (c, v) => { const rho = lerp(Re, rt, v), q = 2 * c / n - 1, w = lerp(Re, rt * 1.0, v) * tan; return [q * w, V(ye) + (rise * (a * v + (1 - a) * v * v) + lift * Math.abs(q) ** 2.6 * (1 - v) ** 1.6) * hs, rho + 0.1 * s * q * q * (1 - v)]; };
    F6.forEach((G, i) => roofFace(site, G, S, n, { col: X.burnT, k: [1, 0.97, 0.94, 0.92, 0.95, 0.98][i], m, rs, r: 0.115 * s * (rt < 0.5 ? 0.85 : 1), last: true, board: under, bh, bs: 2, under, un: rt < 0.5 ? 3 : 2, us: rt < 0.5 ? 2 : 1, sag: bh * 0.9, uk, cs: 2 }));
    V6.forEach((G) => { // 六條戧脊、簷角的綠色捲葉
      const at = (v) => { const q = S(0, v), g = Math.hypot(q[0], q[2]); return [0, q[1], g]; }, e = at(0), pts = [1, 0.66, 0.36, 0.12, 0].map((v, i) => { const q = at(v); return [0, q[1] + (i === 4 ? 0.09 : 0.05) * s, q[2] - (i === 4 ? 0.02 : 0)]; });
      rib(K, G, pts.reverse(), [1, 0, 0], 0.14 * s * (rt < 0.5 ? 0.9 : 1), shade(X.burnT, 1.15));
      const c = [[-0.3, 0.08], [0.02, 0.1], [0.14, 0.25], [0.07, 0.4], [-0.06, 0.34]]; tube(K, G, c.map(([z, y]) => [0, e[1] + y * s, e[2] - 0.08 * s + z * s]), (t) => s * [0.06, 0.12, 0.105, 0.09, 0.045][Math.round(t * 4)], C('#2f6e50'), 3);
    });
  };
  roof(2.0 * s, a2 - 0.03, 2.3, 0.55, 0.8, 0.3, 8, 1, 1, up, 0.8, 0.2); roof(1.8 * s, 0.19 * s, 3.58, 1.62, 0.42, 0.3, 6, 3, 3, X.soot, 0.9, 0.17);
  // 頂：米色圓座 + 紅葫蘆
  lathe(K, T, p[0], p[1], [[0.02, V(5.2)], [0.27 * s, V(5.22)], [0.27 * s, V(5.31)], [0.2 * s, V(5.33)]], C('#d9cb9a'), { seg: 10 }); lathe(K, T, p[0], p[1], [[0.2, 5.31], [0.27, 5.42], [0.24, 5.53], [0.14, 5.6], [0.185, 5.7], [0.1, 5.83], [0.12, 5.9], [0.001, 5.9]].map(([r, y]) => [r * s, V(y)]), X.gourd, { seg: 10, k: (j) => 0.85 + j * 0.03 });
  for (let i = 0; i < 6; i++) { const a = a0 + i * PI / 3, r = aM / R3, b = a + PI / 3; site.seg(p[0] + Math.sin(a) * r, p[1] + Math.cos(a) * r, p[0] + Math.sin(b) * r, p[1] + Math.cos(b) * r, y0, y0 + 6, T); }
}

// ================================================================ 銅香爐
function bronzeCenser(site, p, A) {
  const K = site.K('prop'), N = site.N('prop'), y0 = Y.hall, c = X.bronze, d = shade(c, 0.62), hi = shade(c, 1.35), F = turn(T, p[0], p[1]), V = (l) => l.map(([r, y]) => [r, y0 + y]);
  lathe(K, F, 0, 0, V([[0.52, 0], [0.52, 0.1], [0.44, 0.13], [0.24, 0.12], [0.2, 0.1]]), c, { seg: 11, k: (j) => [0.7, 1, 1.05, 0.8, 0.4][j] });
  for (let i = 0; i < 3; i++) { const G = turn(F, 0, 0, i * PI * 2 / 3 + PI / 3); tube(K, G, [[0, y0 + 0.12, 0.42], [0, y0 + 0.3, 0.34], [0, y0 + 0.5, 0.38], [0, y0 + 0.7, 0.36]], (t) => [0.1, 0.07, 0.11, 0.13][Math.round(t * 3)], c, 5, 1, false); blob(N, G, 0, y0 + 0.55, 0.48, 0.09, hi, 0.08); blob(N, G, 0, y0 + 0.14, 0.5, 0.11, c, 0.05, 0.07); for (const e of [-1, 1]) spike(N, G, e * 0.06, y0 + 0.62, 0.46, e * 0.08, 0.1, 0.03, 0.035, hi); }
  const pf = V([[0.18, 0.56], [0.41, 0.63], [0.56, 0.77], [0.585, 0.92], [0.52, 1.06], [0.4, 1.14]]), SG = site.K('lsign'), sg = 12, q0 = SG.p.length / 3; // 肚子：貼浮雕圖的旋轉面
  pf.forEach(([r, y], j) => { const a = pf[Math.max(0, j - 1)], b = pf[Math.min(5, j + 1)], n = nrm([b[1] - a[1], a[0] - b[0]]); for (let i = 0; i <= sg; i++) for (const w of i % 4 || !i || i === sg ? [i / 4] : [i / 4 - 1e-9, i / 4]) { if (i === sg && w > 3) continue; const t = PI * 2 * i / sg, S = Math.sin(t), c2 = Math.cos(t), p3 = F.p(S * r, y, c2 * r), f = w - Math.floor(w - (i === sg ? 1e-9 : 0)), k = [0.6, 0.8, 1.05, 1.2, 1.25, 1][j]; SG.p.push(...p3); SG.n.push((F.tx * S + F.nx * c2) * n[0], n[1], (F.tz * S + F.nz * c2) * n[0]); SG.c.push(k, k, k); SG.u.push(lerp(A.bronze[0], A.bronze[2], f), lerp(A.bronze[1], A.bronze[3], j / 5)); } });
  { const w = (SG.p.length / 3 - q0) / 6, id = []; let c0 = 0; for (let i = 0; i < sg; i++) { if (i && i % 4 === 0) c0++; id.push(c0); c0++; } for (let j = 0; j < 5; j++) for (const i of id) { const a = q0 + j * w + i; SG.i.push(a, a + 1, a + w + 1, a, a + w + 1, a + w); } }
  lathe(K, F, 0, 0, V([[0.39, 1.13], [0.41, 1.18], [0.46, 1.2], [0.46, 1.27], [0.4, 1.28], [0.39, 1.22], [0.001, 1.22]]), c, { seg: 12, k: (j) => [0.7, 0.85, 1.1, 1.25, 0.9, 0.5, 1.3][j] });
  for (let i = 0; i < 3; i++) { const G = turn(F, 0, 0, (i + 1 / 3) * PI * 2 / 3); blob(N, G, 0, y0 + 0.82, 0.57, 0.1, c, 0.07, 0.09); blob(N, G, 0, y0 + 0.9, 0.55, 0.13, hi, 0.05, 0.07); for (const e of [-1, 1]) spike(N, G, e * 0.07, y0 + 0.96, 0.55, e * 0.07, 0.14, 0.02, 0.03, hi); } // 三個龍頭凸出來
  for (let i = 0; i < 16; i++) { const G = turn(F, 0, 0, i * PI / 8); bx(N, G, -0.05, 0.05, y0 + 1.205, y0 + 1.255, 0.44, 0.468, d, 'f'); }
  for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.06 + 0.024 * i; rod(N, F.p(Math.cos(a) * r, y0 + 1.2, Math.sin(a) * r), F.p(Math.cos(a) * r * 1.1, y0 + 1.42 + (i % 4) * 0.07, Math.sin(a) * r * 1.1), i % 5 ? 0.007 : 0.02, i % 5 ? 0.007 : 0.02, i % 5 ? C('#b3302a') : C('#c8a56a'), { seg: 3 }); }
  for (let i = 0; i < 4; i++) { const G = turn(F, 0, 0, i * PI / 2 + PI / 4), z = 0.38; rod(K, G.p(0, y0 + 1.26, z), G.p(0, y0 + 2.12, z), 0.045, 0.04, d, { seg: 6 }); tube(N, G, Array.from({ length: 8 }, (_, j) => [Math.cos(j * 1.5) * 0.05, y0 + 1.3 + j * 0.108, z + Math.sin(j * 1.5) * 0.05]), (t) => 0.04 + 0.015 * Math.sin(t * 9), c, 3, 1, false); blob(N, G, 0, y0 + 1.62, z + 0.08, 0.05, hi); }
  const Re = 0.62, tan = Math.tan(PI / 6), n = 5, S = (q0, v) => { const q = 2 * q0 / n - 1, r = lerp(Re, 0.1, v); return [q * r * tan, y0 + 2.06 + 0.34 * (0.5 * v + 0.5 * v * v) + 0.1 * Math.abs(q) ** 2.5 * (1 - v) ** 1.5, r]; };
  for (let i = 0; i < 6; i++) { const G = turn(F, 0, 0, PI / 6 + i * PI / 3); for (let a = 0; a < 3; a++) for (let j = 0; j < 2; j++) fan(K, [G.p(...S(a * n / 3, j / 2)), G.p(...S((a + 1) * n / 3, j / 2)), G.p(...S((a + 1) * n / 3, (j + 1) / 2)), G.p(...S(a * n / 3, (j + 1) / 2))], d, [1, 0.96, 0.92, 0.9, 0.95, 1][i] * 1.15); for (let a = 0; a < n; a++) rib(N, G, [S(a + 0.5, 0), S(a + 0.5, 1)], [1, 0, 0], 0.035, c, 0.85); for (let a = 0; a < 3; a++) { const u = S(a * n / 3, 0), w = S((a + 1) * n / 3, 0); fan(K, [G.p(u[0], u[1] - 0.06, u[2]), G.p(w[0], w[1] - 0.06, w[2]), G.p(...w), G.p(...u)], c, 0.8); fan(K, [G.p(w[0], w[1] - 0.06, w[2]), G.p(u[0], u[1] - 0.06, u[2]), G.p(0, y0 + 2.12, 0)], d, 0.5); }
    const E = turn(F, 0, 0, i * PI / 3), e = S(0, 0), g = Math.hypot(e[0], e[2]); tube(K, E, [[0, e[1] + 0.02, g - 0.1], [0, e[1] + 0.07, g + 0.05], [0, e[1] + 0.2, g + 0.09], [0, e[1] + 0.27, g], [0, e[1] + 0.19, g - 0.05]], (t) => lerp(0.04, 0.022, t), c, 3); spike(N, E, 0, e[1] + 0.26, g + 0.02, 0, 0.1, 0.06, 0.02, hi); }
  lathe(K, F, 0, 0, V([[0.13, 2.36], [0.16, 2.4], [0.1, 2.45], [0.155, 2.52], [0.08, 2.6], [0.095, 2.65], [0.001, 2.71]]), c, { seg: 9 });
  site.solid(-0.46, 0.46, -0.46, 0.46, y0 - 0.2, y0 + 3, F);
}
// ================================================================ 不鏽鋼三層香爐
function steelCenser(site, p) {
  const K = site.K('prop'), N = site.N('prop'), GL = site.K('glass'), y0 = Y.low, st = C('#c9ccd0'), stone = C('#9a948a'), au = C('#c9a23c'), F = turn(T, p[0], p[1]);
  lathe(K, F, 0, 0, [[0.36, 0], [0.36, 0.1], [0.14, 0.12]].map(([r, y]) => [r, y0 + y]), stone, { seg: 11, k: 0.9 }); for (let i = 0; i < 3; i++) { const G = turn(F, 0, 0, i * PI * 2 / 3 + PI); tube(K, G, [[0, y0 + 0.12, 0.2], [0, y0 + 0.26, 0.15], [0, y0 + 0.42, 0.2]], (t) => 0.05 + t * 0.03, C('#4a4640'), 3, 1, false); blob(N, G, 0, y0 + 0.14, 0.27, 0.05, au, 0.04, 0.05); }
  lathe(K, F, 0, 0, [[0.1, 0.34], [0.27, 0.42], [0.37, 0.6], [0.35, 0.76], [0.27, 0.87], [0.33, 0.97], [0.28, 1.0], [0.001, 0.96]].map(([r, y]) => [r, y0 + y]), stone, { seg: 11, k: (j) => [0.5, 0.7, 0.95, 1.05, 0.8, 1.1, 0.8, 0.9][j] });
  for (let i = 0; i < 8; i++) { const G = turn(F, 0, 0, i * PI / 4); blob(N, G, 0, y0 + 0.62 + (i % 2) * 0.05, 0.36, 0.09, i % 2 ? shade(stone, 1.15) : C('#b39a5a'), 0.06, 0.04); bx(N, G, -0.06, 0.06, y0 + 0.83, y0 + 0.89, 0.24, 0.31, C('#b39a5a'), 'f'); }
  for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.04 + 0.022 * i; rod(N, F.p(Math.cos(a) * r, y0 + 0.95, Math.sin(a) * r), F.p(Math.cos(a) * r * 1.15, y0 + 1.12 + (i % 3) * 0.09, Math.sin(a) * r * 1.15), i % 4 ? 0.007 : 0.02, i % 4 ? 0.007 : 0.02, i % 4 ? C('#b3302a') : C('#c8a56a'), { seg: 3 }); }
  // 三層方傘：四片凹面的不鏽鋼板，角上有稜
  const tiers = [[0.8, 0.27, 1.74, 0.36], [0.62, 0.2, 2.24, 0.32], [0.48, 0.07, 2.7, 0.42]];
  tiers.forEach(([R, r1, y, h], q) => {
    const at = (u, v) => { const r = lerp(R, r1, v); return [u * r, y0 + y + h * (0.55 * v + 0.45 * v * v) + 0.05 * u * u * (1 - v), r]; };
    for (let i = 0; i < 4; i++) { const G = turn(F, 0, 0, i * PI / 2); for (let a = 0; a < 2; a++) for (let j = 0; j < 2; j++) { const u0 = a - 1, u1 = a, v0 = j / 2, v1 = v0 + 0.5; fan(GL, [G.p(...at(u0, v0)), G.p(...at(u1, v0)), G.p(...at(u1, v1)), G.p(...at(u0, v1))], st, 0.95); if (!a && !j) fan(K, [G.p(...at(1, 0)), G.p(...at(-1, 0)), G.p(...at(-1, 1)), G.p(...at(1, 1))].map((w) => [w[0], w[1] - 0.012, w[2]]), C('#8d9094'), 0.7); }
      const E = turn(F, 0, 0, i * PI / 2), l = [0, 0.5, 1].map((v) => at(1, v)); for (let j = 0; j < 2; j++) rod(N, E.p(...l[j]), E.p(...l[j + 1]), 0.016, 0.016, shade(st, 0.95), { seg: 3 }); rod(N, G.p(...at(-1, 0)), G.p(...at(1, 0)), 0.013, 0.013, shade(st, 0.8), { seg: 3 });
      const w = q ? tiers[q - 1][1] * 0.72 : 0.21, yb = q ? tiers[q - 1][2] + tiers[q - 1][3] - 0.03 : 0.95; rod(K, E.p(w, y0 + yb, w), E.p(w, y0 + y + h * 0.75, w), 0.024, 0.024, q ? shade(st, 0.75) : C('#5e4a3e'), { seg: 4 }); }
  });
  lathe(GL, F, 0, 0, [[0.07, 3.1], [0.13, 3.18], [0.15, 3.26], [0.05, 3.39], [0.08, 3.44], [0.001, 3.49]].map(([r, y]) => [r, y0 + y]), st, { seg: 9 });
  // 兩側金色立龍（把手）
  for (const e of [-1, 1]) { const S = turn(F, 0, 0, e * PI / 2), l = [[0.3, 0.52], [0.42, 0.46], [0.54, 0.56], [0.58, 0.72], [0.5, 0.86], [0.52, 1.02], [0.62, 1.14], [0.64, 1.28], [0.54, 1.38], [0.42, 1.34], [0.39, 1.24]].map(([z, y]) => [0, y0 + y, z]); tube(K, S, l, (t) => lerp(0.035, 0.062, Math.min(1, t * 1.6)), au, 4); blob(K, S, 0, y0 + 1.2, 0.38, 0.07, au, 0.06, 0.09); for (let i = 1; i < 10; i++) { const a = l[i], b = l[i + 1], m = Math.hypot(b[1] - a[1], b[2] - a[2]); spike(N, S, 0, a[1], a[2], 0, -(b[2] - a[2]) / m * 0.13, (b[1] - a[1]) / m * 0.13, 0.04, shade(au, i % 2 ? 1.2 : 0.8)); } for (const g of [-1, 1]) { spike(N, S, g * 0.03, y0 + 1.25, 0.42, g * 0.06, 0.12, 0.08, 0.02, au); spike(N, S, 0, y0 + 0.8, 0.54, g * 0.12, -0.1, 0.06, 0.03, au); } }
  site.solid(-0.42, 0.42, -0.42, 0.42, y0 - 0.2, y0 + 4, F);
}

// ================================================================ 慈善信託委員會
function charity(site, G, A) {
  const K = site.K('prop'), N = site.N('prop'), SG = site.K('lsign'), W = G.w, D = 8.63, xc = W / 2, ys = 3.05, yr = 5.15, slope = (yr - ys) / xc, H = (x) => yr - Math.abs(x - xc) * slope, bl = A.blank, uv0 = [bl[0], bl[1], bl[2], bl[3]], KW = 1.22, flat = (p, k = 1) => fan(SG, p, HI, k * KW, p.map((_, i) => [[uv0[0], uv0[1]], [uv0[2], uv0[1]], [uv0[2], uv0[3]], [uv0[0], uv0[3]], [uv0[0], uv0[3]]][i]));
  // 牆：前後山牆 + 兩側
  flat([G.p(0, -1, 0), G.p(W, -1, 0), G.p(W, ys, 0), G.p(xc, yr, 0), G.p(0, ys, 0)]); flat([G.p(W, -1, -D), G.p(0, -1, -D), G.p(0, ys, -D), G.p(xc, yr, -D), G.p(W, ys, -D)], 0.8); flat([G.p(W, -1, 0), G.p(W, -1, -D), G.p(W, ys, -D), G.p(W, ys, 0)], 0.92); flat([G.p(0, -1, -D), G.p(0, -1, 0), G.p(0, ys, 0), G.p(0, ys, -D)], 0.8);
  // 屋頂：兩坡綠瓦（瓦管從屋脊往兩邊）
  const zf = 0.42, zb = -D - 0.3, n = 28, half = xc + 0.62, col = C('#2a7a50');
  for (const e of [-1, 1]) { const S = turn(G, xc, (zf + zb) / 2, e * PI / 2), len = zf - zb; roofFace(site, S, (c, v) => [-len / 2 + len * c / n, H(0) + 0.1 - 0.62 * slope + half * slope * v, half * (1 - v)], n, { col, k: e < 0 ? 0.97 : 1, m: 1, rs: 1, cs: 14, r: 0.09, last: true, board: C('#8a2c26'), bs: 14, under: C('#7a2c26'), un: 2 }); }
  // 山牆邊：封板 + 一排朝馬路的瓦當滴水 + 垂脊
  const P2 = (x, dy, z) => G.p(x, H(x) + 0.1 + dy, z);
  for (const e of [-1, 1]) for (const [z, s] of [[zf, 1], [zb, -1]]) {
    const xo = xc + e * half, a = e * s > 0 ? xc : xo, b = e * s > 0 ? xo : xc; fan(K, [P2(a, -0.42, z - s * 0.05), P2(b, -0.42, z - s * 0.05), P2(b, -0.03, z - s * 0.05), P2(a, -0.03, z - s * 0.05)], C('#bf5243'), s > 0 ? 1.05 : 0.8); fan(K, [P2(b, -0.42, z - s * 0.05), P2(a, -0.42, z - s * 0.05), P2(a, -0.42, z - s * 0.4), P2(b, -0.42, z - s * 0.4)], C('#8a2c26'), 0.6);
    const q = [P2(a, 0, z - s * 0.36), P2(b, 0, z - s * 0.36), P2(b, 0.2, z - s * 0.36), P2(a, 0.2, z - s * 0.36)], q2 = q.map((_, i) => P2([b, a, a, b][i], [0, 0, 0.2, 0.2][i], z - s * 0.56)); fan(K, q, C('#24664a')); fan(K, q2, C('#24664a'), 0.85); fan(K, [q[3], q[2], q2[3], q2[2]], C('#2f8a5c'), 1.1);
    if (s > 0) { const m = 19; for (let i = 0; i < m; i++) { const x = lerp(xc, xo, (i + 0.5) / m), sd = nrm([1, -e * slope, 0]); rib(N, G, [[x, H(x) + 0.12, z + 0.02], [x, H(x) + 0.13, z - 0.36]], sd, 0.085, col); fan(N, Array.from({ length: 5 }, (_, j) => { const t = PI * (0.5 + 2 * j / 5); return G.p(x + Math.cos(t) * 0.1, H(x) + 0.15 + Math.sin(t) * 0.1, z + 0.03); }), col, 1.35); const x2 = lerp(xc, xo, (i + 1) / m); fan(N, [[-0.12, 0.02], [0, -0.12], [0.12, 0.02]].map(([u, v]) => G.p(x2 + u, H(x2) + 0.1 + v, z + 0.015)), col, 1.05); } }
    else fan(K, [P2(a, -0.03, z), P2(b, -0.03, z), P2(b, 0.03, z), P2(a, 0.03, z)], col, 0.7);
  }
  // 屋脊和捲草
  bx(K, G, xc - 0.12, xc + 0.12, yr + 0.05, yr + 0.34, zb, zf - 0.2, C('#24664a'), 'fblr'); bx(K, G, xc - 0.17, xc + 0.17, yr + 0.34, yr + 0.4, zb, zf - 0.18, C('#2f8a5c'), 'fblrtd');
  const gs = C('#56695e'), leaf = (x, z, y, s, d) => { tube(K, G, [[0, 0], [0.24, 0.1], [0.42, 0.36], [0.34, 0.62], [0.08, 0.66], [-0.04, 0.46], [0.1, 0.32]].map(([a, b]) => [x + d * a * s, y + b * s, z]), (t) => s * lerp(0.08, 0.045, t), gs, 4); spike(K, G, x + d * 0.3 * s, y + 0.62 * s, z, d * 0.2 * s, 0.24 * s, 0, 0.07 * s, gs); spike(N, G, x + d * 0.4 * s, y + 0.4 * s, z, d * 0.26 * s, 0.1 * s, 0, 0.06 * s, gs); spike(N, G, x - d * 0.02 * s, y + 0.5 * s, z, -d * 0.2 * s, 0.24 * s, 0, 0.05 * s, gs); };
  for (const z of [zf - 0.35, zb + 0.35]) { leaf(xc - 0.1, z, yr + 0.38, 1, -1); leaf(xc + 0.55, z, H(xc + 0.55) + 0.28, 0.62, 1); } for (const e of [-1, 1]) { const x = xc + e * 3.1; leaf(x, zf - 0.46, H(x) + 0.26, 0.6, e); const x2 = xc + e * (half - 0.35); leaf(x2 - e * 0.15, zf - 0.46, H(x2) + 0.24, 0.55, e); }
  // 字、石雕花窗、壁燈、山尖的小浮雕
  panel(SG, G, xc - 2.65, xc + 2.25, 3.44, 3.86, 0.014, A.zh, HI, KW); panel(SG, G, xc - 2.65, xc + 2.25, 3.2, 3.4, 0.014, A.en, HI, KW);
  for (const [x, w] of [[1.75, 1.05], [4.85, 1.05]]) { bx(K, G, x - w / 2 - 0.1, x + w / 2 + 0.1, 1.05, 2.7, 0, 0.07, C('#7f847f'), 'flrtd'); panel(SG, G, x - w / 2, x + w / 2, 1.15, 2.6, 0.085, A.carved); bx(N, G, x - 0.16, x + 0.16, 2.86, 3.04, 0, 0.2, C('#8b9090'), 'flrtd'); }
  for (const [x, y, r] of [[0, 4.42, 0.12], [-0.26, 4.36, 0.09], [0.26, 4.36, 0.09], [-0.5, 4.16, 0.06], [0.5, 4.16, 0.06], [0, 4.12, 0.07], [-0.2, 4.1, 0.05], [0.22, 4.1, 0.05]]) blob(N, G, xc + x, y, 0.02, r, x ? C('#8b9a86') : C('#c9c2a8'), r * 0.7, 0.05);
  bx(N, G, W - 0.42, W - 0.12, 1.35, 1.95, 0, 0.12, C('#c9c8c0'), 'flrtd'); rod(N, G.p(0.22, 2.7, 0.07), G.p(0.22, 0, 0.07), 0.05, 0.05, C('#d8d2c0'), { seg: 6 }); rod(N, G.p(-0.4, 2.76, 0.07), G.p(0.22, 2.7, 0.07), 0.05, 0.05, C('#d8d2c0'), { seg: 6 });
  // 朝院子（左側）的那面：白框窗、兩扇鐵柵門
  const I = turn(G, 0, 0, -PI / 2); bx(K, I, -6.6, -5.0, 1.55, 2.75, 0, 0.05, C('#d9d6cc'), 'flrtd'); bx(K, I, -6.52, -5.08, 1.63, 2.67, 0.05, 0.065, C('#4a4f4b'), 'f'); bx(N, I, -5.84, -5.76, 1.63, 2.67, 0.065, 0.09, C('#d9d6cc'), 'flr');
  for (const x of [-4.55, -3.0]) { bx(K, I, x, x + 1.3, Y.court, 2.75, 0, 0.03, C('#d3c9b8'), 'flrt'); bx(K, I, x + 0.07, x + 1.23, Y.court, 2.68, 0.03, 0.045, C('#231615'), 'f'); for (let i = 0; i < 8; i++) bx(N, I, x + 0.13 + i * 0.148 - 0.012, x + 0.13 + i * 0.148 + 0.012, Y.court, 2.68, 0.045, 0.075, C('#4a3532'), 'f'); for (const y of [1.1, 1.75, 2.3]) bx(N, I, x + 0.07, x + 1.23, y, y + 0.05, 0.045, 0.085, C('#5a3f3b'), 'f'); }
  site.solid(0, W, -D, 0, -1, 6, G);
}

// ================================================================ 圓拱棚、雨廊、花崗岩門柱和鐵門、灌木、棕櫚
function vault(site, G, x0, x1, z0, z1, ys, yt, col, o = {}) { // 半圓鐵皮頂：沿 z；ys 簷、yt 拱頂。o.wall 前後牆顏色、o.dz 後端比前端低多少
  const B = site.K('awn'), K = site.K('prop'), n = o.n || 12, xc = (x0 + x1) / 2, r = (x1 - x0) / 2, at = (i, z) => { const a = PI * (1 - i / n), d = (o.drop || 0) * (z1 - z) / (z1 - z0); return G.p(xc + Math.cos(a) * r, ys + Math.sin(a) * (yt - ys) - d, z); }, m = o.m || 1;
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) fan(B, [at(i, lerp(z1, z0, j / m)), at(i + 1, lerp(z1, z0, j / m)), at(i + 1, lerp(z1, z0, (j + 1) / m)), at(i, lerp(z1, z0, (j + 1) / m))].reverse(), col, (0.85 + 0.25 * Math.sin(PI * (i + 0.5) / n)) * (j % 2 ? 0.95 : 1.05));
  return at;
}
function backyard(site, Q, C0, A) {
  const K = site.K('prop'), N = site.N('prop'), green = C('#2f6b55');
  // 圓拱棚
  { const G = edge(L(-51.5, -299.8), L(-46.0, -305.3)), w = G.w, d = 7, ow = C('#d8d6cc'), n = 12, at = vault(site, G, -0.25, w + 0.25, -d, 0.3, 3.42, 5.1, C('#3b7a62'), { n, m: 4 });
    bx(K, G, 0.25, w - 0.25, -1, 3.45, -d + 0.1, 0, ow, 'fblr'); for (const [z, f] of [[0.18, 1], [-d + 0.05, 0]]) for (let i = 0; i < n; i++) { const p = at(i, z), q = at(i + 1, z), v = [[p[0], 3.42, p[2]], [q[0], 3.42, q[2]], q, p]; fan(K, f ? v : v.reverse(), green, i % 2 ? 0.92 : 1.05); }
    for (let i = 0; i < n; i++) { const p = at(i, 0.31), q = at(i + 1, 0.31), dn = (v) => [v[0], v[1] - 0.12, v[2]]; fan(K, [dn(p), dn(q), q, p], C('#3f4a44'), 1); } bx(K, G, -0.25, w + 0.25, 3.36, 3.42, -d, 0.2, C('#5b3a34'), 'fd'); bx(K, G, 0.25, w - 0.25, 3.18, 3.36, 0, 0.03, C('#b9553f'), 'f');
    for (let i = 1; i < 22; i++) { const x = -0.25 + (w + 0.5) * i / 22, t = (x - w / 2) / (w / 2 + 0.25), h = 3.42 + Math.sqrt(Math.max(0, 1 - t * t)) * 1.62; if (h > 3.6) bx(N, G, x - 0.02, x + 0.02, 3.43, h, 0.18, 0.2, shade(green, 0.7), 'f'); } bx(N, G, w / 2 - 0.08, w / 2 + 0.08, 2.75, 3.05, 0, 0.14, X.dark, 'flrtd');
    site.solid(0.25, w - 0.25, -d, 0, -1, 6, G); }
  // 紅圍牆、花崗岩門柱、鐵門
  { const G = edge(CHARITY[1], L(-48.8, -307.0)); fence(site, G, 0, G.w - 0.12, 3, A, {});
    const px = G.w + 0.29, gr = C('#a6a39c'); const post = (x) => { bx(K, G, x - 0.42, x + 0.42, -1, 2.72, -0.42, 0.42, gr, 'fblrt'); bx(K, G, x - 0.5, x + 0.5, 2.72, 2.82, -0.5, 0.5, C('#b7b4ac'), 'fblrtd'); for (let i = 0; i < 4; i++) { const S = turn(G, x, 0, i * PI / 2); fan(K, [S.p(-0.48, 2.86, 0.48), S.p(0.48, 2.86, 0.48), S.p(0.1, 3.12, 0.1), S.p(-0.1, 3.12, 0.1)], C('#3d6a55')); fan(K, [S.p(-0.48, 2.82, 0.42), S.p(0.48, 2.82, 0.42), S.p(0.48, 2.86, 0.48), S.p(-0.48, 2.86, 0.48)], C('#2f5546')); spike(N, S, 0.36, 2.92, 0.36, 0.12, 0.24, 0.12, 0.05, C('#3d6a55')); } blob(K, G, x, 3.2, 0, 0.1, C('#3d6a55'), 0.18); };
    post(px); const gx0 = px + 0.45, gx1 = gx0 + 3.7, sl = C('#b9b8ae'); post(gx1 + 0.45); // 鐵門：兩扇，直條＋圓圈
    for (const y of [0.18, 0.95, 1.3, 2.05]) bx(K, G, gx0, gx1, y, y + 0.05, -0.02, 0.03, sl, 'fbtd'); for (let i = 0; i <= 26; i++) { const x = gx0 + (gx1 - gx0) * i / 26, e = Math.abs((i % 13) / 13 - 0.5); rod(i % 13 ? N : K, G.p(x, 0.1, 0), G.p(x, 2.32 - e * e * 0.9, 0), i % 13 ? 0.014 : 0.035, i % 13 ? 0.014 : 0.035, sl, { seg: 3 }); }
    for (let i = 0; i < 2; i++) { const x = gx0 + (gx1 - gx0) * (i + 0.5) / 2, c = Array.from({ length: 7 }, (_, j) => G.p(x + Math.cos(j * PI / 3) * 0.16, 1.15 + Math.sin(j * PI / 3) * 0.16, 0.03)); for (let j = 0; j < 6; j++) rod(N, c[j], c[j + 1], 0.012, 0.012, sl, { seg: 3 }); }
    site.solid(px - 0.42, px + 0.42, -0.42, 0.42, -1, 4, G); site.solid(gx1 + 0.03, gx1 + 0.87, -0.42, 0.42, -1, 4, G); site.seg(gx0, 0, gx1, 0, -1, 4, G);
    hedge(site, G, -0.05, px - 0.5, 0.85, 71, A); }
  hedge(site, C0, 4.0, C0.w, 0.85, 72, A);
  // 綠色拱形雨廊：在慈善會後面、比屋頂高（底下是通往主殿那一層的走道），越往後越低；紅柱子站在矮牆上
  { const a = Q.p(-1.1, 0, -8.95), b = Q.p(15, 0, -10.2), l = Math.hypot(b[0] - a[0], b[2] - a[2]), nx = (a[0] - b[0]) / l, nz = (a[2] - b[2]) / l, G = new Frame(b[0], b[2], nz, -nx, nx, nz), n = 8, dr = 1.6; // z = 0 在最後面、z = l 在主殿這一頭
    vault(site, G, -1.05, 1.05, 0, l, 5.85, 6.95, C('#35775c'), { n, m: 3, drop: dr });
    for (let i = 0; i <= 5; i++) { const z = lerp(0.2, l - 0.1, i / 5), y = 5.87 - dr * (l - z) / l; for (const x of [-1, 1]) rod(K, G.p(x, i > 3 ? 2.4 : -1, z), G.p(x, y, z), 0.05, 0.05, C('#8a2c26'), { seg: 4 }); for (const x of [-1, 1]) site.solid(x - 0.08, x + 0.08, z - 0.08, z + 0.08, 0, 6, G); bx(N, G, -1, 1, y - 0.06, y, z - 0.03, z + 0.03, C('#8a2c26'), 'fbd'); } }
}
// 一排修剪過的矮灌木 + 前面的水溝。z = 灌木中心離牆多遠
function hedge(site, G, x0, x1, z, seed, A) {
  const K = site.K('prop'), N = site.N('prop'), r = rng(seed), n = Math.round((x1 - x0) / 0.45), c = [C('#6c8a2e'), C('#7f9c34'), C('#587726'), C('#91a83e')];
  bx(K, G, x0, x1, -0.6, 0.12, z + 0.5, z + 0.62, C('#4a4a45'), 'fbtlr'); bx(K, G, x0, x1, -0.6, 0.02, z + 0.62, z + 0.98, C('#161616'), 't'); bx(K, G, x0, x1, -0.6, 0.06, z + 0.98, z + 1.08, C('#6d6a62'), 'fbtlr');
  // 樹籬：一條起伏的長面（貼葉子圖），外面再撒一些小葉片
  const pr = [[0.24, -0.1], [0.45, 0.4], [0.26, 0.82], [-0.34, 0.76]], SG = site.K('lsign'), U = A.leaf, q = Array.from({ length: n + 1 }, () => { const f = 0.82 + r() * 0.26; return pr.map(([d, y], j) => [j ? y * f + (r() - 0.5) * 0.08 : y, z + d * f + (r() - 0.5) * 0.1]); }), P = (i, j) => G.p(x0 + (x1 - x0) * i / n, q[i][j][0], q[i][j][1]);
  for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { const a = r() < 0.5 ? 0 : 0.5, b = lerp(U[0], U[2], a), e = lerp(U[0], U[2], a + 0.5), v = [[0, 0.55], [0.45, 1], [0.1, 0.75]][j].map((t) => lerp(U[1], U[3], t)), m = 0.88 + r() * 0.26; fan(SG, [P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1)], HI, [[0.55, 0.55, 1.15, 1.15], [1.15, 1.15, 1.7, 1.7], [1.5, 1.5, 0.9, 0.9]][j].map((k) => k * m * 0.84), [[b, v[0]], [e, v[0]], [e, v[1]], [b, v[1]]]); }
  fan(K, [P(0, 3), P(0, 2), P(0, 1), P(0, 0)].reverse(), c[2], 0.6); fan(K, [P(n, 0), P(n, 1), P(n, 2), P(n, 3)], c[2], 0.6);
  const W = site.N('awn'); for (let i = 0; i < (x1 - x0) * 9; i++) { const i0 = Math.min(n - 1, Math.floor(r() * n)), t = r(), j = t < 0.4 ? 1 : 2, a = P(i0, j), b = P(i0 + 1, j), e = r(), l = 0.09 + r() * 0.07, x = lerp(a[0], b[0], e), y = lerp(a[1], b[1], e) - (j === 2 ? 0.02 : r() * -0.3), zz = lerp(a[2], b[2], e), h = r() * 2 - 1; fan(W, [[x - G.tx * l * 0.6, y - 0.03, zz - G.tz * l * 0.6], [x + G.tx * l * 0.6, y - 0.03, zz + G.tz * l * 0.6], [x + G.tx * h * l * 0.8 - G.nx * l * 0.25, y + l * 1.1, zz + G.tz * h * l * 0.8 - G.nz * l * 0.25]], c[Math.floor(r() * 4)], 0.7 + r() * 0.5); }
}
// 紅柄椰子一叢：幾根細幹（上段是紅的）和黃綠色的羽葉
function palms(site, G, x, z, h, seed, stems = 4) {
  const N = site.N('prop'), W = site.N('awn'), r = rng(seed);
  for (let i = 0; i < stems; i++) {
    const a = r() * 6.3, bxx = x + Math.cos(a) * 0.22, bz = z + Math.sin(a) * 0.12, H = h * (0.62 + r() * 0.38), tx = bxx + (r() - 0.5) * 0.7, tz = bz + r() * 0.35; rod(N, G.p(bxx, -0.2, bz), G.p(lerp(bxx, tx, 0.62), H * 0.62, lerp(bz, tz, 0.62)), 0.04, 0.03, C('#8d8a62'), { seg: 4 }); rod(N, G.p(lerp(bxx, tx, 0.62), H * 0.62, lerp(bz, tz, 0.62)), G.p(tx, H, tz), 0.045, 0.02, C('#c8402a'), { seg: 4 });
    for (let j = 0; j < 6; j++) { // 羽葉：先往上再彎下來，兩排往前斜的小葉
      const b = j * 1.05 + r() * 0.7, len = 1.05 + r() * 0.55, d = [Math.cos(b), Math.sin(b)], rise = 0.7 + r() * 0.6, P = (t, s, f = 0) => { const u = t + f, y = H - 0.05 + len * (rise * u - (rise * 0.9 + 0.25) * u * u); return G.p(tx + d[0] * len * u * 0.85 - d[1] * s, y - Math.abs(s) * 0.45, tz + d[1] * len * u * 0.85 + d[0] * s); }, col = [C('#8fae3a'), C('#6f9a34'), C('#a9b83e'), C('#5f8a30')][Math.floor(r() * 4)];
      for (let q = 0; q < 4; q++) { const t = 0.1 + q * 0.22, w = [0.2, 0.3, 0.26, 0.12][q]; for (const s of [-1, 1]) fan(W, [P(t, 0), P(t + 0.2, 0), P(t + 0.12, s * w, 0.2)], col, s > 0 ? 1.15 : 0.8); }
    }
  }
}

export default function build(site, kit) {
  const A = makeArt(kit), g = edge(GATE[0], GATE[1]), Q = turn(g, 3.75, -0.93), Ch = edge(CHARITY[0], CHARITY[1]), K = site.K('prop'), SG = site.K('lsign');
  gatehouse(site, Q, A); charity(site, Ch, A); backyard(site, Q, Ch, A);
  burnerTower(site, BURNER_S, 1, 1, 5, A); burnerTower(site, BURNER_N, 0.86, 0.83, 2, A, 0.32);
  bronzeCenser(site, CENSER_BRONZE, A); steelCenser(site, CENSER_STEEL);

  // ---- 山門左邊：九龍壁南端往馬路的實心紅牆（花台的端牆）+ 一段有瓦頂的花牆；右邊接到慈善會
  const w0 = inv(Q, T, WALL[0]), zc = -0.35, E = edge(WALL[0], BED[0]), hi = E.w < 2.2 ? E.w + 0.06 : 1.5, cr = C('#8e2a25');
  const xl = Math.min(w0[0], -5.2);
  bx(K, E, -0.6, hi, -1, 2.72, 0, 0.32, cr, 'fblr'); bx(K, E, -0.6, hi, 2.72, 2.78, -0.02, 0.36, shade(cr, 0.85), 'fblrtd'); if (E.w > hi + 0.05) { bx(K, E, hi, E.w + 0.05, -1, Y.bed + 0.02, 0, 0.32, cr, 'fblr'); bx(K, E, hi, E.w + 0.05, Y.bed + 0.02, Y.bed + 0.08, -0.02, 0.36, shade(cr, 0.85), 'fblrtd'); }
  site.solid(-0.6, E.w, 0, 0.32, -1, 4, E);
  fence(site, turn(Q, 0, zc), xl - 0.05, -2.2, 1, A, { ends: true, back: true }); fence(site, turn(Q, 0, zc), 2.2, 3.16, 1, A, { ends: true, back: true });
  palms(site, Q, -2.75, 0.62, 4.0, 5, 4); palms(site, Q, 3.0, 0.75, 3.7, 8, 3);
}
