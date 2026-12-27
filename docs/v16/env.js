// 光線：天空的顏色、太陽、反射用的環境貼圖。數值都是配合 ACES 色調曲線調的（亮部可以超過 1）。
const THREE = window.THREE;
const C = (hex, k = 1) => new THREE.Color(hex).multiplyScalar(k);

export const LIGHT = {
  exposure: 0.86,
  sun: C(0xffe2b4), sunPower: 2.9,
  sunDir: new THREE.Vector3(-0.46, 1.1, -0.74).normalize(), // 上午的太陽，斜斜照在面河的店屋上
  top: C(0x0f50bc, 0.66), mid: C(0x3f95ea, 0.84), low: C(0xddd3bd, 0.78),
};

const SKY_V = 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
const SKY_F = 'uniform vec3 top; uniform vec3 mid; uniform vec3 low; uniform vec3 sunD; uniform vec3 sunC; varying vec3 d;' +
  'void main(){ vec3 n = normalize(d); float t = clamp(n.y,0.0,1.0); vec3 c = mix(low, mid, smoothstep(0.0,0.2,t)); c = mix(c, top, smoothstep(0.14,0.8,t));' +
  ' float s = max(dot(n, sunD), 0.0); c += sunC * (pow(s, 6.0) * 0.12 + pow(s, 60.0) * 0.35 + pow(s, 1800.0) * 6.0);\n#ifdef GROUND\n c = mix(c, vec3(GROUND), smoothstep(0.02, -0.08, n.y));\n#endif\n' +
  ' gl_FragColor = vec4(c,1.0);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}';
export function skyMaterial(extra = {}) {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: SKY_V, fragmentShader: SKY_F,
    uniforms: { top: { value: LIGHT.top }, mid: { value: LIGHT.mid }, low: { value: LIGHT.low }, sunD: { value: LIGHT.sunDir }, sunC: { value: LIGHT.sun } }, ...extra,
  });
}

// 環境貼圖：天空 + 地面 + 兩側建築的暗塊，讓車漆、玻璃有東西可以反射，也當作陰影裡的環境光
export function setupRenderer(renderer, scene) {
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = LIGHT.exposure;
  const s = new THREE.Scene();
  // 環境光用的天空比看到的天空灰一點、暖一點，陰影才不會整片發藍
  const u = { top: C(0x949a9f, 0.95), mid: C(0xbcbcb8, 0.95), low: C(0xe6d2b4, 1.0) };
  const envSky = skyMaterial({ defines: { GROUND: '0.24, 0.205, 0.16' }, toneMapped: false });
  for (const k in u) envSky.uniforms[k].value = u[k];
  s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), envSky));
  const dark = new THREE.MeshBasicMaterial({ color: C(0x8d8172, 0.55), toneMapped: false });
  for (const [x, z, w, d, h] of [[30, 0, 6, 70, 9], [-34, 14, 6, 40, 6]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), dark);
    b.position.set(x, h / 2 - 1, z);
    s.add(b);
  }
  const p = new THREE.PMREMGenerator(renderer);
  const rt = p.fromScene(s, 0.02, 0.1, 200);
  scene.environment = rt.texture;
  p.dispose();
}
