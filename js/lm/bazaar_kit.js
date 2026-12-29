// 海唇街店屋的共用零件（bazaar_w1.js、bazaar_w2.js、bazaar_e1.js、bazaar_e2.js 四排都用）：一間一間照街景填資料，這裡負責牆、柱子、騎樓、屋頂、碰撞。
// 用法：const B = bazaar(site, kit, FRONT, { dep: 14 })；FRONT 是臨街線（資料座標 [東, 北]，由西往東，跟地圖外框同一條）。
//   B.shop(s0, s1, spec, (T) => { … })：沿臨街線 s0～s1 公尺蓋一間。T 是這一間的工具，座標：x = 站在馬路上面對店家、從左（東）0 到右（西）T.w；y 高度（0 = 地面）；z 往馬路為正（牆面 z = 0，騎樓在 z < 0）。
// spec：{ h 屋簷或女兒牆頂, col 牆色（paint 過的）, pier 柱色, trim 線腳色, yb 騎樓樑底 = 2.7, yl 二樓牆底 = 3.1, floor 地磚色, inner 騎樓裡牆色,
//   roof: { k: 'tile' | 'zinc' | 'flat', col, rise = 1.6, over = 0.45 出簷, fas 簷板色, back 平屋頂比女兒牆低多少 = 0.6 },
//   wins: [ { k, x0, x1, y0, y1, … } ]（見 T.win）, front: [ { k, x0, x1, y1, col } ]（騎樓裡面那道牆上的門，見 T.door）,
//   endE / endW: true = 這一頭是街角，側牆從地面做起（騎樓那一段開通）, wE / wW: 街角側牆上的窗（同 wins，x 從前面往後面量／從後面往前面量 → 都是站在外面看由左到右） }
import { C, LIME, WHITE, paint, shade, wall, panel, cyl, disc, fan, rod, Frame, PARTS, partUV } from '../lmkit.js';
export { C, LIME, WHITE, paint, shade, wall, panel, cyl, disc, fan, rod, Frame, PARTS, partUV };

const FONT = { cjk: '"Noto Sans TC", "PingFang TC", "Microsoft JhengHei", "Noto Sans CJK TC", sans-serif', kai: '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", serif', serif: 'Georgia, "Times New Roman", "Noto Serif", serif', sans: '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif', script: '"Segoe Script", "Brush Script MT", "Comic Sans MS", cursive' };
const FLO = 0.14, DA = 2.1; // 騎樓地板高、騎樓深

export function bazaar(site, kit, front, o = {}) {
  const WD = kit.world, base = kit.baseY || 0, dep = o.dep || 14, SS = [0]; for (let i = 1; i < front.length; i++) SS.push(SS[i - 1] + Math.hypot(front[i][0] - front[i - 1][0], front[i][1] - front[i - 1][1]));
  const pt = (s) => { let i = 0; while (i < front.length - 2 && SS[i + 1] < s) i++; const t = (s - SS[i]) / (SS[i + 1] - SS[i]); return [front[i][0] + (front[i + 1][0] - front[i][0]) * t, front[i][1] + (front[i + 1][1] - front[i][1]) * t]; };
  let seed = o.seed || 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, clean = new Map();
  { const P = front, n = P.length; if (WD.addKeepOut) WD.addKeepOut((x, z, r = 0) => { for (let i = 0; i < n - 1; i++) { const [ax, ay] = P[i], dx = P[i + 1][0] - ax, dy = P[i + 1][1] - ay, L = Math.hypot(dx, dy), s = ((x - ax) * dx + (-z - ay) * dy) / L, d = -((x - ax) * dy - (-z - ay) * dx) / L; if (s > -1 - r && s < L + 1 + r && d > -dep && d < 2.6 + r) return true; } return false; }); }   // 店門口不要自動長護柱、花槽、路燈（真的只有一條窄水泥邊）
  const B = { len: SS[SS.length - 1], pt, rnd };
  // 文字、圖：t(字, 中心 x, 中心 y, 字高, 顏色, { f: sans|cjk|kai|serif|script, wt, max 最寬佔幾成, it 斜體, al })，位置大小都是 0～1
  const art = (B.art = (w, h, bg, draw, px = 64) => kit.art(w * px, h * px, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); g.textBaseline = 'middle';
    draw(g, W, H, (s, x, y, sz, col, q = {}) => { let e = sz * H; g.textAlign = q.al || 'center'; do { g.font = `${q.it ? 'italic ' : ''}${q.wt || 700} ${e}px ${FONT[q.f || 'sans']}`; e -= 0.5; } while (e > 4 && g.measureText(s).width > (q.max || 0.94) * W); g.fillStyle = col; g.fillText(s, x * W, y * H); }); }));

  B.shop = (s0, s1, sp, more) => {
    const a = pt(s1), b = pt(s0), w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, ty = (b[1] - a[1]) / w, nx = ty, ny = -tx, cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2;
    const G = new Frame(a[0], -a[1], tx, -ty, nx, -ny), at = (x, z) => [a[0] + tx * x + nx * z, a[1] + ty * x + ny * z];           // 牆面座標；at → 資料座標
    const K = (n) => kit.core.get(cx, -cy, n), N = (n) => kit.fine.get(cx, -cy, n), W = K('lwall'), Q = K('prop'), GL = K('glass'), L = K('parts'), S = K('lsign'), A = K('awn'), R = K('tile'), FT = K('floor'), nq = N('prop'), nw = N('lwall'), na = N('awn'), nl = N('parts');
    for (const X of [W, nw]) if (!clean.has(X)) clean.set(X, X.u.length);
    const T = { w, G, at, K, N, W, Q, GL, L, S, A, R, nq, nw, na, nl, rnd, kit }, bx = (T.bx = (X, x0, x1, y0, y1, z0, z1, col, f = 'flrtd', k = 1, H = G) => H.box(X, x0, x1, y0, y1, z0, z1, col, f, 0, k));
    // 側面的牆面座標：E 東側（站在東邊往西看，x 從後面 0 到前面 dep）、V 西側（x 從前面 0 到後面 dep）
    const pe = at(0, -dep), pw = at(w, 0), E = new Frame(pe[0], -pe[1], nx, -ny, -tx, ty), V = new Frame(pw[0], -pw[1], -nx, ny, tx, -ty); T.E = E; T.V = V;
    const col = sp.col || LIME, pier = sp.pier || col, trim = sp.trim || shade(col, 1.06), h = sp.h, yb = sp.yb ?? 2.7, yl = sp.yl ?? 3.1, pw2 = (sp.pw ?? 0.42) / 2, rf = { k: 'tile', rise: 1.6, over: 0.45, back: 0.6, col: shade(C('#8d5a48'), 1.2), ...(sp.roof || {}) }, flat = rf.k === 'flat';

    // ================================================================ 共用小零件
    // 一扇（一排）窗。k：'grid' 玻璃格子（n 直格 × m 橫格）、'louvre' 百葉扇（n 扇）、'panel' 上玻璃下木板（n 扇）、'dark' 素的深色洞。
    //   fr 框色、gl 玻璃色、dp 凹進去多深 = 0.1、t 框粗 = 0.05、sill 窗台色、hood 窗楣色、sur 外面一圈框 { c, w = 0.12, d = 0.05 }、bars 鐵窗直條色、open 有幾扇往外開（louvre／panel）
    T.win = (q, H = G) => {
      const { x0, x1, y0, y1 } = q, z = (q.z || 0) - (q.dp ?? 0.1), t = q.t ?? 0.05, fr = q.fr || C('#4a3c32'), n = q.n || 2, m = q.m || 1, g = (x1 - x0 - t) / n, v = (y1 - y0 - t) / m, gl = q.gl || C('#3a444a');
      if (q.k === 'dark') panel(Q, H, x0, x1, y0, y1, z, null, gl);
      else if (q.k === 'louvre' || q.k === 'panel') { panel(Q, H, x0, x1, y0, y1, z, null, shade(fr, 0.55)); const c = q.col || fr, op = q.open || 0;
        for (let i = 0; i < n; i++) { const xa = x0 + t + g * i, xb = x0 + g * (i + 1), side = i < n / 2 ? -1 : 1; if (i < op / 2 || i >= n - op / 2) { panel(GL, H, xa, xb, y0 + t, y1 - t, z + 0.012, null, gl, 0.8);  // 往外開的那一扇：在窗外斜著
            const hx = side < 0 ? x0 : x1, L2 = xb - xa, P = (u, y) => H.p(hx + side * u * L2 * 0.5, y, 0.03 + u * L2 * 0.86), uv = partUV(PARTS.LOUVRE), ps = [P(0, y0), P(1, y0), P(1, y1), P(0, y1)], us = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]; fan(L, ps, c, 0.95, us); fan(L, [ps[1], ps[0], ps[3], ps[2]], c, 0.75, [us[1], us[0], us[3], us[2]]); continue; }
          if (q.k === 'louvre') panel(L, H, xa, xb, y0 + t, y1 - t, z + 0.02, partUV(PARTS.LOUVRE), c); else { const ym = y0 + (y1 - y0) * (q.mid ?? 0.45); panel(Q, H, xa, xb, y0 + t, ym, z + 0.02, null, c); panel(nq, H, xa + 0.07, xb - 0.07, y0 + t + 0.07, ym - 0.07, z + 0.033, null, shade(c, 0.78)); panel(GL, H, xa, xb, ym + t, y1 - t, z + 0.02, null, gl); } } }
      else { panel(Q, H, x0, x1, y0, y1, z, null, fr); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) panel(GL, H, x0 + t + g * i, x0 + g * (i + 1), y0 + t + v * j, y0 + v * (j + 1), z + 0.014, null, gl, 0.88 + 0.24 * rnd()); }
      if (q.bars) { const c = Math.max(3, Math.round((x1 - x0) / 0.16)); for (let i = 0; i <= c; i++) { const x = x0 + (x1 - x0) * i / c; panel(nq, H, x - 0.009, x + 0.009, y0, y1, z + 0.075, null, q.bars); } for (const u of [0.02, 0.35, 0.68, 0.98]) panel(nq, H, x0, x1, y0 + (y1 - y0) * u - 0.012, y0 + (y1 - y0) * u + 0.012, z + 0.085, null, q.bars); }
      if (q.sill) H.box(nw, x0 - 0.07, x1 + 0.07, y0 - 0.09, y0, -0.02, 0.09, q.sill, 'flrtd', 0); if (q.hood) H.box(nw, x0 - 0.12, x1 + 0.12, y1 + 0.06, y1 + 0.14, 0, q.hoodD || 0.3, q.hood, 'flrtd', 0);
      if (q.sur) { const c = q.sur.c, u = q.sur.w ?? 0.12, d = q.sur.d ?? 0.05; H.box(Q, x0 - u, x1 + u, y1, y1 + u, 0, d, c, 'flrtd', 0); H.box(Q, x0 - u, x1 + u, y0 - u, y0, 0, d, c, 'flrtd', 0); H.box(Q, x0 - u, x0, y0, y1, 0, d, c, 'flr', 0); H.box(Q, x1, x1 + u, y0, y1, 0, d, c, 'flr', 0); }
    };
    // 門面（貼在 z 那道牆上）。k：gate 摺疊鐵門、roller 鐵捲門、glass 落地玻璃（n 片）、wood 木板門（n 扇）、open 開著的店（架子、貨）、cloth 帆布垂簾、dark 暗的
    T.door = (q, z = -DA + 0.02) => {
      const { x0, x1 } = q, y0 = FLO, y1 = q.y1 ?? 2.35, c = q.col || C('#8a8781'), n = q.n || Math.max(1, Math.round((x1 - x0) / (q.k === 'wood' ? 0.7 : 1.1))), g = (x1 - x0) / n;
      if (q.k === 'gate') { panel(Q, G, x0, x1, y0, y1, z, null, C('#1d1c1b')); for (let i = 0; i < n; i++) panel(L, G, x0 + g * i, x0 + g * (i + 1), y0, y1, z + 0.03, partUV(PARTS.GATE), c); }
      else if (q.k === 'roller') { const m = Math.round((y1 - y0) / 0.24), v = (y1 - y0) / m; for (let i = 0; i < m; i++) { const y = y0 + v * i; fan(Q, [G.p(x0, y, z + 0.05), G.p(x1, y, z + 0.05), G.p(x1, y + v, z + 0.01), G.p(x0, y + v, z + 0.01)], c, 1 - (i % 2) * 0.12); } }
      else if (q.k === 'glass') { panel(Q, G, x0, x1, y0, y1, z, null, q.fr || C('#2e3032')); for (let i = 0; i < n; i++) panel(GL, G, x0 + g * i + 0.05, x0 + g * (i + 1) - 0.02, y0 + 0.08, y1 - 0.06, z + 0.014, null, q.col || C('#58666a'), 0.9 + 0.2 * rnd()); }
      else if (q.k === 'wood') { for (let i = 0; i < n; i++) { panel(Q, G, x0 + g * i, x0 + g * (i + 1), y0, y1, z, null, shade(c, 0.6)); panel(L, G, x0 + g * i + 0.025, x0 + g * (i + 1) - 0.025, y0 + 0.02, y1 - 0.03, z + 0.02, partUV(PARTS.PANEL), c); } }
      else if (q.k === 'cloth') { const m = Math.max(3, Math.round((x1 - x0) / 0.34)), u = (x1 - x0) / m; for (let i = 0; i < m; i++) { const f = i % 2 ? 0.05 : 0; fan(A, [G.p(x0 + u * i, y0, z + f), G.p(x0 + u * (i + 1), y0, z + 0.05 - f), G.p(x0 + u * (i + 1), y1, z + 0.05 - f), G.p(x0 + u * i, y1, z + f)], c, i % 2 ? 1.08 : 0.86); } }
      else { panel(Q, G, x0, x1, y0, y1, z, null, C(q.k === 'open' ? '#3a322b' : '#1f1c1a')); if (q.k === 'open') { const m = Math.max(2, Math.round((x1 - x0) / 0.8)), u = (x1 - x0) / m, cs = q.cs || ['#8a6a48', '#7f8a86', '#b08a5a', '#a04a3a', '#3f6f7a'];
        for (let i = 0; i < m; i++) { const hh = 0.8 + 1.0 * rnd(); bx(nq, x0 + u * i + 0.05, x0 + u * (i + 1) - 0.05, y0, y0 + hh, z, z + 0.16, C(cs[i % cs.length]), 'flrt', 0.8); for (let j = 0; j < 4; j++) panel(nq, G, x0 + u * (i + 0.12 + j * 0.2), x0 + u * (i + 0.27 + j * 0.2), y0 + hh * 0.3, y0 + hh * 0.3 + 0.2 + 0.25 * rnd(), z + 0.172, null, C(cs[(i + j * 2 + 1) % cs.length]), 0.9 + 0.4 * rnd()); } panel(K('light'), G, x0 + 0.3, x1 - 0.3, y1 - 0.12, y1 - 0.07, z + 0.02, null, WHITE); } }
    };
    // 橫過整面的線腳（預設整間寬）；雨遮：牆上 yw 斜到外面 yo、伸出去 d。k：'flat' 帆布、'zinc' 浪板、'tile' 瓦、'stripe' 兩色帆布（c2）；skirt 垂下來的邊
    T.ledge = (y0, y1, d, c = trim, x0 = 0, x1 = w, X = Q) => bx(X, x0, x1, y0, y1, 0, d, c, 'flrtd');
    T.awn = (x0, x1, yw, yo, d, c, q = {}) => {
      const z0 = q.z0 || 0.01, P = (x, u) => G.p(x, yw + (yo - yw) * u, z0 + d * u);
      if (q.k === 'tile') { const m = Math.max(4, Math.round((x1 - x0) / 0.24)), g = (x1 - x0) / m; for (let i = 0; i < m; i++) for (const [u0, u1, k] of [[0, 0.5, 1.02], [0.5, 1, 1.0]]) { const lift = (x, u) => { const p = P(x, u); p[1] += 0.02 + (u1 === 1 ? 0.012 : 0); return p; }, xa = x0 + g * i; fan(A, [P(xa, u1), lift(xa + g * 0.5, u1), lift(xa + g * 0.5, u0), P(xa, u0)], c, 0.82 * k); fan(A, [lift(xa + g * 0.5, u1), P(xa + g, u1), P(xa + g, u0), lift(xa + g * 0.5, u0)], c, 1.12 * k); } }
      else { const m = q.k === 'zinc' ? Math.round((x1 - x0) / 0.22) : q.k === 'stripe' ? Math.max(3, Math.round((x1 - x0) / (q.sw || 0.3))) : 1, g = (x1 - x0) / m; for (let i = 0; i < m; i++) { const cc = q.k === 'stripe' && i % 2 ? q.c2 || WHITE : c; fan(A, [P(x0 + g * i, 1), P(x0 + g * (i + 1), 1), P(x0 + g * (i + 1), 0), P(x0 + g * i, 0)], cc, q.k === 'zinc' ? (i % 2 ? 1.12 : 0.86) : 1); if (q.skirt) fan(A, [G.p(x0 + g * i, yo - q.skirt, z0 + d), G.p(x0 + g * (i + 1), yo - q.skirt, z0 + d), P(x0 + g * (i + 1), 1), P(x0 + g * i, 1)], cc, 0.85); } }
      for (const x of q.k === 'tile' || d > 0.7 ? [x0 + 0.12, x1 - 0.12] : []) rod(nq, G.p(x, yo + 0.02, z0 + d - 0.05), G.p(x, yo - 0.18, 0.02), 0.014, 0.014, C('#3b3c3e'), { seg: 3 });
    };
    // 竹簾、帆布簾：掛在騎樓口（z = -0.12），一條一條橫的深淺；draw 給了就印字（bg 是簾子的顏色碼）
    T.blind = (x0, x1, y0, y1, c, q = {}) => { const z = q.z ?? -0.12; if (q.draw) { const uv = art(x1 - x0, y1 - y0, q.bg, q.draw, q.px || 48); panel(S, G, x0, x1, y0, y1, z + 0.01, uv); bx(Q, x0, x1, y0, y1, z - 0.005, z, C(q.bg), 'b'); } else { const m = Math.max(3, Math.round((y1 - y0) / 0.22)), v = (y1 - y0) / m; for (let i = 0; i < m; i++) panel(A, G, x0, x1, y0 + v * i, y0 + v * (i + 1), z + (i % 2 ? 0.006 : 0), null, c, (i % 2 ? 1.06 : 0.9) + 0.06 * rnd()); } cyl(nq, new Frame(...((p) => [p[0], p[2]])(G.p(0, 0, 0)), G.tx, G.tz, G.nx, G.nz), 0, -99, 0.001, 0.001, 0, 0.001, c, { seg: 3 }); bx(nq, x0 - 0.03, x1 + 0.03, y0 - 0.06, y0, z - 0.02, z + 0.04, shade(c, 0.8), 'flrtd'); };
    // 招牌：一塊板子。z 離牆多遠、d 厚度、side 側邊顏色碼、px 每公尺幾個像素。掛在騎樓口的（後面沒有牆）從騎樓裡看得到背面，自動補上
    T.sign = (x0, x1, y0, y1, bg, draw, q = {}) => { const z = q.z ?? 0.02, d = q.d ?? 0.1; bx(Q, x0, x1, y0, y1, z, z + d, C(q.side || bg), y0 < yb - 0.02 && z > -DA + 0.4 ? 'blrtd' : 'lrtd'); panel(S, G, x0, x1, y0, y1, z + d, art(x1 - x0, y1 - y0, bg, draw, q.px)); };
    // 直接寫在牆上的字：bg 給牆色的色碼（貼圖沒有透明），貼在牆面上
    T.paintOn = (x0, x1, y0, y1, bg, draw, q = {}) => panel(S, G, x0, x1, y0, y1, q.z ?? 0.014, art(x1 - x0, y1 - y0, bg, draw, q.px), WHITE, q.k ?? 1);
    // 伸出去、跟牆垂直的招牌（兩面都有）：x 牆上的位置、z0～z1 伸多遠
    T.flag = (x, z0, z1, y0, y1, bg, draw, q = {}) => { const d = q.d ?? 0.12, uv = art(z1 - z0, y1 - y0, bg, draw, q.px); for (const s of [0, 1]) { const p = at(x + (s ? d / 2 : -d / 2), s ? z1 : z0), k = s ? -1 : 1, H = new Frame(p[0], -p[1], G.nx * k, G.nz * k, -G.tx * k, -G.tz * k); panel(S, H, 0, z1 - z0, y0, y1, 0, uv); } const c = C(q.side || bg); bx(Q, x - d / 2, x + d / 2, y0, y1, z0, z1, c, 'ftd'); bx(Q, x - d / 2, x + d / 2, y0, y1, z0, z1, c, 'b'); for (const y of [y0 + 0.2, y1 - 0.2]) bx(nq, x - 0.02, x + 0.02, y - 0.02, y + 0.02, 0, z0, C('#4b4d4f'), 'lrtd'); };
    T.ac = (x, y, z = 0, c = C('#dcdcd6')) => { bx(nq, x, x + 0.8, y, y + 0.55, z + 0.06, z + 0.38, c, y < yb ? 'fblrtd' : 'flrtd'); disc(nq, G, x + 0.31, y + 0.28, 0.2, z + 0.392, C('#4a4f52'), { seg: 7 }); bx(nq, x + 0.05, x + 0.75, y - 0.05, y, z, z + 0.34, C('#83878a'), 'fd'); };
    T.pipe = (x, y0, y1, c = C('#cfd0ca'), z = 0.06) => rod(nq, G.p(x, y0, z), G.p(x, y1, z), 0.045, 0.045, c, { seg: 5 });
    // 發黑的水痕：從 y1 往下，一道長一道短；dk 越小越黑
    T.grime = (x0, x1, y1, len, dk = 0.62, c = col, z = 0.012) => { const n = Math.max(2, Math.round((x1 - x0) / 0.4)), g = (x1 - x0) / n, v = Array.from({ length: n + 1 }, () => [dk + (1 - dk) * 0.6 * rnd(), y1 - len * (rnd() < 0.3 ? 0.5 + 0.5 * rnd() : 0.12 + 0.25 * rnd())]); for (let i = 0; i < n; i++) { const p = v[i], q = v[i + 1], xa = x0 + g * i; fan(nw, [G.p(xa, p[1], z), G.p(xa + g, q[1], z), G.p(xa + g, y1, z), G.p(xa, y1, z)], c, [1, 1, q[0], p[0]]); } };
    // 牆面剝落的一塊（露出灰底）
    T.patch = (x, y, r, c = C('#a9a69c'), z = 0.013) => { const m = 7, P = []; for (let i = 0; i < m; i++) { const t = Math.PI * 2 * i / m, q = r * (0.6 + 0.5 * rnd()); P.push(G.p(x + Math.cos(t) * q, y + Math.sin(t) * q * 0.8, z)); } fan(nw, P, c, 0.9); };
    // 盆栽（kind：'bush' 一叢、'tall' 高的）、垃圾桶、旗子
    T.plant = (x, z, hh = 1.1, pot = C('#a4583a'), lf = C('#5b8a3c'), y = z < 0 ? FLO : 0.03) => { const F = new Frame(...at(x, z).map((v, i) => (i ? -v : v)), 1, 0, 0, 1); cyl(nq, F, 0, 0, 0.15, 0.22, y, y + 0.36, pot, { seg: 7, m: 0 }); const m = Math.round(16 + hh * 14); for (let k = 0; k < m; k++) { const t = k * 2.4 + x, r = 0.1 + 0.3 * rnd() * Math.min(1.4, hh), u = y + 0.34 + (hh - 0.36) * (0.15 + 0.85 * rnd()), c = Math.cos(t), s = Math.sin(t), l = 0.2 + 0.12 * rnd(); fan(na, [F.p(c * r * 0.4 - s * 0.035, u, s * r * 0.4 + c * 0.035), F.p(c * (r + l), u + 0.06 - 0.12 * rnd(), s * (r + l)), F.p(c * r * 0.4 + s * 0.035, u + 0.05, s * r * 0.4 - c * 0.035)], lf, 0.65 + 0.6 * rnd()); } if (hh > 1) rod(nq, F.p(0, y + 0.3, 0), F.p(0.05, y + hh * 0.85, 0.03), 0.02, 0.012, C('#6b5a42'), { seg: 3 }); };
    T.bin = (x, z = 0.75) => { const c = C('#2f5a3c'), p = at(x, z); bx(Q, x - 0.3, x + 0.3, 0.12, 1.0, z - 0.33, z + 0.33, c, 'fblr'); bx(Q, x - 0.33, x + 0.33, 1.0, 1.1, z - 0.36, z + 0.38, shade(c, 1.2), 'fblrt'); bx(nq, x - 0.27, x + 0.27, 0.02, 0.12, z - 0.25, z + 0.25, C('#1c1d1e'), 'fblr'); panel(nq, G, x - 0.09, x + 0.09, 0.5, 0.78, z + 0.342, null, C('#dfe5df')); WD.addCircle(p[0], -p[1], 0.38); };
    // 斜插在牆上的旗：'my' 馬來西亞、'sw' 砂拉越、或自己給 (g, W, H) => 畫；lean：旗桿往外斜出去
    T.pole = (x, y, what = 'my', hh = 1.0) => { const p0 = G.p(x, y, 0.02), p1 = G.p(x, y + 1.35 * hh, 0.75 * hh), uv = kit.art(96, 56, typeof what === 'function' ? what : what === 'my' ? (g, W, H) => { for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#fff' : '#c8202c'; g.fillRect(0, H * i / 14, W, H / 14 + 1); } g.fillStyle = '#1b2a6b'; g.fillRect(0, 0, W * 0.5, H * 8 / 14); g.fillStyle = '#f5c518'; g.beginPath(); g.arc(W * 0.19, H * 0.285, H * 0.2, 0, 7); g.fill(); g.fillStyle = '#1b2a6b'; g.beginPath(); g.arc(W * 0.225, H * 0.285, H * 0.17, 0, 7); g.fill(); g.fillStyle = '#f5c518'; g.beginPath(); g.arc(W * 0.33, H * 0.285, H * 0.12, 0, 7); g.fill(); } : (g, W, H) => { g.fillStyle = '#f2c200'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8202c'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.16, 0); g.lineTo(W, H * 0.86); g.lineTo(W, H); g.lineTo(W * 0.5, H * 0.5); g.closePath(); g.fill(); g.fillStyle = '#17171a'; g.beginPath(); g.moveTo(0, 0); g.lineTo(W * 0.5, H * 0.5); g.lineTo(W, H); g.lineTo(W * 0.84, H); g.lineTo(0, H * 0.14); g.closePath(); g.fill(); g.fillStyle = '#f2c200'; g.beginPath(); for (let i = 0; i < 18; i++) { const r = i % 2 ? 0.1 : 0.2, t = Math.PI * i / 9; g.lineTo(W / 2 + Math.cos(t) * r * H, H / 2 + Math.sin(t) * r * H); } g.fill(); });
      rod(nq, p0, p1, 0.018, 0.014, C('#d9dad8'), { seg: 4 }); const d = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]], q = (u, v) => { const k = 1 - u * 0.62; return [p0[0] + d[0] * k + G.tx * v * 0.1, p0[1] + d[1] * k - v * 0.95 * hh, p0[2] + d[2] * k + G.tz * v * 0.1]; }, P = [q(1, 0), q(1, 1), q(0, 1), q(0, 0)], U = [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]; fan(N('lsign'), P, WHITE, 1, U); fan(N('lsign'), P.slice().reverse(), WHITE, 0.85, U.slice().reverse()); };

    // ================================================================ 牆、柱、騎樓
    const wins = sp.wins || [];
    // 一層一層開洞：窗的高度重疊的放在同一條牆上
    { const ys = [...wins].sort((p, q) => p.y0 - q.y0), rows = []; for (const q of ys) { const r = rows[rows.length - 1]; if (r && q.y0 < r.y1) { r.w.push(q); r.y1 = Math.max(r.y1, q.y1); } else rows.push({ w: [q], y0: q.y0, y1: q.y1 }); }
      let y = yl; rows.forEach((r, i) => { const t = i < rows.length - 1 ? (r.y1 + rows[i + 1].y0) / 2 : h; wall(W, G, 0, w, y, t, r.w.map((q) => ({ x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1 })), col, { depth: Math.max(...r.w.map((q) => q.dp ?? 0.1)) + 0.01, m: 0 }); y = t; }); if (!rows.length) wall(W, G, 0, w, yl, h, [], col, { m: 0 });
      for (const q of wins) if (q.k !== 'none') T.win(q); }
    bx(W, 0, w, yb, yl, -0.4, 0, sp.beam || pier, 'fd'); bx(W, 0, w, yb, yl, -0.4, 0, sp.beam || pier, 'b', 0.8);                                                           // 騎樓口的橫樑
    for (const [x0, x1] of [[0, pw2], [w - pw2, w]]) bx(W, x0, x1, -0.6, yb, -0.42, 0, pier, 'fblr');                        // 柱子（兩家各一半）
    const FL2 = [at(0, 0), at(w, 0), at(w, -DA), at(0, -DA)], fl = sp.floor || C('#b9795f'); fan(FT, FL2.map((p) => [p[0], FLO, -p[1]]), fl, 1, FL2.map((p) => [p[0] / 1.2, p[1] / 1.2])); bx(nw, 0, w, -0.6, FLO, -0.3, 0.012, shade(C('#b7b3a8'), 1.1), 'f');  // 地磚、前緣的水泥邊
    fan(W, FL2.slice().reverse().map((p) => [p[0], yb + 0.12, -p[1]]), sp.ceil || paint('#d9d5c9', 1.1), 0.55);                                                                 // 天花板
    const inner = sp.inner || shade(pier, 0.92), fr = sp.front || [{ k: 'gate', x0: 0.3, x1: w - 0.3 }], hs = fr.map((q) => ({ x0: q.x0, x1: q.x1, y0: -0.6, y1: q.y1 ?? 2.35 })).sort((p, q) => p.x0 - q.x0); wall(W, G, 0, w, -0.6, yb + 0.12, hs, inner, { z: -DA + 0.1, depth: 0.1, m: 0, k: 0.8 }); for (const q of fr) T.door(q);
    const seg = (p, q) => { const u = at(...p), v = at(...q); WD.addSeg(u[0], -u[1], v[0], -v[1], true); }; seg([0, -DA + 0.1], [w, -DA + 0.1]); seg([w, -dep], [0, -dep]); for (const x of [0, w]) { const p = at(x, -0.2); WD.addCircle(p[0], -p[1], 0.24); }
    if (WD.addArcade) WD.addArcade(FL2.map((p) => [p[0], -p[1]]), base + FLO);
    // ---- 屋頂和側牆
    const zr = -dep * 0.45, yr = h + (flat ? 0 : rf.rise), low = 4.4, sc = sp.side || shade(col, 0.96);
    const side = (H, end, ws, z2x) => {   // z2x：深度 z → 這道牆的 x
      if (!end) { panel(W, H, 0, dep, low, h, 0, null, sc, 0.96); } else {
        const X = [z2x(0), z2x(-DA)].sort((p, q) => p - q), bk = [z2x(-DA), z2x(-dep)].sort((p, q) => p - q); wall(W, H, bk[0], bk[1], -0.8, yl, (sp.dE || []).filter(() => 0), sp.endCol || sc, { m: 0 }); H.box(W, X[0], X[1], yb, yl, -0.4, 0, sp.beam || pier, 'fbd', 0); wall(W, H, 0, dep, yl, h, (ws || []).map((q) => ({ x0: q.x0, x1: q.x1, y0: q.y0, y1: q.y1 })), sc, { depth: 0.11, m: 0 }); for (const q of ws || []) T.win(q, H); }
      if (!flat) { const g = [[z2x(0), h], [z2x(zr), yr], [z2x(-dep), h]]; fan(W, (g[0][0] < g[2][0] ? [g[0], g[2], g[1]] : [g[2], g[0], g[1]]).map(([x, y]) => H.p(x, y, 0)), sc, 0.94); }
      if (end) { const p = at(z2x === zE ? 0 : w, -DA), q = at(z2x === zE ? 0 : w, -dep); WD.addSeg(p[0], -p[1], q[0], -q[1], true); }
    }, zE = (z) => dep + z, zV = (z) => -z;
    side(E, sp.endE, sp.wE, zE); side(V, sp.endW, sp.wW, zV);
    { const p = at(w, -dep), q = at(0, -dep), l = w, H = new Frame(p[0], -p[1], (q[0] - p[0]) / l, -(q[1] - p[1]) / l, -nx, ny); panel(W, H, 0, w, 0, h, 0, null, shade(col, 0.9), 0.9); }                                                   // 後牆
    if (flat) { const y = h - rf.back, q = [at(0, -0.2), at(w, -0.2), at(w, -dep), at(0, -dep)]; fan(Q, q.map((p) => [p[0], y, -p[1]]), rf.col || C('#8f8f8a'), 0.9); if (rf.back > 0.05) { bx(W, 0, w, y, h, -0.2, 0, col, 'b', 0.8); bx(Q, -0.01, w + 0.01, h, h + 0.07, -0.24, rf.lip ?? 0.05, rf.fas || trim, 'fblrtd'); } }
    else { const ov = rf.over, sl = rf.rise / -zr, ye = h - ov * sl, c = rf.col, m = rf.k === 'zinc' ? Math.round(w / 0.42) : 1, g = w / m, L1 = Math.hypot(zr - ov, yr - ye) / 2.4, U = (x, v) => [x / 2.4, v];
      for (let i = 0; i < m; i++) { const xa = g * i, xb = xa + g, k = rf.k === 'zinc' ? (i % 2 ? 1.08 : 0.9) : 1, X = rf.k === 'zinc' ? Q : R; fan(X, [G.p(xa, ye, ov), G.p(xb, ye, ov), G.p(xb, yr, zr), G.p(xa, yr, zr)], c, k, [U(xa, 0), U(xb, 0), U(xb, L1), U(xa, L1)]); if (!i) fan(X, [G.p(w, h, -dep), G.p(0, h, -dep), G.p(0, yr, zr), G.p(w, yr, zr)], c, 0.92, [U(0, 0), U(w, 0), U(w, L1), U(0, L1)]); }
      bx(Q, 0, w, ye - 0.12, ye + 0.02, ov - 0.03, ov + 0.02, rf.fas || shade(C('#6a5344'), 1.1), 'flrd'); fan(W, [G.p(0, h - 0.01, 0), G.p(w, h - 0.01, 0), G.p(w, ye - 0.06, ov), G.p(0, ye - 0.06, ov)], sp.soffit || paint('#cfcabd', 1.1), 0.6); }
    if (more) more(T);
  };
  // 全部蓋完要呼叫一次：乾淨的白牆不要灰泥貼圖的大理石紋
  B.done = () => { for (const [X, n] of clean) for (let j = n; j < X.u.length; j++) X.u[j] *= 0.0008; };
  return B;
}
