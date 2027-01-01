// 浮羅岸牌坊南側（第 48 版）：路邊的紅葉朱蕉、蜘蛛蘭、黃葉矮叢、椰子樹；牌坊前後的標線（公車道 BUS ONLY、斜線區、黃框減速帶）。
// 位置是 2026-02 街景（east_wide、east_farther、A205）投影到地面量的。K 就是 tools/build_outer.py 的 PAD_S（南側路緣），s 沿著路緣往東、d 往路中間（負的往人行道）。
import { canvasTexture, mat } from '../util.js';
const THREE = window.THREE;
const K = [[980.5, -666.1], [984.5, -666.5], [988.8, -667.9], [993.4, -669.9], [999.5, -672.6], [1005.3, -675.4], [1011, -678.4], [1018, -681.9], [1025, -685], [1031.3, -687.6], [1036, -690.3], [1039, -693], [1041.6, -696.3]];
const H = (i, j = 0) => { let t = Math.imul(i + 1013, 374761393) ^ Math.imul(j + 77, 668265263); t = Math.imul(t ^ (t >>> 13), 1274126177); return ((t ^ (t >>> 16)) >>> 0) / 4294967296; };

export function buildPadunganSide(scene, world) {
  // ---- 沿著路緣的座標：轉角用前後兩段平均的法線，線才不會折
  const L = [0]; for (let i = 1; i < K.length; i++) L.push(L[i - 1] + Math.hypot(K[i][0] - K[i - 1][0], K[i][1] - K[i - 1][1]));
  const dir = (i) => { const a = K[Math.max(i - 1, 0)], b = K[Math.min(i + 1, K.length - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  const at = (s, d) => { let i = 0; while (i < K.length - 2 && s > L[i + 1]) i++; const t = (s - L[i]) / (L[i + 1] - L[i]), p = dir(i), q = dir(i + 1), ux = p[0] + (q[0] - p[0]) * t, uy = p[1] + (q[1] - p[1]) * t; return [K[i][0] + (K[i + 1][0] - K[i][0]) * t - uy * d, K[i][1] + (K[i + 1][1] - K[i][1]) * t + ux * d]; };
  const sOf = (x) => { let i = 0; while (i < K.length - 2 && x > K[i + 1][0]) i++; return L[i] + (x - K[i][0]) / (K[i + 1][0] - K[i][0]) * (L[i + 1] - L[i]); };
  const Y = (p) => world.hAt(p[0], -p[1]);

  // ================================================================ 標線
  const V = [], C = [], WHITE = [0.82, 0.82, 0.8], YEL = [0.86, 0.6, 0.12];
  const quad = (a, b, c, d, col) => { const w = [a, b, c, d].map((p) => [p[0], Y(p) + 0.022, -p[1]]); for (const i of [0, 1, 2, 0, 2, 3]) { V.push(...w[i]); C.push(...col); } };
  const along = (s0, s1, f, w, col) => { const n = Math.max(1, Math.ceil((s1 - s0) / 1.2)); for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n; quad(at(a, f(a) - w / 2), at(b, f(b) - w / 2), at(b, f(b) + w / 2), at(a, f(a) + w / 2), col); } };
  const X0 = sOf(1004.9), X1 = X0 + 1.7, END = sOf(1036.5), lane = (s) => { const t = Math.min(1, Math.max(0, (s - sOf(1014)) / (END - sOf(1014)))); return 3.05 - 2.55 * t * t * (3 - 2 * t); };
  along(sOf(984), X0 - 0.15, () => 3.05, 0.13, WHITE); along(X1 + 0.15, END, lane, 0.13, WHITE);                    // 公車道和車道中間的線；減速帶東邊往路邊收
  for (let s = X1 + 1.3; s < END - 3; s += 1.45) { const e = lane(s) - 0.2, k = Math.min(1.5, e * 0.55); quad(at(s, 0.5), at(s + 0.42, 0.5), at(s + 0.42 - k, e), at(s - k, e), WHITE); }   // 斜線區
  for (const s of [X0, X1]) quad(at(s - 0.08, 0.35), at(s + 0.08, 0.35), at(s + 0.08, 6.25), at(s - 0.08, 6.25), YEL);   // 黃框
  for (let d = 0.75; d < 6; d += 1.12) quad(at(X0 + 0.2, d), at(X1 - 0.2, d), at(X1 - 0.2, d + 0.42), at(X0 + 0.2, d + 0.42), YEL);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const off = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, side: THREE.DoubleSide, roughness: 0.85 };
  const paint = new THREE.Mesh(g, mat(0xffffff, { vertexColors: true, ...off })); paint.receiveShadow = true; scene.add(paint);
  const word = (t, s, len) => { // 從東邊開過來的人看是正的：字的上面朝西
    const tex = canvasTexture(256, 256, (c) => { c.clearRect(0, 0, 256, 256); c.fillStyle = '#dca62c'; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.font = '700 150px "Arial Narrow", Arial, sans-serif'; c.save(); const w = c.measureText(t).width; c.translate(128, 246); c.scale(244 / w, 2.15); c.fillText(t, 0, 0); c.restore(); });
    const p = [at(s + len / 2, 0.55), at(s + len / 2, 2.6), at(s - len / 2, 2.6), at(s - len / 2, 0.55)].map((q) => [q[0], Y(q) + 0.024, -q[1]]), q = new THREE.BufferGeometry();
    q.setAttribute('position', new THREE.Float32BufferAttribute([0, 1, 2, 0, 2, 3].flatMap((i) => p[i]), 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1], 2)); q.computeVertexNormals();
    const m = new THREE.Mesh(q, mat(0xffffff, { map: tex, transparent: true, alphaTest: 0.3, ...off })); m.receiveShadow = true; scene.add(m); };
  word('ONLY', sOf(1000.2), 1.9); word('BUS', sOf(997.1), 1.9);

  // ================================================================ 植物：一叢往外彎的長葉子，朱蕉、蜘蛛蘭共用；椰子樹另外一個
  const tris = (fn) => { const p = [], n = [], c = []; fn((a, b, d, k, m) => { for (const v of [a, b, d]) p.push(...v); const q = m || [0, 1, 0]; const kk = Array.isArray(k) ? k : [k, k, k]; for (let i = 0; i < 3; i++) { n.push(...q); c.push(...kk); } }); const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return o; };
  const blade = (T, o, a, len, w, up, fall, k0, k1, n = 3) => { const c = Math.cos(a), s = Math.sin(a), P = (t, e) => { const r = len * t * (0.45 + 0.4 * t), ww = w * Math.sin(Math.PI * (0.12 + 0.88 * t) ** 0.8) * e; return [o[0] + c * r - s * ww, o[1] + len * (up * t - fall * t * t), o[2] + s * r + c * ww]; }; const N = [c * 0.45, 0.85, s * 0.45]; for (let i = 0; i < n; i++) { const t = i / n, u = (i + 1) / n, k = k0 + (k1 - k0) * (t + u) / 2; if (i) T(P(t, -1), P(t, 1), P(u, 1), k, N); if (i < n - 1) T(P(t, i ? -1 : 0), P(u, 1), P(u, -1), k * 0.9, N); } };
  const tuft = tris((T) => { for (let j = 0; j < 3; j++) { const o = [(H(j, 1) - 0.5) * 0.3, j * 0.27, (H(j, 2) - 0.5) * 0.3]; for (let i = 0; i < 11; i++) blade(T, o, i * 2.4 + j, 0.62 + H(i, j + 3) * 0.28, 0.07, 1.25 - i * 0.055, 0.55, 0.55 + j * 0.1, 0.9 + j * 0.12); } });
  const inst = (geo, list, m, cast = true) => { const I = new THREE.InstancedMesh(geo, m, list.length), M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(); list.forEach(([p, r, h, col], i) => { I.setMatrixAt(i, M.compose(new THREE.Vector3(p[0], Y(p) - 0.03, -p[1]), q.setFromAxisAngle(up, H(i, 9) * 6.28), new THREE.Vector3(r, h, r))); I.setColorAt(i, c.setHex(col)); }); I.castShadow = cast; I.receiveShadow = true; I.frustumCulled = false; scene.add(I); };
  const leaf = mat(0xffffff, { vertexColors: true, side: THREE.DoubleSide, roughness: 0.8 }), A = sOf(1008.5), B = sOf(1038.5), red = [], low = [], box = [];
  for (let s = A, i = 0; s < B; s += 0.46, i++) for (const d of [-5.1, -6.0]) { const j = i * 2 + (d < -5.5 ? 1 : 0), h = 1.35 + H(j, 11) * 0.7 + (d < -5.5 ? 0.35 : 0); red.push([at(s + (H(j, 12) - 0.5) * 0.4, d + (H(j, 13) - 0.5) * 0.5), 1.0 + H(j, 14) * 0.35, h, [0xb02848, 0xc8344f, 0x8c2440, 0x7a2a3c, 0xa83a44][Math.floor(H(j, 15) * 5)]]); }
  for (let s = A - 0.6, i = 0; s < B + 1; s += 0.5, i++) low.push([at(s, -3.55 - H(i, 21) * 0.35), 0.8 + H(i, 22) * 0.25, 0.55 + H(i, 23) * 0.2, [0x2f5a22, 0x3a6a28, 0x2a5024][i % 3]]);
  inst(tuft, red, leaf); inst(tuft, low, leaf);
  const ball = new THREE.IcosahedronGeometry(1, 2); { const p = ball.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = Math.max(Math.abs(x), Math.abs(z), 0.72 * Math.abs(y)) ** 0.5, r = (0.86 + 0.3 * H(Math.round(x * 40) + 90, Math.round(y * 40) * 97 + Math.round(z * 40))) / q; p.setXYZ(i, x * r, Math.max(0, y * r * 0.5 + 0.5), z * r); } for (let i = 0; i < p.count; i += 3) { const k = 0.7 + 0.5 * H(i, 5); for (let j = 0; j < 9; j++) c.push(k); } ball.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); ball.computeVertexNormals(); }
  for (const [x, r] of [[1012.5, 0.75], [1014.1, 0.8], [1021.5, 0.7], [1026.2, 0.85], [1027.9, 0.75], [1033.6, 0.9], [1035.3, 0.8]]) box.push([at(sOf(x), -4.35), r, 0.95, 0x86a81e]);
  inst(ball, box, mat(0xffffff, { vertexColors: true, flatShading: true, roughness: 0.9 }));
  for (const d of [-4.4, -6.4]) for (let i = 0; i < K.length - 1; i++) { const a = Math.max(A, L[i]), b = Math.min(B, L[i + 1]); if (b > a) { const p = at(a, d), q = at(b, d); world.addSeg(p[0], -p[1], q[0], -q[1]); } }

  // 椰子樹：微彎的灰樹幹、綠色的葉鞘、十四片羽狀葉（每片葉子兩排尖三角形往下垂）
  const palm = tris((T) => {
    const R = (t) => 0.13 - 0.05 * t, bend = (t) => 0.28 * t * t, hT = 3.9, seg = 7, P = (t, k) => [bend(t) + Math.cos(k / seg * 6.283) * R(t), hT * t, Math.sin(k / seg * 6.283) * R(t)], GR = [0.5, 0.45, 0.38], GN = [0.3, 0.46, 0.18];
    for (let i = 0; i < 8; i++) for (let k = 0; k < seg; k++) { const a = P(i / 8, k), b = P(i / 8, k + 1), c = P((i + 1) / 8, k + 1), d = P((i + 1) / 8, k), q = (k + 0.5) / seg * 6.283, n = [Math.cos(q), 0.1, Math.sin(q)], col = (i > 6 ? GN : GR).map((v) => v * (i % 2 ? 1 : 0.86)); T(a, d, c, col, n); T(a, c, b, col, n); }
    for (let f = 0; f < 14; f++) { const a = f * 2.4, c = Math.cos(a), s = Math.sin(a), up = 1.05 - f * 0.085, len = 2.5 + H(f, 31) * 0.5, M = (t) => [bend(1) + c * len * t * (0.72 + 0.2 * t), hT - 0.05 + len * (up * t - 0.95 * t * t), s * len * t * (0.72 + 0.2 * t)], col = [0.11, 0.24, 0.07].map((v) => v * (0.8 + H(f, 32) * 0.6));
      for (let i = 1; i < 17; i++) { const t = i / 17, m = M(t), m2 = M(t + 0.045), w = 0.78 * Math.sin(Math.PI * (0.1 + 0.86 * t)) + 0.1; for (const e of [-1, 1]) { const tip = [m[0] - s * w * e + c * w * 0.45, m[1] - w * (0.34 + 0.25 * t), m[2] + c * w * e + s * w * 0.45]; T(m, m2, tip, col, [c * 0.3 - s * e * 0.35, 0.85, s * 0.3 + c * e * 0.35]); } } }
  });
  const ps = []; for (const [x, d, h, r] of [[1010.5, -8.2, 1.0, 1.0], [1014.6, -9.6, 1.15, 1.1], [1018.2, -8.0, 0.9, 1.0], [1022.6, -9.2, 1.2, 1.15], [1026.4, -8.1, 1.05, 1.05], [1030.2, -9.8, 1.25, 1.1], [1033.4, -8.0, 0.95, 1.05], [1037.0, -8.6, 1.2, 1.2], [1039.2, -7.4, 0.9, 1.05]]) { const p = at(sOf(x), d); ps.push([p, r, h, 0xffffff]); world.addCircle(p[0], -p[1], 0.25); }
  inst(palm, ps, leaf);
}
