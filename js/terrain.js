// 地勢：地面的高低起伏（第 22 版起；使用者 2026-12-27：「注意這個坡度，我也想要還原」）。
//
// 資料是 js/data/terrain.json（tools/build_terrain.py 整理的）：20 公尺一格的格子點高度，資料座標（東, 北）。
// 遊戲裡的地面「就是」這個格子切出來的一片一片斜面：每一格沿著對角線（左下 → 右上）切成兩個三角形，三角形裡面是平的斜面。
// 所以「這一點的地面多高」和「畫出來的地面」永遠是同一個東西，擺在地上的東西不會浮起來或陷下去。
// 格子點高度是 0 的地方就是平地（老城區、浮羅岸、河邊），那裡的東西完全不用動。
//
//   h(x, z)            世界座標 (x, z) 的地面高度（z = −北）
//   normal(x, z, out)  那一點的地面法線（格子點之間內插，平滑的；給貼在地上的東西和車身傾斜用）
//   flatAt(x, z, r)    (x, z) 周圍 r 公尺是不是完全平的
//   minMax(poly)       一個外框（資料座標 [東, 北]）沿著邊上的最低、最高
//   drape(batch)       把一包「畫在平地上」的三角形蓋到地勢上：跨過格線的三角形沿著格線切開，每個頂點加上地面高度
//                      （朝上的面法線換成地面的法線）。完全在平地上的三角形原封不動。
//
// 斷崖（第 32 版；T.win）：鳳山寺後面那座山丘，馬路旁邊就是八公尺高的擋土牆，一張格子在同一點沒辦法有兩個高度。
// 所以那個範圍（win.box）裡改用幾張比較細的格子（win.sheets），由一條一條的直條（win.slabs：東西向 [a, b]，由南往北幾條斜線當分界）決定哪一塊用哪一張。
// 第 33 版起可以有好幾塊：T.fine 是「只要比較細、沒有斷崖」的範圍（壽山亭停車場：停車場是平的，旁邊的馬路比它高六公尺），一塊一張格子。
// 第 36 版起 T.fine 的一筆也可以自己帶 sheets、slabs（跟 win 一樣有斷崖）：Riverside Majestic 前面的架高停車平台和半地下的通道（build_terrain.py 的 majestic()）。
// 分界線兩邊的高度可以差很多：地面在那裡直直斷開，立面（牆、欄杆、碰撞）由 js/lm/wawasan.js 照 sheetAt() 兩邊的高度蓋。
export function createTerrain(T) {
  const x0 = T.x0, y0 = T.y0, S = T.step, nx = T.nx, ny = T.ny;
  const H = new Float32Array(nx * ny);
  for (let i = 0; i < H.length; i++) H[i] = (T.h[i] || 0) / 100;
  let top = 0;
  for (let i = 0; i < H.length; i++) if (H[i] > top) top = H[i];

  // ---- 斷崖的範圍
  const W = T.win || null, SH = [], WINS = [];
  for (const wn of [...(W ? [W] : []), ...(T.fine || []).map((q) => { const [a, b, c, d] = q.box; return q.sheets ? q : { box: q.box, sheets: [q], slabs: [[a, c, [[b, b], [d, d]], [0]]] }; })]) {
    const k0 = SH.length, SL = [];
    for (const q of wn.sheets) {
      const n = q.nx, m = q.ny, h = Float32Array.from(q.h, (v) => v / 100), N = new Float32Array(n * m * 3);
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
        const i0 = Math.max(0, i - 1), i1 = Math.min(n - 1, i + 1), j0 = Math.max(0, j - 1), j1 = Math.min(m - 1, j + 1);
        const gx = (h[j * n + i1] - h[j * n + i0]) / ((i1 - i0) * q.step), gy = (h[j1 * n + i] - h[j0 * n + i]) / ((j1 - j0) * q.step), l = Math.hypot(gx, 1, gy), k = (j * n + i) * 3;
        N[k] = -gx / l; N[k + 1] = 1 / l; N[k + 2] = gy / l;
      }
      SH.push({ x0: q.x0, y0: q.y0, S: q.step, nx: n, ny: m, h, N });
      for (const v of h) if (v > top) top = v;
    }
    for (const [a, b, L, k] of wn.slabs) SL.push({ a, b, k: k.map((i) => i + k0), L: L.map(([ya, yb]) => { const t = (yb - ya) / (b - a); return [t, ya - t * a]; }) }); // 分界線 y = t·x + c
    WINS.push({ x0: wn.box[0], y0: wn.box[1], x1: wn.box[2], y1: wn.box[3], SL });
  }
  const inWin = (x, y) => { for (const w of WINS) if (x >= w.x0 && x < w.x1 && y >= w.y0 && y < w.y1) return w; return null; }; // 在哪一塊裡面（都不在就是 null）
  const slabAt = (SL, x) => { let lo = 0, hi = SL.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (SL[m].a <= x) lo = m; else hi = m - 1; } return SL[lo]; };
  // (x, y) 用哪一張格子（在 box 裡面才有意義）
  const sheetOf = (x, y, w = inWin(x, y)) => { const s = slabAt(w.SL, x); let i = 0; while (i < s.k.length - 1 && y >= s.L[i + 1][0] * x + s.L[i + 1][1]) i++; return s.k[i]; };
  // 指定哪一張格子的高度（斷崖兩邊的高度都要的時候用；超出那一張的範圍就取最近的）
  function sheetAt(k, x, y) {
    const q = SH[k], fx = Math.min(q.nx - 1.0001, Math.max(0, (x - q.x0) / q.S)), fy = Math.min(q.ny - 1.0001, Math.max(0, (y - q.y0) / q.S)), i = Math.floor(fx), j = Math.floor(fy), o = j * q.nx + i, u = fx - i, v = fy - j, H4 = q.h;
    return u >= v ? H4[o] + (H4[o + 1] - H4[o]) * u + (H4[o + q.nx + 1] - H4[o + 1]) * v : H4[o] + (H4[o + q.nx + 1] - H4[o + q.nx]) * u + (H4[o + q.nx] - H4[o]) * v;
  }
  function sheetN(k, x, y, out) {
    const q = SH[k], fx = Math.min(q.nx - 1.0001, Math.max(0, (x - q.x0) / q.S)), fy = Math.min(q.ny - 1.0001, Math.max(0, (y - q.y0) / q.S)), i = Math.floor(fx), j = Math.floor(fy), o = (j * q.nx + i) * 3, u = fx - i, v = fy - j, N4 = q.N, r = q.nx * 3;
    const b = u >= v ? o + 3 : o + r, wa = u >= v ? 1 - u : 1 - v, wb = u >= v ? u - v : v - u, wc = u >= v ? v : u, c = o + r + 3;
    const X = N4[o] * wa + N4[b] * wb + N4[c] * wc, Y = N4[o + 1] * wa + N4[b + 1] * wb + N4[c + 1] * wc, Z = N4[o + 2] * wa + N4[b + 2] * wb + N4[c + 2] * wc, l = Math.hypot(X, Y, Z) || 1;
    out[0] = X / l; out[1] = Y / l; out[2] = Z / l;
    return out;
  }

  // 資料座標的高度（hdB、normalB：只看外面那張大格子）
  const hd = (x, y) => { const w = inWin(x, y); return w ? sheetAt(sheetOf(x, y, w), x, y) : hdB(x, y); };
  function hdB(x, y) {
    const fx = (x - x0) / S, fy = (y - y0) / S, i = Math.floor(fx), j = Math.floor(fy);
    if (i < 0 || j < 0 || i >= nx - 1 || j >= ny - 1) return 0;
    const k = j * nx + i, h00 = H[k], h10 = H[k + 1], h01 = H[k + nx], h11 = H[k + nx + 1];
    if (h00 === 0 && h10 === 0 && h01 === 0 && h11 === 0) return 0;
    const u = fx - i, v = fy - j;
    return u >= v ? h00 + (h10 - h00) * u + (h11 - h10) * v : h00 + (h11 - h01) * u + (h01 - h00) * v;
  }
  const h = (x, z) => hd(x, -z);

  // 格子點的法線（世界座標）：中央差分
  const NX = new Float32Array(nx * ny), NY = new Float32Array(nx * ny), NZ = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const a = H[j * nx + Math.max(0, i - 1)], b = H[j * nx + Math.min(nx - 1, i + 1)], c = H[Math.max(0, j - 1) * nx + i], d = H[Math.min(ny - 1, j + 1) * nx + i];
    const gx = (b - a) / (2 * S), gy = (d - c) / (2 * S), l = Math.hypot(gx, 1, gy), k = j * nx + i;
    NX[k] = -gx / l; NY[k] = 1 / l; NZ[k] = gy / l; // 世界 z = −北，所以 dh/dz = −gy
  }
  const UP = [0, 1, 0];
  const normalD = (x, y, out = [0, 1, 0]) => (inWin(x, y) ? sheetN(sheetOf(x, y), x, y, out) : normalB(x, y, out));
  function normalB(x, y, out = [0, 1, 0]) {
    const fx = (x - x0) / S, fy = (y - y0) / S, i = Math.floor(fx), j = Math.floor(fy);
    if (i < 0 || j < 0 || i >= nx - 1 || j >= ny - 1) { out[0] = 0; out[1] = 1; out[2] = 0; return out; }
    const u = fx - i, v = fy - j, k = j * nx + i, k1 = k + 1, k2 = k + nx, k3 = k + nx + 1;
    let w0, w1, w2, a, b, c;
    if (u >= v) { a = k; b = k1; c = k3; w0 = 1 - u; w1 = u - v; w2 = v; } else { a = k; b = k3; c = k2; w0 = 1 - v; w1 = u; w2 = v - u; }
    const X = NX[a] * w0 + NX[b] * w1 + NX[c] * w2, Y = NY[a] * w0 + NY[b] * w1 + NY[c] * w2, Z = NZ[a] * w0 + NZ[b] * w1 + NZ[c] * w2, l = Math.hypot(X, Y, Z) || 1;
    out[0] = X / l; out[1] = Y / l; out[2] = Z / l;
    return out;
  }
  const normal = (x, z, out) => normalD(x, -z, out);

  // 哪些格子不是平的：加總表，問一個範圍裡有沒有不平的格子
  const winCell = (i, j) => inWin(x0 + (i + 0.5) * S, y0 + (j + 0.5) * S); // box 的四邊都在格線上：一格不是整格在裡面，就是整格在外面
  const cx = nx - 1, cy = ny - 1, SAT = new Int32Array((cx + 1) * (cy + 1));
  for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
    const k = j * nx + i, rough = winCell(i, j) || H[k] !== 0 || H[k + 1] !== 0 || H[k + nx] !== 0 || H[k + nx + 1] !== 0 ? 1 : 0;
    SAT[(j + 1) * (cx + 1) + i + 1] = rough + SAT[j * (cx + 1) + i + 1] + SAT[(j + 1) * (cx + 1) + i] - SAT[j * (cx + 1) + i];
  }
  // 格子 [i0, i1] × [j0, j1]（含頭尾）裡不平的格子數
  function roughIn(i0, j0, i1, j1) {
    i0 = Math.max(0, i0); j0 = Math.max(0, j0); i1 = Math.min(cx - 1, i1); j1 = Math.min(cy - 1, j1);
    if (i0 > i1 || j0 > j1) return 0;
    const w = cx + 1;
    return SAT[(j1 + 1) * w + i1 + 1] - SAT[j0 * w + i1 + 1] - SAT[(j1 + 1) * w + i0] + SAT[j0 * w + i0];
  }
  const flatBoxD = (xa, ya, xb, yb) => roughIn(Math.floor((xa - x0) / S), Math.floor((ya - y0) / S), Math.floor((xb - x0) / S), Math.floor((yb - y0) / S)) === 0;
  const flatAt = (x, z, r = 0) => flatBoxD(x - r, -z - r, x + r, -z + r);

  function minMax(poly, step = 4) {
    let lo = 1e9, hi = -1e9;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / step));
      for (let k = 0; k < n; k++) { const t = k / n, v = hd(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t); if (v < lo) lo = v; if (v > hi) hi = v; }
    }
    return [lo, hi];
  }

  // ---------------------------------------------------------------- 把三角形蓋到地勢上
  // 頂點：[x, y, z, nx, ny, nz, r, g, b, u, v]（11 個數）。裁切用的座標是資料座標：X = x、Y = −z
  const NV = 11;
  // 用一個半平面裁凸多邊形：保留 f(p) >= 0 的那一邊。f = a·x + b·(−z) + c
  function clip(poly, a, b, c) {
    const n = poly.length / NV;
    if (!n) return poly;
    const out = [];
    let px = poly[(n - 1) * NV], pz = poly[(n - 1) * NV + 2], pd = a * px - b * pz + c;
    for (let i = 0; i < n; i++) {
      const o = i * NV, qx = poly[o], qz = poly[o + 2], qd = a * qx - b * qz + c;
      if ((pd >= 0) !== (qd >= 0)) {
        const t = pd / (pd - qd), po = ((i + n - 1) % n) * NV;
        for (let k = 0; k < NV; k++) out.push(poly[po + k] + (poly[o + k] - poly[po + k]) * t);
      }
      if (qd >= 0) for (let k = 0; k < NV; k++) out.push(poly[o + k]);
      px = qx; pz = qz; pd = qd;
    }
    return out;
  }
  const onPlane = (poly, a, b, c) => { for (let o = 0; o < poly.length; o += NV) if (Math.abs(a * poly[o] - b * poly[o + 2] + c) > 1e-6) return false; return true; };
  const tmpN = [0, 1, 0];
  function drape(B, o = {}) {
    const P = B.p, N = B.n, C = B.c, U = B.u, I = B.i;
    if (!I.length || !top) return B;
    const ni = I.length, keep = [];
    const add = [];           // 新的頂點（NV 個數一組）
    const addI = [];          // 新的三角形（指到新頂點，之後加上原本的頂點數）
    let cut = 0;
    const emit = (poly, lift, sh = -1) => { // sh：斷崖範圍裡用哪一張格子（交界上的點不能用 hd 去猜是哪一邊）
      const n = poly.length / NV;
      if (n < 3) return;
      const k0 = add.length / NV;
      for (let i = 0; i < n; i++) {
        const o2 = i * NV;
        let y = poly[o2 + 1], nx2 = poly[o2 + 3], ny2 = poly[o2 + 4], nz2 = poly[o2 + 5];
        if (lift) {
          y += sh >= 0 ? sheetAt(sh, poly[o2], -poly[o2 + 2]) : hdB(poly[o2], -poly[o2 + 2]);
          if (ny2 > 0.9) { if (sh >= 0) sheetN(sh, poly[o2], -poly[o2 + 2], tmpN); else normalB(poly[o2], -poly[o2 + 2], tmpN); nx2 = tmpN[0]; ny2 = tmpN[1]; nz2 = tmpN[2]; }
        }
        add.push(poly[o2], y, poly[o2 + 2], nx2, ny2, nz2, poly[o2 + 6], poly[o2 + 7], poly[o2 + 8], poly[o2 + 9], poly[o2 + 10]);
      }
      for (let i = 1; i < n - 1; i++) addI.push(k0, k0 + i, k0 + i + 1);
    };
    // 斷崖範圍裡的一塊：先照直條和分界線切開，再照那一張格子的格線切
    const cliff = (poly, SL) => {
      let xa = 1e9, xb = -1e9;
      for (let o2 = 0; o2 < poly.length; o2 += NV) { if (poly[o2] < xa) xa = poly[o2]; if (poly[o2] > xb) xb = poly[o2]; }
      for (let q = 0; q < SL.length; q++) {
        const s = SL[q];
        if (s.b <= xa || s.a > xb || (s.a === xb && xa < xb)) continue;
        let p = poly;
        if (s.a > xa) p = clip(p, 1, 0, -s.a);
        if (s.b < xb) p = clip(p, -1, 0, s.b);
        for (let i = 0; i < s.k.length && p.length >= 3 * NV; i++) {
          if (i === s.k.length - 1) { cells(p, s.k[i]); break; }
          const [t, c] = s.L[i + 1];
          cells(clip(p, t, -1, c), s.k[i]);      // y <= t·x + c：分界線的南邊
          p = onPlane(p, t, -1, c) ? [] : clip(p, -t, 1, -c);
        }
      }
    };
    const cells = (poly, sh) => {
      if (poly.length < 3 * NV) return;
      const q = SH[sh];
      let xa = 1e9, xb = -1e9, ya = 1e9, yb = -1e9;
      for (let o2 = 0; o2 < poly.length; o2 += NV) { const x = poly[o2], y = -poly[o2 + 2]; if (x < xa) xa = x; if (x > xb) xb = x; if (y < ya) ya = y; if (y > yb) yb = y; }
      const i0 = Math.max(0, Math.floor((xa - q.x0) / q.S + 1e-7)), i1 = Math.min(q.nx - 2, Math.floor((xb - q.x0) / q.S - 1e-7)), j0 = Math.max(0, Math.floor((ya - q.y0) / q.S + 1e-7)), j1 = Math.min(q.ny - 2, Math.floor((yb - q.y0) / q.S - 1e-7));
      let rest = poly;
      for (let i = i0; i <= Math.max(i0, i1); i++) {
        let col = rest;
        if (i < i1) { const xm = q.x0 + (i + 1) * q.S; col = clip(rest, -1, 0, xm); rest = clip(rest, 1, 0, -xm); }
        for (let j = j0; j <= Math.max(j0, j1); j++) {
          let c = col;
          if (j < j1) { const ym = q.y0 + (j + 1) * q.S; c = clip(col, 0, -1, ym); col = clip(col, 0, 1, -ym); }
          if (c.length < 3 * NV) continue;
          const X0 = q.x0 + i * q.S, Y0 = q.y0 + j * q.S;
          emit(clip(c, 1, -1, -(X0 - Y0)), true, sh);
          if (!onPlane(c, -1, 1, X0 - Y0)) emit(clip(c, -1, 1, X0 - Y0), true, sh);
        }
      }
    };
    // 一塊多邊形落在格子範圍 [i0, i1] × [j0, j1]（含頭尾）裡：平的就整塊放、只剩一格就照對角線切、不然對半再切
    const rec = (poly, i0, j0, i1, j1) => {
      if (poly.length < 3 * NV) return;
      if (roughIn(i0, j0, i1, j1) === 0) { emit(poly, false); return; }
      if (i0 === i1 && j0 === j1) {
        const wn = winCell(i0, j0);
        if (wn) { cliff(poly, wn.SL); return; }
        if (o.skip && o.skip.has(j0 * cx + i0)) return; // 這一格另外用整格的兩個三角形鋪（見 gridCells）
        const X0 = x0 + i0 * S, Y0 = y0 + j0 * S;
        emit(clip(poly, 1, -1, -(X0 - Y0)), true);   // (x − X0) − (y − Y0) >= 0：右下那一片
        if (!onPlane(poly, -1, 1, X0 - Y0)) emit(clip(poly, -1, 1, X0 - Y0), true);      // 左上那一片
        return;
      }
      // 剛好整片貼在切線上的面（沿著格線走的一道立面）兩邊都會留下來：只算在小的那一邊
      if (i1 - i0 >= j1 - j0) {
        const m = (i0 + i1) >> 1, xm = x0 + (m + 1) * S;
        rec(clip(poly, -1, 0, xm), i0, j0, m, j1);
        if (!onPlane(poly, 1, 0, -xm)) rec(clip(poly, 1, 0, -xm), m + 1, j0, i1, j1);
      } else {
        const m = (j0 + j1) >> 1, ym = y0 + (m + 1) * S;
        rec(clip(poly, 0, -1, ym), i0, j0, i1, m);
        if (!onPlane(poly, 0, 1, -ym)) rec(clip(poly, 0, 1, -ym), i0, m + 1, i1, j1);
      }
    };
    const V = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2], C[i * 3], C[i * 3 + 1], C[i * 3 + 2], U[i * 2], U[i * 2 + 1]];
    for (let t = 0; t < ni; t += 3) {
      const a = I[t], b = I[t + 1], c = I[t + 2];
      const xa = P[a * 3], xb = P[b * 3], xc = P[c * 3], ya = -P[a * 3 + 2], yb = -P[b * 3 + 2], yc = -P[c * 3 + 2];
      const i0 = Math.floor((Math.min(xa, xb, xc) - x0) / S), i1 = Math.floor((Math.max(xa, xb, xc) - x0) / S), j0 = Math.floor((Math.min(ya, yb, yc) - y0) / S), j1 = Math.floor((Math.max(ya, yb, yc) - y0) / S);
      if (roughIn(i0, j0, i1, j1) === 0) { keep.push(a, b, c); continue; }
      cut++;
      const poly = V(a).concat(V(b), V(c));
      // 範圍超出格子的部分是平的：先把格子外面那四塊放回去，再處理格子裡面的
      const gx0 = x0, gx1 = x0 + cx * S, gy0 = y0, gy1 = y0 + cy * S;
      if (i0 < 0) emit(clip(poly, -1, 0, gx0), false);
      if (i1 >= cx) emit(clip(poly, 1, 0, -gx1), false);
      let mid = clip(clip(poly, 1, 0, -gx0), -1, 0, gx1);
      if (j0 < 0) emit(clip(mid, 0, -1, gy0), false);
      if (j1 >= cy) emit(clip(mid, 0, 1, -gy1), false);
      mid = clip(clip(mid, 0, 1, -gy0), 0, -1, gy1);
      rec(mid, Math.max(0, i0), Math.max(0, j0), Math.min(cx - 1, i1), Math.min(cy - 1, j1));
    }
    if (!cut) return B;
    const base = P.length / 3;
    for (let k = 0; k < add.length; k += NV) {
      P.push(add[k], add[k + 1], add[k + 2]); N.push(add[k + 3], add[k + 4], add[k + 5]); C.push(add[k + 6], add[k + 7], add[k + 8]); U.push(add[k + 9], add[k + 10]);
    }
    B.i = keep;
    for (let k = 0; k < addI.length; k++) B.i.push(base + addI[k]);
    B.draped = { cut, tris: addI.length / 3 };
    return B;
  }

  // ---------------------------------------------------------------- 底層地面：整格都在外框裡的格子直接用格子鋪
  // 底層地面是蓋滿整個岸的幾個大三角形，照 drape() 切的話每一格會被切成好幾片。整格都在外框（poly，資料座標，可以是凹的）裡面、
  // 又不是平地的格子，其實只要兩個三角形：interiorCells() 找出這些格子，drape(B, { skip }) 跳過它們，gridCells() 再把它們鋪上去。
  function interiorCells(poly) {
    const edge = new Uint8Array(cx * cy), n = poly.length, out = new Set();
    const mark = (x, y) => { const i = Math.floor((x - x0) / S), j = Math.floor((y - y0) / S); if (i >= 0 && j >= 0 && i < cx && j < cy) edge[j * cx + i] = 1; };
    for (let k = 0; k < n; k++) { // 外框經過的格子（連旁邊 1.5 公尺一起算）：這些要照外框切，不能整格鋪
      const a = poly[k], b = poly[(k + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(L));
      if (Math.max(a[0], b[0]) < x0 - 2 || Math.min(a[0], b[0]) > x0 + cx * S + 2 || Math.max(a[1], b[1]) < y0 - 2 || Math.min(a[1], b[1]) > y0 + cy * S + 2) continue;
      for (let q = 0; q <= m; q++) { const x = a[0] + (b[0] - a[0]) * q / m, y = a[1] + (b[1] - a[1]) * q / m; for (const dx of [-1.5, 1.5]) for (const dy of [-1.5, 1.5]) mark(x + dx, y + dy); }
    }
    const inside = (x, y) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) {
      const k = j * nx + i;
      if (edge[j * cx + i] || winCell(i, j) || !(H[k] || H[k + 1] || H[k + nx] || H[k + nx + 1])) continue;
      if (inside(x0 + (i + 0.5) * S, y0 + (j + 0.5) * S)) out.add(j * cx + i);
    }
    return out;
  }
  // uvS：貼圖一張幾公尺（跟 Batch.flat 的算法一樣：u = 東 / uvS、v = 北 / uvS）
  function gridCells(B, cells, uvS = 1, y = 0) {
    const at = new Map(), nrm = [0, 1, 0];
    const vert = (i, j) => {
      const k = j * nx + i;
      let v = at.get(k);
      if (v === undefined) {
        const X = x0 + i * S, Y = y0 + j * S;
        v = B.p.length / 3; at.set(k, v);
        normalB(X, Y, nrm);
        B.p.push(X, H[k] + y, -Y); B.n.push(nrm[0], nrm[1], nrm[2]); B.c.push(1, 1, 1); B.u.push(X / uvS, Y / uvS);
      }
      return v;
    };
    for (const c of cells) { const i = c % cx, j = (c - i) / cx, a = vert(i, j), b = vert(i + 1, j), d = vert(i + 1, j + 1), e = vert(i, j + 1); B.i.push(a, b, d, a, d, e); }
  }

  // 一包頂點從第 from 個數開始（p 陣列的索引）整個抬高 dy；feet > 0：原本貼地（y <= 0.001）的頂點再往下伸 feet（埋進地裡，坡上才不會露出縫）
  function lift(p, from, dy, feet = 0) {
    for (let k = from + 1; k < p.length; k += 3) p[k] = p[k] <= 0.001 && feet ? p[k] - feet + dy : p[k] + dy;
  }

  return { h, hd, normal, flatAt, flatBoxD, minMax, drape, interiorCells, gridCells, lift, sheetAt, sheetOf, win: W, top, step: S, x0, y0, nx, ny };
}
