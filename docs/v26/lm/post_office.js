// 古晉郵政總局（Pejabat Pos Besar Kuching，1931）：沿著大路一長條白色的兩層樓。樓下整排圓拱騎樓、深灰色的牆腳，
// 樓上每個拱對一扇格子窗、窗上一個小氣孔；正中六座柱墩、十根兩層樓高的凹槽圓柱（外側再各一根方柱）撐著一大片三角山牆，
// 山牆後面是一階一階的屋頂間和一根很高的白旗桿。左端切角，開一個灰白相間拱石的大門，門上一圈灰色雨庇。
// 參考：/home/claude/refs/landmarks/postoffice_*.jpg（照片裡柱列幾乎和牆面齊平，所以只凸出大約 1.2 公尺，沒有做成很深的門廊）
import { C, LIME, shade, wall, shutters, glazing, panel, cyl, hipRoof, hood, box, fan, Frame } from '../lmkit.js';

// 拱的 seg 一律用奇數：wall() 用偶數時，拱頂右邊那一小片的法線會算成 0、變成黑色
export default function build(site, kit) {
  const F = site.F;
  const P = site.K('lwall'), nt = site.N('lwall'), L = site.K('parts'), Q = site.K('prop'), nq = site.N('prop'), A = site.K('awn'), T = site.K('tile');
  const white = LIME, grey = C('#6b7178'), dado = C('#5c626b'), dark = C('#1c1f1f'), roofC = shade(C('#7d8182'), 1.1), cap = C('#6d7072'), door = C('#8d9290'), pane = C('#829c9b');
  const ZF = 14.2, TH = 0.6, ZI = 10.9, FL = 0.14;          // 正面牆、牆厚、騎樓裡面那道牆、騎樓地板
  const H1 = 4.6, HV = 7.85, HC = 8.95, HT = 9.45, HP = 9.95; // 二樓、氣孔那一段的底、簷口底、簷口頂、女兒牆頂
  const XL = -42, XR = 41.6, XA = -37.4, ZA = 9.6, ZB = -4.8, XW = 19.8, ZW = -15.1; // 左右、切角、後牆、右後方加深的那一塊
  const CX = (XA + XR) / 2, PW = 10.9, BAY = 3.2, NB = 7;    // 門廊中心、門廊半寬、騎樓一格多寬、一邊幾格

  // 外框（從外面看由左到右繞一圈）
  const plan = [[XL, ZA], [XA, ZF], [XR, ZF], [XR, ZW], [XW, ZW], [XW, ZB], [XL, ZB]];
  const planP = [[XL, ZA], [XA, ZF], [CX - PW, ZF], [CX - PW, 15.2], [CX + PW, 15.2], [CX + PW, ZF], [XR, ZF], [XR, ZW], [XW, ZW], [XW, ZB], [XL, ZB]]; // 門廊往外凸的簷口線
  // 兩點之間的牆面座標（a 左、b 右，從外面看）
  const edge = (a, b) => {
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / w, tz = (b[1] - a[1]) / w, p = F.p(a[0], 0, a[1]), nx = -tz, nz = tx;
    return { w, G: new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz) };
  };
  // 線腳：把一個斷面 [凸出多少, 高度]（由下往上）沿著平面折線掃過去，轉角自動斜接
  const sweep = (B, pts, prof, col, closed = true) => {
    const n = pts.length, N = pts.map((a, i) => { const b = pts[(i + 1) % n], w = Math.hypot(b[0] - a[0], b[1] - a[1]); return [-(b[1] - a[1]) / w, (b[0] - a[0]) / w]; });
    const off = pts.map((p, i) => {
      let a = N[(i + n - 1) % n], b = N[i];
      if (!closed && i === 0) a = b; if (!closed && i === n - 1) b = a;
      const q = 1 + a[0] * b[0] + a[1] * b[1]; return [(a[0] + b[0]) / q, (a[1] + b[1]) / q];
    });
    const at = (i, d, y) => F.p(pts[i][0] + off[i][0] * d, y, pts[i][1] + off[i][1] * d);
    for (let i = 0; i < (closed ? n : n - 1); i++) {
      const j = (i + 1) % n, w = Math.hypot(pts[j][0] - pts[i][0], pts[j][1] - pts[i][1]) / 3; let v = 0;
      for (let s = 0; s < prof.length - 1; s++) {
        const [d0, y0] = prof[s], [d1, y1] = prof[s + 1], v1 = v + Math.hypot(d1 - d0, y1 - y0) / 3, k = y1 > y0 + 1e-4 ? 1 : d1 > d0 ? 0.62 : 0.97;
        fan(B, [at(i, d0, y0), at(j, d0, y0), at(j, d1, y1), at(i, d1, y1)], col, k, [[0, v], [w, v], [w, v1], [0, v1]]); v = v1;
      }
    }
    if (!closed) for (const i of [0, n - 1]) { const e = prof.map(([d, y]) => at(i, d, y)); fan(B, i ? e : e.reverse(), col, 0.9); }
  };
  // 上寬下窄的拱心石
  const keystone = (B, G, cx, y0, y1, w0, w1, pr, col) => {
    const p = (x, y, z) => G.p(cx + x, y, z), a = w0 / 2, b = w1 / 2;
    fan(B, [p(-a, y0, pr), p(a, y0, pr), p(b, y1, pr), p(-b, y1, pr)], col);
    fan(B, [p(a, y0, pr), p(a, y0, 0), p(b, y1, 0), p(b, y1, pr)], col, 0.85); fan(B, [p(-a, y0, 0), p(-a, y0, pr), p(-b, y1, pr), p(-b, y1, 0)], col, 0.85);
    fan(B, [p(-b, y1, pr), p(b, y1, pr), p(b, y1, 0), p(-b, y1, 0)], col); fan(B, [p(-a, y0, 0), p(a, y0, 0), p(a, y0, pr), p(-a, y0, pr)], col, 0.55);
  };
  // 小門上的門框和三角楣
  const gablet = (G, cx, hw, y) => {
    for (const s of [-1, 1]) G.box(P, cx + s * (hw + 0.14) - 0.14, cx + s * (hw + 0.14) + 0.14, 0, y, 0, 0.1, white, 'flr', 3);
    G.box(P, cx - hw - 0.4, cx + hw + 0.4, y, y + 0.24, 0, 0.2, white, 'flrtd');
    const b = hw + 0.55, y0 = y + 0.24, y1 = y0 + 0.62, p = (x, yy, z) => G.p(cx + x, yy, z);
    G.box(P, cx - b, cx + b, y0, y0 + 0.1, 0, 0.32, white, 'flrtd');
    fan(P, [p(-b + 0.1, y0 + 0.1, 0.16), p(b - 0.1, y0 + 0.1, 0.16), p(0, y1 - 0.08, 0.16)], white, 0.88);
    for (const s of [-1, 1]) {
      const lo = [s * b, y0 + 0.1], hi = [0, y1], q = s < 0 ? [lo, hi] : [hi, lo], f = (o, z) => q.map(([x, yy]) => p(x, yy + o, z));
      const [a0, a1] = f(0, 0.32), [c0, c1] = f(0.12, 0.32), [d0, d1] = f(0.12, 0), [e0, e1] = f(0, 0.1);
      fan(P, [a0, a1, c1, c0], white); fan(P, [c0, c1, d1, d0], white, 0.95); fan(P, [e0, e1, a1, a0], white, 0.6);
    }
  };
  // 樓上一扇格子窗
  const window2 = (G, h, k = 1) => {
    const c = (h.x0 + h.x1) / 2, z = -0.2;
    glazing(L, G, h.x0, c, h.y0, h.y1, z, pane, k); glazing(L, G, c, h.x1, h.y0, h.y1, z, pane, k);
    for (const [a, b, y0, y1] of [[h.x0, h.x0 + 0.07, h.y0, h.y1], [h.x1 - 0.07, h.x1, h.y0, h.y1], [h.x0, h.x1, h.y1 - 0.07, h.y1], [h.x0, h.x1, h.y0, h.y0 + 0.07]]) G.box(nq, a, b, y0, y1, z, z + 0.06, grey, 'f', 0);
    G.box(nt, h.x0 - 0.1, h.x1 + 0.1, h.y0 - 0.12, h.y0, 0, 0.1, white, 'flrtd', 0);
  };
  // 一道牆的二樓：窗一排、氣孔一排
  const upper = (G, x0, x1, cxs, ww, k = 1, hw = ww) => {
    const win = cxs.map((c, i) => { const w = Array.isArray(ww) ? ww[i] : ww; return { x0: c - w / 2, x1: c + w / 2, y0: 5.55, y1: 7.25 }; });
    wall(P, G, x0, x1, H1, HV, win, white, { k, depth: 0.22 });
    const v = win.map((h) => { const w = Math.min(0.45, (h.x1 - h.x0) * 0.4), c = (h.x0 + h.x1) / 2; return { x0: c - w, x1: c + w, y0: 8.12, y1: 8.42 }; });
    wall(P, G, x0, x1, HV, HC, v, white, { k, depth: 0.16 });
    for (const h of win) window2(G, h, k);
    for (const h of v) panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.14, null, dark);
  };

  // ================================================================ 正面
  const fr = edge([XA, ZF], [XR, ZF]), GF = fr.G, gx = (x) => x - XA;         // 局部 x → 牆面 x
  const gi = edge([XA, ZI], [XR, ZI]).G, gb = edge([XR, ZF - TH], [XA, ZF - TH]).G; // 騎樓裡面那道牆、正面牆的背面
  for (const s of [-1, 1]) {
    const xe = s < 0 ? XA : XR, xp = CX + s * PW, xa = Math.min(xe, xp), xb = Math.max(xe, xp);
    const xDoor = CX + s * (PW + 1.5), xEnd = CX + s * (PW + 3.0 + BAY * NB + 1.55);
    const arches = Array.from({ length: NB }, (_, i) => CX + s * (PW + 3.0 + BAY * (i + 0.5))).sort((a, b) => a - b);
    const AW = 1.225, doors = [xDoor, xEnd], y0 = 0;
    const holes = [...arches.map((c) => ({ x0: c - AW, x1: c + AW, y0, y1: 4.05, arch: true })), ...doors.map((c) => ({ x0: c - 0.62, x1: c + 0.62, y0, y1: 2.85 }))].sort((a, b) => a.x0 - b.x0);
    const mv = (f) => holes.map((h) => ({ ...h, x0: Math.min(f(h.x0), f(h.x1)), x1: Math.max(f(h.x0), f(h.x1)) }));
    wall(P, GF, gx(xa), gx(xb), 0, H1, mv(gx), white, { depth: TH, seg: 11, kr: 0.8 });
    wall(P, gb, XR - xb, XR - xa, 0, H1, mv((x) => XR - x), white, { depth: 0, seg: 11, k: 0.8 });
    // 牆墩：深灰牆腳、起拱線的線腳、碰撞
    let x = xa; const piers = [];
    for (const h of [...holes, { x0: xb, x1: xb }]) { piers.push([x, h.x0]); x = h.x1; }
    for (const [a, b] of piers) {
      box(P, F, a - 0.03, b + 0.03, 0, 1.15, ZF - TH - 0.03, ZF + 0.06, dado, 'fblrt');
      if (b - a < 1) { box(P, F, a - 0.07, b + 0.07, 2.62, 2.82, ZF - TH - 0.06, ZF + 0.08, white, 'fblrtd'); box(nt, F, a - 0.04, b + 0.04, 2.48, 2.56, ZF - TH - 0.03, ZF + 0.045, white, 'flrtd'); }
      site.solid(a, b, ZF - TH, ZF);
    }
    for (const c of arches) { hood(nt, GF, gx(c), 4.05 - AW, AW, 0.16, 0.045, white, { seg: 11 }); keystone(P, GF, gx(c), 3.95, 4.72, 0.26, 0.44, 0.24, grey); }
    for (const c of doors) gablet(GF, gx(c), 0.62, 2.85);
    upper(GF, gx(xa), gx(xb), [...arches, ...doors].sort((a, b) => a - b).map(gx), [...arches, ...doors].sort((a, b) => a - b).map((c) => (doors.includes(c) ? 0.75 : 1.3)));
    // 騎樓裡面的牆：每格一扇拱形格窗，中間那格是門
    const inn = [...arches.map((c, i) => ({ c, d: i === 3 })), { c: xDoor, d: false, none: true }, { c: xEnd, none: true }].filter((o) => !o.none).map(({ c, d }) => ({ x0: gx(c) - 0.7, x1: gx(c) + 0.7, y0: d ? FL : 1.3, y1: 3.6, arch: true, d }));
    wall(P, gi, gx(xa), gx(xb), 0, H1, inn, white, { k: 0.9, depth: 0.22, seg: 9 });
    let q = gx(xa);
    for (const h of [...inn.filter((o) => o.d), { x0: gx(xb), x1: gx(xb) }]) { gi.box(P, q, h.x0, 0, 1.2, 0, 0.04, dado, 'flrt'); q = h.x1; }
    for (const h of inn) {
      if (h.d) { shutters(L, gi, h.x0, h.x1, h.y0, 2.6, -0.2, door, 2); glazing(L, gi, h.x0, h.x1, 2.6, h.y1, -0.2, pane); }
      else for (let i = 0; i < 2; i++) glazing(L, gi, h.x0 + 0.7 * i, h.x0 + 0.7 * (i + 1), h.y0, h.y1, -0.2, shade(pane, 0.8));
    }
    // 騎樓的天花板、盡頭的牆
    fan(P, [F.p(xa, 4.5, ZI - 0.8), F.p(xb, 4.5, ZI - 0.8), F.p(xb, 4.5, ZF - 0.05), F.p(xa, 4.5, ZF - 0.05)], white, 0.75); // 往兩邊牆裡多伸一點，牆頂才不會漏光
    fan(P, [F.p(xa, 5.1, ZI - 1.5), F.p(xb, 5.1, ZI - 1.5), F.p(xb, 5.1, ZF - 0.3), F.p(xa, 5.1, ZF - 0.3)], white, 0.75); // 藏在樓板裡、只負責擋太陽（陰影有偏移量，貼著天花板的那一條會漏光）
    const e = s < 0 ? edge([XA + 0.35, ZF - TH], [XA + 0.35, ZI]) : edge([XR - 0.35, ZI], [XR - 0.35, ZF - TH]);
    wall(P, e.G, 0, e.w, 0, H1, [], white, { k: 0.85 });
    // 門廊兩側：騎樓口上方的側牆
    const r = s < 0 ? edge([xp, ZF], [xp, ZI]) : edge([xp, ZI], [xp, ZF]);
    wall(P, r.G, 0, r.w, 4.5, HC, [], white, { k: 0.92 });
    // 牆端（貼著門廊那一頭）樓下的斷面
    wall(P, r.G, s < 0 ? 0 : r.w - TH, s < 0 ? TH : r.w, 0, 4.5, [], white, { k: 0.92 });
  }
  // 騎樓地板
  const fl = P, fc = C('#c2bdb2'); // 照片裡是灰色的水泥地
  box(fl, F, XA + 0.35, XR - 0.35, 0, FL, ZI, ZF + 0.22, fc, 'flrt', 2.4); box(fl, F, CX - PW - 0.1, CX + PW + 0.1, 0, FL, ZF + 0.22, 15.62, fc, 'flrt', 2.4);
  site.floor(XA + 0.35, XR - 0.35, ZI, ZF + 0.22); site.floor(CX - PW - 0.1, CX + PW + 0.1, ZF + 0.22, 15.62);

  // ================================================================ 正中的門廊
  const pairs = [-9.6, -6.1, -2.2, 2.2, 6.1, 9.6], gaps = [-7.85, -4.15, 0, 4.15, 7.85], ZC = 14.7, Y0 = 1.25, Y1 = 8.0;
  // 有凹槽的圓柱
  const fluted = (x, z, r0, r1, y0, y1, n = 14) => {
    const at = (i, r, y) => { const a = Math.PI * i / n, q = i % 2 ? r * 0.89 : r; return F.p(x + Math.cos(a) * q, y, z + Math.sin(a) * q); };
    for (let i = 0; i < n * 2; i++) fan(P, [at(i + 1, r0, y0), at(i, r0, y0), at(i, r1, y1), at(i + 1, r1, y1)], white, i % 2 ? [0.86, 1, 1, 0.86].reverse() : [1, 0.86, 0.86, 1].reverse());
  };
  const capital = (x, z, r, y0, y1, far) => { // 科林斯式：花籃 + 兩圈葉子 + 四角的渦卷 + 頂板
    const h = y1 - y0; cyl(P, F, x, z, r * 0.95, r * 1.2, y0, y1 - 0.12, white, { seg: 10, k0: 0.8 }); cyl(P, F, x, z, r * 1.12, r * 1.12, y0 - 0.07, y0, white, { seg: 10, top: true, bottom: true });
    const leaf = (B, a, ya, yb, ri, ro, w) => {
      const c = Math.cos(a), s = Math.sin(a), p = (rr, t, y) => F.p(x + c * rr - s * t, y, z + s * rr + c * t);
      fan(B, [p(ri, w, ya), p(ri, -w, ya), p(ro, -w * 0.8, yb), p(ro, w * 0.8, yb)], white, [0.75, 0.75, 1.02, 1.02]); fan(B, [p(ro, w * 0.8, yb), p(ro, -w * 0.8, yb), p(ri, -w * 0.8, yb - 0.02), p(ri, w * 0.8, yb - 0.02)], white, 0.8);
      fan(B, [p(ri, -w, ya), p(ri, -w * 0.8, yb - 0.02), p(ro, -w * 0.8, yb)], white, 0.6); fan(B, [p(ri, w, ya), p(ro, w * 0.8, yb), p(ri, w * 0.8, yb - 0.02)], white, 0.6);
    };
    for (let i = 0; i < 8; i++) { leaf(nt, i * Math.PI / 4, y0, y0 + h * 0.42, r * 0.98, r * 1.3, 0.1); leaf(nt, (i + 0.5) * Math.PI / 4, y0 + h * 0.3, y0 + h * 0.74, r * 1.05, r * 1.42, 0.11); }
    for (let i = 0; i < 4; i++) leaf(P, (i + 0.5) * Math.PI / 2, y0 + h * 0.5, y1 - 0.12, r * 1.05, r * 1.72, 0.09);
    box(P, F, x - r * 1.36, x + r * 1.36, y1 - 0.12, y1, z - r * 1.36, z + r * 1.36, white, 'fblrd');
  };
  for (const c of pairs) {
    const X = CX + c, w = 1.12;
    box(P, F, X - w - 0.06, X + w + 0.06, 0, 0.3, ZC - 0.72, ZC + 0.72, dado, 'fblrt'); box(P, F, X - w, X + w, 0.3, Y0 - 0.14, ZC - 0.64, ZC + 0.64, dado, 'fblr'); box(P, F, X - w - 0.06, X + w + 0.06, Y0 - 0.14, Y0, ZC - 0.7, ZC + 0.7, dado, 'fblrtd');
    site.solid(X - w - 0.06, X + w + 0.06, ZC - 0.72, ZC + 0.72);
    for (const d of [-0.6, 0.6]) {
      const x = X + d, r = 0.43;
      box(P, F, x - 0.56, x + 0.56, Y0, Y0 + 0.14, ZC - 0.56, ZC + 0.56, white, 'fblrt');
      if (Math.abs(c + d) > 10) { // 最外側是方柱
        box(P, F, x - 0.4, x + 0.4, Y0 + 0.14, Y1 - 0.75, ZC - 0.4, ZC + 0.4, white, 'fblr'); box(P, F, x - 0.5, x + 0.5, Y0 + 0.14, Y0 + 0.36, ZC - 0.5, ZC + 0.5, white, 'fblrt');
      } else {
        cyl(P, F, x, ZC, r * 1.27, r * 1.27, Y0 + 0.14, Y0 + 0.28, white, { seg: 14, top: true, k0: 0.85 }); cyl(P, F, x, ZC, r * 1.14, r * 1.02, Y0 + 0.28, Y0 + 0.42, white, { seg: 14, k0: 0.8 });
        fluted(x, ZC, r, r * 0.86, Y0 + 0.4, Y1 - 0.75);
      }
      capital(x, ZC, r * 0.9, Y1 - 0.75, Y1);
    }
  }
  // 柱子後面的牆：樓下五扇灰門、上面半圓窗和拱心石；樓上是凹進去的一排深色大窗
  {
    const a = gx(CX - PW), b = gx(CX + PW), low = gaps.map((c) => ({ x0: gx(CX + c) - 1.0, x1: gx(CX + c) + 1.0, y0: 3.1, y1: 4.1, arch: true })), up = gaps.map((c) => ({ x0: gx(CX + c) - 1.5, x1: gx(CX + c) + 1.5, y0: 5.5, y1: 7.7 }));
    wall(P, gi, a, b, 0, 2.95, low.map((h) => ({ ...h, y0: FL, y1: 2.8, arch: false })), white, { k: 0.95, depth: 0.3 });
    wall(P, gi, a, b, 2.95, 5.2, low, white, { k: 0.95, depth: 0.22, seg: 9 });
    wall(P, gi, a, b, 5.2, HC, up, white, { k: 0.95, depth: 0.45 });
    gi.box(P, a, b, 5.12, 5.3, 0, 0.12, white, 'ftd');
    let q = a;
    for (const h of [...low, { x0: b }]) { gi.box(P, q, h.x0, 0, 1.2, 0, 0.05, dado, 'flrt'); q = h.x1; }
    for (const h of low) {
      const c = (h.x0 + h.x1) / 2;
      shutters(L, gi, h.x0, h.x1, FL, 2.8, -0.28, door, 2, 0.9); glazing(L, gi, h.x0, c, 3.1, 4.1, -0.2, shade(pane, 0.7)); glazing(L, gi, c, h.x1, 3.1, 4.1, -0.2, shade(pane, 0.7));
      gi.box(P, h.x0 - 0.25, h.x1 + 0.25, 2.85, 3.08, 0, 0.14, white, 'flrtd'); keystone(P, gi, c, 4.02, 4.95, 0.34, 0.5, 0.16, grey);
      for (const s of [-1, 1]) gi.box(P, c + s * 1.1 - 0.1, c + s * 1.1 + 0.1, 1.2, 2.85, 0, 0.07, grey, 'flr');
    }
    for (const h of up) for (let i = 0; i < 3; i++) glazing(L, gi, h.x0 + i, h.x0 + i + 1, h.y0, h.y1, -0.42, shade(pane, 0.75));
    const uv = kit.label('PEJABAT POS BESAR KUCHING', { w: 2.0, h: 0.22, bg: '#26292b', fg: '#e9e6da', px: 110 });
    panel(site.K('lsign'), gi, gx(CX) - 1.0, gx(CX) + 1.0, 2.855, 3.075, 0.155, uv);
  }
  // 簷部：樑（柱頂到簷口）、天花板
  box(P, F, CX - PW, CX + PW, Y1, HC, ZF, 15.2, white, 'fblrd'); box(P, F, CX - PW - 0.05, CX + PW + 0.05, Y1 + 0.34, Y1 + 0.44, ZF + 0.01, 15.26, white, 'flrtd');
  fan(P, [F.p(CX - PW - 0.6, HC - 0.3, ZI - 0.8), F.p(CX + PW + 0.6, HC - 0.3, ZI - 0.8), F.p(CX + PW + 0.6, HC - 0.3, ZF + 0.3), F.p(CX - PW - 0.6, HC - 0.3, ZF + 0.3)], white, 0.7);

  // 三角山牆
  const GP = edge([CX, 0], [CX + 1, 0]).G, HW = PW + 0.5, RISE = 3.45, ln = (x) => HT + (1 - Math.abs(x) / HW) * RISE, ZT = 14.85, ZR = 8.5;
  fan(P, [GP.p(-HW, HT, ZT), GP.p(HW, HT, ZT), GP.p(0, HT + RISE, ZT)], white, 0.92, [[0, 0], [7.6, 0], [3.8, 1.2]]);
  for (const s of [-1, 1]) {
    const a = s < 0 ? -HW : 0, b = s < 0 ? 0 : HW, strip = (B, lo, hi, z1, z0, col, f) => {
      const p = (x, o, z) => GP.p(x, ln(x) + o, z), U = [[0, 0], [4, 0], [4, 0.1], [0, 0.1]];
      if (f.includes('f')) fan(B, [p(a, lo, z1), p(b, lo, z1), p(b, hi, z1), p(a, hi, z1)], col, 1, U);
      if (f.includes('d')) fan(B, [p(a, lo, z0), p(b, lo, z0), p(b, lo, z1), p(a, lo, z1)], col, 0.62, U);
      if (f.includes('t')) fan(B, [p(a, hi, z1), p(b, hi, z1), p(b, hi, z0), p(a, hi, z0)], col, 1, U);
    };
    strip(P, 0.1, 0.32, 15.6, ZT, white, 'fd'); strip(P, 0.32, 0.42, 15.68, 15.5, white, 'fd'); strip(P, -0.32, 0.1, 15.12, ZT, white, 'fd');
    strip(A, 0.3, 0.42, 15.68, ZR, roofC, 't');
    const X = s * HW, e = [GP.p(X, HT - 0.05, 15.6), GP.p(X, HT - 0.05, ZR), GP.p(X, HT + 0.42, ZR), GP.p(X, HT + 0.42, 15.6)]; fan(P, s > 0 ? e : [e[1], e[0], e[3], e[2]], white, 0.9);
    for (let i = 1; i < 28; i++) { const x = s * i * 0.4; if (Math.abs(x) < HW - 0.6) GP.box(nt, x - 0.1, x + 0.1, ln(x) - 0.14, ln(x) + 0.14, 15.1, 15.42, white, 'flrd', 0); }
  }
  fan(P, [GP.p(HW, HT, ZR), GP.p(-HW, HT, ZR), GP.p(0, HT + RISE + 0.42, ZR)], white, 0.8);
  // 山牆上的浮雕：盾徽、上面的冠、兩旁往外散開的捲葉
  {
    const zt = ZT, blob = (x, y, rx, ry, h, rot = 0, n = 8) => {
      const pt = (i) => { const a = Math.PI * 2 * i / n, u = Math.cos(a) * rx, v = Math.sin(a) * ry; return GP.p(x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot), zt + 0.012); }, t = GP.p(x, y, zt + h);
      for (let i = 0; i < n; i++) fan(P, [pt(i), pt(i + 1), t], white, 0.8 + 0.25 * Math.max(0, Math.sin(Math.PI * 2 * (i + 0.5) / n)));
    };
    const y = HT + 1.35, sh = [[0, -0.75], [0.42, -0.4], [0.55, 0.05], [0.55, 0.55], [-0.55, 0.55], [-0.55, 0.05], [-0.42, -0.4]];
    fan(P, sh.map(([u, v]) => GP.p(u, y + v, zt + 0.2)), white, 1.02);
    sh.forEach((p0, i) => { const q = sh[(i + 1) % sh.length]; fan(P, [GP.p(p0[0], y + p0[1], zt), GP.p(q[0], y + q[1], zt), GP.p(q[0], y + q[1], zt + 0.2), GP.p(p0[0], y + p0[1], zt + 0.2)], white, 0.72); });
    GP.box(P, -0.55, 0.55, y + 0.05, y + 0.13, zt + 0.2, zt + 0.23, white, 'ftd', 0, 0.75); GP.box(P, -0.05, 0.05, y - 0.6, y + 0.55, zt + 0.2, zt + 0.235, white, 'flr', 0, 0.75);
    blob(0, y + 0.85, 0.42, 0.26, 0.3); blob(-0.3, y + 1.02, 0.13, 0.17, 0.2); blob(0.3, y + 1.02, 0.13, 0.17, 0.2); blob(0, y + 1.14, 0.15, 0.22, 0.24);
    for (const s of [-1, 1]) {
      for (const [u, v, rx, ry, r] of [[0.85, 0.5, 0.36, 0.17, 0.9], [0.95, 0.1, 0.4, 0.19, 0.3], [0.88, -0.35, 0.4, 0.18, -0.5], [1.35, 0.32, 0.34, 0.15, 0.5], [1.45, -0.12, 0.42, 0.18, -0.1], [1.35, -0.55, 0.42, 0.17, -0.35], [1.95, -0.3, 0.38, 0.16, 0.25], [2.05, -0.68, 0.45, 0.16, -0.1], [2.65, -0.62, 0.4, 0.15, 0.3], [3.2, -0.85, 0.42, 0.13, 0], [3.85, -0.9, 0.36, 0.1, 0.1]]) blob(s * u, y + v, rx, ry, 0.19, s * r);
      blob(s * 0.4, y - 0.85, 0.42, 0.14, 0.16, s * 0.25);
    }
  }

  // ================================================================ 左端切角：灰白相間的拱門
  const ch = edge(plan[0], plan[1]);
  {
    const G = ch.G, w = ch.w, c = w / 2, r = 1.3, top = 4.0, sy = top - r;
    wall(P, G, 0, w, 0, H1, [{ x0: c - r, x1: c + r, y0: 0, y1: top, arch: true }], white, { depth: 0.9, seg: 13, kr: 0.85 });
    wall(P, G, c - r, c + r, 0, top, [{ x0: c - 0.9, x1: c + 0.9, y0: 0, y1: 2.45 }], white, { z: -0.9, depth: 0.15, k: 0.9 });
    shutters(L, G, c - 0.9, c + 0.9, 0, 2.45, -1.03, door, 2); G.box(P, c - r, c + r, 2.5, 2.72, -0.9, -0.74, white, 'ftd');
    { const pts = []; for (let i = 0; i <= 10; i++) { const a = Math.PI * i / 10; pts.push(G.p(c + Math.cos(a) * 0.82, 2.76 + Math.sin(a) * 0.82, -0.88)); } fan(Q, pts, dark); hood(P, G, c, 2.76, 0.82, 0.09, -0.8, white); }
    G.box(P, 0, c - r, 0, 1.15, 0, 0.05, dado, 'frt'); G.box(P, c + r, w, 0, 1.15, 0, 0.05, dado, 'flt');
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const x = c + s * (r + 0.31), y = 1.3 + i * 0.52; G.box(P, x - 0.29, x + 0.29, y, y + 0.28, 0, 0.08, grey, 'flrtd'); }
    for (let i = 0; i < 10; i++) { if (i === 4 || i === 5) continue; const a = Math.PI * (i + 0.5) / 10; hood(P, G, c, sy, r + 0.03, 0.55, 0.08, grey, { a0: a - 0.085, a1: a + 0.085, seg: 1 }); }
    keystone(P, G, c, top - 0.05, top + 0.58, 0.42, 0.66, 0.2, grey);
    upper(G, 0, w, [c - 0.85, c + 0.85], 1.3);
  }
  sweep(P, [[XL, 6.4], plan[0], plan[1], [XA + 3.0, ZF]], [[0, 4.62], [0.6, 4.72], [0.6, 4.9], [0, 5.06]], shade(grey, 1.25), false); // 灰色雨庇

  // ================================================================ 左側、右側、後面
  const side = (a, b, k, o) => { // o.first：第一格中心、o.n 幾格、o.bay；o.arch 盲拱（淺的凹拱）
    const { G, w } = edge(a, b), cs = Array.from({ length: o.n }, (_, i) => o.first + i * o.bay), hs = cs.map((c, i) => (o.arch ? { x0: c - 1.15, x1: c + 1.15, y0: 0, y1: 4.05, arch: true } : (o.doors || []).includes(i) ? { x0: c - 0.65, x1: c + 0.65, y0: 0, y1: 2.7, d: true } : { x0: c - 0.6, x1: c + 0.6, y0: 1.45, y1: 3.4 })), ex = o.door ? { x0: o.door - 0.62, x1: o.door + 0.62, y0: 0, y1: 2.85, d: true } : null;
    const all = ex ? [...hs, ex].sort((p, q) => p.x0 - q.x0) : hs;
    wall(P, G, 0, w, 0, H1, all, white, { k, depth: o.arch ? 0.55 : 0.22, seg: 9 });
    let q = 0;
    for (const h of [...all.filter((h) => h.y0 < 0.1), { x0: w }]) { if (h.x0 - q > 0.01) G.box(P, q, h.x0, 0, 1.15, 0, 0.05, dado, 'flrt', 3, k); q = h.x1; }
    for (const h of all) {
      const c = (h.x0 + h.x1) / 2;
      if (h.d) { shutters(L, G, h.x0, h.x1, h.y0, h.y1, o.arch ? -0.5 : -0.2, door, 2, k); if (h === ex) gablet(G, c, 0.62, 2.85); else G.box(nt, h.x0 - 0.12, h.x1 + 0.12, h.y1, h.y1 + 0.14, 0, 0.12, white, 'flrtd', 3, k); }
      else if (h.arch) {
        wall(P, G, h.x0, h.x1, 0, h.y1, [{ x0: c - 0.65, x1: c + 0.65, y0: 1.3, y1: 3.5, arch: true }], white, { z: -0.55, depth: 0.15, seg: 9, k: k * 0.92 }); G.box(P, h.x0, h.x1, 0, 1.15, -0.55, -0.5, dado, 'ft', 3, k);
        glazing(L, G, c - 0.65, c, 1.3, 3.5, -0.68, shade(pane, 0.8)); glazing(L, G, c, c + 0.65, 1.3, 3.5, -0.68, shade(pane, 0.8)); keystone(P, G, c, 3.95, 4.72, 0.26, 0.44, 0.24, grey);
      } else { window2(G, h, k); }
    }
    if (o.arch) for (let i = 0; i < hs.length - 1; i++) G.box(P, hs[i].x1 - 0.02, hs[i + 1].x0 + 0.02, 2.62, 2.82, 0, 0.08, white, 'flrtd', 3, k);
    const ups = ex ? [...cs, o.door].sort((p, q2) => p - q2) : cs;
    upper(G, 0, w, ups, ups.map((c) => (c === o.door ? 0.75 : 1.3)), k);
  };
  side([XL, ZB], [XL, ZA], 0.95, { first: 3.1, n: 3, bay: BAY, arch: true, door: 12.7 });
  side([XR, ZF], [XR, ZW], 0.95, { first: 2.1, n: 9, bay: 3.14, arch: true });
  side([XR, ZW], [XW, ZW], 0.85, { first: 1.9, n: 6, bay: 3.6, doors: [2] });
  side([XW, ZW], [XW, ZB], 0.9, { first: 1.7, n: 3, bay: 3.3 });
  side([XW, ZB], [XL, ZB], 0.85, { first: 1.9, n: 17, bay: 3.61, doors: [3, 8, 13] });

  // ================================================================ 線腳、簷口、女兒牆、屋頂
  const open = [[CX + PW, ZF], [XR, ZF], [XR, ZW], [XW, ZW], [XW, ZB], [XL, ZB], [XL, ZA], [XA, ZF], [CX - PW, ZF]]; // 除了門廊以外的一圈
  sweep(P, open, [[0, 7.62], [0.07, 7.62], [0.07, 7.7], [0.02, 7.7], [0.02, 7.76], [0.09, 7.76], [0.09, 7.84], [0.03, 7.84], [0.03, 7.9], [0.12, 7.9], [0.12, 7.99], [0, 7.99]], white, false);
  sweep(P, planP, [[0, HC - 0.12], [0.1, HC - 0.12], [0.1, HC + 0.08], [0.32, HC + 0.16], [0.32, HC + 0.32], [0.48, HC + 0.42], [0.48, HT], [-0.6, HT]], white);
  sweep(P, plan, [[0, HT - 0.02], [0, HP - 0.12], [0.07, HP - 0.12], [0.07, HP], [-0.35, HP], [-0.35, HT]], cap);
  for (let i = 0; i < planP.length; i++) { // 簷口下的小托塊
    const { G, w } = edge(planP[i], planP[(i + 1) % planP.length]); if (w < 2) continue;
    const st = i === 3 ? 0.42 : 0.9, n = Math.floor(w / st), g = w / n; for (let j = 0; j < n; j++) { const x = g * (j + 0.5); G.box(nt, x - 0.1, x + 0.1, HC + 0.02, HC + 0.2, 0.05, 0.29, white, 'flrd', 0); }
  }
  const flat = (x0, x1, z0, z1) => fan(A, [F.p(x0, HT + 0.04, z1), F.p(x1, HT + 0.04, z1), F.p(x1, HT + 0.04, z0), F.p(x0, HT + 0.04, z0)], C('#8a8b88'));
  fan(A, [F.p(XL, HT + 0.04, ZA), F.p(XA, HT + 0.04, ZF), F.p(XR, HT + 0.04, ZF), F.p(XR, HT + 0.04, ZB), F.p(XL, HT + 0.04, ZB)], C('#8a8b88')); flat(XW, XR, ZW, ZB);
  hipRoof(T, F, XA, XR - 0.7, ZB + 0.7, ZF - 0.7, HT + 0.1, 1.5, 0, roofC); hipRoof(T, F, XW + 0.7, XR - 0.7, ZW + 0.7, 8, HT + 0.1, 1.5, 0, roofC, { ridge: 'z' });
  for (const [hw, y0, y1, z0, z1] of [[14.6, HT, 11.35, 2.4, 9.6], [11.4, 11.35, 12.5, 3.2, 8.8]]) { // 山牆後面一階一階的屋頂間
    box(P, F, CX - hw, CX + hw, y0, y1, z0, z1, shade(white, 0.8), 'fblrt'); box(P, F, CX - hw - 0.18, CX + hw + 0.18, y1 - 0.18, y1 + 0.06, z0 - 0.18, z1 + 0.18, cap, 'fblrtd');
  }
  // 旗桿
  const zp = 13.2, yp = HT + RISE + 0.3; box(P, F, CX - 0.55, CX + 0.55, yp - 0.6, yp + 0.3, zp - 0.55, zp + 0.55, white);
  cyl(P, F, CX, zp, 0.48, 0.16, yp + 0.3, yp + 0.85, white, { seg: 10 }); cyl(P, F, CX, zp, 0.13, 0.07, yp + 0.85, 22.5, white, { seg: 8 }); cyl(P, F, CX, zp, 0.14, 0.14, 22.5, 22.66, white, { seg: 8, top: true, bottom: true });

  // ================================================================ 碰撞：騎樓後面的牆、兩頭、其餘外牆
  const ring = [[XA + 0.35, ZF], [XA + 0.35, ZI], [XR - 0.35, ZI], [XR - 0.35, ZF], [XR, ZF], [XR, ZW], [XW, ZW], [XW, ZB], [XL, ZB], [XL, ZA], [XA, ZF]];
  for (let i = 0; i < ring.length; i++) { const a = ring[i], b = ring[(i + 1) % ring.length]; site.seg(a[0], a[1], b[0], b[1]); }
}
