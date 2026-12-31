// 大伯公廟前面的安全島（2026-02 街景、衛星圖）：圓花圃、黑盆栽、往東那一條的矮灌木、綠色雙臂路燈、號誌桿旁邊的短柱
import { mat } from '../util.js';
const THREE = window.THREE;
const BEDS = [[-80.8, -245.4, 0.95], [-79.6, -249.2, 0.9], [-72.2, -243.8, 0.75], [-77, -245.3, 0.5], [-78.6, -243.4, 0.5], [-74.6, -245.4, 0.45]], POTS = [[-85.2, -242.2], [-84.4, -244.6], [-83.6, -247.4], [-82.6, -252.4], [-67, -242.3], [-63.4, -241.45], [-59.6, -241.3]], CROTON = [-49.5, -47.6, -45.8, -44, -42, -39.8, -37.4, -34.6];
const mid = (x) => -241.95 - (x > -52.2 ? (x + 52.2) * 0.187 : 0);   // 窄的那一段的中心線
export function buildTempleIsle(scene, world) {
  const ball = new THREE.IcosahedronGeometry(1, 3); // 毛毛的一叢：每個點往外往內推一點
  { const P = ball.attributes.position, seen = new Map(); for (let i = 0; i < P.count; i++) { const k = [P.getX(i), P.getY(i), P.getZ(i)].map((v) => v.toFixed(3)).join(); let r = seen.get(k); if (!r) { const h = Math.sin(i * 12.9898) * 43758.5453; seen.set(k, (r = 0.78 + (h - Math.floor(h)) * 0.42)); } P.setXYZ(i, P.getX(i) * r, P.getY(i) * r, P.getZ(i) * r); } ball.computeVertexNormals(); }
  const leaf = mat(0x4f7d33, { roughness: 0.95, flatShading: true }), gold = mat(0xb98a35, { roughness: 0.95, flatShading: true }), wine = mat(0x7f4238, { roughness: 0.95, flatShading: true }), pot = mat(0x2b2b2d, { roughness: 0.7 }), rim = mat(0xb9b2a4, { roughness: 0.9 }), soil = mat(0x5a4636, { roughness: 1 }), green = mat(0x2f5d3a, { roughness: 0.5, metalness: 0.3 }), lampM = mat(0xe8e6dc, { roughness: 0.4 });
  const put = (g, m, x, y, h, sx, sy, sz, rot = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, world.hAt(x, -y) + h, -y); q.scale.set(sx, sy, sz); q.rotation.y = rot; q.castShadow = q.receiveShadow = true; scene.add(q); return q; };
  const cyl = new THREE.CylinderGeometry(1, 1, 1, 18), cone = new THREE.CylinderGeometry(1, 0.78, 1, 14), torus = new THREE.TorusGeometry(1, 0.13, 8, 22); torus.rotateX(Math.PI / 2);
  BEDS.forEach(([x, y, r], i) => { put(torus, rim, x, y, 0.08, r, 1, r); put(cyl, soil, x, y, 0.05, r, 0.1, r); put(ball, leaf, x, y, 0.4, r * 0.72, 0.42, r * 0.72, i); put(ball, i % 2 ? gold : wine, x + r * 0.2, y - r * 0.15, 0.62, r * 0.42, 0.3, r * 0.42, i * 2); world.addCircle(x, -y, r * 0.8); });
  POTS.forEach(([x, y], i) => { put(cone, pot, x, y, 0.28, 0.4, 0.56, 0.4); put(ball, i % 3 ? gold : leaf, x, y, 0.78, 0.46, 0.38, 0.46, i); world.addCircle(x, -y, 0.42); });
  CROTON.forEach((x, i) => { const y = mid(x); put(ball, [gold, leaf, wine][i % 3], x, y, 0.36, 0.62, 0.42, 0.36, i); });
  const x = -52.5, y = -242; put(cyl, green, x, y, 0.35, 0.17, 0.7, 0.17); put(cyl, green, x, y, 3.7, 0.075, 7.2, 0.075);
  for (const s of [1, -1]) { const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 5.9, 0), new THREE.Vector3(0, 7.7, s * 0.5), new THREE.Vector3(0, 7.5, s * 1.9)), t = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.045, 6), green); t.position.set(x, world.hAt(x, -y), -y); t.castShadow = true; scene.add(t); put(new THREE.BoxGeometry(0.26, 0.1, 0.7), lampM, x, y - s * 2.1, 7.46, 1, 1, 1); }
  world.addCircle(x, -y, 0.2);
}
