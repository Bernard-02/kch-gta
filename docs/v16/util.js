// 共用小工具：數學、材質、幾何
const THREE = window.THREE;

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, rate, dt) => a + (b - a) * (1 - Math.exp(-rate * dt));

export function angDiff(a, b) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}
export const dampAngle = (a, b, rate, dt) => a + angDiff(a, b) * (1 - Math.exp(-rate * dt));

// 固定種子的亂數，讓每次載入的場景長得一樣
export function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...opts });
}

export function mesh(geo, material, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  return m;
}

// 兩點之間的圓棒（車架、把手、柱子都用它）
export function rod(a, b, r, material, seg = 8) {
  const A = new THREE.Vector3(a[0], a[1], a[2]);
  const B = new THREE.Vector3(b[0], b[1], b[2]);
  const len = A.distanceTo(B);
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, seg), material);
  m.position.copy(A).add(B).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize());
  m.castShadow = true;
  return m;
}

// 側面輪廓拉出厚度：輪廓的 x 變成車頭方向（世界 +Z），厚度置中在世界 X
export function extrudeSide(shape, width, bevel = 0, curveSegments = 14) {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments,
  });
  geo.translate(0, 0, -(width - bevel * 2) / 2);
  geo.rotateY(-Math.PI / 2);
  return geo;
}

export function canvasTexture(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.encoding = THREE.sRGBEncoding;
  tex.anisotropy = 4;
  return tex;
}

// 馬來西亞車牌：黑底白字
export function plateTexture(lines) {
  const two = lines.length > 1;
  return canvasTexture(256, two ? 160 : 72, (g, w, h) => {
    g.fillStyle = '#0b0b0c';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = '#d9d9d4';
    g.lineWidth = 4;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.fillStyle = '#f4f4ef';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `bold ${two ? 62 : 50}px "Arial Narrow", "Barlow Condensed", Arial, sans-serif`;
    lines.forEach((t, i) => g.fillText(t, w / 2, two ? 46 + i * 68 : h / 2 + 2));
  });
}

// 把多個幾何合併成一個，每個可以帶自己的顏色（寫進頂點色）
export function mergeColored(list) {
  const p = [], n = [], c = [];
  for (const [geo, color] of list) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    if (!g.attributes.normal) g.computeVertexNormals();
    const pos = g.attributes.position.array, nor = g.attributes.normal.array;
    for (let i = 0; i < pos.length; i++) { p.push(pos[i]); n.push(nor[i]); }
    const col = new THREE.Color(color);
    for (let i = 0; i < pos.length / 3; i++) c.push(col.r, col.g, col.b);
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3));
  out.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
  return out;
}
