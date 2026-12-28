// 總督府的水邊部分（不是建築，登記在 PROPS）：白色碼頭亭（四坡灰瓦頂）、沿河岸的白方柱鐵欄圍牆、圍牆後面一排尖錐柏樹、往坡上走的白色階梯。
// 主屋在坡上，見 astana.js。參考：/home/claude/refs/landmarks/astana_commons1.jpg（驗收）、astana_commons2.jpg、astana_sv1.jpg。
// 座標直接用資料座標 [東, 北]；高度跟著地勢（kit.world.terrain），預覽頁沒有地勢就當平地。
import { C, LIME, shade, wall, panel, lathe, fan, hipRoof, rectWalls, Frame } from '../lmkit.js';

export const PAVILION = [-424.5, 345.6];
export default function build(site, kit) {
  const P = site.K('lwall'), T = site.K('tile'), Q = site.K('prop'), np = site.N('lwall'), n = site.N('prop'), na = site.N('awn');
  const u0 = [P, np].map((B) => B.u.length);
  const TR = kit.world.terrain, base = TR ? kit.baseY || 0 : 0, gy = (e, m) => (TR ? TR.h(e, -m) : 0) - base;
  const roofC = shade(C('#4f5365'), 1.22), dark = C('#2a2d30'), iron = C('#4a4f52'), stone = C('#b9b4a6'), wood = C('#6d5a47'), soffit = C('#cfccc2'), glow = C('#fff3d0'), leaf = C('#34502c');

  // ---- 碼頭亭：7.2 公尺見方，正面朝河（方位 188°），腳伸到水面下
  const br = 188 * Math.PI / 180, F = new Frame(PAVILION[0], -PAVILION[1], -Math.cos(br), -Math.sin(br), Math.sin(br), -Math.cos(br)), H = 3.6, Y0 = 0.35, Y1 = 5.6, Y2 = 7.4;
  F.box(P, -H - 0.3, H + 0.3, -3.2, Y0, -H - 0.3, H + 0.3, LIME, 'fblrt', 3, 0.92);
  for (const { side, w, G } of rectWalls(F, -H, H, -H, H)) {
    const door = side === 'front' || side === 'back', hs = wall(P, G, 0, w, Y0, Y1, door ? [{ x0: w / 2 - 1.75, x1: w / 2 + 1.75, y0: Y0, y1: 4.7 }] : [{ x0: w / 2 - 1.1, x1: w / 2 + 1.1, y0: 1.5, y1: 4.2, arch: true }], LIME, { depth: 0.55, seg: 6 });
    for (const h of hs) panel(Q, G, h.x0, h.x1, h.y0, h.y1, -0.53, null, dark);
    if (door) { for (const x of [w / 2 - 1.35, w / 2 + 1.35]) G.box(P, x - 0.16, x + 0.16, Y0, 4.7, -0.45, -0.12, LIME, 'flr'); for (let i = 0; i < 9; i++) G.box(n, w / 2 - 1.05 + i * 0.262 - 0.02, w / 2 - 1.05 + i * 0.262 + 0.02, Y0, 4.7, -0.42, -0.38, iron, 'f', 0); G.box(n, w / 2 - 1.2, w / 2 + 1.2, 2.5, 2.6, -0.42, -0.36, iron, 'f', 0); }
    for (const x of [0.4, w - 0.4]) G.box(P, x - 0.55, x + 0.55, Y0, Y1, 0, 0.16, LIME, 'flr');            // 轉角的壁柱
    G.box(P, -0.34, w + 0.34, Y1, Y1 + 0.42, -0.2, 0.34, LIME, 'ftd'); G.box(np, -0.2, w + 0.2, Y1 - 0.42, Y1 - 0.24, 0, 0.2, LIME, 'ftd');
  }
  fan(P, [F.p(-H, Y1 + 0.4, H), F.p(H, Y1 + 0.4, H), F.p(H, Y1 + 0.4, -H), F.p(-H, Y1 + 0.4, -H)], LIME, 0.8);
  F.box(Q, -2.3, 2.3, Y1 + 0.4, Y2, -2.3, 2.3, dark, 'fblr', 0);                                             // 屋頂底下敞開的一層
  for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || z) F.box(P, x * 3 - 0.22, x * 3 + 0.22, Y1 + 0.4, Y2 + 0.2, z * 3 - 0.22, z * 3 + 0.22, LIME, 'fblr');
  hipRoof(T, F, -3.3, 3.3, -3.3, 3.3, Y2 + 0.35, 2.35, 1.0, roofC, { SB: Q, soffit, fascia: soffit });
  { const p = F.p(0, 0, 0), G = new Frame(p[0], p[2], F.tx, F.tz, F.nx, F.nz); lathe(Q, G, 0, 0, [[0.22, Y2 + 2.6], [0.26, Y2 + 2.95], [0.02, Y2 + 3.6]], soffit, { seg: 6 }); }
  // 前面的木平台
  F.box(Q, -3.4, 3.4, 0, 0.18, H + 0.3, H + 2.3, wood, 'flrtd', 0); for (const x of [-3.1, 0, 3.1]) F.box(Q, x - 0.12, x + 0.12, -3.2, 0, H + 1.9, H + 2.14, wood, 'fblr', 0, 0.7);
  site.solid(-H - 0.3, H + 0.3, -H - 0.3, H + 0.3, undefined, undefined, F);

  // ---- 圍牆：離河岸線約 8 公尺，白方柱每 4.7 公尺一根、頂上一盞小燈，矮牆上面是鐵欄；右半段從亭子往東北上坡
  const pt = (x, z) => { const q = F.p(x, 0, z); return [q[0], -q[2]]; };
  const LINES = [[[-516, 377], [-499, 367], [-484, 361], [-451, 352], [-437, 349.5], pt(-H - 0.3, -1.6)], [pt(H + 0.3, -1.6), [-413, 354.5], [-404, 373], [-399, 381], [-390, 389]]];
  const post = (e, m, fr) => { const y = gy(e, m), G = new Frame(e, -m, ...fr); G.box(P, -0.31, 0.31, y - 1, y + 2.45, -0.31, 0.31, LIME, 'fblr'); G.box(P, -0.42, 0.42, y + 2.45, y + 2.65, -0.42, 0.42, LIME, 'fblrtd'); G.box(n, -0.17, 0.17, y + 2.65, y + 3.0, -0.17, 0.17, glow, 'fblrt', 0); };
  LINES.forEach((l, li) => {
    for (let i = 0; i < l.length - 1; i++) {
      const [a, b] = [l[i], l[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(L / 4.7)), t = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], fr = [t[0], -t[1], t[1], t[0]]; // 正面朝河（往東走的右手邊）
      for (let j = 0; j < k; j++) {
        const s = L / k, e0 = a[0] + t[0] * s * j, m0 = a[1] + t[1] * s * j, e1 = e0 + t[0] * s, m1 = m0 + t[1] * s, G = new Frame(e0, -m0, ...fr), ya = gy(e0, m0), yb = gy(e1, m1), Y = (x) => ya + (yb - ya) * x / s;
        if (!(li === 1 && i === 0 && j === 0)) post(e0, m0, fr);
        const slab = (B, y0, y1, z, col, f) => { const g = (x, y, zz) => G.p(x, Y(x) + y, zz); fan(B, [g(0, y0, z), g(s, y0, z), g(s, y1, z), g(0, y1, z)], col); fan(B, [g(s, y0, -z), g(0, y0, -z), g(0, y1, -z), g(s, y1, -z)], col, 0.85); if (f) fan(B, [g(0, y1, z), g(s, y1, z), g(s, y1, -z), g(0, y1, -z)], col); };
        slab(P, -1, 0.5, 0.17, LIME, true); slab(Q, 1.95, 2.05, 0.035, iron); slab(n, 0.72, 0.79, 0.035, iron);
        const nb = Math.round((s - 0.7) / 0.3); for (let q = 0; q < nb; q++) { const x = 0.35 + (s - 0.7) * (q + 0.5) / nb; fan(na, [G.p(x - 0.022, Y(x) + 0.5, 0), G.p(x + 0.022, Y(x) + 0.5, 0), G.p(x + 0.022, Y(x) + 2.2, 0), G.p(x - 0.022, Y(x) + 2.2, 0)], iron); }
      }
      kit.world.addSeg(a[0], -a[1], b[0], -b[1], true);
      if (i === l.length - 2 && li === 1) post(b[0], b[1], fr);
    }
  });

  // ---- 圍牆後面一排尖錐柏樹
  for (const [e, m, h] of [[-497, 372, 5.6], [-477, 365, 6.2], [-464.5, 361.5, 7], [-456, 359, 6.6], [-433.8, 354.5, 6.8]]) {
    const y = gy(e, m), G = new Frame(e, -m, 1, 0, 0, 1); lathe(Q, G, 0, 0, [[0.3, y - 0.3], [1.15, y + 0.6], [1.2, y + h * 0.3], [0.72, y + h * 0.68], [0.02, y + h]], leaf, { seg: 7, k: (i) => 0.7 + i * 0.12 });
  }

  // ---- 亭子後面往坡上走的階梯：兩道白色矮牆一階一階上去
  const A = pt(0.4, -H - 0.3), Bq = [-419, 404], D = Math.hypot(Bq[0] - A[0], Bq[1] - A[1]), t = [(Bq[0] - A[0]) / D, (Bq[1] - A[1]) / D], S = new Frame(A[0], -A[1], -t[1], -t[0], t[0], -t[1]), N = 16;
  for (let i = 0; i < N; i++) {
    const z0 = D * i / N, z1 = D * (i + 1) / N, g = (z) => gy(A[0] + t[0] * z, A[1] + t[1] * z), lo = Math.min(g(z0), g(z1)), y = Math.max(g(z0), g(z1)), k = 3;
    for (const x of [-1.55, 1.55]) { S.box(P, x - 0.2, x + 0.2, lo - 1, y + 1.0, z0, z1, LIME, 'fblrt'); S.box(P, x - 0.3, x + 0.3, y + 1.0, y + 1.14, z0 - 0.04, z1 - 0.06, LIME, 'fblrt'); }
    if (y > 0.05) for (let j = 0; j < k; j++) { const a = z0 + (z1 - z0) * j / k, b = z0 + (z1 - z0) * (j + 1) / k; S.box(Q, -1.35, 1.35, lo - 0.6, g(b) + 0.1, a, b, stone, 'bt', 0); }
    else S.box(Q, -1.35, 1.35, -0.3, 0.07, z0, z1, stone, 't', 0);
  }
  for (const x of [-1.55, 1.55]) site.seg(x, 0, x, D, undefined, undefined, S);
  [P, np].forEach((B, j) => { for (let i = u0[j]; i < B.u.length; i++) B.u[i] *= 0.0008; });
}
