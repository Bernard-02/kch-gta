// Grand Margherita Hotel（Jalan Tunku Abdul Rahman，Sarawak Plaza 旁邊）：白色的老牌河邊飯店。
// 西翼靠馬路：一整片白色素牆的裙樓，上面客房一欄深灰、一欄白，窗下是顏色相反的梯形窗台盒；最左端是鏤空的方框。
// 右邊接一疊白色陽台、高起來的白塔（GRAND MARGHERITA 小字）、中翼的素白端牆（也有字），前面是伸到車道上的大平板門廊。
// 東邊那一長條是更高的後翼（一層層的窗、白色腰板、深色百葉），東端是圓弧；靠河的背面圍出一個有泳池和玻璃棚的庭院。
// 參考：/home/claude/refs/landmarks/grand_margherita_user.png、grand_margherita_sat.jpg、sarawak_plaza_user.png
// 平面直接用資料座標 [東, 北] 寫（q() 轉成場地的局部座標），對著外框和衛星圖比較不會搞混。
import { C, WHITE, paint, shade, wall, panel, fan, sheet, box, cyl, coneRoof, hipRoof, shutters, curtainUV, Frame } from '../lmkit.js';
const THREE = window.THREE;

// 直線筆畫的字母：[寬, [一筆的點…]]，格子高 1（做法跟 riverbank.js 一樣，多了 G、D 和襯線）
const arc = (cx, cy, rx, ry, a0, a1, m) => Array.from({ length: m + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / m) * Math.PI / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
const bowl = (cy, ry) => [[0.12, cy + ry], ...arc(0.3, cy, 0.22, ry, 90, -90, 4), [0.12, cy - ry]];
const GLYPH = {
  A: [0.78, [[[0.04, 0], [0.36, 1], [0.68, 0]], [[0.16, 0.32], [0.56, 0.32]]]], D: [0.82, [[[0.12, 0], [0.12, 1]], [[0.12, 0.95], ...arc(0.32, 0.5, 0.36, 0.45, 90, -90, 6), [0.12, 0.05]]]],
  E: [0.64, [[[0.12, 0], [0.12, 1]], [[0.12, 0.95], [0.54, 0.95]], [[0.12, 0.52], [0.46, 0.52]], [[0.12, 0.05], [0.56, 0.05]]]], G: [0.86, [[...arc(0.42, 0.5, 0.35, 0.45, 48, 325, 9), [0.7, 0.42]], [[0.5, 0.44], [0.8, 0.44]]]],
  H: [0.82, [[[0.12, 0], [0.12, 1]], [[0.66, 0], [0.66, 1]], [[0.12, 0.52], [0.66, 0.52]]]], I: [0.36, [[[0.16, 0], [0.16, 1]]]], L: [0.6, [[[0.12, 0], [0.12, 1]], [[0.12, 0.05], [0.54, 0.05]]]],
  M: [0.98, [[[0.12, 0], [0.12, 1], [0.46, 0.16], [0.8, 1], [0.8, 0]]]], N: [0.84, [[[0.12, 0], [0.12, 1], [0.68, 0], [0.68, 1]]]], O: [0.86, [arc(0.4, 0.5, 0.34, 0.45, 0, 360, 10)]],
  R: [0.74, [[[0.12, 0], [0.12, 1]], bowl(0.72, 0.23), [[0.32, 0.5], [0.66, 0]]]], T: [0.7, [[[0.34, 0], [0.34, 1]], [[0.04, 0.95], [0.64, 0.95]]]], ' ': [0.4, []],
};

export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), GL = site.K('glass'), CU = site.K('curtain'), A = site.K('awn'), Q = site.K('prop'), S = site.K('lsign'), FL = site.K('floor'), T = site.K('tile'), LV = site.K('parts');
  const np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大：等於素面的油漆牆（不然整片白牆會像大理石）
  const white = paint('#f4f5f7'), grey = paint('#646961', 1.75), soff = shade(white, 0.8), dark = C('#23292c'), mull = C('#c9cecd'), roofC = C('#b4b5b2'), roofD = C('#8d8f8d'), rib = C('#80847a'), metal = C('#5d5753'), bronze = C('#8a5a4e');

  // ---- 高度（從街景那張照片量出來的）
  const PT = 6.9, PD = 6.2, WT = 23.5, WB = 21.2, FH = 3.15, WH = 1.55, MT = 26, TT = 27.6, ET = 33.6, YB = -1;
  const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---- 小工具
  const q = (e, m) => { const dx = e - F.ax, dz = -m - F.az; return [dx * F.tx + dz * F.tz, dx * F.nx + dz * F.nz]; };
  const axis = (o, e) => { const l = Math.hypot(e[0] - o[0], e[1] - o[1]), ux = (e[0] - o[0]) / l, uy = (e[1] - o[1]) / l; return (s, d) => q(o[0] + ux * s - uy * d, o[1] + uy * s + ux * d); }; // 沿著 o → e 走 s 公尺、往裡 d 公尺
  const edge = (a, b) => { // 兩點之間的一道牆（從外面看左 → 右，法線朝外）
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, nx = -tz, nz = tx, p = F.p(a[0], 0, a[1]);
    return { w, a, b, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  const cross = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / (r[0] * s[1] - r[1] * s[0]); return [a[0] + r[0] * t, a[1] + r[1] * t]; }; // 兩條線的交點
  const area = (p) => p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0);
  const flat = (B, poly, y, col, k = 1, down = false) => { // 任意多邊形的水平面（預設朝上）；y 可以是每個點自己的高度
    const Y = (i) => (Array.isArray(y) ? y[i] : y);
    for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) {
      const g = area(t.map((i) => poly[i])) > 0, o = g !== down ? [t[0], t[2], t[1]] : t;
      fan(B, o.map((i) => F.p(poly[i][0], Y(i), poly[i][1])), col, k, o.map((i) => [poly[i][0] / 3, poly[i][1] / 3]));
    }
  };
  const inset = (poly, d) => poly.map((p, i) => {
    const a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length], u = (s, e) => { const l = Math.hypot(e[0] - s[0], e[1] - s[1]); return [(e[0] - s[0]) / l, (e[1] - s[1]) / l]; };
    const t = u(a, p), v = u(p, b), n0 = [-t[1], t[0]], n1 = [-v[1], v[0]], k = 1 + n0[0] * n1[0] + n0[1] * n1[1];
    return [p[0] - (n0[0] + n1[0]) / k * d, p[1] - (n0[1] + n1[1]) / k * d];
  });
  const plain = (G, x0, x1, y0, y1, col = white, z = 0, k = 1, B = P) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  // 平屋頂＋女兒牆（壓頂、朝裡的那一面）
  const roof = (poly, deck, top, col = roofC, t = 0.35, skip = () => false) => {
    const r = inset(poly, t);
    flat(A, r, deck, col);
    poly.forEach((a, i) => {
      if (skip(i)) return;
      const j = (i + 1) % poly.length, b = poly[j], c = r[j], d = r[i], e = edge(c, d);
      fan(P, [F.p(a[0], top, a[1]), F.p(b[0], top, b[1]), F.p(c[0], top, c[1]), F.p(d[0], top, d[1])], white, 1);
      plain(e.G, 0, e.w, deck, top, white, 0, 0.85);
    });
  };

  // ---- 窗的貼圖：一格圖裡畫好四種兩片窗、兩種三片窗（白框、淺色窗簾）和門口的小牌子
  const CW = [96, 96, 96, 96, 112, 112, 84], CX = CW.map((_, i) => CW.slice(0, i).reduce((s, v) => s + v, 0)), AW = CX[6] + CW[6], AH = 84;
  const art = kit.art(AW, AH, (g) => {
    const cur = { a: ['#b7c3c1', '#93a2a0'], b: ['#f1f3f2', '#d8dddc'], c: ['#9dabaa', '#7b8b89'] };
    const pane = (x, w, k, part) => { // 一片玻璃：深色底，拉上的窗簾有直的摺子
      g.fillStyle = '#2b3538'; g.fillRect(x, 6, w, AH - 12);
      if (k) { const [hi, lo] = cur[k], x0 = part < 0 ? x + w * (1 + part) : x, ww = w * Math.abs(part); g.fillStyle = hi; g.fillRect(x0, 6, ww, AH - 12); g.fillStyle = lo; for (let i = 1; i < ww - 2; i += 6) g.fillRect(x0 + i, 6, 2.4, AH - 12); }
      const gl = g.createLinearGradient(0, 6, 0, AH); gl.addColorStop(0, 'rgba(24,34,38,0.55)'); gl.addColorStop(0.25, 'rgba(60,80,88,0.18)'); gl.addColorStop(1, 'rgba(150,175,185,0.12)'); g.fillStyle = gl; g.fillRect(x, 6, w, AH - 12);
    };
    const win = (i, ps) => { const x = CX[i], w = CW[i], m = ps.length, pw = (w - 10 - (m - 1) * 4) / m; g.fillStyle = '#eceeed'; g.fillRect(x, 0, w, AH); ps.forEach(([k, part], j) => pane(x + 5 + j * (pw + 4), pw, k, part)); };
    win(0, [['a', 1], ['a', 1]]); win(1, [['b', 1], ['b', 1]]); win(2, [['a', 0.35], ['c', 1]]); win(3, [['c', 1], ['a', -0.8]]);
    win(4, [['a', 1], ['c', 1], ['a', 1]]); win(5, [['c', 1], ['a', -0.4], ['c', 1]]);
    const x = CX[6], w = CW[6]; g.fillStyle = '#e9e8e5'; g.fillRect(x, 0, w, AH); g.fillStyle = '#5b5350'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '600 13px Georgia, "Times New Roman", "Noto Serif", serif'; ['GRAND', 'MARGHERITA', 'HOTEL'].forEach((t, i) => g.fillText(t, x + w / 2, 27 + i * 16, w - 8));
  });
  const cell = (i) => { const f = (v) => art[0] + (art[2] - art[0]) * v / AW; return [f(CX[i] + 1), art[1], f(CX[i] + CW[i] - 1), art[3]]; };
  const pick = (i, j) => { const r = rnd(i * 3 + 1, j + 2); return r < 0.45 ? 0 : r < 0.72 ? 1 : r < 0.88 ? 2 : 3; };

  // 字：直的筆畫頭尾自動加襯線；大寫 = 比較大的字頭，小寫 = 小型大寫。正面永遠畫、厚度只在近處畫
  const word = (G, text, x0, y, h, z, col, right = false) => {
    const sz = (c) => (c >= 'A' && c <= 'Z' ? 1.26 : 1) * h, W = [...text].reduce((s, c) => s + (GLYPH[c.toUpperCase()][0] + 0.06) * sz(c), 0);
    let x = right ? x0 - W : x0;
    for (const ch of text) {
      const H = sz(ch), g = GLYPH[ch.toUpperCase()];
      for (const ln of g[1]) for (let i = 0; i < ln.length - 1; i++) {
        const p = [x + ln[i][0] * H, y + ln[i][1] * H], r = [x + ln[i + 1][0] * H, y + ln[i + 1][1] * H], l = Math.hypot(r[0] - p[0], r[1] - p[1]), ux = (r[0] - p[0]) / l, uy = (r[1] - p[1]) / l, t = (Math.abs(uy) > 0.6 ? 0.058 : 0.036) * H, e = ln.length > 3 ? 0.02 : 0;
        const R = (c, s, d, zz) => G.p(c[0] - uy * t * s + ux * d, c[1] + ux * t * s + uy * d, zz);
        fan(Q, [R(p, -1, -e, z), R(r, -1, e, z), R(r, 1, e, z), R(p, 1, -e, z)], col);
        fan(n, [R(p, -1, -e, z - 0.1), R(r, -1, e, z - 0.1), R(r, -1, e, z), R(p, -1, -e, z)], col, 0.5);
        if (Math.abs(uy) > 0.85) for (const c of [ln[i], ln[i + 1]]) if (c[1] === 0 || c[1] === 1) { const cx = x + c[0] * H, cy = y + c[1] * H, b = c[1] ? cy - 0.06 * H : cy; panel(Q, G, cx - 0.14 * H, cx + 0.14 * H, b, b + 0.06 * H, z + 0.004, null, col); }
      }
      x += (g[0] + 0.06) * H;
    }
    return W;
  };

  // ---- 梯形窗台盒：貼牆那一圈寬、往外收窄，正面微微往下傾
  const sill = (G, cx, y, z, col) => {
    const b = 1.5, t = 1.0, m = 0.83, V = (x, yy, zz) => G.p(cx + x, yy, z + zz);
    const bl = [V(-b, y - 0.1, 0.02), V(-b, y - 0.95, 0.02)], br = [V(b, y - 0.1, 0.02), V(b, y - 0.95, 0.02)], tl = V(-t, y, 0.72), tr = V(t, y, 0.72), ml = V(-m, y - 0.8, 0.6), mr = V(m, y - 0.8, 0.6);
    fan(np, [ml, mr, tr, tl], col, 1.04); fan(np, [bl[1], ml, tl, bl[0]], col, 0.8); fan(np, [mr, br[1], br[0], tr], col, 0.86);
    fan(np, [tl, tr, br[0], bl[0]], col, 1); fan(np, [bl[1], br[1], mr, ml], col, 0.5);
  };
  // 一欄一欄的客房立面：深灰、白交替，每欄退在白色直條後面。tops：每一排窗頂的高度（由上到下）；y0..y1 直欄的範圍；first = 0 最左邊是深灰
  const bays = (G, x0, N, bw, tops, y0, y1, first, nb) => {
    const Z = -0.35, hw = 1.02;
    for (let i = 0; i < N; i++) {
      const a = x0 + i * bw, cx = a + bw / 2, dk = (i + first) % 2 === 0, col = dk ? grey : white, xa = a + 0.17, xb = a + bw - 0.17;
      tops.forEach((t, j) => {
        const hi = j ? tops[j - 1] - (FH - 0.45) : y1, lo = j === tops.length - 1 ? y0 : t - (FH - 0.45), h = { x0: cx - hw, x1: cx + hw, y0: t - WH, y1: t };
        wall(P, G, xa, xb, lo, hi, [h], col, { z: Z, depth: 0.17, kr: 0.8 });
        panel(S, G, h.x0, h.x1, h.y0, h.y1, Z - 0.15, cell(pick(i, j)), WHITE);
        if (j < nb) sill(G, cx, t - WH - 0.07, Z, dk ? white : grey);
      });
      if (i) G.box(P, a - 0.17, a + 0.17, y0, y1, Z, 0, white, 'flr');
    }
    G.box(P, x0, x0 + 0.17, y0, y1, Z, 0, white, 'fr'); G.box(P, x0 + N * bw - 0.17, x0 + N * bw, y0, y1, Z, 0, white, 'fl');
    fan(P, [G.p(x0, y1, Z), G.p(x0 + N * bw, y1, Z), G.p(x0 + N * bw, y1, 0), G.p(x0, y1, 0)], white, 0.5);
  };
  // 背面：素白牆，一格一格凹進去的窗
  const rear = (G, w, y0, y1, bay, tops, m = 1) => {
    const N = Math.max(1, Math.round((w - m * 2) / bay)), s = (w - m * 2) / N;
    tops.forEach((t, j) => {
      const hi = j ? tops[j - 1] - (FH - 0.45) : y1, lo = j === tops.length - 1 ? y0 : t - (FH - 0.45), hs = Array.from({ length: N }, (_, i) => ({ x0: m + s * (i + 0.5) - 1.02, x1: m + s * (i + 0.5) + 1.02, y0: t - WH, y1: t }));
      wall(P, G, 0, w, lo, hi, hs, white, { depth: 0.2 }); hs.forEach((h, i) => panel(S, G, h.x0, h.x1, h.y0, h.y1, -0.18, cell(pick(i + 9, j)), WHITE));
    });
  };

  // ================================================================ 平面
  const v = [[330.7, -138.4], [359.9, -171], [377.2, -176.4], [404.1, -167.5], [406.5, -172.2], [421.3, -175.7], [479.3, -158.2], [482.9, -148.5], [478.1, -137.8], [471, -131.9], [461.4, -133.7], [454.2, -133.1], [433.9, -137.2], [430.4, -130.1], [414.2, -135.5],
    [411, -147], [400, -150], [376.2, -157.4], [361.7, -138.4], [349.8, -126.6]];
  const pod = inset(v.map((p) => q(...p)), 0.5), W = axis(v[0], v[1]), M = axis(v[2], v[3]), E3 = axis(v[1], v[2]), R = axis([415, -163.8], [473, -146.3]);

  // ================================================================ 裙樓
  const EW = edge(pod[1], pod[2]), OP = [3.0, 15.4, 4.45], GD = 2.3; // 正門那一道牆：開口 x0、x1、高，玻璃退多深
  pod.forEach((a, i) => {
    const b = pod[(i + 1) % pod.length], { G, w } = edge(a, b);
    if (i === 0) { // 靠馬路的一整片白牆：一個小洞口、樓梯的矮牆、一個小雨遮、一個通風口
      const h = { x0: 10.8, x1: 11.9, y0: 1.95, y1: 3.6 }, vt = { x0: 1.6, x1: 2.3, y0: 0.5, y1: 1.05 };
      wall(P, G, 0, w, YB, PT, [vt, h], white, { depth: 0.45 }); for (const [o, c] of [[h, dark], [vt, C('#6b4436')]]) panel(Q, G, o.x0, o.x1, o.y0, o.y1, -0.43, null, c);
      const L = [[9.3, YB], [17.4, YB], [17.4, 0.75], [15.1, 1.95], [9.3, 1.95]], z = 0.42; fan(P, L.map(([x, y]) => G.p(x, y, z)), white, 0.94, L.map(([x, y]) => [x / 3, y / 3]));
      G.box(P, 9.3, 15.1, 1.9, 1.95, 0, z, white, 't'); G.box(P, 9.3, 17.4, YB, 0.75, 0, z, white, 'r'); fan(P, [G.p(9.3, YB, 0), G.p(9.3, YB, z), G.p(9.3, 1.95, z), G.p(9.3, 1.95, 0)], white, 0.9); fan(P, [G.p(15.1, 1.95, z), G.p(17.4, 0.75, z), G.p(17.4, 0.75, 0), G.p(15.1, 1.95, 0)], white, 0.8);
      G.box(P, 26.2, 27.5, 4.2, 4.85, 0, 0.42, white, 'flrtd');
    } else if (i === 1) { // 正門
      wall(P, G, 0, w, YB, PT, [{ x0: OP[0], x1: OP[1], y0: 0.13, y1: OP[2] }], white, { depth: GD, kr: 0.72 });
    } else if (i >= 15 && i <= 17) { // 庭院那三面：一排落地窗
      const N = Math.max(1, Math.round(w / 4.4)), s = w / N, hs = Array.from({ length: N }, (_, k) => ({ x0: s * k + 0.5, x1: s * (k + 1) - 0.5, y0: 0.35, y1: 3.4 }));
      wall(P, G, 0, w, YB, PT, hs, white, { depth: 0.35 }); for (const o of hs) panel(CU, G, o.x0, o.x1, o.y0, o.y1, -0.33, curtainUV(0, 3, 0, 3.6, 1.5, 3.6), C('#54666a'));
    } else if (i === 5) plain(G, 0, w, YB, PT); // 緊貼 Sarawak Plaza 的那一道
    else { // 其他：下層深色的窗或車道口，中間一道線
      const N = Math.max(1, Math.round(w / 5.2)), s = w / N, hs = w > 5 ? Array.from({ length: N }, (_, k) => ({ x0: s * k + 0.9, x1: s * (k + 1) - 0.9, y0: 4.3, y1: 5.9 })) : [];
      wall(P, G, 0, w, YB, PT, hs, white, { depth: 0.3 }); for (const o of hs) { panel(GL, G, o.x0, o.x1, o.y0, o.y1, -0.28, null, dark); G.box(n, (o.x0 + o.x1) / 2 - 0.04, (o.x0 + o.x1) / 2 + 0.04, o.y0, o.y1, -0.28, -0.2, mull, 'f', 0); }
      if (w > 5) G.box(P, 0, w, 3.5, 3.8, 0, 0.16, white, 'ftd');
    }
    if (i !== 1) site.seg(a[0], a[1], b[0], b[1]);
  });
  roof(pod, PD, PT, roofC, 0.35, (i) => i === 2);
  flat(A, [q(349.8, -128.4), q(334.6, -137.8), q(337.2, -141), q(352.6, -131.6)], PD + 0.05, C('#74423a')); // 西北角的紅色屋面

  // ================================================================ 西翼：九個開間
  {
    const a = W(5.9, 2.4), b = W(40.3, 2.4), c = W(40.3, 11.5), d = W(5.9, 11.5), f = edge(a, b), tops = Array.from({ length: 5 }, (_, j) => WB - 0.45 - j * FH), bw = f.w / 9;
    bays(f.G, 0, 9, bw, tops, PD, WB, 0, 4); plain(f.G, 0, f.w, WB, WT);
    for (const [x, y] of [[b, c], [d, a]]) { const e = edge(x, y); plain(e.G, 0, e.w, PD, WT); }
    { const e = edge(c, d); plain(e.G, 0, e.w, 20.6, WT); plain(e.G, e.w - 2.8, e.w, PD, 20.6); }
    roof([a, b, c, d], WT - 0.7, WT);
    // 最左端鏤空的方框：看得到後面的天空
    const e = edge(W(3.5, 2.4), a), g = edge(W(5.9, 3.75), W(3.5, 3.75)), hs = [0, 1, 2, 3, 4].map((j) => ({ y0: 21.3 - j * FH - (j ? 0.1 : 0), y1: 22.95 - j * FH }));
    const lv = [PD, ...hs.slice(0, 4).map((h) => h.y0 - 0.7).reverse(), WT];
    hs.slice().reverse().forEach((h, j) => { wall(P, e.G, 0, e.w, lv[j], lv[j + 1], [{ x0: 0.27, x1: 2.1, ...h }], white, { depth: 1.35, kr: 0.72 }); wall(P, g.G, 0, g.w, lv[j], lv[j + 1], [{ x0: 0.3, x1: 2.13, ...h }], white, { depth: 0, k: 0.85 }); });
    { const s = edge(W(3.5, 3.75), W(3.5, 2.4)); plain(s.G, 0, s.w, PD, WT, white, 0, 0.92); flat(P, [W(3.5, 2.4), a, W(5.9, 3.75), W(3.5, 3.75)], WT, white); }
    // 後半截：矮一點，背對著泳池
    const r = [W(8.5, 11.5), W(39.6, 11.5), W(39.6, 20.6), W(8.5, 20.6)], RT = 21.4, rt = tops.map((t) => t - 1.0).slice(0, 4);
    { const s = edge(r[2], r[3]); rear(s.G, s.w, PD, RT, 4.1, rt); for (const [x, y] of [[r[3], r[0]], [r[1], r[2]]]) { const o = edge(x, y); plain(o.G, 0, o.w, PD, RT); } }
    roof(r, RT - 0.7, RT); flat(A, [W(9, 12), W(16.5, 12), W(16.5, 20.1), W(9, 20.1)], RT - 0.62, C('#74423a'));
    { const p = W(24, 16); cyl(P, F, p[0], p[1], 1.6, 1.5, RT - 0.7, RT + 1.2, white, { seg: 12, top: true }); }
  }

  // ================================================================ 白塔和那一疊陽台
  const t0 = E3(2.6, 3.1), t1 = E3(8.1, 3.1), t2 = E3(8.1, 12.2), r1 = W(42.3, 3.4), r0 = W(40.3, 3.4), t3 = W(40.3, 12.5);
  {
    const tw = [t0, t1, t2, t3, r0, r1];
    // 頂部斜切：靠街的角最高，往西翼那一側斜下來
    const ty = [TT, TT - 0.25, TT - 0.7, TT - 3.2, TT - 3.4, TT - 1.7];
    tw.forEach((a, i) => { const j = (i + 1) % 6, { G, w } = edge(a, tw[j]), y0 = i === 2 || i === 3 ? 19 : PD; fan(P, [G.p(0, y0, 0), G.p(w, y0, 0), G.p(w, ty[j], 0), G.p(0, ty[i], 0)], white, i === 4 ? 0.74 : i === 5 ? [0.74, 0.96, 0.96, 0.74] : 1, [[0, y0 / 3], [w / 3, y0 / 3], [w / 3, ty[j] / 3], [0, ty[i] / 3]]); });
    flat(P, tw, ty, white, 0.9);
    const f = edge(t0, t1); word(f.G, 'Margherita', 0.95, 24.75, 0.44, 0.14, metal); word(f.G, 'Grand', 1.7, 25.55, 0.44, 0.14, metal);
    // 陽台：每層一道厚厚的白欄板（右端是圓角），後面是兩片深色的窗
    const RW = edge(r0, r1), a = W(40.3, 2.0), b1 = W(42.4, 2.0), b2 = W(42.8, 2.15), b3 = W(42.95, 2.55), c = cross(b3, W(42.95, 9), t0, r1);
    for (let j = 0; j < 5; j++) {
      const y1 = 20.15 - j * 2.88, y0 = y1 - 1.5, ps = [a, b1, b2, b3, c];
      for (let i = 0; i < 4; i++) { const e = edge(ps[i], ps[i + 1]); plain(e.G, 0, e.w, y0, y1, white, 0, 1.08 - i * 0.05); plain(edge(ps[i + 1], ps[i]).G, 0, e.w, y0 + 0.4, y1, white, -0.16, 0.8); }
      const IN = [W(40.3, 2.16), W(42.35, 2.16), W(42.79, 2.6), cross(W(42.79, 2.6), W(42.79, 9), t0, r1)];
      ps.slice(0, 4).forEach((p, i) => { const o = ps[i + 1], g = [IN[Math.min(i, 2)], IN[Math.min(i + 1, 3)]]; if (i === 3) { g[0] = IN[2]; g[1] = IN[3]; } if (i === 2) g[0] = g[1] = IN[2]; fan(P, [F.p(p[0], y1, p[1]), F.p(o[0], y1, o[1]), F.p(g[1][0], y1, g[1][1]), F.p(g[0][0], y1, g[0][1])], white); }); // 壓頂
      flat(P, [...ps, r1, r0], y0, white, 0.45, true); flat(P, [...ps, r1, r0], y0 + 0.4, white, 0.9);
      for (const [e, x1] of [[RW, RW.w], [edge(r1, t0), Math.hypot(c[0] - r1[0], c[1] - r1[1]) - 0.05]]) panel(P, e.G, 0, x1, y0 - 0.75, y0, 0.014, [0, 0, 1, 1], white, [0.72, 0.72, 0.42, 0.42]); // 陽台底下的陰影
      if (j < 4) { panel(S, RW.G, 0.12, 1.9, y0 - 1.6, y0 - 0.22, 0.03, cell(3), shade(WHITE, 0.6)); RW.G.box(np, 0.05, 1.98, y0 - 0.22, y0 - 0.1, 0, 0.1, white, 'flrd'); }
    }
    for (let i = 0; i < 9; i++) { const x = 0.15 + i * 0.2, y = 20.5 + i * 0.12; fan(n, [RW.G.p(x, y, 1.1), RW.G.p(x + 0.13, y + 0.08, 1.1), RW.G.p(x + 0.13, y + 0.78, 0.05), RW.G.p(x, y + 0.7, 0.05)], C('#c6c8c5')); } // 最上面那片斜斜的白色格柵
    { const g = RW.G; fan(A, [g.p(0.1, 20.42, 1.12), g.p(1.95, 21.53, 1.12), g.p(1.95, 21.7, 1.12), g.p(0.1, 20.6, 1.12)], C('#9a9c96')); }
  }

  // ================================================================ 門廳的低屋頂：外圈一道橫紋的灰綠色金屬板
  {
    const l0 = W(40.35, 1.7), l1 = cross(W(0, 1.7), W(9, 1.7), E3(0, 1.5), E3(9, 1.5)), l2 = E3(17.4, 1.5), l3 = E3(17.4, 9), Y1 = 8.15;
    for (const [a, b] of [[l0, l1], [l1, l2], [l2, l3]]) {
      const { G, w } = edge(a, b); panel(GL, G, 0, w, PD, Y1, 0, null, shade(rib, 0.55));
      for (let i = 0; i < 5; i++) G.box(Q, -0.06, w + 0.06, PD + 0.72 + i * 0.27, PD + 0.91 + i * 0.27, 0, 0.14, rib, 'flrtd', 0);
      G.box(Q, -0.08, w + 0.08, Y1 - 0.06, Y1 + 0.06, -0.3, 0.18, rib, 'flrtd', 0);
    }
    flat(A, [l0, l1, l2, l3, E3(9, 9), E3(1, 9)], Y1 - 0.02, roofD);
  }

  // ================================================================ 中翼：素白端牆（有字）＋朝停車場的深灰、白直欄
  {
    const m = [M(2.6, 0.5), M(28, 0.5), M(28, 16), M(5, 16)], s = edge(m[0], m[1]), tops = Array.from({ length: 5 }, (_, j) => 23.1 - j * FH);
    bays(s.G, 0.9, 6, (s.w - 1.8) / 6, tops, PT, MT - 2.45, 1, 5); plain(s.G, 0, s.w, MT - 2.45, MT); for (const [x0, x1] of [[0, 0.9], [s.w - 0.9, s.w]]) plain(s.G, x0, x1, PT, MT - 2.45);
    const e = edge(m[3], m[0]); plain(e.G, 0, e.w, PD, MT); // 端牆：上緣和右邊是一圈凸出來的框
    e.G.box(P, 0, e.w, MT - 2.45, MT, 0, 0.14, white, 'fltd'); e.G.box(P, e.w - 1.7, e.w, PD, MT - 2.45, 0, 0.14, white, 'fl'); fan(P, [e.G.p(e.w, PD, 0.14), e.G.p(e.w, PD, 0), e.G.p(e.w, MT, 0), e.G.p(e.w, MT, 0.14)], white, 0.9);
    word(e.G, 'Grand Margherita', e.w - 1.75, MT - 1.5, 0.58, 0.3, bronze, true);
    const N = edge(m[2], m[3]); rear(N.G, N.w, PD, MT, 3.9, tops); const r = edge(m[1], m[2]); plain(r.G, 0, r.w, PD, MT);
    roof(m, MT - 0.7, MT); { const g = edge(M(6, 8), M(25, 8)).G; g.box(P, 0, 19, MT - 0.7, MT - 0.1, -0.15, 0.15, white, 'fblrt'); }
    // 連到西翼的那一段（只有庭院那一面看得到）
    const k = [q(369.3, -163), q(378.8, -165), q(378.2, -159.5), q(371.6, -155), q(364.5, -159)], KT = 22.6, o = edge(k[2], k[3]); rear(o.G, o.w, PD, KT, 3.6, tops.map((t) => t - 1.3), 0.4);
    for (const i of [0, 3]) { const h = edge(k[i], k[i + 1]); plain(h.G, 0, h.w, PD, KT); } roof(k, KT - 0.6, KT);
    // 連到後翼的矮塊
    const j = [M(27.5, 3), q(415.5, -163.5), q(411.5, -152), M(27.5, 14)]; for (const i of [0, 2]) { const h = edge(j[i], j[i + 1]); rear(h.G, h.w, PD, 15.6, 3.4, [13.6, 10.2], 0.8); } roof(j, 15, 15.6, roofD);
  }

  // ================================================================ 後翼：東邊那一長條，比較高
  {
    const L = 55, D = 15, Y0 = 8.0, E = 2.95, N = 8, Y1 = Y0 + E * N, p = [R(0, 0), R(L, 0), R(L, D), R(0, D)], s = edge(p[0], p[1]), b = edge(p[2], p[3]);
    const face = ({ G, w }, alt) => { // 一層層：窗、白色腰板、隔一欄一片深色百葉
      const mg = 2.6, C9 = 9, c = (w - mg * 2) / C9, Z = -0.5;
      plain(G, 0, mg, PD, ET); plain(G, w - mg, w, PD, ET); plain(G, mg, w - mg, PD, Y0); plain(G, mg, w - mg, Y1, ET);
      plain(G, mg, w - mg, Y0, Y1, white, Z, 0.82); fan(P, [G.p(mg, Y0, 0), G.p(w - mg, Y0, 0), G.p(w - mg, Y0, Z), G.p(mg, Y0, Z)], white); fan(P, [G.p(mg, Y1, Z), G.p(w - mg, Y1, Z), G.p(w - mg, Y1, 0), G.p(mg, Y1, 0)], white, 0.55);
      for (let i = 0; i <= C9; i++) { const x = mg + i * c; G.box(P, Math.max(mg, x - 0.45), Math.min(w - mg, x + 0.45), Y0, Y1, Z, 0, white, i === 0 ? 'fr' : i === C9 ? 'fl' : 'flr'); }
      for (let j = 0; j < N; j++) {
        const y = Y0 + j * E; G.box(P, mg, w - mg, y + 0.95, y + 1.1, Z, 0.22, white, 'flrtd'); if (j) G.box(P, mg, w - mg, y - 0.16, y + 0.06, Z, 0.1, white, 'flrtd');
        for (let i = 0; i < C9; i++) { const x0 = mg + i * c + 0.45, x1 = x0 + c - 0.9; panel(S, G, x0, x1, y + 1.1, y + 2.75, Z + 0.06, cell(rnd(i, j) > 0.6 ? 5 : 4), WHITE, alt ? 1 : 0.95); if (alt && i % 2 === 0) shutters(LV, G, x0, x1, y + 0.06, y + 0.95, Z + 0.12, C('#5a5e5d'), 3); else plain(G, x0 + 0.15, x1 - 0.15, y + 0.2, y + 0.86, white, Z + 0.1); }
      }
    };
    face(s, true); face(b, false);
    { const { G, w } = edge(p[3], p[0]), h = { x0: 4.8, x1: 7.6, y0: 9, y1: 31.2 }; wall(P, G, 0, w, PD, ET, [h], white, { depth: 0.35 }); plain(G, h.x0, h.x1, h.y0, h.y1, grey, -0.33); for (let j = 0; j < 7; j++) panel(S, G, 5.18, 7.22, 10 + j * E, 11.55 + j * E, -0.31, cell(pick(j, 5)), WHITE); }
    { const { G, w } = edge(p[1], p[2]); plain(G, 0, w, PD, ET); }
    roof(p, ET - 0.9, ET);
    for (let j = 0; j < N; j++) { const y = Y0 + j * E - 0.9; cyl(P, s.G, L, -D / 2, 5.4, 5.4, j ? y : PD, y + 1.75, white, { seg: 9, a0: -Math.PI / 2, a1: Math.PI / 2 }); cyl(GL, s.G, L, -D / 2, 5.25, 5.25, y + 1.75, y + E, C('#3d4a4e'), { seg: 9, a0: -Math.PI / 2, a1: Math.PI / 2, m: 0 }); } // 東端的圓弧
    cyl(P, s.G, L, -D / 2, 5.4, 5.4, Y1 - 0.9, Y1 + 0.9, white, { seg: 9, a0: -Math.PI / 2, a1: Math.PI / 2, top: true });
    const bx = (x0, x1, z0, z1, h, c, B = Q) => s.G.box(B, x0, x1, ET - 0.9, ET - 0.9 + h, -z1, -z0, c, 'fblrt', 0);
    bx(1.5, 7, 3, 12, 2.6, white, P); bx(10, 18, 1.6, 4.6, 1.7, C('#7f8795')); bx(20, 29, 1.6, 4.6, 1.5, C('#7f8795')); bx(39, 46, 3, 12, 2.4, white, P); for (let i = 0; i < 5; i++) bx(14 + i * 4, 16.6 + i * 4, 10, 12.4, 1.2, C('#a2a4a2'));
  }

  // ================================================================ 正門門廊：伸到車道邊的大平板
  {
    const { G, w } = EW, X0 = 2.5, X1 = 17.0, Z1 = 7.4, Y0 = 4.6, Y1 = 6.45, SY = 4.95;
    const at = (x, z) => { const t = x / w, dx = (EW.b[0] - EW.a[0]) / w, dz = (EW.b[1] - EW.a[1]) / w; return [EW.a[0] + (EW.b[0] - EW.a[0]) * t - dz * z, EW.a[1] + (EW.b[1] - EW.a[1]) * t + dx * z]; };
    G.box(P, X0, X1, Y0, Y1, 0, Z1, white, 'flr'); G.box(P, X0 + 0.3, X1 - 0.3, Y0, SY, 0, Z1 - 0.3, white, '', 3); // 簷板
    { const i0 = X0 + 0.3, i1 = X1 - 0.3, zi = Z1 - 0.3, g = (a, b, c, d, k) => fan(P, [a, b, c, d].map((p) => G.p(...p)), white, k); // 簷板底緣和往裡的側面
      g([X0, Y0, zi], [X1, Y0, zi], [X1, Y0, Z1], [X0, Y0, Z1], 0.6); g([X0, Y0, 0], [i0, Y0, 0], [i0, Y0, zi], [X0, Y0, zi], 0.6); g([i1, Y0, 0], [X1, Y0, 0], [X1, Y0, zi], [i1, Y0, zi], 0.6);
      g([i1, Y0, zi], [i0, Y0, zi], [i0, SY, zi], [i1, SY, zi], 0.6); g([i0, Y0, zi], [i0, Y0, 0], [i0, SY, 0], [i0, SY, zi], 0.6); g([i1, Y0, 0], [i1, Y0, zi], [i1, SY, zi], [i1, SY, 0], 0.6);
      fan(P, [G.p(i0, SY, 0), G.p(i1, SY, 0), G.p(i1, SY, zi), G.p(i0, SY, zi)], soff, 0.75); for (let i = 1; i < 7; i++) G.box(np, i0, i1, SY - 0.1, SY, zi * i / 7 - 0.05, zi * i / 7 + 0.05, soff, 'fbd', 3, 0.7); }
    fan(A, [G.p(X0, Y1 - 0.12, Z1), G.p(X1, Y1 - 0.12, Z1), G.p(X1, Y1 - 0.12, 0), G.p(X0, Y1 - 0.12, 0)], roofC);
    G.box(P, X0 - 0.12, X1 + 0.12, Y1 - 0.28, Y1 + 0.04, Z1 - 0.3, Z1 + 0.12, white, 'fblrtd'); G.box(P, X0 - 0.12, X0 + 0.3, Y1 - 0.28, Y1 + 0.04, 0, Z1 - 0.3, white, 'lrtd'); G.box(P, X1 - 0.3, X1 + 0.12, Y1 - 0.28, Y1 + 0.04, 0, Z1 - 0.3, white, 'lrtd');
    G.box(P, X0 - 0.06, X1 + 0.06, Y0, Y0 + 0.14, Z1, Z1 + 0.06, white, 'flrt'); G.box(P, X0 - 0.06, X0, Y0, Y0 + 0.14, 0, Z1, white, 'lt'); G.box(P, X1, X1 + 0.06, Y0, Y0 + 0.14, 0, Z1, white, 'rt');
    word(G, 'Grand Margherita Hotel', X1 - 1.7, 5.3, 0.56, Z1 + 0.16, metal, true);
    // 玻璃大門：兩根白柱把開口分成三段，中間是門
    const [a, b, h] = OP, pr = [[6.2, 7.2], [11.3, 12.2]], z = -GD;
    panel(CU, G, a, b, 0.13, h, z + 0.02, curtainUV(0, 8, 0, 1.55, 1, 1.55), C('#3a464a')); G.box(Q, a, b, h - 0.55, h, z, z + 0.7, C('#3b3936'), 'fd', 0); G.box(n, a, b, 2.75, 2.87, z + 0.02, z + 0.14, C('#8c908e'), 'ftd', 0);
    panel(GL, G, pr[0][1], pr[1][0], 0.14, 2.75, z + 0.05, null, C('#1d2224')); for (let i = 0; i <= 4; i++) { const x = pr[0][1] + (pr[1][0] - pr[0][1]) * i / 4; G.box(n, x - 0.035, x + 0.035, 0.14, 2.75, z + 0.05, z + 0.13, C('#9a9e9c'), 'flr', 0); if (i === 2) for (const o of [-0.2, 0.15]) G.box(n, x + o, x + o + 0.05, 0.9, 1.6, z + 0.05, z + 0.17, C('#c4c7c4'), 'flr', 0); }
    for (const [x0, x1] of pr) { G.box(P, x0, x1, 0.1, h, -1.45, -0.35, white, 'fblr'); const o = at((x0 + x1) / 2, -0.9); site.post(o[0], o[1], 0.62); }
    for (const [x, y] of [[1.35, 1.7], [16.35, 1.7]]) { G.box(np, x - 0.55, x + 0.55, y - 0.02, y + 1.12, 0, 0.09, white, 'lrtd'); panel(S, G, x - 0.55, x + 0.55, y - 0.02, y + 1.12, 0.09, cell(6), WHITE); }
    // 地面：高 14 公分的紅磚地坪，走得進去
    G.box(FL, OP[0], OP[1], 0, 0.14, z, 0, C('#dba98c'), 't', 1.2); G.box(FL, X0 + 0.2, X1 - 0.2, -0.6, 0.14, 0, 5.2, C('#dba98c'), 'flrt', 1.2);
    site.floor(OP[0], OP[1], z, 0, G); site.floor(X0 + 0.2, X1 - 0.2, 0, 5.2, G);
    const pts = [[0, 0], [a, 0], [a, z], [b, z], [b, 0], [w, 0]].map((p) => at(...p)); for (let i = 0; i < 5; i++) site.seg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
  }

  // ================================================================ 庭院（靠河）：泳池、陽傘、玻璃棚、深色屋頂的亭子
  {
    const v12 = q(...v[14]), v13 = q(408.3, -121.2), v14 = q(...v[18]), teal = C('#7fb9b4'), yard = [pod[14], v13, v14, pod[17], pod[16], pod[15]];
    const y0 = inset([v12, v13, v14, q(376, -157), q(400, -150), q(411, -147)], 0.35);
    flat(A, yard, 0.06, C('#c9b190'));
    const pool = [[379.2, -144.2], [393.2, -139.6], [389.6, -133.8], [375.2, -139.2]].map((p) => q(...p)), rim = inset(pool, -0.6); flat(A, rim, 0.12, C('#e6e2d6')); flat(GL, pool, 0.17, C('#2fa3ae'));
    // 河邊的矮牆，東側高一點的圍牆
    for (const [a, b, h] of [[y0[0], y0[1], 3.4], [y0[1], y0[2], 1.15]]) { const { G, w } = edge(a, b); G.box(P, 0, w, YB, h, -0.25, 0, white, 'fblrt'); site.seg(a[0], a[1], b[0], b[1]); }
    // 玻璃棚：一片片斜的格子玻璃，底下白色細柱
    const glass = (pts, hs) => { const l = pts.map((p) => q(...p)), g = edge(l[0], l[1]).w, d = edge(l[1], l[2]).w; sheet(CU, l.map((p, i) => F.p(p[0], hs[i], p[1])), teal, 1, [[0, 0], [g / 1.3, 0], [g / 1.3, d / 1.6], [0, d / 1.6]], 0.05, 0.85); l.forEach((p, i) => { const o = l[(i + 1) % 4]; fan(A, [F.p(p[0], hs[i] - 0.25, p[1]), F.p(o[0], hs[(i + 1) % 4] - 0.25, o[1]), F.p(o[0], hs[(i + 1) % 4], o[1]), F.p(p[0], hs[i], p[1])], C('#e4e9e6')); }); for (const i of [0, 1, 2, 3]) if (hs[i] < 4) cyl(Q, F, l[i][0], l[i][1], 0.09, 0.09, 0, hs[i], C('#e4e9e6'), { seg: 5 }); };
    glass([[381.5, -156.6], [398.5, -151], [396, -143.2], [379, -148.8]], [6, 6, 3.6, 3.6]);
    glass([[393, -133.4], [405.8, -128.8], [407.2, -122.8], [394.4, -127.6]], [5, 5, 3.4, 3.4]);
    { const g = [[416, -141.5], [432, -136.2], [429.5, -131.4], [415.5, -136]].map((p) => q(...p)); sheet(CU, g.map((p, i) => F.p(p[0], PT + (i < 2 ? 2.2 : 0.1), p[1])), teal, 1, [[0, 0], [12, 0], [12, 4], [0, 4]], 0.05, 0.85); { const s = edge(g[0], g[1]); plain(s.G, 0, s.w, PD, PT + 2.2); } for (const [i, j] of [[1, 2], [3, 0]]) fan(A, [F.p(g[i][0], PD, g[i][1]), F.p(g[j][0], PD, g[j][1]), F.p(g[j][0], PT + (j === 0 ? 2.2 : 0.1), g[j][1]), F.p(g[i][0], PT + (i === 1 ? 2.2 : 0.1), g[i][1])], white); }
    // 亭子
    const K = axis([398.6, -143.4], [409, -140]), k = [K(0, 0), K(10.4, 0), K(10.4, 10), K(0, 10)], e = edge(k[0], k[1]);
    k.forEach((a, i) => { const { G, w } = edge(a, k[(i + 1) % 4]); site.seg(a[0], a[1], k[(i + 1) % 4][0], k[(i + 1) % 4][1]); wall(P, G, 0, w, 0, 4.2, [1, 2, 3].map((s) => ({ x0: w * (s - 0.5) / 3 - 1.3, x1: w * (s - 0.5) / 3 + 1.3, y0: 0.3, y1: 3.3 })), white, { depth: 0.25 }); panel(GL, G, 0.3, w - 0.3, 0.3, 3.3, -0.24, null, C('#3b4a4d')); });
    hipRoof(T, e.G, 0, 10.4, -10, 0, 4.2, 3.2, 0.8, C('#55504d'), { soffit: white, SB: P });
    for (const [x, m] of [[372.4, -137.6], [377.9, -135.4], [383.4, -133.6], [388.6, -131.8]]) { const p = q(x, m); cyl(n, F, p[0], p[1], 0.05, 0.05, 0, 2.3, mull, { seg: 5 }); coneRoof(A, F, p[0], p[1], 1.6, 2.1, 0.75, C('#eee9dc'), { seg: 8 }); }
  }
  [P, np].forEach((B, i) => { for (let k = u0[i]; k < B.u.length; k++) B.u[k] *= 0.0008; });
}
