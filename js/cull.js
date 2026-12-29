// 只畫看得到的東西（第 28 版；使用者 2026-12-28：「render的時候也可以只render目前viewport看得到的東西，看不到的就可以不render，省效能」）。
// 1. 切小塊：整個城市原本是幾百個很大的網格（一整層地面、全部的屋頂…），畫面裡只看得到一角也要整個畫。這裡照位置切成一塊一塊，
//    頂點不複製（每一塊共用同一份頂點和索引，只是畫索引裡的其中一段）。索引照位置排好，看得到的塊多半連在一起，連著的一次畫完
//    （中間夾著一小塊看不到的也一起畫，比分兩次畫省），所以切細了，「畫幾次」也不會變多。
// 2. 視野：每一塊的方框不在鏡頭的視野裡就不畫。
// 3. 被房子擋住：以鏡頭為圓心，每個方向記下「多遠的地方有多高的牆」（房子的外框往內縮，縮掉騎樓），整塊都躲在牆後面就不畫。
// 4. 影子另外算：畫影子之前把主角附近的東西打開，畫面外的房子、樹還是會把影子投進畫面。
// 停著的車、路燈、護柱這些「很多個一樣的」：world.seen(x, z, 半徑, 頂端高度) 問這一個要不要放進去畫，鏡頭轉超過 5 度或走超過 1 公尺就重排一次（邊上多留 12 度）。
// 檢查有沒有切錯：tools/cull_check.py（同一個畫面開、關各畫一次，逐點比）。world.cull.enabled = false 可以整個關掉。
const THREE = window.THREE;
const BINS = 720, TAU = Math.PI * 2, HALF = BINS / 2, PER = BINS / TAU;
const RINGS = [5, 9, 14, 20, 28, 38, 50, 65, 85, 110, 145, 190, 250, 330, 440, 600], NR = RINGS.length;
const LEAF = 1800, SMALL = 48, ROOT = 384;     // 一塊最多幾面、最小切到幾公尺、最外層一格幾公尺
const GAP0 = 2400 * 3;// 兩段中間隔著不到這麼多（索引數）的看不到的東西就連起來一次畫

// 切塊（純計算，背景工人也用同一份）：p 頂點、ix 索引 → { index: 照位置排好的索引, items: 每一塊從第幾個索引開始、幾個、方框 }
export function cutPieces(p, ix) {
  const n = ix.length / 3, cx = new Float32Array(n), cz = new Float32Array(n);
  for (let t = 0; t < n; t++) { const a = ix[t * 3] * 3, b = ix[t * 3 + 1] * 3, c = ix[t * 3 + 2] * 3; cx[t] = (p[a] + p[b] + p[c]) / 3; cz[t] = (p[a + 2] + p[b + 2] + p[c + 2]) / 3; }
  const leaves = [], rec = (list, x, z, s) => {
    if (list.length <= LEAF || s <= SMALL) { leaves.push(list); return; }
    const h = s / 2, q = [[], [], [], []];
    for (const t of list) q[(cx[t] >= x + h ? 1 : 0) + (cz[t] >= z + h ? 2 : 0)].push(t);
    q.forEach((l, k) => { if (l.length) rec(l, x + (k & 1 ? h : 0), z + (k & 2 ? h : 0), h); });
  };
  const roots = new Map();
  for (let t = 0; t < n; t++) { const i = Math.floor(cx[t] / ROOT), j = Math.floor(cz[t] / ROOT), k = i * 4096 + j; let r = roots.get(k); if (!r) roots.set(k, (r = { i, j, l: [] })); r.l.push(t); }
  for (const r of roots.values()) rec(r.l, r.i * ROOT, r.j * ROOT, ROOT);
  const out = new ix.constructor(ix.length); let w = 0;
  const box = (list) => { let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (const t of list) for (let k = 0; k < 3; k++) { const v = ix[t * 3 + k] * 3, x = p[v], y = p[v + 1], z = p[v + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } return [x0, x1, y0, y1, z0, z1]; };
  const items = leaves.map((list) => { const start = w; for (const t of list) { out[w++] = ix[t * 3]; out[w++] = ix[t * 3 + 1]; out[w++] = ix[t * 3 + 2]; } const bb = box(list); return { start, count: w - start, x0: bb[0], x1: bb[1], y0: bb[2], y1: bb[3], z0: bb[4], z1: bb[5], v: true, far: false, s: false }; });
  return { index: out, items };
}

export function createCuller(world) {
  const items = [], src = [], occ = [], cull = { enabled: true, gap: GAP0, items, src, occ, dirty: true, stat: { pieces: 0, view: 0, hidden: 0, shown: 0, runs: 0 } };
  const table = new Float32Array(NR * BINS), dMax = new Float32Array(BINS), dMin = new Float32Array(BINS), stamp = new Int32Array(BINS); let tick = 0;
  const planes = new Float64Array(24), pm = new THREE.Matrix4(), last = new THREE.Matrix4(), fr = new THREE.Frustum(), dir = new THREE.Vector3();
  const eye = { x: 0, y: 0, z: 0 }, at = { x: 1e9, y: 0, z: 1e9, dx: 0, dy: 0, dz: 0 };

  // ---------- 登記 ----------
  // 把一個不會動的網格切開、登記。o.max：離鏡頭多遠就不畫（小東西用）
  cull.add = (mesh, o = {}) => {
    const g = mesh.geometry, ix = g.index && g.index.array;
    if (!ix) return;
    add2(ready(mesh, cutPieces(g.attributes.position.array, ix), o));
  };
  // 切好的一個網格 → 登記用的那一筆（還沒加進去畫）。背景補建的先做好、傳上顯示卡，再用 swap 一次換上去
  const ready = cull.ready = (mesh, cut, o = {}) => ({ mesh, parent: o.parent || mesh.parent, attrs: mesh.geometry.attributes, index: new THREE.BufferAttribute(cut.index, 1), max: o.max || 0, cast: mesh.castShadow, pool: [], items: cut.items, runs: [], n: 0, sruns: [], sn: 0 });
  cull.open = (S) => { S.bytes = S.index.array.byteLength; for (const k in S.attrs) S.bytes += S.attrs[k].array.byteLength; return slot(S, 0); };   // 先把第一個網格做出來（可以先傳上顯示卡）
  const add2 = (S) => { for (const i of S.items) items.push(i); src.push(S); slot(S, 0); };
  // 一次換一批：拿掉 out（登記過的那幾筆）、放進 list；blocks：擋得住視線的房子整份換掉。網格自己由呼叫的人整組（Group）加進、移出場景
  cull.swap = (out, list, blocks) => {
    const gone = new Set(out), keep = src.filter((S) => !gone.has(S)); src.length = items.length = 0;
    for (const S of keep) { src.push(S); for (const i of S.items) items.push(i); }
    for (const S of list) add2(S);
    if (blocks) { occ.length = 0; for (const b of blocks) occ.push(b); }
    cull.dirty = true;
  };
  // 第 k 段用的網格（要幾段就開幾個，用過的留著）
  const slot = (S, k) => {
    if (S.pool[k]) return S.pool[k];
    const G = new THREE.BufferGeometry(); for (const a in S.attrs) G.setAttribute(a, S.attrs[a]);
    G.setIndex(S.index); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    let m = S.mesh; if (k) { m = new THREE.Mesh(G, S.mesh.material); m.castShadow = S.mesh.castShadow; m.receiveShadow = S.mesh.receiveShadow; m.renderOrder = S.mesh.renderOrder; m.customDepthMaterial = S.mesh.customDepthMaterial; m.name = S.mesh.name; S.parent.add(m); } else m.geometry = G;
    m.matrixAutoUpdate = false; m.frustumCulled = false;
    return (S.pool[k] = m);
  };
  // 把要畫的塊接成一段一段：key = 'v'（畫面）或 's'（影子）
  const runs = (S, key, out) => {
    let n = 0, end = -1, gap = 0, far = false;
    for (const i of S.items) {
      if (i[key]) { if (n && gap <= cull.gap && !far) out[n - 1][1] = i.start + i.count - out[n - 1][0]; else { const r = out[n] || (out[n] = [0, 0]); r[0] = i.start; r[1] = i.count; n++; } gap = 0; far = false; }
      else { gap += i.count; if (i.far) far = true; }
    }
    return n;
  };
  const apply = (S, list, n) => { for (let k = 0; k < n; k++) { const m = slot(S, k); m.geometry.drawRange.start = list[k][0]; m.geometry.drawRange.count = list[k][1]; m.visible = true; } for (let k = n; k < S.pool.length; k++) S.pool[k].visible = false; };
  // 擋得住視線的房子：外框 [[東, 北], …]（已經往內縮過）、牆頂的高度
  cull.block = (poly, top) => { const a = new Float64Array(poly.length * 2); poly.forEach((p, i) => { a[i * 2] = p[0]; a[i * 2 + 1] = -p[1]; }); let s = 0; const n = poly.length; for (let i = 0; i < n; i++) { const j = (i + 1) % n; s += a[i * 2] * a[j * 2 + 1] - a[j * 2] * a[i * 2 + 1]; } occ.push({ a, n, top, sg: s > 0 ? 1 : -1 }); };

  // ---------- 每個方向的牆 ----------
  const ang = new Float64Array(64);
  const horizon = () => {
    table.fill(-1e9);
    const { x: ex, y: ey, z: ez } = eye;
    for (const o of occ) {
      const { a, n } = o;
      if (n > 60) continue;
      // 鏡頭在這棟裡面就不算；順便找最近的距離
      let inside = false, near = 1e9;
      for (let i = 0, j = n - 1; i < n; j = i++) {
        const xi = a[i * 2] - ex, zi = a[i * 2 + 1] - ez, xj = a[j * 2] - ex, zj = a[j * 2 + 1] - ez;
        if ((zi > 0) !== (zj > 0) && 0 < (xj - xi) * -zi / (zj - zi) + xi) inside = !inside;
        const d = xi * xi + zi * zi; if (d < near) near = d;
      }
      if (inside || near > 450 * 450) continue;
      // 每個頂點的方位，接成連續的角度
      let lo = 1e9, hi = -1e9;
      for (let i = 0; i < n; i++) { let t = Math.atan2(a[i * 2 + 1] - ez, a[i * 2] - ex); if (i) { const q = ang[i - 1]; while (t - q > Math.PI) t -= TAU; while (t - q < -Math.PI) t += TAU; } ang[i] = t; if (t < lo) lo = t; if (t > hi) hi = t; }
      const b0 = Math.ceil(lo * PER), b1 = Math.floor(hi * PER) - 1;                    // 整格都被這棟蓋住的方向
      if (b1 < b0 + 1 || hi - lo > Math.PI * 1.02) continue;
      tick++;
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, x1 = a[i * 2] - ex, z1 = a[i * 2 + 1] - ez, x2 = a[j * 2] - ex, z2 = a[j * 2 + 1] - ez, cr = x1 * z2 - x2 * z1;
        if (cr * o.sg >= 0) continue;                                                   // 只看朝著鏡頭的牆
        const L = Math.hypot(x2 - x1, z2 - z1) || 1e-6, pd = Math.abs(cr) / L;           // 鏡頭到這道牆（延長線）的垂直距離
        let nx = (z2 - z1) / L, nz = -(x2 - x1) / L; if (nx * x1 + nz * z1 < 0) { nx = -nx; nz = -nz; }
        let t0 = ang[i], t1 = ang[j]; if (j === 0) { while (t1 - t0 > Math.PI) t1 -= TAU; while (t1 - t0 < -Math.PI) t1 += TAU; } if (t0 > t1) { const q = t0; t0 = t1; t1 = q; }
        const k0 = Math.max(b0, Math.floor(t0 * PER)), k1 = Math.min(b1, Math.floor(t1 * PER)), tn = Math.atan2(nz, nx);
        for (let k = k0; k <= k1; k++) {
          const u0 = Math.max(t0, k / PER) - tn, u1 = Math.min(t1, (k + 1) / PER) - tn, c0 = Math.cos(u0), c1 = Math.cos(u1), mn = Math.min(c0, c1);
          const far = mn > 1e-3 ? pd / mn : 1e6, nr = u0 * u1 < 0 ? pd : pd / Math.max(c0, c1, 1e-3), b = ((k % BINS) + BINS) % BINS;
          if (stamp[b] !== tick) { stamp[b] = tick; dMax[b] = far; dMin[b] = nr; } else { if (far > dMax[b]) dMax[b] = far; if (nr < dMin[b]) dMin[b] = nr; }
        }
      }
      const H = o.top - ey;
      for (let k = b0; k <= b1; k++) {
        const b = ((k % BINS) + BINS) % BINS; if (stamp[b] !== tick) continue;
        const f = dMax[b]; let r = 0; while (r < NR && RINGS[r] < f) r++; if (r === NR) continue;
        const s = H > 0 ? H / f : H / Math.max(0.5, dMin[b]), q = r * BINS + b; if (s > table[q]) table[q] = s;
      }
    }
    for (let r = 1; r < NR; r++) for (let b = 0, q = r * BINS, p = q - BINS; b < BINS; b++) if (table[p + b] > table[q + b]) table[q + b] = table[p + b];   // 近的牆也擋得住更遠的東西
  };
  // 這個方框（世界座標）是不是整個躲在牆後面
  const hidden = (x0, x1, z0, z1, top) => {
    const ex = eye.x, ez = eye.z, dx = Math.max(x0 - ex, 0, ex - x1), dz = Math.max(z0 - ez, 0, ez - z1), dn = Math.hypot(dx, dz);
    if (dn < RINGS[0]) return false;
    let r = NR - 1; while (r > 0 && RINGS[r] > dn) r--;
    const h = top - eye.y, s = h > 0 ? h / dn : h / Math.hypot(Math.max(Math.abs(x0 - ex), Math.abs(x1 - ex)), Math.max(Math.abs(z0 - ez), Math.abs(z1 - ez)));
    const c = Math.atan2((z0 + z1) / 2 - ez, (x0 + x1) / 2 - ex); let lo = 0, hi = 0;
    for (let k = 0; k < 4; k++) { let t = Math.atan2((k & 2 ? z1 : z0) - ez, (k & 1 ? x1 : x0) - ex) - c; if (t > Math.PI) t -= TAU; else if (t < -Math.PI) t += TAU; if (t < lo) lo = t; if (t > hi) hi = t; }
    const b0 = Math.floor((c + lo) * PER), b1 = Math.floor((c + hi) * PER), q = r * BINS;
    if (b1 - b0 > HALF) return false;
    for (let k = b0; k <= b1; k++) if (table[q + ((k % BINS) + BINS) % BINS] < s + 0.004) return false;
    return true;
  };

  cull.hidden = hidden;

  // ---------- 每一格 ----------
  const setEye = (cam) => {
    const e = cam.matrixWorld.elements; eye.x = e[12]; eye.y = e[13]; eye.z = e[14];
    fr.setFromProjectionMatrix(pm); fr.planes.forEach((q, i) => { planes[i * 4] = q.normal.x; planes[i * 4 + 1] = q.normal.y; planes[i * 4 + 2] = q.normal.z; planes[i * 4 + 3] = q.constant; });
  };
  const inView = (i, P) => { for (let k = 0; k < 24; k += 4) { const a = P[k], b = P[k + 1], c = P[k + 2]; if (a * (a > 0 ? i.x1 : i.x0) + b * (b > 0 ? i.y1 : i.y0) + c * (c > 0 ? i.z1 : i.z0) + P[k + 3] < 0) return false; } return true; };
  // 一個實例（車、路燈、護柱…）要不要放進去畫。60 公尺內一律要（影子會投進畫面）；視野邊上多留 12 度
  world.seen = cull.seen = (x, z, r = 2, top = 3, y0 = -1) => {
    if (!cull.enabled) return true;
    const dx = x - eye.x, dz = z - eye.z, d = Math.hypot(dx, dz);
    if (d < 60) return true;
    const m = r + d * 0.21, y = (top + y0) / 2, h = (top - y0) / 2;
    for (let k = 0; k < 16; k += 4) if (planes[k] * x + planes[k + 1] * y + planes[k + 2] * z + planes[k + 3] < -(m + h * Math.abs(planes[k + 1]))) return false;   // 左右上下四面
    return !hidden(x - r - 1.2, x + r + 1.2, z - r - 1.2, z + r + 1.2, top + 0.6);
  };
  let was = true;
  cull.update = (cam) => {
    pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
    if (!pm.equals(last) || cull.dirty || was !== cull.enabled) {
      last.copy(pm); was = cull.enabled; setEye(cam);
      if (cull.enabled) horizon();
      let view = 0, hid = 0, shown = 0;
      let total = 0;
      for (const S of src) {
        const far2 = S.max * S.max;
        for (const i of S.items) {
          i.v = true; i.far = false;
          if (far2) { const dx = Math.max(i.x0 - eye.x, 0, eye.x - i.x1), dz = Math.max(i.z0 - eye.z, 0, eye.z - i.z1); if (dx * dx + dz * dz > far2) { i.v = false; i.far = true; continue; } }
          if (cull.enabled) { if (!inView(i, planes)) i.v = false; else { view++; if (hidden(i.x0, i.x1, i.z0, i.z1, i.y1)) { i.v = false; hid++; } } }
          if (i.v) shown++;
        }
        S.n = runs(S, 'v', S.runs); total += S.n;
      }
      Object.assign(cull.stat, { pieces: items.length, view, hidden: hid, shown, runs: total });
      // 停著的車、路燈…：轉超過 5 度或走超過 1 公尺才重排
      cam.getWorldDirection(dir);
      if (cull.dirty || Math.hypot(eye.x - at.x, eye.y - at.y, eye.z - at.z) > 1 || dir.x * at.dx + dir.y * at.dy + dir.z * at.dz < 0.9962) { Object.assign(at, eye, { dx: dir.x, dy: dir.y, dz: dir.z }); world.updateParked(eye.x, eye.z); }
      cull.dirty = false;
    }
    for (const S of src) apply(S, S.runs, S.n);
  };
  // 掛到場景和影子上。畫影子的時候換成「影子範圍裡會投影子的」那幾段（畫面外的房子也會把影子投進來），畫完再換回來
  const sp = new Float64Array(24);
  cull.attach = (scene, renderer) => {
    const prev = scene.onBeforeRender;
    scene.onBeforeRender = (r, sn, cam, rt) => { cull.update(cam); if (prev) prev(r, sn, cam, rt); };
    const SM = renderer.shadowMap, draw = SM.render;
    SM.render = (lights, sn, cam) => {
      const L = lights.find((l) => l.shadow && l.isDirectionalLight);
      if (!L || !SM.enabled || (!SM.autoUpdate && !SM.needsUpdate)) return draw.call(SM, lights, sn, cam);
      L.shadow.updateMatrices(L); L.shadow.getFrustum().planes.forEach((q, i) => { sp[i * 4] = q.normal.x; sp[i * 4 + 1] = q.normal.y; sp[i * 4 + 2] = q.normal.z; sp[i * 4 + 3] = q.constant; });
      for (const S of src) {
        if (!S.cast) { S.sn = 0; continue; }
        for (const i of S.items) i.s = !i.far && inView(i, sp);
        S.sn = runs(S, 's', S.sruns); apply(S, S.sruns, S.sn);
      }
      draw.call(SM, lights, sn, cam);
      for (const S of src) if (S.cast) apply(S, S.runs, S.n);
    };
  };
  return cull;
}
