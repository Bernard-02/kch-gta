// 浮羅岸尾端：唐人街牌坊和古晉大貓（照 2026-02 街景重做；字是街景上看得到的，中間的市徽不做）
import { mat } from '../util.js';
const THREE = window.THREE;
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);

// 大貓：坐得直直的白貓，舉左手（從前面看是右邊），黑色肉球，淡藍灰的眼睛；面向東邊
export function buildCat(scene, world, x, z) {
  const g = new THREE.Group(), W = mat(0xf3f2ee, { roughness: 0.5 }), shade = mat(0xdedcd6, { roughness: 0.6 }), eye = mat(0x9fb9c4, { roughness: 0.2 }), black = mat(0x1a1b1f, { roughness: 0.4 }), pink = mat(0xd9a7a4, { roughness: 0.6 }), stone = mat(0xd5d3cb, { roughness: 0.85 });
  const S = (r, m, px, py, pz, sx = 1, sy = 1, sz = 1, rz = 0, rx = 0) => { const q = mesh(new THREE.SphereGeometry(r, 22, 16), m, px, py, pz); q.scale.set(sx, sy, sz); q.rotation.set(rx, 0, rz); g.add(q); return q; };
  g.add(box(2.6, 0.22, 2.4, stone, 0, 0.11, 0), box(1.9, 0.22, 2.0, stone, 0, 0.33, 0));
  g.add(mesh(new THREE.LatheGeometry([[0.05, 0.44], [0.74, 0.46], [0.8, 0.8], [0.72, 1.25], [0.58, 1.8], [0.47, 2.25], [0.36, 2.6], [0.3, 2.8]].map((q) => new THREE.Vector2(...q)), 26), W, 0, 0, -0.12));                         // 身體
  S(0.44, W, 0, 3.0, 0.02, 1, 0.94, 0.95); S(0.22, W, 0, 2.86, 0.36, 1.1, 0.78, 0.95); S(0.055, pink, 0, 2.94, 0.57, 1.2, 0.8, 0.7);                                                        // 頭、口鼻、鼻子
  g.add(box(0.012, 0.09, 0.02, black, 0, 2.86, 0.565)); for (const s of [1, -1]) { const m = box(0.13, 0.012, 0.02, black, s * 0.06, 2.8, 0.55); m.rotation.z = s * 0.35; g.add(m); }
  for (const s of [1, -1]) {
    const ear = mesh(new THREE.ConeGeometry(0.2, 0.46, 4), W, s * 0.27, 3.45, -0.02), inn = mesh(new THREE.ConeGeometry(0.13, 0.32, 4), pink, s * 0.272, 3.42, 0.06); ear.rotation.set(0, Math.PI / 4, -s * 0.16); inn.rotation.copy(ear.rotation); g.add(ear, inn);
    S(0.085, black, s * 0.185, 3.06, 0.35, 1.25, 0.82, 0.5, s * 0.25); S(0.078, eye, s * 0.185, 3.06, 0.368, 1.2, 0.8, 0.5, s * 0.25); S(0.034, black, s * 0.182, 3.06, 0.402, 0.6, 1.4, 0.4);
    for (const k of [-1, 0, 1]) { const w = mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.62, 4), black, s * 0.46, 2.87 + k * 0.05, 0.42); w.rotation.z = Math.PI / 2 + s * k * 0.14; g.add(w); }
    S(0.44, W, s * 0.52, 0.78, 0.12, 0.62, 0.95, 1.25); S(0.17, W, s * 0.4, 0.55, 0.72, 1.1, 0.72, 1.5);                                                                                      // 後腿、腳
  }
  g.add(mesh(new THREE.CylinderGeometry(0.17, 0.15, 1.45, 14), W, -0.24, 1.25, 0.56)); S(0.19, W, -0.24, 0.55, 0.66, 1, 0.65, 1.3);                                                          // 站著的那隻前腳
  const arm = mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.85, 14), W, 0.42, 1.85, 0.42); arm.rotation.set(0.55, 0, -0.3); g.add(arm); S(0.2, W, 0.55, 2.3, 0.62, 1, 1.12, 0.8); S(0.085, black, 0.55, 2.25, 0.765, 1.2, 0.85, 0.35); for (const k of [-1.2, -0.4, 0.4, 1.2]) S(0.036, black, 0.55 + k * 0.085, 2.385 - Math.abs(k) * 0.03, 0.75, 0.85, 1.2, 0.45);
  const tail = new THREE.CatmullRomCurve3([[0.3, 0.55, -0.7], [0.85, 0.52, -0.45], [0.98, 0.52, 0.15], [0.8, 0.52, 0.6]].map((q) => new THREE.Vector3(...q))); g.add(mesh(new THREE.TubeGeometry(tail, 18, 0.12, 10), shade));
  g.scale.setScalar(1.12); g.position.set(x, world.hAt(x, z), z); g.rotation.y = Math.PI / 2; scene.add(g); world.addCircle(x, z, 1.6);
}
