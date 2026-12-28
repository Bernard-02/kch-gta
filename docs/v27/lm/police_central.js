// 古晉中央警局（Balai Polis Sentral，Jalan Khoo Hun Yeang／Jalan Barrack 路口，建築 85008）：兩層白牆老樓，寶藍色的尖拱、柱墩、轉角石和屋瓦。
// 臨街（西南）一排八個尖拱，第四個是大門（藍色圓拱雨棚）；轉角切一刀，有一扇藍門；東面五個拱、屋頂中間一個小山牆。
// 參考：Google 街景 2026-01，相機 (-666.1,-173.4) 朝 20 度、(-631.6,-166.4) 朝 320 度。徽章不放，只寫名字。
import { C, LIME, Frame, panel, fan, rod, shade } from '../lmkit.js';
export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), T = site.K('tile'), n = site.N('prop'), GL = site.N('glass'), S = site.K('lsign');
  const V = [[-673.6, -149.2], [-655.7, -160.4], [-648.1, -157.4], [-640.4, -142.6], [-662.6, -130.2]];
  const E = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = -(b[1] - a[1]) / L; return { G: new Frame(a[0], -a[1], tx, tz, -tz, tx), w: L }; };
  const blue = C('#2458c6'), blue2 = shade(blue, 0.82), deep = C('#1c3d8f'), white = LIME, dark = C('#1d2430'), H = 7.55;
  const YS = 2.6, A0 = 0.78, A1 = 1.1, C0 = 0.36;                                        // 起拱的高度、拱的內外半寬、尖拱兩個圓心離中線多遠
  const arc = (a, m) => { const R = a + C0, top = Math.acos(C0 / R), q = []; for (let i = 0; i <= m; i++) { const t = top * i / m; q.push([-C0 + Math.cos(t) * R, Math.sin(t) * R]); } return q; };   // 右半邊：從起拱點到尖端
  const arch = (G, c, door) => {
    const m = 5, I = arc(A0, m), O = arc(A1, m), pz = 0.13;
    for (const s of [1, -1]) for (let i = 0; i < m; i++) {
      const tip = i === m - 1 ? 0.12 : 0, p = (q, z, up = 0) => G.p(c + s * q[0], YS + q[1] + up, z), f = [p(I[i], pz), p(O[i], pz), p(O[i + 1], pz, tip), p(I[i + 1], pz)], col = i % 2 ? blue : shade(blue, 0.93);
      fan(P, s > 0 ? f : f.reverse(), col);
      const u = [p(I[i], 0.012), p(I[i], pz), p(I[i + 1], pz), p(I[i + 1], 0.012)], o = [p(O[i], pz), p(O[i], 0), p(O[i + 1], 0, tip), p(O[i + 1], pz, tip)];
      fan(P, s > 0 ? u : u.reverse(), blue2, 0.8); fan(P, s > 0 ? o : o.reverse(), blue2, 0.95);
    }
    // 拱裡面：上面扇形窗、下面藍色鐵窗（大門那一個整片是門洞）
    const q = [G.p(c - A0, YS, 0.02), G.p(c + A0, YS, 0.02)]; for (let i = 1; i <= m; i++) q.push(G.p(c + I[i][0], YS + I[i][1], 0.02)); for (let i = m - 1; i > 0; i--) q.push(G.p(c - I[i][0], YS + I[i][1], 0.02));
    fan(Q, q, C('#39424c'));
    for (const x of [-0.4, 0, 0.4]) { const R = A0 + C0, y = Math.sqrt(Math.max(0.01, R * R - (Math.abs(x) + C0) ** 2)); G.box(n, c + x - 0.022, c + x + 0.022, YS, YS + y - 0.02, 0.02, 0.045, white, 'flr', 0); }
    G.box(Q, c - A0, c + A0, YS - 0.06, YS + 0.05, 0.02, 0.07, white, 'ftd', 0);
    if (door) { G.box(Q, c - A0, c + A0, 0.14, YS - 0.06, 0, 0.02, dark, 'f', 0); G.box(Q, c - 0.95, c + 0.95, -0.2, 0.14, 0, 0.55, C('#c9c4b6'), 'flrt', 0); for (const s of [-1, 1]) G.box(n, c + s * 0.62 - 0.14, c + s * 0.62 + 0.14, 0.14, 2.4, 0.02, 0.05, blue2, 'flrt', 0); }
    else { G.box(Q, c - 0.66, c + 0.66, 1.25, YS - 0.1, 0, 0.022, dark, 'f', 0); for (let i = 0; i <= 6; i++) G.box(n, c - 0.66 + i * 0.22 - 0.016, c - 0.66 + i * 0.22 + 0.016, 1.25, YS - 0.1, 0.03, 0.055, blue, 'flr', 0); for (let i = 0; i <= 5; i++) G.box(n, c - 0.68, c + 0.68, 1.25 + i * 0.25 - 0.014, 1.25 + i * 0.25 + 0.014, 0.036, 0.062, blue, 'ftd', 0); G.box(Q, c - 0.74, c + 0.74, 1.12, 1.22, 0, 0.1, blue, 'fblrtd', 0); }
  };
  const pier = (G, x0, x1) => { G.box(P, x0, x1, -1.2, YS, 0, 0.13, blue, 'flrt'); for (let y = 0.42; y < YS - 0.1; y += 0.44) G.box(n, x0 - 0.004, x1 + 0.004, y - 0.014, y + 0.014, 0.12, 0.136, deep, 'f', 0); G.box(P, x0 - 0.05, x1 + 0.05, YS - 0.1, YS + 0.04, 0, 0.19, blue, 'flrtd'); };
  const slit = (G, c, y0, y1, hw = 0.21) => { G.box(Q, c - hw - 0.05, c + hw + 0.05, y0 - 0.12, y0, 0, 0.09, blue, 'flrtd', 0); G.box(Q, c - hw, c + hw, y0, y1, 0, 0.014, dark, 'f', 0); G.box(n, c - 0.012, c + 0.012, y0, y1, 0.014, 0.03, C('#8d959c'), 'f', 0); };
  const quoin = (G, x, dir) => { for (let i = 0; i < 22; i++) { const w = i % 2 ? 0.62 : 0.36, y = i * 0.33; if (y + 0.33 > 7.2) break; G.box(Q, dir > 0 ? x : x - w, dir > 0 ? x + w : x, y + (i ? 0 : -1), y + 0.32, 0, 0.06, blue, dir > 0 ? 'frt' : 'flt', 0); } };
  const face = (a, b, o = {}) => {
    const { G, w } = E(a, b);
    G.box(P, 0, w, -1.5, H, -0.3, 0, white, 'f'); 
    G.box(Q, 0, w, 6.42, 6.58, 0, 0.07, blue, 'ftd', 0); G.box(Q, 0, w, 7.12, H, 0, 0.16, blue, 'fd', 0); G.box(Q, 0, w, -0.6, 0.35, 0, 0.05, blue2, 'ft', 0);
    quoin(G, 0, 1); quoin(G, w, -1);
    return { G, w };
  };
  // ---- 臨街（西南）
  { const { G, w } = face(V[0], V[1]), xs = []; for (let k = 7; k >= 0; k--) xs.push(w - 2.65 - 2.3 * k);
    xs.forEach((c, i) => { arch(G, c, i === 4); for (const s of [-0.38, 0.38]) { slit(G, c + s, 5.05, 6.25); G.box(n, c + s - 0.2, c + s + 0.2, 6.75, 6.95, 0, 0.014, dark, 'f', 0); } if (i) pier(G, xs[i - 1] + A0, c - A0); });
    pier(G, xs[0] - A0 - 0.4, xs[0] - A0); pier(G, xs[7] + A0, xs[7] + A0 + 0.4);
    const c = xs[4], sg = 8, at = (i, x) => { const t = Math.PI / 2 * i / sg; return G.p(x, 2.75 + Math.sin(t) * 1.15, 0.15 + Math.cos(t) * 1.25); };   // 大門的藍色圓拱雨棚
    for (let i = 0; i < sg; i++) fan(site.K('awn'), [at(i, c - 1.15), at(i, c + 1.15), at(i + 1, c + 1.15), at(i + 1, c - 1.15)], deep, 1 + i * 0.03);
    for (const x of [c - 1.15, c + 1.15]) { const q = [G.p(x, 2.75, 0.15)]; for (let i = 0; i <= sg; i++) q.push(at(i, x)); fan(site.K('awn'), q, deep, 0.85); }
    G.box(Q, c - 1.18, c + 1.18, 2.32, 2.78, 1.36, 1.42, deep, 'fblrtd', 0); panel(S, G, c - 1.14, c + 1.14, 2.35, 2.75, 1.435, kit.label('BALAI POLIS SENTRAL', { w: 2.28, h: 0.4, bg: '#1c3d8f', fg: '#eef2fb', sub: 'KUCHING', px: 84 }));
    for (const s of [-1.1, 1.1]) rod(n, G.p(c + s, 2.35, 1.38), G.p(c + s, 2.95, 0.1), 0.025, 0.025, C('#8d959c'), { seg: 4 });
    for (const x of [xs[5] + 1.15, xs[7] - 1.1]) ac(G, x, 4.55); for (const x of [0.75, w - 0.75]) pipe(G, x); }
  // ---- 切角：藍門、上面一塊藍色弧形匾
  { const { G, w } = face(V[1], V[2]), c = w * 0.5; G.box(Q, c - 0.95, c + 0.95, -0.6, 2.95, 0, 0.14, blue, 'flrt', 0); G.box(Q, c - 0.66, c + 0.66, 0.1, 2.55, 0.14, 0.17, deep, 'f', 0); G.box(n, c - 0.02, c + 0.02, 0.1, 2.55, 0.17, 0.19, dark, 'f', 0); for (const s of [-1, 1]) for (const y of [0.35, 1.45]) G.box(n, c + s * 0.34 - 0.22, c + s * 0.34 + 0.22, y, y + 0.9, 0.17, 0.195, blue, 'flrtd', 0);
    { const q = [], u = []; for (let i = 0; i <= 8; i++) { const t = Math.PI * i / 8; q.push(G.p(c + Math.cos(t) * 0.75, 3.15 + Math.sin(t) * 0.55, 0.06)); } fan(Q, q, blue); }
    for (const x of [1.5, 2.35, w - 2.35, w - 1.5]) { slit(G, x, 5.05, 6.25); G.box(n, x - 0.2, x + 0.2, 6.75, 6.95, 0, 0.014, dark, 'f', 0); } for (const x of [1.7, w - 1.7]) { G.box(Q, x - 0.5, x + 0.5, 1.2, 2.4, 0, 0.02, dark, 'f', 0); for (let i = 0; i <= 5; i++) G.box(n, x - 0.5 + i * 0.2 - 0.014, x - 0.5 + i * 0.2 + 0.014, 1.2, 2.4, 0.03, 0.05, blue, 'flr', 0); G.box(Q, x - 0.6, x + 0.6, 1.06, 1.18, 0, 0.08, blue, 'fblrtd', 0); } }
  // ---- 東面：五個拱，中間是門
  { const { G, w } = face(V[2], V[3]), xs = [-2, -1, 0, 1, 2].map((k) => w * 0.515 + k * 2.3);
    xs.forEach((c, i) => { arch(G, c, i === 2); for (const s of [-0.38, 0.38]) { slit(G, c + s, 5.05, 6.25); G.box(n, c + s - 0.2, c + s + 0.2, 6.75, 6.95, 0, 0.014, dark, 'f', 0); } if (i) pier(G, xs[i - 1] + A0, c - A0); });
    pier(G, xs[0] - A0 - 0.4, xs[0] - A0); pier(G, xs[4] + A0, xs[4] + A0 + 0.4);
    for (const c of [1.55, w - 1.3]) { slit(G, c, 5.05, 6.25, 0.24); G.box(Q, c - 0.45, c + 0.45, 1.25, 2.5, 0, 0.02, dark, 'f', 0); for (let i = 0; i <= 5; i++) G.box(n, c - 0.45 + i * 0.18 - 0.014, c - 0.45 + i * 0.18 + 0.014, 1.25, 2.5, 0.03, 0.05, blue, 'flr', 0); G.box(Q, c - 0.55, c + 0.55, 1.1, 1.22, 0, 0.08, blue, 'fblrtd', 0); }
    for (const [x, y] of [[xs[2] - 1.15, 4.55], [1.4, 2.85], [xs[1], 2.72], [xs[3], 2.72], [xs[4], 2.72]]) ac(G, x, y); for (const x of [0.75, xs[0] - 1.35, xs[4] + 1.35, w - 0.75]) pipe(G, x); }
  // ---- 後面兩面：素一點
  for (const [i, j] of [[3, 4], [4, 0]]) { const { G, w } = face(V[i], V[j]), m = Math.floor((w - 2) / 2.9); for (let k = 0; k < m; k++) { const c = 1 + (w - 2) * (k + 0.5) / m; for (const s of [-0.38, 0.38]) slit(G, c + s, 5.05, 6.25); if (k % 2 === 0) { G.box(Q, c - 0.6, c + 0.6, 1.25, 2.6, 0, 0.02, dark, 'f', 0); for (let q = 0; q <= 5; q++) G.box(n, c - 0.6 + q * 0.24 - 0.014, c - 0.6 + q * 0.24 + 0.014, 1.25, 2.6, 0.03, 0.05, blue, 'flr', 0); } } }
  function ac(G, x, y) { G.box(n, x - 0.4, x + 0.4, y, y + 0.55, 0.05, 0.36, C('#d9dad4'), 'fblrtd', 0); G.box(n, x - 0.12, x + 0.26, y + 0.1, y + 0.45, 0.36, 0.372, C('#7b7f80'), 'f', 0); }
  function pipe(G, x) { G.box(n, x - 0.05, x + 0.05, 0, 7.2, 0.08, 0.18, blue, 'flr', 0); }
  // ---- 屋頂：寶藍屋瓦，L 形的屋脊
  { const cen = V.reduce((s, p) => [s[0] + p[0] / 5, s[1] + p[1] / 5], [0, 0]), m = V.length, nr = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; }, over = 0.85, tile = C('#0b42b0');
    const O = V.map((p, i) => { const a = nr(V[(i + m - 1) % m], p), b = nr(p, V[(i + 1) % m]), k = over / (1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k]; });
    const eY = H - 0.12, rY = 11.7, W = (p, y) => [p[0], y, -p[1]], K = [-655.9, -150.9], L = [-664.6, -145.4], R = [-651.0, -141.6];
    const [a, b, c, d, e] = O.map((p) => W(p, eY)), kk = W(K, rY), l = W(L, rY), r = W(R, rY);
    const slope = (pts, k) => { const [p, q] = pts, ux = q[0] - p[0], uz = q[2] - p[2], U = Math.hypot(ux, uz), t = [ux / U, uz / U]; fan(T, pts, tile, k, pts.map((s) => { const dx = s[0] - p[0], dz = s[2] - p[2], along = dx * t[0] + dz * t[1]; return [along / 2.4, Math.hypot(dx - along * t[0], dz - along * t[1], s[1] - p[1]) / 2.4]; })); };
    slope([a, b, kk, l], 1); slope([b, c, kk], 1); slope([c, d, r, kk], 0.97); slope([d, e, r], 0.9); fan(T, [e, l, kk], tile, 0.86, [[0, 0], [3, 3], [5, 3]]); fan(T, [e, kk, r], tile, 0.88, [[0, 0], [4, 3], [6, 3]]); slope([e, a, l], 0.92);
    for (const [p, q] of [[l, kk], [kk, r], [a, l], [b, kk], [c, kk], [d, r], [e, r], [e, l]]) rod(Q, [p[0], p[1] + 0.05, p[2]], [q[0], q[1] + 0.05, q[2]], 0.12, 0.12, blue2, { seg: 5 });
    for (let i = 0; i < 5; i++) { const p = O[i], q = O[(i + 1) % 5], G = E(p, q), v = V[i], w = V[(i + 1) % 5]; G.G.box(Q, 0, G.w, eY - 0.2, eY + 0.03, -0.1, 0.03, blue, 'fblrtd', 0); fan(Q, [W(p, eY - 0.18), W(v, eY - 0.18), W(w, eY - 0.18), W(q, eY - 0.18)], shade(white, 0.8)); }
    // 東面屋頂中間的小山牆
    const m0 = E(V[2], V[3]), g = m0.G, mc = m0.w * 0.515; fan(Q, [g.p(mc - 3.4, eY + 0.02, 0.8), g.p(mc + 3.4, eY + 0.02, 0.8), g.p(mc + 2.6, eY + 0.75, 0.55), g.p(mc - 2.6, eY + 0.75, 0.55)], shade(blue, 1.05)); for (const s of [-1, 1]) { const q = [g.p(mc + s * 3.4, eY + 0.02, 0.8), g.p(mc + s * 3.4, eY + 0.05, -0.2), g.p(mc + s * 2.6, eY + 0.75, 0.55)]; fan(Q, s > 0 ? q : q.reverse(), blue2); } fan(Q, [g.p(mc - 2.6, eY + 0.75, 0.55), g.p(mc + 2.6, eY + 0.75, 0.55), g.p(mc + 2.4, eY + 0.95, -1.3), g.p(mc - 2.4, eY + 0.95, -1.3)], blue2);
    rod(Q, g.p(mc + 0.6, eY, -0.9), g.p(mc + 0.6, eY + 5.2, -0.9), 0.1, 0.1, deep, { seg: 6 }); rod(n, [K[0] - 2, rY, -K[1]], [K[0] - 2, rY + 6.5, -K[1]], 0.04, 0.03, C('#8a3a34'), { seg: 4 }); }
  site.solidPoly(V);
}
