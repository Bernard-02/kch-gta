// 布：大旗（店家、飯店的旗在 flags.js；路燈上不掛旗，第 36 版拿掉的）。飄動全部在頂點著色器裡算，每格只更新一個時間；法線跟著皺摺重算，影子也會跟著動。
// 幾何規定：x = 離固定邊（旗桿）的距離 0..寬，y = −高/2..高/2，z = 0。
// 要讓別的東西也用同一陣風，把 WIND 這個 uniform 接過去就好。
const THREE = window.THREE;
export const WIND = { value: 0 };

const GLSL = `
varying float kFold;
uniform float kT; uniform vec2 kDim; uniform vec4 kWave; uniform vec4 kRip; uniform vec2 kHang;
vec3 clothAt(vec2 q, float ph) {
  float u = clamp(q.x / kDim.x, 0.0, 1.0), v = clamp(q.y / kDim.y + 0.5, 0.0, 1.0);
  float hold = mix(1.0, sqrt(max(0.0, 4.0 * v * (1.0 - v))), kHang.y);
  float gust = 0.82 + 0.18 * sin(kT * 0.43 + ph * 1.7) + 0.1 * sin(kT * 1.07 + ph);
  float a = kWave.x * (1.0 - exp(-3.0 * u)) * hold * gust;
  float b = kRip.x * pow(u, 1.3) * hold * (0.7 + 0.3 * sin(kT * 0.71 + q.y * 1.3 / kDim.y + ph));
  float p = kWave.y * q.x + kWave.w * q.y - kWave.z * kT + ph;
  p += 0.35 * sin(p * 0.5 + 0.8 * kT + ph);
  float r = kRip.y * q.x + kRip.w * q.y - kRip.z * kT + ph * 2.3 + 0.8 * sin(p);
  float s = a * kWave.y;
  kFold = (a * sin(p) + 2.2 * b * sin(r)) / (kWave.x + kRip.x);
  vec3 o = vec3(q, a * (sin(p) + 0.35 * kHang.y) + b * sin(r));
  o.x -= q.x * 0.2 * s * s + 0.125 * a * s * sin(2.0 * p) + kHang.y * 0.07 * kDim.x * u * hold;
  o.y -= kHang.x * pow(u, 1.5) * (0.7 + 0.45 * v) * (1.0 + 0.12 * sin(p - 0.9)) * mix(1.0, hold, kHang.y);
  o.x -= 0.5 * kHang.x * kHang.x / kDim.x * u * u; // 尾端垂得多的大旗：布不會變長，往回收一點
  return o;
}
float clothPhase() {
  #ifdef USE_INSTANCING
  return instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.53;
  #else
  return 0.0;
  #endif
}`;

// o：w、h 尺寸；wave、rip = [振幅, 沿長度的波數, 速度, 斜度]；droop 尾端下垂幾公尺；pin = 1 上下兩邊也固定
export function clothMaterial(map, o) {
  const U = { kT: WIND, kDim: { value: new THREE.Vector2(o.w, o.h) }, kWave: { value: new THREE.Vector4(...o.wave) }, kRip: { value: new THREE.Vector4(...o.rip) }, kHang: { value: new THREE.Vector2(o.droop, o.pin || 0) } };
  const m = new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.85 });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL)
      .replace('#include <beginnormal_vertex>', `float kPh = clothPhase(), kE = kDim.x * 0.012;
      float kX = max(position.x, kE);
      vec3 objectNormal = normalize(cross(clothAt(vec2(kX + kE, position.y), kPh) - clothAt(vec2(kX - kE, position.y), kPh), clothAt(vec2(kX, position.y + kE), kPh) - clothAt(vec2(kX, position.y - kE), kPh)));
      vec3 kP = clothAt(position.xy, kPh); // 最後才算，kFold 留下的是這一點的值`)
      .replace('#include <begin_vertex>', 'vec3 transformed = kP;');
    // 布會透光：太陽在背面時，這一面也有一點亮
    // 皺摺的凹面照到的天空比較少，暗一點，遠看才看得出起伏
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float kFold;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - 0.42 * smoothstep(0.15, -0.95, gl_FrontFacing ? kFold : -kFold);')
      .replace('#include <lights_fragment_begin>', `#include <lights_fragment_begin>
      #if NUM_DIR_LIGHTS > 0
      reflectedLight.directDiffuse += directionalLights[0].color * max(0.0, -dot(normal, directionalLights[0].direction)) * 0.38 * BRDF_Lambert(material.diffuseColor);
      #endif`);
  };
  m.customProgramCacheKey = () => 'cloth';
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 3, polygonOffsetUnits: 6 }); // 往後推一點，布才不會在自己身上印出條紋
  depth.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + GLSL).replace('#include <begin_vertex>', 'vec3 transformed = clothAt(position.xy, clothPhase());');
  };
  depth.customProgramCacheKey = () => 'cloth-depth';
  return { m, depth };
}
const sheet = (w, h, nx, ny) => new THREE.PlaneGeometry(w, h, nx, ny).translate(w / 2, 0, 0);
function hang(geo, C, n) {
  const im = new THREE.InstancedMesh(geo, C.m, n); 
  im.customDepthMaterial = C.depth;
  im.castShadow = im.receiveShadow = true;
  im.frustumCulled = false;
  return im;
}

// 大旗：固定邊在 (x, y, z)，往 +X 飄
export function bigFlag(map, w, h, x, y, z, o = {}) {
  const [nx, ny] = o.seg || [48, 18], im = hang(sheet(w, h, nx, ny), clothMaterial(map, { w, h, wave: o.wave || [1.45, 0.56, 1.8, 0.24], rip: o.rip || [0.55, 1.5, 4.0, 0.75], droop: o.droop ?? 2.3 }), 1);
  im.setMatrixAt(0, new THREE.Matrix4());
  im.position.set(x, y, z);
  return im;
}
