// 大伯公廟（壽山亭）：使用者提供的模型，檔案在 js/data/temple*（由 tools/bake_static.py 從 GLB 轉出來）。
// 這裡做三件事：1. 擺放位置 2. 碰撞和地面高度（平台走得上去，從兩側的樓梯） 3. 背景載入模型，載好才放進場景。
//
// 模型座標：+Z 是正面、+Y 向上、單位公尺。平台高 2.8，正面是一道弧形的擋土牆（龍的壁畫），
// 兩側各有一道樓梯（x = ±14.3..17.3，從 z = 2.19 往後爬到 z = -3.81），上到平台後是大殿（門關著）、偏殿和小亭子。
const THREE = window.THREE;

// 模型原點在世界上的位置，和正面朝向（照地圖上廟的方向，朝西北偏北、對著河）。
// 比地圖上的位置往後 1 公尺、往東北 3 公尺，西側的人行道才留得出來。
export const TEMPLE = { x: -50.49, z: 267.8, yaw: -2.6089 };
const C = Math.cos(TEMPLE.yaw), S = Math.sin(TEMPLE.yaw);
const toWorld = (mx, mz) => [TEMPLE.x + mx * C + mz * S, TEMPLE.z - mx * S + mz * C];
const toModel = (x, z) => { const dx = x - TEMPLE.x, dz = z - TEMPLE.z; return [dx * C - dz * S, dx * S + dz * C]; };

const TOP = 2.8;                 // 平台高度
const ARC = { z: -7, r: 17.12 }; // 正面弧形的圓心（在 z 軸上）和半徑
const STAIR = { x0: 14.31, x1: 17.29, z0: 2.19, z1: -3.81, end: -7.36 }; // 樓梯：z0 是最下面、z1 是最上面，再往後到 end 是平台

// 模型座標上某一點的地面高度；不在廟的範圍內回傳 -1。
// 樓梯對人和車來說是一道斜坡（走起來才順）；steps = true 時回傳一階一階的高度，給腳掌踩（16 階，每階高 0.175、深 0.4）
function heightAt(mx, mz, steps) {
  const ax = Math.abs(mx);
  if (ax > STAIR.x1 || mz < -12 || mz > 10.2) return -1;
  if (ax >= STAIR.x0) { // 兩側：樓梯和樓梯頂的平台
    if (mz > STAIR.z0 || mz < STAIR.end) return -1;
    if (mz < STAIR.z1) return TOP;
    return steps ? Math.min(TOP, Math.ceil((STAIR.z0 - mz) / 0.4) * 0.175) : (TOP * (STAIR.z0 - mz)) / (STAIR.z0 - STAIR.z1);
  }
  if (mz > STAIR.z0 && mx * mx + (mz - ARC.z) * (mz - ARC.z) > ARC.r * ARC.r) return -1;
  // 平台上：大殿前面是一圈一圈往上的圓形台階（香爐在正中間），後半是大殿的地板
  const d = Math.hypot(mx, mz);
  if (d <= 4.66) return 3.52;
  if (ax <= 5.3 && mz >= -9.5 && mz <= 1.5) return 3.51;
  if (d <= 5.65) return d <= 4.99 ? 3.34 : d <= 5.32 ? 3.16 : 2.98;
  return TOP;
}

export function setupTemple(world) {
  world.templeSite = TEMPLE;
  world.addGround((x, z, y, steps) => {
    if (Math.abs(x - TEMPLE.x) > 24 || Math.abs(z - TEMPLE.z) > 24) return -1;
    const [mx, mz] = toModel(x, z);
    return heightAt(mx, mz, steps);
  });
  // 路燈、護柱、花槽、路牌這些街道小物不要長在廟的範圍裡
  world.addKeepOut((x, z, r = 0) => {
    if (Math.abs(x - TEMPLE.x) > 26 || Math.abs(z - TEMPLE.z) > 26) return false;
    const [mx, mz] = toModel(x, z), ax = Math.abs(mx), g = r + 0.5;
    if (ax > STAIR.x1 + g || mz < -12 - g) return false;
    if (mz <= STAIR.z0 + g) return true;
    return Math.hypot(mx, mz - ARC.z) < ARC.r + 0.2 + g;
  });

  const seg = (ax, az, bx, bz, tall, y0, y1) => { const a = toWorld(ax, az), b = toWorld(bx, bz); world.addSeg(a[0], a[1], b[0], b[1], tall, y0, y1); };
  const circle = (mx, mz, r) => { const p = toWorld(mx, mz); world.addCircle(p[0], p[1], r); };
  const LOW = [-2, 2.5], HIGH = [2.6, 14]; // 街上的人車只碰得到擋土牆；平台上的只碰得到平台上的東西

  // 擋土牆（街道這一層）：弧形正面 + 兩側樓梯的外側 + 背面。樓梯口（z = 2.19、x = ±14.3..17.3）留空
  const arcPts = [];
  for (let i = 0; i <= 20; i++) { const a = -1 + (2 * i) / 20, x = 14.44 * a; arcPts.push([x, ARC.z + Math.sqrt(Math.max(0, 17.2 * 17.2 - x * x))]); }
  for (let i = 0; i < arcPts.length - 1; i++) seg(arcPts[i][0], arcPts[i][1], arcPts[i + 1][0], arcPts[i + 1][1], 1, ...LOW);
  for (const s of [1, -1]) {
    seg(s * 14.44, 2.27, s * 14.34, 2.19, 1, ...LOW);
    seg(s * STAIR.x0, STAIR.z0, s * STAIR.x0, -2.6, 0);              // 樓梯內側是平台的牆，上下兩層都擋；最上面幾階跟平台差不多高，可以直接跨過去
    seg(s * STAIR.x1, STAIR.z0, s * STAIR.x1, STAIR.end, 0);         // 樓梯外側扶手
    seg(s * STAIR.x1, STAIR.end, s * 14.41, STAIR.end, 0);           // 樓梯頂平台的後緣
    seg(s * 14.41, STAIR.end, s * 14.41, -12, 1, ...LOW);            // 平台後半段的側牆
  }
  seg(-14.41, -12, 14.41, -12, 1, ...LOW);

  // 平台上：弧形欄杆
  const rail = [];
  for (let i = 0; i <= 18; i++) { const a = -1 + (2 * i) / 18, x = 14.2 * a; rail.push([x, ARC.z + Math.sqrt(Math.max(0, 16.82 * 16.82 - x * x))]); }
  for (let i = 0; i < rail.length - 1; i++) seg(rail[i][0], rail[i][1], rail[i + 1][0], rail[i + 1][1], 0, ...HIGH);
  // 兩側後段的矮欄（z = -11..-5）
  for (const s of [1, -1]) seg(s * 14.3, -11, s * 14.3, -5.25, 0, ...HIGH);
  // 大殿（門關著）和偏殿的牆
  const box = (x0, z0, x1, z1) => { seg(x0, z0, x1, z0, 1, ...HIGH); seg(x1, z0, x1, z1, 1, ...HIGH); seg(x1, z1, x0, z1, 1, ...HIGH); seg(x0, z1, x0, z0, 1, ...HIGH); };
  box(-4.9, -9.6, 4.9, -1.0);
  box(-13.2, -10.55, -5.8, -4.75);
  // 柱子、香爐、盆栽、掛燈籠的桿子、亭子的柱子
  for (const [x, z] of [[4.43, 1.42], [2.14, 1.82], [-2.14, 1.82], [-4.43, 1.42]]) circle(x, z, 0.5);
  circle(0, 3.19, 1.35);
  seg(-1.2, 3.19, 1.2, 3.19, 1, ...HIGH); seg(0, 2.0, 0, 4.4, 1, ...HIGH); // 香爐：讓鏡頭不要穿進去
  for (const [x, z] of [[9.7, 1.82], [6.5, 3.8], [5.96, -1.2], [-9.7, 1.82], [-6.5, 3.8], [-5.96, -1.2]]) circle(x, z, 0.8);
  for (const [x, z] of [[12, 4.5], [8, 8.1], [-12, 4.5], [-8, 8.1]]) circle(x, z, 0.14);
  for (const [x, z] of [[12.95, -5.65], [12.95, -4.0], [15.46, -5.65], [15.46, -4.0]]) circle(x, z, 0.22);
  for (const x of [-13, -11.25, -9.5, -7.75]) circle(x, -4.5, 0.2);
  // 擋土牆前面的兩支古典路燈（站在人行道上）
  for (const s of [1, -1]) circle(s * 10.35, 9.15, 0.22);
}

// 平台的外框（世界座標 [x, z]），給小地圖畫
export function templeOutline() {
  const pts = [[-17.29, -7.36], [-17.29, 2.19], [-14.44, 2.27]];
  for (let i = 1; i < 20; i++) { const a = -1 + (2 * i) / 20, x = 14.44 * a; pts.push([x, ARC.z + Math.sqrt(Math.max(0, 17.2 * 17.2 - x * x))]); }
  pts.push([14.44, 2.27], [17.29, 2.19], [17.29, -7.36], [14.41, -7.36], [14.41, -12], [-14.41, -12], [-14.41, -7.36]);
  return pts.map(([x, z]) => toWorld(x, z));
}

// 背景載入模型。回傳的 Promise 在模型放進場景之後完成（測試用）
export async function loadTemple(scene, world) {
  const url = (f) => new URL('data/' + f, import.meta.url).href;
  const [head, packed] = await Promise.all([fetch(url('temple.json')).then((r) => r.json()), fetch(url('temple_mesh.json')).then((r) => r.json())]);
  const bin = atob(packed.b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const buf = bytes.buffer;
  const loader = new THREE.TextureLoader();
  const mats = await Promise.all(head.materials.map(async (m, i) => {
    if (!head.chunks.some((c) => c.m === i)) return null;
    const o = { vertexColors: true, flatShading: true, roughness: m.rough, metalness: m.metal, side: m.two ? THREE.DoubleSide : THREE.FrontSide };
    if (m.tex) {
      const t = await loader.loadAsync(url(m.tex));
      t.encoding = THREE.sRGBEncoding; t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
      t.repeat.set(1 / head.uvScale, 1 / head.uvScale);
      o.map = t;
    }
    const mat = new THREE.MeshStandardMaterial(o);
    if (m.emissive) { mat.emissive = new THREE.Color().fromArray(m.emissive); mat.emissiveIntensity = 1.6; }
    return mat;
  }));
  // 三組：core 整座廟、detail 燈籠雕花這些小東西、far 減面過的遠景版（約七千面，原本是六萬面）
  const root = new THREE.Group(), G = { core: new THREE.Group(), detail: new THREE.Group(), far: new THREE.Group() };
  root.position.set(TEMPLE.x, 0, TEMPLE.z);
  root.rotation.y = TEMPLE.yaw;
  root.add(G.core, G.detail, G.far);
  const half = head.max.map((v, i) => (v - head.min[i]) / 2), mid = head.max.map((v, i) => (v + head.min[i]) / 2);
  for (const c of head.chunks) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Int16Array(buf, c.pos, c.nv * 3), 3, true));
    g.setAttribute('uv', new THREE.BufferAttribute(new Int16Array(buf, c.uv, c.nv * 2), 2));
    g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(buf, c.col, c.nv * 3), 3, true));
    g.setIndex(new THREE.BufferAttribute(c.i32 ? new Uint32Array(buf, c.idx, c.ni) : new Uint16Array(buf, c.idx, c.ni), 1));
    g.boundingBox = new THREE.Box3(new THREE.Vector3(-1, -1, -1), new THREE.Vector3(1, 1, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), Math.sqrt(3));
    const mesh = new THREE.Mesh(g, mats[c.m]);
    mesh.scale.fromArray(half); mesh.position.fromArray(mid); // 位置存成 -1..1，這裡還原成公尺
    mesh.castShadow = c.g === 'core'; mesh.receiveShadow = true;
    G[c.g].add(mesh);
  }
  G.core.visible = G.detail.visible = false; // 先當成在遠處，下面第一次更新就會換成對的
  scene.add(root);
  // 走近（約 150 公尺內）才畫完整的廟和小東西，遠看用減面版；切換的距離前後錯開 20 公尺，站在邊界上才不會一直跳
  const prev = world.updateParked;
  let near = false;
  world.updateParked = (cx, cz) => {
    prev(cx, cz);
    const d = Math.hypot(cx - TEMPLE.x, cz - TEMPLE.z);
    if (near ? d > 160 : d < 140) near = !near;
    G.core.visible = G.detail.visible = near;
    G.far.visible = !near && d < 600;
  };
  world.temple = root;
  return root;
}
