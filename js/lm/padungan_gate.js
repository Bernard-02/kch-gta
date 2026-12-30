// 浮羅岸尾端：唐人街牌坊和古晉大貓（照 2026-02 街景重做；字是街景上看得到的，中間的市徽不做）
import { canvasTexture, mat } from '../util.js';
const THREE = window.THREE;
const mesh = (g, m, x = 0, y = 0, z = 0) => { const q = new THREE.Mesh(g, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; return q; };
const box = (w, h, d, m, x, y, z) => mesh(new THREE.BoxGeometry(w, h, d), m, x, y, z);

// 翹簷的屋頂：w 簷口寬、d 深、h 高；y 是簷口的高度
function roof(g, x, y, w, d, h, blue, gold) {
  const NX = 14, NT = 5, make = (dy, k) => {
    const p = [], ix = [], row = (sd) => { const b = p.length / 3; for (let j = 0; j <= NT; j++) { const t = j / NT, hw = (w * 0.31 + w * 0.19 * t) * k, z = (0.2 + (d / 2 - 0.2) * t) * k * sd; for (let i = 0; i <= NX; i++) { const u = i / NX * 2 - 1; p.push(x + u * hw, y + dy + h * (1 - t) ** 1.6 + 0.7 * t * t * Math.abs(u) ** 5, z); } }
      for (let j = 0; j < NT; j++) for (let i = 0; i < NX; i++) { const a = b + j * (NX + 1) + i, c = a + NX + 1; ix.push(a, c, a + 1, a + 1, c, c + 1); } return b; };
    const A = row(1), B = row(-1); for (const i of [0, NX]) for (let j = 0; j < NT; j++) { const o = j * (NX + 1) + i, q = o + NX + 1; ix.push(A + o, A + q, B + o, B + o, A + q, B + q); }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setIndex(ix); G.computeVertexNormals(); return G;
  };
  g.add(mesh(make(0, 1), blue), mesh(make(-0.24, 0.985), gold));
  g.add(box(w * 0.6, 0.5, 0.36, blue, x, y + h + 0.12, 0)); for (const s of [1, -1]) g.add(box(0.26, 0.95, 0.5, blue, x + s * w * 0.3, y + h + 0.3, 0));
}
const board = (text, w, h, o = {}) => { // 招牌：字照給的順序由左到右
  const t = canvasTexture(512, Math.round(512 * h / w), (c, W, H) => { c.fillStyle = o.bg || '#7c1f26'; c.fillRect(0, 0, W, H); if (o.line !== 0) { c.strokeStyle = '#d9b34e'; c.lineWidth = 6; c.strokeRect(10, 10, W - 20, H - 20); } c.fillStyle = o.fg || '#e8c65a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = o.font || `700 ${H * 0.62}px "Noto Serif TC","Songti TC","PMingLiU",serif`; const n = [...text]; if (o.word) c.fillText(text, W / 2, H * 0.54); else n.forEach((q, i) => c.fillText(q, W * (n.length === 2 ? 0.32 + i * 0.36 : 0.5), H * 0.54)); });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat(0xffffff, { map: t, roughness: 0.55 }));
};

export function buildGate(scene, world, c) {
  const g = new THREE.Group(), blue = mat(0x243a63, { roughness: 0.5, side: THREE.DoubleSide }), gold = mat(0xd9bd62, { roughness: 0.6, side: THREE.DoubleSide }), pink = mat(0xd9a594, { roughness: 0.75 }), red = mat(0xa8433f, { roughness: 0.7 }), yel = mat(0xe3cd74, { roughness: 0.7 }), teal = mat(0x6f8fa3, { roughness: 0.7 }), green = mat(0x7d9a78, { roughness: 0.7 }), dark = mat(0x35443f, { roughness: 0.7 });
  const x0 = c[0], z0 = -c[1], a = 1.154; g.position.set(x0, world.hAt(x0, z0), z0); g.rotation.y = a;         // 正面（+z）朝東；+x 是北
  const post = (x, w) => { g.add(box(w + 0.45, 1.0, 1.9, red, x, 0.5, 0), box(w, 5.0, 1.45, pink, x, 3.4, 0)); for (const s of [1, -1]) { const p = box(w * 0.62, 4.0, 0.02, yel, x, 3.4, s * 0.735), q = box(w * 0.58, 3.92, 0.03, pink, x, 3.4, s * 0.737); g.add(p, q); } world.addCircle(x0 + Math.cos(a) * x, z0 - Math.sin(a) * x, w * 0.62); };
  post(11.7, 1.7); post(-11.7, 1.7); post(1.45, 1.25); post(-1.45, 1.25);
  g.add(box(1.7, 1.1, 1.0, pink, 0, 5.3, 0), box(4.4, 1.05, 1.6, yel, 0, 6.35, 0));
  for (const s of [1, -1]) {
    g.add(box(1.9, 1.05, 1.6, yel, s * 11.7, 6.35, 0), box(8.6, 0.95, 1.2, pink, s * 6.45, 6.35, 0));                                            // 橫樑
    for (const e of [1, -1]) { g.add(box(0.5, 0.97, 1.22, dark, s * 6.45 + e * 3.9, 6.35, 0), box(1.1, 0.5, 1.0, pink, s * 6.45 + e * 3.75, 5.65, 0)); for (const f of [1, -1]) g.add(box(4.9, 0.4, 0.02, e > 0 ? yel : pink, s * 6.45, 6.35, f * (e > 0 ? 0.605 : 0.61))); }
    g.add(box(5.6, 1.6, 1.1, green, s * 6.2, 7.65, 0), box(5.6, 0.85, 1.12, teal, s * 6.2, 8.85, 0));                                          // 匾的那一面牆、斗拱
    g.add(box(3.6, 0.7, 1.0, teal, s * 10.9, 7.15, 0), box(1.7, 0.7, 1.0, teal, s * 2.8, 7.15, 0));
    for (let i = 0; i < 9; i++) for (const f of [1, -1]) g.add(box(0.2, 0.5, 0.5, blue, s * 6.2 + (i - 4) * 0.62, 9.05, f * 0.72));
    roof(g, s * 6.2, 9.5, 8.4, 4.4, 1.35, blue, gold); roof(g, s * 11.3, 7.75, 5.4, 3.9, 0.95, blue, gold); roof(g, s * 2.75, 7.75, 2.5, 3.2, 0.6, blue, gold);
  }
  g.add(box(3.9, 1.5, 1.1, green, 0, 7.6, 0), box(3.9, 0.6, 1.12, teal, 0, 8.6, 0)); roof(g, 0, 9.0, 6.2, 4.0, 1.15, blue, gold);
  const word = { bg: '#e3cd74', fg: '#b8923a', line: 0, word: 1, font: '700 58px "Times New Roman",serif' };
  for (const [f, L, R, W] of [[1, '洲瀛', '海南', 'SELAMAT DATANG'], [-1, '寶天', '華物', 'SELAMAT JALAN']]) for (const [t, x, y, w, h, o] of [[L, -6.2, 7.65, 4.6, 1.15], [R, 6.2, 7.65, 4.6, 1.15], ['', 0, 7.6, 3.1, 1.1], [W, 0, 6.35, 4.2, 0.8, word]]) { const b = board(t, w, h, o); b.position.set(x * f, y, f * (o ? 0.81 : 0.56)); if (f < 0) b.rotation.y = Math.PI; g.add(b); }
  // 牌坊西邊分隔島上的石頭鐘塔
  const st = mat(0x9b9384, { roughness: 0.9 }), T = new THREE.Group(); T.add(box(1.5, 0.8, 1.5, st, 0, 0.4, 0), box(1.05, 4.2, 1.05, st, 0, 2.8, 0), box(1.35, 0.3, 1.35, st, 0, 5.0, 0)); for (let k = 0; k < 4; k++) { const f = mesh(new THREE.CircleGeometry(0.36, 20), mat(0xf2f0e6), Math.sin(k * Math.PI / 2) * 0.53, 4.35, Math.cos(k * Math.PI / 2) * 0.53); f.rotation.y = k * Math.PI / 2; const h = box(0.04, 0.26, 0.01, blue, 0, 0.1, 0.01), m = box(0.2, 0.04, 0.01, blue, 0.08, 0, 0.01); f.add(h, m); T.add(f); }
  T.position.set(0, 0, -4.6); g.add(T); world.addCircle(x0 - Math.sin(a) * 4.6, z0 - Math.cos(a) * 4.6, 0.85); scene.add(g);
}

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
