// 汽車車身：用 Blender 的工具離線做好（tools/cars/，做法寫在那裡每個檔案的開頭），這裡讀資料（js/data/cars.json、cars_atlas.jpg）、組成幾何和材質。
// 每一款都是原創，比例參考馬來西亞路上最常見的車型。車頭朝 +Z，右駕。
import { clamp } from './util.js';
import { json, texture } from './asset.js';
const THREE = window.THREE;

// ------------------------------------------------------------ 車款
// 外型、尺寸、駕駛座位置都在 tools/cars/models/<車款>.py（跟著 cars.json 進來），這裡只有名字和開起來的手感
const SPEC = {
  hatch: { label: '國民掀背車', mass: 1000, maxSpeed: 43, accel: 7.2, cam: [7.6, 1.35] },
  sedan: { label: '國產房車', mass: 1080, maxSpeed: 46, accel: 7.4, cam: [8, 1.35] },
  pickup: { label: '四驅皮卡', mass: 1900, maxSpeed: 44, accel: 6.8, cam: [9.2, 1.6], maxSteer: 0.52 },
  besar: { label: '中大型房車', mass: 1480, maxSpeed: 53, accel: 7.8, cam: [8.6, 1.35], maxSteer: 0.55 },
  mini: { label: '迷你小車', mass: 720, maxSpeed: 36, accel: 6.2, cam: [7, 1.3] },
  kecil: { label: '小掀背', mass: 820, maxSpeed: 39, accel: 6.6, cam: [7.3, 1.32] },
  suv: { label: '國產休旅車', mass: 1350, maxSpeed: 45, accel: 7.6, cam: [8.2, 1.5] },
  mpv: { label: '七人座', mass: 1300, maxSpeed: 41, accel: 6.2, cam: [8.4, 1.5] },
  lama: { label: '老房車', mass: 980, maxSpeed: 40, accel: 6.0, cam: [7.9, 1.3] },
  van: { label: '送貨廂型車', mass: 1500, maxSpeed: 38, accel: 5.8, cam: [8.8, 1.7], maxSteer: 0.58 },
  vanp: { label: '載客廂型車', mass: 1600, maxSpeed: 37, accel: 5.6, cam: [8.8, 1.7], maxSteer: 0.58 },
  lorry: { label: '小貨車', mass: 3200, maxSpeed: 30, accel: 4.2, cam: [11.5, 2.4], maxSteer: 0.6 },
  bus: { label: '市區公車', mass: 8500, maxSpeed: 25, accel: 3.2, cam: [15.5, 3.2], maxSteer: 0.72 },
};

export const CAR_TYPES = {};
const derive = (T) => { // 碰撞用的圓、軸距
  T.wheelbase = T.axF - T.axR;
  const c = (T.zF + T.zR) / 2, half = T.L / 2 - 0.85;
  T.circles = T.L > 4.8 ? [c - half, c - half / 3, c + half / 3, c + half] : [c - half, c, c + half];
  T.radius = T.W / 2 + 0.06;
  return T;
};
for (const [name, S] of Object.entries(SPEC)) CAR_TYPES[name] = { ...S, name }; // 尺寸等 loadCars() 讀到資料再補

// 路邊、停車場停什麼車、什麼顏色（權重）。小貨車、公車不停路邊，只停在下面 PARK_FIXED 那幾個地方
export const PARK_MIX = { hatch: 22, kecil: 16, sedan: 15, pickup: 12, suv: 9, mpv: 8, besar: 7, mini: 5, van: 2.5, vanp: 1.5, lama: 2 };
export const PARK_COLORS = [[0xf2f1ec, 32], [0xb9bec3, 24], [0x17181b, 12], [0x6b7278, 10], [0xa3201b, 7], [0x1f4f9c, 6], [0x93805f, 4], [0x1f5d3a, 2], [0x5f1b22, 2], [0xd99a1c, 1]]; // 白、銀灰、黑、灰、紅、藍、金褐、其他
const weighted = (list, r) => { let t = r * list.reduce((a, q) => a + q[1], 0); for (const q of list) if ((t -= q[1]) < 0) return q[0]; return list[0][0]; };
export const parkType = (h) => weighted(Object.entries(PARK_MIX).filter(([t]) => CAR_TYPES[t]), ((h >>> 8) % 997) / 997); // h：這個車位的雜湊值
const ONLY = { van: [[0xf2f1ec, 80], [0xb9bec3, 15], [0x1f4f9c, 5]], vanp: [[0xf2f1ec, 1]] }; // 這幾款有自己的顏色：送貨車大多是白的；載客的黃頂白身
export const parkColor = (h, type) => weighted(ONLY[type] || PARK_COLORS, ((h >>> 16) % 991) / 991);
// 大車固定停的地方：[車款, 東, 北, 顏色]。位置寫個大概就好，遊戲會自己靠到最近那條路的左邊、前後挪到放得下的地方（world.js 的「大車」）
// 公車：Jalan Masjid（舊巴士站一帶）、Tun Abang Haji Openg、Tunku Abdul Rahman、Abell。小貨車：Gambier、Khoo Hun Yeang 兩台、Padungan、Wayang、Abell。顏色 = 帆布（藍、綠）
export const PARK_FIXED = [['bus', -745, -226, 0xffffff], ['bus', -495, -105, 0xffffff], ['bus', 200, -148, 0xffffff], ['bus', 640, -293, 0xffffff],
  ['lorry', -600, 94, 0x4a80b8], ['lorry', -715, -150, 0x44775c], ['lorry', -700, -125, 0x4a80b8], ['lorry', 440, -318, 0x44775c], ['lorry', -178, -320, 0x4a80b8], ['lorry', 655, -309, 0x4a80b8]];

// ============================================================
// 讀 js/data/cars.json（tools/cars/build_cars.py 做的）
// ============================================================
const MODELS = {}; // 車款 → { lods: [遠, 中, 近]（paint / rest / glass）, seats: [[哪一種, x, y, z, 寬度倍數]…] }
let SHARED = null; // 各款共用：wheels[樣式][遠, 中, 近]、steer（方向盤）、seat、bench（座椅）
const WHEEL_R = 0.302, WHEEL_W = 0.185; // 共用的輪子照這個大小做的（tools/cars/parts.py 的 WR、WT）
let atlas = null, plateInfo = { n: 16, cols: 4, y: 768, w: 256, h: 64, size: 1024 };
export const PLATES = 16; // 圖集裡有幾塊車牌（每一台停著的車輪流用）
export const carModel = (type) => MODELS[type];

// 只要每一款的尺寸（背景工人決定車停哪裡用的），不拆模型
export async function loadCarSizes() { const D = await json('cars.json'); for (const [type, M] of Object.entries(D.cars)) if (CAR_TYPES[type]) derive(Object.assign(CAR_TYPES[type], M.dims)); }

export async function loadCars() {
  const [D, tex] = await Promise.all([
    json('cars.json'),
    texture('cars_atlas.jpg'),
  ]);
  tex.flipY = false; tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4;
  atlas = tex; plateInfo = D.plate;
  const pal = D.mats.map(([name, hex, rough, metal, emis]) => { const c = new THREE.Color(hex); return { name, c: [c.r, c.g, c.b, D.glass[name] ?? 1], rough, metal, emis: name === 'plate' ? 1 : emis }; });
  const raw = (b64) => { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
  const sb = raw(D.shared.b64), W = D.shared.wheels;
  SHARED = { wheels: {} };
  for (const k in W) SHARED.wheels[k] = W[k].map((g) => unpack(sb, g, pal, false));
  for (const k of ['steer', 'seat', 'bench']) SHARED[k] = unpack(sb, D.shared[k], pal, false);
  for (const [type, M] of Object.entries(D.cars)) {
    if (!CAR_TYPES[type]) continue;
    const buf = raw(M.b64);
    MODELS[type] = { seats: M.seats, lods: M.lods.map((o) => { const r = {}; for (const k in o) r[k] = unpack(buf, o[k], pal, k === 'glass', M.unit); return r; }) };
    derive(Object.assign(CAR_TYPES[type], M.dims));
  }
}

// 一包 → { pos, nor, col, mat, uv, idx }。half：只存左半邊，右半邊在這裡鏡射出來
function unpack(buf, g, pal, alpha, unit = 1e-4) {
  const nc = alpha ? 4 : 3, parts = [];
  for (const [kind, h] of Object.entries(g)) {
    const P = new Int16Array(buf, h.p, h.n * 3), N = new Int8Array(buf, h.q, h.n * 3), M = new Uint8Array(buf, h.m, h.n), A = new Uint8Array(buf, h.a, h.n);
    const U = h.nt ? new Uint16Array(buf, h.u, h.nt * 2) : null, I = new Uint16Array(buf, h.i, h.t * 3);
    for (const sx of kind === 'half' ? [1, -1] : [1]) parts.push({ h, P, N, M, A, U, I, sx });
  }
  const nv = parts.reduce((a, p) => a + p.h.n, 0), nt = parts.reduce((a, p) => a + p.h.t, 0);
  const o = { pos: new Float32Array(nv * 3), nor: new Float32Array(nv * 3), col: new Uint16Array(nv * nc), mat: new Uint8Array(nv * 4), uv: new Uint16Array(nv * 2), idx: new Uint32Array(nt * 3), nc };
  let v = 0, t = 0;
  for (const { h, P, N, M, A, U, I, sx } of parts) {
    for (let i = 0; i < h.n; i++) {
      const k = v + i, m = pal[M[i]];
      o.pos[k * 3] = P[i * 3] * unit * sx; o.pos[k * 3 + 1] = P[i * 3 + 1] * unit; o.pos[k * 3 + 2] = P[i * 3 + 2] * unit;
      o.nor[k * 3] = (N[i * 3] / 127) * sx; o.nor[k * 3 + 1] = N[i * 3 + 1] / 127; o.nor[k * 3 + 2] = N[i * 3 + 2] / 127;
      for (let c = 0; c < nc; c++) o.col[k * nc + c] = Math.round(m.c[c] * 65535);
      o.mat[k * 4] = m.rough * 255; o.mat[k * 4 + 1] = m.metal * 255; o.mat[k * 4 + 2] = m.emis * 255; o.mat[k * 4 + 3] = A[i];
      const tx = i < h.nt; // 沒有貼圖的指到圖集右下角的白點
      o.uv[k * 2] = tx ? U[i * 2] : 65300; o.uv[k * 2 + 1] = tx ? U[i * 2 + 1] : 65300;
    }
    for (let i = 0; i < h.t; i++) for (let c = 0; c < 3; c++) o.idx[t + i * 3 + (sx < 0 ? 2 - c : c)] = I[i * 3 + c] + v;
    v += h.n; t += h.t * 3;
  }
  return o;
}
// 幾包接成一個幾何；每一包可以帶位移、轉向（輪子、方向盤）
function join(list) {
  const nc = list[0].o.nc, nv = list.reduce((a, { o }) => a + o.pos.length / 3, 0), ni = list.reduce((a, { o }) => a + o.idx.length, 0);
  const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Uint16Array(nv * nc), mt = new Uint8Array(nv * 4), uv = new Uint16Array(nv * 2), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  const a = new THREE.Vector3(), nm = new THREE.Matrix3();
  let v = 0, t = 0;
  for (const { o, m, dark } of list) {
    const n = o.pos.length / 3;
    pos.set(o.pos, v * 3); nor.set(o.nor, v * 3); col.set(o.col, v * nc); mt.set(o.mat, v * 4); uv.set(o.uv, v * 2);
    if (m) {
      nm.getNormalMatrix(m);
      for (let i = v; i < v + n; i++) {
        a.fromArray(pos, i * 3).applyMatrix4(m).toArray(pos, i * 3);
        if (dark) mt[i * 4 + 3] *= dark(pos[i * 3 + 1]);
        a.fromArray(nor, i * 3).applyMatrix3(nm).normalize().toArray(nor, i * 3);
      }
    }
    for (let i = 0; i < o.idx.length; i++) idx[t + i] = o.idx[i] + v;
    v += n; t += o.idx.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, nc, true));
  g.setAttribute('aMat', new THREE.BufferAttribute(mt, 4, true));
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2, true));
  g.setIndex(new THREE.BufferAttribute(idx, 1));
  return g;
}
const STEER_TILT = -0.42; // 方向盤的角度（vehicles.js 的手也是照這個放）
// 車身「其他」那一包 + 座椅
const inside = (type, lod) => [{ o: MODELS[type].lods[lod].rest }, ...(lod === 2 ? MODELS[type].seats.map(([k, x, y, z, w]) => ({ o: SHARED[k], m: new THREE.Matrix4().makeScale(w, 1, 1).setPosition(x, y, z) })) : [])];
// 共用的輪子縮放到這款車的大小；side = -1 是右邊（轉半圈）
const wheelMat = (T, side) => new THREE.Matrix4().makeRotationY(side > 0 ? 0 : Math.PI).scale(new THREE.Vector3(T.tireW / WHEEL_W, T.R / WHEEL_R, T.R / WHEEL_R));
// 開的那一台：車身各包分開，輪子、方向盤自己一個幾何（會轉）
export function carGeometry(type) {
  const M = MODELS[type], L = M.lods[2], T = CAR_TYPES[type];
  if (!M.geo) M.geo = { paint: join([{ o: L.paint }]), rest: join(inside(type, 2)), glass: join([{ o: L.glass }]), wheel: join([{ o: SHARED.wheels[T.wheel][2], m: wheelMat(T, 1) }]), steer: join([{ o: SHARED.steer }]) };
  return M.geo;
}
// 停著的車：輪子、方向盤併進 rest。輪子上半在輪拱裡比較暗
export function parkedCarGeometry(type, lod = 1) {
  const T = CAR_TYPES[type], L = MODELS[type].lods[lod], rest = inside(type, lod);
  const dark = (y) => 1 - 0.55 * clamp((y - T.R * 1.05) / (T.R * 0.7), 0, 1);
  for (const z of [T.axF, T.axR]) for (const s of [1, -1]) rest.push({ o: SHARED.wheels[T.wheel][lod], dark, m: wheelMat(T, s).setPosition(s * (T.track - T.tireW / 2), T.R, z) });
  if (lod === 2) rest.push({ o: SHARED.steer, m: new THREE.Matrix4().makeRotationX(STEER_TILT).setPosition(T.hip[0], T.hip[1] + 0.3, T.hip[2] + 0.43) });
  return { paint: join([{ o: L.paint }]), rest: join(rest), glass: L.glass ? join([{ o: L.glass }]) : null };
}

// 材質：粗糙度、金屬感、發光、明暗寫在頂點上（aMat），所以「其他」那一包不管有幾種東西都只要一個材質。
// 泥水照車子自己的高度算（不看世界高度，斜坡上、開動的時候才不會跑）
// 透明漆：車漆上面再反射一次周圍——地面、街邊的房子（暗）、地平線的亮帶、藍天。用算的不用貼圖：便宜，而且比環境貼圖清楚，車身的弧度才看得出來
const COAT = `
  { vec3 kR3 = inverseTransformDirection(reflect(-geometry.viewDir, geometry.normal), viewMatrix);
    float kV = 1.0 - saturate(dot(geometry.normal, geometry.viewDir));
    vec3 kS3 = mix(vec3(0.05, 0.044, 0.036), vec3(0.16, 0.143, 0.123), smoothstep(-0.25, 0.0, kR3.y));
    kS3 = mix(kS3, vec3(2.3, 2.2, 2.0), smoothstep(0.05, 0.20, kR3.y));
    kS3 = mix(kS3, vec3(0.34, 0.43, 0.56), smoothstep(0.20, 0.46, kR3.y));
    float kF = (0.05 + 0.60 * kV * kV * kV * kV) * step(vMat.x, 0.6); // 帆布沒有透明漆
    reflectedLight.indirectDiffuse *= 1.0 - 0.6 * kF;
    reflectedLight.indirectSpecular += kS3 * kF * vMat.w * vMat.w; }`;
function patch(m, kind, plate) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uPlate = plate;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat;\nvarying vec4 vMat;\nvarying vec3 kL;\nvarying vec4 kFix;\nuniform float uPlate;\n#ifdef USE_INSTANCING\nattribute float aPlate;\n#endif')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
      vMat = aMat; kL = position;
      ${kind === 'paint' ? 'kFix = vec4(color.rgb, step(0.95, aMat.z)); vMat.z = 0.0;' : ''}
      #if defined(USE_UV) && defined(USE_MAP)
      if (aMat.z > 0.95) {
        #ifdef USE_INSTANCING
        float pk = aPlate;
        #else
        float pk = uPlate;
        #endif
        vUv += vec2(mod(pk, ${plateInfo.cols}.0) * ${(plateInfo.w / plateInfo.size).toFixed(5)}, floor(pk / ${plateInfo.cols}.0 + 0.001) * ${(plateInfo.h / plateInfo.size).toFixed(5)});
        vMat.z = 0.0;
      }
      #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMat;\nvarying vec3 kL;\nvarying vec4 kFix;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      ${kind === 'paint' ? 'diffuseColor.rgb = mix(diffuseColor.rgb, kFix.rgb, kFix.w);' : ''}
      vec3 kEmis = diffuseColor.rgb * vMat.z;
      ${kind === 'glass' ? '' : `{ float kD = sin(kL.x * 3.1 + kL.z * 2.3) * 0.5 + sin(kL.z * 5.7 - kL.x * 1.7) * 0.5;
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.30, 0.26, 0.20) * (0.2 + 0.8 * max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))), (1.0 - smoothstep(0.12, 0.62, kL.y + kD * 0.05)) * 0.20);
        diffuseColor.rgb *= 0.86 * mix(0.35, 1.0, vMat.w); }`}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vMat.x + (1.0 - smoothstep(0.1, 0.5, kL.y)) * 0.12, 0.04, 1.0);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMat.y;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += kEmis;')
      .replace('#include <lights_physical_fragment>', `#include <lights_physical_fragment>
      ${kind === 'glass' ? '' : 'if (vMat.x > 0.46) material.specularColor *= 0.35;'}`) // 沒上漆的塑膠、橡膠：太陽下不要整片泛白
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n reflectedLight.indirectDiffuse *= vMat.w; reflectedLight.indirectSpecular *= vMat.w * vMat.w;' + (kind === 'paint' ? COAT : ''))
      .replace('#include <output_fragment>', (kind === 'glass' ? 'reflectedLight.directSpecular *= 0.12; vec3 kS = reflectedLight.directSpecular + reflectedLight.indirectSpecular; diffuseColor.a = clamp(diffuseColor.a + max(kS.r, max(kS.g, kS.b)) * 0.9, 0.0, 1.0);\n' : '') + '#include <output_fragment>');
  };
  m.customProgramCacheKey = () => 'kr-car-' + kind;
  return m;
}
// 一組材質：{ paint, rest, glass }。plate：車牌號碼（0–15；整排停著的車用每一台自己的 aPlate）
export function carMaterials(color = 0xffffff, plate = 0) {
  const u = { value: plate };
  return {
    paint: patch(new THREE.MeshStandardMaterial({ color, vertexColors: true }), 'paint', u),
    rest: patch(new THREE.MeshStandardMaterial({ vertexColors: true, map: atlas }), 'solid', u),
    glass: patch(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false }), 'glass', u),
  };
}
