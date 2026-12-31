// 砂拉越抗日殉難烈士紀念碑（Padungan Clock Tower）
import { canvasTexture, mat } from '../util.js';
const THREE = window.THREE;
export function buildMemorial(scene, world, x, z) {
  const q = new THREE.Mesh(new THREE.BoxGeometry(1.4, 5.5, 1.4), mat(0x9b9384, { roughness: 0.9 })); q.position.set(x, world.hAt(x, z) + 2.75, z); scene.add(q); world.addCircle(x, z, 1.2);
}
