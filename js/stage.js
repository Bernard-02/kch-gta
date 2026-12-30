// 舞台：把背景工人（js/crew.js）蓋好的城市收進畫面（第 36 版）。
//   first() / open()：載入畫面還在的時候——收起點附近那一批（遠的是替身），放上去。
//   rest()：進遊戲以後——收完整的那一批，拆成小段（一段最多 SLICE 毫秒）準備好、一點一點傳上顯示卡、著色器先請顯示卡在旁邊編譯，
//           全部好了才在同一格把舊的整批換掉。所以不會有同一棟同時存在兩份、不會有一格是空的、也不會卡一下。
// 為什麼整批換、不是一棟一棟換：完整的那一批是工人照原本的順序從頭蓋的，結果跟以前「全部蓋完才開始」一模一樣；
// 工人幾秒就蓋完，傳上顯示卡再一兩秒，玩家還走不到替身旁邊（起點附近兩百公尺都是真的）。
import { createShelf, pixelTexture, readArcs, readBays, readPieces } from './pack.js';
const THREE = window.THREE;
const SLICE = 5, BYTES = 3e6;       // 一段最多算幾毫秒、傳幾個位元組

// ------------------------------------------------------------ 分段：pause() 算太久就讓出去，下一格畫完再繼續
export function createPacer() {
  const P = { hurry: false, slices: [], what: '', t0: 0, sent: 0, size: 1 };
  const ch = new MessageChannel(), wait = []; ch.port1.onmessage = () => wait.shift()?.();
  const after = (f) => { wait.push(f); ch.port2.postMessage(0); };
  let last = 0;
  P.begin = () => { P.t0 = performance.now(); P.sent = 0; };
  P.rest = () => new Promise((ok) => {                                          // 讓出去
    P.slices.push([+(performance.now() - P.t0).toFixed(1), P.what]); let done = false;
    const go = () => { if (done) return; done = true; P.begin(); ok(); };
    if (P.hurry) return after(go);                                              // 遊戲暫停中（測試）：不用等畫面
    requestAnimationFrame((t) => { P.size = Math.min(8, Math.max(1, (t - last) / 16)); last = t; after(go); });   // 一格本來就很久的機器，一次多傳一點
    setTimeout(go, 250);                                                        // 分頁在背景時沒有 requestAnimationFrame
  });
  P.pause = () => (performance.now() - P.t0 > SLICE ? P.rest() : undefined);
  P.spend = (bytes) => ((P.sent += bytes) > BYTES * P.size || performance.now() - P.t0 > SLICE ? P.rest() : undefined);
  return P;
}

// ------------------------------------------------------------ 著色器：先叫顯示卡全部去編譯，不等；編好了再收
// three.js 一支一支編、一支一支等。這裡在「叫它編譯」的時候先騙它「這支沒有參數」（要參數就得等編完），全部送出去以後再補上真的參數。
export function createLinker(renderer, scene, camera) {
  const gl = renderer.getContext(), ext = gl.getExtension('KHR_parallel_shader_compile'), props = renderer.properties, ask = gl.getProgramParameter;
  let fresh = [], mats = new Set();
  const L = { made: 0 };
  // 場景裡全部的材質（root 不是整個場景的時候：另外開一個小場景，燈光、霧、環境貼圖照抄，編出來的才是同一支）
  L.start = (root) => {
    const had = new Set(renderer.info.programs);
    root.traverse((o) => { for (const m of [].concat(o.material || [])) mats.add(m); });
    gl.getProgramParameter = (p, q) => (q === gl.ACTIVE_UNIFORMS ? 0 : ask.call(gl, p, q));
    try { renderer.compile(root, camera); } catch (e) { /* 編譯失敗不影響遊戲，照常畫 */ } finally { delete gl.getProgramParameter; }
    const now = renderer.info.programs.filter((p) => !had.has(p)); fresh.push(...now); L.made += now.length;
  };
  L.ready = () => !ext || fresh.every((p) => !p.program || gl.getProgramParameter(p.program, ext.COMPLETION_STATUS_KHR));
  L.finish = async (pause) => {
    for (const p of fresh.splice(0)) { if (!p.program) continue; const U = p.getUniforms().constructor, real = new U(gl, p.program); p.getUniforms = () => real; if (pause) await pause(); }
    for (const m of mats) { const q = props.get(m); q.currentProgram = undefined; q.__version = -1; }   // 叫 three.js 下次畫的時候重新對一次參數
    mats.clear();
  };
  // 每種材質挑一個代表
  L.picks = (objects) => { const seen = new Set(); return objects.filter((o) => { const k = [].concat(o.material || []).map((m) => m.id).join() + (o.isInstancedMesh ? 'i' : '') + (o.isLine ? 'l' : ''); return !seen.has(k) && seen.add(k); }); };
  // 給一批東西用的小場景
  L.room = (objects) => {
    const room = new THREE.Scene(); room.fog = scene.fog; room.environment = scene.environment;
    scene.children.forEach((o) => { if (o.isLight) room.add(o.clone()); });
    for (const o of L.picks(objects)) for (const m of [].concat(o.material || [])) {
      const c = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, m, 1) : o.isLineSegments ? new THREE.LineSegments(o.geometry, m) : new THREE.Mesh(o.geometry, m);
      if (o.isInstancedMesh && o.instanceColor) c.instanceColor = o.instanceColor; room.add(c);
    }
    return room;
  };
  return L;
}

export function createStage(scene, world, K) {
  const { job: crew, shops, putCars, putStreets, D, shopMats } = K, renderer = crew.renderer;
  const shelf = createShelf(crew.findTex), pacer = createPacer(), stage = { pacer, log: {} };
  for (const m of Object.values(shopMats)) shelf.know(m);
  // 等工人的時候，先叫顯示卡把已經知道要用的著色器編起來
  // （天空、地面、樹、船、主角、車子，加上店屋和地標共用的那幾種），編好就先畫一張小的（畫布這時還是小小一塊，被載入畫面蓋著）：顯示卡第一次用到才做的準備也先做掉
  const link = (stage.link = createLinker(renderer, scene, crew.camera));
  const prime = async () => {
    const extra = K.samples(), dummy = new THREE.PlaneGeometry(1, 1), cam = crew.camera, s0 = D.spawns[0] || { x: 0, y: 0 }; dummy.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12).fill(1), 3));
    for (const m of Object.values(shopMats)) { const q = new THREE.Mesh(dummy, m); q.castShadow = q.receiveShadow = true; extra.add(q); }
    extra.position.set(s0.x, 3, -s0.y); scene.add(extra); link.start(scene);
    while (!link.ready() && !stage.opened) await new Promise((ok) => setTimeout(ok, 15));
    if (!stage.opened) {
      await link.finish(); const all = [], sh = world.sun.shadow, size = sh.mapSize.clone();
      scene.traverse((o) => { const g = o.geometry; if (!g) return; const r = g.drawRange; all.push([o, o.frustumCulled, r.start, r.count, o.count]); o.frustumCulled = false; g.setDrawRange(0, 3); if (o.isInstancedMesh) o.count = Math.min(1, o.count); });   // 一樣畫一個三角形就夠了
      sh.mapSize.set(64, 64); cam.position.set(s0.x, 160, -s0.y + 150); cam.lookAt(s0.x, 0, -s0.y); cam.updateMatrixWorld(); world.aimSun(s0.x, -s0.y); renderer.render(scene, cam);
      for (const [o, f, a, n, c] of all.reverse()) { o.frustumCulled = f; o.geometry.setDrawRange(a, n); if (o.isInstancedMesh) o.count = c; }
      sh.mapSize.copy(size); sh.map?.dispose(); sh.map = null;
    }
    scene.remove(extra); performance.mark?.('kr:先編');
  };
  // 貼圖畫好一張就傳一張
  const load = (t) => {
    if (!t.part) return renderer.initTexture(t);
    t.isDataTexture = false; t.isFramebufferTexture = true; t.generateMipmaps = false; t.needsUpdate = true; renderer.initTexture(t); putStrip(t, t.part, true); t.part = null;
  };
  const feedNow = () => { for (const t of crew.fresh.splice(0)) load(t); };
  const base = { insts: world.insts };                     // 不換的那些（燈籠）
  let now = null, pending = null, round = 0, resolveAll;
  stage.allReady = new Promise((ok) => { resolveAll = ok; }); stage.allReady.done = false;

  // 地標招牌的圖集：先跟顯示卡要一整張空的，再一條一條放進去；最後一條放完才做縮小版
  const newAtlas = ({ w, h }) => { const t = pixelTexture({ w, h, data: null }); t.isDataTexture = false; t.isFramebufferTexture = true; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; t.generateMipmaps = false; t.key = 'lmSigns'; return t; };
  const at = new THREE.Vector2();
  const putStrip = (t, q, last) => { const s = pixelTexture({ w: t.image.width, h: q.h, data: q.data }); t.generateMipmaps = last; renderer.copyTextureToTexture(at.set(0, t.image.height - q.y - q.h), s, t); };

  // 一批（打包好的城市）→ 畫得出來的東西，先不放進場景
  async function build(pk, pause) {
    const tag = '#' + ++round, own = { lmSigns: newAtlas(pk.atlas) }, group = new THREE.Group(), set = { tag, pk, group, list: [], own, objects: [] };
    group.name = 'city'; group.matrixAutoUpdate = false;
    shelf.addTex(pk.tex);
    const dress = (m, q) => { m.castShadow = q.c; m.receiveShadow = q.r; m.renderOrder = q.o; m.name = q.n || ''; return m; };
    for (let n = 0; n < pk.packs; n++) for (const q of await crew.more(pk.last && !crew.solo)) {
      const m = dress(new THREE.Mesh(shelf.geometry({ a: q.a }), shelf.material(q.m, own, tag)), q); m.frustumCulled = false;
      const S = world.cull.ready(m, { index: q.x, items: readPieces(q.it) }, { max: q.max, parent: group }); set.list.push(S); world.cull.open(S); group.add(m);
      if (pause) await pause();
    }
    const w = (set.world = Object.create(world)); Object.assign(w, { insts: [], parked: pk.parked, lamps: pk.lamps });
    w.updateParked = (cx, cz) => world.drawInsts(w.insts, cx, cz);
    const geos = pk.geos.map((g) => shelf.geometry(g));
    for (const q of pk.things) {
      const mat = shelf.material(q.m, own, tag), g = geos[q.g], o = dress(q.k === 'InstancedMesh' ? new THREE.InstancedMesh(g, mat, q.count) : new THREE[q.k](g, mat), q); o.frustumCulled = q.f;
      if (q.mtx) o.matrix.fromArray(q.mtx).decompose(o.position, o.quaternion, o.scale);
      if (q.near) { o.count = 0; o.frustumCulled = false; w.insts.push({ im: o, n: q.count, ...q.near }); }
      else if (q.im) { o.instanceMatrix.array.set(q.im); if (q.ic) o.instanceColor = new THREE.InstancedBufferAttribute(q.ic, 3); }
      group.add(o); set.objects.push(o); if (pause) await pause();
    }
    // 停著的車、摩托車、車底的影子、會飄的旗：自己有著色器或每格要重排的
    await putCars(w, group, pk.parked, pause); if (pause) await pause();
    putStreets(w, group); if (pause) await pause();
    if (pk.flags && K.putFlags) { K.putFlags(group, w, pk.flags); if (pause) await pause(); }
    // 走得上去的地方（亭子、廟的台階）是函數，交不過來：開始前已經跑過（world.js 的 stepOn）；漏登記的在這裡補
    if (pk.last && pk.grounds.length) { console.warn('這幾個地標用了 addGround，請加進 js/heritage.js 的 STEP_ON：', pk.grounds.map((q) => q.kind || q.id).join('、')); K.stepOn(pk.grounds); }
    set.hits = await world.setHits(pk.hits, pause, pk.last); if (pause) await pause();
    set.arcs = shops.setArcs(readArcs(pk.arcs));
    return set;
  }

  // 放上去（同一格換掉舊的）
  function show(set) {
    const old = now, pk = set.pk; now = set;
    if (old) scene.remove(old.group); scene.add(set.group);
    world.cull.swap(old ? old.list : [], set.list, pk.blocks);
    set.hits(); set.arcs();
    const w = set.world; world.updateParked = (cx, cz) => { base.update(cx, cz); w.updateParked(cx, cz); }; world.updateShade = w.updateShade;
    // 已經被開走的車：新的那一批裡也要拿掉
    const gone = (old ? old.world.parked : []).filter((p) => p.taken); world.parked = w.parked; world.lamps = w.lamps;
    for (const p of gone) { const q = w.parked.find((v) => Math.abs(v.x - p.x) < 0.01 && Math.abs(v.z - p.z) < 0.01); if (q) world.takeParked(q); }
    const { start, spawns, ...info } = pk.info; Object.assign(world, info, { lmSites: pk.frames }); let bays = null; Object.defineProperty(world, 'shopBays', { configurable: true, get: () => bays || (bays = readBays(pk.bays)) }); if (!world.start) Object.assign(world, { start, spawns }); if (pk.minimap) world.minimap = pk.minimap;
    if (world.movers) world.updateShade(world.movers);   // 主角腳下那一塊影子
    world.cull.dirty = true;
    return old;
  }

  stage.first = async () => {
    crew.onTex = feedNow; feedNow();
    prime().catch((e) => console.warn(e)); K.stepOn();
    performance.mark?.('kr:等工人'); const pk = await crew.next(); performance.mark?.('kr:收到'); stage.log.near = { ms: pk.ms, at: pk.at, last: pk.last };
    pending = await build(pk); link.start(link.room([...pending.list.map((S) => S.mesh), ...pending.objects])); performance.mark?.('kr:拆好');
  };
  stage.open = async () => {
    base.update = world.updateParked; const { pk, own } = pending; renderer.initTexture(own.lmSigns);
    for (let i = 0; i < pk.atlas.n; i++) putStrip(own.lmSigns, await crew.strip(i, false), i === pk.atlas.n - 1);
    performance.mark?.('kr:招牌'); await crew.painted; feedNow(); performance.mark?.('kr:貼圖');
    stage.opened = true; world.cull.attach(scene, renderer); /* 只畫看得到的東西 */ show(pending); pending = null;
  };

  // 進遊戲以後：剩下的。hurry()：現在是不是暫停中（測試在等，不用讓給畫面）
  stage.rest = async (hurry) => {
    if (window.KR_HOLD) await window.KR_HOLD;                                  // 測試用：先停在「只有起點附近」的樣子
    crew.go();
    const t0 = performance.now(), log = stage.log, P = pacer, stamp = (k) => { log[k] = Math.round(performance.now() - t0); P.what = k + '之後'; };
    const tick = setInterval(() => { P.hurry = hurry(); }, 50); P.hurry = hurry();
    // 起點以外的鋪面貼圖：畫好了排隊傳
    crew.onTex = null; const feed = async () => { while (crew.fresh.length) { const t = crew.fresh.shift(); load(t); await P.spend(t.image.width * t.image.height * 4); } };
    if (!now.pk.last) {
      const pk = await crew.next(); stamp('city'); log.full = { ms: pk.ms }; P.begin(); await feed();
      const set = await build(pk, P.pause); stamp('built');
      // 顯示卡：著色器先送出去編；形狀、貼圖一點一點傳
      const all = [...set.list.map((S) => S.mesh), ...set.group.children.filter((o) => !set.list.some((S) => S.mesh === o))];
      for (const o of link.picks(all)) { link.start(link.room([o])); await P.pause(); }
      renderer.initTexture(set.own.lmSigns); await P.rest();
      const warm = createWarmer(renderer);
      for (const S of set.list) { warm(S.pool[0].geometry); await P.spend(S.bytes); }
      for (const o of set.objects) { warm(o.geometry); await P.spend(4000); }
      stamp('shapes');
      for (let i = 0; i < pk.atlas.n; i++) { 
        const q = await crew.strip(i, true), W4 = pk.atlas.w * 4, last = i === pk.atlas.n - 1; await P.pause();
        for (let y = 0; y < q.h; y += 128) { const h = Math.min(128, q.h - y); putStrip(set.own.lmSigns, { y: q.y + y, h, data: q.data.subarray(y * W4, (y + h) * W4) }, last && y + h >= q.h); await P.spend(h * W4); }
        await feed();
      }
      stamp('signs');
      for (let i = 0; !link.ready() && i < 600; i++) await P.rest();
      await link.finish(P.pause); stamp('shaders'); await P.rest();
      const old = show(set); stamp('swap'); await P.rest(); await P.rest();
      // 舊的那一批丟掉
      for (const S of old.list) { for (const m of S.pool) m.geometry.dispose(); await P.pause(); }
      for (const o of old.objects) o.geometry.dispose();
      for (const o of old.group.children) if (o.isInstancedMesh) o.dispose();   // 停著的車的形狀兩批共用，只丟位置那一份
      old.own.lmSigns.dispose(); shelf.drop(old.tag);
    }
    await crew.paintedAll; P.begin(); await feed(); stamp('core');
    // 擴充的地區：蓋好的收進來、送上顯示卡，全部好了才放上去、打開邊界
    const more = await crew.outer(); P.begin(); stamp('outer');
    if (more) {
      const warm = createWarmer(renderer);
      await K.openOuter(more, { warm: async (S) => { warm(S.pool[0].geometry); await P.spend(S.bytes); }, link: async (g, pause) => { for (const o of link.picks(g.children)) { link.start(link.room([o])); await pause(); } for (let i = 0; !link.ready() && i < 600; i++) await P.rest(); await link.finish(P.pause); } }, P.pause); stamp('open');
    }
    crew.dismiss(); clearInterval(tick);
    world.cull.dirty = true; stamp('all'); P.slices.push([+(performance.now() - P.t0).toFixed(1), P.what]); log.slices = P.slices.length; log.longest = P.slices.reduce((a, b) => (b[0] > a[0] ? b : a));
    stage.allReady.done = true; resolveAll(true);
  };
  return stage;
}
// 把形狀先傳上顯示卡：畫進一張 1×1 的圖、畫零個三角形，傳完就好
function createWarmer(renderer) {
  const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(), rt = new THREE.WebGLRenderTarget(1, 1), m = new THREE.Mesh(undefined, new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }));
  s.matrixWorldAutoUpdate = false; m.frustumCulled = false; s.add(m);
  return (g) => { const { start, count } = g.drawRange, was = renderer.getRenderTarget(); g.setDrawRange(0, 0); m.geometry = g; renderer.setRenderTarget(rt); renderer.render(s, c); renderer.setRenderTarget(was); g.setDrawRange(start, count); };
}
