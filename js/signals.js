// 馬路上的標線（黃色橫條、斑馬線、停止線、黃色網格）和會變燈的紅綠燈。資料是 tools/build_marks.py 對著衛星圖整理的（D.marks、D.signals）。
import { mergeColored } from './util.js';
const THREE = window.THREE;

// 標線：資料是四個角的平面座標，這裡只把它們變成貼在路面上的四邊形（y：路面上漆的高度）
export function paintMarks(batch, D, y, COL) {
  if (!D.marks) return 0;
  const up = [0, 1, 0], yellow = COL('#e6ad1e'), white = COL('#ffffff');
  for (const [list, col] of [[D.marks.y, yellow], [D.marks.w, white]]) for (const q of list) {
    batch.quad([q[0], y, -q[1]], [q[2], y, -q[3]], [q[4], y, -q[5]], [q[6], y, -q[7]], null, col, up);
  }
  return D.marks.y.length + D.marks.w.length;
}

const CYCLE = 24; // 一輪幾秒：兩組輪流綠燈，中間各有兩秒黃燈、一秒全紅
function lampOf(g, p, t) {
  const k = (t + g * 5.3) % CYCLE, a = p ? k - 12 : k;
  return a >= 0 && a < 9 ? 2 : a >= 9 && a < 11 ? 1 : 0; // 0 紅、1 黃、2 綠
}

export function buildSignals(scene, world, D) {
  const S = D.signals || [];
  if (!S.length) return;
  const parts = [], lamps = []; // lamps：[位置, 朝向, 第幾顆, 哪一組]
  const M = new THREE.Matrix4(), put = (geo, col, base) => { geo.applyMatrix4(base); parts.push([geo, col]); };
  const POLE = 0x8b9194, BLACK = 0x17181a, EDGE = 0xe9e9e4;
  const head = (base, x, y, z, s, k) => { // 三顆燈的燈箱：黑色底板有白邊、每顆燈上面一片遮陽罩；面朝 +z
    const at = (gx, gy, gz) => new THREE.Matrix4().makeTranslation(x + gx, y + gy, z + gz).premultiply(base);
    put(new THREE.BoxGeometry(0.62, 1.36, 0.03), EDGE, at(0, 0, -0.03)); put(new THREE.BoxGeometry(0.55, 1.29, 0.04), BLACK, at(0, 0, -0.015)); put(new THREE.BoxGeometry(0.34, 1.06, 0.2), BLACK, at(0, 0, 0.08));
    for (let i = 0; i < 3; i++) {
      const gy = 0.34 - i * 0.34, hood = new THREE.CylinderGeometry(0.145, 0.145, 0.2, 10, 1, true, -Math.PI * 0.62, Math.PI * 1.24);
      hood.rotateX(Math.PI / 2); hood.rotateZ(Math.PI); put(hood, 0x101113, at(0, gy, 0.27));
      const m = at(0, gy, 0.19); lamps.push({ m, i, s });
    }
  };
  S.forEach((s) => {
    const x = s.x, z = -s.y, y = world.lvl ? world.lvl(x, z) : 0, h = Math.atan2(-s.d[0], s.d[1]); // 燈面朝著開過來的車
    const base = new THREE.Matrix4().makeRotationY(h).setPosition(x, y, z); // 局部 +z：迎向來車；來車看過去右手邊是 +x，也就是馬路那一側
    const cyl = (r0, r1, len, cx, cy, cz) => { const g = new THREE.CylinderGeometry(r1, r0, len, 9); g.translate(cx, cy, cz); return g; };
    const arm = Math.abs(s.a), sd = s.a < 0 ? -1 : 1, tall = arm > 3.8;   // a < 0：燈桿在分隔島上，橫臂往左邊伸（海唇街 China Street 口）
    put(cyl(0.2, 0.2, 0.16, 0, 0.08, 0), 0x6f7476, base);
    put(cyl(0.085, 0.065, tall ? 6.0 : 3.9, 0, tall ? 3.0 : 1.95, 0), POLE, base);
    head(base, 0, 3.0, 0.1, s);
    if (tall) { // 伸到路上的橫臂
      const g = new THREE.CylinderGeometry(0.045, 0.065, arm, 8); g.rotateZ(-sd * Math.PI / 2); g.translate(s.a / 2, 5.75, 0); put(g, POLE, base);
      head(base, s.a - 0.3 * sd, 5.55, 0.1, s);
    }
    world.addCircle(x, z, 0.14);
  });
  const flip = parts.map(([g, c]) => [g.index ? g.toNonIndexed() : g, c]);
  const mesh = new THREE.Mesh(mergeColored(flip), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide }));
  mesh.castShadow = mesh.receiveShadow = true;
  scene.add(mesh);
  const im = new THREE.InstancedMesh(new THREE.CircleGeometry(0.125, 14), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), lamps.length);
  lamps.forEach((l, i) => im.setMatrixAt(i, l.m));
  const ON = [new THREE.Color(1, 0.05, 0.03), new THREE.Color(1, 0.48, 0.02), new THREE.Color(0.02, 0.86, 0.32)], OFF = [new THREE.Color(0.06, 0.008, 0.008), new THREE.Color(0.055, 0.035, 0.008), new THREE.Color(0.005, 0.045, 0.02)];
  let last = '';
  const update = (t) => {
    const st = S.map((s) => lampOf(s.g, s.p, t)), k = st.join('');
    if (k === last) return;
    last = k;
    lamps.forEach((l, i) => im.setColorAt(i, l.i === st[S.indexOf(l.s)] ? ON[l.i] : OFF[l.i]));
    im.instanceColor.needsUpdate = true;
  };
  update(0);
  im.frustumCulled = false;
  scene.add(im);
  world.anim.push(update);
  world.signals = { list: S, state: (i, t) => lampOf(S[i].g, S[i].p, t) };
}
