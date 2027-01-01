// 古晉老城區：由 OpenStreetMap 的真實資料（data/kuching.json）生成街道、建築、砂拉越河。
// 資料座標是 (東, 北)，遊戲世界是 x = 東、z = -北、y = 高度。
import { humpAt } from './humps.js';
import { buildTrees, loadTrees, TRUNK } from './trees.js';
import { json, fonts, step } from './asset.js';
import { clamp, seeded, mat, canvasTexture, mergeColored } from './util.js';
import { parkedCarGeometry } from './vehicles.js';
import { loadCars, loadCarSizes, carMaterials, PLATES, CAR_TYPES, parkType, parkColor, PARK_FIXED } from './cars.js';
import { makeFacadeAtlas, makeShopAtlas, makeSignAtlas, makeRealSignAtlas, addRealShops, makeUpperAtlas, CELL, cellUV, FH } from './facade.js';
import * as MT from './materials.js';
import { LIGHT, skyMaterial } from './env.js';
import { createLandmarks, STEP_ON } from './heritage.js';
import { curtainTexture } from './lmkit.js';
import { createShophouses, GH, Frame, lift } from './shophouse.js';
import { planStreets, putStreets } from './street.js';
import { buildLandmarks } from './landmarks.js';
import { buildStreetSigns } from './roadsigns.js';
import { buildFlags, packFlags } from './flags.js';
import { flagSpot } from './lm/ibu_pertiwi.js';
import { createTerrain } from './terrain.js';
import { createBridge, buildBridge } from './bridge.js';
import { planRiverside, buildRiverside } from './riverside.js';
import { paintMarks, buildSignals } from './signals.js';
import { createCuller } from './cull.js';
import { openOuter } from './outer.js';
import { buildBoats } from './boats.js';
import { createStage } from './stage.js';
const THREE = window.THREE;

export const GRAVITY = 16;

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
  flat(poly, y, uvScale, col, holes) {
    const open = (q) => (q.length > 1 && q[0][0] === q[q.length - 1][0] && q[0][1] === q[q.length - 1][1] ? q.slice(0, -1) : q); // 收尾的重複點拿掉，下面的編號才對得上
    poly = open(poly); holes = holes && holes.map(open).filter((h) => h.length > 2);
    if (poly.length < 3) return;
    const V2 = (p) => new THREE.Vector2(p[0], p[1]);
    const faces = THREE.ShapeUtils.triangulateShape(poly.map(V2), (holes || []).map((h) => h.map(V2)));
    if (holes && holes.length) poly = poly.concat(...holes); // 三角形的編號是「外框接著每個洞」排下去的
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

const NO_CHUNK = { get: () => NO_BATCH };   // 只要地標的「踩得到的高度」、不要幾何的時候給它這個
// 不收東西的容器：這一批幾何不歸這個執行緒蓋的時候用（見 createWorld 的 job），呼叫的地方照寫不用改
export class Nil {
  constructor() { this.nil = true; this.p = this.n = this.u = this.c = this.i = NIL; }
  get count() { return 0; }
  quad() {} tri() {} flat() {}
}
const NIL = Object.defineProperties(new Float32Array(0), { push: { value: () => 0 }, length: { get: () => 0, set() {} } });   // 長度永遠是 0；寫進去的都不留
const NO_BATCH = new Nil();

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
// 屋頂往內縮的那一圈（addRoof 用）：跟 offsetPoly 一樣有 n 個點、點 i 對應外框的點 i，但是短邊（街角的切角、細碎的轉折）縮到不見的時候
// 兩端收成同一點（左右兩片屋頂的交點），不會翻過去跟隔壁那片疊在一起（第 23 版：Centrepoint 旁邊那棟的屋頂疊了兩層、會閃）。做不到就回傳 null
function insetRoof(poly, d) {
  const n = poly.length, E = poly.map((a, i) => { const b = poly[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { u, q: [a[0] - u[1] * d, a[1] + u[0] * d] }; });
  const alive = E.map(() => true), prev = (i) => { let k = (i + n) % n, c = 0; while (!alive[k] && c++ < n) k = (k + n - 1) % n; return k; }, next = (i) => { let k = i % n, c = 0; while (!alive[k] && c++ < n) k = (k + 1) % n; return k; };
  const cut = (i) => { // 點 i：它前面和後面還在的那兩條邊的交點
    const A = E[prev(i - 1)], B = E[next(i)], x = A.u[0] * B.u[1] - A.u[1] * B.u[0];
    if (Math.abs(x) < 0.06) { if (A.u[0] * B.u[0] + A.u[1] * B.u[1] < 0) return null; const v = poly[i % n]; return [v[0] - (A.u[1] + B.u[1]) / 2 * d, v[1] + (A.u[0] + B.u[0]) / 2 * d]; }
    const t = ((B.q[0] - A.q[0]) * B.u[1] - (B.q[1] - A.q[1]) * B.u[0]) / x;
    return [A.q[0] + A.u[0] * t, A.q[1] + A.u[1] * t];
  };
  for (let c = n; c >= 3;) {
    let worst = 0.02, w = -1;
    for (let i = 0; i < n; i++) if (alive[i]) { const a = cut(i), b = cut(i + 1); if (!a || !b) return null; const l = (b[0] - a[0]) * E[i].u[0] + (b[1] - a[1]) * E[i].u[1]; if (l < worst) { worst = l; w = i; } }
    if (w < 0) return poly.map((_, i) => cut(i));
    alive[w] = false; c--;
  }
  return null;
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
  modern: ['#bfc2c2', '#b4bbc0', '#d0c7b4', '#aeb9be', '#d3cdbf', '#9fabb3', '#c9b59e'].map(COL),
  shopRoof: ['#a8543a', '#9a4a35', '#b0603f', '#8d4a3a', '#a35c44'].map(COL),
  zinc: ['#8a3b2e', '#3f6a8a', '#5d7f58', '#9aa2a8', '#a56a3a', '#6e4b3a'].map(COL),
  kampungWall: ['#e8dcc0', '#cfe0d0', '#d9c7a8', '#c8d6e2', '#e6c9b0', '#b9c9a6'].map(COL),
};

// 路燈
const lampGeometry = () => {
    // 八角底座 → 收細的鍍鋅燈桿 → 往路中央彎出去的燈臂 → LED 燈頭（底下是發亮的燈罩）
    const G = (g, x = 0, y = 0, z = 0) => { g.translate(x, y, z); return g; };
    const STEEL = 0x8f969b, DARK = 0x3a3f44;
    const armPath = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 8.05, 0), new THREE.Vector3(0.75, 9.05, 0), new THREE.Vector3(2.15, 8.98, 0));
    const headGeo = new THREE.BoxGeometry(1.0, 0.1, 0.36);
    { // 燈頭前端收窄
      const hp = headGeo.attributes.position;
      for (let i = 0; i < hp.count; i++) if (hp.getX(i) > 0) { hp.setZ(i, hp.getZ(i) * 0.6); hp.setY(i, hp.getY(i) * 0.6); }
    }
    return mergeColored([
      [G(new THREE.CylinderGeometry(0.2, 0.25, 0.5, 8), 0, 0.25, 0), DARK],
      [G(new THREE.CylinderGeometry(0.15, 0.2, 0.1, 8), 0, 0.55, 0), DARK],
      [G(new THREE.CylinderGeometry(0.065, 0.11, 7.7, 8), 0, 4.45, 0), STEEL],
      [G(new THREE.CylinderGeometry(0.085, 0.085, 0.22, 8), 0, 8.1, 0), DARK],
      [G(new THREE.SphereGeometry(0.075, 8, 6), 0, 8.34, 0), STEEL],
      [new THREE.TubeGeometry(armPath, 10, 0.045, 6), STEEL],
      [G(headGeo, 2.6, 8.99, 0), DARK],
      [G(new THREE.BoxGeometry(0.78, 0.03, 0.26), 2.62, 8.925, 0), 0xfff1c2],
    ]);
};
const lampMat = () => MT.weather(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.2, roughness: 0.55 }), 'prop', 0.7);

// 這座城市分兩邊做（第 36 版；使用者 2026-12-29：「先生成必要模型，剩下的就等載入之後再load就好了」），同一份程式跑兩個角色：
//   geo （job.geo）  蓋：建築、地標、招牌的字、碰撞、車子和路燈擺哪裡。只算、不碰顯示卡，在背景的工人（Worker，js/crew.js）裡跑。
//                    job.near = { x, y, r }：先蓋起點附近這一圈，圈外的房子用便宜的替身；之後再從頭完整蓋一次（順序跟以前完全一樣，結果才會一樣）。
//   live（job.live） 擺：天空、地面、樹、船、材質、會動的東西，把 geo 蓋好的收進來畫（js/stage.js）。
// 沒有工人可用的瀏覽器：兩個角色在同一個執行緒輪流做，跟以前一樣全部做完才開始。
let MAP = null, REAL = null;   // 讀過的地圖、排進招牌清單的真實店家（一個執行緒只做一次）
const loadMap = () => (MAP = MAP || Promise.all([json('kuching.json'), json('shops.json').catch(() => ({ shops: [] })), json('terrain.json').catch(() => null)]));
export const realShops = (list) => (REAL = REAL || addRealShops(list));
export async function createWorld(scene, job) {
  const { live, geo } = job;
  const carsReady = live ? loadCars() : loadCarSizes(); // 車子的模型跟地圖同時下載
  const fontsReady = fonts(), treesReady = live && loadTrees();
  const [D, realList, terrain] = await loadMap();
  // 地圖上有名字的店（tools/build_shops.py）。載不到就當作沒有，店名全部用內建的那十六種
  const realBy = new Map();
  if (geo) realShops(realList.shops).forEach((i, k) => { const p = realList.shops[k]; if (!realBy.has(p.b)) realBy.set(p.b, []); realBy.get(p.b).push({ x: p.x, y: p.y, i, upper: p.t === 'lodging' || p.t === 'office', st: p.wall ? 1 : 0, wall: p.wall, lv: p.lv }); });
  // 招牌的英文字用介面那套窄體字；先等它載進來再畫（載不到就用系統字）
  if (geo || job.solo) await fontsReady;
  const HX = D.hx, HZ = D.hy;
  const rnd = seeded(20261225);
  // anim：每一格都會呼叫的動畫清單。要隨時間動的東西（旗子、樹葉…）把函數 push 進來，參數是（累計秒數, dt）
  const world = { data: D, bounds: { hx: HX, hz: HZ }, vehicles: [], anim: [], time: 0 };
  // 地勢（js/terrain.js）：載不到就當成全部是平地
  const TR = createTerrain(terrain || { x0: 0, y0: 0, step: 10, nx: 2, ny: 2, h: [0, 0, 0, 0] });
  if (geo) await carsReady;
  await step(0.03, '鋪地面、河…');
  world.terrain = TR;
  world.hAt = TR.h; // 這一點的地面（人行道那一層）有多高
  // 擺在地上的東西的矩陣：位置 (x, y, z)、車頭朝 h、「上」是那一點的地面法線（斜坡上車身、影子跟著地面斜）。平地上等於只繞 y 軸轉 h
  const gn = [0, 1, 0];
  world.groundMatrix = (out, x, y, z, h, sx = 1, sy = 1, sz = 1) => {
    const n = TR.normal(x, z, gn), fx = Math.sin(h), fz = Math.cos(h), d = fx * n[0] + fz * n[2];
    let Fx = fx - n[0] * d, Fy = -n[1] * d, Fz = fz - n[2] * d;
    const l = Math.hypot(Fx, Fy, Fz) || 1; Fx /= l; Fy /= l; Fz /= l;
    const Rx = n[1] * Fz - n[2] * Fy, Ry = n[2] * Fx - n[0] * Fz, Rz = n[0] * Fy - n[1] * Fx; // 右 = 上 × 前
    return out.set(Rx * sx, n[0] * sy, Fx * sz, x, Ry * sx, n[1] * sy, Fy * sz, y, Rz * sx, n[2] * sy, Fz * sz, z, 0, 0, 0, 1);
  };

  const cull = world.cull = createCuller(world), statics = []; // 只畫看得到的東西（cull.js）；statics：不會動的網格，最後一起切塊登記
  const Ground = live ? Batch : Nil, City = geo ? Batch : Nil;   // 地面的幾何 live 那邊鋪；其他的 geo 那邊蓋
  // 起點附近先蓋：c = 資料座標；m：再往外多算幾公尺
  const inReach = (x, y, m = 0) => !job.near || Math.hypot(x - job.near.x, y - job.near.y) < job.near.r + m;
  const bag = world.bag = geo ? { list: [], add(...a) { this.list.push(...a); } } : null, skip = { add() {} };   // geo：要交給 live 畫的零散物件；skip：live 那邊自己會做的，這裡只要它的碰撞

  // ------------------------------------------------------------ 天空、光線
  if (live) {
  scene.fog = new THREE.Fog(new THREE.Color(0xddd3bd).multiplyScalar(0.8), 240, 1700);
  const sky = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 20), skyMaterial());
  sky.renderOrder = -10;
  // 雲、遠山跟著鏡頭走（地圖有三公里多，固定在中間的話會走到雲外面）
  const heaven = new THREE.Group(); scene.add(heaven, sky); world.sky = sky;   // 天空的位置 main.js 每格都擺在鏡頭上
  sky.frustumCulled = false; sky.onBeforeRender = (_r, _s, cam) => { const x = cam.position.x + 250, z = cam.position.z + 100; if (cam.isPerspectiveCamera && Math.hypot(heaven.position.x - x, heaven.position.z - z) > 0.5) { heaven.position.set(x, 0, z); heaven.updateMatrixWorld(true); } };

  // 陰影裡的光主要來自環境貼圖（見 env.js），半球光只補一點天空的冷色和地面的反光
  scene.add(new THREE.HemisphereLight(0xa9c8f0, 0x8a7a62, 0.16));
  const sun = new THREE.DirectionalLight(LIGHT.sun, LIGHT.sunPower);
  sun.castShadow = true;
  const phone = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
  const SHM = phone ? 2048 : 3072, SHR = 52;
  sun.shadow.mapSize.set(SHM, SHM);
  const sc = sun.shadow.camera;
  sc.left = -SHR; sc.right = SHR; sc.top = SHR; sc.bottom = -SHR; sc.near = 10; sc.far = 330;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.045;
  scene.add(sun, sun.target);
  world.sun = sun;
  world.sunOffset = LIGHT.sunDir.clone().multiplyScalar(170);
  {
    // 陰影範圍跟著看的位置走，並對齊到陰影貼圖的像素，走動時陰影邊緣才不會閃
    const z = LIGHT.sunDir, x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), px = (SHR * 2) / SHM, c = new THREE.Vector3(), t = new THREE.Vector3();
    world.aimSun = (tx, tz) => {
      c.set(tx, TR.h(tx, tz), tz); // 對準那裡的地面（坡上的地面比河邊高好幾公尺）
      const a = Math.round(c.dot(x) / px) * px, b = Math.round(c.dot(y) / px) * px, d = c.dot(z);
      t.set(0, 0, 0).addScaledVector(x, a).addScaledVector(y, b).addScaledVector(z, d);
      sun.target.position.copy(t);
      sun.position.copy(t).add(world.sunOffset);
    };
  }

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
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex[i % 4], transparent: true, depthWrite: false, fog: false, opacity: 0.9 + rnd() * 0.1, color: new THREE.Color(1.5, 1.42, 1.3) }));
    const a = (i / 22) * Math.PI * 2 + rnd() * 0.25, d = 1100 + rnd() * 900, wdt = 380 + rnd() * 420;
    sp.position.set(Math.sin(a) * d, 230 + rnd() * 330 + (d - 1100) * 0.12, Math.cos(a) * d);
    sp.scale.set(wdt, wdt * 0.5, 1);
    heaven.add(sp);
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
    heaven.add(m);
  }
  mountain(-300, -2100, 300, 300, 1.5, 0x9fb9cf, 7);
  mountain(-900, -2200, 260, 150, 2.4, 0xb1c7d9, 8);
  mountain(700, -2250, 320, 170, 2.8, 0xb1c7d9, 9);
  mountain(-2200, -500, 300, 190, 2.2, 0xa9c0d3, 10);
  mountain(-2100, 900, 300, 140, 2.6, 0xbccfdd, 11);
  mountain(900, 2300, 340, 130, 3.0, 0xbccfdd, 12);
  }

  // ------------------------------------------------------------ 碰撞：牆段（線段）+ 圓，放進格子裡加速
  const CS = 24;
  let segs = []; // [ax, az, bx, bz, tall, 最低高度, 最高高度]（後兩個只有橋的欄杆會給）
  let circles = []; // [x, z, r]
  let segGrid = new Map(), circGrid = new Map();
  let shut = live; // live：碰撞整份由 geo 那邊給（setHits），自己蓋東西的時候登記的不算，不然會重複。全部補完才打開
  const mine = [];  // live 自己登記的（橋、號誌、牌坊）：先蓋起點附近的那一輪沒有蓋這幾樣，碰撞從這裡補
  const key = (cx, cz) => cx * 4096 + cz;
  function addSeg(ax, az, bx, bz, tall, y0, y1) {
    if (shut) return void mine.push([addSeg, ax, az, bx, bz, tall, y0, y1]);
    const id = segs.length;
    segs.push([ax, az, bx, bz, +tall || 0, y0, y1]); // tall：0 矮的、1 高牆、2 騎樓柱線（只擋車；鏡頭比天花板高時也擋）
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
    if (shut) { mine.push([addCircle, x, z, r]); return -1; }
    const id = circles.length;
    circles.push([x, z, r]);
    // 圓蓋到的每一格都要登記：只登記圓心那一格的話，站在隔壁格的人會查不到它，直接走進去
    for (let cx = Math.floor((x - r) / CS); cx <= Math.floor((x + r) / CS); cx++) for (let cz = Math.floor((z - r) / CS); cz <= Math.floor((z + r) / CS); cz++) {
      const k = key(cx, cz);
      let a = circGrid.get(k);
      if (!a) circGrid.set(k, (a = []));
      a.push(id);
    }
    return id;
  }
  const wallPoly = (poly, tall = true) => { for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; addSeg(a[0], -a[1], b[0], -b[1], tall); } };
  world.addSeg = addSeg;
  world.addCircle = addCircle;
  // 換一整份碰撞（live）：h = geo 交過來的 { segs, circles }，每段、每個圓 7、3 個數。先在旁邊排好格子（pause：背景做的時候分段），回傳「換上去」的函數
  const hits = () => [segs, circles, segGrid, circGrid, shut], use = (h) => { [segs, circles, segGrid, circGrid, shut] = h; };
  world.setHits = async (h, pause, last) => {
    const A = [[], [], new Map(), new Map(), false], into = (f) => { const now = hits(); use(A); f(); use(now); }, v = h.segs, c = h.circles, N = 400, nil = (q) => (Number.isNaN(q) ? undefined : q);
    for (let i = 0; i < v.length; i += 7 * N) { into(() => { for (let j = i; j < Math.min(v.length, i + 7 * N); j += 7) addSeg(v[j], v[j + 1], v[j + 2], v[j + 3], v[j + 4], nil(v[j + 5]), nil(v[j + 6])); }); if (pause) await pause(); }
    for (let i = 0; i < c.length; i += 3 * N) { into(() => { for (let j = i; j < Math.min(c.length, i + 3 * N); j += 3) addCircle(c[j], c[j + 1], c[j + 2]); }); if (pause) await pause(); }
    return () => { if (!last) into(() => { for (const [f, ...a] of mine) f(...a); }); else mine.length = 0; A[4] = !last; use(A); };
  };
  // 地標可以登記自己的地面高度（走得上去的平台、樓梯）和「街道小物不要放在這裡」的範圍
  const extraGround = [], keepOuts = [];
  world.addGround = (f) => extraGround.push(f);
  world.addKeepOut = (f) => keepOuts.push(f);
  world.keepOut = (x, z, r = 0) => keepOuts.some((f) => f(x, z, r));
  // 只畫附近、而且看得到的實例（路燈、護柱、欄杆、燈籠…）：list = [x, z, 矩陣]；r：多遠以內才畫；r0：比這近的不畫（近的另外用細的那一份）
  const insts = world.insts = [];
  // （this：stage.js 會用 Object.create(world) 另外開一份清單；記成一整排數字，幾千個欄杆不用幾千個 Matrix4）
  world.nearInst = function (im, list, r, r0 = 0) { im.count = 0; im.frustumCulled = false; const n = list.length, q = { im, n, xs: new Float64Array(n), zs: new Float64Array(n), ms: new Float32Array(n * 16), r, r0 }; list.forEach(([x, z, m], i) => { q.xs[i] = x; q.zs[i] = z; q.ms.set(m.elements, i * 16); }); this.insts.push(q); };
  // 每次鏡頭動了重排（cull.js 呼叫 world.updateParked）：insts = nearInst 登記的那一份清單
  world.drawInsts = (insts, cx, cz) => {
    for (const { im, n: N, xs, zs, ms, r, r0 } of insts) {
      const A = im.instanceMatrix.array; let n = 0;
      for (let i = 0; i < N; i++) {
        const dx = Math.abs(xs[i] - cx), dz = Math.abs(zs[i] - cz), o = i * 16;
        if (dx < r && dz < r && (!r0 || dx >= r0 || dz >= r0) && world.seen(xs[i], zs[i], 3.5, ms[o + 13] + 9, ms[o + 13])) { const w = n++ * 16; for (let k = 0; k < 16; k++) A[w + k] = ms[o + k]; }
      }
      im.count = n; im.instanceMatrix.needsUpdate = true;
    }
  };
  world.updateParked = (cx, cz) => world.drawInsts(insts, cx, cz);

  // ------------------------------------------------------------ 地面、河
  const SOUTH = unflat(D.south), NORTH = unflat(D.north);
  const waterPoly = SOUTH.concat(NORTH.slice().reverse());
  const river = world.river = planRiverside(SOUTH); // 河濱步道（欄杆、地磚、碼頭、檔口的位置）
  const inWater = (x, y) => inPoly(waterPoly, x, y);
  // 河面上的平台（碼頭、棧道、水上清真寺的底座）：範圍、表面、臨水的邊都是 tools/build_decks.py 算好的。
  // 河岸的矮牆在平台接上岸的地方要開口；步道的紅磚只鋪到岸邊，平台上是平台自己的木板。
  const DECKS = (D.decks || []).map((d) => {
    const p = unflat(d.p);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
    return { p, h: (d.h || []).map(unflat), x0, x1, y0, y1 };
  });
  const onDeck = (x, y) => DECKS.some((d) => x >= d.x0 && x <= d.x1 && y >= d.y0 && y <= d.y1 && inPoly(d.p, x, y) && !d.h.some((h) => inPoly(h, x, y)));
  world.onDeck = (x, z) => onDeck(x, -z);
  // 兩岸的陸地（第 39 版以後連擴充的地區一起；tools/build_outer.py）：前面幾塊是南岸，最後一塊是北岸
  const LAND = D.land.map(unflat), LX = LAND.flat().map((p) => p[0]), LY = LAND.flat().map((p) => p[1]), XW = Math.min(...LX), XE = Math.max(...LX), YS = Math.min(...LY), YN = Math.max(...LY);
  const FAR = 950, WF = 1400; // WF：水面往南北各鋪多遠

  const T = job.tex, pave = T('paver', MT.paver), yard = T('yard', MT.yard), brick = T('brick', MT.brick), slate = T('slate', MT.slate), octa = T('octa', MT.octagon), rose = T('rose', MT.roseTile), courtT = T('court', MT.courtSlab), greyT = T('greyBrick', MT.greyBrick), crazyT = T('crazy', MT.crazy), waveT = T('wave', MT.waveSetts), hedgeT = T('hedge', MT.hedge), plank = T('planks', MT.planks), asphaltT = T('asphalt', MT.asphalt).map, grassTex = T('grass', MT.grass).map, kerbTex = T('kerb', MT.kerbstone).map;
  const plasterT = T('plaster', MT.plaster), roofT = T('roof', MT.roofTile), shutT = T('shutter', MT.shutter), floorT = T('floor', MT.floorTile), partsT = T('parts', MT.parts);
  const paveTex = pave.map, brickTex = brick.map, asphaltTex = asphaltT;
  for (const t of [paveTex, brickTex, asphaltTex, yard.map, pave.normalMap, brick.normalMap, yard.normalMap, slate.map, slate.normalMap, octa.map, octa.normalMap, rose.map, courtT.map, courtT.normalMap, greyT.map, greyT.normalMap, waveT.map, waveT.normalMap, crazyT.map, crazyT.normalMap]) t.anisotropy = 8;
  // 貼在地面上的圖層（綠地、停車場、人行道、車道、標線）幾乎在同一個高度，交給深度緩衝去分誰在上面，
  // 在真的顯示卡上遠一點就會互相搶、車道被旁邊的人行道或鋪面「吃掉」。所以改成：
  // 底層地面先畫，其他圖層照固定順序一層一層蓋上去（不比深度，但會寫入深度，後面的建築和車才擋得住）。
  //
  // 車走的地面（馬路、露天停車場）比人行道低一階（RY；路緣石的頂跟人行道齊平——使用者 2026-12-27：「這個路墩其實是平的，它之間的磚塊不是凹進去的」）。
  // 底層地面是蓋滿整個岸的一大片，馬路要「挖下去」：用模板緩衝（stencil）做記號，
  // 人行道高度的圖層只畫記號以外的地方，馬路高度的圖層（柏油、標線、路上的人孔蓋和影子）只畫記號裡面。
  // 這樣所有鋪在地上的東西都不用自己去扣掉馬路；馬路邊上那一圈 15 公分高的立面（路緣石、水泥邊）是真的立體的，照一般的方式畫。
  //
  // 第 22 版起地面有高低起伏（js/terrain.js），前面的山坡會擋住後面的地面，所以不能再「不比深度照順序蓋」。畫的順序：
  //   1. 底層地面（k = 0）：照一般的方式畫（寫深度），包含馬路底下那一塊——它就是「人行道高度的整片地面」。
  //      底下另外墊一片平的（y = −0.35，同樣的材質）：地面的三角形沿著地勢的格線切開之後，接縫偶爾會漏一個像素，漏出來的是這一片、看不出來。
  //   2. 記號 A：車走的地面的形狀，鋪在人行道的高度，跟底層比深度（LEQUAL + 往前推一點）：只有「看得到的」那些像素記成 1
  //      （被前面的山坡擋住的馬路不會記到），順便塗上柏油的顏色（馬路的接縫、坡頂那一線漏出來的就是這個顏色）。
  //   3. 記號 B：記成 1 的像素把深度清成最遠（從這個洞看下去是馬路和路緣石的立面，它們比人行道低，要重新比深度）。
  //   4. 人行道高度的圖層（k > 0）：只畫記號以外；跟底層共平面，用 LEQUAL + polygonOffset，k 越大推得越前面；不寫深度
  //      （寫了的話，推前過的深度會把站在地上的東西的腳吃掉一點）。圖層之間誰蓋誰照畫的順序（k）。
  //   5. 馬路高度的圖層（sunk）：只畫記號裡面。柏油（馬路、停車場）是洞裡的「底」，照一般的方式畫、寫深度；
  //      標線、路上的人孔蓋和影子跟第 4 步一樣（LEQUAL + polygonOffset、不寫深度）。
  // 圖層的幾何都先經過 TR.drape()：跨過地勢格線的三角形沿著格線切開、加上地面高度，所以每一層跟底層是同一片斜面。
  const RY = -0.15, MARK_Y = RY + 0.012;
  const WALK_LV = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc }, ROAD_LV = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc };
  world.roadY = RY; world.stencil = { walk: WALK_LV, road: ROAD_LV };
  // 一個「貼在地面上」的材質該有的設定：k = 圖層順序（0 = 底層地面），sunk = 在馬路的高度，
  // solid = 它底下沒有別的地面（洞裡的柏油、河面上的平台）：要寫深度
  const groundState = (m, k, sunk = false, solid = false) => {
    if (sunk) Object.assign(m, ROAD_LV); else if (k > 0) Object.assign(m, WALK_LV);
    if (k > 0 && !(sunk && solid)) {
      m.depthFunc = THREE.LessEqualDepth; m.depthWrite = !!solid;
      m.polygonOffset = true; m.polygonOffsetFactor = solid ? -1 : -1 - k; m.polygonOffsetUnits = solid ? -4 : -4 - 4 * k;
    }
    m.userData.order = k;
    return m;
  };
  world.groundState = groundState;
  // o.sunk = true：馬路高度的圖層；o.solid = true：見上面
  const layer = (map, k, color = 0xffffff, o = {}, amt = 1) => { const { sunk, solid, ...rest } = o; return groundState(MT.weather(mat(color, { map, roughness: 0.95, ...rest }), 'ground', amt * 1.2), k, sunk, solid); };
  const mats = {}, keep = (k, m) => (mats[k] = m);   // 擴充的地區（js/outer.js）用同一套地面材質
  const add = (batch, material, shadow = false) => {
    if (!batch.count) return null;
    if (material.userData.order !== undefined && !batch.noDrape) { const n0 = batch.i.length / 3; TR.drape(batch); (world.drapeLog = world.drapeLog || []).push([material.userData.order, n0, batch.i.length / 3]); } // 地面的圖層：蓋到地勢上
    const m = new THREE.Mesh(batch.build(), material);
    m.receiveShadow = true;
    m.castShadow = shadow;
    if (material.userData.order !== undefined) m.renderOrder = -9 + material.userData.order;
    scene.add(m); statics.push(m);
    return m;
  };

  // Riverside Majestic 前面半地下的通道比人行道低 1.9 公尺：墊底的那一片在這裡挖一個洞（連白牆裡面的店一起）
  const pitHole = (m) => { const at = (L, x) => { let i = 0; while (i < L.length - 2 && L[i + 1][0] < x) i++; return L[i][1] + (L[i + 1][1] - L[i][1]) * (x - L[i][0]) / (L[i + 1][0] - L[i][0]); }, A = m.pit.map((p) => [p[0], p[1]]), B2 = A.map((p) => [p[0], at(m.wall, p[0]) - (p[0] < 292 && p[0] > 264 ? 3.4 : 0.1)]).reverse(); return A.concat(B2); };
  if (live) {
    const south = new Batch(), north = new Batch(), far = new Batch();
    const np = LAND[LAND.length - 1], sps = LAND.slice(0, -1);
    for (const p of sps) south.flat(p, 0, 8);
    north.flat(np, 0, 9);
    const baseS = layer(yard.map, 0, 0xffffff, { normalMap: yard.normalMap, roughness: 0.9 }), baseN = layer(grassTex, 0, 0xdde3c6);
    if (TR.top > 0) for (const [B, m, polys, uvS] of [[south, baseS, sps, 8], [north, baseN, [np], 9]]) {
      // 墊底的那一片：蓋到地勢上之前的原樣、放低一點
      const U = new Batch(); polys.forEach((poly, i) => U.flat(poly, 0, uvS, undefined, B === south && !i && D.maj ? [pitHole(D.maj)] : undefined));
      const g = U.build(), q = g.attributes.position;
      for (let i = 0; i < q.count; i++) q.setY(i, -0.35);
      const under = new THREE.Mesh(g, m);
      under.renderOrder = -9 + 0.1; under.receiveShadow = true; under.frustumCulled = false;
      scene.add(under);
      // 蓋到地勢上：整格都在岸裡面的格子直接用格子鋪（兩個三角形），其餘的照外框切
      const cells = new Set(), n0 = B.i.length / 3; for (const poly of polys) for (const c of TR.interiorCells(poly)) cells.add(c);
      TR.drape(B, { skip: cells }); TR.gridCells(B, cells, uvS);
      B.noDrape = true;
      (world.drapeLog = world.drapeLog || []).push([0, n0, B.i.length / 3]);
    }
    add(south, baseS);
    add(north, baseN);
    // 範圍外的遠地
    const BIG = 5000;
    for (const [x0, y0, x1, y1] of [[-BIG, -BIG, BIG, YS], [-BIG, YN, BIG, BIG], [-BIG, YS, XW, YN], [XE, YS, BIG, YN]]) {
      far.flat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], -0.06, 9);
    }
    add(far, layer(grassTex, 0, 0xf2f0e2));
    // 水面：帶泥色的河水 + 波紋法線，反射天空
    const rip = T('ripple', MT.ripple);
    // 水面往地圖外多伸 1500 公尺（藏在遠地底下）：河的兩頭是遠地的邊緣，比水面高一公尺多、中間沒有牆，
    // 從高處貼著水面看過去，視線會從那個縫底下鑽過去——水面夠長就還是看到水，不會看到天空
    const WW = XE - XW + 3000;
    rip.repeat.set(WW / 13, (WF * 2) / 13);
    world.ripple = rip;
    const waterMat = new THREE.MeshStandardMaterial({ color: 0x6c6e54, roughness: 0.15, metalness: 0.62, normalMap: rip, normalScale: new THREE.Vector2(0.9, 0.9) });
    let wGeo = new THREE.PlaneGeometry(WW, WF * 2);
    if (D.maj) { // 水面鋪在整個地圖底下（−1.25），Riverside Majestic 的半地下通道比它還低：那裡挖一個洞，不然通道裡會積滿河水
      const cx = (XE + XW) / 2, q = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => new THREE.Vector2(x, y)), sh = new THREE.Shape(q(-WW / 2, -WF, WW / 2, WF)); sh.holes.push(new THREE.Path(q(255 - cx, -200, 306 - cx, -164).reverse()));
      wGeo = new THREE.ShapeGeometry(sh); const P = wGeo.attributes.position, U = wGeo.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, P.getX(i) / WW + 0.5, P.getY(i) / (WF * 2) + 0.5);
    }
    world.waterMat = waterMat;
    const water = new THREE.Mesh(wGeo, waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set((XE + XW) / 2, -1.25, 0);
    water.receiveShadow = true;
    scene.add(water);
  }

  // 綠地、停車場
  if (live) {
    const green = new Batch(), lots = new Batch();
    for (const p of D.parks) green.flat(unflat(p.p), 0.012, 9, COL(p.w ? '#c9dcbd' : '#e8f2dc'), (p.h || []).map(unflat)); // p.h：草地中間挖掉的洞（照衛星圖整理的草地才有）
    if (D.lotSurf) { // 露天停車場跟馬路一樣低一階
      const V = D.lotSurf.v, I = D.lotSurf.i;
      for (let i = 0; i < V.length; i += 2) { lots.p.push(V[i], RY, -V[i + 1]); lots.n.push(0, 1, 0); lots.c.push(1, 1, 1); lots.u.push(V[i] / 6, -V[i + 1] / 6); }
      for (let i = 0; i < I.length; i += 3) {
        const a = I[i], b = I[i + 1], c = I[i + 2], up = (V[b * 2] - V[a * 2]) * (V[c * 2 + 1] - V[a * 2 + 1]) - (V[b * 2 + 1] - V[a * 2 + 1]) * (V[c * 2] - V[a * 2]) > 0;
        if (up) lots.i.push(a, b, c); else lots.i.push(a, c, b);
      }
    } else for (const p of D.parking) lots.flat(unflat(p), 0.012, 6);
    add(green, keep('green', layer(grassTex, 1)));
    add(lots, keep('lot', layer(asphaltTex, 1, 0xf2f0ea, { sunk: !!D.lotSurf, solid: !!D.lotSurf })));
    if (D.courts) { // 球場：綠底白線
      const fill = new Batch(), ln = new Batch(), W2 = COL('#eceae2');
      for (const { p, t } of D.courts) {
        const q = p.map(([x, y]) => [x, y]); fill.flat(area2(q) < 0 ? q.slice().reverse() : q, 0.014, 5, COL('#466f63'));
        const w = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]), l = Math.hypot(p[3][0] - p[0][0], p[3][1] - p[0][1]);
        const at = (a, b) => { const u = a / w, v = b / l; return [(p[0][0] * (1 - u) + p[1][0] * u) * (1 - v) + (p[3][0] * (1 - u) + p[2][0] * u) * v, (p[0][1] * (1 - u) + p[1][1] * u) * (1 - v) + (p[3][1] * (1 - u) + p[2][1] * u) * v]; };
        const seg = (a, b, c, d) => { const A = at(a, b), B = at(c, d), L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = -(B[1] - A[1]) / L * 0.04, ny = (B[0] - A[0]) / L * 0.04; ln.quad([A[0] - nx, 0.02, -(A[1] - ny)], [B[0] - nx, 0.02, -(B[1] - ny)], [B[0] + nx, 0.02, -(B[1] + ny)], [A[0] + nx, 0.02, -(A[1] + ny)], null, W2, [0, 1, 0]); };
        const box = (x0, y0, x1, y1) => { seg(x0, y0, x1, y0); seg(x1, y0, x1, y1); seg(x1, y1, x0, y1); seg(x0, y1, x0, y0); };
        const arc = (cx, cy, r, a0, a1) => { for (let k = 0; k < 16; k++) { const f = (m) => a0 + (a1 - a0) * m / 16; seg(cx + Math.cos(f(k)) * r, cy + Math.sin(f(k)) * r, cx + Math.cos(f(k + 1)) * r, cy + Math.sin(f(k + 1)) * r); } };
        box(0.7, 0.7, w - 0.7, l - 0.7); seg(0.7, l / 2, w - 0.7, l / 2);
        if (t === 'basket') { arc(w / 2, l / 2, 1.8, 0, Math.PI * 2); arc(w / 2, 1.9, 5.2, 0, Math.PI); arc(w / 2, l - 1.9, 5.2, -Math.PI, 0); box(w / 2 - 1.8, 0.7, w / 2 + 1.8, 6.4); box(w / 2 - 1.8, l - 6.4, w / 2 + 1.8, l - 0.7); }
        else { for (const v of [0.3, 0.7]) seg(0.7, l * v, w - 0.7, l * v); seg(w / 2, 0.7, w / 2, l * 0.3); seg(w / 2, l * 0.7, w / 2, l - 0.7); }
      }
      for (const [bt, k, w] of [[fill, 1.4, 'ground'], [ln, 2, 'paint']]) add(bt, groundState(MT.weather(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }), w), k));
    }
  }

  // ------------------------------------------------------------ 道路
  await step(0.12, '鋪馬路、人行道…');
  const streetSegs = [], streetGrid = new Map(), SG = 40;
  const roadSegs = [], roadGrid = new Map();
  const marks = new City(); // 路面上的漆（最後才放進場景，因為停車格也畫在這裡）
  const YELLOW = COL('#e8b81a');
  const streetNames = [];
  {
    const road = new Ground(), ped = new Ground(), pier = new Ground(), kerb = new Ground();
    const up = [0, 1, 0];
    // 一包朝上的三角形（資料座標的頂點 v、索引 i）；uv(x, y, 第幾個頂點) 回傳貼圖座標
    function tris(B, v, i, y, uv) {
      if (B.nil) return;
      const k = B.count;
      for (let j = 0; j < v.length; j += 2) { const t = uv(v[j], v[j + 1], j / 2); B.p.push(v[j], y, -v[j + 1]); B.n.push(0, 1, 0); B.c.push(1, 1, 1); B.u.push(t[0], t[1]); }
      for (let j = 0; j < i.length; j += 3) {
        const a = i[j] * 2, b = i[j + 1] * 2, c = i[j + 2] * 2;
        const ar = (v[b] - v[a]) * (v[c + 1] - v[a + 1]) - (v[b + 1] - v[a + 1]) * (v[c] - v[a]);
        if (ar >= 0) B.i.push(k + i[j], k + i[j + 1], k + i[j + 2]); else B.i.push(k + i[j], k + i[j + 2], k + i[j + 1]);
      }
    }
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
    // 車道線：n 線道畫 n − 1 條（雙向道只畫中線）。沿著整條路量距離，轉彎的地方也接得起來；跟別條路交叉的地方不畫。
    // r.dbl = [第幾條, 從幾公尺, 到幾公尺]：那一段是雙白實線
    function laneLines(r, ri) {
      const line = unflat(r.p), n = r.o ? r.l || 2 : 2, pk = r.pk || 0, lw = (r.w - 0.8 - pk) / n, S = [0];   // pk：左邊留給平行停車格的寬度
      for (let i = 1; i < line.length; i++) S.push(S[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
      const total = S[S.length - 1];
      if (total < 6) return;
      const at = (s, off) => { let i = 1; while (i < line.length - 1 && S[i] < s) i++; const a = line[i - 1], b = line[i], L = S[i] - S[i - 1] || 1, t = (s - S[i - 1]) / L, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L; return [a[0] + (b[0] - a[0]) * t + uy * off, a[1] + (b[1] - a[1]) * t - ux * off, ux, uy]; };   // off：往右（順著行車方向）
      const crossed = (p) => { const k = roadGrid.get(key(Math.floor(p[0] / SG), Math.floor(-p[1] / SG))); return !!k && k.some((id) => { const q = roadSegs[id]; if (q[5] === ri || q[4] < 5) return false; const dx = q[2] - q[0], dz = q[3] - q[1], L2 = dx * dx + dz * dz || 1, t = clamp(((p[0] - q[0]) * dx + (-p[1] - q[1]) * dz) / L2, 0, 1); return Math.hypot(p[0] - q[0] - dx * t, -p[1] - q[1] - dz * t) < q[4] / 2 - 0.6 && Math.abs(dx * p[3] + dz * p[2]) / Math.sqrt(L2) > 0.34; }); };
      const bar = (s0, s1, off, w) => { const p = at(s0, off), q = at(s1, off); if (marks.nil || !inReach(p[0], p[1], 60) || Math.abs(p[0]) > HX || Math.abs(p[1]) > HZ || crossed(p) || crossed(q)) return; const c = (o, d) => [o[0] + o[3] * d, MARK_Y, -(o[1] - o[2] * d)]; marks.quad(c(p, w / 2), c(q, w / 2), c(q, -w / 2), c(p, -w / 2), null, null, up); };
      for (let k = 1; k < n; k++) {
        const off = (k - n / 2) * lw + pk / 2, D2 = r.dbl && r.dbl[0] === k ? r.dbl : null;
        for (let s = 3; s + 3 < total; s += 9) if (!D2 || s + 3 < D2[1] || s > D2[2]) bar(s, s + 3, off, 0.16);
        if (D2) for (let s = D2[1]; s < D2[2] - 0.5; s += 3) for (const e of [-0.13, 0.13]) bar(s, Math.min(D2[2], s + 3), off + e, 0.12);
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
      if (!D.surf) strip(road, line, r.w, 0.036, 6);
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
    D.roads.forEach((r, ri) => { if (r.w >= 6 && r.t !== 'service') laneLines(r, ri); });
    // 徒步街（印度街那種整條都是人走的街、Lorong Kai Joo）：店屋面對它的那一面也要開店面
    const malls = [];
    world.mallDist = (x, z) => {
      let best = 1e9;
      for (const m of malls) for (let i = 0; i < m.line.length - 1; i++) {
        const a = m.line[i], b = m.line[i + 1], dx = b[0] - a[0], dz = -(b[1] - a[1]), L2 = dx * dx + dz * dz;
        const t = L2 ? clamp(((x - a[0]) * dx + (z + a[1]) * dz) / L2, 0, 1) : 0;
        best = Math.min(best, Math.hypot(x - a[0] - dx * t, z + a[1] - dz * t) - m.w / 2);
      }
      return best;
    };
    for (const pz of D.plazas || []) ped.flat(unflat(pz.p), 0.024, 3.2); // 整片的徒步區照外框鋪
    for (const r of D.peds) {
      const line = unflat(r.p);
      if (r.t === 'pedestrian') malls.push({ line, w: r.w });
      if (r.a) { indexStreet(r, line); continue; } // 徒步區的中線：鋪面上面已經照外框畫了
      if (line.some((q) => world.keepOut(q[0], -q[1]))) { r.hidden = true; continue; } // 穿過地標範圍的小步道不畫（例如繞著大伯公廟的那一段，位置跟模型對不上）
      if (r.s) tris(ped, r.s.v, r.s.i, 0.024, (x, y) => [x / 3.2, -y / 3.2]); // 靠河的步道：鋪在河面上的部分 build_decks.py 已經切掉了
      else if (!D.pave) strip(ped, line, r.w, 0.024, 3.2);
      indexStreet(r, line);
    }
    if (D.deckSurf) { const U = D.deckSurf.u; tris(pier, D.deckSurf.v, D.deckSurf.i, 0.03, (x, y, k) => [U[k * 2], U[k * 2 + 1]]); }

    // 整片路面（tools/build_roads.py 算的）：所有的路合成一片再切成三角形，路口分岔、匯合的地方也是完整的柏油，轉角是圓弧
    // 一包三角形放進格子，回傳「這一點在不在裡面」
    const triTest = (V, I, from = 0, to = I.length) => {
      const T = [], G = new Map();
      for (let i = from; i < to; i += 3) {
        const a = I[i], b = I[i + 1], c = I[i + 2];
        const t = [V[a * 2], -V[a * 2 + 1], V[b * 2], -V[b * 2 + 1], V[c * 2], -V[c * 2 + 1]];
        const id = T.push(t) - 1;
        const x0 = Math.floor(Math.min(t[0], t[2], t[4]) / SG), x1 = Math.floor(Math.max(t[0], t[2], t[4]) / SG);
        const z0 = Math.floor(Math.min(t[1], t[3], t[5]) / SG), z1 = Math.floor(Math.max(t[1], t[3], t[5]) / SG);
        for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
          const kk = key(cx, cz);
          let arr = G.get(kk);
          if (!arr) G.set(kk, (arr = []));
          arr.push(id);
        }
      }
      return (x, z) => {
        const sl = G.get(key(Math.floor(x / SG), Math.floor(z / SG)));
        if (!sl) return false;
        for (const id of sl) {
          const t = T[id];
          const d1 = (x - t[2]) * (t[1] - t[3]) - (t[0] - t[2]) * (z - t[3]);
          const d2 = (x - t[4]) * (t[3] - t[5]) - (t[2] - t[4]) * (z - t[5]);
          const d3 = (x - t[0]) * (t[5] - t[1]) - (t[4] - t[0]) * (z - t[1]);
          if (!((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0))) return true;
        }
        return false;
      };
    };
    let inSurf = () => false, inLot = () => false; const surfs = [], lotsX = [], out0 = (x, z) => x > HX || x < -HX || z > HZ || z < -HZ;   // 外圍的路面（js/outer.js 加的）
    if (D.surf) {
      const V = D.surf.v, I = D.surf.i, k0 = road.count;
      for (let i = 0; i < V.length; i += 2) { road.p.push(V[i], RY, -V[i + 1]); road.n.push(0, 1, 0); road.c.push(1, 1, 1); road.u.push(V[i] / 6, -V[i + 1] / 6); }
      for (let i = 0; i < I.length; i += 3) {
        const a = I[i], b = I[i + 1], c = I[i + 2];
        const upward = (V[b * 2] - V[a * 2]) * (V[c * 2 + 1] - V[a * 2 + 1]) - (V[b * 2 + 1] - V[a * 2 + 1]) * (V[c * 2] - V[a * 2]) > 0; // 面要朝上
        if (upward) road.i.push(k0 + a, k0 + b, k0 + c); else road.i.push(k0 + a, k0 + c, k0 + b);
      }
      const surf0 = triTest(V, I); inSurf = (x, z) => (out0(x, z) ? surfs.some((f) => f(x, z)) : surf0(x, z));
      // 模板記號：車走的地面的形狀（馬路 + 停車場），鋪在人行道的高度。A：看得到的地方記成 1；B：記成 1 的地方把深度清成最遠
      const hole = new Ground();
      tris(hole, V, I, 0, () => [0, 0]);
      if (D.lotSurf) { tris(hole, D.lotSurf.v, D.lotSurf.i, 0, () => [0, 0]); const lot0 = triTest(D.lotSurf.v, D.lotSurf.i); inLot = (x, z) => (out0(x, z) ? lotsX.some((f) => f(x, z)) : lot0(x, z)); }
      const hmA = new THREE.MeshBasicMaterial({ color: 0x55565a, depthWrite: false, depthFunc: THREE.LessEqualDepth, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
      hmA.userData.order = 0.3; keep('hole', hmA);
      const meshA = add(hole, hmA);
      if (meshA) { meshA.receiveShadow = false; meshA.frustumCulled = false; }
      // B：一片貼滿畫面、放在最遠的平面，只在記號是 1 的像素寫深度
      const hmB = new THREE.ShaderMaterial({
        vertexShader: 'void main() { gl_Position = vec4(position.xy, 1.0, 1.0); }', fragmentShader: 'void main() { gl_FragColor = vec4(0.0); }',
        colorWrite: false, depthFunc: THREE.AlwaysDepth, depthWrite: true, stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc,
      });
      const meshB = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), hmB);
      meshB.renderOrder = -9 + 0.4; meshB.frustumCulled = false;
      scene.add(meshB);
    }
    world.onRoad = inSurf;                                  // 在不在馬路的柏油上（不含停車場）
    world.sunk = (x, z) => inSurf(x, z) || inLot(x, z);     // 在不在車走的地面上（比人行道低一階）
    world.flatLvl = (x, z) => (world.sunk(x, z) ? RY : 0);  // 相對於人行道那一層的高度（0 或 RY）：畫圖層用的幾何用這個，地勢由 TR.drape 加上去
    world.lvl = (x, z) => TR.h(x, z) + (world.sunk(x, z) ? RY + humpAt(x, z) : 0); // 這一點的地面實際高度（不算騎樓、橋、地標的平台）：擺東西用這個

    // 離最近車道邊緣的距離（負的代表在路面上）；skipRoad 可以排除自己那條路
    world.roadDist = (x, z, skipRoad = -1, lanes = false) => { // lanes = true：只看車道本身，不管路邊多鋪出去的柏油（路邊的斜停車格）
      let best = 1e9, all = 1e9;
      const cx0 = Math.floor(x / SG), cz0 = Math.floor(z / SG);
      for (let cx = cx0 - 1; cx <= cx0 + 1; cx++) for (let cz = cz0 - 1; cz <= cz0 + 1; cz++) {
        const sl = roadGrid.get(key(cx, cz));
        if (!sl) continue;
        for (const id of sl) {
          const q = roadSegs[id];
          const dx = q[2] - q[0], dz = q[3] - q[1], L2 = dx * dx + dz * dz;
          const t = L2 ? clamp(((x - q[0]) * dx + (z - q[1]) * dz) / L2, 0, 1) : 0;
          const d = Math.hypot(x - q[0] - dx * t, z - q[1] - dz * t) - q[4] / 2;
          all = Math.min(all, d);
          if (q[5] !== skipRoad) best = Math.min(best, d);
        }
      }
      if (!lanes && best > -0.4 && all > 0.12 && inSurf(x, z)) best = -0.4; // 不在任何一條路的帶狀範圍裡、卻在柏油上：路口補上的部分
      return best;
    };

    // 路緣石（黑白相間）、路邊黃線、紅磚人行道：讓車道跟旁邊的地面分開
    const KH = 0.15, KW = 0.3, WALK = 2.3, LW = 0.14, KTOP = 0.03; // KTOP：路緣石頂的高度（比紅磚 0.028 高一點點，等於齊平）；LW：水泥邊的壓頂寬
    // 鋪面：tools/build_paving.py 把地面切成一塊一塊，一塊只有一種（人行道紅磚、安全島草、窄分隔島水泥）；剩下的是底層的舊水泥地
    const gIsle = new Ground(), cem = new Ground(), gSlate = new Ground(), gRose = new Ground(), gOcta = new Ground(), gCourt = new Ground(), gGrey = new Ground(), gWave = new Ground(), gTint = new Ground();
    if (D.pave) {
      const B = D.pave.brick; tris(ped, B.v, B.i, 0.026, (x, y, k) => { const c = Math.cos(B.a[k]), s = Math.sin(B.a[k]); return [(x * c + y * s) / 3.2, (y * c - x * s) / 3.2]; });
      const DK = D.brickDark && unflat(D.brickDark); if (DK) for (let k = 0; k < ped.p.length / 3; k++) if (inPoly(DK, ped.p[k * 3], -ped.p[k * 3 + 2])) { ped.c[k * 3] *= 0.5; ped.c[k * 3 + 1] *= 0.45; ped.c[k * 3 + 2] *= 0.6; }   // 這一帶的紅磚比較深、偏暗紅（tools/build_map.py 的 BRICK_DARK）
      tris(gIsle, D.pave.green.v, D.pave.green.i, 0.02, (x, y) => [x / 9, y / 9]); tris(cem, D.pave.cement.v, D.pave.cement.i, 0.02, (x, y) => [x / 5, y / 5]);
      gIsle.c.fill(0.93);
      // 跟著路彎的鋪面（t：沿路幾公尺、離中線幾公尺）：浮羅岸的墨綠石板和粉紅地磚、Bukit Mata 的八角磚（收邊那一圈借紅磚的貼圖，磚轉九十度）
      const go = (b, P, f) => { if (P) tris(b, P.v, P.i, 0.026, (x, y, k) => f(P.t[k * 2], P.t[k * 2 + 1])); };
      go(gSlate, D.pave.slate, (s, d) => [s / 4.8, d / 4.8]); go(gRose, D.pave.rose, (s, d) => [s / 1.2, d / 1.2]); go(gOcta, D.pave.octa, (s, d) => [s / 2.8, d / 2.8]); go(ped, D.pave.edge, (s, d) => [d / 3.2, s / 3.2]);
      // 舊法庭：前庭的大石板、東側人行道的深灰小磚（a：轉的角度）、馬路上的波浪石磚
      const turn = (b, P, m) => { if (P) tris(b, P.v, P.i, 0.026, (x, y, k) => { const c = Math.cos(P.a[k]), s = Math.sin(P.a[k]); return [(x * c + y * s) / m, (y * c - x * s) / m]; }); };
      if (D.pave.tint) { const P = D.pave.tint, pal = P.pal.map((h) => COL(h)); tris(gTint, P.v, P.i, 0.022, (x, y, k) => { const m = P.c[k] === 2 ? 0.62 : P.c[k] === 1 ? 1 : 1.35; return [x / m, y / m]; }); P.c.forEach((k, i) => { const q = pal[k]; gTint.c[i * 3] = q.r * 1.32; gTint.c[i * 3 + 1] = q.g * 1.32; gTint.c[i * 3 + 2] = q.b * 1.32; }); } // 北岸的碎石拼花：一種貼圖、顏色在頂點上（tools/north_bank.py）
      turn(gCourt, D.pave.court, 9.6); turn(gGrey, D.pave.grey, 1.6); if (D.pave.wave) { const P = D.pave.wave; tris(gWave, P.v, P.i, 0.03, (x, y, k) => [P.t[k * 2] / 10.24, P.t[k * 2 + 1] / 10.24]); }
    }
    const isles = D.parks.filter((p) => p.i).map((p) => unflat(p.p));
    const isleBox = isles.map((p) => { const xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]; });
    world.addKeepOut((x, z) => isles.some((p, i) => { const b = isleBox[i]; return x >= b[0] && x <= b[1] && -z >= b[2] && -z <= b[3] && inPoly(p, x, -z); }));
    if (!D.pave || !D.kerbs) D.roads.forEach((r, ri) => {   // 舊的地圖檔才需要（鋪面、路緣石都已經算好的就不用一段一段問）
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
            if (!D.pave) { const q = at((t0 + t1) / 2, r.w / 2 + KW + 0.7, 0); if (isles.some((p) => inPoly(p, q[0], -q[2]))) continue; }
            if (!D.pave) ped.quad(at(t0, r.w / 2 + KW, 0.028), at(t1, r.w / 2 + KW, 0.028), at(t1, r.w / 2 + KW + WALK, 0.028), at(t0, r.w / 2 + KW + WALK, 0.028),
              [d0 / 3.2, 0, d1 / 3.2, WALK / 3.2], null, [0, 1, 0]);
            if (D.kerbs || clearOf < 0.45) continue; // 有整理過的路緣石線就用那個（見下面）；舊做法：路口不放路緣和黃線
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
    // 車走的地面的外框（tools/build_roads.py 算的）：有路緣石的（D.kerbs，黑白相間，轉角是圓弧，分隔島和安全島是一整圈）
    // 和沒有路緣石的（D.lips：小巷、便道、停車場邊，素面的水泥邊）加起來是完整的一圈。每條線的方向是「車走的地面在左手邊」。
    // 車走的地面比人行道低一階，所以每條線都是一道立面（從路面 RY 到人行道的高度），上面蓋一條跟人行道齊平的壓頂
    // （路緣石 30 公分寬、水泥邊 14 公分寬，往右手邊＝人行道那一側長出去）。
    // 以前是路緣石自己凸起來 15 公分、兩邊的地面一樣高，看起來人行道的磚像是凹下去的（使用者 2026-12-27 指出來）。
    const kerbSegs = [], kerbGrid = new Map(), lipSegs = [], lipGrid = new Map();
    const kerbTop = new Ground(), lip = new Ground(), lipTop = new Ground();
    const CONC = COL('#a19d92');
    const bayRows = (D.lotRows || []).filter((r) => r.st); // 路邊的斜停車格（st）：那一段路緣石旁邊不畫黃線
    const byBay = (x, y) => bayRows.some(({ a, b }) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy); return t > -0.02 && t < 1.02 && Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < 3; });
    const isleL = (D.isleEdge || []).map(unflat), byIsle = (x, y) => isleL.some((P) => P.some((a, i) => { const b = P[i + 1]; if (!b) return false; const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t) < 1.6; }));   // 分隔島旁邊是白實線，不是黃線
const ptIn = (P, x, y) => { let c = false; if (P) for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const WK = D.whiteKerb && unflat(D.whiteKerb), GK = D.greyKerb && unflat(D.greyKerb), KWHITE = COL('#dedbd2'), KGREY = COL('#a5a298'), BWP = D.bw && D.bw.map(unflat), BWI = (D.bwi || []).map(unflat);   // 舊法庭東側：刷白的路緣石；海唇街店家那一側：素水泥、旁邊不畫黃線
    // 舊法庭前庭跟馬路之間沒有高低差：那一段（D.flush）不做立面，改成一小段鋪著波浪石磚的緩坡
    const FL = D.flush && unflat(D.flush), inFL = (x, y) => ptIn(FL, x, y);
    const WL = [[-492, 65.2], [-481.4, 56.4], [-463.2, 42.4], [-450, 32.8]], wuv = ([x, , z]) => { let s = 0, best = null; for (let i = 0; i < 3; i++) { const a = WL[i], L = Math.hypot(WL[i + 1][0] - a[0], WL[i + 1][1] - a[1]), ux = (WL[i + 1][0] - a[0]) / L, uy = (WL[i + 1][1] - a[1]) / L, t = (x - a[0]) * ux + (-z - a[1]) * uy; if (!best || (t > 0 && i < 3)) best = [(s + t) / 10.24, (-(x - a[0]) * uy + (-z - a[1]) * ux) / 10.24]; s += L; } return best; };   // 跟 build_paving.py 的 along() 同一條線
    const edgeLine = (flat, stone) => {
      const P = unflat(flat), n = P.length;
      if (n < 2) return;
      const closed = Math.hypot(P[0][0] - P[n - 1][0], P[0][1] - P[n - 1][1]) < 0.01;
      // 每個點往外的方向（相鄰兩段的平均，轉角處稍微拉長，壓頂的寬度才不會縮水）
      const N = [];
      for (let i = 0; i < n; i++) {
        const a = P[closed ? (i - 1 + (i === 0 ? n - 1 : 0) + n) % n : Math.max(0, i - 1)], b = P[i], c = P[closed ? (i + 1 === n ? 1 : i + 1) : Math.min(n - 1, i + 1)];
        let x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1];
        const l1 = Math.hypot(x1, y1), l2 = Math.hypot(x2, y2);
        if (l1 < 1e-6) { x1 = x2; y1 = y2; } else { x1 /= l1; y1 /= l1; }
        if (l2 < 1e-6) { x2 = x1; y2 = y1; } else { x2 /= l2; y2 /= l2; }
        let mx = y1 + y2, my = -(x1 + x2);
        const ml = Math.hypot(mx, my);
        if (ml < 1e-6) { mx = y1; my = -x1; } else { mx /= ml; my /= ml; }
        const k = Math.min(1.8, 1 / Math.max(0.3, mx * y1 + my * -x1));
        N.push([mx * k, my * k]);
      }
      const at = (i, off, y) => [P[i][0] + N[i][0] * off, y, -(P[i][1] + N[i][1] * off)];
      const face0 = stone ? kerb : lip, top0 = stone ? kerbTop : lipTop, w = stone ? KW : LW, col0 = stone ? null : CONC, segs = stone ? kerbSegs : lipSegs, grid = stone ? kerbGrid : lipGrid;
      let dist = 0;
      for (let i = 0; i < n - 1; i++) {
        const L = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]);
        if (L < 1e-4) continue;
        const u = [dist / 2, 0, (dist + L) / 2, 1], mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2, gk = stone && ptIn(GK, mx, my), pale = gk || (stone && ptIn(WK, mx, my)), face = pale ? lip : face0, top = pale ? lipTop : top0, col = gk ? KGREY : pale ? KWHITE : col0;
        if (inFL(mx, my)) {
          const r0 = i > 0 && inFL((P[i][0] + P[i - 1][0]) / 2, (P[i][1] + P[i - 1][1]) / 2), r1 = i < n - 2 && inFL((P[i + 1][0] + P[i + 2][0]) / 2, (P[i + 1][1] + P[i + 2][1]) / 2), RW = 1.5, yb = RY + 0.012, q = [at(i + 1, -RW, yb), at(i, -RW, yb), at(i, 0, KTOP + 0.002), at(i + 1, 0, KTOP + 0.002)];
          const uv = q.map(wuv), s0 = gWave.p.length / 3; for (let e = 0; e < 4; e++) { gWave.p.push(...q[e]); gWave.n.push(0, 1, 0); gWave.c.push(1, 1, 1); gWave.u.push(uv[e][0], uv[e][1]); } gWave.i.push(s0, s0 + 1, s0 + 2, s0, s0 + 2, s0 + 3);
          for (const [on, e] of [[r0, i], [r1, i + 1]]) if (!on) { const t = at(e, 0, KTOP), f = at(e, -RW, RY), o = at(e, 0, RY); lipTop.tri(t, f, o, CONC); lipTop.tri(f, t, o, CONC); }   // 兩頭的側面
          dist += L; continue;
        }
        const bw = stone && BWP && BWP.some((f) => ptIn(f, mx, my));
        if (bw) { // 浮羅岸：黑白相間的路緣，一塊 0.75 公尺（外圍的在 js/outer.js，同一種做法）
          const A = (t, off, y) => { const p = at(i, off, y), q = at(i + 1, off, y); return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]; }; let a = 0;
          while (a < L - 1e-3) { const k = Math.floor((dist + a) / 0.75 + 1e-6), b = Math.min(L, (k + 1) * 0.75 - dist), t0 = a / L, t1 = b / L, c = k % 2 ? { r: 1.25, g: 1.24, b: 1.2 } : { r: 0.13, g: 0.13, b: 0.14 }, w4 = [(dist + b) / 2, 0, (dist + a) / 2, 1]; face0.quad(A(t1, 0, RY), A(t0, 0, RY), A(t0, 0, KTOP), A(t1, 0, KTOP), w4, c); top0.quad(A(t1, 0, KTOP), A(t0, 0, KTOP), A(t0, w, KTOP), A(t1, w, KTOP), w4, c, [0, 1, 0]); a = b; }
          if (BWI.some((f) => ptIn(f, mx, my))) marks.quad(at(i + 1, -0.5, MARK_Y), at(i, -0.5, MARK_Y), at(i, -0.34, MARK_Y), at(i + 1, -0.34, MARK_Y), null, { r: 1, g: 1, b: 1 }, [0, 1, 0]);
        } else {
        face.quad(at(i + 1, 0, RY), at(i, 0, RY), at(i, 0, KTOP), at(i + 1, 0, KTOP), [u[2], 0, u[0], 1], col);               // 立面：朝著馬路
        top.quad(at(i + 1, 0, KTOP), at(i, 0, KTOP), at(i, w, KTOP), at(i + 1, w, KTOP), [u[2], 0, u[0], 1], col, [0, 1, 0]); // 壓頂：跟人行道齊平
        if (stone && !gk && !byBay(mx, my)) marks.quad(at(i + 1, -0.34, MARK_Y), at(i, -0.34, MARK_Y), at(i, -0.22, MARK_Y), at(i + 1, -0.22, MARK_Y), null, byIsle(mx, my) ? { r: 1, g: 1, b: 1 } : YELLOW, [0, 1, 0]);
        }
        dist += L;
        // 立面的位置放進格子：車子壓過去、人被擋住時查
        const a = at(i, 0, 0), b = at(i + 1, 0, 0), id = segs.push([a[0], a[2], b[0], b[2]]) - 1;
        const x0 = Math.floor(Math.min(a[0], b[0]) / SG), x1 = Math.floor(Math.max(a[0], b[0]) / SG);
        const z0 = Math.floor(Math.min(a[2], b[2]) / SG), z1 = Math.floor(Math.max(a[2], b[2]) / SG);
        for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
          const kk = key(cx, cz);
          let arr = grid.get(kk);
          if (!arr) grid.set(kk, (arr = []));
          arr.push(id);
        }
      }
    };
    for (const flat of D.kerbs || []) edgeLine(flat, true);
    for (const flat of D.lips || []) edgeLine(flat, false);
    // 從 (x0,z0) 移動到 (x1,z1) 有沒有壓過那一階（路緣石或水泥邊都算：車子壓過去都會顛一下）
    const crosses = (segs, grid, x0, z0, x1, z1) => {
      const cx0 = Math.floor(Math.min(x0, x1) / SG), cx1 = Math.floor(Math.max(x0, x1) / SG), cz0 = Math.floor(Math.min(z0, z1) / SG), cz1 = Math.floor(Math.max(z0, z1) / SG);
      const dx = x1 - x0, dz = z1 - z0;
      for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
        const sl = grid.get(key(cx, cz));
        if (!sl) continue;
        for (const id of sl) {
          const q = segs[id], ex = q[2] - q[0], ez = q[3] - q[1];
          const den = dx * ez - dz * ex;
          if (Math.abs(den) < 1e-9) continue;
          const t = ((q[0] - x0) * ez - (q[1] - z0) * ex) / den, s2 = ((q[0] - x0) * dz - (q[1] - z0) * dx) / den;
          if (t >= 0 && t <= 1 && s2 >= 0 && s2 <= 1) return true;
        }
      }
      return false;
    };
    // 外圍的路、路緣石、路面加進同一套格子（分段做，不會卡）
    const spread = (G, id, x0, x1, z0, z1) => { for (let cx = Math.floor(Math.min(x0, x1) / SG); cx <= Math.floor(Math.max(x0, x1) / SG); cx++) for (let cz = Math.floor(Math.min(z0, z1) / SG); cz <= Math.floor(Math.max(z0, z1) / SG); cz++) { const k = key(cx, cz); let a = G.get(k); if (!a) G.set(k, (a = [])); a.push(id); } };
    world.grow = {
      async roads(list, pause) { for (const r of list) { const L = unflat(r.p); indexStreet(r, L); for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; spread(roadGrid, roadSegs.push([a[0], -a[1], b[0], -b[1], r.w, -2]) - 1, a[0], b[0], -a[1], -b[1]); } await pause(); } },
      async edges(K, stone, pause) { const segs = stone ? kerbSegs : lipSegs, G = stone ? kerbGrid : lipGrid; for (let i = 0; i + 3 < K.length; i += 2) { if (!Number.isNaN(K[i + 2]) && !Number.isNaN(K[i])) spread(G, segs.push([K[i], -K[i + 1], K[i + 2], -K[i + 3]]) - 1, K[i], K[i + 2], -K[i + 1], -K[i + 3]); if (i % 400 === 0) await pause(); } },
      async surface(S, L, pause) { for (const [q, to] of [[S, surfs], [L, lotsX]]) for (let i = 0; i < q.i.length; i += 6000) { to.push(triTest(q.v, q.i, i, Math.min(q.i.length, i + 6000))); await pause(); } },
    };
    world.kerbCross = (x0, z0, x1, z1) => crosses(kerbSegs, kerbGrid, x0, z0, x1, z1) || crosses(lipSegs, lipGrid, x0, z0, x1, z1);
    // 走路的人碰到路緣石：從馬路走上人行道是一階 15 公分高的台階，走不上去，要跳（使用者要求：「需要跳才能夠站上去」）；
    // 從人行道走下馬路不擋。只有黑白的路緣石這樣；素面的水泥邊（小巷、停車場邊）直接跨得上去。
    // 只管走路的人，由 main.js 的 stepFoot 來問；車子是壓過去顛一下（上面的 kerbCross），不看這個。
    const KREACH = 0.23; // 站在馬路上的人，中心離路緣石的立面至少 23 公分（鞋尖剛好不插進去）
    const KN = { d: 0, nx: 0, nz: 0 };
    const nearIn = (segs, grid, x, z, reach) => { // 離最近的那一條線多遠（超過 reach 就回傳 reach），和從線上指向這一點的方向
      let best = reach;
      KN.nx = 0; KN.nz = 0;
      const cx0 = Math.floor((x - reach) / SG), cx1 = Math.floor((x + reach) / SG), cz0 = Math.floor((z - reach) / SG), cz1 = Math.floor((z + reach) / SG);
      for (let cx = cx0; cx <= cx1; cx++) for (let cz = cz0; cz <= cz1; cz++) {
        const sl = grid.get(key(cx, cz));
        if (!sl) continue;
        for (const id of sl) {
          const q = segs[id], ex = q[2] - q[0], ez = q[3] - q[1], L2 = ex * ex + ez * ez;
          const t = L2 ? clamp(((x - q[0]) * ex + (z - q[1]) * ez) / L2, 0, 1) : 0;
          const px = x - q[0] - ex * t, pz = z - q[1] - ez * t, d = Math.hypot(px, pz);
          if (d < best) { best = d; if (d > 1e-6) { KN.nx = px / d; KN.nz = pz / d; } }
        }
      }
      KN.d = best;
      return KN;
    };
    const kerbNear = (x, z, reach) => nearIn(kerbSegs, kerbGrid, x, z, reach);
    world.edgeDist = (x, z, reach) => Math.min(nearIn(kerbSegs, kerbGrid, x, z, reach).d, nearIn(lipSegs, lipGrid, x, z, reach).d); // 離那一階（路緣石或水泥邊）多遠，最多回傳 reach
    world.kerb = { h: KH, reach: KREACH, y: RY }; // y：路緣石底下（馬路）的高度；腳比 y + h 低 3 公分以上就會被擋
    world.kerbDist = (x, z) => kerbNear(x, z, 6).d; // 測試用：離最近的路緣石立面多遠（最多回傳 6）
    // 人從 (x0,z0) 走到 (x1,z1)：不准比原本更靠近路緣石（原本離得夠遠的，最近只能到 KREACH）。
    // 已經在範圍裡的人（剛從上面走下來、跳過來落在旁邊）可以往外走、沿著走，就是不能再往裡擠。
    const KB = { x: 0, z: 0, hit: false };
    world.kerbBlock = (x0, z0, x1, z1) => {
      const lim = kerbNear(x0, z0, KREACH).d;
      KB.hit = false;
      for (let pass = 0; pass < 2; pass++) {
        const k = kerbNear(x1, z1, KREACH);
        if (k.d >= lim - 1e-5 || (k.nx === 0 && k.nz === 0)) break;
        x1 += k.nx * (lim - k.d); z1 += k.nz * (lim - k.d);
        KB.hit = true;
      }
      KB.x = x1; KB.z = z1;
      return KB;
    };
    { const n0 = [kerb.i.length / 3, lip.i.length / 3]; TR.drape(kerb); TR.drape(lip); (world.drapeLog = world.drapeLog || []).push(['kerb', n0[0], kerb.i.length / 3], ['lip', n0[1], lip.i.length / 3]); } // 立面跟著地勢走（它們不是圖層，add 不會自動蓋）
    const km = add(kerb, keep('kerb', MT.weather(new THREE.MeshStandardMaterial({ map: kerbTex, roughness: 0.9 }), 'ground', 0.7)));
    if (km) km.receiveShadow = true;
    add(lip, keep('lip', MT.weather(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }), 'ground', 0.9)));
    add(gIsle, keep('isle', layer(grassTex, 1.2))); add(cem, keep('cem', layer(yard.map, 1.2, 0xe9e6de, { normalMap: yard.normalMap, roughness: 0.9 })));
    add(ped, keep('brick', layer(brickTex, 2, 0xffffff, { vertexColors: true, normalMap: brick.normalMap, roughness: 0.86 })));
    add(gSlate, layer(slate.map, 2, 0xffffff, { normalMap: slate.normalMap, roughness: 0.8 })); add(gRose, layer(rose.map, 2, 0xffffff, { roughness: 0.85 })); add(gOcta, layer(octa.map, 2, 0xffffff, { normalMap: octa.normalMap, roughness: 0.88 }));
    add(gTint, layer(crazyT.map, 2, 0xffffff, { vertexColors: true, normalMap: crazyT.normalMap, roughness: 0.9 })); add(gCourt, layer(courtT.map, 2, 0xffffff, { normalMap: courtT.normalMap, roughness: 0.82 })); add(gGrey, layer(greyT.map, 2, 0xffffff, { normalMap: greyT.normalMap, roughness: 0.88 }));
    add(lipTop, keep('lipTop', layer(null, 2.4, 0xffffff, { vertexColors: true }, 0.75)));
    add(kerbTop, keep('kerbTop', layer(kerbTex, 2.5, 0xffffff, { roughness: 0.9 }, 0.6)));
    add(road, keep('road', layer(asphaltTex, 3, 0xffffff, { sunk: true, solid: true }, 0.9)));
    add(gWave, layer(waveT.map, 3.5, 0xffffff, { sunk: true, normalMap: waveT.normalMap, roughness: 0.85 }, 0.8));
    add(pier, layer(plank.map, 1, 0xffffff, { normalMap: plank.normalMap, roughness: 0.78, solid: true })); // 平台的木板（底下是河，自己要寫深度；比底層地面往前推一點，跟岸邊重疊的那一點點不會搶）
  }

  // ------------------------------------------------------------ 建築
  await step(0.25, '蓋店屋…');
  const atlas = T('atlas', makeFacadeAtlas);
  const wallB = new City(), WB = { quad: (a, b2, c, d, uv, col, k, n) => wallB.quad(a, b2, c, d, uv, col, n) }, roofB = new City(), tileB = new City(); // tileB：鋪瓦的屋頂
  const WHITE = COL('#ffffff');

  // 目前在蓋的這一棟：ref = 整棟的基準高度（樓層線、屋頂照它；平地是 0），sloped = 是不是在斜坡上。
  // 斜坡上的一般建築：整棟的樓層線是連續的（基準是外框上最高的那一點），每一間的牆腳各自落到自己腳下的地面——
  // 低的那一側一樓那一格拉長一點，差得多就多露出幾層（像真的蓋在坡上的樓，下坡那一面看起來比較高）。
  let SITE = { ref: 0, sloped: false };
  const siteOf = (poly, flat) => { if (flat || !TR.top) return { ref: 0, sloped: false, lo: 0 }; const mm = TR.minMax(poly, 2.5); return mm[1] > 0.02 ? { ref: mm[1], sloped: true, lo: mm[0] } : { ref: 0, sloped: false, lo: 0 }; };
  // 把多邊形的每一道牆切成一個個開間，每個開間每層樓貼一格圖集
  function addWalls(poly, o) {
    let bay = o.seed | 0;
    const ref = o.ref ?? SITE.ref, sloped = (o.sloped ?? SITE.sloped) && !o.y0; // y0 有給的（疊在屋頂上的那一圈、水上的樁）不看地面
    const f0 = o.floors[0], f1 = o.floors[1];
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
        const Q = (ya, yb, cell) => wallB.quad([ax, ya, az], [bx, ya, bz], [bx, yb, bz], [ax, yb, az], cellUV(cell), col, nrm);
        let y = (o.y0 || 0) + ref;
        if (sloped) {
          const g = Math.min(TR.h(ax, az), TR.h(bx, bz), TR.h((ax + bx) / 2, (az + bz) / 2), ref); // 這一間腳下最低的地方
          const k = f1 ? Math.max(0, Math.floor((ref - g) / f1.h + 0.35)) : 0, top0 = ref + f0.h - k * (f1 ? f1.h : 0);
          Q(g - 0.6, g, CELL.PLAIN);                                 // 牆腳（埋在土裡，取樣沒取到的低點才看得到）
          Q(g, top0, short ? CELL.PLAIN : f0.cell(id, 0));           // 一樓：從這一間的地面到樓層線
          for (let e = 0; e < k; e++) Q(top0 + e * f1.h, top0 + (e + 1) * f1.h, short ? CELL.PLAIN : f1.cell(id, 1)); // 下坡那一側多露出來的樓層
          y = ref + f0.h;
          for (let fi = 1; fi < o.floors.length; fi++) { const f = o.floors[fi]; Q(y, y + f.h, short ? CELL.PLAIN : f.cell(id, fi)); y += f.h; }
          continue;
        }
        if (o.y0 < 0) { Q(y, ref, CELL.PLAIN); y = ref; }
        o.floors.forEach((f, fi) => {
          const cell = short ? CELL.PLAIN : f.cell(id, fi);
          Q(y, y + f.h, cell);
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
      for (const k of [1, 0.8, 0.55, 0.3]) {
        const cand = insetRoof(poly, o.inset * k);
        const ok = cand && area2(cand) > area2(poly) * 0.12 && cand.every((p) => inPoly(poly, p[0], p[1]));
        if (ok) { inner = { p: cand, rise: o.rise * k }; break; }
      }
    }
    const RB = o.tile ? tileB : roofB;
    if (!inner) { RB.flat(poly, baseY, 2.4, col); return baseY; }
    const outer = o.overhang ? offsetPoly(poly, -o.overhang) : poly;
    const top = baseY + inner.rise, n = poly.length;
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, a = outer[i], b = outer[j], c = inner.p[j], d = inner.p[i];
      const k = RB.count, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      RB.quad([a[0], baseY, -a[1]], [b[0], baseY, -b[1]], [c[0], top, -c[1]], [d[0], top, -d[1]], null, col);
      // 瓦片沿著屋簷排：u 沿簷口、v 沿斜坡往上（公尺 / 2.4）
      [a, b, c, d].forEach((p, q) => {
        const s0 = (p[0] - a[0]) * ux + (p[1] - a[1]) * uy, s1 = Math.abs(-(p[0] - a[0]) * uy + (p[1] - a[1]) * ux);
        RB.u[(k + q) * 2] = s0 / 2.4; RB.u[(k + q) * 2 + 1] = q < 2 ? 0 : Math.hypot(s1, inner.rise) / 2.4;
      });
      // 簷口封板和下緣
      if (o.fascia) for (const [y0, y1, sgn] of [[baseY - 0.16, baseY, 1]]) roofB.quad([a[0], y0, -a[1]], [b[0], y0, -b[1]], [b[0], y1, -b[1]], [a[0], y1, -a[1]], null, o.fascia);
    }
    RB.flat(inner.p.filter((p, i, a) => { const q = a[(i + 1) % a.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.01; }), top, 2.4, o.topColor || col);
    return top;
  }
  // 店屋的屋頂（第 30 版）：一間一間各自的——前面一座山形屋頂，兩間中間一道高出屋面的防火牆，再後面是低一點的後屋。
  // 以前整個街區蓋一頂大屋頂，從高的地方看像一塊大餅，看不出是一間一間的店。lift 由呼叫的人開關
  const ROOFS = [['#a8543a', 1], ['#8f4131', 1], ['#b8694a', 1], ['#74443a', 1], ['#77383a', 0], ['#6d7170', 0], ['#7d807d', 0], ['#a0926f', 0], ['#4a6355', 0], ['#74503d', 0], ['#46586f', 0], ['#3f3d3c', 1], ['#a9a9a3', 0], ['#7f7c74', 0]].map(([c, t]) => [COL(c), t]); // 編號跟 tools/data/bays.json 的 roof 一樣；13 = 平屋頂
  const ROOF_PICK = [0, 1, 2, 2, 3, 3, 3, 5, 5, 5, 5, 6, 6, 6, 6, 6, 7, 7, 11, 12];
  function shopRoofs(b, poly, H, inner, parapet) {
    const n = poly.length, E = [];
    for (let i = 0; i < n; i++) { const a = poly[i], c = poly[(i + 1) % n], L = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1e-6; E.push({ a, L, u: [(c[0] - a[0]) / L, (c[1] - a[1]) / L], n: [-(c[1] - a[1]) / L, (c[0] - a[0]) / L] }); }
    roofB.flat(poly, H - 0.05, 1, COL('#6b675f'));                                                     // 底：後面的天井、平台
    const clip = (P, f) => { const o = []; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], a = f(p), c = f(q); if (a >= 0) o.push(p); if ((a > 0 && c < 0) || (a < 0 && c > 0)) { const t = a / (a - c); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
    const fire = COL('#c9c3b4'), SL = 0.42;
    let units = inner.units, street = inner.street;
    if (!units.length) { // 沒有臨街的一排（夾在巷子裡的公寓）：照最長的那兩邊蓋
      const M = Math.max(...E.map((e) => e.L)); street = E.map((e) => e.L > M * 0.75); units = [];
      E.forEach((e, i) => { if (street[i]) { const m = Math.max(1, Math.round(e.L / 5.6)); for (let j = 0; j < m; j++) units.push({ i, j, x0: e.L * j / m, x1: e.L * (j + 1) / m, tall: false, h: hash(b.id * 31 + i * 97 + j) }); } });
    }
    for (const q of units) {
      const e = E[q.i], W = (x, d) => [e.a[0] + e.u[0] * x + e.n[0] * d, e.a[1] + e.u[1] * x + e.n[1] * d];
      // 往裡面可以蓋多深：碰到對面那條街的房子就各分一半
      let D = 40, half = false;
      for (const x of [q.x0 + 0.4, (q.x0 + q.x1) / 2, q.x1 - 0.4]) {
        const p = W(x, 0.05); let best = 1e9, hit = -1;
        for (let k = 0; k < n; k++) { if (k === q.i || k === (q.i + 1) % n || k === (q.i + n - 1) % n) continue; const g = E[k], den = e.n[0] * g.n[0] + e.n[1] * g.n[1]; if (den > -1e-6) continue; const t = -((p[0] - g.a[0]) * g.n[0] + (p[1] - g.a[1]) * g.n[1]) / den; const s = (p[0] + e.n[0] * t - g.a[0]) * g.u[0] + (p[1] + e.n[1] * t - g.a[1]) * g.u[1]; if (t > 0.3 && s > -0.01 && s < g.L + 0.01 && t < best) { best = t; hit = k; } }
        const h = hit >= 0 && street[hit] && E[hit].n[0] * e.n[0] + E[hit].n[1] * e.n[1] < -0.5, t = h ? best / 2 : best; if (t < D) { D = t; half = h; }
      }
      if (D < 1.5) continue;
      const Z = b.ur?.[q.i]?.[q.j] === 13 ? [[0, 0.02], [D, 0.02]] : half && D <= 8.5 ? [[0, 0], [D, D * SL]] : D <= 11 ? [[0, 0], [D / 2, D / 2 * SL], [D, 0.05]] : (() => { // 深的店屋：前後好幾座山形屋頂接在一起，後面的矮一點
          const m = Math.max(1, Math.round(D / 10)), g = D / m, o = [[0, 0]]; for (let k = 0; k < m; k++) { const pk = k ? g / 2 * SL * (0.55 + ((q.h >>> (k * 3)) & 3) * 0.13) : g / 2 * SL; o.push([g * (k + 0.5), pk], [g * (k + 1), k === m - 1 && !half ? 0.05 : 0.12]); } return o; })();
      const zAt = (d) => { if (d <= 0) return d * SL; for (let k = 1; k < Z.length; k++) if (d <= Z[k][0]) { const [d0, z0] = Z[k - 1], [d1, z1] = Z[k]; return z0 + (z1 - z0) * (d - d0) / (d1 - d0); } return Z[Z.length - 1][1]; };
      const pv = E[(q.i + n - 1) % n], nx = E[(q.i + 1) % n], sp = street[(q.i + n - 1) % n], sn = street[(q.i + 1) % n];
      const cx = (p, r) => p.u[0] * r.u[1] - p.u[1] * r.u[0] > 0.03;       // 凹進去的角（街道往外彎）不用切
      const lim = [[pv, sp, cx(pv, e)], [nx, sn, cx(e, nx)]].filter((g) => g[2]).map(([g, st]) => (P) => { const w = W(P[0], P[1]), dd = (w[0] - g.a[0]) * g.n[0] + (w[1] - g.a[1]) * g.n[1]; return st ? dd - Math.max(0, P[1]) + (P[1] < 0 ? 0.6 : 0) : dd + 0.02; }); // 轉角：兩條街的屋頂在角平分線接起來
      // 最邊上那一間：側牆是斜的話，屋頂跟著側牆斜過去（xa、xb＝離街 d 公尺的地方，左右兩側的牆在哪裡）
      const slant = (g, ok) => { const dn = g.u[0] * e.n[0] + g.u[1] * e.n[1], k = Math.abs(dn) < 0.35 ? 0 : (g.u[0] * e.u[0] + g.u[1] * e.u[1]) / dn; return ok && Math.abs(k) < 1.3 ? k : 0; };
      const ka = slant(pv, q.x0 < 0.01 && !sp && cx(pv, e)), kb = slant(nx, q.x1 > e.L - 0.01 && !sn && cx(e, nx)), xa = (d) => q.x0 + ka * d, xb = (d) => q.x1 + kb * d;
      const own = b.ur?.[q.i]?.[q.j], rf = own >= 0 ? own : ROOF_PICK[(q.h >>> 6) % ROOF_PICK.length], k0 = 0.9 + ((q.h >>> 12) & 7) * 0.025;
      const kn = [parapet ? 0 : -0.55, ...Z.slice(1).map((z) => z[0])];
      for (let k = 0; k < kn.length - 1; k++) {
        if (q.tall && kn[k] < q.dp - 3) continue;                 // 這一間比較高：前面那段是 extra() 加蓋的樓層，屋頂在下面另外畫
        let P = [[xa(kn[k]), kn[k]], [xb(kn[k]), kn[k]], [xb(kn[k + 1]), kn[k + 1]], [xa(kn[k + 1]), kn[k + 1]]];
        for (const f of lim) if (P.length > 2) P = clip(P, f);
        if (P.length < 3) continue;
        const gm = k >> 1, [col, tile] = ROOFS[gm && (q.h >>> (gm + 2)) & 1 ? ROOF_PICK[(q.h >>> (6 + gm * 3)) % ROOF_PICK.length] : rf], RB = tile ? tileB : roofB;
        const back = k & 1 && Z.length > 2, s0 = RB.count, zs = P.map((p) => zAt(p[1])), A = P.map((p, m) => { const w = W(p[0], p[1]); return [w[0], H + zs[m], -w[1]]; });
        const v1 = [A[1][0] - A[0][0], A[1][1] - A[0][1], A[1][2] - A[0][2]], v2 = [A[2][0] - A[0][0], A[2][1] - A[0][1], A[2][2] - A[0][2]], N = [v1[1] * v2[2] - v1[2] * v2[1], v1[2] * v2[0] - v1[0] * v2[2], v1[0] * v2[1] - v1[1] * v2[0]], l = Math.hypot(...N) || 1, sg = N[1] < 0 ? -1 / l : 1 / l, kk = k0 * (back ? 0.93 : 1) * (gm ? 0.9 : 1);
        P.forEach((p, m) => { RB.p.push(...A[m]); RB.n.push(N[0] * sg, N[1] * sg, N[2] * sg); RB.c.push(col.r * kk, col.g * kk, col.b * kk); RB.u.push(p[0] / 2.4, p[1] * 1.085 / 2.4); });
        for (let m = 1; m < P.length - 1; m++) RB.i.push(s0, s0 + m, s0 + m + 1);
        if (k === 0 && !parapet) { const y = H - 0.55 * SL, a = W(q.x0, -0.55), c = W(q.x1, -0.55); roofB.quad([a[0], y - 0.16, -a[1]], [c[0], y - 0.16, -c[1]], [c[0], y, -c[1]], [a[0], y, -a[1]], null, COL('#cfc6b2')); }
      }
      if (q.tall && q.pitch) { // 加蓋的樓層上面：一座山形屋頂，兩側封起來
        const T = H + q.up, dp = q.dp, zt = (d) => 0.05 + (d < dp / 2 ? d : dp - d) * SL, [col, tile] = ROOFS[rf === 13 ? 5 : rf], RB = tile ? tileB : roofB;
        for (const [d0, d1] of [[0.1, dp / 2], [dp / 2, dp + 0.3]]) {
          let P = [[q.x0, d0], [q.x1, d0], [q.x1, d1], [q.x0, d1]]; for (const f of lim) if (P.length > 2) P = clip(P, f); if (P.length < 3) continue;
          const s0 = RB.count, y = 1 / Math.hypot(1, SL), sg = d0 < 1 ? -1 : 1, kk = k0 * (sg > 0 ? 0.93 : 1);
          for (const p of P) { const w = W(p[0], p[1]); RB.p.push(w[0], T + zt(p[1]), -w[1]); RB.n.push(e.n[0] * sg * SL * y, y, -e.n[1] * sg * SL * y); RB.c.push(col.r * kk, col.g * kk, col.b * kk); RB.u.push(p[0] / 2.4, p[1] * 1.085 / 2.4); }
          for (let m = 1; m < P.length - 1; m++) RB.i.push(s0, s0 + m, s0 + m + 1);
        }
        const mate = units.find((r) => r.i === q.i && r.j === q.j + 1 && r.tall && r.pitch && r.up === q.up && r.dp === q.dp);
        for (const x of mate ? [q.x0] : [q.x0, q.x1]) {
          let d1 = dp; for (const f of lim) while (d1 > 0.5 && f([x, d1]) < -0.05) d1 -= 0.5; if (d1 < 0.8) continue;
          const ks = [0.1, dp / 2, dp].filter((d) => d < d1 - 0.05).concat(d1), pt = (o, d, y) => { const w = W(x + o, d); return [w[0], y, -w[1]]; };
          for (let k = 0; k < ks.length - 1; k++) {
            const da = ks[k], dc = ks[k + 1], za = T + zt(da) + 0.28, zc = T + zt(dc) + 0.28;
            roofB.quad(pt(-0.1, dc, T - 0.1), pt(-0.1, da, T - 0.1), pt(-0.1, da, za), pt(-0.1, dc, zc), null, fire); roofB.quad(pt(0.1, da, T - 0.1), pt(0.1, dc, T - 0.1), pt(0.1, dc, zc), pt(0.1, da, za), null, fire);
            roofB.quad(pt(-0.1, da, za), pt(0.1, da, za), pt(0.1, dc, zc), pt(-0.1, dc, zc), null, fire);
          }
        }
      }
      // 防火牆：每一間的左緣一道，最後一間（或右邊那間比較高）再加右緣
      const last = !units.some((r) => r.i === q.i && r.j === q.j + 1 && !r.tall);
      for (const xs of last ? [xa, xb] : [xa]) {
        let d1 = D; for (const f of lim) { if (f([xs(D), D]) < 0) { let lo = 0, hi = D; for (let m = 0; m < 14; m++) { const md = (lo + hi) / 2; if (f([xs(md), md]) < 0) hi = md; else lo = md; } d1 = Math.min(d1, lo); } }
        if (d1 < 0.8) continue;
        const ks = [parapet ? 0.02 : -0.3, ...Z.map((z) => z[0]).filter((d) => d > 0.05 && d < d1 - 0.05), d1], tw = 0.12, up = 0.3;
        for (let k = 0; k < ks.length - 1; k++) {
          if (q.tall && ks[k] < q.dp - 3) continue;
          const da = ks[k], dc = ks[k + 1], za = H + zAt(da) + up, zc = H + zAt(dc) + up, pt = (o, d, y) => { const w = W(xs(d) + o, d); return [w[0], y, -w[1]]; }, y0 = H - 0.12;
          roofB.quad(pt(-tw, dc, y0), pt(-tw, da, y0), pt(-tw, da, za), pt(-tw, dc, zc), null, fire); roofB.quad(pt(tw, da, y0), pt(tw, dc, y0), pt(tw, dc, zc), pt(tw, da, za), null, fire);
          if (da < 12) roofB.quad(pt(-tw, da, za), pt(tw, da, za), pt(tw, dc, zc), pt(-tw, dc, zc), null, fire);
          if (k === 0) roofB.quad(pt(-tw, da, y0), pt(tw, da, y0), pt(tw, da, za), pt(-tw, da, za), null, fire);
          if (k === ks.length - 2) roofB.quad(pt(tw, dc, y0), pt(-tw, dc, y0), pt(-tw, dc, zc), pt(tw, dc, zc), null, fire);
        }
      }
      if (!half) { const a = W(xa(D), D), c = W(xb(D), D), y = H + zAt(D); if (y > H + 0.1) roofB.quad([c[0], H - 0.1, -c[1]], [a[0], H - 0.1, -a[1]], [a[0], y, -a[1]], [c[0], y, -c[1]], null, COL('#a9a396')); }
    }
  }
  world.addWalls = addWalls;
  world.addRoof = addRoof;

  const floorsOf = (n, gh, fh, gcell, fcell) => {
    const f = [{ h: gh, cell: gcell }];
    for (let i = 1; i < n; i++) f.push({ h: fh, cell: fcell });
    return f;
  };
  // 隔壁是不是貼著另一棟樓（共用牆）
  const boxes = D.buildings.map((b) => { const p = unflat(b.p), xs = p.map((q) => q[0]), ys = p.map((q) => q[1]); return { b, p, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) }; });
  const isParty = (x, y, self) => boxes.some((q) => q.b !== self && q.b.k !== 'roof' && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1 && inPoly(q.p, x, y));
  const shops = createShophouses(world, { isParty, inPoly, realBy });
  if (job.near) { const all = shops.fine.get; shops.fine.get = function (x, z, n) { return inReach(x, -z, -20) ? all.call(this, x, z, n) : NO_BATCH; }; }   // 只在近處畫的小零件：遠的先不做
  const BIG = (() => { try { const g = new OffscreenCanvas(1, 1).getContext('webgl2'), m = g.getParameter(g.MAX_TEXTURE_SIZE); g.getExtension('WEBGL_lose_context')?.loseContext(); return m >= 8192; } catch { return false; } })();   // 招牌的大圖：顯示卡放得下就高一點（第 52 版），放不下的舊手機每塊牌子縮一成
  const lmk = createLandmarks(world, live ? { core: NO_CHUNK, fine: NO_CHUNK } : { core: shops.core, fine: shops.fine, atlasH: job.near ? 2560 : BIG ? 5632 : 4096, atlasK: job.near || BIG ? 1 : 0.84 }); // 照真實外觀蓋的地標（js/heritage.js）
  const ALWAYS = new Set(['dun', 'ibu-pertiwi', 'dun-front']);   // 河對面的州議會、大旗桿：一開始就看得到，不管多遠都先蓋真的
  const prop = lmk.prop; lmk.prop = (k, x, y, o) => (live ? STEP_ON.has(k) : ALWAYS.has(k) || inReach(x, y)) && prop(k, x, y, o);
  const props = () => {
  if (geo) for (const pz of D.plazas || []) if (unflat(pz.p).some((q) => inReach(q[0], q[1]))) lmk.cover(pz);
  for (const p of D.pois) if (p.k === 'cat' || p.k === 'memorial') lmk.prop(p.k === 'memorial' ? 'memorial' : p.col ? 'cat-column' : 'cat-family', p.x, p.y);
  lmk.prop('astana-landing', -424.5, 345.6);
  world.D = D; lmk.prop('abell-street', 549.7, -365.1, { to: [549.7, -300], exact: true });
  lmk.prop('bukit-mata', -88, -270, { to: [-88, -100], exact: true });
  lmk.prop('bazaar-median', -342, -44, { to: [-342, 100], exact: true }); lmk.prop('court-yard', -460, 20, { to: [-460, 100], exact: true }); if (D.tar) lmk.prop('tar-street', 330, -190, { to: [330, 0], exact: true });
  lmk.prop('plaza-front', 458, -219, { to: [452, -235], exact: true });
  lmk.prop('tj-lane', 436, -285, { to: [436, -100], exact: true });
  if (D.maj) lmk.prop('majestic-front', 250, -158, { to: [250, -100], exact: true });
  if (D.ibu) { lmk.prop('ibu-pertiwi', D.ibu.flag[0], D.ibu.flag[1], { to: [D.ibu.ax[2][0], D.ibu.ax[2][1]], exact: true }); lmk.prop('dun-front', -258, 168, { to: [-300, 130], exact: true }); } // 大旗桿的廣場、州議會前面的河岸
  lmk.prop('wawasan', -262, -238, { to: [-262, -100], exact: true });
  for (const q of river.props) lmk.prop(q.k, q.x, q.y, { to: q.to, exact: true }); // 河濱的檔口、碼頭亭、白塔…（位置在 js/riverside.js）
  if (D.special.dun) { const d = D.special.dun; world.dunBuilt = lmk.prop('dun', d.x, d.y, d.f && { to: [d.x + d.f[0] * 100, d.y + d.f[1] * 100], exact: true }); } // 州議會：第 22 版起是地標等級的模型（js/lm/dun.js），landmarks.js 裡舊的那一個不蓋了 // 貓柱。地標要在材質（招牌圖集）做出來之前全部蓋完，所以放在這裡
  };
  if (geo) props();
  // live：走得上去的那幾個地標跑一次，只收高度（幾何、碰撞都不收）
  const stepOn = (more) => { const { addSeg: a, addCircle: b, addArcade: c } = world, nop = () => {}; Object.assign(world, { addSeg: nop, addCircle: nop, addArcade: nop }); try { if (more) for (const q of more) q.kind ? prop(q.kind, q.x, q.y, q.face) : lmk.build(D.buildings.find((v) => v.id === q.id), unflat(D.buildings.find((v) => v.id === q.id).p)); else { props(); for (const q of D.buildings) if (lmk.stepOn(q)) lmk.build(q, unflat(q.p)); } } finally { Object.assign(world, { addSeg: a, addCircle: b, addArcade: c }); } };
  if (live) { world.D = D; world.dunBuilt = !!D.special.dun; if (D.ibu) world.flagPole = flagSpot(world); }
  // 河邊的涼亭：瓦頂、木天花板、樑和方柱
  function shelter(poly, H, rf) {
    const cen = centroid(poly), B = shops.core.get(cen[0], -cen[1], 'trim'), cream = COL('#d9d0bd'), wood = COL('#8a6246'), n = poly.length;
    addRoof(poly, H + 0.1, { inset: 2.4, rise: rf ? 0.7 : 1.5, overhang: 0.7, tile: !rf, fascia: COL('#e6dfcf'), color: rf ? ROOFS[rf][0] : COL('#a8543a') });
    const O = offsetPoly(poly, -0.66), q = (p, y) => [p[0], y, -p[1]];
    if (n === 4) B.quad(q(O[0], H), q(O[3], H), q(O[2], H), q(O[1], H), [0, 0, 4, 4], wood, [0.5, 0.5, 0.5, 0.5]);
    const bar = (a, b, y0, y1, hw, col) => {
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
      new Frame(a[0], -a[1], ux, -uy, uy, ux).box(B, 0, L, y0, y1, -hw, hw, col, 'fbd');
    };
    for (let i = 0; i < n; i++) {
      const a = poly[i], b = poly[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 6.5));
      bar(a, b, H - 0.36, H, 0.12, cream);
      for (let k = 0; k < m; k++) posts.push([a[0] + (b[0] - a[0]) * k / m, -(a[1] + (b[1] - a[1]) * k / m)]);
    }
    if (n === 4) for (let k = 1; k < 14; k++) { const t = k / 14, l = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; bar(l(poly[0], poly[1]), l(poly[3], poly[2]), H - 0.16, H, 0.05, wood); }
    for (const [x, z] of posts.slice(shelter.n || 0)) {
      const F = new Frame(x, z, 1, 0, 0, 1);
      F.box(B, -0.17, 0.17, 0.5, H - 0.3, -0.17, 0.17, cream, 'fblr'); F.box(B, -0.25, 0.25, 0, 0.5, -0.25, 0.25, COL('#a89a86'), 'fblrt'); F.box(B, -0.24, 0.24, H - 0.55, H - 0.36, -0.24, 0.24, cream, 'fblrd');
      addCircle(x, z, 0.26);
    }
    shelter.n = posts.length;
  }
  const domes = [], posts = [];
  // 擋得住視線的房子（cull.js）：外框往內縮 d 公尺（縮掉騎樓），縮壞了就不用
  const blockView = (poly, top, d) => {
    if (top < 3) return;
    const q = offsetPoly(poly, d), A = Math.abs(area2(poly)), a = Math.abs(area2(q));
    if (a > A * 0.25 && a < A && area2(q) * area2(poly) > 0 && q.every((p) => inPoly(poly, p[0], p[1]))) cull.block(q, top);
  };
  // 還沒輪到的店屋和地標（job.near 圈外的）：外框拉高、貼樓上的窗、蓋個屋頂當替身，碰撞照外框。其他的建築本來就便宜，直接蓋真的
  const standIn = (b, poly, c) => {
    const mark = lmk.has(b); if (!mark && b.k !== 'shophouse') return false;
    if (b.k === 'roof') return true;                                                       // 開放的涼亭、棚子：先不畫
    const wet = inWater(c[0], c[1]), lv = Math.max(1, b.lv || 1), su = [CELL.SU1, CELL.SU2, CELL.SU3, CELL.SU4], top = mark ? (lmk.solid(b) || [0])[0] : 0, H = mark ? Math.max(top, 4.6 + (lv - 1) * 3.6) : GH + (lv - 1) * FH;
    SITE = siteOf(poly, wet); lift.begin(); lift.touch(roofB); lift.touch(tileB);
    if (mark) { const n = Math.max(1, Math.round(H / 4)); addWalls(poly, { seed: b.id, bayW: 6, floors: floorsOf(n, H / n, H / n, () => CELL.HU, () => CELL.HU), y0: wet ? -1.4 : 0, tint: () => PAL.shop[5] }); roofB.flat(poly, H, 1, COL('#9a978f')); }
    else { addWalls(poly, { seed: b.id, bayW: 5.4, floors: floorsOf(lv, GH, FH, () => CELL.SBK, (i, f) => su[hash(i * 3 + f) % 4]), y0: wet ? -1.4 : 0, tint: (i) => PAL.shop[hash(i >> 1) % PAL.shop.length] }); addRoof(poly, H, { inset: 5, rise: 2.4, overhang: 0.7, tile: true, color: PAL.shopRoof[b.id % PAL.shopRoof.length], topColor: COL('#a07a68') }); }
    lift.end(SITE.ref); if (!wet) wallPoly(poly);
    return true;
  };
  let nb = 0;
  if (geo) for (const b of D.buildings) {
    if (++nb % 60 === 0) await step(0.25 + 0.35 * nb / D.buildings.length);
    const poly = unflat(b.p), id = b.id, c = centroid(poly);
    if (job.near && !poly.some((q) => inReach(q[0], q[1])) && standIn(b, poly, c)) continue;
    if (lmk.build(b, poly)) { const t = lmk.solid(b); if (t) { const g = TR.top > 0 ? TR.minMax(poly, 2)[0] : 0; if (t[0]) blockView(poly, g + t[0], t[1]); if (t[2]) cull.block(t[2], g + t[3]); } continue; } // 地標：外觀和碰撞都由它自己負責
    const overWater = inWater(c[0], c[1]);
    const y0 = overWater ? -1.4 : 0;
    let H = 0;
    if (b.k === 'shophouse') {
      const plan = shops.plan(b); // 沿街抄過樓層的：整棟照最矮的那幾間蓋，高的間另外往上加
      H = GH + (plan.lv - 1) * FH;
      const parapet = plan.tall || hash(id) % 5 < 2;
      const inner = shops.building(poly, b, { y0, parapet, cellUV, wallB: () => WB });
      // 屋頂：照平地蓋，蓋完抬到這一棟的基準高度（斜坡上是最高那一間的地板）
      lift.begin(); lift.touch(roofB); lift.touch(tileB);
shopRoofs(b, poly, H, inner, parapet);
      lift.end(inner.ref || 0);
      if (!overWater) wallPoly(inner);
      blockView(poly, H + (inner.ref || 0), 3.4);
      continue;
    }
    SITE = siteOf(poly, overWater);
    lift.begin(); lift.touch(roofB); lift.touch(tileB); // 屋頂、棚子的柱子：照平地蓋，蓋完整批抬到 SITE.ref（牆是 addWalls 自己照地面處理）
    if (b.k === 'modern') {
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
      addRoof(poly, H, { inset: 3.4, rise: 2.4, overhang: 0.6, tile: true, color: COL('#8a5a45'), topColor: COL('#7a5142') });
    } else if (b.k === 'hall') { // 不是店屋的獨棟（教堂、學校、老房子；tools/build_bays.py 的 HALL）：素牆、一座大屋頂
      H = 4.0 + (b.lv - 1) * 3.5;
      const tint = COL(b.wall || '#ece8dc'), rc = ROOFS[b.rf ?? 5];
      addWalls(poly, { seed: id, bayW: 4.4, floors: floorsOf(b.lv, 4.0, 3.5, () => (b.rf === 13 ? CELL.MG : CELL.HU), () => (b.rf === 13 ? CELL.MF1 : CELL.HU)).concat(b.rf === 13 ? [{ h: 0.9, cell: () => CELL.PLAIN }] : []), y0, tint: () => tint });
      if (b.rf === 13) { roofB.flat(poly, H, 1, COL('#8e8b84')); H += 0.9; }
      else addRoof(poly, H, { inset: Math.min(7, Math.sqrt(area2(poly)) * 0.22), rise: Math.min(3.2, Math.sqrt(area2(poly)) * 0.11), overhang: 0.7, tile: !!rc[1], color: rc[0], topColor: rc[0] });
    } else if (b.k === 'temple') {
      H = 5.6;
      addWalls(poly, { seed: id, bayW: 5, floors: [{ h: H, cell: () => CELL.TW }], y0, tint: () => COL('#c8362b') });
      const t1 = addRoof(poly, H, { inset: 3, rise: 2.2, overhang: 1.1, tile: true, color: COL('#3f9a63') });
      const up = offsetPoly(poly, 3.4);
      if (area2(up) > 20 && up.every((p) => inPoly(poly, p[0], p[1]))) {
        addWalls(up, { seed: id, bayW: 40, floors: [{ h: 1.6, cell: () => CELL.PLAIN }], y0: t1, tint: () => COL('#c8362b') });
        addRoof(up, t1 + 1.6, { inset: 2.2, rise: 2, overhang: 0.9, tile: true, color: COL('#3f9a63'), topColor: COL('#e0a11b') });
      }
    } else if (b.k === 'mosque') {
      H = 8.4;
      addWalls(poly, { seed: id, bayW: 4.6, floors: [{ h: 4.6, cell: () => CELL.HG }, { h: 3.8, cell: () => CELL.HU }], y0, tint: () => COL('#f6f4ee') });
      roofB.flat(poly, H, 1, COL('#dfe3e0'));
      if (area2(poly) > 300) domes.push([c[0], H + SITE.ref, -c[1], Math.min(11, Math.sqrt(area2(poly)) * 0.2)]);
    } else if (b.k === 'parking') {
      H = b.lv * 3.2;
      addWalls(poly, { seed: id, bayW: 7, floors: floorsOf(b.lv, 3.2, 3.2, () => CELL.PF, () => CELL.PF), y0, tint: () => COL('#d5d0c6') });
      roofB.flat(poly, H, 1, COL('#9a9d9f'));
    } else if (b.k === 'roof') {
      // 開放式的棚子：只有柱子和屋頂
      H = 4.4;
      shelter(poly, H, b.rf);
    } else {
      H = 3.3;
      addWalls(poly, { seed: id, bayW: 6, floors: [{ h: H, cell: () => CELL.PLAIN }], y0, tint: () => COL('#e6dfd0') });
      addRoof(poly, H, { inset: 1.2, rise: 0.8, overhang: 0.3, tile: true, color: COL('#a8543a') });
    }
    lift.end(SITE.ref, SITE.sloped ? SITE.ref - SITE.lo + 0.3 : 0); // 第二個數：貼地的東西（棚子的柱腳）往下伸到最低的地方
    if (b.k !== 'roof' && !overWater) wallPoly(poly);
    if (b.k === 'modern' || b.k === 'heritage' || b.k === 'temple' || (b.k === 'hall' && b.lv > 1)) blockView(poly, H + SITE.ref - 1.2, 0.5);
  }

  // 甘榜屋（北岸）：高腳屋、鋅板屋頂。坡上的屋子：地板在腳下最高的那一點，牆腳各自落地
  if (geo) for (const [x, y, rot, w, d, ci] of D.houses) {
    const c = Math.cos(rot), s = Math.sin(rot);
    const corner = (lx, ly) => [x + c * lx - s * ly, y + s * lx + c * ly];
    const poly = [corner(-w / 2, -d / 2), corner(w / 2, -d / 2), corner(w / 2, d / 2), corner(-w / 2, d / 2)];
    const id = hash(Math.round(x * 10) + Math.round(y * 10) * 977) % 100000, wall = PAL.kampungWall[ci], zinc = PAL.zinc[(ci + id) % PAL.zinc.length];
    const H = 4.1;
    SITE = siteOf(poly, false);
    addWalls(poly, { seed: id, bayW: 4.2, floors: [{ h: H, cell: () => CELL.KW }], tint: () => wall });
    // 兩面坡的屋頂，屋脊沿著長邊
    const along = w >= d;
    const e = 0.6, hw = w / 2 + e, hd = d / 2 + e, rise = 1.9;
    const P = (lx, ly, yy) => { const q = corner(lx, ly); return [q[0], yy + SITE.ref, -q[1]]; };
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
  SITE = { ref: 0, sloped: false };

  // ------------------------------------------------------------ 河岸、橋、地圖邊界
  await step(0.62, '種樹、擺車子…');
  const bridge = createBridge(D, TR); // 達魯哈納橋：踩得到的地面在 js/bridge.js
  world.bridge = bridge;
  world.addKeepOut(bridge.keepOut);

  const railRuns = { cast: [], bars: [] }; // 步道以外要換成真欄杆的岸邊和平台邊：一條一條的折線（riverside.js 畫）
  if (geo) {
    const kerb = new Batch(), stone = COL('#bdb6a6'), dark = COL('#8f897c'), curb = COL('#a5a098');
    // 河岸切成小段；橋下那一段留缺口
    for (const [bank, side] of [[SOUTH, 1], [NORTH, -1]]) {
      for (let i = 0; i < bank.length - 1; i++) {
        const a = bank[i], b = bank[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.01) continue;
        const n = Math.max(1, Math.ceil(L / 2.5));
        // 往陸地那一側的法線
        const nx = (-(b[1] - a[1]) / L) * side * -1, ny = ((b[0] - a[0]) / L) * side * -1;
        for (let j = 0; j < n; j++) {
          const p = [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n];
          const q = [a[0] + ((b[0] - a[0]) * (j + 1)) / n, a[1] + ((b[1] - a[1]) * (j + 1)) / n];
          const mx = (p[0] + q[0]) / 2, mz = -(p[1] + q[1]) / 2;
          if (Math.abs(mx) > HX || Math.abs(mz) > HZ) continue;   // 外面的河岸在 js/outer.js
          if (side === 1 && river.covers(mx, -mz)) continue; // 河濱步道這一段有自己的欄杆和岸壁
          // 平台接上岸的地方也要開口。這一小段有任何一點在平台上，就再切成 50 公分一格，只留不在平台上的
          const wet = (pt) => !onDeck(pt[0] - nx * 0.25, pt[1] - ny * 0.25) && !bridge.landIn(pt[0] - nx * 0.25, -(pt[1] - ny * 0.25)); // 往水那一側探 25 公分：是水就要有牆（橋的落地平台也不要有）
          const fine = wet(p) && wet(q) && wet([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]) ? 1 : Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.5));
          for (let f = 0; f < fine; f++) {
            const p2 = [p[0] + ((q[0] - p[0]) * f) / fine, p[1] + ((q[1] - p[1]) * f) / fine], q2 = [p[0] + ((q[0] - p[0]) * (f + 1)) / fine, p[1] + ((q[1] - p[1]) * (f + 1)) / fine];
            if (fine > 1 && !wet([(p2[0] + q2[0]) / 2, (p2[1] + q2[1]) / 2])) continue;
            const kind = side === 1 && river.zone(mx, -mz);
            if (kind) { // 真的欄杆：離邊 35 公分，底下一條平的水泥收邊
              const a2 = [p2[0] + nx * 0.35, p2[1] + ny * 0.35, 0], b2 = [q2[0] + nx * 0.35, q2[1] + ny * 0.35, 0], R0 = railRuns[kind], r = R0[R0.length - 1], e = r && r[r.length - 1], W = (pt, o, yy) => [pt[0] + nx * o, yy, -(pt[1] + ny * o)];
              addSeg(a2[0], -a2[1], b2[0], -b2[1], false, -9, 1.6);
              if (e && Math.hypot(e[0] - a2[0], e[1] - a2[1]) < 0.4) { const f = r[r.length - 2]; if (f && Math.abs((e[0] - f[0]) * (b2[1] - e[1]) - (e[1] - f[1]) * (b2[0] - e[0])) < 0.02 * Math.hypot(e[0] - f[0], e[1] - f[1]) * Math.hypot(b2[0] - e[0], b2[1] - e[1]) || Math.hypot(b2[0] - e[0], b2[1] - e[1]) < 0.6) r[r.length - 1] = b2; else r.push(b2); } else R0.push([a2, b2]);
              kerb.quad(W(p2, 0, 0.03), W(q2, 0, 0.03), W(q2, 0.8, 0.03), W(p2, 0.8, 0.03), null, curb, [0, 1, 0]); kerb.quad(W(p2, 0.8, -0.1), W(q2, 0.8, -0.1), W(q2, 0.8, 0.03), W(p2, 0.8, 0.03), null, curb); kerb.quad(W(q2, 0, -1.6), W(p2, 0, -1.6), W(p2, 0, 0.03), W(q2, 0, 0.03), null, dark);
              continue;
            }
            addSeg(p2[0], -p2[1], q2[0], -q2[1], false, -9, 1.6); // 河岸只擋地面上的人，橋上的人不受影響
            const lp = [p2[0] + nx * 0.5, p2[1] + ny * 0.5], lq = [q2[0] + nx * 0.5, q2[1] + ny * 0.5];
            const V = (pt, yy) => [pt[0], yy, -pt[1]];
            kerb.quad(V(p2, 0.42), V(q2, 0.42), V(lq, 0.42), V(lp, 0.42), null, stone);
            kerb.quad(V(lp, 0), V(lq, 0), V(lq, 0.42), V(lp, 0.42), null, stone);
            kerb.quad(V(q2, -1.6), V(p2, -1.6), V(p2, 0.42), V(q2, 0.42), null, dark);
          }
        }
      }
    }
    const m = add(kerb, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
    if (m) m.castShadow = false;
  }
  world.addKeepOut((x, z, r = 0) => river.inside(x, -z, r) || river.clash(x, -z, r)); // 之後才放的路燈、護柱、街道小物不要長在步道上
  // 平台臨水的邊：一圈橫樑、底下的樁、欄杆；人和車走不出去
  if (geo && D.deckEdges && D.deckEdges.length) {
    const B = new Batch(), beam = COL('#5b4634'), pile = COL('#4a3d31'), railC = COL('#e9e5d8'), postC = COL('#d5d0c2');
    const TOP = 0.03, RAIL = 1.02, INSET = 0.1;
    // 一根直立的方柱（四個面＋頂）：中心 (x, y)、半寬 r、從 y0 到 y1
    const column = (x, y, r, y0, y1, col) => {
      const c = [[x - r, y - r], [x + r, y - r], [x + r, y + r], [x - r, y + r]];
      for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; B.quad([b[0], y0, -b[1]], [a[0], y0, -a[1]], [a[0], y1, -a[1]], [b[0], y1, -b[1]], null, col); }
      B.quad([c[0][0], y1, -c[0][1]], [c[1][0], y1, -c[1][1]], [c[2][0], y1, -c[2][1]], [c[3][0], y1, -c[3][1]], null, col);
    };
    for (const e of D.deckEdges) {
      const line = unflat(e);
      let run = 0, nextPost = 0, nextPile = 1.5;
      const real = river.zone(line[0][0], line[0][1]), rr = []; // 真的欄杆那兩段的平台：同一款欄杆
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 0.02) continue;
        const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
        let nx = -ty, ny = tx; // 往平台裡面
        if (!onDeck((a[0] + b[0]) / 2 + nx * 0.3, (a[1] + b[1]) / 2 + ny * 0.3)) { nx = -nx; ny = -ny; }
        addSeg(a[0], -a[1], b[0], -b[1], false, -9, 1.6);
        const out = [-nx, 0, ny]; // 朝水那一面的法線（世界座標）
        // 橫樑：平台面往下 40 公分
        B.quad([a[0], -0.38, -a[1]], [b[0], -0.38, -b[1]], [b[0], TOP, -b[1]], [a[0], TOP, -a[1]], null, beam, out);
        // 欄杆：上面一根扁的扶手，中間一根細的
        if (real) { if (!rr.length) rr.push([a[0] + nx * 0.12, a[1] + ny * 0.12, TOP]); rr.push([b[0] + nx * 0.12, b[1] + ny * 0.12, TOP]); }
        const ra = [a[0] + nx * INSET, a[1] + ny * INSET], rb = [b[0] + nx * INSET, b[1] + ny * INSET];
        const ia = [ra[0] + nx * 0.07, ra[1] + ny * 0.07], ib = [rb[0] + nx * 0.07, rb[1] + ny * 0.07];
        if (!real) {
        B.quad([ra[0], RAIL, -ra[1]], [rb[0], RAIL, -rb[1]], [ib[0], RAIL, -ib[1]], [ia[0], RAIL, -ia[1]], null, railC, [0, 1, 0]);
        B.quad([ra[0], RAIL - 0.07, -ra[1]], [rb[0], RAIL - 0.07, -rb[1]], [rb[0], RAIL, -rb[1]], [ra[0], RAIL, -ra[1]], null, railC, out);
        B.quad([ia[0], RAIL - 0.07, -ia[1]], [ib[0], RAIL - 0.07, -ib[1]], [ib[0], RAIL, -ib[1]], [ia[0], RAIL, -ia[1]], null, railC, [nx, 0, -ny]);
        B.quad([ra[0] + nx * 0.035, 0.5, -(ra[1] + ny * 0.035)], [rb[0] + nx * 0.035, 0.5, -(rb[1] + ny * 0.035)], [rb[0] + nx * 0.035, 0.55, -(rb[1] + ny * 0.035)], [ra[0] + nx * 0.035, 0.55, -(ra[1] + ny * 0.035)], null, railC, out);
        }
        // 立柱每 2.4 公尺一根、樁每 5 公尺一根（沿著整條邊量，轉角不會擠在一起）
        while (!real && nextPost <= run + L) { const t = nextPost - run; column(a[0] + tx * t + nx * (INSET + 0.035), a[1] + ty * t + ny * (INSET + 0.035), 0.04, TOP, RAIL - 0.01, postC); nextPost += 2.4; }
        while (nextPile <= run + L) { const t = nextPile - run; column(a[0] + tx * t + nx * 0.3, a[1] + ty * t + ny * 0.3, 0.16, -2.2, -0.38, pile); nextPile += 5; }
        run += L;
      }
      const z = line[line.length - 1], y = line[line.length - 2]; // 尾端補一根立柱
      if (real) railRuns[real].push(rr);
      else if (z && y) { const L = Math.hypot(z[0] - y[0], z[1] - y[1]) || 1; let nx = -(z[1] - y[1]) / L, ny = (z[0] - y[0]) / L; if (!onDeck((z[0] + y[0]) / 2 + nx * 0.3, (z[1] + y[1]) / 2 + ny * 0.3)) { nx = -nx; ny = -ny; } column(z[0] + nx * (INSET + 0.035), z[1] + ny * (INSET + 0.035), 0.04, TOP, RAIL - 0.01, postC); }
    }
    const m = add(B, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, side: THREE.DoubleSide }));
    if (m) m.castShadow = false;
  }
  // ------------------------------------------------------------ 樹（模型、遠近版本、風、影子都在 trees.js）
  {
    const parks = D.parks.map((p) => unflat(p.p));
    const paved = (x, z) => world.roadDist(x, z, -1) > 0.9 && inPoly(SOUTH.concat([[SOUTH[SOUTH.length - 1][0], -FAR], [SOUTH[0][0], -FAR]]), x, -z) && !parks.some((p) => inPoly(p, x, -z));
    const trees = D.trees.filter((t) => !river.inside(t[0], t[1], 0, 8.4) && !river.clash(t[0], t[1], 0.4));
    if (live) await buildTrees(scene, world, trees, { hash, addCircle, paved, ready: treesReady });
    else for (const [x, y, kind, k] of trees) addCircle(x, -y, TRUNK[kind] * k);   // 樹是 live 那邊種的，這裡只要樹幹的碰撞
  }

  // ------------------------------------------------------------ 查詢
  // 腳下的地面高度。y 是目前的高度：只算「踩得到」的那一層橋面，頭頂上的橋不算
  // steps = true：樓梯回傳一階一階的高度（給腳掌踩）；平常樓梯是一道斜坡
  world.groundAt = (x, z, y = 0, steps = false) => {
    const af = world.arcadeY(x, z); // 騎樓、門廊的地板（那一間自己的高度）
    let h = af !== undefined && y < af + 1.26 ? af : TR.h(x, z) + (world.sunk(x, z) ? RY + humpAt(x, z) : 0); // 車走的地面（馬路、停車場）比人行道低一階
    const bh = bridge.ground(x, z, y, steps); // 達魯哈納橋：橋面、觀景台、南岸的平台和樓梯
    if (bh > h) h = bh;
    const low = river.lowAt(x, z); if (low !== undefined) h = low; // 浮動碼頭、舷梯比岸低
    for (const f of extraGround) { const e = f(x, z, y, steps); if (e > h) h = e; }
    return h;
  };

  // 給車子用的地面高度：馬路邊那一階（路緣石、水泥邊）當成 45 公分長的小斜坡，車身才不會在輪子壓上去的那一格瞬間跳 15 公分
  const RAMP = 0.45;
  world.rideAt = (x, z, y = 0) => {
    const h = world.groundAt(x, z, y), g = TR.h(x, z), b = RY + humpAt(x, z); // b：柏油（或墊高的磚路）比人行道低多少
    if (Math.abs(h - g - b) > 1e-4) return h; // 不在車走的地面上（或是在別的東西上面）
    const t = world.edgeDist(x, z, RAMP) / RAMP;
    return g + b * t * t * (3 - 2 * t);
  };

  const R = { x: 0, z: 0, nx: 0, nz: 0, hit: false, other: null };
  world.resolveCircle = (x, z, r, exclude, y) => {
    R.hit = false; R.other = null;
    let px = x, pz = z;
    if (live && !world.opened) { // 外圍還沒補上來：先不能走出老街區
      const lx = HX - r, lz = HZ - r;
      if (px > lx || px < -lx) { R.nx = -Math.sign(px); R.nz = 0; px = clamp(px, -lx, lx); R.hit = true; } if (pz > lz || pz < -lz) { R.nx = 0; R.nz = -Math.sign(pz); pz = clamp(pz, -lz, lz); R.hit = true; }
    }
    for (let pass = 0; pass < 2; pass++) {
      const x0 = Math.floor((px - r) / CS), x1 = Math.floor((px + r) / CS), z0 = Math.floor((pz - r) / CS), z1 = Math.floor((pz + r) / CS);
      for (let cx = x0; cx <= x1; cx++) for (let cz = z0; cz <= z1; cz++) {
        const k = key(cx, cz), sl = segGrid.get(k), cl = circGrid.get(k);
        if (sl) for (const id of sl) {
          const s = segs[id];
          if (s[4] === 2 && r < 0.4) continue;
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
  const AREA = unflat(D.area); world.inCore = (x, z) => Math.abs(x) < HX - 2 && Math.abs(z) < HZ - 2; world.inArea = (x, z) => inPoly(AREA, x, -z);   // 玩的範圍（擴充之後的）
  world.box = [-HX, HX, -HZ, HZ];                                          // 鏡頭最遠到哪裡
  world.isFree = (x, z, r, y = 0) => (world.opened ? world.inArea(x, z) : world.inCore(x, z)) && !world.resolveCircle(x, z, r, null, y).hit;
  if (geo) buildRiverside(bag, world, river, { cast: railRuns.cast, bars: railRuns.bars, Batch, COL, add, layer, brick, plank, weather: MT.weather, cover: (x, z) => world.resolveCircle(x, z, 0.8, null).hit });

  // 鏡頭從 (tx,tz) 往 (cx,cz) 拉，回傳被高牆擋住前能走的比例（0~1）
  world.cameraClip = (tx, tz, cx, cz, cy = 0) => {
    let best = 1;
    const rx = cx - tx, rz = cz - tz, up = cy - TR.h(tx, tz); // up：鏡頭比那裡的地面高多少
    const x0 = Math.floor(Math.min(tx, cx) / CS), x1 = Math.floor(Math.max(tx, cx) / CS), z0 = Math.floor(Math.min(tz, cz) / CS), z1 = Math.floor(Math.max(tz, cz) / CS);
    for (let gx = x0; gx <= x1; gx++) for (let gz = z0; gz <= z1; gz++) {
      const sl = segGrid.get(key(gx, gz));
      if (!sl) continue;
      for (const id of sl) {
        const s = segs[id];
        if (!s[4] || (s[4] === 2 && up < 3.1)) continue;
        if (s[5] !== undefined && (cy < s[5] || cy > s[6] + 0.6)) continue; // 只在某個高度範圍的牆：鏡頭在那個高度才擋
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
  if (geo) { // live 那邊拿這裡算好的（要先有碰撞才知道哪裡站得下）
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
    // 起點的摩托車車頭稍微朝馬路斜出去：騎上去直直往前，不會撞上前面那台停在路邊的車
    if (s0.kind === 'scooter') { s0.h0 = s0.h; s0.h -= 0.18; }
  }
  }


  // ------------------------------------------------------------ 店屋的材質；燈籠
  await step(0.7, '掛招牌…');
  const std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, ...o });
  const upperTex = T('upper', () => makeUpperAtlas(plasterT.map.image)), shopTex = T('shops', makeShopAtlas), signTex = T('signs', makeSignAtlas), realSignTex = T('realSigns', makeRealSignAtlas), lmSignTex = T('lmSigns', lmk.makeAtlas), curtainTex = T('curtain', curtainTexture), decalTex = T('decals', MT.decals), shadeTex = T('shade', MT.shade);
  const shopMats = {
    upper: MT.weather(std({ map: upperTex, roughness: 0.9 }), 'wall', 0.55),
    plaster: MT.weather(std({ map: plasterT.map, normalMap: plasterT.normalMap, roughness: 0.9 }), 'wall', 1),
    // 地標用的三種（tools/lm_preview.html 裡有同一套，改了要一起改）：乾淨的灰泥牆、屋瓦、地標自己的字和圖
    lwall: MT.weather(std({ map: plasterT.map, normalMap: plasterT.normalMap, roughness: 0.9, envMapIntensity: 1.7 }), 'wall', 0.16),
    tile: MT.weather(std({ map: roofT.map, normalMap: roofT.normalMap, side: THREE.DoubleSide }), 'ground', 0.9),
    lsign: MT.weather(std({ map: lmSignTex, roughness: 0.6 }), 'prop', 0.5),
    canopy: std({ transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false, roughness: 0.35 }),
    curtain: std({ map: curtainTex, roughness: 0.16, metalness: 0.55, envMapIntensity: 1.5 }),
    glass: std({ roughness: 0.14, metalness: 0.5, envMapIntensity: 1.5 }),
    trim: MT.weather(std({ map: plasterT.map, roughness: 0.85 }), 'wall', 0.8),
    floor: MT.weather(std({ map: floorT.map, roughness: 0.55 }), 'ground', 0.8),
    kerb: MT.weather(std({ map: plasterT.map }), 'ground', 1),
    shutter: MT.weather(std({ map: shutT.map, normalMap: shutT.normalMap, roughness: 0.62, metalness: 0.15 }), 'wall', 0.9),
    shop: std({ map: shopTex, emissive: 0xffe2b0, emissiveMap: shopTex, emissiveIntensity: 0.3, roughness: 0.9 }),
    sign: MT.weather(std({ map: signTex, emissive: 0xffffff, emissiveMap: signTex, emissiveIntensity: 0.12, roughness: 0.5 }), 'prop', 0.4),
    rsign: MT.weather(std({ map: realSignTex, emissive: 0xffffff, emissiveMap: realSignTex, emissiveIntensity: 0.12, roughness: 0.5 }), 'prop', 0.4),
    parts: MT.weather(std({ map: partsT, roughness: 0.55 }), 'prop', 0.75),
    partsA: std({ map: partsT, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 0.6, metalness: 0.2 }),
    leaf: MT.weather(std({ map: partsT, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.45, color: 0xa8b098 }), 'card'),
    prop: MT.weather(std({ roughness: 0.65 }), 'prop', 0.8),
    hedge: MT.weather(std({ map: hedgeT.map, normalMap: hedgeT.normalMap, roughness: 0.95, envMapIntensity: 0.5 }), 'prop', 0.3),
    awn: MT.weather(std({ roughness: 0.9, side: THREE.DoubleSide }), 'prop', 1),
    light: new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.4, 2.0) }),
  };
  if (live) {
    const dummy = new THREE.Object3D();
    const place = (im, list) => {
      list.forEach(([x, y, z, rot], i) => { dummy.position.set(x, y, z); dummy.rotation.set(0, rot, 0); dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix); });
      im.castShadow = true;
      scene.add(im);
    };
    // 唐人街那幾條街橫掛的紅燈籠
    const LANTERN_STREETS = ['Jalan Carpenter', 'Jalan Ewe Hai', 'Jalan China', 'Upper China Street'];
    const lanterns = [], strings = [];
    for (const r of D.roads) {
      if (!LANTERN_STREETS.includes(r.n)) continue;
      const line = unflat(r.p), span = r.w / 2 + 2.4;
      let carry = r.n === 'Jalan China' ? 24 : 6;   // Jalan China 靠海唇街那一頭沒有掛（街景 2024-09），兩邊是照街景蓋的店
      for (let i = 0; i < line.length - 1; i++) {
        const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        if (L < 1e-6) continue;
        const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        let d = carry;
        while (d < L) {
          const cx = a[0] + ux * d, cz = -(a[1] + uy * d);
          let prev = null;
          for (let k = -3; k <= 3; k++) {
            const t = k / 3, x = cx - uy * span * t, z = cz - ux * span * t, y = 6.1 + 0.7 * t * t + TR.h(cx, cz);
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
      const lm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0x5a0c08 }), list = lanterns.map(([x, y, z]) => [x, z, new THREE.Matrix4().makeTranslation(x, y, z)]);
      const lo = mergeColored([[new THREE.SphereGeometry(0.27, 7, 5).scale(1, 0.84, 1), 0xd2281e], [new THREE.CylinderGeometry(0.03, 0.04, 0.3, 3, 1, true).translate(0, -0.42, 0), 0xc0281f]]); // 遠的用簡單的
      for (const [g, r, r0] of [[lg, 60, 0], [lo, 450, 60]]) { const im = new THREE.InstancedMesh(g, lm, lanterns.length); im.castShadow = false; scene.add(im); world.nearInst(im, list, r, r0); }
      const sg = new THREE.BufferGeometry();
      sg.setAttribute('position', new THREE.Float32BufferAttribute(strings, 3));
      scene.add(new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: 0x3a3330 })));
    }
  }

  // ------------------------------------------------------------ 路邊停車（每一台都可以坐進去開走）
  const parked = [];
  world.parked = parked;
  const cuts = (D.marks && D.marks.cut) || [], sigs = D.signals || [], quiet = [...(D.noPark || [])]; // quiet：整段不停車的地方（大伯公廟前面那個路口）
  world.noPark = (x, z, m = 0) => quiet.some((c) => Math.hypot(x - c[0], z + c[1]) < c[2]) || cuts.some((c) => Math.hypot(x - c[0], z + c[1]) < c[2] + m) || sigs.some((c) => Math.hypot(x - c.x, z + c.y) < 5 + m);
  // 停好：整台車的四個邊都要在柏油上。壓到路緣就往旁邊（前後）挪一點點，挪不進去就不停這一台（第 52 版；外圍的路面晚點才有，到時候在 outer.open 裡再挪一次）
  world.carTypes = CAR_TYPES;
  const SHIFTS = []; for (let a = -7; a <= 7; a++) for (let b = -4; b <= 4; b++) SHIFTS.push([a * 0.2, b * 0.4, Math.abs(a) * 0.2 + Math.abs(b) * 0.55]); SHIFTS.sort((a, b) => a[2] - b[2]);
  const settle = world.settle = (x, z, h, type, side = 1.4, along = 1.6, force = false) => {
    if (!force && !world.inCore(x, -z) && !world.inCore(x, z)) return [x, z];
    const T = CAR_TYPES[type], s = Math.sin(h), c = Math.cos(h), hl = T.L / 2 + 0.06, hw = T.W / 2 + 0.1;
    const ok = (X, Z) => { for (let i = -4; i <= 4; i++) for (const q of i === -4 || i === 4 ? [-1, 0, 1] : [-1, 1]) { const a = i / 4 * hl, b = q * hw; if (!world.sunk(X + s * a + c * b, Z + c * a - s * b)) return false; } return true; };
    for (const [a, b] of SHIFTS) { if (Math.abs(a) > side + 1e-6 || Math.abs(b) > along + 1e-6) continue; const X = x + c * a + s * b, Z = z - s * a + c * b; if (ok(X, Z)) return [X, Z, a || b]; }
    return null;
  };
  if (geo) {
    // 大車（公車、小貨車）：cars.js 的 PARK_FIXED。靠到最近那條路的左邊，沿著路前後找放得下的地方（不壓到路口、斑馬線、別的東西），周圍不再停別的車
    for (const [type, e, n, color] of PARK_FIXED) {
      if (!inReach(e, n, -30)) continue;
      const T = CAR_TYPES[type]; let best = null;
      D.roads.forEach((r, ri) => {
        if (!['tertiary', 'unclassified', 'secondary', 'primary'].includes(r.t) || r.w < 7) return;
        const line = unflat(r.p);
        for (let i = 0; i < line.length - 1; i++) {
          const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
          for (let d = 0; d < L; d += 3) {
            const off = r.w / 2 - T.W / 2 - 0.35, x = a[0] + ux * d - uy * off, z = -(a[1] + uy * d + ux * off), far = Math.hypot(x - e, z + n);
            if (far > 60 || (best && far >= best.far) || Math.abs(x) > HX - 9 || Math.abs(z) > HZ - 9 || world.noPark(x, z, T.L / 2)) continue;
            let ok = !world.spawns.some((s) => Math.hypot(x - s.x, z - s.z) < 40);
            for (let t = -T.L / 2; ok && t <= T.L / 2 + 0.1; t += T.L / 8) {
              const px = x + ux * t, pz = z - uy * t, sx = uy * T.W / 2, sz = ux * T.W / 2; // 整台都要在柏油上、不壓到別條路、旁邊沒有別的東西
              if (!world.onRoad(px + sx, pz + sz) || !world.onRoad(px - sx, pz - sz) || world.roadDist(px, pz, ri) < 1.4 || world.resolveCircle(px, pz, T.W / 2 - 0.1, null).hit) ok = false;
            }
            if (ok) best = { far, x, z, h: Math.atan2(ux, -uy) };
          }
        }
      });
      if (!best) continue;
      const { x, z, h } = best, ids = T.circles.map((o) => addCircle(x + Math.sin(h) * o, z + Math.cos(h) * o, T.W / 2));
      parked.push({ type, x, z, h, color, ids, taken: false });
      quiet.push([x, -z, T.L / 2 + 3.4]);
    }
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
            if (hk % 100 >= (r.pk ? 86 : 56)) continue;   // pk：海唇街店家前面的停車格，幾乎停滿
            const off = (r.w / 2 - 1.0) * side;
            let x = a[0] + ux * d - uy * off, z = -(a[1] + uy * d + ux * off);
            if (((Math.abs(x) > HX - 6 || Math.abs(z) > HZ - 6) && !(r.n === 'Jalan Padungan' && x > 0 && x < 985)) || !inReach(x, -z, -20)) continue;
            if (world.noPark(x, z, 2.2)) continue; // 斑馬線、號誌前面不停車
            // 跟路口保持距離：車頭、車尾、中間都不能壓到別條路
            let clear = true;
            for (const t of [-2.6, 0, 2.6]) if (world.roadDist(x + ux * t, z - uy * t, ri) < 1.4) clear = false;
            if (!clear || world.resolveCircle(x, z, 1.05, null).hit) continue;
            // 出生點的車旁邊不停車；車頭前方 36 公尺的路邊也清空，上車按前進不會馬上撞到停著的車
            if (world.spawns.some((sp) => {
              const hh = sp.h0 === undefined ? sp.h : sp.h0, dx = x - sp.x, dz = z - sp.z, f = dx * Math.sin(hh) + dz * Math.cos(hh), l = Math.abs(dx * Math.cos(hh) - dz * Math.sin(hh));
              return Math.hypot(dx, dz) < 7 || (f > 0 && f < 36 && l < 2.8);
            })) continue;
            const facing = r.o || side > 0 ? 1 : -1;
            const type = parkType(hk);
            const h = Math.atan2(ux * facing, -uy * facing), st = settle(x, z, h, type); if (!st || (st[2] && world.resolveCircle(st[0], st[1], 1, null).hit)) continue; [x, z] = st;
            const reach = CAR_TYPES[type].L / 2 - 1;
            const ids = [addCircle(x + Math.sin(h) * reach, z + Math.cos(h) * reach, 0.95), addCircle(x - Math.sin(h) * reach, z - Math.cos(h) * reach, 0.95)];
            parked.push({ type, x, z, h, color: parkColor(hk, type), ids, taken: false });
            // 停車格：車頭車尾各一條白線
            for (const t of [-3.0, 3.0]) {
              const cx = x + ux * t, cz = z - uy * t, px = -uy * side, pz = -ux * side, wd = side > 0 ? 0.06 : -0.06;
              marks.quad([cx - ux * wd + px * 1.0, MARK_Y, cz + uy * wd + pz * 1.0], [cx + ux * wd + px * 1.0, MARK_Y, cz - uy * wd + pz * 1.0],
                [cx + ux * wd - px * 1.25, MARK_Y, cz - uy * wd - pz * 1.25], [cx - ux * wd - px * 1.25, MARK_Y, cz + uy * wd - pz * 1.25], null, null, [0, 1, 0]);
            }
          }
          carry = d - L;
        }
      }
    });
    // 店屋前面的停車場（D.lotRows，build_map.py 最後面補的）：一排一排的停車格，車頭朝 d；壓到路的那幾格不要，格線照畫、七成有車
    (D.lotRows || []).forEach((row, ri) => {
      const ax = row.a[0], az = -row.a[1], bx = row.b[0], bz = -row.b[1], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, dx = row.d[0], dz = -row.d[1];
      const n = Math.floor(L / row.pitch), h = Math.atan2(dx, dz), m0 = (L - n * row.pitch) / 2, hl = row.len / 2;
      const wd = uz * dx - ux * dz > 0 ? 0.05 : -0.05; // 四角的順序要讓面朝上，不然白線被當成背面、變暗
      if (row.par) { // 順著路停的一排：沒有格線，一台一台稍微停得不齊
        for (let k = 0; k < n; k++) {
          const hk = hash(ri * 9973 + k * 131 + 77); if (hk % 100 >= row.f) continue;
          const j = ((hk >> 8) % 100) / 100 - 0.5, x0 = ax + ux * (m0 + (k + 0.5) * row.pitch + j * 0.7) - uz * j * 0.16, z0 = az + uz * (m0 + (k + 0.5) * row.pitch + j * 0.7) + ux * j * 0.16, h2 = h + (((hk >> 4) % 100) / 100 - 0.5) * 0.05, type = parkType(hk), st = inReach(x0, -z0, -20) && settle(x0, z0, h2, type); if (!st || world.resolveCircle(st[0], st[1], 0.95, null).hit) continue;
          const [x, z] = st, reach = CAR_TYPES[type].L / 2 - 1, ids = [addCircle(x + Math.sin(h2) * reach, z + Math.cos(h2) * reach, 0.95), addCircle(x - Math.sin(h2) * reach, z - Math.cos(h2) * reach, 0.95)];
          parked.push({ type, x, z, h: h2, color: parkColor(hk, type), ids, taken: false });
        }
        return;
      }
      const line = (lx, lz) => marks.quad([lx - ux * wd - dx * hl, MARK_Y, lz - uz * wd - dz * hl], [lx + ux * wd - dx * hl, MARK_Y, lz + uz * wd - dz * hl],
        [lx + ux * wd + dx * hl, MARK_Y, lz + uz * wd + dz * hl], [lx - ux * wd + dx * hl, MARK_Y, lz - uz * wd + dz * hl], null, null, [0, 1, 0]);
      let prev = false;
      for (let k = 0; k < n; k++) {
        let x = ax + ux * (m0 + (k + 0.5) * row.pitch), z = az + uz * (m0 + (k + 0.5) * row.pitch);
        let clear = true;
        for (const t of [-0.96, -0.5, 0, 0.5, 0.96].map((v) => v * hl)) if (world.roadDist(x + dx * t, z + dz * t, -1, row.st) < 0.25) clear = false;
        if (!clear) { prev = false; continue; }
        if (!prev) line(x - ux * row.pitch / 2, z - uz * row.pitch / 2);
        line(x + ux * row.pitch / 2, z + uz * row.pitch / 2);
        prev = true;
        const hk = hash(ri * 9973 + k * 131 + 77);
        if (hk % 100 >= (row.f || 72) || world.resolveCircle(x, z, 1.05, null).hit) continue;
        const type = parkType(hk), reach = CAR_TYPES[type].L / 2 - 1, st = settle(x, z, h, type, 0.4, 1.2); if (!st) continue; [x, z] = st;
        const ids = [addCircle(x + dx * reach, z + dz * reach, 0.95), addCircle(x - dx * reach, z - dz * reach, 0.95)];
        parked.push({ type, x, z, h, color: parkColor(hk, type), ids, taken: false });
      }
      // 停車場裡不要長路燈、護柱、花槽
      const x0 = Math.min(ax, bx) - 4, x1 = Math.max(ax, bx) + 4, z0 = Math.min(az, bz) - 4, z1 = Math.max(az, bz) + 4;
      world.addKeepOut((x, z, r = 0) => x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r && Math.abs((x - ax) * uz - (z - az) * ux) < row.len / 2 + 1.2 + r);
    });
  }
  // 停著的車放進畫面（live；js/stage.js 呼叫：先放起點附近的，全部蓋好再整批換一次）。做過的幾何、材質用 once 留著
  const kept = new Map(), once = world.once = (k, f) => { if (!kept.has(k)) kept.set(k, f()); return kept.get(k); };
  const putCars = async (world, scene, parked, pause) => {
    // 每種車有三組：近、中、遠三段細緻度；每隔一小段時間依鏡頭位置重新分配
    const M = once('carM', () => carMaterials());
    const sets = [];
    for (const type of Object.keys(CAR_TYPES)) {
      const list = parked.filter((p) => p.type === type);
      if (!list.length) continue;
      if (pause) await pause();
      list.forEach((p, i) => {
        p.y = world.lvl(p.x, p.z); // 停在馬路、停車場上的車比人行道低一階；斜坡上車身跟著地面斜
        p.matrix = world.groundMatrix(new THREE.Matrix4(), p.x, p.y, p.z, p.h);
        p.col = new THREE.Color(p.color);
        p.plate = (i * 7 + 3) % PLATES; // 車牌號碼（圖集裡第幾塊）
        p.reach = Math.max(3, CAR_TYPES[type].L / 2 + 0.9); // 站多近可以上車
      });
      const make = (lod, n) => {
        const geo = once(`car-${type}-${lod}`, () => parkedCarGeometry(type, lod));
        const own = new THREE.BufferGeometry(); for (const k in geo.rest.attributes) own.setAttribute(k, geo.rest.attributes[k]); own.setIndex(geo.rest.index);   // 車牌號碼一組一份，其他的共用
        const o = { paint: new THREE.InstancedMesh(geo.paint, M.paint, n), rest: new THREE.InstancedMesh(own, M.rest, n) };
        if (geo.glass) { o.glass = new THREE.InstancedMesh(geo.glass, M.glass, n); o.glass.renderOrder = 2; }
        o.paint.setColorAt(0, list[0].col);
        o.paint.castShadow = lod >= 1; o.paint.receiveShadow = true;
        o.plate = new THREE.InstancedBufferAttribute(new Float32Array(n), 1);
        o.rest.geometry.setAttribute('aPlate', o.plate);
        o.rest.castShadow = lod >= 1; o.rest.receiveShadow = true;
        o.all = [o.paint, o.rest, ...(o.glass ? [o.glass] : [])];
        for (const m of o.all) { m.frustumCulled = false; m.count = 0; scene.add(m); }
        return { ...o, cap: n, n: 0 };
      };
      // 由近到遠三段：[多遠以內, 網格]。最近那一段看得到車內
      sets.push({ list, r: CAR_TYPES[type].L / 2 + 0.6, H: CAR_TYPES[type].H + 0.4, tiers: [[18 * 18, make(2, Math.min(list.length, 8))], [50 * 50, make(1, Math.min(list.length, 40))], [520 * 520, make(0, list.length)]] });
    }
    const FAR2 = 520 * 520, prev = world.updateParked;
    world.updateParked = (cx, cz) => {
      prev(cx, cz);
      for (const s of sets) {
        for (const [, t] of s.tiers) t.n = 0;
        for (const p of s.list) {
          if (p.taken) continue;
          const d2 = (p.x - cx) * (p.x - cx) + (p.z - cz) * (p.z - cz);
          if (d2 > FAR2 || !world.seen(p.x, p.z, s.r, p.y + s.H, p.y)) continue;
          const t = s.tiers.find(([r, q]) => d2 < r && q.n < q.cap)[1];
          for (const m of t.all) m.setMatrixAt(t.n, p.matrix);
          t.paint.setColorAt(t.n, p.col);
          t.plate.setX(t.n, p.plate);
          t.n++;
        }
        for (const [, t] of s.tiers) {
          for (const m of t.all) { m.count = t.n; m.instanceMatrix.needsUpdate = true; }
          if (t.paint.instanceColor) t.paint.instanceColor.needsUpdate = true;
          t.plate.needsUpdate = true;
        }
      }
    };
  };
  if (live) {
    // 玩家開走一台停著的車：把那一台從畫面和碰撞裡拿掉
    world.takeParked = (p) => {
      p.taken = true;
      for (const id of p.ids) circles[id][2] = -1;
    };
    world.moveParked = (p, x, z) => { const dx = x - p.x, dz = z - p.z; p.x = x; p.z = z; p.ids = p.ids.map((id) => { const c = circles[id], r = c[2]; c[2] = -1; return addCircle(c[0] + dx, c[1] + dz, r); }); };   // 挪一點點（只在全部蓋好以後用）
  }

  // ------------------------------------------------------------ 路燈
  await step(0.78, '立路燈…');
  world.lamps = []; world.inReach = inReach;
  if (geo) {
    const geo = lampGeometry();
    const spots = [];
    world.lamps = spots;
    let flip = 1;
    for (const r of D.roads) {
      if (r.w < 6.4 || r.t === 'service' || r.nl) continue;                       // nl：路燈自己擺（海唇街的在分隔島上，見 js/lm/bazaar_median.js）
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
          if (Math.abs(x) < HX - 3 && Math.abs(z) < HZ - 3 && inReach(x, -z, -20) && world.roadDist(x, z) > 0.7 && !world.resolveCircle(x, z, 0.5, null).hit && !world.keepOut(x, z, 0.5)) {
            spots.push([x, z, Math.atan2(-ux * flip, uy * flip)]);
            addCircle(x, z, 0.16);
          }
          d += 38;
        }
        carry = d - L;
      }
    }
    const im = new THREE.InstancedMesh(geo, lampMat(), spots.length);
    const dummy = new THREE.Object3D();
    im.castShadow = true;
    im.frustumCulled = false;
    bag.add(im);
    for (const sp of spots) sp[3] = world.lvl(sp[0], sp[1]); // 燈桿腳下的高度（旗子也要用）
    world.nearInst(im, spots.map(([x, z, rot, y]) => { dummy.position.set(x, y, z); dummy.rotation.set(0, rot, 0); dummy.updateMatrix(); return [x, z, dummy.matrix.clone()]; }), 300);
  }

  // ------------------------------------------------------------ 地標
  // 橋、船、號誌：live 做；geo 那邊也跑一遍（放進 skip，不留東西），只要它們的碰撞
  const own = live ? scene : skip, lmEnv = { Batch, addWalls, addRoof, roofB, wallB, unflat, centroid, offsetPoly, COL, CELL, cellUV, domes, streetNames };
  if (live) { buildBoats(scene, world); for (const b of D.buildings) if (b.k === 'mosque' && !lmk.has(b)) { const p = unflat(b.p), c = centroid(p); if (area2(p) > 300) domes.push([c[0], 8.4 + siteOf(p, inWater(c[0], c[1])).ref, -c[1], Math.min(11, Math.sqrt(area2(p)) * 0.2)]); } buildLandmarks(scene, world, D, lmEnv); }
  else if (job.near) buildStreetSigns(skip, world, D); else buildLandmarks(own, world, D, lmEnv);
  if (!job.near) buildBridge(own, world, bridge, MT.weather(std({ map: plasterT.map, roughness: 0.92, envMapIntensity: 1.5 }), 'wall', 0.85));
  if (geo) {
  const wm = add(wallB, MT.weather(new THREE.MeshStandardMaterial({ map: atlas, vertexColors: true, roughness: 0.88 }), 'wall', 0.8), true);
  const rm = add(roofB, MT.weather(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide }), 'wall', 0.7), true);
  const tm = add(tileB, MT.weather(new THREE.MeshStandardMaterial({ map: roofT.map, normalMap: roofT.normalMap, vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }), 'ground', 0.9), true);
  if (tm) tm.frustumCulled = false;
  if (wm) { wm.frustumCulled = false; wm.name = 'wallB'; }
  if (rm) { rm.frustumCulled = false; rm.name = 'roofB'; } if (tm) tm.name = 'tileB'; // 名字給 tools/shell_check.py 看是哪一批
  planStreets(bag, world, D, { shops, unflat, marks, decalTex, shadeTex, mats: shopMats, pave, layer, add, hash, inReach });
  statics.push(...shops.core.flush(skip, shopMats, { noShadow: ['shop', 'floor', 'kerb', 'canopy'] }));
  world.shopStats = shops.stats; world.shopBays = shops.bays; world.lmAtlas = lmk.kit.atlasUse();
  }
  // 細小的東西（窗台、冷氣、水管、電線、盆栽）只在附近畫（near，見最後面的 cull.add）
  const near = geo ? shops.fine.flush(skip, shopMats, { noShadow: ['light'] }) : [];

  if (geo) {
    const markMat = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xf2f0e8, roughness: 0.9, side: THREE.DoubleSide });
    MT.weather(markMat, 'paint');
    groundState(markMat, 4, true); // 標線都畫在車走的地面上
    const mm = add(marks, markMat);
    // 黃色橫條、斑馬線、停止線、黃色網格：疊在車道線上面一層
    const cross = new Batch();
    if (paintMarks(cross, D, MARK_Y, COL)) {
      const cm = new THREE.MeshStandardMaterial({ vertexColors: true, color: 0xf2f0e8, roughness: 0.9, side: THREE.DoubleSide });
      MT.weather(cm, 'paint'); groundState(cm, 4.6, true);
      const m2 = add(cross, cm);
      if (m2) m2.castShadow = false;
    }
    if (mm) mm.receiveShadow = true;
  }
  if (!job.near) buildSignals(own, world, D);

  await step(0.9, '畫小地圖…');
  // ------------------------------------------------------------ 小地圖底圖（1 px = 1 m，北朝上）
  if (geo && !job.mapDone) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(HX * 2); c.height = Math.ceil(HZ * 2);
    const g = c.getContext('2d');
    const X = (x) => x + HX, Y = (y) => HZ - y;
    const path = (pts, close) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(X(p[0]), Y(p[1])) : g.moveTo(X(p[0]), Y(p[1])))); if (close) g.closePath(); };
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, c.width, c.height);
    path(NORTH.concat([[NORTH[NORTH.length - 1][0], FAR], [NORTH[0][0], FAR]]), true); g.fillStyle = '#dde8da'; g.fill();
    path(waterPoly, true); g.fillStyle = '#a9cbdc'; g.fill();
    for (const d of DECKS) { path(d.p, true); g.fillStyle = '#dcd6c8'; g.fill(); for (const h of d.h) { path(h, true); g.fillStyle = '#a9cbdc'; g.fill(); } }
    { const box = (a, b, w) => { path([a, b]); g.lineCap = 'butt'; g.strokeStyle = '#dcd6c8'; g.lineWidth = w; g.stroke(); }; for (const f of river.floats) box(f.pa, f.pb, 3.5); for (const j of river.jet) box([j.p.x, j.p.y], [j.c[0] + (j.c[0] - j.p.x) * 0.55, j.c[1] + (j.c[1] - j.p.y) * 0.55], 8); } // 河濱的浮動碼頭、碼頭亭
    g.fillStyle = '#dde8da';
    for (const p of D.parks) { path(unflat(p.p), true); g.fill(); }
    g.lineCap = g.lineJoin = 'round';
    g.strokeStyle = '#e2dcd2';
    for (const r of D.peds) { const line = unflat(r.p); if (r.hidden) continue; path(line); g.lineWidth = Math.max(1.5, r.w); g.stroke(); }
    g.strokeStyle = '#ffffff';
    for (const r of D.roads) { path(unflat(r.p)); g.lineWidth = r.w + 2; g.stroke(); }
    g.strokeStyle = '#aeb5bb';
    for (const r of D.roads) { path(unflat(r.p)); g.lineWidth = r.w; g.stroke(); }
    if (D.surf) { // 路口補上的柏油也畫進去
      const V = D.surf.v, I = D.surf.i;
      g.fillStyle = '#aeb5bb'; g.beginPath();
      for (let i = 0; i < I.length; i += 3) { g.moveTo(X(V[I[i] * 2]), Y(V[I[i] * 2 + 1])); g.lineTo(X(V[I[i + 1] * 2]), Y(V[I[i + 1] * 2 + 1])); g.lineTo(X(V[I[i + 2] * 2]), Y(V[I[i + 2] * 2 + 1])); g.closePath(); }
      g.fill();
    }
    for (const b of D.buildings) {
      path(unflat(b.p), true);
      g.fillStyle = { heritage: '#e6dfd0', temple: '#ecc9c0', mosque: '#dfe6e1' }[b.k] || '#eceeef';
      g.fill();
    }
    g.fillStyle = '#e2dcd2';
    for (const [x, y] of D.houses) g.fillRect(X(x) - 3, Y(y) - 3, 6, 6);
    if (dun) { path(unflat(dun.p), true); g.fillStyle = '#d9b45a'; g.fill(); }
    path(unflat(D.bridge.p)); g.strokeStyle = '#d9b45a'; g.lineWidth = 4; g.stroke();
    world.minimap = c;
  }

  // 蓋好的東西交出去：js/pack.js 打包、js/stage.js 收
  if (geo) { shops.core.map.clear(); shops.fine.map.clear(); return { world, statics, near, bag: bag.list, hits: hits(), arcs: shops.arcs(), blocks: cull.occ, makeAtlas: lmk.makeAtlas, drawAtlas: lmk.kit.drawAtlas, flags: packFlags(lmk.kit.flags), grounds: lmk.kit.grounds.filter((q) => !(q.kind ? STEP_ON.has(q.kind) : lmk.stepOn(D.buildings.find((b) => b.id === q.id)))) }; }

  // ------------------------------------------------------------ 收（live）
  // 地面切塊、登記（cull.js）
  { const t0 = performance.now(); for (const m of statics) cull.add(m); cull.stat.ms = Math.round(performance.now() - t0); }
  await carsReady; job.early?.(D.spawns);   // 主角旁邊的車先做好，等工人的時候著色器就可以先編
  const samples = () => { const g = new THREE.Group(), M = once('carM', () => carMaterials()), q = once('car-hatch-2', () => parkedCarGeometry('hatch', 2)); q.rest.setAttribute('aPlate', new THREE.InstancedBufferAttribute(new Float32Array(1), 1)); for (const k of ['paint', 'rest', 'glass']) if (q[k]) { const m = new THREE.InstancedMesh(q[k], M[k], 1); if (k === 'paint') m.setColorAt(0, new THREE.Color(1, 1, 1)); m.castShadow = true; g.add(m); } return g; };   // 停著的車的樣品：只拿來先編著色器
  // 擴充的地區：工人蓋好以後交給 js/outer.js 收，這裡給它零件
  const outer = { big: BIG,
    scene, mats, groundState, addSeg, addCircle, ...world.grow,
    async trees(T) { const had = world.trees, list = []; for (let i = 0; i < T.length; i += 4) list.push([T[i], T[i + 1], T[i + 2], T[i + 3]]); world.outerTrees = await buildTrees(scene, world, list, { hash, addCircle, paved: () => false, ready: treesReady }); world.trees = had; },
    lamps(L) { const n = L.length / 3, im = new THREE.InstancedMesh(lampGeometry(), lampMat(), n), o = new THREE.Object3D(), list = []; im.castShadow = true; im.count = 0; for (let i = 0; i < n; i++) { const x = L[i * 3], z = -L[i * 3 + 1]; o.position.set(x, world.lvl(x, z), z); o.rotation.set(0, L[i * 3 + 2], 0); o.updateMatrix(); list.push([x, z, o.matrix.clone()]); } scene.add(im); world.nearInst(im, list, 300); },
    open(q) { for (const p of q.pois) world.pois.push({ n: p.n, z: p.z, x: p.x, zz: -p.y, r: p.r }); const xs = AREA.map((p) => p[0]), ys = AREA.map((p) => p[1]); world.box = [Math.min(...xs), Math.max(...xs), -Math.max(...ys), -Math.min(...ys)]; world.opened = true;
      for (const p of world.parked) if (!world.inCore(p.x, p.z)) { if (!p.taken && !p.bike && world.carTypes[p.type] && world.carTypes[p.type].L > 2.6) { const st = world.settle(p.x, p.z, p.h, p.type, 1.4, 1.6, true); if (!st) { world.takeParked(p); continue; } if (st[2]) world.moveParked(p, st[0], st[1]); } p.y = world.lvl(p.x, p.z); p.matrix = world.groundMatrix(new THREE.Matrix4(), p.x, p.y, p.z, p.h); }   // 外圍的路面剛剛才有，停在那裡的車放到路面上
    },
  };
  const stage = createStage(scene, world, { openOuter: (pk, tools, pause) => openOuter(world, { ...outer, ...tools }, pk, pause), samples, job, shops, putFlags: (sc, w, f) => buildFlags(sc, w, f), putCars, putStreets: (w, sc, pause) => putStreets(sc, w, { shadeTex }, pause), stepOn, D, unflat, layer, shopMats });
  await stage.first();                      // 起點附近的（或整座城市：沒有工人的瀏覽器）
  await stage.open();
  world.stage = stage; world.allReady = stage.allReady;
  world.texMs = Math.round(MT.timing.total);
  world.texList = MT.timing.list;
  world.update = (dt, movers) => {
    world.time += dt;
    for (const f of world.anim) f(world.time, dt);
    if (world.ripple) world.ripple.offset.set((world.ripple.offset.x + dt * 0.012) % 1, (world.ripple.offset.y + dt * 0.02) % 1);
    world.movers = movers; if (world.updateShade) world.updateShade(movers);
  };
  world.resetCones = () => {};
  return world;
}
