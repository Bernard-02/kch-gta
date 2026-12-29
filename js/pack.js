// 打包、拆包：背景工人（js/crew.js）蓋好的東西變成純資料（整塊的數字陣列，交過來不用複製），畫面這邊再變回 THREE 的物件。
// 材質不能直接交：describe() 把「跟預設值不一樣的地方」寫成一行字，兩邊一樣的字就是同一個材質（shelf.know 登記過的直接拿來用）。
// 自己寫了著色器的材質（onBeforeCompile）只認得 materials.js 的 weather()；其他特別的（布、樹、車）請在畫面那邊做（world.js 的 live）。
import { weather } from './materials.js';
import { cutPieces } from './cull.js';
const THREE = window.THREE;

// ------------------------------------------------------------ 材質、貼圖 ⇄ 文字
const SKIP = new Set(['uuid', 'id', 'version', 'userData', 'name', 'defines', 'type', 'onBeforeCompile', 'customProgramCacheKey']);
const PLAIN = new Map(); // 種類 → 一個什麼都沒改的材質
const plain = (t) => { if (!PLAIN.has(t)) PLAIN.set(t, new THREE[t]()); return PLAIN.get(t); };
const TEX = ['wrapS', 'wrapT', 'magFilter', 'minFilter', 'anisotropy', 'encoding', 'generateMipmaps', 'premultiplyAlpha', 'flipY'];
export const texProps = (t) => { const o = {}; for (const k of TEX) o[k] = t[k]; if (t.repeat.x !== 1 || t.repeat.y !== 1) o.repeat = [t.repeat.x, t.repeat.y]; return o; };
export function describe(m, keyOf) {
  const b = plain(m.type), p = {};
  for (const k of Object.keys(b)) {
    if (SKIP.has(k)) continue;
    const v = m[k], d = b[k];
    if (v === d || v === undefined) continue;
    if (v && v.isColor) { if (!d || !d.isColor || v.r !== d.r || v.g !== d.g || v.b !== d.b) p[k] = { c: [v.r, v.g, v.b] }; }
    else if (v && v.isVector2) { if (v.x !== d.x || v.y !== d.y) p[k] = { v: [v.x, v.y] }; }
    else if (v && v.isTexture) p[k] = { t: keyOf(v) };
    else if (v === null || typeof v !== 'object') p[k] = v;
  }
  return JSON.stringify([m.type, p, m.userData.weather || 0, m.userData.order ?? null]);
}

// ------------------------------------------------------------ 工人這邊：打包
export function createPacker() {
  const sent = new Set();
  const pixels = (t) => { // 貼圖 → [名字, 內容]。沒有名字的（各個檔案自己畫的小圖）照內容取名，兩輪畫出一樣的就只交一次
    const c = t.image, w = c.width, h = c.height, d = c.getContext('2d').getImageData(0, 0, w, h).data, u = new Uint32Array(d.buffer), p = JSON.stringify(texProps(t)); let a = 2166136261, b = 5381;
    for (let i = 0; i < u.length; i++) { a = Math.imul(a ^ u[i], 16777619); b = (Math.imul(b, 33) + u[i]) | 0; }
    return [`${w}x${h}:${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}${p}`, { w, h, data: d, p: texProps(t) }];
  };
  return function pack(out) {
    const move = [], tex = {}, geos = [], geoId = new Map();
    const keyOf = (t) => { if (!t.key) { const [k, v] = pixels(t); t.key = k; if (!sent.has(k)) { sent.add(k); tex[k] = v; move.push(v.data.buffer); } } return t.key; };
    const mat = (m) => (Array.isArray(m) ? m.map(mat) : m.userData.desc || (m.userData.desc = describe(m, keyOf)));
    const give = (a) => { move.push(a.buffer); return a; };
    const attrs = (g) => { const o = {}; for (const k in g.attributes) { const a = g.attributes[k]; o[k] = [give(a.array), a.itemSize, a.normalized, a.isInstancedBufferAttribute ? 1 : 0]; } return o; };
    const geo = (g) => { let i = geoId.get(g); if (i === undefined) { i = geos.push({ a: attrs(g), x: g.index ? give(g.index.array) : null, r: g.groups.length ? g.groups : null }) - 1; geoId.set(g, i); } return i; };
    const cityMesh = (m, max) => { // 不會動的大網格：順便切塊
      const g = m.geometry, cut = cutPieces(g.attributes.position.array, g.index.array); move.push(cut.index.buffer);
      return { m: mat(m.material), a: attrs(g), x: cut.index, it: give(Float32Array.from(cut.items.flatMap((i) => [i.start, i.count, i.x0, i.x1, i.y0, i.y1, i.z0, i.z1]))), max, c: m.castShadow, r: m.receiveShadow, o: m.renderOrder, n: m.name };
    };
    const near = new Map(out.world.insts.map((q) => [q.im, q]));
    const thing = (o) => {
      o.updateMatrix(); const e = o.matrix.elements, moved = e.some((v, i) => v !== (i % 5 ? 0 : 1)), q = near.get(o);
      const r = { t: o.type, k: o.isInstancedMesh ? 'InstancedMesh' : o.type, m: mat(o.material), g: geo(o.geometry), c: o.castShadow, r: o.receiveShadow, o: o.renderOrder, f: o.frustumCulled, n: o.name, mtx: moved ? [...e] : null };
      if (q) Object.assign(r, { count: q.n, near: { xs: give(q.xs), zs: give(q.zs), ms: give(q.ms), r: q.r, r0: q.r0 } });
      else if (o.isInstancedMesh) Object.assign(r, { count: o.count, im: give(o.instanceMatrix.array), ic: o.instanceColor && give(o.instanceColor.array) });
      return r;
    };
    const { segs, circles } = { segs: out.hits[0], circles: out.hits[1] }, S = new Float64Array(segs.length * 7), C = new Float64Array(circles.length * 3);
    segs.forEach((q, i) => { for (let k = 0; k < 7; k++) S[i * 7 + k] = q[k] === undefined ? NaN : q[k]; }); circles.forEach((q, i) => C.set(q, i * 3)); move.push(S.buffer, C.buffer);
    const w = out.world, frames = {}; for (const id in w.lmSites || {}) { const F = w.lmSites[id]; frames[id] = { ax: F.ax, az: F.az, tx: F.tx, tz: F.tz, nx: F.nx, nz: F.nz }; }
    const flags = out.flags || null;
    const msg = {
      city: [...out.statics.map((m) => cityMesh(m, 0)), ...out.near.map((m) => cityMesh(m, 85))], things: out.bag.map(thing), geos, tex,
      hits: { segs: S, circles: C }, arcs: out.arcs.map((q) => q.length).concat(NaN, ...out.arcs), blocks: out.blocks, grounds: out.grounds, flags,
      parked: w.parked, lamps: w.lamps,
      // 其他查得到的東西（測試、介面用）
      info: { start: w.start, spawns: w.spawns, dunBuilt: w.dunBuilt, shopStats: w.shopStats, lmAtlas: w.lmAtlas, streetSigns: w.streetSigns, flagPole: w.flagPole, backdrop: w.backdrop, railStat: w.railStat, riverStat: w.riverStat, lmProps: w.lmProps, drapeLog: w.drapeLog },
      frames, bays: give(Float64Array.from((w.shopBays || []).flatMap(({ F, w: bw, id, h, y = 0 }) => [F.ax, F.az, F.tx, F.tz, F.nx, F.nz, bw, id, h, y]))),
    };
    msg.arcs = give(Float64Array.from(msg.arcs));
    return [msg, [...new Set(move)]];
  };
}

// ------------------------------------------------------------ 畫面這邊：拆包
export function createShelf(findTex) {
  const mats = new Map(), texs = new Map();
  const texture = (key, own) => own[key] || texs.get(key) || findTex(key);
  const shelf = {
    // 畫面這邊自己已經做好的材質
    know(m) { m.userData.desc = describe(m, (t) => t.key || (t.key = 'own' + t.id)); mats.set(m.userData.desc, m); },
    addTex(list) { for (const k in list) { const q = list[k], t = pixelTexture(q); applyProps(t, q.p); t.key = k; texs.set(k, t); } },
    // own：只屬於這一批的貼圖（地標招牌的圖集：起點附近一張、全部一張）
    material(d, own, tag) {
      if (Array.isArray(d)) return d.map((q) => shelf.material(q, own, tag));
      const mine = Object.keys(own).some((k) => d.includes(`{"t":"${k}"}`)), id = mine ? tag + d : d;
      let m = mats.get(id);
      if (!m) {
        const [type, p, w, order] = JSON.parse(d); m = new THREE[type]();
        for (const k in p) { const v = p[k], to = k === '_alphaTest' ? 'alphaTest' : k; if (v && v.c) m[to].setRGB ? m[to].copy(new THREE.Color().fromArray(v.c)) : (m[to] = new THREE.Color().fromArray(v.c)); else if (v && v.v) m[to].set(...v.v); else if (v && v.t) m[to] = texture(v.t, own); else m[to] = v; }
        if (w) weather(m, ...w); if (order !== null) m.userData.order = order;
        mats.set(id, m);
      }
      return m;
    },
    drop(tag) { for (const [k, m] of mats) if (k.startsWith(tag)) { m.dispose(); mats.delete(k); } },
    geometry(q) { const g = new THREE.BufferGeometry(); for (const k in q.a) { const [arr, n, norm, inst] = q.a[k]; g.setAttribute(k, new THREE[inst ? 'InstancedBufferAttribute' : 'BufferAttribute'](arr, n, norm)); } if (q.x) g.setIndex(new THREE.BufferAttribute(q.x, 1)); if (q.r) for (const r of q.r) g.addGroup(r.start, r.count, r.materialIndex); return g; },
  };
  return shelf;
}
// 收到的整排數字 → 原本的樣子
export const readPieces = (f) => { const o = []; for (let i = 0; i < f.length; i += 8) o.push({ start: f[i], count: f[i + 1], x0: f[i + 2], x1: f[i + 3], y0: f[i + 4], y1: f[i + 5], z0: f[i + 6], z1: f[i + 7], v: true, far: false, s: false }); return o; };
export const readArcs = (f) => { const n = f.findIndex(Number.isNaN), o = []; for (let i = 0, k = n + 1; i < n; k += f[i++]) o.push([...f.subarray(k, k + f[i])]); return o; };
export const readBays = (f) => { const o = []; for (let i = 0; i < f.length; i += 10) o.push({ F: { ax: f[i], az: f[i + 1], tx: f[i + 2], tz: f[i + 3], nx: f[i + 4], nz: f[i + 5] }, w: f[i + 6], id: f[i + 7], h: f[i + 8], y: f[i + 9] }); return o; };
// 一包像素 → 貼圖（跟畫布做的貼圖一樣：上下顛倒、有縮小版）
export function pixelTexture({ w, h, data }) {
  const t = new THREE.DataTexture(data && new Uint8Array(data.buffer, data.byteOffset, data.byteLength), w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  t.flipY = true; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.unpackAlignment = 4; t.needsUpdate = true;
  return t;
}
export function applyProps(t, p) { for (const k of TEX) t[k] = p[k]; if (p.repeat) t.repeat.set(...p.repeat); }
