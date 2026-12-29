// 工班：把「只要算、不用碰顯示卡」的工作交給背景工人（Web Worker），畫面那條執行緒才不會卡住（第 36 版；
// 使用者 2026-12-29：「讓載入的速度可以再快一點，先生成必要模型，剩下的就等載入之後再load就好了」）。
//   蓋城市的（city）：跑 world.js 的 createWorld({ geo })。先蓋起點附近一圈（遠的用替身），交出去；再從頭完整蓋一次。
//   畫貼圖的（paint）：materials.js、facade.js 那些用程式畫的貼圖。一開始就看得到的先畫。
// 工人跑的是同一份程式（main.js 發現自己在工人裡就只叫 serve），所以地標模組、materials.js 都不用分兩種寫法；
// document.createElement('canvas') 在工人裡換成 OffscreenCanvas（js/worker.js）。
// 沒有這些功能的舊瀏覽器（或網址加 ?solo）：全部在畫面那條執行緒做完才開始，跟第 35 版一樣。
import { createWorld, realShops } from './world.js';
import * as MT from './materials.js';
import { makeFacadeAtlas, makeShopAtlas, makeSignAtlas, makeRealSignAtlas, makeUpperAtlas } from './facade.js';
import { curtainTexture } from './lmkit.js';
import { blob, json, fonts, give, url } from './asset.js';
import { createPacker, pixelTexture, texProps } from './pack.js';
const THREE = window.THREE;

const REACH = 200;   // 起點附近先蓋多遠（公尺）
// 工人會畫的貼圖。world.js 裡用 T('名字', …) 要的；沒列在這裡的由畫面那邊自己畫（新的貼圖忘了加也沒關係，只是會慢一點）
const PAINT = {
  brick: MT.brick, paver: MT.paver, yard: MT.yard, asphalt: MT.asphalt, grass: MT.grass, kerb: MT.kerbstone, ripple: MT.ripple, planks: MT.planks, hedge: MT.hedge,
  plaster: MT.plaster, roof: MT.roofTile, shutter: MT.shutter, floor: MT.floorTile, parts: MT.parts, atlas: makeFacadeAtlas, upper: (o) => makeUpperAtlas(o.plaster.map.image),
  shops: makeShopAtlas, signs: makeSignAtlas, realSigns: makeRealSignAtlas, curtain: curtainTexture, decals: MT.decals, shade: MT.shade,
};
// 只有離起點遠的街道才用到的鋪面：進遊戲以後才畫
const LATER = { slate: MT.slate, octa: MT.octagon, rose: MT.roseTile, court: MT.courtSlab, greyBrick: MT.greyBrick, wave: MT.waveSetts };

// ============================================================ 工人這邊
export function serve() {
  THREE.ColorManagement.legacyMode = false;
  self.onmessage = ({ data: m }) => {
    if (m.file) return give(m.file, m.blob);
    const run = { city, paint }[m.job];
    run(m).catch((e) => postMessage({ fail: String((e && e.stack) || e) }));
  };
  for (const m of self.KR_INBOX.splice(0)) self.onmessage({ data: m });
}
const stubTex = (name) => { const t = new THREE.Texture(); t.key = name; for (const k of ['map', 'normalMap']) { t[k] = new THREE.Texture(); t[k].key = name + '.' + k; } return t; };
// 蓋一座城。near：只有這一圈是真的
const buildCity = (near, more) => createWorld({ add() {} }, { geo: true, near, tex: stubTex, ...more });
const strip = (draw, y0, y1) => { const c = document.createElement('canvas'); c.width = draw.size[0]; c.height = y1 - y0; const g = c.getContext('2d'); draw(g, y0, y1); return g.getImageData(0, 0, c.width, c.height).data; };
async function city({ near }) {
  const pack = createPacker(), map = await json('kuching.json').catch(() => null);
  if (!near.at && map) { const s = (map.spawns || [])[0] || map.start || { x: 0, y: 0 }; Object.assign(near, { x: s.x, y: s.y }); }
  let bitmap = null;
  for (const first of [true, false]) {
    const t0 = performance.now(), out = await buildCity(first ? near : null, { mapDone: !first }), t1 = performance.now(), [msg, move] = pack(out), draw = out.drawAtlas, cuts = draw.cuts(256);
    if (out.world.minimap) { bitmap = out.world.minimap.transferToImageBitmap(); msg.minimap = bitmap; move.push(bitmap); }
    msg.atlas = { w: draw.size[0], h: draw.size[1], n: cuts.length - 1 }; msg.ms = [Math.round(t1 - t0), Math.round(performance.now() - t1)];
    postMessage({ city: msg, last: !first }, move);
    for (let i = 0; i < cuts.length - 1; i++) { const data = strip(draw, cuts[i], cuts[i + 1]); postMessage({ strip: { y: cuts[i], h: cuts[i + 1] - cuts[i], data, last: i === cuts.length - 2 }, full: !first }, [data.buffer]); }
  }
}
async function paint() {
  await fonts(); realShops((await json('shops.json').catch(() => ({ shops: [] }))).shops);
  const made = {};
  for (const [list, first] of [[PAINT, true], [LATER, false]]) {
    for (const name in list) {
      const r = (made[name] = list[name](made)), out = {}, move = [];
      for (const [k, t] of r.isTexture ? [[name, r]] : [[name + '.map', r.map], [name + '.normalMap', r.normalMap]]) if (t) { const c = t.image, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; out[k] = { w: c.width, h: c.height, data: d, p: texProps(t) }; move.push(d.buffer); }
      if (name !== 'plaster') made[name] = null;
      postMessage({ tex: out }, move);
    }
    postMessage({ painted: first ? 'first' : 'all' });
  }
}

// ============================================================ 畫面這邊
// 一條一條的訊息排隊（先到的先放著，要的人再來拿）
function queue() { const have = [], want = []; return { put(v) { const w = want.shift(); if (w) w[0](v); else have.push(v); }, take: () => new Promise((ok, no) => { if (have.length) ok(have.shift()); else want.push([ok, no]); }), fail(e) { for (const w of want.splice(0)) w[1](e); } }; }

export function hire(renderer) {
  const slots = new Map(), cities = queue(), strips = [queue(), queue()], crew = { renderer, live: true, solo: false, log: [], onTex: null };
  // 貼圖先給一張 1×1 的，工人畫好再換（畫面那邊改過的設定——重複幾次、多清楚——留著）
  const slot = (key) => { let t = slots.get(key); if (!t) { t = pixelTexture({ w: 1, h: 1, data: new Uint8ClampedArray(key.endsWith('normalMap') ? [128, 128, 255, 255] : [128, 126, 120, 255]) }); t.key = key; t.was = texProps(t); t.wait = true; slots.set(key, t); } return t; };
  const fill = (key, q) => { const t = slot(key); t.dispose(); t.image = { data: new Uint8Array(q.data.buffer), width: q.w, height: q.h }; for (const k in t.was) if (t[k] === t.was[k]) t[k] = q.p[k]; if (q.p.repeat && t.repeat.x === 1 && t.repeat.y === 1) t.repeat.set(...q.p.repeat); t.wait = false; t.needsUpdate = true; crew.onTex?.(t); };
  crew.findTex = slot;
  crew.tex = (name, fn) => {
    if (name === 'lmSigns') return slot(name);                       // 地標的招牌：每一批自己帶（stage.js）
    if (!crew.solo && (PAINT[name] || LATER[name])) { const t = slot(name); t.map = slot(name + '.map'); t.normalMap = slot(name + '.normalMap'); return t; }
    const r = MT.timed(name, fn); if (r.isTexture) { r.key = name; slots.set(name, r); } else for (const k of ['map', 'normalMap']) if (r[k]) { r[k].key = name + '.' + k; slots.set(r[k].key, r[k]); }
    return r;
  };
  let can = typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function' && !/[?&]solo\b/.test(window.location.search);
  try { if (sessionStorage.getItem('kr-solo')) can = false; } catch (e) { /* 不能存也沒關係 */ }
  const team = [];
  if (can) {
    try {
      const three = [...document.scripts].map((s) => s.src).find((s) => /three(\.min)?\.js/.test(s)), L = window.KR_LOAD, app = (L && L.app) || new URL('./main.js', import.meta.url).href, boot = (L && L.worker) || new URL('./worker.js', import.meta.url).href;
      const start = (files, job) => {
        const w = new Worker(boot + '#' + encodeURIComponent(JSON.stringify([three, app])), { type: 'module' });
        w.onmessage = ({ data: m }) => { if (m.fail) return broke(m.fail); if (m.city) { m.city.last = m.last; cities.put(m.city); } else if (m.strip) strips[m.full ? 1 : 0].put(m.strip); else if (m.tex) { for (const k in m.tex) fill(k, m.tex[k]); } else if (m.painted) done[m.painted](); };
        w.onerror = (e) => { e.preventDefault?.(); broke(e.message || '工人開不起來'); };
        w.postMessage(job);
        for (const f of files) blob(f).then((b) => b, () => null).then((b) => w.postMessage({ file: f, blob: b }));
        team.push(w); return w;
      };
      const F = ['barlow-500.woff2', 'barlow-700.woff2'], done = {};
      crew.painted = new Promise((ok) => { done.first = ok; }); crew.paintedAll = new Promise((ok) => { done.all = ok; });
      const near = { r: REACH }; if (crew.at) Object.assign(near, crew.at, { at: true });
      start(['kuching.json', 'shops.json', 'terrain.json', 'cars.json', ...F], { job: 'city', near });
      start(['shops.json', ...F], { job: 'paint' });
    } catch (e) { can = false; }
  }
  // 工人出事：下次（和重新整理以後）改用一條執行緒做
  const broke = (why) => { console.error('背景工人出錯：', why); try { sessionStorage.setItem('kr-solo', '1'); } catch (e) { /* 不能存也沒關係 */ } const e = new Error('crew'); e.crew = true; cities.fail(e); strips.forEach((q) => q.fail(e)); crew.broken = e; crew.onBroken?.(e); };
  if (!can) {
    crew.solo = true; crew.painted = crew.paintedAll = Promise.resolve();
    crew.next = async () => { // 一條執行緒：蓋完整的，直接拆開來用
      const out = await buildCity(null, { solo: true }), [msg] = createPacker()(out), draw = out.drawAtlas, cuts = draw.cuts(256);
      msg.minimap = out.world.minimap; msg.atlas = { w: draw.size[0], h: draw.size[1], n: cuts.length - 1 }; msg.last = true;
      crew.strip = async (i) => ({ y: cuts[i], h: cuts[i + 1] - cuts[i], data: strip(draw, cuts[i], cuts[i + 1]) });
      return msg;
    };
  } else { crew.next = () => (crew.broken ? Promise.reject(crew.broken) : cities.take()); crew.strip = (i, full) => strips[full ? 1 : 0].take(); }
  crew.dismiss = () => { for (const w of team.splice(0)) w.terminate(); };
  return crew;
}
