// 河上的船（第 24 版；對照衛星圖和街景時發現河面整個是空的）：
//   tambang 舢舨渡船（perahu tambang：長長的木船、拱形的棚子，古晉河兩岸來回載人的那種）、cruise 白色兩層的遊河船、express 往詩巫的長條快船。
// 停著的位置是對著衛星圖點的；渡船會在兩岸的碼頭之間慢慢來回（ROUTES）。船都用 InstancedMesh，一種船一個。
const THREE = window.THREE;
const WATER = -1.25; // 水面高度（world.js 的 water.position.y）
const col = (h) => new THREE.Color(h);

class Mesh3 { // 小小的三角形收集器（平面著色：每個面自己的法線）
  constructor() { this.p = []; this.n = []; this.c = []; }
  tri(a, b, c, k) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return; nx /= l; ny /= l; nz /= l;
    this.p.push(...a, ...b, ...c); for (let i = 0; i < 3; i++) { this.n.push(nx, ny, nz); this.c.push(k.r, k.g, k.b); }
  }
  quad(a, b, c, d, k) { this.tri(a, b, c, k); this.tri(a, c, d, k); }
  box(x0, x1, y0, y1, z0, z1, k) {
    const v = (x, y, z) => [x, y, z];
    this.quad(v(x0, y0, z1), v(x1, y0, z1), v(x1, y1, z1), v(x0, y1, z1), k); this.quad(v(x1, y0, z0), v(x0, y0, z0), v(x0, y1, z0), v(x1, y1, z0), k);
    this.quad(v(x1, y0, z1), v(x1, y0, z0), v(x1, y1, z0), v(x1, y1, z1), k); this.quad(v(x0, y0, z0), v(x0, y0, z1), v(x0, y1, z1), v(x0, y1, z0), k);
    this.quad(v(x0, y1, z1), v(x1, y1, z1), v(x1, y1, z0), v(x0, y1, z0), k);
  }
  // 船殼：S = [[z, 半寬, 船底 y, 船舷 y], …] 從船尾到船頭（+z 是船頭）；top 船舷下面那一條的顏色、t 那一條多高
  hull(S, body, stripe, t, deck, floor) {
    const side = (s, m) => { const [z, w, y0, y1] = s; return [[0, y0, z], [m * w * 0.72, y0 + (y1 - y0) * 0.28, z], [m * w, y1 - t, z], [m * w, y1, z]]; };
    for (let i = 0; i < S.length - 1; i++) for (const m of [1, -1]) {
      const A = side(S[i], m), B = side(S[i + 1], m);
      for (let j = 0; j < 3; j++) { const k = j === 2 ? stripe : body; if (m > 0) this.quad(A[j], A[j + 1], B[j + 1], B[j], k); else this.quad(A[j], B[j], B[j + 1], A[j + 1], k); }
      const y = floor === undefined ? null : floor, a = S[i], b = S[i + 1], ya = y === null ? a[3] - 0.02 : Math.min(a[3], Math.max(a[2] + 0.1, y)), yb = y === null ? b[3] - 0.02 : Math.min(b[3], Math.max(b[2] + 0.1, y));
      if (m > 0) { this.quad([-a[1], ya, a[0]], [a[1], ya, a[0]], [b[1], yb, b[0]], [-b[1], yb, b[0]], deck); }
      if (y !== null) { const w0 = a[1] * 0.98, w1 = b[1] * 0.98, q = [[m * w0, ya, a[0]], [m * w1, yb, b[0]], [m * w1, b[3], b[0]], [m * w0, a[3], a[0]]]; if (m > 0) this.quad(q[0], q[1], q[2], q[3], deck); else this.quad(q[1], q[0], q[3], q[2], deck); }
    }
    for (const [s, f] of [[S[0], 1], [S[S.length - 1], -1]]) { const L = side(s, -1), R = side(s, 1); for (let j = 0; j < 3; j++) { const k = j === 2 ? stripe : body; if (f > 0) this.quad(L[j], L[j + 1], R[j + 1], R[j], k); else this.quad(R[j], R[j + 1], L[j + 1], L[j], k); } }
  }
  geometry() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
}

// 舢舨渡船：長 10 公尺、寬 1.7。棚子的顏色用 instanceColor 變化會連船身一起染，所以做三種顏色
function tambang(roof, trim) {
  const M = new Mesh3(), wood = col('#7a4f31'), dark = col('#4a3020'), seat = col('#b98a55');
  M.hull([[-4.6, 0.5, 0.02, 0.62], [-3.6, 0.74, -0.18, 0.5], [-1, 0.86, -0.22, 0.44], [1.6, 0.84, -0.2, 0.46], [3.4, 0.6, -0.12, 0.62], [4.7, 0.26, 0.2, 0.92], [5.4, 0.05, 0.62, 1.2]], wood, col(trim), 0.14, dark, 0.06);
  for (const z of [-2.4, -1.2, 0, 1.2]) M.box(-0.78, 0.78, 0.3, 0.36, z - 0.16, z + 0.16, seat);
  // 拱形的棚子：八段、兩面都畫，兩邊垂下一小條
  const N = 8, z0 = -3.4, z1 = 2.4, R = 1.02, base = 1.5, H = 0.5, ro = col(roof), ri = col(roof).multiplyScalar(0.55), P = (i, d = 0) => { const a = Math.PI * i / N; return [-(R - d) * Math.cos(a), base + (H - d) * Math.sin(a)]; };
  for (let i = 0; i < N; i++) { const [xa, ya] = P(i), [xb, yb] = P(i + 1); M.quad([xa, ya, z0], [xa, ya, z1], [xb, yb, z1], [xb, yb, z0], ro); const [xc, yc] = P(i, 0.03), [xd, yd] = P(i + 1, 0.03); M.quad([xd, yd, z0], [xd, yd, z1], [xc, yc, z1], [xc, yc, z0], ri); M.quad([xc, yc, z1], [xd, yd, z1], [xb, yb, z1], [xa, ya, z1], col(trim)); M.quad([xa, ya, z0], [xb, yb, z0], [xd, yd, z0], [xc, yc, z0], col(trim)); }
  for (const m of [1, -1]) { M.box(m * R - 0.015, m * R + 0.015, base - 0.16, base + 0.02, z0, z1, col(trim)); for (const z of [z0 + 0.1, -1.4, 0.5, z1 - 0.1]) M.box(m * 0.86 - 0.025, m * 0.86 + 0.025, 0.4, base + 0.12, z - 0.025, z + 0.025, dark); }
  M.box(-0.2, 0.2, 0.45, 0.95, -4.75, -4.35, col('#3a3d40')); // 船尾的馬達
  // 船夫：坐在船頭的小人
  const skin = col('#8a5a3c'), shirt = col('#3f6f86'), hat = col('#d9c48f'), pz = 3.0;
  M.box(-0.17, 0.17, 0.42, 0.62, pz - 0.18, pz + 0.3, col('#3b3f49')); M.box(-0.19, 0.19, 0.62, 1.14, pz - 0.14, pz + 0.1, shirt); for (const m of [1, -1]) M.box(m * 0.25 - 0.05, m * 0.25 + 0.05, 0.72, 1.08, pz - 0.06, pz + 0.24, skin); M.box(-0.1, 0.1, 1.16, 1.4, pz - 0.1, pz + 0.1, skin);
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832; M.tri([Math.cos(b) * 0.3, 1.36, pz + Math.sin(b) * 0.3], [Math.cos(a) * 0.3, 1.36, pz + Math.sin(a) * 0.3], [0, 1.58, pz], hat); }
  return M.geometry();
}
// 遊河船：長 30、寬 7，兩層、上層有大棚頂
function cruise() {
  const M = new Mesh3(), w = col('#f1efe8'), blue = col('#23507d'), glass = col('#2b3a42'), deck = col('#a98d6b'), rail = col('#dfe3e4');
  M.hull([[-15, 2.9, -0.5, 1.5], [-10, 3.4, -0.9, 1.45], [4, 3.5, -0.9, 1.5], [10, 2.7, -0.7, 1.8], [14, 1.1, -0.2, 2.3], [15.6, 0.1, 0.6, 2.6]], w, blue, 0.4, deck);
  const house = (x, y0, y1, z0, z1, n) => { M.box(-x, x, y0, y1, z0, z1, w); for (const m of [1, -1]) for (let i = 0; i < n; i++) { const a = z0 + 0.5 + (z1 - z0 - 1) * i / n, b = a + (z1 - z0 - 1) / n - 0.35, X = m * (x + 0.02), q = [[X, y0 + 1.0, a], [X, y0 + 1.0, b], [X, y1 - 0.45, b], [X, y1 - 0.45, a]]; if (m > 0) M.quad(q[1], q[0], q[3], q[2], glass); else M.quad(q[0], q[1], q[2], q[3], glass); } M.quad([-x + 0.4, y0 + 1, z1 + 0.02], [x - 0.4, y0 + 1, z1 + 0.02], [x - 0.4, y1 - 0.45, z1 + 0.02], [-x + 0.4, y1 - 0.45, z1 + 0.02], glass); };
  house(2.9, 1.45, 4.1, -13.5, 8.6, 10); M.box(-3.2, 3.2, 4.1, 4.24, -14.4, 9.4, w); house(1.7, 4.24, 6.5, 4.4, 8.2, 2);
  for (const m of [1, -1]) { for (const y of [4.75, 5.2]) M.box(m * 3.1 - 0.03, m * 3.1 + 0.03, y, y + 0.05, -14.2, 9.2, rail); for (let z = -14; z <= 9; z += 2.3) M.box(m * 3.1 - 0.03, m * 3.1 + 0.03, 4.24, 5.2, z - 0.03, z + 0.03, rail); for (const z of [-13.4, -8.4, -3.4, 1.6]) M.box(m * 2.7 - 0.05, m * 2.7 + 0.05, 4.24, 6.7, z - 0.05, z + 0.05, w); }
  M.box(-3.1, 3.1, 6.7, 6.84, -14.1, 3.9, blue); M.box(-1.9, 1.9, 6.5, 6.62, 4.1, 8.5, w); M.box(-0.05, 0.05, 6.6, 8.8, 6, 6.1, rail);
  return M.geometry();
}
// 快船：長 30、寬 3.6，整條包起來、像沒有翅膀的飛機
function express(stripe) {
  const M = new Mesh3(), w = col('#eceae2'), s = col(stripe), glass = col('#27343b');
  M.hull([[-15, 1.6, -0.3, 1.0], [-8, 1.8, -0.5, 1.0], [6, 1.75, -0.5, 1.05], [11, 1.1, -0.3, 1.3], [14.6, 0.12, 0.3, 1.7]], w, s, 0.32, col('#9b9384'));
  const sec = (z, x, h) => [[-x, 1, z], [-x * 0.94, 1 + h * 0.62, z], [-x * 0.6, 1 + h, z], [x * 0.6, 1 + h, z], [x * 0.94, 1 + h * 0.62, z], [x, 1, z]], Q = [[-13.5, 1.5, 1.7], [6, 1.6, 1.75], [9.2, 1.15, 1.2], [10.6, 0.8, 0.5]].map((q) => sec(...q));
  for (let i = 0; i < Q.length - 1; i++) for (let j = 0; j < 5; j++) M.quad(Q[i][j], Q[i][j + 1], Q[i + 1][j + 1], Q[i + 1][j], j === 2 && i > 0 && i < 2 ? glass : w);
  for (let j = 0; j < 4; j++) M.tri(Q[0][0], Q[0][j + 2], Q[0][j + 1], w);
  for (const m of [1, -1]) for (let i = 0; i < 12; i++) { const a = -12.8 + i * 1.5, b = a + 1.05, X = m * 1.6, q = [[X, 1.35, a], [X, 1.35, b], [X * 0.965, 1.95, b], [X * 0.965, 1.95, a]]; if (m > 0) M.quad(q[1], q[0], q[3], q[2], glass); else M.quad(q[0], q[1], q[2], q[3], glass); }
  M.box(-0.8, 0.8, 2.74, 2.9, -12, -1, s); M.box(-0.04, 0.04, 2.7, 4.6, 3, 3.08, w);
  return M.geometry();
}

// 停著的船：[種類, 東, 北, 船頭朝向（度，0 = 北、90 = 東）]。位置對著衛星圖點的
const MOORED = [
  ['cruise', 255, -81, 84], ['cruise', -205, -81.3, 119],
  ['express0', 581, -91.5, 4], ['express1', 586.5, -92, 3], ['express2', 592, -92.5, 5], ['express1', 619, -91.6, 94], ['express0', 637, -87.6, 94], ['express2', 688, -100.5, 98], ['express1', 768, -109.5, 90],
  ['tambang0', 206, -104, 82], ['tambang1', 322, 26, 100], ['tambang2', 309, -85, 72], ['tambang0', 482, 28, 60], ['tambang1', -362, 70, 130], ['tambang2', -158, 42, 140], ['tambang0', -613, 140, 5], ['tambang1', 216, -101, 84], ['tambang2', -280.3, -33.9, 127.6], ['tambang1', -266.4, -44.6, 127.6],
];
// 來回的渡船：[東, 北] 從南岸碼頭到北岸碼頭
const ROUTES = [[[298, -82], [316, 25]], [[356, -93], [478, 26]], [[-236, -54], [-142, 14]], [[-366, 78], [-398, 150]], [[-591, 156], [-394, 296]]];   // 最後一條：老街西邊的碼頭 → Pengkalan Sapi（封面看得到它在河中間）

export function buildBoats(scene, world) {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, metalness: 0, envMapIntensity: 1.3, side: THREE.FrontSide });
  const G = { tambang0: tambang('#2f6d9a', '#e8d9b0'), tambang1: tambang('#b23a2e', '#f0e6c8'), tambang2: tambang('#2f7a55', '#e9d36a'), cruise: cruise(), express0: express('#b5342c'), express1: express('#1f4f8f'), express2: express('#2c7d57') };
  const list = {}, R = Math.PI / 180;
  MOORED.forEach(([k, x, y, h], i) => (list[k] = list[k] || []).push({ x, z: -y, h: Math.PI - h * R, ph: i * 1.7 }));
  ROUTES.forEach((r, i) => { const k = 'tambang' + (i % 3), [a, b] = r, L = Math.hypot(b[0] - a[0], b[1] - a[1]); (list[k] = list[k] || []).push({ r, L, ph: i * 2.3, t0: i * 37, T: L / 2.1 + 14 }); });
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
  const place = (mesh, i, o, t) => {
    let { x, z, h } = o; const small = mesh.userData.small;
    if (o.r) { // 慢慢開過去、靠岸停 14 秒、掉頭開回來
      const T = o.T, u = ((t + o.t0) / T) % 2, back = u >= 1, f = Math.min(1, Math.max(0, ((u % 1) * T - 7) / (T - 14))), s = f * f * (3 - 2 * f), a = back ? o.r[1] : o.r[0], b = back ? o.r[0] : o.r[1];
      x = a[0] + (b[0] - a[0]) * s; z = -(a[1] + (b[1] - a[1]) * s);
      const to = Math.atan2(b[0] - a[0], -(b[1] - a[1])), turn = Math.min(1, ((u % 1) * T) / 7), ease = turn * turn * (3 - 2 * turn); h = to - Math.PI * (1 - ease); // 開船前七秒在岸邊轉過來
    }
    const w = small ? 1 : 0.35; p.set(x, WATER + 0.04 * w * Math.sin(t * 1.1 + o.ph), z); e.set(0.012 * w * Math.sin(t * 0.9 + o.ph), h, 0.03 * w * Math.sin(t * 1.3 + o.ph * 1.6)); m4.compose(p, q.setFromEuler(e), one); mesh.setMatrixAt(i, m4);
  };
  const meshes = Object.entries(list).map(([k, L]) => {
    const m = new THREE.InstancedMesh(G[k], mat, L.length); m.userData = { L, small: k.startsWith('tambang') }; m.castShadow = m.userData.small; m.receiveShadow = true; m.frustumCulled = false; m.name = 'boat-' + k;
    L.forEach((o, i) => place(m, i, o, 0)); scene.add(m); return m;
  });
  world.anim.push((t) => { for (const m of meshes) { m.userData.L.forEach((o, i) => place(m, i, o, t)); m.instanceMatrix.needsUpdate = true; } });
  world.boats = meshes;
}
