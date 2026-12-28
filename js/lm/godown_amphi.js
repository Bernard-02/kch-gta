// Go Down Amphitheatre（Main Bazaar 靠河那一側，原本是一座舊倉庫）：長方形的白色方柱廊圍一圈，頭上兩座連在一起的白色帆布尖頂、各戴一頂深色小尖帽。
// 馬路這一面留著一段舊倉庫的白牆：雙扇木門、上面黑字 A·1929·D、B；右邊凸出來的樑上是金褐色的 Go Down Amphitheatre。
// 裡面走得進去：舞台（背靠舊門那道牆）、三排長椅、燈架、灰色鐵樓梯和夾層、東端一間藍踢腳的白色小房間。裡面的配置只有街景看得到的那幾樣是照著做的，其餘是推測。
// 參考：/home/claude/refs/landmarks/godown_amphi_sv1.jpg、sv3（驗收角度）、sv2、sat
//
// 平面座標（全檔都用這個，不是場地的局部座標）：原點 = 外框的西角（資料座標 [-308.5, -54.8]），x 沿馬路往東南 0～26.4、z 朝馬路（房子在 z < 0，深 14.6）。
import { C, paint, shade, panel, fan, rod, cyl, Frame } from '../lmkit.js';

export default function build(site, kit) {
  const P = site.K('lwall'), Q = site.K('prop'), S = site.K('lsign'), FL = site.K('floor'), n = site.N('prop'), np = site.N('lwall');
  const u0 = [P, np].map((B) => B.u.length);
  const white = paint('#f1f3f3', 1.42), cool = paint('#e9ecee', 1.4), door = paint('#dfe3e5', 1.38), black = C('#24282b'), cap = paint('#2f3944', 1.0), steel = C('#59666e'), steelD = C('#3c464c'), cloth = paint('#e2e5e8', 1.16), clothIn = paint('#f4f0e8', 2.25), blue = paint('#3f63a6', 1.15), wood = C('#8a6844'), dark = C('#20262b');
  const F = new Frame(-308.5, 54.8, 0.79543, 0.60604, -0.60604, 0.79543), FL0 = 0.14;

  const box = (B, x0, x1, y0, y1, z0, z1, col, f = 'fblrt', m = 3, k = 1) => F.box(B, x0, x1, y0, y1, z0, z1, col, f, m, k);
  const at = (x0, z0, tx, tz) => { const p = F.p(x0, 0, z0), nx = -tz, nz = tx; return new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz); };
  const solid = (x0, x1, z0, z1) => site.solid(x0, x1, z0, z1, undefined, undefined, F), post = (x, z, r) => site.post(x, z, r, F);
  // 平滑的一張網子：rows[j][i] 是世界座標的點，每一圈頭尾相接。法線用周圍的面平均；flip = 畫朝裡（朝下）的那一面
  const skin = (B, rows, col, ks, flip) => {
    const J = rows.length, I = rows[0].length, N = rows.map((r) => r.map(() => [0, 0, 0])), idx = [];
    for (let j = 0; j < J - 1; j++) for (let i = 0; i < I; i++) {
      const i2 = (i + 1) % I, a = rows[j][i], b = rows[j][i2], c = rows[j + 1][i2], d = rows[j + 1][i], u = [0, 1, 2].map((k) => c[k] - a[k]), v = [0, 1, 2].map((k) => d[k] - b[k]), m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      for (const [y, x] of [[j, i], [j, i2], [j + 1, i2], [j + 1, i]]) for (let k = 0; k < 3; k++) N[y][x][k] += m[k];
      idx.push([j * I + i, j * I + i2, (j + 1) * I + i2], [j * I + i, (j + 1) * I + i2, (j + 1) * I + i]);
    }
    const s = B.p.length / 3, g = flip ? -1 : 1;
    rows.forEach((r, j) => r.forEach((p, i) => { const q = N[j][i], l = Math.hypot(...q) || 1, k = ks(i, j); B.p.push(...p); B.n.push(g * q[0] / l, g * q[1] / l, g * q[2] / l); B.c.push(col.r * k, col.g * k, col.b * k); B.u.push(0, 0); }));
    for (const [a, b, c] of idx) B.i.push(s + a, s + (flip ? c : b), s + (flip ? b : c));
  };

  // ================================================================ 柱廊：前後各 8 根、兩端各 5 根
  const X = Array.from({ length: 8 }, (_, i) => 0.55 + 3.614 * i), Z = Array.from({ length: 5 }, (_, j) => -0.5 - 3.4 * j), YB = 4.08, YT = 4.84;
  const colm = (x, z, face) => { // face：朝外的那一面（小線腳只做這一面）
    const e = 0.43, f = 0.38, r = 0.33;
    box(P, x - e, x + e, -0.4, 0.36, z - e, z + e, white); box(P, x - f, x + f, 0.36, 0.5, z - f, z + f, white); box(P, x - r, x + r, 0.5, YB - 0.24, z - r, z + r, white, 'fblr');
    box(P, x - 0.41, x + 0.41, YB - 0.2, YB, z - 0.41, z + 0.41, white, 'fblrd'); box(np, x - 0.36, x + 0.36, YB - 0.27, YB - 0.2, z - 0.36, z + 0.36, white, 'fblrd', 3, 0.94);
    const G = { f: at(x, z + r, 1, 0), b: at(x, z - r, -1, 0), l: at(x - r, z, 0, 1), r: at(x + r, z, 0, -1) }[face];
    for (const [y, h, w] of [[3.42, 0.05, 0.2], [2.9, 0.06, 0.24]]) G.box(np, -w, w, y, y + h, 0, 0.045, white, 'flrtd'); panel(np, G, -0.2, 0.2, 0.75, 2.75, 0.012, null, shade(white, 0.93));
    post(x, z, 0.44);
  };
  X.forEach((x) => { colm(x, Z[0], 'f'); colm(x, Z[4], 'b'); }); for (const z of Z.slice(1, 4)) { colm(X[0], z, 'l'); colm(X[7], z, 'r'); }
  // 柱腳邊的小投射燈
  for (const x of X) { const z = Z[0] + 0.62; box(n, x - 0.2, x + 0.2, 0.0, 0.3, z - 0.1, z + 0.1, black, 'fblrt', 0); F.face(n, x - 0.15, x + 0.15, 0.06, 0.24, z + 0.112, null, C('#8f979b')); }

  // ---- 一圈平樑
  const x0 = X[0] - 0.4, x1 = X[7] + 0.4, z0 = Z[4] - 0.4, z1 = Z[0] + 0.4, t = 0.62;
  box(P, x0, x1, YB, YT, z0, z1, white, 'fblr'); // 外面
  { const a = x0 + t, b = x1 - t, c = z0 + t, d = z1 - t, I = [[a, d, b, d, 0, -1], [b, c, a, c, 0, 1], [b, d, b, c, -1, 0], [a, c, a, d, 1, 0]]; // 裡面、底面、上面
    for (const [p, q, r, s] of I) fan(P, [F.p(r, YB, s), F.p(p, YB, q), F.p(p, YT, q), F.p(r, YT, s)], white, 0.85);
    const O = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]], R = [[a, d], [b, d], [b, c], [a, c]];
    O.forEach((p, i) => { const j = (i + 1) % 4; fan(P, [R[i], R[j], O[j], p].map((q) => F.p(q[0], YB, q[1])), white, 0.62); fan(P, [p, O[j], R[j], R[i]].map((q) => F.p(q[0], YT, q[1])), white, 0.97); }); }
  box(Q, x0 - 0.02, x1 + 0.02, YT, YT + 0.055, z0 - 0.02, z1 + 0.02, black, 'fblr', 0); // 樑頂壓帆布的黑色鋁條

  // ---- 凸出來的字樑：中間兩間
  {
    const a = X[3] - 0.42, b = X[5] + 0.42, w = b - a, y0 = YB + 0.03, y1 = YT + 0.12, h = y1 - y0, zf = z1 + 0.1, uv = kit.art(700, Math.round(700 * h / w), (g, W, H) => {
      g.fillStyle = '#edf0f3'; g.fillRect(0, 0, W, H); g.textBaseline = 'middle'; g.textAlign = 'center'; let s = H * 0.62; for (; s > 8; s -= 0.5) { g.font = `italic 700 ${s}px Georgia, "Times New Roman", "Noto Serif", serif`; if (g.measureText('Go Down Amphitheatre').width < W * 0.56) break; }
      g.fillStyle = 'rgba(80,70,50,0.35)'; g.fillText('Go Down Amphitheatre', W * 0.45 + 1.2, H * 0.53 + 1.2); g.fillStyle = '#9a7b4a'; g.fillText('Go Down Amphitheatre', W * 0.45, H * 0.53);
    });
    F.face(S, a, b, y0, y1, zf, uv, { r: 1.72, g: 1.72, b: 1.74 }); box(P, a, b, y0, y1, z1, zf, white, 'lrtd');
  }

  // ================================================================ 舊倉庫的門面（第二間）
  {
    const a = X[1] + 0.33, b = X[2] - 0.33, zf = Z[0] + 0.12, zb = Z[0] - 0.12, y = 3.06, c = (a + b) / 2, d0 = a + 0.06, d1 = b - 0.06;
    const uv = kit.art(330, 112, (g, W, H) => {
      g.fillStyle = '#eceff1'; g.fillRect(0, 0, W, H); g.fillStyle = '#2b2d2f'; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.font = `700 30px "Barlow Condensed", "Arial Narrow", sans-serif`; const T = [...'A·1929·D'], gp = 4, ws = T.map((ch) => g.measureText(ch).width), tot = ws.reduce((p, q) => p + q + gp, -gp); let x = W / 2 - tot / 2; T.forEach((ch, i) => { g.fillText(ch, x + ws[i] / 2, H * 0.42); x += ws[i] + gp; });
      g.fillRect(W / 2 - tot / 2 + 16, H * 0.59, tot - 32, 2); g.fillRect(W / 2 - tot / 2 - 12, H * 0.62, 20, 2); g.fillRect(W / 2 + tot / 2 - 8, H * 0.62, 20, 2); g.font = '700 23px "Barlow Condensed", "Arial Narrow", sans-serif'; g.fillText('B', W / 2, H * 0.8);
    });
    F.face(S, a, b, y, YB, zf, uv, { r: 1.72, g: 1.72, b: 1.74 }); at(b, zb, -1, 0).face(P, 0, b - a, FL0, YB, 0, null, white);
    panel(P, F, a, b, FL0, y, zf - 0.07, null, shade(white, 0.86)); box(np, a, b, y - 0.03, y + 0.05, zf - 0.07, zf + 0.035, white, 'ftd');
    for (const [p, q] of [[d0, c - 0.012], [c + 0.012, d1]]) { // 兩扇門：外框、上下兩塊凹板
      box(P, p, q, 0.2, y - 0.05, zf - 0.07, zf - 0.02, door, 'flrt');
      for (const [u, v] of [[0.32, 1.42], [1.56, y - 0.18]]) for (const [i, j, k, l] of [[p + 0.1, q - 0.1, v - 0.02, v], [p + 0.1, q - 0.1, u, u + 0.02], [p + 0.1, p + 0.12, u, v], [q - 0.12, q - 0.1, u, v]]) F.face(np, i, j, k, l, zf - 0.008, null, shade(door, 0.72));
    }
    F.face(n, c - 0.012, c + 0.012, 0.2, y - 0.05, zf - 0.012, null, black); box(n, c - 0.09, c + 0.09, 1.47, 1.51, zf - 0.02, zf + 0.02, C('#6d7276'), 'flrt', 0); for (const s of [d0 + 0.02, d1 - 0.05]) for (const v of [0.5, 2.6]) box(n, s, s + 0.03, v, v + 0.16, zf - 0.02, zf + 0.01, C('#8b9093'), 'flrt', 0);
    solid(a - 0.1, b + 0.1, zb, zf);
  }
  // ---- 第三間：退後一公尺的白色隔板＋百葉門
  {
    const a = X[2] + 0.3, b = X[3] - 0.3, zf = -1.5, zb = -1.62, y = 2.85, G = at(b, zb, -1, 0), l = a + 0.62;
    panel(P, F, l, b, FL0, y, zf, null, cool); panel(P, G, 0, b - a, FL0, y, 0, null, cool, 0.9); box(P, a, b, y - 0.001, y, zb, zf, cool, 't'); box(P, l, b, FL0, y, zb, zf, cool, 'r');
    panel(Q, F, a, l, FL0, y, zf - 0.03, null, C('#8f979b')); for (let i = 0; i < 15; i++) { const v = 0.24 + i * 0.172; fan(np, [F.p(a + 0.05, v, zf + 0.01), F.p(l - 0.05, v, zf + 0.01), F.p(l - 0.05, v + 0.13, zf - 0.025), F.p(a + 0.05, v + 0.13, zf - 0.025)], cool, 0.85); } for (const s of [a, l - 0.05]) box(n, s, s + 0.05, FL0, y, zf - 0.03, zf + 0.02, C('#d5d9db'), 'flr', 0);
    for (const s of [1.25, 2.4]) F.face(np, l + s - 0.008, l + s + 0.008, FL0, y, zf + 0.014, null, shade(cool, 0.72)); solid(a, b, zb, zf);
  }

  // ================================================================ 兩座帆布尖頂（裡外兩面都畫）
  const XM = (x0 + x1) / 2, zc = (z0 + z1) / 2, RR = 1.02, YR = 8.95, YE = YT + 0.05, E = 7, RINGS = 5, in0 = 0.06;
  const valley = (s) => YE + 0.95 * Math.sin(Math.PI * s) ** 0.8; // 兩座之間那條天溝：中間鼓起來、兩端落到樑上
  for (const [a, b, sm] of [[x0 + in0, XM, 1], [XM, x1 - in0, 3]]) {
    const cx = (a + b) / 2, c = z0 + in0, d = z1 - in0, rim = []; // 從上面看逆時針：前邊 → 右邊 → 後邊 → 左邊
    for (let s = 0; s < 4; s++) for (let i = 0; i < E; i++) { const f = i / E, [x, z] = s === 0 ? [a + (b - a) * f, d] : s === 1 ? [b, d + (c - d) * f] : s === 2 ? [b + (a - b) * f, c] : [a, c + (d - c) * f]; rim.push([x, s === sm ? valley(f) : YE, z]); }
    const rows = Array.from({ length: RINGS + 1 }, (_, j) => rim.map(([x, y, z]) => { const l = Math.hypot(x - cx, z - zc), t0 = j / RINGS, t1 = 1 - (1 - t0) ** 1.12, q = RR / l, k = 1 - t1 * (1 - q); return F.p(cx + (x - cx) * k, y + (YR - y) * (0.27 * t1 + 0.73 * t1 ** 2.35), zc + (z - zc) * k); }));
    const pleat = (i, j) => (i % 2 ? 1 : 0.86) * (0.95 + 0.05 * j / RINGS);
    skin(P, rows, cloth, pleat, false); skin(P, rows, clothIn, (i, j) => (i % 2 ? 1 : 0.88) * (1 - 0.05 * j), true);
    // 尖帽、鐵圈、桅桿
    const cone = (r, y, h, col, B, flip) => { for (let i = 0; i < 14; i++) { const p = (k) => { const g = k / 14 * Math.PI * 2; return F.p(cx + Math.cos(g) * r, y, zc + Math.sin(g) * r); }, q = [p(i + 1), p(i), F.p(cx, y + h, zc)]; fan(B, flip ? q.reverse() : q, col, 0.9 + 0.1 * Math.sin((i + 0.5) / 14 * Math.PI * 2)); } };
    cone(RR + 0.1, YR - 0.07, 1.02, cap, P, false); cone(RR + 0.1, YR - 0.07, 0.9, C('#6b7074'), P, true); cyl(n, F, cx, zc, 0.09, 0.02, YR + 0.86, YR + 1.12, black, { seg: 5, m: 0 });
    cyl(n, F, cx, zc, RR, RR, YR - 0.16, YR - 0.08, steel, { seg: 14, m: 0 });
    const my = sm === 1 ? FL0 : 2.95; cyl(Q, F, cx, zc, 0.11, 0.09, my, YR + 0.5, steel, { seg: 8, m: 0 }); if (sm === 1) { cyl(Q, F, cx, zc, 0.22, 0.22, my, my + 0.08, steelD, { seg: 8, m: 0, top: true }); post(cx, zc, 0.24); }
    for (let i = 0; i < 4; i++) { const g = (i + 0.5) / 4 * Math.PI * 2; rod(n, F.p(cx, YR - 1.1, zc), F.p(cx + Math.cos(g) * RR, YR - 0.12, zc + Math.sin(g) * RR), 0.03, 0.03, steel, { seg: 4 }); }
  }

  // ================================================================ 裡面
  const cx1 = X[1] + 0.25, cx2 = 10.7;
  { // 舞台：背靠舊門那道牆和隔板
    box(P, cx1, cx2, -0.3, 0.55, -5.1, -1.95, cool, 'fblr'); box(Q, cx1 - 0.04, cx2 + 0.04, 0.55, 0.62, -5.16, -1.92, C('#4a3f37'), 'fblrt', 0); for (let i = 1; i < 8; i++) { const z = -1.92 - 3.24 * i / 8; fan(n, [F.p(cx1, 0.632, z + 0.012), F.p(cx2, 0.632, z + 0.012), F.p(cx2, 0.632, z - 0.012), F.p(cx1, 0.632, z - 0.012)], C('#2c2622')); }
    solid(cx1, cx2, -5.16, -1.92);
    // 燈架：兩根黑色桁架、吊燈、兩邊的喇叭
    for (const z of [-2.5, -5.3]) { for (const [y, h] of [[3.95, 0.05], [3.65, 0.05]]) box(Q, cx1 - 0.4, cx2 + 0.4, y, y + h, z - 0.03, z + 0.03, black, 'fbtd', 0); for (let i = 0; i < 12; i++) { const l = (cx2 - cx1 + 0.8) / 12, x = cx1 - 0.4 + l * i; rod(n, F.p(x, i % 2 ? 3.97 : 3.68, z), F.p(x + l, i % 2 ? 3.68 : 3.97, z), 0.018, 0.018, black, { seg: 3 }); } }
    for (const x of [cx1 - 0.4, cx2 + 0.4]) for (const z of [-2.5, -5.3]) { box(Q, x - 0.05, x + 0.05, FL0, 4.0, z - 0.05, z + 0.05, black, 'fblr', 0); post(x, z, 0.1); }
    for (const x of [cx1 + 0.9, cx1 + 2.4, cx1 + 3.9, cx2 - 0.9]) { rod(n, F.p(x, 3.62, -5.3), F.p(x, 3.35, -4.95), 0.12, 0.15, black, { seg: 6 }); const p = F.p(x, 3.35, -4.95); fan(n, [0, 1, 2, 3].map((i) => { const g = -i * Math.PI / 2; return F.p(x + Math.cos(g) * 0.11, 3.345 + 0.0 * p[0], -4.95 + Math.sin(g) * 0.11); }).reverse(), C('#e8dfb8'), 1.1); }
    for (const x of [cx1 + 0.1, cx2 - 0.1]) box(Q, x - 0.27, x + 0.27, 2.75, 3.55, -2.75, -2.3, black, 'fblrd', 0);
  }
  for (const z of [-8.9, -10.35, -11.8]) { // 三排長椅
    box(Q, cx1, cx2, 0.5, 0.57, z - 0.2, z + 0.2, wood, 'fblrtd', 0); for (let i = 0; i < 4; i++) { const x = cx1 + 0.4 + (cx2 - cx1 - 0.8) * i / 3; box(np, x - 0.07, x + 0.07, FL0, 0.5, z - 0.17, z + 0.17, cool, 'fblr'); }
    solid(cx1, cx2, z - 0.2, z + 0.2);
  }
  { // 夾層：鐵柱、白色擋板、欄杆；前面一道灰色鐵樓梯
    const a = 11.0, b = 18.7, zf = -2.95, zb = -6.7, yd = 2.95, b2 = 12.75;
    box(Q, a, b, yd - 0.2, yd, zb, zf, steelD, 'fblrtd', 0); box(Q, a, 12.05, yd - 0.2, yd, zf, -1.95, steelD, 'flrtd', 0); box(P, b2, b, yd - 0.12, 4.02, zf, zf + 0.06, cool, 'fblrt');
    for (const x of [a + 0.07, 14.85, b - 0.07]) for (const z of [zf - 0.08, zb + 0.08]) { box(Q, x - 0.07, x + 0.07, FL0, yd - 0.2, z - 0.07, z + 0.07, C('#5b3b30'), 'fblr', 0); post(x, z, 0.14); }
    const rail = (p, q, B = n) => { const L = Math.hypot(q[0] - p[0], q[2] - p[2]), m = Math.max(1, Math.round(L / 0.95)); for (const h of [1.0, 0.55, 0.12]) rod(B, F.p(p[0], p[1] + h, p[2]), F.p(q[0], q[1] + h, q[2]), h === 1 ? 0.028 : 0.014, h === 1 ? 0.028 : 0.014, steel, { seg: 4 }); for (let i = 0; i <= m; i++) { const e = [0, 1, 2].map((k) => p[k] + (q[k] - p[k]) * i / m); rod(B, F.p(...e), F.p(e[0], e[1] + 1, e[2]), 0.022, 0.022, steel, { seg: 4 }); } };
    rail([a + 0.05, yd, zb + 0.05], [b - 0.05, yd, zb + 0.05]); rail([a + 0.05, yd, -2.0], [a + 0.05, yd, zb + 0.05]); rail([a + 0.05, yd, -2.0], [12.0, yd, -2.0]);
    const N = 14, sx = 12.05, ex = 16.0, r = (yd - FL0) / N, g = (ex - sx) / N; for (let i = 0; i < N; i++) { const y = yd - r * (i + 1), x = sx + g * i; if (i < N - 1) box(Q, x, x + g + 0.02, y - 0.04, y, -2.85, -1.98, steel, 'fbrtd', 0); }
    for (const z of [-2.88, -1.99]) { const q = (s) => [[sx, yd - 0.28], [ex, FL0], [ex, FL0 + 0.24], [sx, yd]].map(([x, y]) => F.p(x, y, z + s)); fan(Q, q(0.04), steelD); fan(Q, q(0).reverse(), steelD, 0.7); fan(n, [q(0.04)[3], q(0.04)[2], q(0)[2], q(0)[3]], steel); }
    rail([sx, yd, -1.95], [ex, FL0 + 0.1, -1.95]); rail([sx + 0.6, yd - 0.4, -2.88], [ex, FL0 + 0.1, -2.88]);
    solid(13.3, ex, -2.9, -1.93); solid(12.05, 13.3, -2.9, -1.93);
  }
  { // 東端的白色小房間：藍色踢腳、深色門窗
    const a = 20.3, b = 24.9, zf = -3.1, zb = -12.3, y = 2.95; box(P, a, b, FL0, y, zb, zf, white); box(np, a - 0.06, b + 0.06, y - 0.12, y + 0.05, zb - 0.06, zf + 0.06, white, 'fblrtd');
    const R = at(b, zf, 0, -1), LL = at(a, zb, 0, 1), W = zf - zb;
    for (const [G, w] of [[R, W], [LL, W], [at(a, zf, 1, 0), b - a], [at(b, zb, -1, 0), b - a]]) panel(P, G, 0, w, FL0, 1.0, 0.014, null, blue);
    const win = (G, x, w, y0, y1, m) => { G.box(Q, x, x + w, y0, y1, 0, 0.05, C('#8c979d'), 'flrtd', 0); for (let i = 0; i < m; i++) panel(Q, G, x + 0.05 + (w - 0.05) * i / m, x + (w - 0.05) * (i + 1) / m, y0 + 0.05, y1 - 0.05, 0.062, null, dark); };
    win(R, 0.5, 0.9, 1.1, 2.4, 2); win(R, 1.75, 1.0, FL0 + 0.02, 2.4, 1); win(R, 3.2, 1.5, 1.1, 2.4, 2); win(R, 5.6, 1.3, 1.85, 2.4, 2); win(R, 7.4, 1.05, FL0 + 0.02, 2.4, 1); win(LL, 1.0, 1.0, FL0 + 0.02, 2.4, 1); win(LL, 3.2, 2.4, 1.2, 2.3, 3); win(LL, 7.0, 1.1, FL0 + 0.02, 2.4, 1); win(at(a, zf, 1, 0), 1.3, 2.0, 1.2, 2.3, 2);
    solid(a, b, zb, zf);
  }

  // ================================================================ 地板（0.14）
  { const a = -0.05, b = 26.75, zf = 0, zb = -14.55, q = [[a, zf], [b, zf], [b, zb], [a, zb]]; fan(FL, q.map(([x, z]) => F.p(x, FL0, z)), C('#93a09c'), 1, q.map(([x, z]) => [x / 2.4, z / 2.4])); box(P, a, b, -0.4, FL0, zb, zf, paint('#a5a39b', 1.2), 'fblr'); site.floor(a, b, zb, zf, F); }

  [P, np].forEach((B, i) => { for (let j = u0[i]; j < B.u.length; j++) B.u[j] *= 0.0008; });
}
