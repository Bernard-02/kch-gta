// 古晉老城區：由 OpenStreetMap 的真實資料（data/kuching.json）生成街道、建築、砂拉越河。
// 資料座標是 (東, 北)，遊戲世界是 x = 東、z = -北、y = 高度。
import { clamp, seeded, mat, canvasTexture, mergeColored } from './util.js';
import { parkedCarGeometry } from './vehicles.js';
import { makeFacadeAtlas, CELL, cellUV, SHOPS, shopForBay } from './facade.js';
import { buildLandmarks } from './landmarks.js';
const THREE = window.THREE;

export const GRAVITY = 16;
const BRIDGE_H = 9; // 橋面最高點

// ------------------------------------------------------------ 幾何小工具
export class Batch {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  get count() { return this.p.length / 3; }
  // a b c d：從外面看逆時針（左下、右下、右上、左上）
  quad(a, b, c, d, uv, col, nrm) {
    if (!nrm) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
      nrm = [x / l, y / l, z / l];
    }
    const k = this.count, r = col ? col.r : 1, g = col ? col.g : 1, bl = col ? col.b : 1;
    const q = uv || [0, 0, 1, 1];
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    for (let j = 0; j < 4; j++) { this.n.push(nrm[0], nrm[1], nrm[2]); this.c.push(r, g, bl); }
    this.u.push(q[0], q[1], q[2], q[1], q[2], q[3], q[0], q[3]);
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  tri(a, b, c, col) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
    const k = this.count, r = col ? col.r : 1, g = col ? col.g : 1, bl = col ? col.b : 1;
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    for (let j = 0; j < 3; j++) { this.n.push(x / l, y / l, z / l); this.c.push(r, g, bl); this.u.push(0, 0); }
    this.i.push(k, k + 1, k + 2);
  }
  // 朝上的平面多邊形。poly 是資料座標 [[東, 北], ...]
  flat(poly, y, uvScale, col) {
    if (poly.length < 3) return;
    const contour = poly.map((p) => new THREE.Vector2(p[0], p[1]));
    const faces = THREE.ShapeUtils.triangulateShape(contour, []);
    const k = this.count, r = col ? col.r : 1, g = col ? col.g : 1, bl = col ? col.b : 1, s = uvScale || 1;
    for (const p of poly) {
      this.p.push(p[0], y, -p[1]);
      this.n.push(0, 1, 0);
      this.c.push(r, g, bl);
      this.u.push(p[0] / s, p[1] / s);
    }
    for (const f of faces) {
      const A = poly[f[0]], Bp = poly[f[1]], C = poly[f[2]];
      const ar = (Bp[0] - A[0]) * (C[1] - A[1]) - (Bp[1] - A[1]) * (C[0] - A[0]);
      if (ar >= 0) this.i.push(k + f[0], k + f[1], k + f[2]); else this.i.push(k + f[0], k + f[2], k + f[1]);
    }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    return g;
  }
}

const unflat = (f) => { const o = []; for (let i = 0; i < f.length; i += 2) o.push([f[i], f[i + 1]]); return o; };
const area2 = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a / 2; };
const centroid = (p) => [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length];
const hash = (i) => ((Math.imul(i | 0, 2654435761) >>> 0) ^ ((Math.imul(i | 0, 2246822519) >>> 0) >>> 13)) >>> 0;
function inPoly(poly, x, y) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a[1] > y) !== (b[1] > y) && x < a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1])) c = !c;
  }
  return c;
}
// 多邊形往內縮 d（逆時針多邊形）；d < 0 是往外擴
function offsetPoly(poly, d) {
  const n = poly.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = poly[(i + n - 1) % n], b = poly[i], c = poly[(i + 1) % n];
    let x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1];
    const l1 = Math.hypot(x1, y1) || 1, l2 = Math.hypot(x2, y2) || 1;
    const n1 = [-y1 / l1, x1 / l1], n2 = [-y2 / l2, x2 / l2];
    let bx = n1[0] + n2[0], by = n1[1] + n2[1];
    const bl = Math.hypot(bx, by);
    if (bl < 1e-6) { bx = n1[0]; by = n1[1]; } else { bx /= bl; by /= bl; }
    const m = d / Math.max(0.4, bx * n1[0] + by * n1[1]);
    out.push([b[0] + bx * m, b[1] + by * m]);
  }
  return out;
}
function mergeGeos(list) {
  const p = [], n = [];
  for (const g of list) {
    const ng = g.index ? g.toNonIndexed() : g;
    p.push(...ng.attributes.position.array);
    n.push(...ng.attributes.normal.array);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  return out;
}

// ------------------------------------------------------------ 樣式
const COL = (h) => new THREE.Color(h);
const PAL = {
  shop: ['#f2e6c8', '#f6d7a8', '#f4c9b0', '#d8e4c2', '#cfe0e6', '#f1efe6', '#ead6e0', '#f7e3a1', '#e4c7a0', '#bcd9cf', '#f0b9a0', '#dfe6ee', '#f3ecd9', '#c9d8ea'].map(COL),
  modern: ['#d9dde0', '#cfd6dc', '#e6e1d6', '#c7d3da', '#e9e6df', '#b9c6cf', '#dccfc0'].map(COL),
  shopRoof: ['#a8543a', '#9a4a35', '#b0603f', '#8d4a3a', '#a35c44'].map(COL),
  zinc: ['#8a3b2e', '#3f6a8a', '#5d7f58', '#9aa2a8', '#a56a3a', '#6e4b3a'].map(COL),
  kampungWall: ['#e8dcc0', '#cfe0d0', '#d9c7a8', '#c8d6e2', '#e6c9b0', '#b9c9a6'].map(COL),
};

export async function createWorld(scene) {
  const res = await fetch(new URL('data/kuching.json', import.meta.url));
  if (!res.ok) throw new Error('地圖資料載入失敗');
  const D = await res.json();
  const HX = D.hx, HZ = D.hy;
  const rnd = seeded(20261225);
  const world = { data: D, bounds: { hx: HX, hz: HZ }, vehicles: [] };

  // ------------------------------------------------------------ 天空、光線
  const HORIZON = 0xf3e2c4;
  scene.fog = new THREE.Fog(HORIZON, 260, 1500);
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(2400, 24, 12),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color(0x2f86d6) }, mid: { value: new THREE.Color(0x8fc4ea) }, low: { value: new THREE.Color(HORIZON) } },
      vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 mid; uniform vec3 low; varying float h;' +
        'void main(){ float t = clamp(h,0.0,1.0); vec3 c = mix(low, mid, smoothstep(0.0,0.22,t)); c = mix(c, top, smoothstep(0.18,0.85,t));' +
        ' gl_FragColor = vec4(c,1.0);\n#include <encodings_fragment>\n}',
    })
  );
  sky.renderOrder = -10;
  scene.add(sky);
  world.sky = sky;

  scene.add(new THREE.HemisphereLight(0xe2eeff, 0x9a8c72, 0.66));
  const sun = new THREE.DirectionalLight(0xfff1d6, 0.84);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const sc = sun.shadow.camera;
  sc.left = -60; sc.right = 60; sc.top = 60; sc.bottom = -60; sc.near = 10; sc.far = 320;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);
  world.sun = sun;
  world.sunOffset = new THREE.Vector3(-92, 130, -38);

  // 雲：畫幾張柔邊的積雲貼圖（上緣一球一球、底部平而偏灰），用永遠面向鏡頭的看板擺在遠處
  const cloudTex = [0, 1, 2, 3].map((v) => canvasTexture(512, 256, (g, w, h) => {
    const r2 = seeded(40 + v);
    const puffs = [];
    const lumps = 5 + Math.floor(r2() * 4);
    for (let i = 0; i < lumps; i++) {
      const cx = w * (0.18 + (0.64 * (i + r2() * 0.6)) / lumps), big = 0.55 + r2() * 0.45 - Math.abs(i - lumps / 2) / lumps * 0.5;
      const top = h * (0.62 - big * 0.38);
      for (let k = 0; k < 7; k++) puffs.push([cx + (r2() - 0.5) * w * 0.16, top + r2() * (h * 0.7 - top), (0.07 + r2() * 0.1) * w * (0.6 + big * 0.5)]);
    }
    for (const [x, y, r] of puffs) {
      const gr = g.createRadialGradient(x, y, r * 0.15, x, y, r);
      gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr;
      g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    }
    // 底部壓平、帶一點藍灰色的陰影
    g.globalCompositeOperation = 'source-atop';
    const sh = g.createLinearGradient(0, h * 0.35, 0, h * 0.8);
    sh.addColorStop(0, 'rgba(150,170,196,0)'); sh.addColorStop(1, 'rgba(150,170,196,0.5)');
    g.fillStyle = sh; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    const cut = g.createLinearGradient(0, h * 0.68, 0, h * 0.84);
    cut.addColorStop(0, 'rgba(0,0,0,0)'); cut.addColorStop(1, 'rgba(0,0,0,1)');
    g.fillStyle = cut; g.fillRect(0, h * 0.68, w, h * 0.32);
    g.globalCompositeOperation = 'source-over';
  }));
  for (let i = 0; i < 22; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex[i % 4], transparent: true, depthWrite: false, fog: false, opacity: 0.9 + rnd() * 0.1 }));
    const a = (i / 22) * Math.PI * 2 + rnd() * 0.25, d = 1100 + rnd() * 900, wdt = 380 + rnd() * 420;
    sp.position.set(Math.sin(a) * d, 230 + rnd() * 330 + (d - 1100) * 0.12, Math.cos(a) * d);
    sp.scale.set(wdt, wdt * 0.5, 1);
    scene.add(sp);
  }
  // 遠山：山都望在北邊（-Z）
  function mountain(x, z, radius, height, sx, color, seed) {
    const r2 = seeded(seed);
    const geo = new THREE.ConeGeometry(radius, height, 11, 5);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      if (y < height / 2 - 1) {
        const k = 1 + (r2() - 0.5) * 0.3;
        pos.setX(i, pos.getX(i) * k); pos.setZ(i, pos.getZ(i) * k);
        pos.setY(i, y + (r2() - 0.5) * height * 0.08);
      }
    }
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, fog: false }));
    m.position.set(x, height / 2 - 8, z);
    m.scale.x = sx;
    scene.add(m);
  }
  mountain(-300, -2100, 300, 300, 1.5, 0x9fb9cf, 7);
  mountain(-900, -2200, 260, 150, 2.4, 0xb1c7d9, 8);
  mountain(700, -2250, 320, 170, 2.8, 0xb1c7d9, 9);
  mountain(-2200, -500, 300, 190, 2.2, 0xa9c0d3, 10);
  mountain(-2100, 900, 300, 140, 2.6, 0xbccfdd, 11);
  mountain(900, 2300, 340, 130, 3.0, 0xbccfdd, 12);

  // ------------------------------------------------------------ 碰撞：牆段（線段）+ 圓，放進格子裡加速
  const CS = 24;
  const segs = []; // [ax, az, bx, bz, tall, 最低高度, 最高高度]（後兩個只有橋的欄杆會給）
  const circles = []; // [x, z, r]
  const segGrid = new Map(), circGrid = new Map();
  const key = (cx, cz) => cx * 4096 + cz;
  function addSeg(ax, az, bx, bz, tall, y0, y1) {
    const id = segs.length;
    segs.push([ax, az, bx, bz, tall ? 1 : 0, y0, y1]);
    const x0 = Math.floor(Math.min(ax, bx) / CS), x1 = Math.floor(Math.max(ax, bx) / CS);
    const z0 = Math.floor(Math.min(az, bz) / CS), z1 = Math.floor(Math.max(az, bz) / CS);
    for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
      const k = key(cx, cz);
      let a = segGrid.get(k);
      if (!a) segGrid.set(k, (a = []));
      a.push(id);
    }
  }
  function addCircle(x, z, r) {
    const id = circles.length;
    circles.push([x, z, r]);
    const k = key(Math.floor(x / CS), Math.floor(z / CS));
    let a = circGrid.get(k);
    if (!a) circGrid.set(k, (a = []));
    a.push(id);
    return id;
  }
  const wallPoly = (poly, tall = true) => { for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; addSeg(a[0], -a[1], b[0], -b[1], tall); } };
  world.addSeg = addSeg;
  world.addCircle = addCircle;

  // ------------------------------------------------------------ 地面、河
  const SOUTH = unflat(D.south), NORTH = unflat(D.north);
  const waterPoly = SOUTH.concat(NORTH.slice().reverse());
  const inWater = (x, y) => inPoly(waterPoly, x, y);
  const XW = Math.max(SOUTH[0][0], NORTH[0][0]), XE = Math.min(SOUTH[SOUTH.length - 1][0], NORTH[NORTH.length - 1][0]);
  const FAR = 950;

  const paveTex = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#c9c3b4'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { const v = 150 + Math.random() * 80; g.fillStyle = `rgba(${v},${v - 4},${v - 14},0.22)`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    g.strokeStyle = 'rgba(90,84,72,0.28)'; g.lineWidth = 1;
    for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); }
  });
  const grassTex = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#6f9d47'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 4200; i++) { g.fillStyle = `rgba(${40 + Math.random() * 70},${110 + Math.random() * 70},${30 + Math.random() * 40},0.3)`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 2 + Math.random() * 3); }
  });
  const asphaltTex = canvasTexture(512, 512, (g, w, h) => {
    g.fillStyle = '#3d4044'; g.fillRect(0, 0, w, h);
    // 骨材顆粒
    for (let i = 0; i < 16000; i++) { const v = 45 + Math.floor(Math.random() * 70); g.fillStyle = `rgba(${v},${v},${v + 4},${0.25 + Math.random() * 0.45})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
    // 補過的柏油塊、輪胎磨亮的痕跡
    for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(22,24,27,${0.07 + Math.random() * 0.08})`; g.fillRect(Math.random() * w, Math.random() * h, 60 + Math.random() * 110, 40 + Math.random() * 70); }
    for (let i = 0; i < 10; i++) { g.fillStyle = `rgba(110,112,116,${0.05 + Math.random() * 0.06})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 40 + Math.random() * 80, 10 + Math.random() * 24, Math.random() * 3, 0, 7); g.fill(); }
    // 裂縫
    g.strokeStyle = 'rgba(15,16,18,0.55)'; g.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) {
      let x = Math.random() * w, y = Math.random() * h;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 7; k++) { x += (Math.random() - 0.5) * 60; y += (Math.random() - 0.5) * 60; g.lineTo(x, y); }
      g.stroke();
    }
  });
  const brickTex = canvasTexture(256, 256, (g, w, h) => {
    g.fillStyle = '#8a6654'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 32) {
      const v = Math.random() * 34 - 17;
      g.fillStyle = `rgb(${186 + v},${128 + v * 0.8},${102 + v * 0.7})`;
      g.fillRect(x + ((y / 16) % 2) * 16 + 1, y + 1, 30, 14);
    }
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(60,40,30,${Math.random() * 0.18})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
  });
  const kerbTex = canvasTexture(64, 16, (g, w, h) => {
    g.fillStyle = '#ecebe6'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#1b1c1f'; g.fillRect(0, 0, w / 2, h);
    g.fillStyle = 'rgba(120,110,100,0.25)'; g.fillRect(0, h - 4, w, 4);
  });
  kerbTex.wrapS = THREE.RepeatWrapping;
  for (const t of [paveTex, grassTex, asphaltTex, brickTex]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; }
  // 貼在地面上的圖層（綠地、停車場、人行道、車道、標線）幾乎在同一個高度，交給深度緩衝去分誰在上面，
  // 在真的顯示卡上遠一點就會互相搶、車道被旁邊的人行道或鋪面「吃掉」。所以改成：
  // 底層地面先畫，其他圖層照固定順序一層一層蓋上去（不比深度，但會寫入深度，後面的建築和車才擋得住）。
  const layer = (map, k, color = 0xffffff) => { const m = mat(color, { map, roughness: 0.95 }); m.userData.order = k; if (k > 0) m.depthFunc = THREE.AlwaysDepth; return m; };
  const add = (batch, material, shadow = false) => {
    if (!batch.count) return null;
    const m = new THREE.Mesh(batch.build(), material);
    m.receiveShadow = true;
    m.castShadow = shadow;
    if (material.userData.order !== undefined) m.renderOrder = -9 + material.userData.order;
    scene.add(m);
    return m;
  };

  {
    const south = new Batch(), north = new Batch(), far = new Batch();
    let sp = SOUTH.concat([[SOUTH[SOUTH.length - 1][0], -FAR], [SOUTH[0][0], -FAR]]);
    if (area2(sp) < 0) sp.reverse();
    let np = NORTH.concat([[NORTH[NORTH.length - 1][0], FAR], [NORTH[0][0], FAR]]);
    if (area2(np) < 0) np.reverse();
    south.flat(sp, 0, 4);
    north.flat(np, 0, 9);
    add(south, layer(paveTex, 0));
    add(north, layer(grassTex, 0));
    // 範圍外的遠地
    const BIG = 5000;
    for (const [x0, y0, x1, y1] of [[-BIG, -BIG, BIG, -FAR], [-BIG, FAR, BIG, BIG], [-BIG, -FAR, XW, FAR], [XE, -FAR, BIG, FAR]]) {
      far.flat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], -0.06, 9);
    }
    add(far, layer(grassTex, 0, 0xdfe3d2));
    // 水面
    const water = new THREE.Mesh(new THREE.PlaneGeometry(XE - XW + 40, FAR * 2), new THREE.MeshStandardMaterial({ color: 0x5b8f86, roughness: 0.25, metalness: 0.35 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set((XE + XW) / 2, -1.25, 0);
    water.receiveShadow = true;
    scene.add(water);
  }

  // 綠地、停車場
  {
    const green = new Batch(), lots = new Batch();
    for (const p of D.parks) green.flat(unflat(p.p), 0.012, 9, COL(p.w ? '#c9dcbd' : '#e8f2dc'));
    for (const p of D.parking) lots.flat(unflat(p), 0.012, 6);
    add(green, layer(grassTex, 1));
    add(lots, layer(asphaltTex, 1, 0xd8d8d8));
  }

  // ------------------------------------------------------------ 道路
  const streetSegs = [], streetGrid = new Map(), SG = 40;
  const roadSegs = [], roadGrid = new Map();
  const marks = new Batch(); // 路面上的漆（最後才放進場景，因為停車格也畫在這裡）
  const YELLOW = COL('#e8b81a');
  const streetNames = [];
  {
    const road = new Batch(), ped = new Batch(), pier = new Batch(), kerb = new Batch();
    const up = [0, 1, 0];
    function strip(B, line, w, y, s) {
      const n = line.length, L = [], R = [];
      for (let i = 0; i < n; i++) {
        const a = line[Math.max(0, i - 1)], b = line[i], c = line[Math.min(n - 1, i + 1)];
        let x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1];
        const l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2);
        if (l1 < 1e-6) { x1 = x2; y1 = y2; } else { x1 /= l1; y1 /= l1; }
        if (l2 < 1e-6) { x2 = x1; y2 = y1; } else { x2 /= l2; y2 /= l2; }
        let nx = -(y1 + y2), ny = x1 + x2;
        const nl = Math.hypot(nx, ny) || 1;
        nx /= nl; ny /= nl;
        const m = (w / 2) / Math.max(0.5, nx * -y1 + ny * x1);
        L.push([b[0] + nx * m, b[1] + ny * m]);
        R.push([b[0] - nx * m, b[1] - ny * m]);
      }
      for (let i = 0; i < n - 1; i++) {
        const q = [[R[i][0], y, -R[i][1]], [R[i + 1][0], y, -R[i + 1][1]], [L[i + 1][0], y, -L[i + 1][1]], [L[i][0], y, -L[i][1]]];
        const k = B.count;
        for (const v of q) { B.p.push(v[0], v[1], v[2]); B.n.push(0, 1, 0); B.c.push(1, 1, 1); B.u.push(v[0] / s, v[2] / s); }
        B.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      // 轉折和端點補一個圓，路口才不會缺角
      for (let i = 0; i < n; i++) {
        const c = line[i], k = B.count, N = 10;
        B.p.push(c[0], y, -c[1]); B.n.push(0, 1, 0); B.c.push(1, 1, 1); B.u.push(c[0] / s, -c[1] / s);
        for (let j = 0; j < N; j++) {
          const a = (j / N) * Math.PI * 2, x = c[0] + Math.cos(a) * w / 2, z = -c[1] - Math.sin(a) * w / 2;
          B.p.push(x, y, z); B.n.push(0, 1, 0); B.c.push(1, 1, 1); B.u.push(x / s, z / s);
        }
        for (let j = 0; j < N; j++) B.i.push(k, k + 1 + j, k + 1 + ((j + 1) % N));
      }
    }
    function dashes(line, y, len, gap, w) {
      let carry = gap / 2;
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-6) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        let d = carry;
        while (d + len < L) {
          const x0 = a[0] + ux * d, y0 = a[1] + uy * d, x1 = x0 + ux * len, y1 = y0 + uy * len, hx = -uy * w / 2, hy = ux * w / 2;
          marks.quad([x0 - hx, y, -(y0 - hy)], [x1 - hx, y, -(y1 - hy)], [x1 + hx, y, -(y1 + hy)], [x0 + hx, y, -(y0 + hy)], null, null, up);
          d += len + gap;
        }
        carry = Math.max(0, d - L);
      }
    }
    function indexStreet(r, line) {
      if (!r.n) return;
      let idx = streetNames.findIndex((s) => s.n === r.n);
      if (idx < 0) { idx = streetNames.length; streetNames.push({ n: r.n, z: r.z || '' }); }
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i], b = line[i + 1], id = streetSegs.length;
        streetSegs.push([a[0], -a[1], b[0], -b[1], idx, r.w]);
        const x0 = Math.floor(Math.min(a[0], b[0]) / SG), x1 = Math.floor(Math.max(a[0], b[0]) / SG);
        const z0 = Math.floor(Math.min(-a[1], -b[1]) / SG), z1 = Math.floor(Math.max(-a[1], -b[1]) / SG);
        for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
          const k = key(cx, cz);
          let arr = streetGrid.get(k);
          if (!arr) streetGrid.set(k, (arr = []));
          arr.push(id);
        }
      }
    }
    for (const r of D.roads) {
      const line = unflat(r.p);
      strip(road, line, r.w, 0.036, 6);
      if (r.w >= 6 && r.t !== 'service') dashes(line, 0.05, 3, 6, 0.16);
      indexStreet(r, line);
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i], b = line[i + 1], id = roadSegs.length;
        roadSegs.push([a[0], -a[1], b[0], -b[1], r.w, D.roads.indexOf(r)]);
        const x0 = Math.floor(Math.min(a[0], b[0]) / SG), x1 = Math.floor(Math.max(a[0], b[0]) / SG);
        const z0 = Math.floor(Math.min(-a[1], -b[1]) / SG), z1 = Math.floor(Math.max(-a[1], -b[1]) / SG);
        for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
          const k = key(cx, cz);
          let arr = roadGrid.get(k);
          if (!arr) roadGrid.set(k, (arr = []));
          arr.push(id);
        }
      }
    }
    for (const r of D.peds) { const line = unflat(r.p); strip(ped, line, r.w, 0.024, 3); indexStreet(r, line); }
    for (const p of D.piers) strip(pier, unflat(p), 3, 0.06, 3);

    // 離最近車道邊緣的距離（負的代表在路面上）；skipRoad 可以排除自己那條路
    world.roadDist = (x, z, skipRoad = -1) => {
      let best = 1e9;
      const cx0 = Math.floor(x / SG), cz0 = Math.floor(z / SG);
      for (let cx = cx0 - 1; cx <= cx0 + 1; cx++) for (let cz = cz0 - 1; cz <= cz0 + 1; cz++) {
        const sl = roadGrid.get(key(cx, cz));
        if (!sl) continue;
        for (const id of sl) {
          const q = roadSegs[id];
          if (q[5] === skipRoad) continue;
          const dx = q[2] - q[0], dz = q[3] - q[1], L2 = dx * dx + dz * dz;
          const t = L2 ? clamp(((x - q[0]) * dx + (z - q[1]) * dz) / L2, 0, 1) : 0;
          best = Math.min(best, Math.hypot(x - q[0] - dx * t, z - q[1] - dz * t) - q[4] / 2);
        }
      }
      return best;
    };

    // 路緣石（黑白相間）、路邊黃線、紅磚人行道：讓車道跟旁邊的地面分開
    const KH = 0.15, KW = 0.3, WALK = 2.3;
    D.roads.forEach((r, ri) => {
      if (r.w < 5.4 || r.t === 'service' || r.t === 'track') return;
      const line = unflat(r.p);
      for (const side of [1, -1]) {
        let dist = 0;
        for (let i = 0; i < line.length - 1; i++) {
          const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (L < 0.05) continue;
          const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = -uy * side, ny = ux * side;
          const n = Math.max(1, Math.ceil(L / 4));
          for (let j = 0; j < n; j++) {
            const t0 = (j / n) * L, t1 = ((j + 1) / n) * L, d0 = dist + t0, d1 = dist + t1;
            const at = (t, off, y) => [a[0] + ux * t + nx * off, y, -(a[1] + uy * t + ny * off)];
            const m = at((t0 + t1) / 2, r.w / 2 + KW / 2, 0);
            if (Math.abs(m[0]) > HX + 30 || Math.abs(m[2]) > HZ + 30) continue;
            const clearOf = world.roadDist(m[0], m[2], ri);
            // 人行道（被別條路蓋住的部分反正看不到）
            ped.quad(at(t0, r.w / 2 + KW, 0.028), at(t1, r.w / 2 + KW, 0.028), at(t1, r.w / 2 + KW + WALK, 0.028), at(t0, r.w / 2 + KW + WALK, 0.028),
              [m[0] / 3, m[2] / 3, m[0] / 3 + (t1 - t0) / 3, m[2] / 3 + WALK / 3], null, [0, 1, 0]);
            if (clearOf < 0.45) continue; // 路口：不放路緣和黃線
            const u = [d0 / 2, 0, d1 / 2, 1];
            kerb.quad(at(t0, r.w / 2, 0.02), at(t1, r.w / 2, 0.02), at(t1, r.w / 2, KH), at(t0, r.w / 2, KH), u);
            kerb.quad(at(t0, r.w / 2, KH), at(t1, r.w / 2, KH), at(t1, r.w / 2 + KW, KH), at(t0, r.w / 2 + KW, KH), u, null, [0, 1, 0]);
            kerb.quad(at(t0, r.w / 2 + KW, KH), at(t1, r.w / 2 + KW, KH), at(t1, r.w / 2 + KW, 0.02), at(t0, r.w / 2 + KW, 0.02), u);
            marks.quad(at(t0, r.w / 2 - 0.34, 0.05), at(t1, r.w / 2 - 0.34, 0.05), at(t1, r.w / 2 - 0.22, 0.05), at(t0, r.w / 2 - 0.22, 0.05), null, YELLOW, [0, 1, 0]);
          }
          dist += L;
        }
      }
    });
    const km = add(kerb, new THREE.MeshStandardMaterial({ map: kerbTex, roughness: 0.85, side: THREE.DoubleSide }));
    if (km) km.receiveShadow = true;
    add(ped, layer(brickTex, 2));
    add(road, layer(asphaltTex, 3));
    add(pier, layer(brickTex, 0, 0xb09a80));
  }

  // ------------------------------------------------------------ 建築
  const atlas = makeFacadeAtlas();
  const wallB = new Batch(), roofB = new Batch();
  const WHITE = COL('#ffffff');

  // 把多邊形的每一道牆切成一個個開間，每個開間每層樓貼一格圖集
  function addWalls(poly, o) {
    let bay = o.seed | 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy);
      if (L < 0.05) continue;
      const nrm = [dy / L, 0, dx / L];
      const short = L < 2.6, nb = short ? 1 : Math.max(1, Math.round(L / o.bayW));
      for (let j = 0; j < nb; j++) {
        const t0 = j / nb, t1 = (j + 1) / nb;
        const ax = a[0] + dx * t0, az = -(a[1] + dy * t0), bx = a[0] + dx * t1, bz = -(a[1] + dy * t1);
        const id = bay++, col = o.tint(id);
        if (o.onBay) o.onBay((ax + bx) / 2, (az + bz) / 2, nrm[0], nrm[2], L / nb, id);
        let y = o.y0 || 0;
        if (y < 0) { wallB.quad([ax, y, az], [bx, y, bz], [bx, 0, bz], [ax, 0, az], cellUV(CELL.PLAIN), col, nrm); y = 0; }
        o.floors.forEach((f, fi) => {
          const cell = short ? CELL.PLAIN : f.cell(id, fi);
          wallB.quad([ax, y, az], [bx, y, bz], [bx, y + f.h, bz], [ax, y + f.h, az], cellUV(cell), col, nrm);
          y += f.h;
        });
      }
    }
  }
  // 斜屋頂：外圈在牆頂，內圈往裡縮並抬高；內圈上面再蓋平頂
  function addRoof(poly, baseY, o) {
    const col = o.color;
    let inner = null;
    if (o.inset > 0) {
      for (const k of [1, 0.55, 0.3]) {
        const cand = offsetPoly(poly, o.inset * k);
        const ok = area2(cand) > area2(poly) * 0.12 && cand.every((p) => inPoly(poly, p[0], p[1]));
        if (ok) { inner = { p: cand, rise: o.rise * k }; break; }
      }
    }
    if (!inner) { roofB.flat(poly, baseY, 1, col); return baseY; }
    const outer = o.overhang ? offsetPoly(poly, -o.overhang) : poly;
    const top = baseY + inner.rise, n = poly.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      roofB.quad([outer[i][0], baseY, -outer[i][1]], [outer[j][0], baseY, -outer[j][1]], [inner.p[j][0], top, -inner.p[j][1]], [inner.p[i][0], top, -inner.p[i][1]], null, col);
    }
    roofB.flat(inner.p, top, 1, o.topColor || col);
    return top;
  }
  world.addWalls = addWalls;
  world.addRoof = addRoof;

  const floorsOf = (n, gh, fh, gcell, fcell) => {
    const f = [{ h: gh, cell: gcell }];
    for (let i = 1; i < n; i++) f.push({ h: fh, cell: fcell });
    return f;
  };
  const domes = [], posts = [], bays = [];
  for (const b of D.buildings) {
    const poly = unflat(b.p), id = b.id, c = centroid(poly);
    const overWater = inWater(c[0], c[1]);
    const y0 = overWater ? -1.4 : 0;
    let H = 0;
    if (b.k === 'shophouse') {
      const UP = [CELL.SU1, CELL.SU1, CELL.SU2, CELL.SU3, CELL.SU3, CELL.SU4, CELL.SU2];
      const floors = floorsOf(b.lv, 3.9, 3.4, (i) => CELL.G0 + shopForBay(id, i - id), (i, f) => UP[hash(id * 13 + i * 7 + f) % UP.length]);
      H = 3.9 + (b.lv - 1) * 3.4;
      addWalls(poly, { seed: id, bayW: 5.2, floors, y0, tint: (i) => PAL.shop[hash(id * 31 + i) % PAL.shop.length], onBay: (mx, mz, nx, nz, w, bid) => bays.push([mx, mz, nx, nz, w, bid, shopForBay(id, bid - id)]) });
      addRoof(poly, H, { inset: 4.2, rise: 2.5, overhang: 0.45, color: PAL.shopRoof[hash(id) % PAL.shopRoof.length], topColor: COL('#7d4433') });
    } else if (b.k === 'modern') {
      const hotel = hash(id) % 2 === 0, tint = PAL.modern[hash(id * 3) % PAL.modern.length];
      const floors = floorsOf(b.lv, 5, 3.6, () => CELL.MG, () => (hotel ? CELL.MF2 : CELL.MF1));
      floors.push({ h: 1.2, cell: () => CELL.MTOP });
      H = 5 + (b.lv - 1) * 3.6 + 1.2;
      addWalls(poly, { seed: id, bayW: 8, floors, y0, tint: () => tint });
      roofB.flat(poly, H, 1, COL('#8e9296'));
      if (b.lv >= 6) {
        const core = poly.map((p) => [c[0] + (p[0] - c[0]) * 0.34, c[1] + (p[1] - c[1]) * 0.34]);
        addWalls(core, { seed: id, bayW: 40, floors: [{ h: 3.4, cell: () => CELL.PLAIN }], y0: H, tint: () => tint });
        roofB.flat(core, H + 3.4, 1, COL('#7d8286'));
      }
    } else if (b.k === 'heritage') {
      const floors = floorsOf(b.lv, 4.6, 4.2, () => CELL.HG, () => CELL.HU);
      H = 4.6 + (b.lv - 1) * 4.2;
      const tint = COL(b.n === 'Chinese History Museum' ? '#f3d9d2' : '#f6f3ea');
      addWalls(poly, { seed: id, bayW: 4.6, floors, y0, tint: () => tint });
      addRoof(poly, H, { inset: 3.4, rise: 2.4, overhang: 0.6, color: COL('#6f4636'), topColor: COL('#5f3c2f') });
    } else if (b.k === 'temple') {
      H = 5.6;
      addWalls(poly, { seed: id, bayW: 5, floors: [{ h: H, cell: () => CELL.TW }], y0, tint: () => COL('#c8362b') });
      const t1 = addRoof(poly, H, { inset: 3, rise: 2.2, overhang: 1.1, color: COL('#2f7d4f') });
      const up = offsetPoly(poly, 3.4);
      if (area2(up) > 20 && up.every((p) => inPoly(poly, p[0], p[1]))) {
        addWalls(up, { seed: id, bayW: 40, floors: [{ h: 1.6, cell: () => CELL.PLAIN }], y0: t1, tint: () => COL('#c8362b') });
        addRoof(up, t1 + 1.6, { inset: 2.2, rise: 2, overhang: 0.9, color: COL('#2f7d4f'), topColor: COL('#e0a11b') });
      }
    } else if (b.k === 'mosque') {
      H = 8.4;
      addWalls(poly, { seed: id, bayW: 4.6, floors: [{ h: 4.6, cell: () => CELL.HG }, { h: 3.8, cell: () => CELL.HU }], y0, tint: () => COL('#f6f4ee') });
      roofB.flat(poly, H, 1, COL('#dfe3e0'));
      if (area2(poly) > 300) domes.push([c[0], H, -c[1], Math.min(11, Math.sqrt(area2(poly)) * 0.2)]);
    } else if (b.k === 'parking') {
      H = b.lv * 3.2;
      addWalls(poly, { seed: id, bayW: 7, floors: floorsOf(b.lv, 3.2, 3.2, () => CELL.PF, () => CELL.PF), y0, tint: () => COL('#d5d0c6') });
      roofB.flat(poly, H, 1, COL('#9a9d9f'));
    } else if (b.k === 'roof') {
      // 開放式的棚子：只有柱子和屋頂
      H = 4.4;
      addRoof(poly, H, { inset: 2.4, rise: 1.2, overhang: 0.3, color: COL('#b9654a') });
      for (const p of poly) posts.push([p[0], -p[1]]);
      continue;
    } else {
      H = 3.3;
      addWalls(poly, { seed: id, bayW: 6, floors: [{ h: H, cell: () => CELL.PLAIN }], y0, tint: () => COL('#e6dfd0') });
      addRoof(poly, H, { inset: 1.2, rise: 0.8, overhang: 0.3, color: COL('#9a4a35') });
    }
    if (!overWater) wallPoly(poly);
  }

  if (posts.length) {
    const pg = new THREE.CylinderGeometry(0.16, 0.16, 4.4, 6);
    pg.translate(0, 2.2, 0);
    const im = new THREE.InstancedMesh(pg, mat(0xe8e2d2), posts.length), d = new THREE.Object3D();
    posts.forEach(([x, z], i) => { d.position.set(x, 0, z); d.updateMatrix(); im.setMatrixAt(i, d.matrix); });
    im.castShadow = true;
    scene.add(im);
  }

  // 甘榜屋（北岸）：高腳屋、鋅板屋頂
  for (const [x, y, rot, w, d, ci] of D.houses) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const corner = (lx, ly) => [x + c * lx - s * ly, y + s * lx + c * ly];
    const poly = [corner(-w / 2, -d / 2), corner(w / 2, -d / 2), corner(w / 2, d / 2), corner(-w / 2, d / 2)];
    const id = hash(Math.round(x * 10) + Math.round(y * 10) * 977) % 100000, wall = PAL.kampungWall[ci], zinc = PAL.zinc[(ci + id) % PAL.zinc.length];
    const H = 4.1;
    addWalls(poly, { seed: id, bayW: 4.2, floors: [{ h: H, cell: () => CELL.KW }], tint: () => wall });
    // 兩面坡的屋頂，屋脊沿著長邊
    const along = w >= d;
    const e = 0.6, hw = w / 2 + e, hd = d / 2 + e, rise = 1.9;
    const P = (lx, ly, yy) => { const q = corner(lx, ly); return [q[0], yy, -q[1]]; };
    if (along) {
      roofB.quad(P(-hw, -hd, H), P(hw, -hd, H), P(hw, 0, H + rise), P(-hw, 0, H + rise), null, zinc);
      roofB.quad(P(hw, hd, H), P(-hw, hd, H), P(-hw, 0, H + rise), P(hw, 0, H + rise), null, zinc);
      roofB.tri(P(hw, -hd + e, H), P(hw, hd - e, H), P(hw, 0, H + rise), wall);
      roofB.tri(P(-hw, hd - e, H), P(-hw, -hd + e, H), P(-hw, 0, H + rise), wall);
    } else {
      roofB.quad(P(hw, -hd, H), P(hw, hd, H), P(0, hd, H + rise), P(0, -hd, H + rise), null, zinc);
      roofB.quad(P(-hw, hd, H), P(-hw, -hd, H), P(0, -hd, H + rise), P(0, hd, H + rise), null, zinc);
      roofB.tri(P(hw - e, hd, H), P(-hw + e, hd, H), P(0, hd, H + rise), wall);
      roofB.tri(P(-hw + e, -hd, H), P(hw - e, -hd, H), P(0, -hd, H + rise), wall);
    }
    wallPoly(poly);
  }

  // ------------------------------------------------------------ 河岸、橋、地圖邊界
  const bridgeLine = unflat(D.bridge.p).map((p) => [p[0], -p[1]]);
  const BW = D.bridge.w;
  const bridge = { pts: bridgeLine, cum: [0], w: BW, minX: 1e9, maxX: -1e9, minZ: 1e9, maxZ: -1e9 };
  for (let i = 0; i < bridgeLine.length; i++) {
    const p = bridgeLine[i];
    if (i) bridge.cum.push(bridge.cum[i - 1] + Math.hypot(p[0] - bridgeLine[i - 1][0], p[1] - bridgeLine[i - 1][1]));
    bridge.minX = Math.min(bridge.minX, p[0] - 4); bridge.maxX = Math.max(bridge.maxX, p[0] + 4);
    bridge.minZ = Math.min(bridge.minZ, p[1] - 4); bridge.maxZ = Math.max(bridge.maxZ, p[1] + 4);
  }
  bridge.len = bridge.cum[bridge.cum.length - 1];
  bridge.height = (s) => (BRIDGE_H * (1 - Math.cos((2 * Math.PI * clamp(s, 0, bridge.len)) / bridge.len))) / 2;
  // 橋在南端有一圈螺旋坡道，平面上會跟自己交叉，所以同一個位置可能有上下兩層。
  // 回傳所有在 lim 公尺內的橋面：[[距離, 沿橋的長度], ...]
  bridge.near = (x, z, lim) => {
    const out = [];
    if (x < bridge.minX || x > bridge.maxX || z < bridge.minZ || z > bridge.maxZ) return out;
    for (let i = 0; i < bridgeLine.length - 1; i++) {
      const a = bridgeLine[i], b = bridgeLine[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz;
      const t = L2 ? clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1) : 0;
      const d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t);
      if (d <= lim) out.push([d, bridge.cum[i] + Math.sqrt(L2) * t]);
    }
    return out;
  };
  bridge.sample = (s) => {
    let i = 0;
    while (i < bridge.cum.length - 2 && bridge.cum[i + 1] < s) i++;
    const a = bridgeLine[i], b = bridgeLine[i + 1], L = bridge.cum[i + 1] - bridge.cum[i] || 1, t = (s - bridge.cum[i]) / L;
    return { x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, y: bridge.height(s), s };
  };
  // 每 3 公尺取一個點，欄杆和橋面都用這組點
  bridge.samples = [];
  {
    const N = Math.ceil(bridge.len / 3);
    for (let i = 0; i <= N; i++) bridge.samples.push(bridge.sample((bridge.len * i) / N));
    bridge.samples.forEach((p, i) => {
      const a = bridge.samples[Math.max(0, i - 1)], b = bridge.samples[Math.min(N, i + 1)];
      const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
      p.nx = -dz / l; p.nz = dx / l;
    });
  }
  world.bridge = bridge;

  {
    const kerb = new Batch(), stone = COL('#bdb6a6'), dark = COL('#8f897c');
    // 河岸切成小段；橋下那一段留缺口
    for (const [bank, side] of [[SOUTH, 1], [NORTH, -1]]) {
      for (let i = 0; i < bank.length - 1; i++) {
        const a = bank[i], b = bank[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.01 || Math.abs((a[0] + b[0]) / 2) > HX + 260) continue;
        const n = Math.max(1, Math.ceil(L / 2.5));
        // 往陸地那一側的法線
        const nx = (-(b[1] - a[1]) / L) * side * -1, ny = ((b[0] - a[0]) / L) * side * -1;
        for (let j = 0; j < n; j++) {
          const p = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n];
          const q = [a[0] + ((b[0] - a[0]) * (j + 1)) / n, a[1] + ((b[1] - a[1]) * (j + 1)) / n];
          const mx = (p[0] + q[0]) / 2, mz = -(p[1] + q[1]) / 2;
          // 橋落地的地方（橋面還很低）河岸要開口，人才能走上橋
          if (bridge.near(mx, mz, BW / 2 + 0.35).some((c) => bridge.height(c[1]) < 1.5)) continue;
          addSeg(p[0], -p[1], q[0], -q[1], false, -9, 1.6); // 河岸只擋地面上的人，橋上的人不受影響
          const lp = [p[0] + nx * 0.5, p[1] + ny * 0.5], lq = [q[0] + nx * 0.5, q[1] + ny * 0.5];
          const V = (pt, yy) => [pt[0], yy, -pt[1]];
          kerb.quad(V(p, 0.42), V(q, 0.42), V(lq, 0.42), V(lp, 0.42), null, stone);
          kerb.quad(V(lp, 0), V(lq, 0), V(lq, 0.42), V(lp, 0.42), null, stone);
          kerb.quad(V(q, -1.6), V(p, -1.6), V(p, 0.42), V(q, 0.42), null, dark);
        }
      }
    }
    const m = add(kerb, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
    if (m) m.castShadow = false;
  }
  // 橋的欄杆（碰撞）。欄杆只擋「跟它同一層」的人，橋下的人可以走過去
  for (const sgn of [1, -1]) {
    for (let i = 0; i < bridge.samples.length - 1; i++) {
      const a = bridge.samples[i], b = bridge.samples[i + 1], h = BW / 2;
      addSeg(a.x + a.nx * sgn * h, a.z + a.nz * sgn * h, b.x + b.nx * sgn * h, b.z + b.nz * sgn * h, false, Math.min(a.y, b.y) - 0.6, Math.max(a.y, b.y) + 1.7);
    }
  }
  // 地圖邊界：工地圍籬
  {
    const hoard = canvasTexture(128, 64, (g, w, h) => {
      for (let x = 0; x < w; x += 32) { g.fillStyle = '#2a6fb5'; g.fillRect(x, 0, 16, h); g.fillStyle = '#eef0ee'; g.fillRect(x + 16, 0, 16, h); }
      g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, h - 8, w, 8);
    });
    hoard.wrapS = THREE.RepeatWrapping;
    const B = new Batch(), Hh = 2.4;
    const corners = [[-HX, -HZ], [HX, -HZ], [HX, HZ], [-HX, HZ]];
    for (let i = 0; i < 4; i++) {
      const a = corners[i], b = corners[(i + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // 河面上不放圍籬
      const n = Math.ceil(L / 8);
      for (let j = 0; j < n; j++) {
        const p = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n], q = [a[0] + ((b[0] - a[0]) * (j + 1)) / n, a[1] + ((b[1] - a[1]) * (j + 1)) / n];
        if (inWater((p[0] + q[0]) / 2, -(p[1] + q[1]) / 2)) continue;
        B.quad([q[0], 0, q[1]], [p[0], 0, p[1]], [p[0], Hh, p[1]], [q[0], Hh, q[1]], [0, 0, 4, 1]);
      }
      addSeg(a[0], a[1], b[0], b[1], false);
    }
    const m = add(B, new THREE.MeshStandardMaterial({ map: hoard, roughness: 0.8, side: THREE.DoubleSide }));
    if (m) m.castShadow = false;
  }

  // ------------------------------------------------------------ 樹
  {
    const trunkMat = mat(0x7a6248), leafMat = mat(0x3f8a3a, { side: THREE.DoubleSide }), leaf2 = mat(0x4e9442), leaf3 = mat(0x5c9f3c);
    const T = (g, x, y, z) => { g.translate(x, y, z); return g; };
    // 椰樹
    const fronds = [];
    for (let i = 0; i < 8; i++) {
      const g = new THREE.ConeGeometry(0.62, 3.8, 4);
      g.translate(0, 1.9, 0); g.scale(1, 1, 0.16);
      g.rotateX(1.2 + (i % 3) * 0.2); g.rotateY((i / 8) * Math.PI * 2);
      fronds.push(T(g, 0, 7.4, 0));
    }
    const palm = [T(new THREE.CylinderGeometry(0.14, 0.22, 7.4, 6), 0, 3.7, 0), mergeGeos(fronds)];
    // 雨樹：寬寬的樹冠
    const canopy = [];
    for (const [x, y, z, r] of [[0, 6.4, 0, 3.4], [2.6, 5.8, 0.8, 2.6], [-2.4, 5.9, -0.9, 2.7], [0.4, 5.7, 2.6, 2.5], [-0.6, 5.8, -2.6, 2.4]]) {
      const g = new THREE.IcosahedronGeometry(r, 1);
      g.scale(1, 0.62, 1);
      canopy.push(T(g, x, y, z));
    }
    const rain = [T(new THREE.CylinderGeometry(0.3, 0.42, 4.6, 7), 0, 2.3, 0), mergeGeos(canopy)];
    const sg = new THREE.IcosahedronGeometry(1.9, 1);
    const small = [T(new THREE.CylinderGeometry(0.13, 0.18, 2.6, 6), 0, 1.3, 0), T(sg, 0, 3.7, 0)];
    const kinds = [[palm, leafMat, 0.3], [rain, leaf2, 0.45], [small, leaf3, 0.25]];
    const dummy = new THREE.Object3D();
    kinds.forEach(([geos, lm, cr], kind) => {
      const list = D.trees.filter((t) => t[2] === kind);
      if (!list.length) return;
      const tr = new THREE.InstancedMesh(geos[0], trunkMat, list.length), lf = new THREE.InstancedMesh(geos[1], lm, list.length);
      list.forEach((t, i) => {
        dummy.position.set(t[0], 0, -t[1]);
        dummy.rotation.set(0, hash(i * 7 + kind) % 628 / 100, 0);
        dummy.scale.setScalar(t[3]);
        dummy.updateMatrix();
        tr.setMatrixAt(i, dummy.matrix); lf.setMatrixAt(i, dummy.matrix);
        addCircle(t[0], -t[1], cr * t[3]);
      });
      tr.castShadow = lf.castShadow = true;
      lf.receiveShadow = true;
      scene.add(tr, lf);
    });
  }

  // ------------------------------------------------------------ 查詢
  // 腳下的地面高度。y 是目前的高度：只算「踩得到」的那一層橋面，頭頂上的橋不算
  world.groundAt = (x, z, y = 0) => {
    let h = 0;
    for (const c of bridge.near(x, z, BW / 2 + 0.3)) {
      const bh = bridge.height(c[1]);
      if (bh <= y + 1.3 && bh > h) h = bh;
    }
    return h;
  };

  const R = { x: 0, z: 0, nx: 0, nz: 0, hit: false, other: null };
  world.resolveCircle = (x, z, r, exclude, y) => {
    R.hit = false; R.other = null;
    let px = x, pz = z;
    for (let pass = 0; pass < 2; pass++) {
      const x0 = Math.floor((px - r) / CS), x1 = Math.floor((px + r) / CS), z0 = Math.floor((pz - r) / CS), z1 = Math.floor((pz + r) / CS);
      for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
        const k = key(cx, cz), sl = segGrid.get(k), cl = circGrid.get(k);
        if (sl) for (const id of sl) {
          const s = segs[id];
          if (s[5] !== undefined && y !== undefined && (y < s[5] || y > s[6])) continue;
          const dx = s[2] - s[0], dz = s[3] - s[1], L2 = dx * dx + dz * dz;
          const t = L2 ? clamp(((px - s[0]) * dx + (pz - s[1]) * dz) / L2, 0, 1) : 0;
          const ex = px - s[0] - dx * t, ez = pz - s[1] - dz * t, d2 = ex * ex + ez * ez;
          if (d2 >= r * r || d2 < 1e-10) continue;
          const d = Math.sqrt(d2);
          R.nx = ex / d; R.nz = ez / d;
          px += R.nx * (r - d); pz += R.nz * (r - d);
          R.hit = true;
        }
        if (cl) for (const id of cl) {
          const c = circles[id];
          if (c[2] < 0) continue;
          const ex = px - c[0], ez = pz - c[1], rr = r + c[2], d2 = ex * ex + ez * ez;
          if (d2 >= rr * rr || d2 < 1e-10) continue;
          const d = Math.sqrt(d2);
          R.nx = ex / d; R.nz = ez / d;
          px += R.nx * (rr - d); pz += R.nz * (rr - d);
          R.hit = true;
        }
      }
      for (const v of world.vehicles) {
        if (v === exclude) continue;
        if (Math.abs(v.x - px) > 6 || Math.abs(v.z - pz) > 6) continue;
        const sh = Math.sin(v.h), ch = Math.cos(v.h);
        for (const o of v.P.circles) {
          const ex = px - (v.x + sh * o), ez = pz - (v.z + ch * o), rr = r + v.P.radius, d2 = ex * ex + ez * ez;
          if (d2 >= rr * rr || d2 < 1e-10) continue;
          const d = Math.sqrt(d2);
          R.nx = ex / d; R.nz = ez / d;
          px += R.nx * (rr - d); pz += R.nz * (rr - d);
          R.hit = true; R.other = v;
        }
      }
    }
    R.x = px; R.z = pz;
    return R;
  };
  world.isFree = (x, z, r, y = 0) => Math.abs(x) < HX - r && Math.abs(z) < HZ - r && !world.resolveCircle(x, z, r, null, y).hit;

  // 鏡頭從 (tx,tz) 往 (cx,cz) 拉，回傳被高牆擋住前能走的比例（0~1）
  world.cameraClip = (tx, tz, cx, cz) => {
    let best = 1;
    const rx = cx - tx, rz = cz - tz;
    const x0 = Math.floor(Math.min(tx, cx) / CS), x1 = Math.floor(Math.max(tx, cx) / CS), z0 = Math.floor(Math.min(tz, cz) / CS), z1 = Math.floor(Math.max(tz, cz) / CS);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) {
      const sl = segGrid.get(key(gx, gz));
      if (!sl) continue;
      for (const id of sl) {
        const s = segs[id];
        if (!s[4]) continue;
        const sx = s[2] - s[0], sz = s[3] - s[1], den = rx * sz - rz * sx;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((s[0] - tx) * sz - (s[1] - tz) * sx) / den, u = ((s[0] - tx) * rz - (s[1] - tz) * rx) / den;
        if (t > 0 && t < best && u >= 0 && u <= 1) best = t;
      }
    }
    return best;
  };

  // 腳下是哪一條街
  world.streetAt = (x, z) => {
    const sl = streetGrid.get(key(Math.floor(x / SG), Math.floor(z / SG)));
    if (!sl) return null;
    let best = 1e9, bi = -1;
    for (const id of sl) {
      const s = streetSegs[id], dx = s[2] - s[0], dz = s[3] - s[1], L2 = dx * dx + dz * dz;
      const t = L2 ? clamp(((x - s[0]) * dx + (z - s[1]) * dz) / L2, 0, 1) : 0;
      const d = Math.hypot(x - s[0] - dx * t, z - s[1] - dz * t) - s[5] / 2;
      if (d < best) { best = d; bi = s[4]; }
    }
    return best < 7 ? streetNames[bi] : null;
  };
  world.placeAt = (x, z) => {
    let best = null, bd = 1e9;
    for (const p of world.pois) {
      const d = Math.hypot(p.x - x, p.zz - z);
      if (d < p.r && d / p.r < bd) { bd = d / p.r; best = p; }
    }
    return best;
  };

  // ------------------------------------------------------------ 出生點、地標清單
  world.pois = D.pois.map((p) => ({ n: p.n, z: p.z, x: p.x, zz: -p.y, r: p.r || 45 }));
  const dun = D.special.dun;
  const st = D.start || { x: 0, y: -100 };
  world.start = { x: st.x, z: -st.y, yaw: dun ? Math.atan2(dun.x - st.x, -dun.y + st.y) : 0 };
  world.spawns = D.spawns.map((s) => ({ kind: s.k, x: s.x, z: -s.y, h: s.h, color: s.c }));
  const s0 = world.spawns[0];
  if (s0) {
    for (const side of [1, -1]) {
      const x = s0.x + Math.cos(s0.h) * side * 1.7, z = s0.z - Math.sin(s0.h) * side * 1.7;
      if (world.isFree(x, z, 0.35)) {
        world.start = { x, z, yaw: s0.h }; // 一開始沿著海唇街看：右邊是店屋和路邊停車，左邊是河
        break;
      }
    }
  }

  // ------------------------------------------------------------ 店屋的立體細節（照街景看到的：直招牌、冷氣機、遮雨棚、垃圾桶、盆栽）
  {
    const SIGN_TEXT = SHOPS.map((sh) => [sh[0], sh[2], sh[3]]);
    const AWN = ['#b3261e', '#1f5d3a', '#22304d', '#e0a11b', '#f4efe2', '#7a1f1f'].map(COL);
    const signs = SIGN_TEXT.map(() => []), acs = [], bins = [], pots = [];
    for (const [mx, mz, nx, nz, w, id, shop] of bays) {
      if (w < 3.4 || world.roadDist(mx + nx * 4, mz + nz * 4) > 5) continue;
      const h = hash(id * 17 + 3), tx = -nz, tz = nx, rot = Math.atan2(nx, nz);
      if (h % 100 < 46 && shop < 14) signs[shop].push([mx + nx * 0.62, 5.25 + ((h >>> 7) % 5) * 0.12, mz + nz * 0.62, rot]);
      if ((h >>> 8) % 100 < 32) { const sd = (h >>> 4) & 1 ? 1 : -1; acs.push([mx + nx * 0.2 + tx * sd * w * 0.3, 4.5, mz + nz * 0.2 + tz * sd * w * 0.3, rot]); }
      if ((h >>> 12) % 100 < 30) {
        const hw = w * 0.43, col = AWN[(h >>> 3) % AWN.length];
        const a = [mx - tx * hw, 3.78, mz - tz * hw], b = [mx + tx * hw, 3.78, mz + tz * hw];
        const c = [b[0] + nx * 1.35, 3.2, b[2] + nz * 1.35], d = [a[0] + nx * 1.35, 3.2, a[2] + nz * 1.35];
        roofB.quad(a, b, c, d, null, col);
      }
      if ((h >>> 16) % 100 < 17) bins.push([mx + nx * 0.7 + tx * w * 0.37, 0, mz + nz * 0.7 + tz * w * 0.37, rot]);
      if ((h >>> 20) % 100 < 24) pots.push([mx + nx * 0.62 - tx * w * 0.36, 0, mz + nz * 0.62 - tz * w * 0.36, rot]);
    }
    const dummy = new THREE.Object3D();
    const place = (im, list) => {
      list.forEach(([x, y, z, rot], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, rot, 0); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      im.castShadow = true;
      scene.add(im);
    };
    // 直招牌：垂直掛在牆外，沿街走的時候才看得到字
    const signGeo = new THREE.BoxGeometry(0.1, 2.3, 0.78);
    SIGN_TEXT.forEach(([text, bg, fg], i) => {
      if (!signs[i].length) return;
      const tex = canvasTexture(128, 384, (g, w, h) => {
        g.fillStyle = bg; g.fillRect(0, 0, w, h);
        g.strokeStyle = fg; g.lineWidth = 5; g.strokeRect(6, 6, w - 12, h - 12);
        g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = '900 78px "Noto Serif TC", "Songti TC", "PMingLiU", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif';
        const step = (h - 40) / text.length;
        text.split('').forEach((ch, k) => g.fillText(ch, w / 2, 20 + step * (k + 0.5)));
      });
      const face = mat(0xffffff, { map: tex, roughness: 0.55 }), edge = mat(new THREE.Color(bg).getHex(), { roughness: 0.6 });
      place(new THREE.InstancedMesh(signGeo, [face, face, edge, edge, edge, edge], signs[i].length), signs[i]);
    });
    if (acs.length) place(new THREE.InstancedMesh(mergeColored([[new THREE.BoxGeometry(0.86, 0.56, 0.34), 0xd9dbd8], [new THREE.CylinderGeometry(0.2, 0.2, 0.36, 10).rotateX(Math.PI / 2).translate(-0.14, 0, 0.01), 0x6a7074]]),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 }), acs.length), acs);
    if (bins.length) {
      place(new THREE.InstancedMesh(mergeColored([[new THREE.BoxGeometry(0.5, 0.86, 0.56).translate(0, 0.47, 0), 0x2f8a4a], [new THREE.BoxGeometry(0.56, 0.07, 0.62).translate(0, 0.93, 0), 0x236b39],
        [new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8).rotateZ(Math.PI / 2).translate(0, 0.09, -0.2), 0x1b1c1f]]), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), bins.length), bins);
      for (const b of bins) addCircle(b[0], b[2], 0.32);
    }
    if (pots.length) place(new THREE.InstancedMesh(mergeColored([[new THREE.CylinderGeometry(0.24, 0.17, 0.36, 9).translate(0, 0.18, 0), 0xa5553a], [new THREE.IcosahedronGeometry(0.4, 1).scale(1, 1.25, 1).translate(0, 0.78, 0), 0x3f8a3a]]),
      new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8 }), pots.length), pots);

    // 唐人街那幾條街橫掛的紅燈籠
    const LANTERN_STREETS = ['Jalan Carpenter', 'Jalan Ewe Hai', 'Jalan China', 'Upper China Street'];
    const lanterns = [], strings = [];
    for (const r of D.roads) {
      if (!LANTERN_STREETS.includes(r.n)) continue;
      const line = unflat(r.p), span = r.w / 2 + 2.4;
      let carry = 6;
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-6) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        let d = carry;
        while (d < L) {
          const cx = a[0] + ux * d, cz = -(a[1] + uy * d);
          let prev = null;
          for (let k = -3; k <= 3; k++) {
            const t = k / 3, x = cx - uy * span * t, z = cz - ux * span * t, y = 6.1 + 0.7 * t * t;
            lanterns.push([x, y - 0.32, z, 0]);
            if (prev) strings.push(prev[0], prev[1], prev[2], x, y, z);
            prev = [x, y, z];
          }
          d += 11;
        }
        carry = d - L;
      }
    }
    if (lanterns.length) {
      const lg = mergeColored([[new THREE.SphereGeometry(0.27, 12, 9).scale(1, 0.84, 1), 0xd2281e], [new THREE.CylinderGeometry(0.1, 0.1, 0.07, 8).translate(0, 0.24, 0), 0xe0a11b],
        [new THREE.CylinderGeometry(0.1, 0.1, 0.07, 8).translate(0, -0.24, 0), 0xe0a11b], [new THREE.CylinderGeometry(0.025, 0.04, 0.3, 5).translate(0, -0.42, 0), 0xc0281f]]);
      const im = new THREE.InstancedMesh(lg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0x3a0806 }), lanterns.length);
      place(im, lanterns);
      im.castShadow = false;
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(strings, 3));
      scene.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0x3a3330 })));
    }
  }

  // ------------------------------------------------------------ 路邊停車（每一台都可以坐進去開走）
  const parked = [];
  world.parked = parked;
  {
    const TYPES = ['hatch', 'hatch', 'sedan', 'sedan', 'hatch', 'mpv', 'pickup', 'sedan', 'suv', 'mini', 'hatch', 'suv', 'mini', 'pickup', 'sedan', 'hatch'];
    const COLORS = [0xf2f1ec, 0xf2f1ec, 0xc9ccd0, 0x9aa0a6, 0x2b2e33, 0x2b2e33, 0xb3261e, 0x2460c8, 0x1f5d3a, 0xe0a11b, 0x7a1f1f, 0xd9d6cf, 0x6b7f8f];
    D.roads.forEach((r, ri) => {
      if (!['residential', 'tertiary', 'unclassified', 'secondary', 'primary'].includes(r.t) || r.w < 6.2 || parked.length > 330) return;
      const line = unflat(r.p);
      // 單行道停在左側路邊；夠寬的雙向道兩邊都停
      const sides = r.o ? [1] : r.w >= 8.4 ? [1, -1] : [hash(ri) % 2 ? 1 : -1];
      for (const side of sides) {
        let carry = 9;
        for (let i = 0; i < line.length - 1; i++) {
          const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
          if (L < 1e-6) continue;
          const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
          let d = carry;
          for (; d < L; d += 6.1) {
            const hk = hash(ri * 7919 + i * 131 + Math.round(d) + (side > 0 ? 0 : 50000));
            if (hk % 100 >= 56) continue;
            const off = (r.w / 2 - 1.0) * side;
            const x = a[0] + ux * d - uy * off, z = -(a[1] + uy * d + ux * off);
            if (Math.abs(x) > HX - 6 || Math.abs(z) > HZ - 6) continue;
            // 跟路口保持距離：車頭、車尾、中間都不能壓到別條路
            let clear = true;
            for (const t of [-2.6, 0, 2.6]) if (world.roadDist(x + ux * t, z - uy * t, ri) < 1.4) clear = false;
            if (!clear || world.resolveCircle(x, z, 1.05, null).hit) continue;
            if (world.spawns.some((sp) => Math.hypot(sp.x - x, sp.z - z) < 7)) continue;
            const facing = r.o || side > 0 ? 1 : -1;
            const type = TYPES[(hk >>> 8) % TYPES.length];
            const h = Math.atan2(ux * facing, -uy * facing);
            const reach = type === 'pickup' ? 1.5 : 1.15;
            const ids = [addCircle(x + Math.sin(h) * reach, z + Math.cos(h) * reach, 0.95), addCircle(x - Math.sin(h) * reach, z - Math.cos(h) * reach, 0.95)];
            parked.push({ type, x, z, h, color: COLORS[(hk >>> 16) % COLORS.length], ids, taken: false });
            // 停車格：車頭車尾各一條白線
            for (const t of [-3.0, 3.0]) {
              const cx = x + ux * t, cz = z - uy * t, px = -uy * side, pz = -ux * side;
              marks.quad([cx - ux * 0.06 + px * 1.0, 0.05, cz + uy * 0.06 + pz * 1.0], [cx + ux * 0.06 + px * 1.0, 0.05, cz - uy * 0.06 + pz * 1.0],
                [cx + ux * 0.06 - px * 1.25, 0.05, cz - uy * 0.06 - pz * 1.25], [cx - ux * 0.06 - px * 1.25, 0.05, cz + uy * 0.06 - pz * 1.25], null, null, [0, 1, 0]);
            }
          }
          carry = d - L;
        }
      }
    });
    // 每種車有兩組：近處用細緻的模型，遠處用簡化的；每隔一小段時間依鏡頭位置重新分配
    const dummy = new THREE.Object3D();
    const paintMat = new THREE.MeshStandardMaterial({ roughness: 0.32, metalness: 0.3 });
    const restMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45, metalness: 0.15, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    const sets = [];
    for (const type of ['mini', 'hatch', 'sedan', 'mpv', 'suv', 'pickup']) {
      const list = parked.filter((p) => p.type === type);
      if (!list.length) continue;
      for (const p of list) {
        dummy.position.set(p.x, 0, p.z); dummy.rotation.set(0, p.h, 0); dummy.updateMatrix();
        p.matrix = dummy.matrix.clone();
        p.col = new THREE.Color(p.color);
      }
      const make = (lod, n) => {
        const geo = parkedCarGeometry(type, lod);
        const paint = new THREE.InstancedMesh(geo.paint, paintMat, n), rest = new THREE.InstancedMesh(geo.rest, restMat, n);
        paint.setColorAt(0, list[0].col);
        paint.castShadow = lod === 1; paint.receiveShadow = true;
        paint.frustumCulled = rest.frustumCulled = false;
        paint.count = rest.count = 0;
        scene.add(paint, rest);
        return [paint, rest];
      };
      sets.push({ list, near: make(1, Math.min(list.length, 48)), far: make(0, list.length) });
    }
    const NEAR2 = 95 * 95, FAR2 = 520 * 520;
    world.updateParked = (cx, cz) => {
      for (const s of sets) {
        let n = 0, f = 0;
        const cap = s.near[0].instanceMatrix.count;
        for (const p of s.list) {
          if (p.taken) continue;
          const d2 = (p.x - cx) * (p.x - cx) + (p.z - cz) * (p.z - cz);
          if (d2 > FAR2) continue;
          if (d2 < NEAR2 && n < cap) { s.near[0].setMatrixAt(n, p.matrix); s.near[1].setMatrixAt(n, p.matrix); s.near[0].setColorAt(n++, p.col); }
          else { s.far[0].setMatrixAt(f, p.matrix); s.far[1].setMatrixAt(f, p.matrix); s.far[0].setColorAt(f++, p.col); }
        }
        for (const [m, c] of [[s.near, n], [s.far, f]]) {
          m[0].count = m[1].count = c;
          m[0].instanceMatrix.needsUpdate = m[1].instanceMatrix.needsUpdate = true;
          if (m[0].instanceColor) m[0].instanceColor.needsUpdate = true;
        }
      }
    };
    // 玩家開走一台停著的車：把那一台從畫面和碰撞裡拿掉
    world.takeParked = (p) => {
      p.taken = true;
      for (const id of p.ids) circles[id][2] = -1;
    };
  }

  // ------------------------------------------------------------ 路燈
  {
    // 八角底座 → 收細的鍍鋅燈桿 → 往路中央彎出去的燈臂 → LED 燈頭（底下是發亮的燈罩）
    const G = (g, x = 0, y = 0, z = 0) => { g.translate(x, y, z); return g; };
    const STEEL = 0x8f969b, DARK = 0x3a3f44;
    const armPath = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 8.05, 0), new THREE.Vector3(0.75, 9.05, 0), new THREE.Vector3(2.15, 8.98, 0));
    const headGeo = new THREE.BoxGeometry(1.0, 0.1, 0.36);
    { // 燈頭前端收窄
      const hp = headGeo.attributes.position;
      for (let i = 0; i < hp.count; i++) if (hp.getX(i) > 0) { hp.setZ(i, hp.getZ(i) * 0.6); hp.setY(i, hp.getY(i) * 0.6); }
    }
    const geo = mergeColored([
      [G(new THREE.CylinderGeometry(0.2, 0.25, 0.5, 8), 0, 0.25, 0), DARK],
      [G(new THREE.CylinderGeometry(0.15, 0.2, 0.1, 8), 0, 0.55, 0), DARK],
      [G(new THREE.CylinderGeometry(0.065, 0.11, 7.7, 8), 0, 4.45, 0), STEEL],
      [G(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 8), 0, 8.1, 0), DARK],
      [G(new THREE.SphereGeometry(0.075, 8, 6), 0, 8.34, 0), STEEL],
      [new THREE.TubeGeometry(armPath, 10, 0.045, 6), STEEL],
      [G(headGeo, 2.6, 8.99, 0), DARK],
      [G(new THREE.BoxGeometry(0.78, 0.03, 0.26), 2.62, 8.925, 0), 0xfff1c2],
      // 燈桿上的旗座和一面小旗
      [G(new THREE.BoxGeometry(0.5, 0.03, 0.03), -0.28, 5.6, 0), DARK],
      [G(new THREE.BoxGeometry(0.5, 0.03, 0.03), -0.28, 4.3, 0), DARK],
      [G(new THREE.BoxGeometry(0.44, 1.24, 0.012), -0.3, 4.95, 0), 0xf2c21a],
      [G(new THREE.BoxGeometry(0.44, 0.3, 0.016), -0.3, 4.95, 0), 0xc1241d],
      [G(new THREE.BoxGeometry(0.44, 0.3, 0.016), -0.3, 5.25, 0), 0x17181a],
    ]);
    const spots = [];
    world.lamps = spots;
    let flip = 1;
    for (const r of D.roads) {
      if (r.w < 6.4 || r.t === 'service') continue;
      const line = unflat(r.p);
      let carry = 14;
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-6) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        let d = carry;
        while (d < L) {
          flip = -flip;
          const off = (r.w / 2 + 1.0) * flip;
          const x = a[0] + ux * d - uy * off, z = -(a[1] + uy * d + ux * off);
          // 燈臂朝向路中央
          if (Math.abs(x) < HX - 3 && Math.abs(z) < HZ - 3 && world.roadDist(x, z) > 0.7 && !world.resolveCircle(x, z, 0.5, null).hit) {
            spots.push([x, z, Math.atan2(-ux * flip, uy * flip)]);
            addCircle(x, z, 0.16);
          }
          d += 38;
        }
        carry = d - L;
      }
    }
    const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.5 }), spots.length);
    const dummy = new THREE.Object3D();
    spots.forEach(([x, z, rot], i) => { dummy.position.set(x, 0, z); dummy.rotation.set(0, rot, 0); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
    im.castShadow = true;
    scene.add(im);
  }

  // ------------------------------------------------------------ 地標
  buildLandmarks(scene, world, D, { Batch, addWalls, addRoof, roofB, wallB, unflat, centroid, offsetPoly, COL, CELL, cellUV, domes, bridge, BRIDGE_H, streetNames });

  const wm = add(wallB, new THREE.MeshStandardMaterial({ map: atlas, vertexColors: true, roughness: 0.88 }), true);
  const rm = add(roofB, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), true);
  if (wm) wm.frustumCulled = false;
  if (rm) rm.frustumCulled = false;

  {
    const markMat = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xf2f0e8, roughness: 0.9, side: THREE.DoubleSide, depthFunc: THREE.AlwaysDepth });
    markMat.userData.order = 4;
    const mm = add(marks, markMat);
    if (mm) mm.receiveShadow = true;
  }

  // ------------------------------------------------------------ 小地圖底圖（1 px = 1 m，北朝上）
  {
    const c = document.createElement('canvas');
    c.width = Math.ceil(HX * 2); c.height = Math.ceil(HZ * 2);
    const g = c.getContext('2d');
    const X = (x) => x + HX, Y = (y) => HZ - y;
    const path = (pts, close) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); if (close) g.closePath(); };
    g.fillStyle = '#e9e4d6'; g.fillRect(0, 0, c.width, c.height);
    path(NORTH.concat([[NORTH[NORTH.length - 1][0], FAR], [NORTH[0][0], FAR]]), true); g.fillStyle = '#d4e4c4'; g.fill();
    path(waterPoly, true); g.fillStyle = '#86b8cf'; g.fill();
    g.fillStyle = '#bcd9a8';
    for (const p of D.parks) { path(unflat(p.p), true); g.fill(); }
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = '#d9b89f';
    for (const r of D.peds) { path(unflat(r.p)); g.lineWidth = Math.max(1.5, r.w); g.stroke(); }
    g.strokeStyle = '#8f949a';
    for (const r of D.roads) { path(unflat(r.p)); g.lineWidth = r.w + 2; g.stroke(); }
    g.strokeStyle = '#ffffff';
    for (const r of D.roads) { path(unflat(r.p)); g.lineWidth = r.w; g.stroke(); }
    for (const b of D.buildings) {
      path(unflat(b.p), true);
      g.fillStyle = { heritage: '#d9cbb0', temple: '#d88a7a', mosque: '#cfd8d2', modern: '#b9c0c8' }[b.k] || '#d9b08f';
      g.fill();
    }
    g.fillStyle = '#a8946a';
    for (const [x, y] of D.houses) g.fillRect(X(x) - 3, Y(y) - 3, 6, 6);
    if (dun) { path(unflat(dun.p), true); g.fillStyle = '#e0a11b'; g.fill(); }
    path(unflat(D.bridge.p)); g.strokeStyle = '#e0a11b'; g.lineWidth = 4; g.stroke();
    world.minimap = c;
  }

  world.update = () => {};
  world.resetCones = () => {};
  return world;
}
