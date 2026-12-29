// shell_check.py 用的：不開瀏覽器，直接在 Node 裡把 createWorld() 跑一遍，倒出場景（畫布、圖片都是假的，只要形狀）。
// 好處：不用排大家共用的瀏覽器鎖；每個三角形還會記下「是哪個檔案第幾行畫的」。用法：node shell_node.mjs <輸出資料夾> [空地間隔] [牆邊間隔] [東0,東1,北0,北1]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
const HERE = path.dirname(path.dirname(fileURLToPath(import.meta.url))), require = createRequire(import.meta.url);
const [out, gapOpen = '14', gapNear = '8', only = ''] = process.argv.slice(2);
const THREE = require(process.env.KR_THREE || '/home/claude/kr-test/package/build/three.min.js');
const g = globalThis;
g.window = g; g.THREE = THREE; g.self = g; g.innerWidth = 1280; g.innerHeight = 720; g.devicePixelRatio = 1; g.addEventListener = () => {}; g.requestAnimationFrame = (f) => setTimeout(f, 0);
const ctx = (cv) => new Proxy({ canvas: cv, measureText: (s) => ({ width: String(s).length * 0.5 * (parseFloat((/([\d.]+)px/.exec(cv.c?.font || '') || [])[1]) || 10), actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }), createImageData: (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), getImageData: (x, y, w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }), createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }), createPattern: () => ({ setTransform() {} }) }, { get: (t, k) => (k in t ? t[k] : () => {}), set: (t, k, v) => { t[k] = v; return true; } });
const el = () => { const e = { style: {}, width: 300, height: 150, getContext: () => (e.c ||= ctx(e)), append() {}, remove() {}, addEventListener() {}, toDataURL: () => '' }; return e; };
g.document = { createElement: el, createElementNS: el, getElementById: () => el(), head: el(), body: el(), addEventListener() {}, baseURI: 'http://x/' };
g.Image = class { constructor() { this.width = this.naturalWidth = 1024; this.height = this.naturalHeight = 1024; this.complete = true; } decode() { return Promise.resolve(); } };
const T0 = Date.now(); g.KR_LOAD = { url: () => null, get: () => null, step: (k, t) => process.env.KR_VERBOSE && console.log(k.toFixed(2), t || '', ((Date.now() - T0) / 1000).toFixed(1)) }; URL.createObjectURL = () => 'blob:x'; URL.revokeObjectURL = () => {};
const fetch0 = g.fetch; g.fetch = async (u) => (String(u).startsWith('file:') ? new Response(fs.readFileSync(fileURLToPath(u))) : fetch0(u));
g.Path2D = class {}; g.localStorage = { getItem: () => null, setItem() {} };
const say = console.log, warn = console.warn; console.warn = (...a) => { if (!/Material|Texture/.test(String(a[0]))) warn(...a); };

// ---- 每個三角形是哪一行畫的：Soup、Batch 的索引陣列換成會記名字的
const SRC = [''], ids = new Map(), LOW = /(^|\/)(node:|shell_node)|at new |Array\.(forEach|map)/, KIT = new Set(['quad', 'tri', 'face', 'fan', 'box', 'panel', 'bx', 'push']);
Error.stackTraceLimit = 9;
const site = () => { const o = {}, p = Error.prepareStackTrace; let fr; Error.prepareStackTrace = (_, s) => { fr = s; return ''; }; Error.captureStackTrace(o, site); void o.stack; Error.prepareStackTrace = p;
  const L = []; for (const f of fr) { const u = f.getFileName() || ''; if (!u.includes('/js/')) continue; if (KIT.has(f.getFunctionName()) || KIT.has(f.getMethodName())) continue; L.push(u.slice(u.lastIndexOf('/js/') + 4) + ':' + f.getLineNumber() + ':' + f.getColumnNumber()); if (L.length === 3) break; } return L.join('<'); };
const track = (C) => Object.defineProperty(C.prototype, 'i', { configurable: true, set(v) {
  const src = []; v.src = src;
  v.push = function (...a) { const s = site(); let k = ids.get(s); if (k === undefined) { ids.set(s, (k = SRC.length)); SRC.push(s); } for (let t = 0; t < a.length; t += 3) src.push(k); return Array.prototype.push.apply(this, a); };
  Object.defineProperty(this, 'i', { value: v, writable: true, enumerable: true, configurable: true });
} });
const kept = new Map(), si = THREE.BufferGeometry.prototype.setIndex;
THREE.BufferGeometry.prototype.setIndex = function (ix) { if (Array.isArray(ix) && ix.src && ix.src.length * 3 === ix.length) kept.set(this.attributes.position, { index: Uint32Array.from(ix), src: Uint32Array.from(ix.src) }); return si.call(this, ix); };
const nanCheck = THREE.BufferGeometry.prototype.computeBoundingSphere; void nanCheck;

const mod = (f) => import(pathToFileURL(path.join(HERE, 'js', f)));
THREE.ColorManagement.legacyMode = false;
const [{ Soup }, W] = [await mod('shophouse.js'), await mod('world.js')];
if (!process.env.KR_NOSRC) { track(Soup); track(W.Batch); }
const scene = new THREE.Scene(), t0 = Date.now(); 
const stubTex = (name) => { const t = new THREE.Texture(); t.key = name; for (const k of ['map', 'normalMap']) { t[k] = new THREE.Texture(); t[k].key = name + '.' + k; } return t; };
const { world, statics, near, bag } = await W.createWorld(scene, { geo: true, near: null, tex: stubTex });   // 第 36 版起：geo＝蓋城市那一半（地面在 live 那邊，不在這裡）
for (const m of [...statics, ...near, ...bag]) scene.add(m);
say(`城市蓋好 ${((Date.now() - t0) / 1000).toFixed(1)} 秒`);
g.__kr = { scene, world, char: null };
g.SHELL_SAVE = (name, parts) => { const fd = fs.openSync(path.join(out, name), 'w'); for (const p of parts) fs.writeSync(fd, Buffer.from(p.buffer || p, p.byteOffset || 0, p.byteLength)); fs.closeSync(fd); return 1; };
if (process.env.KR_EVAL) { say((0, eval)(process.env.KR_EVAL)); process.exit(0); }   // 臨時查東西用：KR_EVAL='表達式'（拿得到 __kr.world）
g.SHELL_KEPT = kept; g.SHELL_SRC = SRC;
(0, eval)(fs.readFileSync(path.join(HERE, 'tools/shell_dump.js'), 'utf8'));
const meta = JSON.parse(g.SHELL.tris()); g.SHELL.occ();
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify(meta));
say(`場景 ${(meta.total / 1e6).toFixed(2)} 百萬面（遠景以外常駐的 ${JSON.stringify(meta.count)}）`);
if (gapOpen !== '0') { const n = g.SHELL.flood(), p = g.SHELL.views(+gapOpen, +gapNear, only ? only.split(',').map(Number) : null); say(`走得到 ${n} 平方公尺，${p} 個點`); }
process.exit(0);
