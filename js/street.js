// 街道家具：護柱、花槽、路邊停放的摩托車、交通牌、配電箱、人孔蓋、水溝蓋、導盲磚、車底的陰影。
// 位置都由固定種子決定，每次載入一樣。
// 分兩半（見 world.js 的 createWorld）：planStreets 決定擺哪裡、蓋不會動的（背景工人裡跑）；putStreets 把可以騎走的摩托車、車底的影子放進畫面。
import { canvasTexture } from './util.js';
import { Batch } from './world.js';
import { Frame, lift } from './shophouse.js';
import { PARTS, partUV, decalUV, weather } from './materials.js';
import { parkedScooterGeometry, SCOOTER_COLORS } from './scooter.js';
import { CAR_TYPES } from './cars.js';
const THREE = window.THREE;
const C = (h) => new THREE.Color(h);
const W1 = { r: 1, g: 1, b: 1 }, UP = [0, 1, 0];

export function planStreets(scene, world, D, o) {
  const { shops, unflat, decalTex, shadeTex, mats, pave, layer, add, hash } = o;
  const fine = shops.fine, core = shops.core, HX = D.hx, HZ = D.hy;
  // 貼在地上的東西分兩包：人行道上的（walk）和馬路、停車場上的（road，比人行道低一階，world.flatLvl 問得到）。兩包用不同的模板測試畫（見 world.js 的 layer）。
  // 這些都是照平地畫的（y 只有 0.03、0.05 這種「離地多高」），放進場景時 world.js 的 add() 會把它們蓋到地勢上。
  // 立體的小東西（花槽、垃圾桶、配電箱、盆栽）也是照平地蓋，蓋完用 lift 抬到腳下的地面（world.lvl）；貼地的底往下多伸 15 公分，斜坡上低的那一側才不會懸空。
  const apron = new Batch(), decal = { walk: new Batch(), road: new Batch() }, shade = { walk: new Batch(), road: new Batch() };
  const free = (x, z, r) => !world.resolveCircle(x, z, r, null).hit && !world.keepOut(x, z, r);
  const keep = (x, z, r) => Math.hypot(x - world.start.x, z - world.start.z) > r && !world.spawns.some((s) => Math.hypot(s.x - x, s.z - z) < r);
  // 平鋪在地上的一塊：中心、沿著 (ux,uz) 的長、垂直方向的寬
  const lay = (pair, x, z, ux, uz, len, wid, uv, col = W1, y = 0.05) => {
    const lv = world.flatLvl(x, z), B = lv < 0 ? pair.road : pair.walk;
    const a = len / 2, b = wid / 2, vx = uz, vz = -ux, P = (s, t) => [x + ux * s + vx * t, y + lv, z + uz * s + vz * t];
    B.quad(P(-a, -b), P(a, -b), P(a, b), P(-a, b), uv, col, UP);
  };
  const SOFT = [0.004, 0.01, 0.496, 0.99], STAIN = [0.504, 0.01, 0.996, 0.99];

  // ---------- 盆栽、花槽 ----------
  const pr = (x, z) => fine.get(x, z, 'prop'), CONC = C('#b3aea2'), TERRA = C('#96543a');
  function shrub(x, z, y, w, h, k, flower) {
    const B = fine.get(x, z, 'leaf'), uv = partUV(flower ? PARTS.FLOWER : PARTS.SHRUB);
    for (let i = 0; i < 3; i++) {
      const a = k * 0.7 + (i / 3) * Math.PI, c = Math.cos(a) * w / 2, s = Math.sin(a) * w / 2, t = 0.12 * h;
      B.quad([x - c, y - t, z - s], [x + c, y - t, z + s], [x + c, y + h, z + s], [x - c, y + h, z - s], uv, W1, [0.5, 0.5, 1, 1], [0, 0.94, 0.34]);
    }
  }
  const FEET = 0.15, onGround = (x, z, f, gy = world.lvl(x, z)) => { lift.begin(); f(); lift.end(gy, FEET); };
  function planter(x, z, tx, tz, k) { onGround(x, z, () => planter0(x, z, tx, tz, k)); lay(shade, x, z, tx, tz, 1.9, 1.1, SOFT); }
  function planter0(x, z, tx, tz, k) {
    const F = new Frame(x, z, tx, tz, -tz, tx), L = 0.62, B = fine.get(x, z, 'plaster');
    F.box(B, -L, L, 0, 0.44, -0.22, 0.22, CONC, 'fblr', 1.5); F.box(B, -L - 0.04, L + 0.04, 0.44, 0.5, -0.26, 0.26, C('#c4bfb2'), 'fblrt', 1.5);
    F.box(pr(x, z), -L + 0.05, L - 0.05, 0.5, 0.505, -0.18, 0.18, C('#3b2c20'), 't', 0);
    shrub(...F.p(-0.3, 0, 0).filter((_, i) => i !== 1), 0.5, 0.78, 0.68, k, k & 1); shrub(...F.p(0.3, 0, 0).filter((_, i) => i !== 1), 0.5, 0.82, 0.62, k + 2, k & 2);
    for (const o of [-0.35, 0, 0.35]) world.addCircle(x + tx * o, z + tz * o, 0.3);
  }
  // gy：擺在哪個高度上（不給 = 腳下的地面；騎樓裡的盆栽給那一間的地板底）
  function pot(x, z, y, k, big = 1, gy) { onGround(x, z, () => pot0(x, z, y, k, big), gy); if (y < 0.05) lay(shade, x, z, 1, 0, 0.9 * big, 0.9 * big, SOFT); }
  function pot0(x, z, y, k, big = 1) {
    const F = new Frame(x, z, 1, 0, 0, 1), B = pr(x, z), n = 7, r0 = 0.13 * big, r1 = 0.2 * big, h = 0.32 * big, col = k % 3 ? TERRA : C('#5d6f73');
    for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832, b = ((i + 1) / n) * 6.2832, p = (t, r, yy) => F.p(-Math.cos(t) * r, yy, Math.sin(t) * r); B.quad(p(a, r0, y), p(b, r0, y), p(b, r1, y + h), p(a, r1, y + h), null, col, [0.6, 0.6, 1, 1]); }
    { const q = (i) => { const t = (i % n) / n * 6.2832; return F.p(-Math.cos(t) * r1 * 0.96, y + h - 0.025, Math.sin(t) * r1 * 0.96); }; for (const i of [1, 3, 5]) B.quad(q(0), q(i), q(i + 1), q(i + 2), null, C('#3b2c20'), null, [0, 1, 0]); }   // 盆口的土（不然從上面看進去是空的）
    shrub(x, z, y + h, 0.72 * big, 0.68 * big, k, k % 5 === 0);
    world.addCircle(x, z, 0.2 * big);
  }
  function bin(x, z, tx, tz) { onGround(x, z, () => bin0(x, z, tx, tz)); lay(shade, x, z, tx, tz, 1.1, 1.1, SOFT); }
  function bin0(x, z, tx, tz) {
    const F = new Frame(x, z, tx, tz, -tz, tx), B = pr(x, z), g = C('#2c5f3c');
    F.box(B, -0.25, 0.25, 0.1, 0.9, -0.27, 0.27, g, 'fblr', 0); F.box(B, -0.29, 0.29, 0.9, 0.97, -0.31, 0.32, C('#234b30'), 'fblrt', 0); F.box(B, -0.2, 0.2, 0.55, 0.72, 0.27, 0.275, C('#cfcfc2'), 'f', 0);
    F.box(B, -0.27, -0.2, 0, 0.18, -0.3, -0.12, C('#1c1c1c'), 'fblr', 0); F.box(B, 0.2, 0.27, 0, 0.18, -0.3, -0.12, C('#1c1c1c'), 'fblr', 0);
    world.addCircle(x, z, 0.32);
  }
  function cabinet(x, z, tx, tz) { onGround(x, z, () => cabinet0(x, z, tx, tz)); lay(shade, x, z, tx, tz, 1.6, 0.9, SOFT); }
  function cabinet0(x, z, tx, tz) {
    const F = new Frame(x, z, tx, tz, -tz, tx), B = pr(x, z), g = C('#76837c');
    F.box(B, -0.5, 0.5, 0.12, 1.25, -0.2, 0.2, g, 'fblr', 0); F.box(B, -0.55, 0.55, 1.25, 1.31, -0.25, 0.25, C('#8a958e'), 'fblrt', 0); F.box(fine.get(x, z, 'plaster'), -0.56, 0.56, 0, 0.12, -0.26, 0.26, CONC, 'fblrt', 1.5);
    F.box(B, -0.005, 0.005, 0.15, 1.22, 0.2, 0.203, C('#3a423e'), 'f', 0); F.box(B, 0.05, 0.1, 0.66, 0.8, 0.2, 0.22, C('#3a423e'), 'flr', 0); for (let k = 0; k < 4; k++) F.box(B, -0.4, -0.12, 0.3 + k * 0.06, 0.33 + k * 0.06, 0.2, 0.203, C('#4a534e'), 'f', 0);
    F.box(B, 0.18, 0.4, 0.86, 1.06, 0.2, 0.203, C('#c9a23c'), 'f', 0);
    for (const o of [-0.3, 0, 0.3]) world.addCircle(x + tx * o, z + tz * o, 0.27);
  }

  // ---------- 店屋門口：沿著店面排的鋪面、水溝蓋、機車、花盆 ----------
  const bikes = [], grid = new Map(), GK = (x, z) => Math.floor(x / 24) * 4096 + Math.floor(z / 24);
  for (const { F, w, id, h, y: bayY = 0 } of shops.bays) {
    const mid = F.p(w / 2, 0, 1); grid.set(GK(mid[0], mid[2]), 1);
    let dep = 0.6;
    for (; dep < 9; dep += 0.35) { const p = F.p(w / 2, 0, dep); if (world.roadDist(p[0], p[2]) < 0.35) break; }
    const P = (x, z) => F.p(x, 0.03, z), off = (F.ax * F.tx + F.az * F.tz) / 4;
    const road = world.roadDist(...[F.p(w / 2, 0, dep)[0], F.p(w / 2, 0, dep)[2]]) < 0.36;
    if (!D.pave) apron.quad(P(0, 0.08), P(w, 0.08), P(w, dep), P(0, dep), [off, 0, off + w / 4, dep / 4], null, UP);
    // 騎樓外的排水溝：水泥蓋板，隔幾塊一片鐵柵
    const n = Math.max(2, Math.round(w / 0.85));
    for (let i = 0; i < n; i++) decal.walk.quad(P(w * i / n, 0.1), P(w * (i + 1) / n, 0.1), P(w * (i + 1) / n, 0.62), P(w * i / n, 0.62), decalUV(hash(id * 13 + i) % 4 === 0 ? 2 : 1), W1, UP);
    // 牆腳暗一點
    shade.walk.quad(P(0, -0.1), P(w, -0.1), P(w, 0.75), P(0, 0.75), [0.2, 0.5, 0.3, 0.98], null, UP);
    const k = hash(id * 3571 + 11), at = (x, z) => { const p = F.p(x, 0, z); return [p[0], p[2]]; };
    if (k % 100 < 14 && dep > 1.6) { const [x, z] = at(w * 0.35, Math.min(dep - 0.7, 1.5)); lay(decal, x, z, F.tx, F.tz, 0.8, 0.8, decalUV(0)); }
    if ((k >>> 7) % 100 < 30) { const [x, z] = at(w * 0.6, dep * 0.6); lay(shade, x, z, F.tx, F.tz, 1.4 + (k & 7) * 0.2, 1.2, STAIN); }
    if (!road) continue;
    if (dep > 1.9 && (k >>> 3) % 100 < 30) {
      const c = 2 + (k >>> 11) % 3, z0 = Math.min(dep - 0.95, 1.7), lean = ((k >>> 13) & 1 ? 1 : -1) * 0.42;
      for (let i = 0; i < c; i++) {
        const [x, z] = at(w * 0.5 + (i - (c - 1) / 2) * 0.82, z0);
        if (!free(x, z, 0.55) || !keep(x, z, 3) || world.noPark(x, z, -1)) continue;
        const yaw = Math.atan2(F.nx, F.nz) + lean + ((k >>> (i + 14)) & 3) * 0.05, sc = SCOOTER_COLORS[(k >>> (i * 3 + 16)) % SCOOTER_COLORS.length];
        // 車頭朝馬路（騎上去按前進就能直接騎走，不會一頭撞上騎樓柱子）
        // 碰撞：沿著車身排四個小圓，整台車從頭到尾都擋得住
        const ids = [-0.66, -0.22, 0.22, 0.66].map((o) => world.addCircle(x + Math.sin(yaw) * o, z + Math.cos(yaw) * o, 0.27));
        bikes.push({ kind: 'scooter', x, z, h: yaw, c: sc, color: sc.paint, ids, taken: false });
      }
    } else if ((k >>> 5) % 100 < 26) { const [x, z] = at(w * 0.5, 0.95); if (free(x, z, 0.7) && keep(x, z, 2.5)) planter(x, z, F.tx, F.tz, k % 7); }
    else if ((k >>> 5) % 100 < 36) { const [x, z] = at(w * 0.14, 0.55); if (free(x, z, 0.4)) bin(x, z, F.tx, F.tz); }
    else if ((k >>> 5) % 100 < 42) { const [x, z] = at(w * 0.5, 0.4); if (free(x, z, 0.6)) cabinet(x, z, F.tx, F.tz); }
    if ((k >>> 19) % 100 < 46) for (let i = 0; i < 1 + (k >>> 23) % 3; i++) { const [x, z] = at(0.62 + i * 0.5, 0.42); if (free(x, z, 0.2)) pot(x, z, 0, k + i, 1 + ((k >>> i) & 1) * 0.25); }
    if ((k >>> 21) % 100 < 40) { const [x, z] = at(0.6, -1.85); pot(x, z, 0.14, k, 1.1, bayY); } // 騎樓裡：擺在這一間的地板上
  }

  // 指定位置的摩托車（build_map.py 的 BIKES：張和興那一棟四周，照街景擺）：[東, 北, 車頭方向（度，北 = 0、東 = 90）, 第幾種顏色]
  for (const [e, n, hd, c] of D.bikes || []) {
    const x = e, z = -n, r = hd * Math.PI / 180, yaw = Math.atan2(Math.sin(r), -Math.cos(r)), sc = SCOOTER_COLORS[c % SCOOTER_COLORS.length];
    bikes.push({ kind: 'scooter', x, z, h: yaw, c: sc, color: sc.paint, ids: [-0.66, -0.22, 0.22, 0.66].map((o) => world.addCircle(x + Math.sin(yaw) * o, z + Math.cos(yaw) * o, 0.27)), taken: false });
  }

  // ---------- 路邊：護柱、花槽、交通牌 ----------
  const near = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (grid.has(GK(x + a * 24, z + b * 24))) return true; return false; };
  const bol = [], post = [];
  D.roads.forEach((r, ri) => {
    if (r.w < 5.4 || r.t === 'service' || r.t === 'track') return;
    const line = unflat(r.p), main = r.n === 'Jalan Main Bazaar';
    for (const side of [1, -1]) {
      let carry = 2;
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-6) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, tx = ux, tz = -uy;
        const at = (d, off) => [a[0] + ux * d - uy * off * side, -(a[1] + uy * d + ux * off * side)];
        let d = carry;
        for (; d < L; d += 2.6) {
          const [x, z] = at(d, r.w / 2 + 0.78);
          if (Math.abs(x) > HX - 5 || Math.abs(z) > HZ - 5 || !near(x, z) || world.roadDist(x, z, ri) < 1.6) continue;
          const k = hash(ri * 7001 + Math.round(d * 10) + (side > 0 ? 0 : 333) + i * 77), slot = Math.floor(d / 2.6) % 7;
          if (!keep(x, z, 2.2) || !free(x, z, 0.4)) continue;
          if (main) { if (slot === 6 && k % 100 < 20) { post.push([x, z, Math.atan2(ux * side, -uy * side), k % 3]); world.addCircle(x, z, 0.1); } }   // 海唇街：真的沒有護柱、沒有路邊花槽、沒有導盲磚（街景 2024-09），花盆在分隔島上
          else if (slot === 3 && k % 100 < 30) { if (free(x, z, 0.75)) planter(x, z, tx, tz, k % 7); }
          else if (slot === 6 && k % 100 < 28) { post.push([x, z, Math.atan2(ux * side, -uy * side), k % 3]); world.addCircle(x, z, 0.1); }
          else if (hash(ri * 31 + side) % 3 === 0 && k % 100 < 85) { bol.push([x, z]); world.addCircle(x, z, 0.12); }
          // 路上的人孔蓋、油漬
          if (k % 100 < 12) { const [mx, mz] = at(d, 1.7); lay(decal, mx, mz, tx, tz, 0.86, 0.86, decalUV(0)); }
          if ((k >>> 8) % 100 < 26) { const [mx, mz] = at(d, r.w / 2 - 1.1); lay(shade, mx, mz, tx, tz, 1.3 + (k & 3) * 0.4, 1.0, STAIN); }
          if ((k >>> 12) % 100 < 16) { const [mx, mz] = at(d, r.w / 2 - 0.62); lay(decal, mx, mz, tx, tz, 0.7, 0.42, decalUV(2)); }
        }
        carry = d - L;
      }
    }
  });

  const dm = new THREE.Object3D(), put = (im, i, x, y, z, rot, s = 1) => { dm.position.set(x, y, z); dm.rotation.set(0, rot, 0); dm.scale.setScalar(s); dm.updateMatrix(); im.setMatrixAt(i, dm.matrix); };
  if (bol.length) {
    // 護柱：旋轉體輪廓 + 頂點色（黃色反光帶、白環）
    const prof = [[0.17, 0], [0.17, 0.03], [0.1, 0.035], [0.1, 0.54], [0.102, 0.545], [0.102, 0.7], [0.1, 0.705], [0.094, 0.9], [0.06, 0.96], [0, 0.98]];
    const g = new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p[0], p[1])), 9), p = g.attributes.position, c = [], G1 = C('#8f908b'), Y1 = C('#c99a22');
    for (let i = 0; i < p.count; i++) { const q = i % prof.length, m = q === 4 || q === 5 ? Y1 : G1, k = q < 3 ? 0.55 : 1; c.push(m.r * k, m.g * k, m.b * k); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const im = new THREE.InstancedMesh(g, weather(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), 'prop', 0.9), bol.length);
    world.nearInst(im, bol.map(([x, z], i) => { put(im, i, x, world.lvl(x, z) + 0.02, z, 0); lay(shade, x, z, 1, 0, 0.6, 0.6, SOFT); return [x, z, dm.matrix.clone()]; }), 95);
    im.frustumCulled = false; im.castShadow = im.receiveShadow = true; scene.add(im);
  }
  if (post.length) {
    const tex = canvasTexture(384, 128, (g) => {
      const T = (x, t, s, y = 70) => { g.fillStyle = '#fff'; g.font = `900 ${s}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, x, y); };
      g.fillStyle = '#1c56a0'; g.fillRect(0, 0, 128, 128); g.strokeStyle = '#fff'; g.lineWidth = 5; g.strokeRect(7, 7, 114, 114); T(64, 'P', 88);
      g.fillStyle = '#e9e7de'; g.fillRect(128, 0, 128, 128); g.fillStyle = '#b3261e'; g.beginPath(); g.arc(192, 64, 56, 0, 7); g.fill(); g.fillStyle = '#e9e7de'; g.fillRect(150, 52, 84, 24);
      g.fillStyle = '#1c56a0'; g.fillRect(256, 0, 128, 128); g.strokeRect(263, 7, 114, 114); T(320, 'SEHALA', 26, 36); T(320, '➜', 66, 82);
    });
    const pm = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.03, 2.7, 7).translate(0, 1.35, 0), new THREE.MeshStandardMaterial({ color: 0x8c918f, roughness: 0.5, metalness: 0.4 }), post.length);
    const face = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }), back = new THREE.MeshStandardMaterial({ color: 0x7b7f7d, roughness: 0.6 });
    post.forEach(([x, z, r], i) => put(pm, i, x, world.lvl(x, z), z, 0));
    for (let v = 0; v < 3; v++) {
      const l = post.filter((p) => p[3] === v); if (!l.length) continue;
      const g = new THREE.BoxGeometry(0.52, 0.52, 0.02).translate(0, 2.42, 0.045), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, (u.getX(i) + v) / 3);
      const im = new THREE.InstancedMesh(g, [back, back, back, back, face, back], l.length); l.forEach(([x, z, r], i) => put(im, i, x, world.lvl(x, z), z, r)); im.castShadow = true; scene.add(im);
    }
    pm.castShadow = true; scene.add(pm);
  }

  // 路邊的汽車原本只有車頭、車尾兩個圓，人和摩托車可以從車身中間穿過去：中間補一個（開走時一起拿掉）
  for (const p of world.parked) p.ids.push(world.addCircle(p.x, p.z, 0.95));
  world.parked.push(...bikes); // 跟路邊的汽車放在同一份清單，主程式就能一起找、一起開走（world.takeParked）

  // 車底的陰影、貼地的東西（停著的車寫死在地上；能動的車每格跟著走，見 putStreets）
  add(apron, layer(pave.map, 1.5, 0xffffff, { normalMap: pave.normalMap, roughness: 0.82 }));
  add(decal.walk, layer(decalTex, 3.5)); add(decal.road, layer(decalTex, 3.5, 0xffffff, { sunk: true }));
  add(shade.walk, shadeMat(world, shadeTex, false)); add(shade.road, shadeMat(world, shadeTex, true));
}
// 車底的陰影：乘上去的暗處。sunk = 馬路上的那一份（低一階）
const shadeMat = (world, map, sunk) => world.groundState(new THREE.MeshBasicMaterial({ map, blending: THREE.MultiplyBlending, toneMapped: false, fog: false }), 3.6, sunk);

// 放進畫面（live；js/stage.js 呼叫，停著的車換一批就重做一次）。world.parked：這一批停著的車和摩托車
export function putStreets(scene, world, { shadeTex }, pause) {
  const bikes = world.parked.filter((p) => p.kind === 'scooter'), once = world.once;
  // ---------- 路邊的摩托車：近的用細緻版，遠的簡化 ----------
  if (bikes.length) {
    const [paintM, rest] = once('bikeM', () => [new THREE.MeshStandardMaterial({ roughness: 0.3, metalness: 0.2, side: THREE.DoubleSide }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide })]);
    const sets = [1, 0].map((lod) => {
      const g = once('bike-' + lod, () => parkedScooterGeometry(lod)), n = lod ? 14 : bikes.length, out = [];
      for (const [k, m] of [['paint', paintM], ['accent', paintM], ['rest', rest], ['basket', rest]]) {
        if (!g[k] || (k === 'basket' && !lod)) continue;
        const im = new THREE.InstancedMesh(g[k], m, n); im.frustumCulled = false; im.castShadow = lod === 1; im.receiveShadow = true; im.count = 0; im.key = k;
        if (k === 'paint' || k === 'accent') im.setColorAt(0, W1.c || new THREE.Color(1, 1, 1));
        scene.add(im); out.push(im);
      }
      return out;
    });
    for (const b of bikes) { b.y = world.lvl(b.x, b.z); b.m = world.groundMatrix(new THREE.Matrix4(), b.x, b.y + 0.03, b.z, b.h); b.pc = C(b.c.paint); b.ac = C(b.c.accent || b.c.paint); } // 斜坡上車身跟著地面斜
    const prev = world.updateParked;
    world.updateParked = (cx, cz) => {
      prev(cx, cz);
      const n = [0, 0], dist = (b) => Math.hypot(b.x - cx, b.z - cz), list = bikes.filter((b) => !b.taken && dist(b) < 130 && world.seen(b.x, b.z, 1.4, b.y + 1.5, b.y)).sort((p, q) => dist(p) - dist(q));
      for (const b of list) {
        const s = dist(b) < 32 && n[0] < 14 ? 0 : 1;
        for (const im of sets[s]) { im.setMatrixAt(n[s], b.m); if (im.instanceColor) im.setColorAt(n[s], im.key === 'paint' ? b.pc : b.ac); }
        n[s]++;
      }
      sets.forEach((ims, s) => ims.forEach((im) => { im.count = n[s]; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }));
    };
  }

  // ---------- 車底的陰影 ----------
  const [shadeM, shadeR] = once('shadeM', () => [false, true].map((k) => shadeMat(world, shadeTex, k)));
  const blobGeo = once('blob', () => { const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, 0.004 + u.getX(i) * 0.492, 0.01 + u.getY(i) * 0.98); return g; });
  const mkBlob = (m) => { const b = new THREE.InstancedMesh(blobGeo, m, 600); b.frustumCulled = false; b.renderOrder = -9 + 3.6; scene.add(b); return b; };
  const blobs = { walk: mkBlob(shadeM), road: mkBlob(shadeR) }, cnt = { walk: 0, road: 0 }, parkedN = { walk: 0, road: 0 };
  // 一塊陰影：在馬路上就放進馬路那一份（低一階）
  const bm = new THREE.Matrix4();
  const setBlob = (x, z, h, w, l) => {
    const k = world.sunk(x, z) ? 'road' : 'walk';
    if (cnt[k] >= 598) return;
    blobs[k].setMatrixAt(cnt[k]++, world.groundMatrix(bm, x, world.lvl(x, z) + 0.05, z, h, w, 1, l)); // 貼著腳下的坡面
  };
  const prev = world.updateParked;
  world.updateParked = (cx, cz) => {
    prev(cx, cz);
    cnt.walk = cnt.road = 0;
    for (const p of world.parked) {
      const bike = p.kind === 'scooter';
      if (!p.taken && cnt.walk + cnt.road < 520 && Math.hypot(p.x - cx, p.z - cz) < (bike ? 130 : 260)) setBlob(p.x, p.z, p.h, bike ? 1.0 : CAR_TYPES[p.type].W + 0.75, bike ? 2.3 : CAR_TYPES[p.type].L + 1);
    }
    parkedN.walk = cnt.walk; parkedN.road = cnt.road;
    world.updateShade();
  };
  let who = null; // 上一次傳進來的 movers（main.js 每格重複用同一個陣列）。路邊停車那份清單每 12 格重排一次時也會呼叫這裡、但不帶 movers；
  // 以前那一格就少畫主角腳下這一塊，等於每秒閃五次（使用者回報「角色下面的 shadow 一直爆閃」）
  world.updateShade = (movers = who) => {
    who = movers;
    cnt.walk = parkedN.walk; cnt.road = parkedN.road;
    for (const v of world.vehicles) if (v.y - world.hAt(v.x, v.z) < 0.4) setBlob(v.x, v.z, v.h, v.kind === 'car' ? CAR_TYPES[v.type].W + 0.75 : 1.0, v.kind === 'car' ? CAR_TYPES[v.type].L + 1 : 2.3);
    if (movers && movers[0] && movers[0].r === 0.3) setBlob(movers[0].x, movers[0].z, 0, 0.85, 0.85);
    for (const k of ['walk', 'road']) { blobs[k].count = cnt[k]; blobs[k].instanceMatrix.needsUpdate = true; }
  };
}
