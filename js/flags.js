// 店家、飯店的旗（第 36 版；使用者 2026-12-29：「有些挂在店家的旗幟，現在應該都會符合物理效果，會往下垂，然後會飄才對」）。
// 每一支都是真的布：固定邊穿在旗桿上，沒有風的時候整面垂下來、摺成幾道，一陣風來才慢慢飄起、再落下。每一支的時間差和強弱不一樣。
// 地標模組用 kit.flags.add({...}) 登記，world.js 最後用 buildFlags() 一次蓋好：全城的旗共用一張小圖集、近的一次 draw call、遠的一次 draw call（格數少、不投影子）。
//
//   kit.flags.add({
//     at: [x, y, z],        // 旗桿根部（世界座標，y 照「地面在 0」寫，跟 F.p()、G.p() 給的一樣；抬高由這裡加）
//     dir: [dx, dy, dz],    // 旗桿的方向（不用單位長）。斜插的 [往外, 往上…]、直立的 [0, 1, 0]、橫的桿子（旗從上緣垂下來）也可以
//     len: 1.6,             // 旗桿長（公尺）
//     h: 0.6, w: 1.1,       // 旗子：h 固定邊（沿著桿子）、w 飄出去的長度
//     art: 'my',            // 'my' 馬來西亞、'sw' 砂拉越、'#c8202c' 素色、或自己畫 (g, W, H) => {…}（左上角 = 桿頂那一角；沒塗到的地方是透明的，可以做三角旗）
//     top: 0.05,            // 旗子上緣離桿頂多遠
//     pole: '#d9dad8',      // 桿子顏色；false = 桿子自己另外畫好了
//     r: 0.018, ball: true, // 桿子粗細、頂端的金色桿頭
//     turn: true,           // 旗子的「上緣」掛在桿子上（橫桿、從上面垂下來的小旗）：圖案轉九十度，桿子的方向 = 旗面由左到右
//     to: [nx, nz],         // 風把旗吹往哪個水平方向（不給就照全城的風向；貼著牆橫掛的旗一定要給「離開牆」的方向）
//     lift: 1, fold: 1,     // 飄多高（0～1.2）、垂下來時摺多深（0～1.2）
//   })
// 一串三角彩旗：kit.flags.string([[x, y, z], …], { cols: ['#d8322a', …], drop: 0.27, fill: 1, from: 0 })——兩點之間掛一面，顏色輪流；'a,b,c' = 橫條紋。只在附近畫，另外一次 draw call。
import { WIND } from './cloth.js';
import { canvasTexture } from './util.js';
import { pixelTexture } from './pack.js';
const THREE = window.THREE;

// ---------------------------------------------------------------- 圖案
const starPath = (g, x, y, R, r, n, a0 = 0) => { g.beginPath(); for (let i = 0; i < n * 2; i++) { const t = a0 + Math.PI * i / n, q = i % 2 ? r : R; g.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); } g.fill(); };
export const ART = {
  my: (g, W, H) => {   // 馬來西亞：十四條紅白、藍底黃色新月和十四角星
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? '#f6f4ee' : '#c8202c'; g.fillRect(0, H * i / 14, W, H / 14 + 1); }
    g.fillStyle = '#1b2a6b'; g.fillRect(0, 0, W * 0.5, H * 8 / 14);
    g.fillStyle = '#f5c518'; g.beginPath(); g.arc(W * 0.19, H * 0.285, H * 0.2, 0, 7); g.fill(); g.fillStyle = '#1b2a6b'; g.beginPath(); g.arc(W * 0.222, H * 0.285, H * 0.172, 0, 7); g.fill();
    g.fillStyle = '#f5c518'; starPath(g, W * 0.325, H * 0.285, H * 0.155, H * 0.08, 14);
  },
  sw: (g, W, H) => {   // 砂拉越：黃底、上黑下紅兩道斜帶（2026-07 空拍的大旗）、中間九角星
    g.fillStyle = '#f2c200'; g.fillRect(0, 0, W, H); const tri = (c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y]) => g.lineTo(x * W, y * H)); g.fill(); };
    tri('#17171a', [[0, 0], [0.17, 0], [1, 0.84], [1, 1]]); tri('#c8202c', [[0, 0], [1, 1], [0.83, 1], [0, 0.16]]);
    g.fillStyle = '#f2c200'; starPath(g, W / 2, H / 2, H * 0.2, H * 0.1, 9, -Math.PI / 2);
  },
};
const COLS = 5, ROWS = 10, CW = 200, CH = 100;       // 圖集：50 格

// ---------------------------------------------------------------- 登記（createKit 裡呼叫；rod、C 由 lmkit 給，免得兩個檔案互相 import）
export function flagSet(kit, rod, C) {
  const list = [], mini = [], cells = [];
  const cell = (art, ratio, turn) => {
    const key = (typeof art === 'string' ? '' : ratio.toFixed(2)) + (turn ? 'T' : ''); let i = cells.findIndex((c) => c.art === art && c.key === key);
    if (i < 0) { if (cells.length >= COLS * ROWS) { console.warn('旗子的圖集滿了（js/flags.js 的 ROWS 要加大）'); return 0; } i = cells.push({ art, key, ratio, turn }) - 1; }
    return i;
  };
  let id = 0;
  return {
    list, mini, cells,
    string(P, o) { for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), f = o.fill ?? 1, e = [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * (1 - f) / 2); this.add({ at: e, dir: [b[0] - a[0], b[1] - a[1], b[2] - a[2]], len: L * f, top: 0, h: L * f, w: o.drop, art: 'tri:' + o.cols[(i + (o.from || 0)) % o.cols.length], turn: true, pole: false, lift: 0.55, fold: 0, mini: true }); } },
    add(o) {
      const [dx, dy, dz] = o.dir, l = Math.hypot(dx, dy, dz) || 1, d = [dx / l, dy / l, dz / l], len = o.len, top = o.top ?? 0.05, base = kit.baseY || 0, h = o.h, w = o.w, a = o.at, r = o.r ?? 0.018, k = ++id;
      const P = (t) => [a[0] + d[0] * t, a[1] + d[1] * t, a[2] + d[2] * t];
      if (o.pole !== false) {   // 桿子放進店屋那種「近的才畫」的合併網格
        const B = kit.fine.get(a[0], a[2], 'prop'), c = typeof o.pole === 'string' ? C(o.pole) : o.pole || C('#d9dad8'); rod(B, P(0), P(len), r, r * 0.8, c, { seg: 5 });
        if (o.ball !== false) rod(B, P(len - r), P(len + r * 2.6), r * 2, r * 0.9, C('#d8b04a'), { seg: 5 });
      }
      // 桿子的水平方向 hp、旗子被風吹去的水平方向 e：風大致由西往東，桿子斜著的話只留跟桿子垂直的那一份
      const c = Math.hypot(d[0], d[2]), q = P(len - top), rnd = (n) => { const v = Math.sin(k * 127.1 + n * 311.7) * 43758.5453; return v - Math.floor(v); };
      let wx = 1, wz = 0.35 + 0.5 * (rnd(1) - 0.5), hx, hz; if (o.to) { [wx, wz] = o.to; }
      if (c > 0.03) { hx = d[0] / c; hz = d[2] / c; } else { const m = Math.hypot(wx, wz); hx = wz / m; hz = -wx / m; }
      const side = -hz * wx + hx * wz >= 0 ? 1 : -1;       // 局部座標：X = hp、Y = 上、Z = X×Y；旗子往 side·Z 飄
      (o.mini ? mini : list).push({ x: q[0], y: q[1] + base, z: q[2], hx, hz, dim: [h, w, c, d[1]], cell: cell(o.art, w / h, !!o.turn), prm: [rnd(2) * 6.283 - (q[0] * 0.9 + q[2] * 0.4) * 0.03, (o.lift ?? 1) * (0.82 + 0.3 * rnd(3)), side, o.fold ?? 1], R: w + h });
    },
  };
}

// ---------------------------------------------------------------- 布的形狀（頂點著色器）
// 幾何：x = 離固定邊幾成（0～1）、y = 沿固定邊由下往上幾成（0～1）。
// 每一條橫紗從桿子上的一點出發，照「跟鉛直線夾幾度」一段一段往外走（長度固定，所以布不會被拉長）：
//   夾角平常接近 0（垂直往下），風大的時候變大（往旁邊飄起來），外端比固定邊慢半拍；再加上順著布往外跑的波。
//   沿著桿子的方向，垂下來時摺成一道一道（像窗簾），風把布撐開時摺痕變淺；摺進去的寬度照弧長縮（貝索函數 J0、J1、J2 的前幾項）。
const GLSL = `
attribute vec4 fDim; attribute vec4 fUV; attribute vec4 fPrm; uniform float kT; varying float kFold;
float gW0, gW1, gSway;
float gust(float t) { float p = fPrm.x; return smoothstep(0.02, 1.15, 0.24 + 0.6 * sin(t * 0.43 + p) + 0.42 * sin(t * 0.71 + p * 1.9 + 1.0) + 0.34 * sin(t * 0.17 + p * 0.7)); }
vec3 flagAt(float l, float s) {
  float H = fDim.x, W = fDim.y, c = fDim.z, sn = fDim.w, L = l * W, side = fPrm.z, up = smoothstep(0.8, 1.0, sn), t = kT, ph = fPrm.x;
  float rest = mix(0.035, 0.2, up), a0 = rest + fPrm.y * 1.22 * gW0 + gSway, a1 = rest * 0.6 + fPrm.y * 0.98 * gW1 + gSway * 1.8;
  vec3 p = vec3(c, sn, 0.0) * (s - 1.0) * H, T = vec3(0.0, -1.0, 0.0);
  float dl = L / 6.0, w = gW0, fp = 0.0;
  for (int i = 0; i < 6; i++) {
    float q = (float(i) + 0.5) * dl, u = q / W, g = smoothstep(0.0, 0.22, u); w = mix(gW0, gW1, u);
    float phi = mix(a0, a1, u) + w * 0.2 * g * sin(5.2 * u - 4.6 * t + ph + 0.8 * s);
    fp = 6.2832 * (1.7 * u + 0.1 * s) + ph + 0.35 * sin(0.5 * t + ph);      // 直立的桿子：垂下來時一道一道直的摺痕，貼著桿子
    float be = g * (up * (1.0 - 0.8 * w) * 1.05 * fPrm.w * sin(fp) + (0.12 + 0.5 * w) * sin(6.6 * u - 5.3 * t + 1.7 * s + ph * 1.3));
    T = vec3(0.0, -cos(phi), sin(phi)); vec3 B = normalize(mix(vec3(1.0, 0.0, 0.0), vec3(sn, -c, 0.0), w));
    p += normalize(T * cos(be) + B * sin(be)) * dl;
  }
  float psi = fPrm.w * 1.36 * smoothstep(0.0, 0.42, l) * (1.0 - 0.86 * w) * smoothstep(0.02, 0.3, c), k = 6.2832 * 1.6, a = k * s + ph + 0.5 * sin(0.37 * t + ph) + 0.9 * l, x2 = psi * psi;
  float J0 = 1.0 - x2 * 0.25 + x2 * x2 / 64.0, J1 = psi * (0.5 - x2 / 16.0 + x2 * x2 / 384.0), J2 = x2 * (0.125 - x2 / 96.0), span = H * max(c, 0.35 * (1.0 - up));
  p.x += span * ((s - 0.62) * (J0 - 1.0) + J2 / k * sin(2.0 * a));
  p += vec3(0.0, T.z, -T.y) * (-span * 2.0 * J1 / k * cos(a));
  kFold = (-J1 * 1.7 * cos(a) + up * (1.0 - w) * 0.8 * cos(fp)) * smoothstep(0.05, 0.3, l);
  p.z += up * 0.04; p.z *= side; kFold *= side;
  if (up > 0.5) { float r = 0.4 * sin(0.19 * t + ph), cr = cos(r), sr = sin(r); p.xz = vec2(cr * p.x - sr * p.z, sr * p.x + cr * p.z); }                                                                        // 風向慢慢轉
  return p;
}
void flagWind() { gW0 = gust(kT); gW1 = gust(kT - 0.6); gSway = 0.035 * sin(1.25 * kT + fPrm.x * 2.0) + 0.02 * sin(2.3 * kT + fPrm.x); }`;
const NRM = `flagWind(); float fe = 0.03, f1 = position.x > 0.5 ? -fe : fe, f2 = position.y > 0.5 ? -fe : fe;
vec3 fA1 = flagAt(position.x + f1, position.y), fA2 = flagAt(position.x, position.y + f2), kP = flagAt(position.x, position.y);
vec3 objectNormal = normalize(cross((fA1 - kP) * sign(f1), (fA2 - kP) * sign(f2)));`;
const UV = '#ifdef USE_UV\n vUv = mix(fUV.xy, fUV.zw, uv);\n#endif';

function materials(map) {
  const U = { kT: WIND }, m = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.85, alphaTest: 0.5 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <uv_vertex>', UV).replace('#include <beginnormal_vertex>', NRM).replace('#include <begin_vertex>', 'vec3 transformed = kP;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float kFold;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - 0.45 * smoothstep(0.1, -0.95, gl_FrontFacing ? kFold : -kFold);')   // 摺進去的地方照到的天空少，暗一點
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      reflectedLight.directDiffuse += directionalLights[0].color * max(0.0, -dot(normal, directionalLights[0].direction)) * 0.35 * BRDF_Lambert(material.diffuseColor);
      #endif`);                                                                                                                        // 薄布會透光
  };
  m.customProgramCacheKey = () => 'flag';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide, map, alphaTest: 0.5 });
  depth.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <uv_vertex>', UV).replace('#include <begin_vertex>', 'flagWind(); vec3 transformed = flagAt(position.x, position.y);')
      .replace('vHighPrecisionZW = gl_Position.zw;', 'vHighPrecisionZW = vec2(gl_Position.z - projectionMatrix[2][2] * 0.09, gl_Position.w);');   // 影子往後推 9 公分，布才不會在自己身上印出條紋
  };
  depth.customProgramCacheKey = () => 'flag-depth';
  return { m, depth };
}
const size = (n) => [COLS * CW, Math.max(1, Math.ceil(n / COLS)) * CH];
function paintAtlas(cells) {
  const [W, H] = size(cells.length);
  return canvasTexture(W, H, (g) => cells.forEach(({ art, ratio, turn }, i) => {
    g.save(); g.translate((i % COLS) * CW, Math.floor(i / COLS) * CH); g.beginPath(); g.rect(0, 0, CW, CH); g.clip();
    const w = turn ? CH / ratio : CH * ratio; if (turn) g.transform(0, -CH / w, CW / CH, 0, 0, CH); else g.scale(CW / w, 1); const f = ART[art] || (typeof art === 'function' ? art : null);          // 照旗子真正的長寬比畫，字才不會被拉扁
    if (typeof art === 'string' && art.startsWith('tri:')) { const cs = art.slice(4).split(','); g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, CH); g.clip(); cs.forEach((c, k) => { g.fillStyle = c; g.fillRect(0, CH * k / cs.length, w, CH / cs.length + 1); }); } else if (f) f(g, w, CH); else { g.fillStyle = art; g.fillRect(0, 0, w, CH); g.fillStyle = 'rgba(0,0,0,.14)'; g.fillRect(0, 0, w * 0.025, CH); g.fillRect(0, CH * 0.965, w, CH * 0.035); g.fillRect(0, 0, w, CH * 0.035); }
    g.restore();
  }));
}
function atlas(set) {
  const n = set.n ?? set.cells.length, [W, H] = size(n), tex = set.img ? flagTexture(set.img) : paintAtlas(set.cells);
  return { tex, uv: (i) => { const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH, e = 1.5; return [(x + e) / W, 1 - (y + CH - e) / H, (x + CW - e) / W, 1 - (y + e) / H]; } };
}

// 背景工人蓋好的旗子交給畫面那邊（js/crew.js、js/stage.js）：圖案有的是函數，交不過去，所以在工人那邊先畫成一張圖
export function packFlags(set) {
  if (!set.list.length && !set.mini.length) return null;
  const c = paintAtlas(set.cells).image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
  return { list: set.list, mini: set.mini, n: set.cells.length, img: { w: c.width, h: c.height, data: d } };
}
const flagTexture = (img) => { const t = pixelTexture(img); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };

const NEAR = 48, FAR = 230, MINI = 65;      // 幾公尺以內用細的、多遠以外不畫、三角彩旗畫到多遠
export function buildFlags(scene, world, set) {
  const L = set.list.concat(set.mini), n0 = set.list.length, n = L.length; if (!n) return;
  const A = atlas(set), M = materials(A.tex);
  const make = (cap, nl, ns, shadow) => {
    if (!cap) return null;
    const g = new THREE.PlaneGeometry(1, 1, nl, ns).translate(0.5, 0.5, 0), at = {};
    for (const k of ['fDim', 'fUV', 'fPrm']) { at[k] = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); at[k].setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at[k]); }
    const im = new THREE.InstancedMesh(g, M.m, cap); im.customDepthMaterial = M.depth; im.castShadow = shadow; im.receiveShadow = true; im.frustumCulled = false; im.count = 0; scene.add(im); return { im, at, c: 0 };
  };
  const near = make(n0, 14, 12, true), far = make(n0, 5, 6, false), mini = make(n - n0, 2, 2, false), sets = [near, far, mini].filter(Boolean);
  const mats = L.map((f) => new THREE.Matrix4().set(f.hx, 0, -f.hz, f.x, 0, 1, 0, f.y, f.hz, 0, f.hx, f.z, 0, 0, 0, 1)), uv = L.map((f) => A.uv(f.cell));
  const put = (t, i) => { const k = t.c++; t.im.setMatrixAt(k, mats[i]); t.at.fDim.array.set(L[i].dim, k * 4); t.at.fUV.array.set(uv[i], k * 4); t.at.fPrm.array.set(L[i].prm, k * 4); };
  const upd = (cx, cz) => {
    for (const t of sets) t.c = 0;
    for (let i = 0; i < n; i++) { const f = L[i], d = Math.max(Math.abs(f.x - cx), Math.abs(f.z - cz)); if (d > (i < n0 ? FAR : MINI) || (world.seen && !world.seen(f.x, f.z, f.R, f.y + 0.6, f.y - f.R))) continue; put(i >= n0 ? mini : d < NEAR ? near : far, i); }
    for (const t of sets) { t.im.count = t.c; t.im.visible = t.c > 0; if (t.c) { t.im.instanceMatrix.needsUpdate = true; for (const k in t.at) t.at[k].needsUpdate = true; } }
  };
  const prev = world.updateParked; world.updateParked = (cx, cz) => { if (prev) prev(cx, cz); upd(cx, cz); };
  world.flagStat = { flags: n0, mini: n - n0, cells: set.n ?? set.cells.length }; world.flagList = L;
  if (!prev) upd(L[0].x, L[0].z);       // 地標預覽頁：沒有每格更新，直接全部放上去
}
