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

export function buildArch(scene, world, c) {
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
  scene.add(g);
}
