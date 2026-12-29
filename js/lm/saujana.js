// Bangunan Saujana（Saujana Car Park Complex，老城區西邊那棟長長的停車樓）：
// 南面 78 公尺長、十五個開間、四排小圓拱（有的是方窗），粉橘色壁柱，米黃牆，中間幾間薄荷綠排成階梯狀往中央爬高，正中央一間粉紅色、寬扁的大拱；
// 一樓白牆，上面一整條磚紅色雨棚；屋頂是開放停車層＋淺藍、灰色浪板大棚，西南角、北側各一座頂著小山牆、紅瓦頂的樓梯間。
// 參考：/home/claude/refs/landmarks/saujana_sv2.jpg（驗收角度）、sv1（空拍，屋頂和體量）、sv3（北面、西南角）
//
// 平面座標 (x, d)：原點 = 外框西南角（頂點 1），x 沿南面往東、d 往裡（北）。開間、樓高是用 sv2 的相機交會出來的。
// 拱很多：自己寫的 bay() 只畫看得到的面（玩家只會從東邊看過來，遠的開間不畫朝西的側壁）。
import { inside, C, paint, shade, panel, fan, sheet as board2, rod, Frame } from '../lmkit.js';
const THREE = window.THREE;

export default function build(site, kit) {
  const P = site.K('lwall'), CU = site.K('curtain'), A = site.K('awn'), Q = site.K('prop'), S = site.K('lsign'), TL = site.K('tile'), PL = site.K('plaster');
  const np = site.N('lwall'), n = site.N('prop');
  const u0 = [P, np].map((B) => B.u.length); // 最後把灰泥貼圖放得很大 = 素面的油漆牆
  const cream = paint('#efdcb4', 1.4), mint = paint('#7bcfb8', 1.32), pink = paint('#e8b0a0', 1.4), pinkD = paint('#d09a8a', 1.25), line = paint('#b9a47c', 1.1), lineM = paint('#5f9a82', 1.0), white = paint('#eceae8', 1.5), brick = C('#b04a38'), brickD = C('#8e3527');
  const cave = C('#1f2022'), deckC = C('#8f7a6c'), sheet = C('#7d8286'), blue = C('#8fb6cc'), tileC = shade(C('#c98a74'), 1.3), shutterC = paint('#a9aeb0', 1.15);

  // ---- 高度
  const YB = -1.2, L = [3.55, 4.85, 7.6, 10.25, 13.1], PAR = 14.5, SY = 18.6, GY = 20.2; // 四排開口的樓板線、女兒牆頂、淺藍棚簷、灰棚頂
  const N = 15, LEN = 77.77, BW = LEN / N, DW = 2.2;                                     // 開間、南牆比外框（雨棚的邊）縮進多少

  // ---- 座標和小工具
  const V = [[-813.8, -157.3], [-822.3, -173.4], [-753.9, -210.4], [-735.9, -178.4], [-793.9, -142.9]], O = V[1], ex = [0.87951, -0.47588], up = (x, d) => [O[0] + ex[0] * x - ex[1] * d, O[1] + ex[1] * x + ex[0] * d]; // (x, d) → 遊戲座標
  const Y = (x, d, y) => { const p = up(x, d); return [p[0], y, -p[1]]; };
  const E = (a, b) => { const p = up(...a), q = up(...b), dx = q[0] - p[0], dz = p[1] - q[1], w = Math.hypot(dx, dz), tx = dx / w, tz = dz / w; return { w, G: new Frame(p[0], -p[1], tx, tz, -tz, tx) }; }; // 兩點之間的一道牆（從外面看左 → 右）
  const face = (B, G, x0, x1, y0, y1, col, z = 0, k = 1) => panel(B, G, x0, x1, y0, y1, z, [x0 / 3, y0 / 3, x1 / 3, y1 / 3], col, k);
  const flat = (B, poly, y, col, k = 1) => { for (const t of THREE.ShapeUtils.triangulateShape(poly.map((p) => new THREE.Vector2(p[0], p[1])), [])) { let [a, b, c] = t.map((i) => poly[i]); if ((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]) < 0) [b, c] = [c, b]; fan(B, [a, b, c].map((p) => Y(p[0], p[1], y)), col, k); } };
  const slab = (x0, x1, d0, y0, d1, y1, col, k = 1) => fan(A, [Y(x0, d0, y0), Y(x1, d0, y0), Y(x1, d1, y1), Y(x0, d1, y1)], col, k); // 斜的浪板（雙面）
  const T = E([0, DW], [LEN, DW]).G; // 南牆：x 沿牆、z 朝外

  // ================================================================ 南面
  const SEG = 5;
  // 一個開間的一層：hs = [{ c 中心, w 寬, s 窗台, t 頂, arch }]；near = 近看得到的（兩邊側壁、整圈拱底都畫）
  const bay = (x0, x1, y0, y1, hs, col, near) => {
    const dp = 0.32, p = (x, y, z = 0) => T.p(x, y, z), q = (a, b, c, d, k = 1, cc = col) => fan(P, [a, b, c, d], cc, k); let px = x0;
    for (const h of hs) {
      const a = h.c - h.w / 2, b = h.c + h.w / 2, r = h.w / 2, ry = h.arch ? Math.min(r * (h.flat || 1), h.t - h.s) : 0, sy = h.t - ry;
      face(P, T, px, a, y0, y1, col); face(P, T, a, b, y0, h.s, col); px = b;
      q(p(a, h.s), p(a, h.s, -dp), p(a, sy, -dp), p(a, sy), 0.72); if (near) q(p(b, h.s, -dp), p(b, h.s), p(b, sy), p(b, sy, -dp), 0.72);
      if (!h.arch) { face(P, T, a, b, h.t, y1, col); q(p(a, h.t, -dp), p(b, h.t, -dp), p(b, h.t), p(a, h.t), 0.5); continue; }
      const m = h.seg || SEG, pt = (i) => { const t = Math.PI * (1 - i / m); return [h.c + Math.cos(t) * r, sy + Math.sin(t) * ry]; };
      for (let i = 0; i < m; i++) { const [xa, ya] = pt(i), [xb, yb] = pt(i + 1); q(p(xa, ya), p(xb, yb), p(xb, y1), p(xa, y1)); if (near || i < m / 2 + 0.6) q(p(xa, ya, -dp), p(xb, yb, -dp), p(xb, yb), p(xa, ya), 0.6); }
    }
    face(P, T, px, x1, y0, y1, col);
  };
  const KIND = ['sq1', 'wide', 'sq2', 'sq3', 'sq3', 'sq2', 'sq3', 'win2', 'mid', 'win2', 'sq3', 'arch2', 'mix3', 'arch3', 'arch3']; // 由西往東
  const isMint = (i, r) => i !== 8 && (r === 0 || (r === 1 && i >= 5 && i <= 11) || (r === 2 && i >= 6 && i <= 10) || (r === 3 && (i === 7 || i === 9)));
  for (let i = 0; i < N; i++) for (let r = 0; r < 4; r++) {
    const x0 = i ? BW * i : 0.2, x1 = i === N - 1 ? LEN - 0.3 : BW * (i + 1), c = BW * (i + 0.5), y0 = L[r], y1 = L[r + 1], low = r === 0, near = i >= 12, col = i === 8 ? pink : isMint(i, r) ? mint : cream, K = KIND[i], hs = [], bal = [];
    const tall = (cx, w = 0.88) => { hs.push({ c: cx, w, s: y0 + (low ? 0.1 : 0.2), t: y0 + (low ? 1.02 : 2.12), arch: true }); if (!low) bal.push([cx, w]); }, small = (cx, w = 0.88) => hs.push({ c: cx, w, s: y0 + (low ? 0.1 : 1.05), t: y0 + (low ? 1.02 : 2.12), arch: true });
    const rect = (cx, w = 0.74) => { hs.push({ c: cx, w, s: y0 + (low ? 0.15 : 0.2), t: y0 + (low ? 0.95 : 2.05) }); if (!low) bal.push([cx, w]); };
    if (K === 'arch3') [-1.42, 0, 1.42].forEach((d) => tall(c + d)); else if (K === 'mix3') { small(c - 1.42); tall(c); small(c + 1.42); } else if (K === 'arch2') { small(c - 0.95); tall(c + 0.95); } else if (K === 'win2') { small(c - 1.05, 1.1); small(c + 1.05, 1.1); }
    else if (K === 'sq3') [-1.3, 0, 1.3].forEach((d) => rect(c + d)); else if (K === 'sq2') [-0.9, 0.9].forEach((d) => rect(c + d)); else if (K === 'sq1') rect(c - 0.4, 1); else if (K === 'wide') hs.push({ c, w: 2.5, s: y0 + (low ? 0.15 : 0.95), t: y0 + (low ? 0.95 : 2) }); else hs.push({ c, w: 3.9, s: y0 + (low ? 0.1 : 0.75), t: y0 + (low ? 1.1 : 2.05), arch: true, flat: 0.62, seg: 8 });
    bay(x0, x1, y0, y1, hs, col, near);
    for (const [cx, w] of bal) { face(P, T, cx - w / 2, cx + w / 2, y0 + 0.2, y0 + 1.0, col, -0.16, 0.86); if (i >= 9) for (let k = 0; k < 3; k++) face(n, T, cx - w / 2 + w * (0.17 + k * 0.27), cx - w / 2 + w * (0.29 + k * 0.27), y0 + 0.28, y0 + 0.9, cave, -0.145); } // 欄杆（近處才畫一條一條的縫）
  }
  face(Q, T, 0.3, LEN - 0.4, L[0] - 0.4, L[4], cave, -1.5); // 裡面：一整片暗的
  L.slice(1).forEach((y, r) => { T.box(P, 0, LEN, y - 0.16, y + 0.1, 0, 0.26, r < 1 ? lineM : line, 'flrtd'); T.box(P, 0, LEN, y + 0.1, y + 0.22, 0, 0.14, r < 1 ? lineM : line, 'flrt'); }); // 樓板線腳
  T.box(PL, 0.2, LEN - 0.2, L[4] + 0.22, PAR - 0.14, -0.3, 0, shade(C('#ecdcb4'), 1.55), 'fb'); T.box(P, 0, LEN, PAR - 0.14, PAR, -0.36, 0.1, line, 'fblrtd'); // 女兒牆（真的那條水漬很重，用舊灰泥）
  for (let i = 0; i <= N; i++) { const x = Math.min(LEN - 0.36, Math.max(0.36, BW * i)); T.box(P, x - 0.34, x + 0.34, L[0] - 0.2, PAR + 0.1, 0, 0.12, pink, 'flrt'); } // 粉橘色壁柱

  // 一樓：白牆、通風的橫縫、鐵捲門、中間的商場入口、東南角的汽車入口
  const xe = LEN - 5.3, ground = (a, b, col = white) => face(P, T, a, b, YB, L[0], col);
  ground(0.2, BW * 6.9); ground(BW * 9, xe); T.box(P, BW * 6.9, BW * 9, 3, L[0], -0.3, 0, white, 'fd'); T.box(P, xe, LEN - 0.3, 2.75, L[0], -0.3, 0, paint('#3f6b52', 1), 'fd'); T.box(P, LEN - 0.9, LEN - 0.3, YB, 2.75, -0.9, 0, pink, 'fblr');
  for (const [a, b] of [[BW * 6.9, BW * 9], [xe, LEN - 0.3]]) { face(Q, T, a, b, YB, L[0], cave, -6); board2(Q, [T.p(a, YB, 0), T.p(a, YB, -6), T.p(a, L[0], -6), T.p(a, L[0], 0)], C('#8b8a87'), 0.7, null, 0.1); board2(Q, [T.p(b, YB, -6), T.p(b, YB, 0), T.p(b, L[0], 0), T.p(b, L[0], -6)], C('#8b8a87'), 0.7, null, 0.1); fan(A, [T.p(a, 0.03, 0), T.p(b, 0.03, 0), T.p(b, 0.03, -6), T.p(a, 0.03, -6)], C('#77736d')); fan(Q, [T.p(a, 3.1, -6), T.p(b, 3.1, -6), T.p(b, 3.1, -0.3), T.p(a, 3.1, -0.3)], C('#6f7072'), 0.7); }
  T.box(Q, xe + 0.5, xe + 0.95, 0, 1.1, -1.6, -1.1, C('#d9683a'), 'fblrt', 0); rod(Q, T.p(xe + 0.9, 1, -1.35), T.p(LEN - 1, 1.02, -1.35), 0.05, 0.05, C('#ecebe6'), { seg: 4 }); T.box(n, xe + 1.4, xe + 3.6, 2.35, 2.6, -1.9, -1.8, C('#f5f2df'), 'fd', 0); // 收費桿、日光燈
  for (let i = 9; i < 14; i++) { const c = BW * (i + 0.5); T.box(np, BW * i + 0.08, BW * i + 0.42, YB, L[0], 0, 0.1, white, 'flr'); face(Q, T, c - 1.5, c + 1.5, 2.05, 2.42, cave, 0.03); for (let k = 0; k < 7; k++) { const a0 = Math.PI * (1 - k / 7), a1 = Math.PI * (1 - (k + 1) / 7), q = (a, r, z) => T.p(c + Math.cos(a) * 1.9 * r, 2.45 + Math.sin(a) * 0.55 * r, z); fan(np, [q(a0, 1, 0.03), q(a1, 1, 0.03), q(a1, 1.05, 0.03), q(a0, 1.05, 0.03)], shade(white, 0.7)); } face(np, T, c - 1.9, c + 1.9, 0, 0.45, paint('#a9a6a2', 1.2), 0.02); }
  for (let i = 0; i < 7; i++) { const c = BW * (i + 0.45); face(P, T, c - 1.9, c + 1.9, 0, 2.6, i % 3 === 1 ? paint('#6f7a80', 1) : shutterC, 0.03); for (let k = 0; k < 6; k++) face(n, T, c - 1.85, c + 1.85, 0.35 + k * 0.4, 0.4 + k * 0.4, C('#6d7274'), 0.05); }
  fan(A, [T.p(BW * 5.2, 2.5, 3.0 - DW + 1.3), T.p(BW * 7, 2.5, 3.0 - DW + 1.3), T.p(BW * 7, 3.35, 0.05), T.p(BW * 5.2, 3.35, 0.05)], C('#7d8286')); // 入口的灰色帆布棚
  // 磚紅色雨棚：一整條斜的浪板＋簷口立板
  const ce = LEN - 0.1; fan(A, [T.p(0, 3.3, DW - 0.06), T.p(ce, 3.3, DW - 0.06), T.p(ce, 3.84, 0.13), T.p(0, 3.84, 0.13)], brick); for (const x of [0.02, ce]) fan(A, [T.p(x, 2.78, DW - 0.08), T.p(x, 2.78, 0.13), T.p(x, 3.83, 0.13), T.p(x, 3.3, DW - 0.08)], brickD); T.box(Q, 0, ce, 2.78, 3.29, DW - 0.14, DW - 0.02, brickD, 'fblrd', 0); T.box(Q, 0, ce, 3.29, 3.36, DW - 0.18, DW, brick, 'flrtd', 0);
  for (let i = 9; i <= N; i++) { const x = Math.min(LEN - 0.4, BW * i); rod(n, T.p(x, 2.75, 0.02), T.p(x, 3.0, DW - 0.15), 0.04, 0.04, brickD, { seg: 3 }); }

  // 招牌：中央上面、女兒牆前的深色字牌
  const uv = kit.art(560, 92, (g, w, h) => { g.fillStyle = '#2a1f26'; g.fillRect(0, 0, w, h); g.fillStyle = '#f59aa0'; g.textAlign = 'center'; g.textBaseline = 'middle'; const f = '"Barlow Condensed", "Arial Narrow", sans-serif'; let s = 78; const sp = 20; do { g.font = `700 ${s}px ${f}`; s -= 2; } while ([...'SAUJANA'].reduce((q, c) => q + g.measureText(c).width + sp, 0) > w * 0.86); const W = [...'SAUJANA'].reduce((q, c) => q + g.measureText(c).width + sp, 0) - sp; let x = (w - W) / 2; for (const c of 'SAUJANA') { const m = g.measureText(c).width; g.fillText(c, x + m / 2, h * 0.55); x += m + sp; } g.fillStyle = '#6cc7ae'; g.fillRect(0, h - 7, w, 7); });
  { const c = BW * 8.5; T.box(Q, c - 5, c + 5, 14.0, 15.75, 0.34, 0.46, C('#2a1f26'), 'fblrtd', 0); panel(S, T, c - 4.95, c + 4.95, 14.07, 15.69, 0.475, uv, { r: 1.25, g: 1.25, b: 1.25 }); for (const x of [c - 3.5, c + 3.5]) T.box(n, x - 0.05, x + 0.05, 13.4, 15.9, 0.3, 0.34, C('#5a5c5e'), 'fblrt', 0); }

  // ================================================================ 屋頂：停車層、淺藍＋灰色的大棚
  const NE = [LEN + 0.45, 36.5], NW = [10.6, 40.1], WW = [0.05, 18.2], nD = (x) => NW[1] + (NE[1] - NW[1]) * (x - NW[0]) / (NE[0] - NW[0]); // 北牆在 x 的位置
  flat(A, [[0.2, DW], [LEN - 0.2, DW], NE, NW, WW], L[4] + 0.12, deckC);
  slab(6, 70.5, 6.6, SY, 13, SY + 0.95, blue); fan(A, [Y(12, 12.4, GY), Y(LEN, 12.4, GY), Y(LEN, nD(LEN), GY - 0.7), Y(12, nD(12), GY - 0.7)], sheet); // 淺藍一條、灰的一大片（低一點、簷口有立板）
  { // 灰棚的簷口：紅瓦貼面的斜立板（東段的南邊、整個東邊、北邊）
    const uvT = (w, h) => [[0, 0], [w / 2.4, 0], [w / 2.4, h / 1.2], [0, h / 1.2]], fas = (a, b, y0, y1, out, k = 1) => { const { w, G } = E(a, b); fan(TL, [G.p(0, y0, out), G.p(w, y0, out), G.p(w, y1, 0), G.p(0, y1, 0)], tileC, k, uvT(w, y1 - y0)); fan(A, [G.p(0, y0, out), G.p(w, y0, out), G.p(w, y0 + 0.25, -1.2), G.p(0, y0 + 0.25, -1.2)], pinkD, 0.8); };
    fas([70.5, 12.4], [LEN, 12.4], 18.2, GY, 0.5, 1.5); fas([LEN, 12.4], [LEN, NE[1]], 18.2, GY, 0.35, 1.5); fas([LEN, NE[1]], [NW[0] + 32.5, nD(NW[0] + 32.5)], 17.8, GY - 0.6, 0.2); fas([NW[0] + 18, nD(NW[0] + 18)], [12, nD(12)], 17.8, GY - 0.6, 0.2); fas([12, nD(12)], [12, 12.4], 18, GY - 0.35, 0.2);
    fan(A, [Y(LEN, 12.4, 18.45), Y(LEN, NE[1], 18.45), Y(60, NE[1], 18.45), Y(60, 12.4, 18.45)], C('#8d9193'), 0.8); // 東段棚底
  }
  const post = (B, x, d, y1, w = 0.32) => { const F2 = E([x, d], [x + 1, d]).G; F2.box(B, -w, w, L[4], y1, -w, w, pink, 'flr'); };
  for (let k = 0; k < 9; k++) { const x = 70 - k * 7.7; post(P, x, 7, SY); if (k) { const a = (y) => T.p(x + 0.1, y, DW - 7), b = (y) => T.p(x + 7.6, y, DW - 7); rod(n, a(SY - 0.15), b(SY - 0.15), 0.05, 0.05, C('#4d5357'), { seg: 3 }); for (let j = 0; j < 4; j++) rod(n, T.p(x + 7.7 * j / 4, j % 2 ? SY - 0.1 : SY - 0.75, DW - 7), T.p(x + 7.7 * (j + 1) / 4, j % 2 ? SY - 0.75 : SY - 0.1, DW - 7), 0.035, 0.035, C('#4d5357'), { seg: 3 }); rod(n, a(SY - 0.8), b(SY - 0.8), 0.05, 0.05, C('#4d5357'), { seg: 3 }); } }
  for (const d of [13, 20.5, 28]) post(P, LEN - 0.6, d, 18.45, 0.36);
  fan(A, Array.from({ length: 10 }, (_, i) => Y(72.5 + 3.1 * Math.cos(i / 10 * 6.2832), 7 + 3.1 * Math.sin(i / 10 * 6.2832), L[4] + 0.2)), C('#86b9d6')); // 坡道頂那塊淺藍色的圓平台

  // ================================================================ 樓梯間：山牆＋紅瓦小屋頂
  const stair = (a, b, dep, y0, ye, yr, front, sideC, ridgeIn) => { // a → b：正面；ridgeIn = 屋脊跟正面垂直（山牆朝正面），不然屋脊沿著正面
    const { w, G } = E(a, b), p = (x, y, z) => G.p(x, y, z), o = 0.35, uv2 = (l, h) => [[0, 0], [l / 2.4, 0], [l / 2.4, h / 2.4], [0, h / 2.4]];
    G.box(P, 0, w, y0, ye, -dep, 0, front, 'f'); G.box(P, 0, w, y0, ye, -dep, 0, sideC, 'blr');
    const gable = (q0, q1, tip, col) => fan(P, [q0, q1, tip], col);
    const h = yr - ye, hw = ridgeIn ? w / 2 : dep / 2, sl = Math.hypot(h, hw);
    if (ridgeIn) { gable(p(0, ye, 0), p(w, ye, 0), p(w / 2, yr, 0), front); gable(p(w, ye, -dep), p(0, ye, -dep), p(w / 2, yr, -dep), sideC); fan(TL, [p(w + o, ye - 0.2, o), p(w + o, ye - 0.2, -dep - o), p(w / 2, yr + 0.1, -dep - o), p(w / 2, yr + 0.1, o)], tileC, 1, uv2(dep, sl)); fan(TL, [p(-o, ye - 0.2, -dep - o), p(-o, ye - 0.2, o), p(w / 2, yr + 0.1, o), p(w / 2, yr + 0.1, -dep - o)], tileC, 1, uv2(dep, sl)); }
    else { gable(p(w, ye, 0), p(w, ye, -dep), p(w, yr, -dep / 2), sideC); gable(p(0, ye, -dep), p(0, ye, 0), p(0, yr, -dep / 2), sideC); fan(TL, [p(-o, ye - 0.2, o), p(w + o, ye - 0.2, o), p(w + o, yr + 0.1, -dep / 2), p(-o, yr + 0.1, -dep / 2)], tileC, 1, uv2(w, sl)); fan(TL, [p(w + o, ye - 0.2, -dep - o), p(-o, ye - 0.2, -dep - o), p(-o, yr + 0.1, -dep / 2), p(w + o, yr + 0.1, -dep / 2)], tileC, 1, uv2(w, sl)); }
    return { G, w };
  };
  const hole = (G, x, y, r, z) => fan(Q, Array.from({ length: 8 }, (_, i) => G.p(x + r * Math.cos(i * Math.PI / 4), y + r * Math.sin(i * Math.PI / 4), z)), cave);
  const s1 = stair([0.35, DW + 0.35], [5.6, DW + 0.35], 15, L[4], 20.7, 22.7, cream, pink, true); // 西南角：山牆朝南，下面兩排藍玻璃
  { const { G, w } = s1; face(P, G, w / 2 - 0.12, w / 2 + 0.12, 21.1, 22.1, line, 0.04); panel(CU, G, 0.5, w - 0.5, 14.7, 17.7, 0.05, [0, 0, 4, 2], C('#7d97b4')); G.box(P, 0, w, 18, 18.3, 0, 0.18, line, 'flrtd'); }
  { const g = E([5.6, 5.4], [11, 5.4]).G; g.box(P, 0, 5.4, 17.5, 18.1, -6, 0, pink, 'frtl'); panel(CU, g, 0.1, 5.3, L[4], 17.5, 0, [0, 0, 4, 3], C('#8aa3ba')); const g2 = E([11, 5.4], [11, 11.4]).G; panel(CU, g2, 0, 6, L[4], 17.5, 0, [0, 0, 4, 3], C('#8aa3ba')); }
  { const { G, w } = stair([NW[0] + 32.5, nD(NW[0] + 32.5) - 0.15], [NW[0] + 18, nD(NW[0] + 18) - 0.15], 4.6, L[4], 20.4, 22.4, pink, pink, false); G.box(P, 0, w, 18.6, 18.85, 0, 0.12, pinkD, 'flrtd'); for (const [f, s] of [[E([NW[0] + 18, nD(NW[0] + 18) - 0.15], [NW[0] + 18, nD(NW[0] + 18) - 4.75]).G, 1], [E([NW[0] + 32.5, nD(NW[0] + 32.5) - 4.75], [NW[0] + 32.5, nD(NW[0] + 32.5) - 0.15]).G, 1]]) hole(f, 2.3, 20.9, 0.55, 0.06); }
  { const a = NW, b = WW, t = (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k], { G } = stair(t(0.45), t(0.92), 4.2, L[4], 19.6, 21.3, pink, pink, false); hole(G, 3, 18.6, 0.5, 0.05); }
  for (const [x, d, y, h] of [[3, 8, 22.4, 3], [3, 12, 22.4, 2.4], [14, 12, 19, 3], [36, 36, 22, 2.6]]) { rod(n, Y(x, d, y), Y(x, d, y + h), 0.06, 0.04, C('#8b9093'), { seg: 4 }); const g = E([x, d], [x + 1, d]).G; g.box(n, -0.14, 0.14, y + h * 0.45, y + h, 0.08, 0.26, C('#5f6467'), 'fblrt', 0); }

  // ================================================================ 東面（貼著 Yayasan 大樓）：一層一層的護牆，中間是空的
  {
    const { w, G } = E([LEN - 0.3, DW], NE), dk = -1.6; face(Q, G, 0, w, 0, L[4], cave, dk); G.box(P, 0, 0.9, YB, PAR, dk, 0, pinkD, 'frb'); G.box(P, w - 0.9, w, YB, PAR, dk, 0, pink, 'flb'); inside(Q, G, 0.9, w - 0.9, 0, L[4], 0.1 - dk, cave, 0.8);
    [[YB, 1.3], [L[1] - 1.25, L[1] + 0.15], [L[2] - 1.25, L[2] + 0.15], [L[3] - 1.25, L[3] + 0.15], [L[4] - 0.7, PAR]].forEach(([a, b]) => { G.box(P, 0.9, w - 0.9, a, b, -0.3, 0, pink, 'ftd'); G.box(P, 0, w, b - 0.12, b, 0, 0.1, line, 'ftd'); }); for (let k = 1; k < 5; k++) G.box(P, w / 5 * k - 0.35, w / 5 * k + 0.35, 1.3, L[4] - 0.7, -0.9, -0.25, pinkD, 'flr');
    fan(P, [Y(NE[0], NE[1], PAR), Y(NE[0] - 0.4, NE[1], PAR), Y(LEN - 0.7, DW, PAR), Y(LEN - 0.3, DW, PAR)].reverse(), line); { const g = E([NE[0] - 0.4, NE[1]], [LEN - 0.7, DW]).G; face(P, g, 0, w, L[4], PAR, pink, 0, 0.8); }
  }
  // 北面、西北面（粉橘、小方窗）、西面（米黃、方窗）
  const plain = (a, b, col, cols, g0) => {
    const { w, G } = E(a, b); face(P, G, 0, w, L[0], PAR, col); face(P, G, 0, w, YB, L[0], g0); for (const y of L.slice(1)) G.box(P, 0, w, y - 0.14, y + 0.12, 0, 0.2, line, 'ftd'); G.box(P, 0, w, PAR - 0.14, PAR, -0.36, 0.1, line, 'ftd'); { const g = E(b, a).G; face(P, g, 0, w, L[4], PAR, col, -0.36, 0.8); }
    G.box(P, 0, w, L[0] - 0.35, L[0], 0, 0.5, brick, 'ftd'); const m = Math.round(w / cols[0]); for (let i = 0; i <= m; i += 2) G.box(P, Math.min(w - 0.7, Math.max(0, w / m * i - 0.35)), Math.min(w, Math.max(0.7, w / m * i + 0.35)), L[0], PAR, 0, 0.14, col === pink ? pinkD : pink, 'flr');
    for (let i = 0; i < m; i++) for (let r = 0; r < 4; r++) { const c = w / m * (i + 0.5), y = L[r] + (r ? 0.95 : 0.2); for (const d of cols[1]) face(Q, G, c + d - cols[2] / 2, c + d + cols[2] / 2, y, y + (r ? 1.05 : 0.75), cave, 0.04); if (r) for (const d of cols[1]) G.box(np, c + d - cols[2] / 2 - 0.1, c + d + cols[2] / 2 + 0.1, y - 0.12, y, 0, 0.12, col, 'ftd'); }
    for (let i = 0; i + 1 < m; i += 2) { const c = w / m * (i + 1); face(Q, G, c - 1.6, c + 1.6, 0, 2.6, i % 4 ? C('#9a9fa1') : C('#55595b'), 0.04); }
    return G;
  };
  plain(NE, NW, pink, [5.2, [0], 1.05], white); plain(NW, WW, pink, [5.2, [0], 1.05], white); plain(WW, [0.2, DW], cream, [4.4, [-0.7, 0.7], 0.7], white);

  // ================================================================ 收尾
  [P, np].forEach((B, k) => { for (let i = u0[k]; i < B.u.length; i++) B.u[i] *= 0.0008; }); // 只動自己加進去的那一段
  site.solidPoly([up(0, DW), up(LEN, DW), V[3], V[4], V[0]]); // 南邊雨棚底下走得進去，牆擋住
}
