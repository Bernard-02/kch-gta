// Kuching Waterfront Management Office（Main Bazaar 靠河、Sarawak Steamship 倉庫東邊）：八角形平房。
// 深灰金屬八坡屋頂、一條一條的立縫，中央一座八角形的百葉通氣小樓；白牆、深色大方窗；外圍一圈灰藍細柱（水泥礎），走廊走得進去。
// 朝馬路那一面的簷下是白底長招牌 KUCHING WATERFRONT MANAGEMENT OFFICE（真的那塊上面的標誌不放）。
// 參考：/home/claude/refs/landmarks/steamship_sv6.jpg（驗收角度）、sv1、sat
//
// 平面：直接用外框的八個頂點（資料座標）往中心縮——K(i, k) = 中心 +（頂點 i − 中心）× k。每一圈都是同一個形狀縮放，屋頂的八片才會是平的。
import { C, LIME, paint, shade, wall, panel, fan, rod, Frame } from '../lmkit.js';

const V = [[-377.9, -6.2], [-370.1, -11.8], [-361.2, -9.7], [-356.5, -3.7], [-357.1, 4.6], [-364.5, 10.5], [-373.1, 10.1], [-378.9, 2.2]]; // 逆時針（從上面看）；0→1 是朝馬路的那一面
const CX = -367.4, CY = -0.5;

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), GL = site.K('glass'), S = site.K('lsign'), FL = site.K('floor'), n = site.N('prop'), np = site.N('lwall');
  const u0 = [P, np].map((B) => B.u.length);
  const white = LIME, roof = paint('#454d57', 1.1), seam = paint('#5c656e', 1.12), steel = paint('#8a99a3', 1.25), beam = paint('#7f9196', 1.15), louv = C('#c4c8c8'), cream = paint('#d8d2a8', 1.2), dark = C('#20262b'), frame = C('#7c8488'), conc = paint('#a5a39b', 1.2), soff = paint('#d6d6d0', 1.2), glassC = C('#3a444b');
  const YE = 3.75, YB = 3.12, FL0 = 0.14, KE = 0.95, KP = 0.885, KW = 0.715, KC = 0.175, YC = 6.25, YL = 7.0, YT = 7.55, YW = 3.45; // 簷高、樑底、簷／柱／牆／小樓的縮放、小樓底、百葉頂、尖

  const M = V.length, K = (i, k, y) => { const v = V[(i + M) % M]; return [CX + (v[0] - CX) * k, y, -(CY + (v[1] - CY) * k)]; }; // 世界座標
  const edge = (i, k) => { const a = K(i, k, 0), b = K(i + 1, k, 0), w = Math.hypot(b[0] - a[0], b[2] - a[2]), tx = (b[0] - a[0]) / w, tz = (b[2] - a[2]) / w; return { w, G: new Frame(a[0], a[2], tx, tz, -tz, tx) }; };
  const ring = (B, k0, y0, k1, y1, col, k = 1) => { for (let i = 0; i < M; i++) fan(B, [K(i, k0, y0), K(i + 1, k0, y0), K(i + 1, k1, y1), K(i, k1, y1)], col, k); }; // 從外面（上面）看得到的一圈
  const under = (B, k0, k1, y, col, k = 0.62) => { for (let i = 0; i < M; i++) fan(B, [K(i, k1, y), K(i + 1, k1, y), K(i + 1, k0, y), K(i, k0, y)], col, k); };  // 朝下的一圈（k0 外、k1 內）

  // ================================================================ 屋頂
  const yAt = (k) => YE + (YC - YE) * (KE - k) / (KE - KC);
  ring(P, KE, YE - 0.2, KE, YE, paint('#4b5156', 1.1)); under(P, KE, KP + 0.012, YE - 0.2, soff, 0.5);
  for (let i = 0; i < M; i++) { // 脊上的壓條、屋面的立縫（跟屋簷垂直，碰到脊就停）
    rod(np, K(i, KE, YE + 0.03), K(i, KC, YC + 0.03), 0.055, 0.045, paint('#5c6368', 1.1), { seg: 4 });
    const a = edge(i, KE), t = edge(i, KC), o = [t.G.ax - a.G.ax, t.G.az - a.G.az], x0 = o[0] * a.G.tx + o[1] * a.G.tz, run = -(o[0] * a.G.nx + o[1] * a.G.nz), m = Math.round(a.w / 0.95);
    const lim = (x) => (x < x0 ? x / x0 : x > x0 + t.w ? (a.w - x) / (a.w - x0 - t.w) : 1), p = (x, s, u = 0) => a.G.p(x, YE + (YC - YE) * s + u, -run * s), xs = [...Array.from({ length: m + 1 }, (_, j) => a.w * j / m), x0, x0 + t.w].sort((q, r) => q - r);
    for (let j = 0; j < xs.length - 1; j++) { // 一條一條的鐵皮，深淺不一（曬黑、長霉的痕跡）
      const l = xs[j], r = xs[j + 1], h = Math.sin(i * 41.3 + j * 78.2) * 9341.7, k = 0.86 + 0.26 * (h - Math.floor(h)); if (r - l < 0.02) continue;
      const q = [p(l, 0), p(r, 0)]; if (lim(r) > 1e-3) q.push(p(r, lim(r))); if (lim(l) > 1e-3) q.push(p(l, lim(l))); fan(P, q, roof, q.length < 4 ? k : [k * 0.9, k * 0.9, k * 1.06, k * 1.06]);
    }
    for (let j = 1; j < m; j++) { const x = a.w * j / m, f = lim(x) * 0.995; fan(np, [p(x - 0.026, 0, 0.022), p(x + 0.026, 0, 0.022), p(x + 0.026, f, 0.022), p(x - 0.026, f, 0.022)], seam); }
  }
  // 中央的通氣小樓
  for (let i = 0; i < M; i++) {
    const { w, G } = edge(i, KC * 0.94); panel(Q, G, 0, w, YC - 0.12, YL, 0, null, C('#5a5f61'));
    panel(P, G, 0, w, YC - 0.12, YC + 0.1, 0.03, null, paint('#8d8f8a', 1.1));
    for (let j = 0; j < 6; j++) { const y = YC + 0.12 + j * 0.105; fan(n, [G.p(0.05, y, 0.07), G.p(w - 0.05, y, 0.07), G.p(w - 0.05, y + 0.08, 0.02), G.p(0.05, y + 0.08, 0.02)], louv); }
    G.box(np, -0.05, 0.05, YC - 0.05, YL, -0.02, 0.075, cream, 'flr');
  }
  const KT = KC * 1.24; ring(P, KT, YL, KT, YL + 0.13, cream); under(P, KT, KC * 0.9, YL, soff, 0.55); ring(P, KT, YL + 0.13, 0.012, YT, roof, 0.94);

  // ================================================================ 柱、樑、簷下
  for (let i = 0; i < M; i++) {
    const { w, G } = edge(i, KP), { w: we, G: Ge } = edge(i, KE);
    G.box(P, 0, w, YB, YB + 0.18, -0.07, 0.07, beam, 'fbd', 3); panel(P, G, 0, w, YB + 0.18, YE - 0.2, 0.02, null, paint('#474e52', 1.1)); // 樑、上面深色的一條
    const [x, , z] = K(i, KP, 0), T = new Frame(x, z, G.tx, G.tz, G.nx, G.nz);
    T.box(P, -0.075, 0.075, 0.62, YB, -0.075, 0.075, steel, 'fblr', 3); T.box(P, -0.2, 0.2, -0.3, 0.55, -0.2, 0.2, conc, 'fblrt', 3); T.box(np, -0.12, 0.12, 0.55, 0.72, -0.12, 0.12, steel, 'fblrt', 3); // 鋼柱、水泥礎、鑄鐵座
    kit.world.addCircle(x, z, 0.26);
    const q = K(i, KE * 0.992, 0), R = new Frame(q[0], q[2], G.tx, G.tz, G.nx, G.nz); R.box(n, -0.028, 0.028, FL0, YE - 0.2, -0.028, 0.028, C('#2e3336'), 'fblr', 0); // 屋簷角上的雨水管
    if (i !== 0) { const c = w / 2; G.box(P, c - 0.06, c + 0.06, FL0, YB, -0.06, 0.06, steel, 'fblr', 3); G.box(P, c - 0.15, c + 0.15, FL0, 0.45, -0.15, 0.15, conc, 'fblrt', 3); const p = G.p(c, 0, 0); kit.world.addCircle(p[0], p[2], 0.2); } // 每一邊中間再一根
    for (const s of [0.28, w - 0.28]) for (const d of [-1]) rod(np, G.p(s < 1 ? 0.05 : w - 0.05, YB - 0.42, 0), G.p(s < 1 ? 0.5 : w - 0.5, YB, 0), 0.03, 0.03, steel, { seg: 4 });
  }
  // 天花（走廊）
  under(P, KP - 0.004, KW - 0.01, YW, soff, 0.74); for (let i = 0; i < M; i++) { const { w, G } = edge(i, KP - 0.004); panel(P, new Frame(G.ax + G.tx * w, G.az + G.tz * w, -G.tx, -G.tz, -G.nx, -G.nz), 0, w, YB + 0.18, YW, 0, null, soff, 0.7); }

  // ================================================================ 白牆：大方窗、門
  // 每一面：[左, 右, 下, 上, 幾格, 種類]，左右是占那一面的比例。種類 w 窗、d 玻璃門、g 鐵捲門
  const W = [
    [[0.13, 0.49, 0.95, 2.75, 3, 'w'], [0.63, 0.87, 0.95, 2.75, 2, 'w']], [[0.1, 0.42, FL0, 2.72, 2, 'd'], [0.5, 0.9, 0.95, 2.75, 2, 'w']],
    [[0.2, 0.8, 0.95, 2.75, 3, 'w']], [[0.15, 0.42, 0.95, 2.75, 2, 'w'], [0.58, 0.85, 0.95, 2.75, 2, 'w']], [[0.3, 0.7, FL0, 2.72, 3, 'd']],
    [[0.15, 0.85, 0.95, 2.75, 4, 'w']], [[0.2, 0.48, 0.95, 2.75, 2, 'w'], [0.62, 0.84, FL0, 2.6, 1, 'g']], [[0.28, 0.62, FL0, 2.72, 1, 'g']],
  ];
  W.forEach((list, i) => {
    const { w, G } = edge(i, KW), hs = list.map(([a, b, y0, y1, c, t]) => ({ x0: a * w, x1: b * w, y0, y1, c, t }));
    wall(P, G, 0, w, -1.2, YW, hs, white, { depth: 0.14 });
    for (const h of hs) {
      const z = -0.13, hh = h.y1 - h.y0;
      if (h.t === 'g') { panel(Q, G, h.x0, h.x1, h.y0, h.y1, z, null, C('#8d9497')); for (let y = h.y0 + 0.1; y < h.y1; y += 0.16) panel(n, G, h.x0, h.x1, y, y + 0.035, z + 0.015, null, C('#5d6467')); for (let j = 0; j <= 3; j++) { const x = h.x0 + (h.x1 - h.x0) * j / 3; G.box(n, Math.max(h.x0, x - 0.03), Math.min(h.x1, x + 0.03), h.y0, h.y1, z, z + 0.05, frame, 'flr', 0); } continue; }
      panel(GL, G, h.x0, h.x1, h.y0, h.y1, z, null, glassC, [1.25, 1.25, 0.75, 0.75]);
      const tr = h.t === 'w' ? h.y0 + hh * 0.7 : h.y0 + 2.05; // 上面一條氣窗
      for (let j = 0; j <= h.c; j++) { const x = h.x0 + (h.x1 - h.x0) * j / h.c; G.box(j % h.c ? n : Q, Math.max(h.x0, x - 0.03), Math.min(h.x1, x + 0.03), h.y0, h.y1, z, z + 0.05, frame, 'flr', 0); }
      G.box(Q, h.x0, h.x1, h.y1 - 0.05, h.y1, z, z + 0.055, frame, 'fd', 0); G.box(Q, h.x0, h.x1, h.y0, h.y0 + 0.05, z, z + 0.055, frame, 'ft', 0); G.box(n, h.x0, h.x1, tr - 0.025, tr + 0.025, z, z + 0.045, frame, 'ftd', 0);
      if (h.t === 'w') G.box(P, h.x0 - 0.06, h.x1 + 0.06, h.y0 - 0.07, h.y0, 0, 0.07, white, 'flrtd'); else for (let j = 1; j < h.c; j++) { const x = h.x0 + (h.x1 - h.x0) * j / h.c; for (const s of [-0.1, 0.08]) G.box(n, x + s, x + s + 0.025, 0.95, 1.35, z + 0.05, z + 0.09, C('#c9cdd0'), 'flr', 0); }
    }
    let a = 0; for (const h of [...hs.filter((q) => q.t !== 'w'), { x0: w, x1: w }]) { if (h.x0 > a) G.box(np, a, h.x0, FL0, 0.32, 0, 0.03, paint('#9aa0a3', 1.2), 'ft'); a = h.x1; } // 踢腳
    const p = [G.p(0, 0, 0), G.p(w, 0, 0)]; kit.world.addSeg(p[0][0], p[0][2], p[1][0], p[1][2], true);
  });
  { // 朝馬路那一面牆上的小東西：冷氣、電錶箱
    const { w, G } = edge(0, KW); for (const x of [w * 0.56, w * 0.05]) { G.box(n, x - 0.4, x + 0.4, 2.55, 3.1, 0.02, 0.34, C('#c8cac5'), 'flrtd', 0); panel(n, G, x - 0.24, x + 0.24, 2.6, 3.05, 0.352, null, C('#5c6163')); }
    G.box(n, w * 0.03, w * 0.03 + 0.24, 1.5, 1.95, 0.0, 0.12, C('#a9aaa0'), 'flrt', 0); G.box(n, w * 0.03 + 0.32, w * 0.03 + 0.55, 1.42, 1.72, 0.0, 0.1, C('#d3d3cc'), 'flrt', 0); rod(n, G.p(w * 0.03 + 0.12, 1.95, 0.05), G.p(w * 0.03 + 0.12, 2.6, 0.05), 0.02, 0.02, C('#8d8f8c'), { seg: 4 });
  }

  // ================================================================ 招牌（只有名字）
  {
    const { w, G } = edge(0, KP + 0.03), x0 = 0.32, x1 = w - 0.32, sw = x1 - x0, sh = 0.46, y = YB + 0.08;
    const uv = kit.art(700, Math.round(700 * sh / sw), (g, a, b) => { g.fillStyle = '#eef0f2'; g.fillRect(0, 0, a, b); g.fillStyle = '#1f2b4a'; g.textAlign = 'center'; g.textBaseline = 'middle'; let s = b * 0.62; for (; s > 8; s -= 0.5) { g.font = `700 ${s}px Georgia, "Times New Roman", "Noto Serif", serif`; if (g.measureText('KUCHING WATERFRONT MANAGEMENT OFFICE').width < a * 0.82) break; } g.fillText('KUCHING WATERFRONT MANAGEMENT OFFICE', a / 2, b * 0.54); });
    panel(S, G, x0, x1, y, y + sh, 0.05, uv, { r: 1.72, g: 1.73, b: 1.76 }); G.box(P, x0 - 0.03, x1 + 0.03, y - 0.03, y + sh + 0.03, -0.03, 0.04, white, 'fblrtd');
  }

  // ================================================================ 地板（0.14）、台邊
  for (let i = 0; i < M; i++) {
    const uv = (p) => [p[0] / 2.4, p[2] / 2.4], a = K(i, KE, FL0), b = K(i + 1, KE, FL0), c = K(i + 1, KW, FL0), d = K(i, KW, FL0);
    fan(FL, [a, b, c, d], C('#93a09c'), 1, [a, b, c, d].map(uv)); fan(P, [K(i, KE, -0.4), K(i + 1, KE, -0.4), b, a], conc, 0.92);
    if (kit.world.addArcade) kit.world.addArcade([a, b, c, d].map((p) => [p[0], p[2]]), (kit.baseY || 0) + FL0);
  }
  { const { w, G } = edge(1, KW + 0.02); G.box(n, w * 0.52, w * 0.88, 0.52, 0.58, 0.25, 0.65, C('#39393a'), 'fblrtd', 0); G.box(n, w * 0.52, w * 0.88, 0.62, 0.98, 0.2, 0.24, C('#39393a'), 'fbt', 0); for (const x of [w * 0.55, w * 0.85]) G.box(n, x - 0.03, x + 0.03, FL0, 0.55, 0.28, 0.62, C('#39393a'), 'fblr', 0); } // 門邊的長椅

  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
