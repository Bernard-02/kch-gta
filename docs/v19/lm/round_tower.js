// 圓塔（Round Tower，1886）：白色兩層樓房，正面兩座胖胖的圓塔夾著中間凹進去的一面平牆，
// 上面一整片紅陶瓦頂，屋簷順著圓塔彎出去。中間牆上有菱形的「A.D. 1886」。
// 參考：/home/claude/refs/landmarks/roundtower_front.jpg、roundtower_search.jpg
import { C, LIME, Frame, shade, wall, row, shutters, glazing, panel, band, rectWalls, cyl, fan, hipRoof } from '../lmkit.js';
const TAU = Math.PI * 2, RAD = Math.PI / 180;

export default function build(site, kit) {
  const F = site.F, W = site.W, D = site.D;
  const P = site.K('lwall'), L = site.K('parts'), Q = site.K('prop'), R = site.K('tile'), S = site.K('lsign'), n = site.N('prop'), nt = site.N('lwall'), rt = site.N('tile');
  const white = LIME, base = shade(LIME, 0.8), grey = C('#a3abb0'), dark = C('#1f2022'), eave = C('#3b3836'), red = shade(C('#b5553c'), 1.25), cap = shade(C('#b5553c'), 1.35), wood = C('#8f999d');
  const MID = 3.85, EY = 7.9, r = 2.3, ER = 2.85;                    // 腰線、簷口高度；圓塔半徑、簷口半徑
  const tx = W / 2 - ER, tz = D / 2 - ER;                            // 圓塔圓心
  const x0 = -5.2, x1 = 5.2, z0 = -D / 2 + 0.9, z1 = 7.8, TOP = 8.35, zr = 7.3;  // 主體（zr：主屋頂算到哪裡，比牆退一點，前面兩個角才會藏在圓錐裡）

  // 窗：灰色窗框（凸出一點）、裡面格子玻璃。cols：左右分幾扇；G 的 z = zf 是玻璃的位置
  const win = (G, a, b, c, d, zf, cols = 1) => {
    for (let i = 0; i < cols; i++) glazing(L, G, a + (b - a) * i / cols, a + (b - a) * (i + 1) / cols, c, d, zf, grey);
    const t = 0.08, z = zf + 0.05, f = (p, q, u, v, s) => G.box(n, p, q, u, v, zf, z, grey, s, 0);
    f(a, b, d - t, d, 'fd'); f(a, b, c, c + t, 'ft'); f(a, a + t, c + t, d - t, 'fr'); f(b - t, b, c + t, d - t, 'fl');
    for (let i = 1; i < cols; i++) { const x = a + (b - a) * i / cols; f(x - 0.045, x + 0.045, c + t, d - t, 'flr'); }
  };
  // 玻璃格子門：下半截木板、上半截玻璃
  const door = (G, a, b, d, zf) => {
    win(G, a, b, 0.75, d, zf); panel(Q, G, a, b, 0.1, 0.75, zf, null, wood);
    G.box(n, a + 0.12, b - 0.12, 0.2, 0.65, zf, zf + 0.03, shade(wood, 0.82), 'flrtd', 0); G.box(n, b - 0.17, b - 0.13, 1.0, 1.25, zf + 0.05, zf + 0.12, dark, 'flrtd', 0);
  };

  // ================================================================ 圓塔
  // 圓牆上開一個平的洞：洞的那一段弧只畫上下，洞裡是平的側壁。ops：[{ a 角度, w, y0, y1, draw(G, h) }]
  const drum = (cx, cz, ya, yb, ops) => {
    const arc = (a0, a1, y0, y1) => { if (a1 - a0 > 1e-4 && y1 - y0 > 1e-3) cyl(P, F, cx, cz, r, r, y0, y1, white, { a0, a1, seg: Math.max(1, Math.ceil((a1 - a0) / (TAU / 32))) }); };
    const os = ops.map((o) => ({ ...o, a: o.a * RAD, h: Math.asin(o.w / 2 / r) })).sort((p, q) => p.a - q.a);
    let at = os.length ? os[0].a - os[0].h : 0; const end = at + TAU;
    for (const o of os) {
      arc(at, o.a - o.h, ya, yb); arc(o.a - o.h, o.a + o.h, ya, o.y0); arc(o.a - o.h, o.a + o.h, o.y1, yb); at = o.a + o.h;
      const d = r * Math.cos(o.h), G = frameAt(cx, cz, d, o.a), h = o.w / 2, dp = 0.16;
      fan(P, [G.p(-h, o.y0, 0), G.p(-h, o.y0, -dp), G.p(-h, o.y1, -dp), G.p(-h, o.y1, 0)], white, 0.72);
      fan(P, [G.p(h, o.y0, -dp), G.p(h, o.y0, 0), G.p(h, o.y1, 0), G.p(h, o.y1, -dp)], white, 0.72);
      const sg = Math.max(1, Math.ceil(2 * o.h / (TAU / 32))), rim = (y) => { const q = []; for (let i = 0; i <= sg; i++) { const t = o.a + o.h - 2 * o.h * i / sg; q.push(F.p(cx + Math.cos(t) * r, y, cz + Math.sin(t) * r)); } return q; };
      fan(P, [G.p(-h, o.y0, -dp), ...rim(o.y0), G.p(h, o.y0, -dp)], white, 0.85);
      fan(P, [G.p(h, o.y1, -dp), ...rim(o.y1).reverse(), G.p(-h, o.y1, -dp)], white, 0.55);
      o.draw(G, h, -dp + 0.01, o);
    }
    arc(at, end, ya, yb);
  };
  // 圓面上某個角度的牆面座標：x 往右、z 往外
  const frameAt = (cx, cz, d, a) => { const c = Math.cos(a), s = Math.sin(a), p = F.p(cx + c * d, 0, cz + s * d); return new Frame(p[0], p[2], F.tx * s - F.nx * c, F.tz * s - F.nz * c, F.tx * c + F.nx * s, F.tz * c + F.nz * s); };
  const w1 = (G, h, z, o) => win(G, -h, h, o.y0, o.y1, z), d1 = (G, h, z, o) => door(G, -h, h, o.y1, z);
  const up = (a) => ({ a, w: 0.92, y0: 4.95, y1: 6.45, draw: w1 });
  for (const s of [-1, 1]) {
    const cx = s * tx;
    drum(cx, tz, 0, MID, s < 0 ? [{ a: 38, w: 0.85, y0: 0.1, y1: 2.45, draw: d1 }] : [{ a: 104, w: 1.15, y0: 0.1, y1: 2.45, draw: d1 }]);
    drum(cx, tz, MID, TOP - 0.2, s < 0 ? [up(74), up(172)] : [up(94), up(8)]);
    cyl(P, F, cx, tz, r + 0.05, r + 0.05, MID - 0.03, MID + 0.09, white, { seg: 32, top: true, bottom: true });    // 腰線
    for (const a of s < 0 ? [108, 168] : [52, 12]) { const G = frameAt(cx, tz, r, a * RAD); G.box(n, -0.07, 0.07, 0.95, 1.6, -0.05, 0.014, dark, 'f', 0); }
    // 左塔外側那扇窗推開的窗扇
    if (s < 0) { const G = frameAt(cx, tz, r + 0.02, 172 * RAD); for (const e of [-1, 1]) G.box(n, e * 0.5 - 0.02, e * 0.5 + 0.02, 5.0, 6.4, 0, 0.42, grey, 'flrtd', 0); }
    site.post(cx, tz, r);
  }

  // ================================================================ 主體
  for (const { G, w, side } of rectWalls(F, x0, x1, z0, z1)) {
    const k = side === 'front' ? 1 : side === 'back' ? 0.84 : 0.92;
    if (side === 'front') {                                            // 兩塔中間凹進去的那一面
      const c = w / 2, lo = [{ x0: c - 1.13, x1: c + 1.13, y0: 0.95, y1: 2.5 }], hi = [-0.72, 0.72].map((o) => ({ x0: c + o - 0.41, x1: c + o + 0.41, y0: 4.95, y1: 6.3 }));
      wall(P, G, 0, w, 0, MID, lo, white, { k, depth: 0.14 }); wall(P, G, 0, w, MID, 8.02, hi, white, { k, depth: 0.14 });
      win(G, lo[0].x0, lo[0].x1, lo[0].y0, lo[0].y1, -0.13, 3);
      for (const h of hi) { win(G, h.x0, h.x1, h.y0, h.y1, -0.13); G.box(nt, h.x0 - 0.06, h.x1 + 0.06, h.y0 - 0.12, h.y0, 0, 0.09, white, 'flrtd', 0); }
      band(P, G, c - 1.7, c + 1.7, MID - 0.03, 0.12, 0.05, white);
      // 菱形飾板：外框一層、裡面一層有字的
      const cy = 4.42, dia = (R1, z) => [[0, -R1], [R1, 0], [0, R1], [-R1, 0]].map(([x, y]) => [c + x, cy + y, z]), Z = (p, z) => G.p(p[0], p[1], z);
      const plate = (R1, za, zb, B, col, uv) => { const q = dia(R1, 0); fan(B, q.map((p) => Z(p, zb)), col, 1, uv); q.forEach((p, i) => { const m = q[(i + 1) % 4]; fan(P, [Z(m, za), Z(m, zb), Z(p, zb), Z(p, za)], white, i < 1 || i > 2 ? 0.6 : 0.95); }); };
      plate(0.55, 0, 0.08, P, shade(LIME, 0.62));
      const u = kit.art(200, 200, plaque), um = (u[0] + u[2]) / 2, vm = (u[1] + u[3]) / 2;
      plate(0.45, 0.08, 0.12, S, LIME, [[um, u[1]], [u[2], vm], [um, u[3]], [u[0], vm]]);
      continue;
    }
    // 側面和背面：靠近圓塔那一端不開窗
    const a = side === 'right' ? 3.4 : 0.5, b = side === 'left' ? w - 3.4 : w - 0.5, nn = side === 'back' ? 3 : 5;
    const hi = row(a, b, { n: nn, w: 0.85, y0: 4.95, y1: 6.3 }), lo = row(a, b, { n: nn, w: 0.85, y0: 1.0, y1: 2.5 }), dr = side === 'back' ? 1 : -1;
    if (dr >= 0) { lo[dr].x0 -= 0.15; lo[dr].x1 += 0.15; lo[dr].y0 = 0.1; }
    wall(P, G, 0, w, 0, MID, lo, white, { k, depth: 0.16 }); wall(P, G, 0, w, MID, TOP, hi, white, { k, depth: 0.16 });
    band(P, G, -0.05, w + 0.05, MID - 0.03, 0.12, 0.05, white, 'ftd', k);
    [...hi, ...lo].forEach((h) => {
      if (h.y0 < 0.5) { shutters(L, G, h.x0, h.x1, h.y0, h.y1, -0.15, wood, 2); G.box(P, h.x0 - 0.2, h.x1 + 0.2, 0, 0.1, 0, 0.5, base, 'flrt'); return; }
      win(G, h.x0, h.x1, h.y0, h.y1, -0.15); G.box(nt, h.x0 - 0.06, h.x1 + 0.06, h.y0 - 0.1, h.y0, 0, 0.08, white, 'flrtd', 0, k);
    });
    cyl(n, F, side === 'right' ? x1 + 0.08 : x0 - 0.08, -1.0, 0.055, 0.055, 0, EY, shade(LIME, 0.62), { seg: 6, m: 0 });   // 落水管
  }

  // ================================================================ 屋頂
  // 主體四坡頂；圓塔各一個矮圓錐，簷口高度一樣，後半埋進主屋頂裡，看起來是同一片
  const over = 0.9, sl = (TOP - EY) / over, rise = sl * (x1 - x0) / 2, top = hipRoof(R, F, x0, x1, z0, zr, TOP, rise, over, red, { ridge: 'z', soffit: eave, SB: Q, fascia: eave });
  const rib = (a, b, s = 0.09) => { // 屋脊、垂脊上那一條筒瓦（a、b：局部座標）
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), px = -dz / l * s, pz = dx / l * s, V = (p, o, y) => F.p(p[0] + px * o, p[1] + y, p[2] + pz * o);
    fan(P, [V(a, 1, -0.03), V(b, 1, -0.03), V(b, 0, s), V(a, 0, s)], cap, 1); fan(P, [V(b, -1, -0.03), V(a, -1, -0.03), V(a, 0, s), V(b, 0, s)], cap, 0.92);
  };
  const X0 = x0 - over, X1 = x1 + over, Z0 = z0 - over, Z1 = zr + over, run = X1;
  rib([0, top, Z1 - run], [0, top, Z0 + run], 0.13);
  for (const s of [-1, 1]) { rib([s * X1, EY, Z0], [0, top, Z0 + run], 0.11); rib([s * X1, EY, Z1], [0, top, Z1 - run], 0.11); }
  const cr = 1.6, seg = 16;
  for (const s of [-1, 1]) {
    const cx = s * tx, y = EY + 0.02, q = (a, rr, yy) => F.p(cx + Math.cos(a) * rr, yy, tz + Math.sin(a) * rr), V = (rr) => (ER - rr) * 1.15 / 2.4;
    for (let i = 0; i < seg; i++) {
      const a0 = TAU * i / seg, a1 = TAU * (i + 1) / seg, k = 0.88 + 0.12 * Math.sin((a0 + a1) / 2), h = ER * Math.tan(Math.PI / seg) / 2.4;
      fan(R, [q(a1, ER, y), q(a0, ER, y), F.p(cx, y + cr, tz)], red, k, [[-h, 0], [h, 0], [0, V(0)]]);
      if (i % 2 === 0) rib([cx + Math.cos(a0) * ER, y, tz + Math.sin(a0) * ER], [cx, y + cr, tz], 0.065);
    }
    cyl(P, F, cx, tz, 0.2, 0.06, y + cr - 0.08, y + cr + 0.12, cap, { seg: 8, m: 0, top: true });
    cyl(Q, F, cx, tz, ER - 0.05, ER - 0.02, EY - 0.18, y, eave, { seg, m: 0, bottom: true, k0: 0.9 });
    // 簷口一顆一顆的瓦當（只做露在外面的那一段）
    for (let i = 0; i < 54; i++) { const a = TAU * i / 54, px = cx + Math.cos(a) * ER, pz = tz + Math.sin(a) * ER; if (pz < Z1 && Math.abs(px) < X1) continue; tileEnd(frameAt(cx, tz, ER - 0.05, a), 0, y); }
  }
  function tileEnd(G, x, y) { G.box(rt, x - 0.08, x + 0.08, y - 0.03, y + 0.08, -0.25, 0.05, cap, 'flrtd', 0); }
  for (const { G, w, side } of rectWalls(F, X0, X1, Z0, Z1)) {
    for (let x = 0.15; x < w; x += 0.34) {
      const p = side === 'front' ? [X0 + x, Z1] : side === 'right' ? [X1, Z1 - x] : side === 'left' ? [X0, Z0 + x] : null;
      if (p && Math.hypot(Math.abs(p[0]) - tx, p[1] - tz) < ER) continue;
      tileEnd(G, x, EY);
    }
  }
  // 門口的小台階
  for (const [cx, a, w] of [[-tx, 38, 0.6], [tx, 104, 0.8]]) frameAt(cx, tz, r - 0.1, a * RAD).box(P, -w, w, 0, 0.1, 0, 0.6, base, 'flrt');

  // ---- 碰撞
  site.solid(x0, x1, z0, z1);
}

// 菱形飾板上的字（只有中間的菱形會露出來）
function plaque(g, w, h) {
  g.fillStyle = '#eeebe1'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#55534d'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `700 ${h * 0.17}px Georgia, "Times New Roman", serif`; g.fillText('A.D.', w / 2, h * 0.38);
  g.font = `700 ${h * 0.22}px Georgia, "Times New Roman", serif`; g.fillText('1886', w / 2, h * 0.57);
}
