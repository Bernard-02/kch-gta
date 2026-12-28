// 汽車車身。兩種做法並存：
//   新的（cars.json 裡有的車款）：用 Blender 的工具離線做好（tools/cars/，說明在那裡的檔頭），這裡只讀資料、組成幾何和材質。
//   舊的（SPEC 裡還有 top / belt / w… 曲線的車款）：用「一片一片橫切面」疊出來的殼，細節貼在表面上。全部重做完就可以刪掉。
// 每一款都是原創，比例參考馬來西亞路上最常見的車型。車頭朝 +Z，右駕。
import { clamp, lerp } from './util.js';
const THREE = window.THREE;

// 折線函數：pts = [[z, 值], ...]
function curve(pts) {
  const p = pts.slice().sort((a, b) => a[0] - b[0]);
  const f = (z) => {
    if (z <= p[0][0]) return p[0][1];
    for (let i = 1; i < p.length; i++) if (z <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (z - p[i - 1][0]) / (p[i][0] - p[i - 1][0]));
    return p[p.length - 1][1];
  };
  f.keys = p.map((q) => q[0]);
  return f;
}

// ------------------------------------------------------------ 車款
// top：車身中線的上緣高度；belt：車窗下緣；w：腰線半寬；wr：車頂（或引擎蓋）邊緣半寬；bot：車身下緣
const SPEC = {
  // ---- 已經重做的：外型、尺寸、駕駛座位置都在 tools/cars/models/<車款>.py，這裡只有名字和開起來的手感
  hatch: { label: '國民掀背車', mass: 1000, maxSpeed: 43, accel: 7.2, cam: [7.6, 1.35] },
  sedan: { label: '國產房車', mass: 1080, maxSpeed: 46, accel: 7.4, cam: [8, 1.35] },
  pickup: { label: '四驅皮卡', mass: 1900, maxSpeed: 44, accel: 6.8, cam: [9.2, 1.6], maxSteer: 0.52 },
  besar: { label: '中大型房車', mass: 1480, maxSpeed: 53, accel: 7.8, cam: [8.6, 1.35], maxSteer: 0.55 },
  mini: { label: '迷你小車', mass: 720, maxSpeed: 36, accel: 6.2, cam: [7, 1.3] },
  // ---- 還沒重做的（橫切面的舊做法）
  // 七人座
  mpv: {
    label: '七人座', R: 0.31, axF: 1.38, axR: -1.37, zF: 2.21, zR: -2.21,
    top: [[2.21, 0.85], [2.16, 0.92], [1.95, 0.96], [1.55, 1.015], [1.3, 1.055], [0.95, 1.35], [0.68, 1.585], [0.3, 1.655], [-1.4, 1.665], [-1.85, 1.63], [-1.92, 1.59], [-2.13, 1.08], [-2.19, 1.05], [-2.21, 1.0]],
    belt: [[1.3, 1.015], [0.5, 1.04], [-1.5, 1.065], [-1.9, 1.08], [-2.13, 1.03], [-2.21, 0.95]],
    w: [[2.21, 0.745], [2.16, 0.803], [2.0, 0.842], [1.7, 0.858], [1.3, 0.865], [-1.5, 0.865], [-1.95, 0.855], [-2.12, 0.818], [-2.21, 0.765]],
    wr: [[2.21, 0.61], [1.55, 0.78], [1.3, 0.77], [0.95, 0.68], [0.68, 0.61], [0.3, 0.625], [-1.85, 0.625], [-1.92, 0.6], [-2.13, 0.68], [-2.21, 0.63]],
    bot: [[2.21, 0.28], [2.1, 0.21], [-2.08, 0.21], [-2.21, 0.31]],
    cowl: 1.3, roofF: 0.68, rearT: -1.92, rearB: -2.13, glassR: -1.82, pillars: [0.18, -0.95], seams: [1.2, 0.18, -0.95],
    head: { y0: 0.65, y1: 0.8, inner: 0.52, wrap: 0.46, sweep: 0.09 }, tail: { y0: 0.74, y1: 1.02, inner: 0.74, wrap: 0.16 },
    grille: [0.64, 0.775, 0.48], intake: [0.31, 0.5, 0.66], plateF: 0.565, plateR: 0.72,
    hip: [-0.38, 0.68, 0.45], mass: 1300, maxSpeed: 41, accel: 6.2, cam: [8.4, 1.5],
  },
  // 小型休旅車
  suv: {
    label: '國產休旅車', R: 0.34, axF: 1.28, axR: -1.32, zF: 2.08, zR: -2.1,
    top: [[2.08, 0.96], [2.03, 1.03], [1.8, 1.06], [1.35, 1.1], [1.05, 1.13], [0.7, 1.36], [0.4, 1.56], [0, 1.62], [-0.9, 1.615], [-1.45, 1.57], [-1.62, 1.54], [-1.68, 1.5], [-2.0, 1.13], [-2.08, 1.1], [-2.1, 1.05]],
    belt: [[1.05, 1.085], [0.2, 1.105], [-1.0, 1.15], [-1.6, 1.2], [-2.0, 1.09], [-2.1, 1.0]],
    w: [[2.08, 0.775], [2.03, 0.832], [1.88, 0.866], [1.55, 0.885], [1.2, 0.89], [-1.3, 0.89], [-1.8, 0.88], [-2.02, 0.84], [-2.1, 0.785]],
    wr: [[2.08, 0.64], [1.35, 0.8], [1.05, 0.79], [0.7, 0.68], [0.4, 0.6], [0, 0.615], [-1.45, 0.61], [-1.68, 0.585], [-2.0, 0.69], [-2.1, 0.65]],
    bot: [[2.08, 0.36], [1.96, 0.27], [-1.96, 0.27], [-2.1, 0.38]],
    cowl: 1.05, roofF: 0.4, rearT: -1.68, rearB: -2.0, glassR: -1.55, pillars: [-0.06, -1.0], seams: [0.95, -0.06, -1.0],
    head: { y0: 0.81, y1: 0.915, inner: 0.52, wrap: 0.5, sweep: 0.07 }, tail: { y0: 0.86, y1: 1.02, inner: 0.5, wrap: 0.36 },
    grille: [0.66, 0.9, 0.5], intake: [0.4, 0.57, 0.7], plateF: 0.6, plateR: 0.76, cladding: true,
    hip: [-0.39, 0.7, 0.15], mass: 1350, maxSpeed: 45, accel: 7.6, cam: [8.2, 1.5],
  },
};

export const CAR_TYPES = {};
const derive = (T) => { // 碰撞用的圓、軸距
  T.wheelbase = T.axF - T.axR;
  const c = (T.zF + T.zR) / 2, half = T.L / 2 - 0.85;
  T.circles = T.L > 4.8 ? [c - half, c - half / 3, c + half / 3, c + half] : [c - half, c, c + half];
  T.radius = T.W / 2 + 0.06;
  return T;
};
for (const [name, S] of Object.entries(SPEC)) {
  const T = CAR_TYPES[name] = { ...S, name };
  if (!S.top) continue; // 新的車款：尺寸等 loadCars() 讀到資料再補
  for (const k of ['top', 'belt', 'w', 'wr', 'bot']) T[k] = curve(S[k]);
  T.bed = S.bed ? curve(S.bed) : null;
  T.L = S.zF - S.zR;
  T.W = Math.max(...S.w.map((q) => q[1])) * 2;
  T.H = Math.max(...S.top.map((q) => q[1]));
  T.Ra = S.R + 0.055;
  derive(T);
}

// 路邊、停車場停什麼車、什麼顏色（權重）。小貨車、公車不停路邊。還沒有做的車款自動略過
export const PARK_MIX = { hatch: 22, kecil: 16, sedan: 15, pickup: 12, suv: 9, mpv: 8, besar: 7, mini: 5, van: 4, lama: 2 };
export const PARK_COLORS = [[0xf2f1ec, 32], [0xb9bec3, 24], [0x17181b, 12], [0x6b7278, 10], [0xa3201b, 7], [0x1f4f9c, 6], [0x93805f, 4], [0x1f5d3a, 2], [0x5f1b22, 2], [0xd99a1c, 1]]; // 白、銀灰、黑、灰、紅、藍、金褐、其他
const weighted = (list, r) => { let t = r * list.reduce((a, q) => a + q[1], 0); for (const q of list) if ((t -= q[1]) < 0) return q[0]; return list[0][0]; };
export const parkType = (h) => weighted(Object.entries(PARK_MIX).filter(([t]) => CAR_TYPES[t]), ((h >>> 8) % 997) / 997); // h：這個車位的雜湊值
export const parkColor = (h) => weighted(PARK_COLORS, ((h >>> 16) % 991) / 991);

// ============================================================
// 新的車款：讀 js/data/cars.json（tools/cars/build_cars.py 做的）
// ============================================================
const MODELS = {}; // 車款 → { lods: [遠, 中, 近]（paint / rest / glass）, seats: [[哪一種, x, y, z, 寬度倍數]…] }
let SHARED = null; // 各款共用：wheels[樣式][遠, 中, 近]、steer（方向盤）、seat、bench（座椅）
const WHEEL_R = 0.302, WHEEL_W = 0.185; // 共用的輪子照這個大小做的（tools/cars/parts.py 的 WR、WT）
let atlas = null, plateInfo = { n: 16, cols: 4, y: 768, w: 256, h: 64, size: 1024 };
export const PLATES = 16; // 圖集裡有幾塊車牌（每一台停著的車輪流用）
export const carModel = (type) => MODELS[type];

export async function loadCars() {
  const url = (f) => new URL('data/' + f, import.meta.url).href;
  const [D, tex] = await Promise.all([
    fetch(url('cars.json')).then((r) => { if (!r.ok) throw new Error('cars.json ' + r.status); return r.json(); }),
    new THREE.TextureLoader().loadAsync(url('cars_atlas.jpg')),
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
    MODELS[type] = { seats: M.seats, lods: M.lods.map((o) => { const r = {}; for (const k in o) r[k] = unpack(buf, o[k], pal, k === 'glass'); return r; }) };
    derive(Object.assign(CAR_TYPES[type], M.dims));
  }
}

// 一包 → { pos, nor, col, mat, uv, idx }。half：只存左半邊，右半邊在這裡鏡射出來
function unpack(buf, g, pal, alpha) {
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
      o.pos[k * 3] = P[i * 3] * 1e-4 * sx; o.pos[k * 3 + 1] = P[i * 3 + 1] * 1e-4; o.pos[k * 3 + 2] = P[i * 3 + 2] * 1e-4;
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
function modelParked(type, lod) {
  const T = CAR_TYPES[type], L = MODELS[type].lods[lod], rest = inside(type, lod);
  const dark = (y) => 1 - 0.55 * clamp((y - T.R * 1.05) / (T.R * 0.7), 0, 1);
  for (const z of [T.axF, T.axR]) for (const s of [1, -1]) rest.push({ o: SHARED.wheels[T.wheel][lod], dark, m: wheelMat(T, s).setPosition(s * (T.track - T.tireW / 2), T.R, z) });
  if (lod === 2) rest.push({ o: SHARED.steer, m: new THREE.Matrix4().makeRotationX(STEER_TILT).setPosition(T.hip[0], T.hip[1] + 0.3, T.hip[2] + 0.43) });
  return { paint: join([{ o: L.paint }]), rest: join(rest), glass: L.glass ? join([{ o: L.glass }]) : null, T, model: true };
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
    float kF = 0.05 + 0.60 * kV * kV * kV * kV;
    reflectedLight.indirectDiffuse *= 1.0 - 0.6 * kF;
    reflectedLight.indirectSpecular += kS3 * kF * vMat.w * vMat.w; }`;
function patch(m, kind, plate) {
  m.onBeforeCompile = (s) => {
    s.uniforms.uPlate = plate;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aMat;\nvarying vec4 vMat;\nvarying vec3 kL;\nuniform float uPlate;\n#ifdef USE_INSTANCING\nattribute float aPlate;\n#endif')
      .replace('#include <uv_vertex>', `#include <uv_vertex>
      vMat = aMat; kL = position;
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
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vMat;\nvarying vec3 kL;')
      .replace('#include <color_fragment>', `#include <color_fragment>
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

// 橫切面：右半邊九個點，從車頂中線一路到車身下緣
function section(T, z) {
  const t = T.top(z), w = T.w(z), bot = T.bot(z);
  const b = Math.min(T.belt(z), t - 0.045);
  const wr = Math.min(T.wr(z), w - 0.03);
  const dip = T.bed ? T.bed(z) : 0;
  const yRE = t - 0.04;
  const y3 = Math.max(b, yRE - 0.05), s = clamp((y3 - b) / 0.25, 0, 1);
  const mid = lerp(bot, b, 0.5);
  const P = [
    [0, t - dip], [wr * (dip ? 0.94 : 0.6), t - 0.012 - dip], [wr, yRE],
    [lerp(w - 0.02, wr + 0.03, s), y3], [w - 0.012, b], [w, b - 0.05],
    [w + 0.018, mid], [w + 0.004, bot + 0.09], [w - 0.05, bot],
  ];
  for (const ax of [T.axF, T.axR]) {
    const dz = z - ax;
    if (Math.abs(dz) >= T.Ra) continue;
    const ya = T.R + Math.sqrt(T.Ra * T.Ra - dz * dz);
    for (let k = 5; k < 9; k++) if (P[k][1] < ya) { P[k][1] = Math.min(ya, P[4][1] - 0.01 * (k - 4)); P[k][0] = w + 0.02; }
  }
  return P;
}

// 車身側面在高度 y 的 x（往外推一點點，給貼片用）
function sideX(P, y) {
  for (let k = 2; k < 8; k++) {
    const a = P[k], b = P[k + 1];
    if (y <= a[1] && y >= b[1]) return a[1] === b[1] ? Math.max(a[0], b[0]) : lerp(a[0], b[0], (a[1] - y) / (a[1] - b[1]));
  }
  return y > P[2][1] ? P[2][0] : P[8][0];
}

// 收集三角形：每種材質一組，同位置的頂點共用（才能算出平滑的法線）
class Shell {
  constructor() { this.g = {}; }
  group(k) { return this.g[k] || (this.g[k] = { pos: [], idx: [], map: new Map() }); }
  vert(G, p) {
    const key = `${Math.round(p[0] * 2000)},${Math.round(p[1] * 2000)},${Math.round(p[2] * 2000)}`;
    let i = G.map.get(key);
    if (i === undefined) { i = G.pos.length / 3; G.pos.push(p[0], p[1], p[2]); G.map.set(key, i); }
    return i;
  }
  tri(k, a, b, c, dir) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    if (nx * nx + ny * ny + nz * nz < 1e-12) return;
    const G = this.group(k), ia = this.vert(G, a), ib = this.vert(G, b), ic = this.vert(G, c);
    if (ia === ib || ib === ic || ia === ic) return;
    if (nx * dir[0] + ny * dir[1] + nz * dir[2] < 0) G.idx.push(ia, ic, ib); else G.idx.push(ia, ib, ic);
  }
  quad(k, a, b, c, d, dir) { this.tri(k, a, b, c, dir); this.tri(k, a, c, d, dir); }
  // 兩側各貼一片
  both(k, a, b, c, d, dir) {
    this.quad(k, a, b, c, d, dir);
    const m = (p) => [-p[0], p[1], p[2]];
    this.quad(k, m(a), m(b), m(c), m(d), [-dir[0], dir[1], dir[2]]);
  }
  box(k, cx, cy, cz, sx, sy, sz) {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
    const q = (a, b, c, d, dir) => { // 盒子的角要銳利，所以不共用頂點
      const G = this.group(k), s = G.pos.length / 3;
      G.pos.push(...a, ...b, ...c, ...d);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      const f = (uy * vz - uz * vy) * dir[0] + (uz * vx - ux * vz) * dir[1] + (ux * vy - uy * vx) * dir[2] >= 0;
      if (f) G.idx.push(s, s + 1, s + 2, s, s + 2, s + 3); else G.idx.push(s, s + 2, s + 1, s, s + 3, s + 2);
    };
    q([x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [1, 0, 0]);
    q([x0, y0, z0], [x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [-1, 0, 0]);
    q([x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1], [0, 1, 0]);
    q([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [0, -1, 0]);
    q([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1]);
    q([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [0, 0, -1]);
  }
  geometry(k) {
    const G = this.g[k];
    if (!G || !G.idx.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(G.pos, 3));
    geo.setIndex(G.idx);
    geo.computeVertexNormals();
    return geo;
  }
}

// 輪子：輪胎 + 五爪鋁圈。回傳以輪軸為中心、朝 +X 為外側的零件
function addWheel(S, T, x, z, lod) {
  const detail = lod === 2;
  const R = T.R, tw = R > 0.36 ? 0.25 : 0.2, out = Math.sign(x), n = detail ? 18 : lod === 1 ? 10 : 7;
  if (lod === 0) { // 遠處：一個胎面圓筒加一片輪圈
    const y0 = R, Q = (r, a, xx) => [xx, y0 + Math.sin(a) * r, z + Math.cos(a) * r];
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
      S.quad('tire', Q(R, a0, x - out * tw), Q(R, a1, x - out * tw), Q(R, a1, x), Q(R, a0, x), [0, Math.sin(am), Math.cos(am)]);
      S.tri(i % 2 ? 'rim' : 'tire', Q(R * 0.72, a0, x), Q(R * 0.72, a1, x), [x, y0, z], [out, 0, 0]);
      S.quad('tire', Q(R, a0, x), Q(R, a1, x), Q(R * 0.72, a1, x), Q(R * 0.72, a0, x), [out, 0, 0]);
    }
    return;
  }
  const xi = x - out * tw, y = R, rr = R * 0.66;
  const P = (r, a, xx) => [xx, y + Math.sin(a) * r, z + Math.cos(a) * r];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    const dir = [0, Math.sin(am), Math.cos(am)];
    // 胎面、胎肩、胎壁
    S.quad('tire', P(R, a0, xi + out * 0.02), P(R, a1, xi + out * 0.02), P(R, a1, x - out * 0.03), P(R, a0, x - out * 0.03), dir);
    S.quad('tire', P(R, a0, x - out * 0.03), P(R, a1, x - out * 0.03), P(R - 0.03, a1, x), P(R - 0.03, a0, x), [out, dir[1], dir[2]]);
    S.quad('tire', P(R - 0.03, a0, x), P(R - 0.03, a1, x), P(rr, a1, x - out * 0.004), P(rr, a0, x - out * 0.004), [out, 0, 0]);
    // 輪圈外緣往內凹
    S.quad('rim', P(rr, a0, x - out * 0.004), P(rr, a1, x - out * 0.004), P(rr - 0.02, a1, x - out * 0.045), P(rr - 0.02, a0, x - out * 0.045), [out, -dir[1], -dir[2]]);
    S.tri('rimDark', P(rr - 0.02, a0, x - out * 0.045), P(rr - 0.02, a1, x - out * 0.045), [x - out * 0.05, y, z], [out, 0, 0]);
    if (detail) S.tri('tire', P(R, a0, xi + out * 0.02), P(R, a1, xi + out * 0.02), [xi + out * 0.02, y, z], [-out, 0, 0]);
  }
  // 五根輪爪
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + 0.3, da = 0.2, db = 0.11, xs = x - out * 0.03;
    S.quad('rim', P(0.05, a - 0.5, xs), P(0.05, a + 0.5, xs), P(rr - 0.015, a + db, xs - out * 0.008), P(rr - 0.015, a - db, xs - out * 0.008), [out, 0, 0]);
    void da;
  }
  S.box('rimDark', x - out * 0.022, y, z, 0.02, 0.07, 0.07);
}

// 車殼 + 細節。detail=false 是給整排路邊停車用的省面數版本
// lod：2 = 可以開的車（含車內）；1 = 近處的路邊停車；0 = 遠處的路邊停車（只剩輪廓和車燈）
export function buildCar(type, lod = 2) {
  const T = CAR_TYPES[type], S = new Shell(), detail = lod === 2, fine = lod >= 1;
  const { zF, zR, axF, axR, Ra, R } = T;

  // ---------- 切片位置
  const zs = new Set();
  const addZ = (z) => { if (z <= zF + 1e-6 && z >= zR - 1e-6) zs.add(Math.round(z * 1000) / 1000); };
  for (const k of fine ? ['top', 'belt', 'w', 'wr', 'bot'] : ['top']) T[k].keys.forEach(addZ);
  if (T.bed) T.bed.keys.forEach(addZ);
  addZ(zF); addZ(zR);
  const na = detail ? 10 : fine ? 6 : 2;
  for (const ax of [axF, axR]) for (let i = 0; i <= na; i++) addZ(ax + Ra * Math.cos((i / na) * Math.PI));
  [T.cowl, T.roofF, T.rearT, T.rearB, T.glassR].forEach(addZ);
  if (fine) { addZ(zF - T.head.wrap); addZ(zR + T.tail.wrap); for (const p of T.pillars) { addZ(p + 0.05); addZ(p - 0.05); } }
  const Z = [...zs].sort((a, b) => b - a);
  const secs = Z.map((z) => section(T, z));

  // ---------- 殼
  const cy = (T.H + 0.2) / 2;
  const STRIPS = fine ? [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8]] : [[0, 2], [2, 3], [3, 4], [4, 6], [6, 8]];
  for (let i = 0; i < Z.length - 1; i++) {
    const z0 = Z[i], z1 = Z[i + 1], zm = (z0 + z1) / 2, A = secs[i], B = secs[i + 1];
    const inBed = T.bed && T.bed(zm) > 0.2;
    for (const [k, k2] of STRIPS) {
      let m = 'paint';
      if (k < 2) {
        if ((zm < T.cowl && zm > T.roofF) || (zm < T.rearT && zm > T.rearB)) m = 'glass';
        else if (inBed) m = 'trim';
      } else if (k === 3) {
        m = zm < T.cowl && zm > T.glassR && !(fine && T.pillars.some((p) => Math.abs(zm - p) < 0.05)) ? 'glass' : 'paint';
      } else if (k === 7) m = 'trim';
      else if (T.cladding && k === 6) m = 'trim';
      const a = [A[k][0], A[k][1], z0], b = [A[k2][0], A[k2][1], z0], c = [B[k2][0], B[k2][1], z1], d = [B[k][0], B[k][1], z1];
      const mx = (a[0] + b[0] + c[0] + d[0]) / 4, my = (a[1] + b[1] + c[1] + d[1]) / 4;
      const dir = k < 2 ? [0, 1, 0] : [mx, (my - cy) * 0.3, 0];
      S.both(m, a, b, c, d, dir);
    }
  }
  // 車頭、車尾的封面
  for (const [idx, sgn] of [[0, 1], [Z.length - 1, -1]]) {
    const P = secs[idx], z = Z[idx];
    for (const [k, k2] of STRIPS) {
      const m = k === 7 ? 'trim' : T.chromeBumper && k === 6 ? 'chrome' : 'paint';
      S.quad(m, [-P[k][0], P[k][1], z], [P[k][0], P[k][1], z], [P[k2][0], P[k2][1], z], [-P[k2][0], P[k2][1], z], [0, 0, sgn]);
    }
  }
  // 底盤和輪拱內側（深色），免得從輪拱看穿車身
  const wIn = T.W / 2 - 0.3;
  S.box('trim', 0, T.bot(0) + 0.06, (zF + zR) / 2, T.W - 0.2, 0.1, T.L - 0.3);
  if (fine) for (const ax of [axF, axR]) S.box('trim', 0, R + Ra / 2, ax, wIn * 2, Ra + 0.04, Ra * 2 + 0.1);

  // ---------- 貼片
  const E = 0.007;
  const surf = (z, y, e = E) => { const P = section(T, z); return [sideX(P, y) + e, y, z]; };
  // 沿車身側面的一條帶子：z 從 za 到 zb，上下緣高度由函數決定
  const band = (k, za, zb, yT, yB, e = E, steps = 0) => {
    const n = fine ? steps || Math.max(1, Math.ceil(Math.abs(za - zb) / (detail ? 0.12 : 0.3))) : 1;
    for (let i = 0; i < n; i++) {
      const z0 = lerp(za, zb, i / n), z1 = lerp(za, zb, (i + 1) / n);
      S.both(k, surf(z0, yT(z0), e), surf(z1, yT(z1), e), surf(z1, yB(z1), e), surf(z0, yB(z0), e), [1, 0, 0]);
    }
  };
  // 車頭／車尾平面上的多邊形：點寫成 [寬度比例, 高度]，比例 1 就是車身邊緣
  const face = (k, front, pts, e = E) => {
    const P = front ? secs[0] : secs[secs.length - 1], z = (front ? zF : zR) + (front ? e : -e);
    const q = pts.map(([f, y]) => [f * sideX(P, y), y, z]);
    for (let i = 1; i < q.length - 1; i++) S.tri(k, q[0], q[i], q[i + 1], [0, 0, front ? 1 : -1]);
  };
  const faceBoth = (k, front, pts, e) => { face(k, front, pts, e); face(k, front, pts.map(([f, y]) => [-f, y]), e); };

  // 車頭燈：正面一塊，再沿著葉子板往後收尖
  const H = T.head;
  faceBoth('head', true, [[H.inner, H.y0 + 0.012], [H.inner + 0.04, H.y1 - 0.01], [1, H.y1], [1, H.y0]]);
  band('head', zF, zF - H.wrap, (z) => H.y1 + ((zF - z) / H.wrap) * H.sweep, (z) => lerp(H.y0, H.y1 + H.sweep - 0.012, Math.pow((zF - z) / H.wrap, 0.8)));
  if (fine) faceBoth('amber', true, [[H.inner + 0.3, H.y0 + 0.004], [H.inner + 0.3, H.y0 + 0.034], [0.99, H.y0 + 0.034], [0.99, H.y0 + 0.004]], E * 2);
  // 水箱罩、鍍鉻飾條、廠徽
  const [gy0, gy1, gf] = T.grille;
  face('grille', true, [[-gf, gy1], [gf, gy1], [gf - 0.05, gy0], [-(gf - 0.05), gy0]]);
  if (fine) face('chrome', true, [[-gf, gy1 + 0.012], [gf, gy1 + 0.012], [gf, gy1 - 0.014], [-gf, gy1 - 0.014]], E * 2);
  if (detail) for (let i = 1; i < 4; i++) { const y = lerp(gy0, gy1, i / 4); face('trim2', true, [[-gf + 0.04, y + 0.006], [gf - 0.04, y + 0.006], [gf - 0.04, y - 0.006], [-gf + 0.04, y - 0.006]], E * 2); }
  const by = (gy0 + gy1) / 2;
  if (fine) face('chrome', true, [[-0.075, by + 0.03], [0.075, by + 0.03], [0.1, by], [0.075, by - 0.03], [-0.075, by - 0.03], [-0.1, by]], E * 3);
  // 下進氣口和霧燈
  const [iy0, iy1, inf] = T.intake;
  face('grille', true, [[-inf, iy1], [inf, iy1], [inf - 0.1, iy0], [-(inf - 0.1), iy0]]);
  if (fine) faceBoth('head', true, [[inf + 0.06, iy1 - 0.02], [inf + 0.2, iy1 - 0.02], [inf + 0.18, iy1 - 0.075], [inf + 0.06, iy1 - 0.075]], E * 2);
  // 車牌（前）
  const pw = 0.235 / sideX(secs[0], T.plateF);
  face('plate', true, [[-pw, T.plateF + 0.058], [pw, T.plateF + 0.058], [pw, T.plateF - 0.058], [-pw, T.plateF - 0.058]], E * 3);

  // 尾燈：車尾一塊，再繞到側面
  const Q = T.tail;
  faceBoth('tail', false, [[Q.inner, Q.y0 + 0.01], [Q.inner, Q.y1 - 0.012], [1, Q.y1], [1, Q.y0]]);
  band('tail', zR, zR + Q.wrap, () => Q.y1, (z) => lerp(Q.y0, Q.y1 - 0.03, Math.pow((z - zR) / Q.wrap, 0.9)));
  if (fine) faceBoth('amber', false, [[Q.inner + 0.03, Q.y0 + 0.02], [Q.inner + 0.03, Q.y0 + 0.055], [0.97, Q.y0 + 0.055], [0.97, Q.y0 + 0.02]], E * 2);
  if (fine) faceBoth('white', false, [[Q.inner + 0.03, Q.y0 + 0.062], [Q.inner + 0.03, Q.y0 + 0.09], [0.97, Q.y0 + 0.09], [0.97, Q.y0 + 0.062]], E * 2);
  // 後車牌、牌上方的飾條、後保桿下緣和反光片
  const Pr = secs[secs.length - 1], rw = 0.235 / sideX(Pr, T.plateR);
  if (fine) face('trim', false, [[-rw * 1.3, T.plateR + 0.085], [rw * 1.3, T.plateR + 0.085], [rw * 1.2, T.plateR - 0.075], [-rw * 1.2, T.plateR - 0.075]]);
  face('plate', false, [[-rw, T.plateR + 0.058], [rw, T.plateR + 0.058], [rw, T.plateR - 0.058], [-rw, T.plateR - 0.058]], E * 3);
  if (fine) face('chrome', false, [[-rw * 1.5, T.plateR + 0.115], [rw * 1.5, T.plateR + 0.115], [rw * 1.5, T.plateR + 0.09], [-rw * 1.5, T.plateR + 0.09]], E * 2);
  const ry = T.bot(zR) + 0.13;
  if (fine) faceBoth('tail', false, [[0.62, ry + 0.02], [0.9, ry + 0.02], [0.9, ry - 0.02], [0.62, ry - 0.02]], E * 2);
  if (detail) S.box('chrome', T.W / 2 - 0.42, T.bot(zR) + 0.02, zR + 0.08, 0.07, 0.05, 0.2); // 排氣管

  const beltY = (z) => Math.min(T.belt(z), T.top(z) - 0.045);
  if (fine) {
  // 側面：窗下緣的膠條、B 柱、門縫、門把、方向燈
  band('trim', T.cowl - 0.02, T.glassR, (z) => beltY(z) + 0.012, (z) => beltY(z) - 0.014);
  for (const p of T.pillars) {
    const P = section(T, p);
    S.both('trim', [P[3][0] + E, P[3][1] - 0.004, p + 0.05], [P[3][0] + E, P[3][1] - 0.004, p - 0.05], [P[4][0] + E, P[4][1], p - 0.05], [P[4][0] + E, P[4][1], p + 0.05], [1, 0, 0]);
  }
  for (const zs2 of T.seams) {
    const arch = Math.min(Math.abs(zs2 - axF), Math.abs(zs2 - axR)) < Ra ? R + Math.sqrt(Math.max(0, Ra * Ra - Math.pow(Math.min(Math.abs(zs2 - axF), Math.abs(zs2 - axR)), 2))) + 0.03 : 0;
    band('seam', zs2 + 0.006, zs2 - 0.006, (z) => beltY(z) - 0.02, (z) => Math.max(T.bot(z) + 0.1, arch), 0.004, 1);
  }
  band('seam', T.seams[0], T.seams[T.seams.length - 1], (z) => T.bot(z) + 0.112, (z) => T.bot(z) + 0.1, 0.004);
  for (let i = 1; i < T.seams.length; i++) {
    const z = T.seams[i] + 0.2, y = beltY(z) - 0.1;
    band('handle', z + 0.075, z - 0.075, () => y + 0.02, () => y - 0.02, 0.022, 1);
  }
  // 車身側面的一道折線，從前輪拱後面拉到尾燈
  band('seam', axF - Ra - 0.06, axR - Ra * 0.2, (z) => beltY(z) - 0.2, (z) => beltY(z) - 0.208, 0.004);
  band('amber', axF - 0.02, axF - 0.12, (z) => beltY(z) - 0.1, (z) => beltY(z) - 0.135, E, 1);
  if (T.cladding) for (const ax of [axF, axR]) { // 輪拱的黑色護板
    const n = detail ? 10 : 6;
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI, a1 = ((i + 1) / n) * Math.PI;
      const p = (a, r) => { const z = ax + Math.cos(a) * r, y = R + Math.sin(a) * r; return [T.w(z) + 0.03, Math.max(y, T.bot(z) + 0.02), z]; };
      S.both('trim', p(a0, Ra + 0.075), p(a1, Ra + 0.075), p(a1, Ra - 0.005), p(a0, Ra - 0.005), [1, 0, 0]);
    }
  }
  // 後照鏡
  const mz = T.cowl - 0.2, mb = beltY(mz), mw = T.w(mz);
  for (const sd of [1, -1]) {
    S.box('paint', sd * (mw + 0.1), mb + 0.075, mz, 0.17, 0.105, 0.075);
    S.box('trim', sd * (mw + 0.02), mb + 0.04, mz + 0.01, 0.07, 0.035, 0.04);
    S.box('mirror', sd * (mw + 0.1), mb + 0.075, mz - 0.04, 0.14, 0.08, 0.004);
  }
  // 雨刷、天線、第三煞車燈
  if (detail) {
    const wz = T.cowl - 0.06, wy = T.top(wz) + 0.012;
    for (const [x0, x1] of [[-0.55, -0.05], [0.0, 0.5]]) {
      const a = [x0 * 0.9, wy, wz + 0.03], b = [x1 * 0.9, T.top(wz - 0.12) + 0.012, wz - 0.12];
      S.quad('trim', [a[0], a[1], a[2] + 0.012], [b[0], b[1], b[2] + 0.012], [b[0], b[1], b[2] - 0.012], [a[0], a[1], a[2] - 0.012], [0, 1, 0.5]);
    }
    if (!T.bed) {
      const az = T.rearT + 0.25;
      S.box('trim', 0, T.top(az) + 0.07, az, 0.014, 0.16, 0.014);
      S.box('tail', 0, T.top(T.rearT + 0.02) - 0.035, T.rearT - 0.012, 0.3, 0.022, 0.02);
    }
  }
  if (T.bed) {
    // 貨斗內壁、尾門把手、車頂後方的煞車燈
    S.box('trim', 0, T.top(-1.6) - 0.4, (T.bed.keys[0] + zR) / 2, T.W - 0.24, 0.02, T.bed.keys[0] - zR - 0.1);
    S.box('glass', 0, 1.56, -0.668, 1.06, 0.3, 0.012);
    S.box('trim', 0, 1.1, zR - 0.006, 0.2, 0.04, 0.02);
  }

  }

  // ---------- 輪子
  const wheels = [];
  for (const [ax, steer] of [[axF, true], [axR, false]]) for (const sd of [1, -1]) {
    const x = sd * (T.w(ax) + 0.012);
    wheels.push({ x, z: ax, steer });
  }

  // ---------- 車內（只有可以開的車才做）
  if (detail) {
    const [sx, hy, sz] = T.hip, fy = T.bot(0) + 0.14, cb = beltY(0);
    S.box('cabin', 0, fy, (T.cowl + T.glassR) / 2, T.W - 0.3, 0.04, T.cowl - T.glassR);
    S.box('cabin', 0, cb - 0.1, T.cowl - 0.12, T.W - 0.36, 0.22, 0.3); // 儀表板
    for (const x of [sx, -sx]) {
      S.box('seat', x, hy - 0.15, sz + 0.12, 0.46, 0.12, 0.5);
      S.box('seat', x, hy + 0.2, sz - 0.2, 0.44, 0.6, 0.1);
      S.box('seat', x, hy + 0.58, sz - 0.22, 0.2, 0.15, 0.08);
    }
    if (T.glassR < sz - 1.05) S.box('seat', 0, hy + 0.05, sz - 1.0, T.W - 0.5, 0.52, 0.2);
  }
  return { T, S, wheels };
}

const COLORS = {
  trim: 0x16181b, trim2: 0x30343a, seam: 0x0d0e10, grille: 0x0c0d0f, glass: 0x1a2a33, head: 0xf1efe4, tail: 0xc8261e, amber: 0xf09a1a, white: 0xe8e6de,
  chrome: 0xc9ced3, handle: 0x2a2d31, plate: 0x0c0c0d, tire: 0x1a1b1e, rim: 0xb9bfc4, rimDark: 0x34373c, mirror: 0x9fb4c2, cabin: 0x25272b, seat: 0x3a3d42,
};
export const PART_COLORS = COLORS;

// 路邊停車用：整台車只有兩個幾何（烤漆；其他全部寫進頂點色）。新的車款 lod 2 多一包 glass（透明的車窗和燈罩），而且 model = true（要用 carMaterials 的材質）
export function parkedCarGeometry(type, lod = 1) {
  if (MODELS[type]) return modelParked(type, lod);
  const { T, S, wheels } = buildCar(type, lod);
  for (const w of wheels) addWheel(S, T, w.x, w.z, lod);
  const p = [], n = [], c = [], col = new THREE.Color();
  for (const k of Object.keys(S.g)) {
    if (k === 'paint') continue;
    const geo = S.geometry(k);
    if (!geo) continue;
    const g = geo.toNonIndexed(), pos = g.attributes.position.array, nor = g.attributes.normal.array;
    col.set(COLORS[k]);
    for (let i = 0; i < pos.length; i++) { p.push(pos[i]); n.push(nor[i]); }
    for (let i = 0; i < pos.length / 3; i++) c.push(col.r, col.g, col.b);
  }
  const rest = new THREE.BufferGeometry();
  rest.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  rest.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  rest.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return { paint: S.geometry('paint'), rest, T };
}

export { addWheel, Shell };
