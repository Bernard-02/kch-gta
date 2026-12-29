// tools/shell_check.py 在測試頁面裡執行的那一段（不是遊戲的一部分）：把場景的三角形、玩家走得到的地方的視點、擋視線的房子外框倒出來。
window.SHELL = (() => {
  const k = __kr, w = k.world, THREE = window.THREE;
  const save = window.SHELL_SAVE || ((name, parts) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(parts)); a.download = name; document.body.append(a); a.click(); a.remove(); return 1; });
  // ---- 三角形：v0、e1、e2（世界座標）＋第幾批（最高位元 = 兩面都看得到）＋顏色（拍快照用）
  function tris() {
    k.scene.updateMatrixWorld(true);
    const skip = new Set(); for (const v of w.vehicles) v.group.traverse((o) => skip.add(o)); if (k.char && k.char.root) k.char.root.traverse((o) => skip.add(o));
    const src = new Map(w.cull.src.map((S) => [S.mesh, S])), pool = new Set(); for (const S of w.cull.src) S.pool.forEach((m, i) => i && pool.add(m));
    const names = [], idx = new Map(), out = [], count = {}, KEPT = window.SHELL_KEPT || new Map(), SRC = window.SHELL_SRC || ['']; let inst = [], total = 0;
    const name = (l, s) => { const q = l + '|' + s; let b = idx.get(q); if (b === undefined) { idx.set(q, (b = names.length)); names.push(l + '|' + SRC[s]); } return b; };   // 批次｜哪一行畫的
    k.scene.traverse((m) => {
      if (!m.isMesh || skip.has(m) || pool.has(m) || m === w.sky || m.isSkinnedMesh) return;
      const mat = Array.isArray(m.material) ? m.material[0] : m.material;
      if (!mat || mat.isShaderMaterial || mat.transparent || mat.alphaTest > 0 || mat.alphaToCoverage || mat.side === THREE.BackSide || mat.colorWrite === false) return;
      const S = src.get(m), g = m.geometry, p = (S ? S.attrs.position : g.attributes.position), ix = S ? S.index : g.index, n = (ix ? ix.count : p.count) / 3 | 0, R = KEPT.get(p), IX = R ? R.index : ix && ix.array;
      const label = (m.name || mat.name || '#' + (mat.map ? 'map' : mat.color ? mat.color.getHexString() : '?')) + (mat.side === THREE.DoubleSide ? '＝' : '') + (mat.userData.order !== undefined ? '~地面' : '');
      if (m.isInstancedMesh) { inst.push(label + ':' + n); return; }
      count[label] = (count[label] || 0) + n; total += n; const b0 = name(label, 0);
      const cl = S ? S.attrs.color : g.attributes.color, mc = mat.color || { r: 1, g: 1, b: 1 }, q8 = (v) => Math.max(0, Math.min(255, Math.round(255 * Math.pow(Math.max(0, v), 0.4545)))), buf = new ArrayBuffer(n * 44), F = new Float32Array(buf), I = new Int32Array(buf), a = p.array, st = p.itemSize, e = m.matrixWorld.elements, tw = mat.side === THREE.DoubleSide || mat.userData.order !== undefined ? 0x40000000 : 0, fl = m.matrixWorld.determinant() < 0;
      const id = !m.matrixWorld.equals(new THREE.Matrix4()), v = new Float32Array(9);
      for (let t = 0, o = 0; t < n; t++, o += 11) {
        for (let c = 0; c < 3; c++) {
          const q = fl ? 2 - c : c, i = (IX ? IX[t * 3 + q] : t * 3 + q) * st; let x = a[i], y = a[i + 1], z = a[i + 2];
          if (id) { const X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13]; z = e[2] * x + e[6] * y + e[10] * z + e[14]; x = X; y = Y; }
          v[c * 3] = x; v[c * 3 + 1] = y; v[c * 3 + 2] = z;
        }
        F[o] = v[0]; F[o + 1] = v[1]; F[o + 2] = v[2]; F[o + 3] = v[3] - v[0]; F[o + 4] = v[4] - v[1]; F[o + 5] = v[5] - v[2]; F[o + 6] = v[6] - v[0]; F[o + 7] = v[7] - v[1]; F[o + 8] = v[8] - v[2]; I[o + 9] = (R ? name(label, R.src[t]) : b0) | tw; const ci = cl ? (IX ? IX[t * 3] : t * 3) * cl.itemSize : -1; I[o + 10] = ci < 0 ? q8(mc.r) | q8(mc.g) << 8 | q8(mc.b) << 16 : q8(cl.array[ci] * mc.r) | q8(cl.array[ci + 1] * mc.g) << 8 | q8(cl.array[ci + 2] * mc.b) << 16;
      }
      out.push(buf);
    });
    save('tri.bin', out);
    return JSON.stringify({ names, count, total, inst: inst.length, props: w.lmProps || [] });
  }
  // ---- 走得到的地方：一公尺一格，從出生點往外淹
  let grid = null; const OX = 0.13137, OZ = 0.27183;   // 格子錯開一點、每點試兩次：剛好落在牆線上（距離 0）的點，碰撞會判成沒撞到，就「走進」房子裡了
  function flood() {
    const HX = Math.floor(w.bounds.hx) - 1, HZ = Math.floor(w.bounds.hz) - 1, nx = HX * 2 + 1, nz = HZ * 2 + 1, y = new Float32Array(nx * nz).fill(NaN), from = new Int32Array(nx * nz).fill(-1), R = 0.35, q = [];
    const free = (x, z, h) => !w.resolveCircle(x + OX, z + OZ, R, null, h + 0.3).hit && !w.resolveCircle(x + OX + 0.0031, z + OZ + 0.0017, R, null, h + 0.3).hit, gnd = (x, z, h) => w.groundAt(x + OX, z + OZ, h);
    const seed = (x, z) => { x = Math.round(x); z = Math.round(z); for (let d = 0; d < 6; d++) for (const [a, b] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { const X = x + a, Z = z + b, h = gnd(X, Z, w.hAt(X, Z)); if (Math.abs(X) < HX && Math.abs(Z) < HZ && free(X, Z, h)) { const i = (Z + HZ) * nx + X + HX; if (isNaN(y[i])) { y[i] = h; q.push(i); } return; } } };
    seed(w.start.x, w.start.z); for (const s of w.spawns) seed(s.x, s.z);
    for (const s of [40, 100, 200, 300]) { const p = w.bridge.at(s), x = Math.round(p.x), z = Math.round(p.z), i = (z + HZ) * nx + x + HX, h = gnd(x, z, p.y + 1); if (isNaN(y[i]) && h > 2) { y[i] = h; q.push(i); } }   // 橋面（一公尺一格走不上樓梯）、北岸
    for (const [x, z] of [[-10, -55], [-330, -300], [-430, -330], [450, -100], [100, -150]]) seed(x, z);
    for (let head = 0; head < q.length; head++) {
      const i = q[head], X = i % nx - HX, Z = (i / nx | 0) - HZ, h = y[i];
      for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = X + a, z = Z + b; if (Math.abs(x) > HX || Math.abs(z) > HZ) continue;
        const j = (z + HZ) * nx + x + HX; if (!isNaN(y[j])) continue;
        const g = gnd(x, z, h); if (g - h > 1.3 || h - g > 6 || !free(x, z, g) || !free(X + a / 2, Z + b / 2, h)) continue;
        y[j] = g; from[j] = i; q.push(j);
      }
    }
    grid = { HX, HZ, nx, nz, y, q };
    save('reach.bin', [new Int32Array([HX, HZ, nx, nz]), y, from]);
    return q.length;
  }
  // ---- 視點：每隔幾公尺挑一點（騎樓、靠牆的地方密一點），每點四個方位的平視（1.7 公尺）＋四個方位的跟拍鏡頭（照 main.js 的 stepCamera 算，含被牆擋住往前收）
  function views(gapOpen, gapNear, only) {
    const { HX, HZ, nx, nz, y, q } = grid, G = 4, pick = new Map(), out = []; let s = 12345, pts = 0;
    const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0, ((s ^ (s >>> 13)) >>> 0) / 4294967296));
    const ord = Uint32Array.from(q); for (let i = ord.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = ord[i]; ord[i] = ord[j]; ord[j] = t; }
    const wall = (i) => { const X = i % nx, Z = i / nx | 0; for (const [a, b] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) { const x = X + a, z = Z + b; if (x >= 0 && z >= 0 && x < nx && z < nz && isNaN(y[z * nx + x])) return true; } return false; };
    for (const i of ord) {
      const X = i % nx - HX + OX, Z = (i / nx | 0) - HZ + OZ, h = y[i]; if (only && !(X > only[0] && X < only[1] && -Z > only[2] && -Z < only[3])) continue;
      const gap = w.arcadeY(X, Z) !== undefined || wall(i) ? gapNear : gapOpen, cx = Math.floor(X / G), cz = Math.floor(Z / G), r = Math.ceil(gap / G); let ok = true;
      for (let a = -r; ok && a <= r; a++) for (let b = -r; b <= r; b++) { const l = pick.get((cx + a) * 4096 + cz + b); if (l && l.some((p) => Math.hypot(p[0] - X, p[1] - Z) < Math.min(gap, p[2]))) { ok = false; break; } }
      if (!ok) continue;
      const k = cx * 4096 + cz; if (!pick.has(k)) pick.set(k, []); pick.get(k).push([X, Z, gap]); pts++;
      const yaw0 = rnd() * 1.5708;
      for (let d = 0; d < 4; d++) { // 平視
        const yaw = yaw0 + d * 1.5708, p = -0.06 + rnd() * 0.24;
        out.push(X, h + 1.7, Z, X + Math.sin(yaw) * 10, h + 1.7 + 10 * p, Z + Math.cos(yaw) * 10, 58, 0);
      }
      for (let d = 0; d < 4; d++) { // 跟拍
        const yaw = yaw0 + 0.7854 + d * 1.5708, c = (d + pts) & 3, pitch = [0.16, 0.36, 0.7, 1.1][c], dist = 4.7 * [1, 1.35, 1.9, 1.6][c], ty = h + 1.35, cp = Math.cos(pitch), wx = X - Math.sin(yaw) * cp * dist, wz = Z - Math.cos(yaw) * cp * dist;
        const hit = w.cameraClip(X, Z, wx, wz, ty + Math.sin(pitch) * dist); if (hit < 1 && Math.min(1, 1.5 / (dist * cp)) > hit - 0.02) continue;   // 人貼著牆站、鏡頭最短 1.5 公尺：鏡頭本來就在牆裡面，牆看穿才看得到人，不算穿幫
        const clip = hit < 1 ? hit - 0.06 : 1, x = X + (wx - X) * clip, z = Z + (wz - Z) * clip; let yy = Math.max(ty + Math.sin(pitch) * dist * clip, w.groundAt(x, z, ty) + 0.3);
        const af = w.arcadeY(x, z) ?? w.arcadeY(X, Z); if (af !== undefined) yy = Math.min(yy, af + 2.81);
        out.push(x, yy, z, X, ty + 0.2, Z, 58, 1);
      }
    }
    save('view.bin', [new Float32Array(out)]);
    return pts;
  }
  // ---- 擋得住視線的房子（cull.js 登記的，一定要是實心的）：視線穿進去就是看穿整棟
  function occ() {
    const L = w.cull.occ, out = new Float32Array(L.length * 68);
    L.forEach((o, i) => { const n = Math.min(31, o.n), b = i * 68; let cx = 0, cz = 0, r = 0; for (let k = 0; k < o.n; k++) { cx += o.a[k * 2] / o.n; cz += o.a[k * 2 + 1] / o.n; } for (let k = 0; k < o.n; k++) r = Math.max(r, Math.hypot(o.a[k * 2] - cx, o.a[k * 2 + 1] - cz)); out.set([o.n > 31 ? 0 : n, o.top, cx, cz, r], b); if (o.n <= 31) for (let k = 0; k < n * 2; k++) out[b + 5 + k] = o.a[k]; });
    save('occ.bin', [out]);
    return L.length;
  }
  return { tris, flood, views, occ };
})();
