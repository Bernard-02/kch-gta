// 工班：把「只要算、不用碰顯示卡」的工作交給背景工人（Web Worker），畫面那條執行緒才不會卡住（第 36 版；
// 使用者 2026-12-29：「讓載入的速度可以再快一點，先生成必要模型，剩下的就等載入之後再load就好了」）。
//   蓋城市的（city）：跑 world.js 的 createWorld({ geo })。先蓋起點附近一圈（遠的用替身），交出去；再從頭完整蓋一次。
//   畫貼圖的（paint）：materials.js、facade.js 那些用程式畫的貼圖。一開始就看得到的先畫。
// 工人跑的是同一份程式（main.js 發現自己在工人裡就只叫 serve），所以地標模組、materials.js 都不用分兩種寫法；
// document.createElement('canvas') 在工人裡換成 OffscreenCanvas（js/worker.js）。
// 沒有這些功能的舊瀏覽器（或網址加 ?solo）：全部在畫面那條執行緒做完才開始，跟第 35 版一樣。
import { createWorld, realShops, Batch } from './world.js';
import { buildOuter, outerBuffers } from './outer.js';
import { createTerrain } from './terrain.js';
import * as MT from './materials.js';
import { makeFacadeAtlas, makeShopAtlas, makeSignAtlas, makeRealSignAtlas, makeUpperAtlas, realSignRows } from './facade.js';
import { curtainTexture } from './lmkit.js';
import { blob, json, fonts, give, stepShare } from './asset.js';
import { createPacker, pixelTexture, texProps } from './pack.js';
const THREE = window.THREE;

const REACH = 160;   // 起點附近先蓋多遠（公尺）
// 工人會畫的貼圖。world.js 裡用 T('名字', …) 要的；沒列在這裡的由畫面那邊自己畫（新的貼圖忘了加也沒關係，只是會慢一點）
const PAINT = {
  brick: MT.brick, yard: MT.yard, asphalt: MT.asphalt, grass: MT.grass, kerb: MT.kerbstone, ripple: MT.ripple, planks: MT.planks,
  plaster: MT.plaster, roof: MT.roofTile, shutter: MT.shutter, floor: MT.floorTile, parts: MT.parts, atlas: makeFacadeAtlas, upper: (o) => makeUpperAtlas(o.plaster.map.image),
  shops: makeShopAtlas, signs: makeSignAtlas, realSigns: makeRealSignAtlas, curtain: curtainTexture, decals: MT.decals, shade: MT.shade,
};
// 只有離起點遠的地方才用到的：進遊戲以後才畫
const LATER = { hedge: MT.hedge, crazy: MT.crazy, court: MT.courtSlab, wave: MT.waveSetts, greyBrick: MT.greyBrick, slate: MT.slate, octa: MT.octagon, rose: MT.roseTile, paver: MT.paver };

// ============================================================ 工人這邊
// 起點附近的做完先停著，等遊戲的第一格畫出來（crew.go）才繼續做其他的：核心少的機器才不會搶
let go; const started = new Promise((ok) => { go = ok; });
export function serve() {
  THREE.ColorManagement.legacyMode = false;
  self.onmessage = ({ data: m }) => {
    if (m.file) return give(m.file, m.blob);
    if (m.go) return go();
    const run = { city, paint }[m.job];
    run(m).catch((e) => postMessage({ fail: String((e && e.stack) || e) }));
  };
  for (const m of self.KR_INBOX.splice(0)) self.onmessage({ data: m });
}
const stubTex = (name) => { const t = new THREE.Texture(); t.key = name; for (const k of ['map', 'normalMap']) { t[k] = new THREE.Texture(); t[k].key = name + '.' + k; } return t; };
// 蓋一座城。near：只有這一圈是真的
const buildCity = (near, more) => createWorld({ add() {} }, { geo: true, near, tex: stubTex, ...more });
const strip = (draw, y0, y1) => { const c = document.createElement('canvas'); c.width = draw.size[0]; c.height = y1 - y0; const g = c.getContext('2d'); draw(g, y0, y1); return g.getImageData(0, 0, c.width, c.height).data; };
// 擴充的地區（js/outer.js）。檔案拿不到就算了：老街區照玩
async function outside() { try { const [O, map, ground] = await Promise.all(['outer.json', 'kuching.json', 'terrain.json'].map(json)); return buildOuter(O, createTerrain(ground), Batch, map.land); } catch (e) { console.warn('外圍沒有載進來：', e); return null; } }
async function city({ near }) {
  const pack = createPacker(), map = await json('kuching.json').catch(() => null);
  if (!near.at && map) { const s = (map.spawns || [])[0] || map.start || { x: 0, y: 0 }; Object.assign(near, { x: s.x, y: s.y }); }
  let bitmap = null;
  for (const first of [true, false]) {
    if (!first) await started;
    const t0 = performance.now(), out = await buildCity(first ? near : null, { mapDone: !first }), t1 = performance.now(), [msg, move] = pack(out), draw = out.drawAtlas, cuts = draw.cuts(256);
    if (out.world.minimap) { bitmap = out.world.minimap.transferToImageBitmap(); msg.minimap = bitmap; move.push(bitmap); }
    msg.atlas = { w: draw.size[0], h: draw.size[1], n: cuts.length - 1 }; msg.ms = [Math.round(t1 - t0), Math.round(performance.now() - t1)]; msg.at = Math.round(performance.timeOrigin + t0);   // 開工的時刻
    // 分成小包寄（收的那邊拆一大包會卡一下）：第一包是碰撞、清單，後面一包六十個網格
    const all = msg.city, N = 60, own = new Set(), of = (list) => { const b = []; for (const q of list) for (const v of [q.x, q.it, ...Object.values(q.a).map((t) => t[0])]) if (!own.has(v.buffer)) { own.add(v.buffer); b.push(v.buffer); } return b; };
    const packs = []; for (let i = 0; i < all.length; i += N) { const list = all.slice(i, i + N); packs.push([{ more: list, full: !first }, of(list)]); }
    msg.city = []; msg.packs = packs.length; postMessage({ city: msg, last: !first }, move.filter((b) => !own.has(b)));
    for (const [m, b] of packs) postMessage(m, b);
    for (let i = 0; i < cuts.length - 1; i++) { const data = strip(draw, cuts[i], cuts[i + 1]); postMessage({ strip: { y: cuts[i], h: cuts[i + 1] - cuts[i], data, last: i === cuts.length - 2 }, full: !first }, [data.buffer]); }
  }
  const pk = await outside(); if (pk) pk.map.c = pk.map.c.transferToImageBitmap(); postMessage({ outer: pk }, pk ? [...outerBuffers(pk), pk.map.c] : []);
}
const used = { realSigns: realSignRows };   // 圖集下半截還沒用到的就不用傳（畫布的高度是固定的，貼圖座標照它算）
async function paint() {
  await fonts(); realShops((await json('shops.json').catch(() => ({ shops: [] }))).shops);
  const made = {};
  for (const [list, first] of [[PAINT, true], [LATER, false]]) {
    if (!first) await started;
    for (const name in list) {
      const r = (made[name] = list[name](made)), out = {}, move = [];
      for (const [k, t] of r.isTexture ? [[name, r]] : [[name + '.map', r.map], [name + '.normalMap', r.normalMap]]) if (t) { const c = t.image, n = used[name] ? Math.min(c.height, used[name]()) : c.height, d = c.getContext('2d').getImageData(0, 0, c.width, n).data; out[k] = { w: c.width, h: c.height, part: n < c.height ? n : 0, data: d, p: texProps(t) }; move.push(d.buffer); }
      if (name !== 'plaster') made[name] = null;
      postMessage({ tex: out }, move);
    }
    postMessage({ painted: first ? 'first' : 'all' });
  }
}

// ============================================================ 畫面這邊
// 一條一條的訊息排隊（先到的先放著，要的人再來拿）
function queue() { const have = [], want = []; return { put(v) { const w = want.shift(); if (w) w[0](v); else have.push(v); }, take: () => new Promise((ok, no) => { if (have.length) ok(have.shift()); else want.push([ok, no]); }), fail(e) { for (const w of want.splice(0)) w[1](e); } }; }

export function hire(at) {
  const slots = new Map(), outers = queue(), cities = queue(), strips = [queue(), queue()], mores = [queue(), queue()], crew = { at, live: true, solo: false, fresh: [], onTex: null };   // fresh：畫好、還沒傳上顯示卡的貼圖
  // 貼圖先給一張 1×1 的，工人畫好再換（畫面那邊改過的設定——重複幾次、多清楚——留著）
  const slot = (key) => { let t = slots.get(key); if (!t) { t = pixelTexture({ w: 1, h: 1, data: new Uint8ClampedArray(key.endsWith('normalMap') ? [128, 128, 255, 255] : [128, 126, 120, 255]) }); t.key = key; t.was = texProps(t); slots.set(key, t); } return t; };
  const fill = (key, q) => { const t = slot(key); const data = new Uint8Array(q.data.buffer); t.dispose(); t.image = { data: q.part ? null : data, width: q.w, height: q.h }; t.part = q.part ? { y: 0, h: q.part, data } : null; for (const k in t.was) if (t[k] === t.was[k]) t[k] = q.p[k]; if (q.p.repeat && t.repeat.x === 1 && t.repeat.y === 1) t.repeat.set(...q.p.repeat); t.needsUpdate = true; crew.fresh.push(t); crew.onTex?.(); };
  crew.findTex = slot;
  crew.tex = (name, fn) => {
    if (name === 'lmSigns') return slot(name);                       // 地標的招牌：每一批自己帶（stage.js）
    if (!crew.solo && (PAINT[name] || LATER[name])) { const t = slot(name); t.map = slot(name + '.map'); t.normalMap = slot(name + '.normalMap'); return t; }
    const r = MT.timed(name, fn); if (r.isTexture) { r.key = name; slots.set(name, r); } else for (const k of ['map', 'normalMap']) if (r[k]) { r[k].key = name + '.' + k; slots.set(r[k].key, r[k]); }
    return r;
  };
  let can = typeof Worker === 'function' && typeof OffscreenCanvas === 'function' && typeof createImageBitmap === 'function' && !/[?&]solo\b/.test(window.location.search);
  if (window.name === 'kr-solo') can = false;   // 不能用 sessionStorage 的環境（嵌在別的頁面）記在這裡
  try { if (sessionStorage.getItem('kr-solo')) can = false; } catch (e) { /* 不能存也沒關係 */ }
  // 工人出事：下次（和重新整理以後）改用一條執行緒做
  const broke = (why) => { console.error('背景工人出錯：', why); let kept = false; try { sessionStorage.setItem('kr-solo', '1'); kept = true; } catch (e) { try { window.name = 'kr-solo'; kept = window.name === 'kr-solo'; } catch (e2) { /* 真的沒地方記 */ } /* 記不住就不要重新整理，不然會一直轉 */ } const e = new Error('crew'); e.crew = kept; cities.fail(e); strips.concat(mores).forEach((q) => q.fail(e)); crew.broken = e; if (kept) crew.onBroken?.(e); };
  const team = [], done = {};
  if (can) {
    try {
      const three = [...document.scripts].map((s) => s.src).find((s) => /three(\.min)?\.js/.test(s)), L = window.KR_LOAD, app = (L && L.app) || new URL('./main.js', import.meta.url).href, boot = (L && L.worker) || new URL('./worker.js', import.meta.url).href;
      const start = (files, job) => {
        const w = (L && L.team && L.team.shift()) || new Worker(boot + '#' + encodeURIComponent(JSON.stringify([three, app])), { type: 'module' });   // 正式版：頁面一打開就先開好了（tools/boot.js）
        const hear = ({ data: m }) => { if (m.fail) return broke(m.fail); if (m.step !== undefined) { if (m.step >= 0.2 && !crew.opened) window.KR_LOAD?.step(0.3 + 0.6 * m.step, m.text); } else if (m.city) { m.city.last = m.last; cities.put(m.city); } else if (m.outer !== undefined) outers.put(m.outer); else if (m.more) mores[m.full ? 1 : 0].put(m.more); else if (m.strip) strips[m.full ? 1 : 0].put(m.strip); else if (m.tex) { for (const k in m.tex) fill(k, m.tex[k]); } else if (m.painted) done[m.painted](); };
        w.onerror = (e) => { e.preventDefault?.(); broke(e.message || '工人開不起來'); };
        w.onmessage = hear; if (w.bad) return broke(w.bad); for (const m of w.box || []) hear({ data: m });
        w.postMessage(job);
        for (const f of files) blob(f).then((b) => b, () => null).then((b) => w.postMessage({ file: f, blob: b }));
        team.push(w); return w;
      };
      const F = ['barlow-500.woff2', 'barlow-700.woff2'];
      crew.painted = new Promise((ok) => { done.first = ok; }); crew.paintedAll = new Promise((ok) => { done.all = ok; });
      const near = { r: REACH }; if (crew.at) Object.assign(near, crew.at, { at: true });
      stepShare(0.3);
      start(['kuching.json', 'shops.json', 'terrain.json', 'cars.json', ...F], { job: 'city', near });
      start(['shops.json', ...F], { job: 'paint' });
    } catch (e) { can = false; }
  }
  if (!can) {
    crew.solo = true; crew.painted = crew.paintedAll = Promise.resolve();
    crew.next = async () => { // 一條執行緒：蓋完整的，直接拆開來用
      const out = await buildCity(null, { solo: true }), [msg] = createPacker()(out), draw = out.drawAtlas, cuts = draw.cuts(256);
      msg.minimap = out.world.minimap; msg.atlas = { w: draw.size[0], h: draw.size[1], n: cuts.length - 1 }; msg.last = true; msg.packs = 1; const all = msg.city; crew.more = async () => all;
      crew.outer = outside; crew.strip = async (i) => ({ y: cuts[i], h: cuts[i + 1] - cuts[i], data: strip(draw, cuts[i], cuts[i + 1]) });
      return msg;
    };
  } else { crew.outer = () => outers.take(); crew.next = () => (crew.broken ? Promise.reject(crew.broken) : cities.take()); crew.strip = (i, full) => strips[full ? 1 : 0].take(); crew.more = (full) => mores[full ? 1 : 0].take(); }
  crew.go = () => { for (const w of team) w.postMessage({ go: true }); const w = team[0]; if (w) blob('outer.json').then((b) => b, () => null).then((b) => w.postMessage({ file: 'outer.json', blob: b })); };   // 外圍的地圖：開始玩了才下載
  crew.dismiss = () => { for (const w of team.splice(0)) w.terminate(); };
  return crew;
}
