// 古晉狂飆：主程式（輸入 → 物理 → 動作 → 鏡頭 → 介面）
import { signOf } from './roadsigns.js';
import { clamp, damp, dampAngle } from './util.js';
import { createWorld, GRAVITY } from './world.js';
import { hire, serve } from './crew.js';
import { setupRenderer } from './env.js';
import { createCharacter, loadHero } from './character.js';
import { createScooter, createCar } from './vehicles.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { step, stepShare } from './asset.js';

const $ = (id) => document.getElementById(id);
const THREE = window.THREE;

function fatal(msg) {
  const el = $('fatal');
  el.textContent = msg;
  el.hidden = false;
}

async function start(saved) {
  if (!THREE) return fatal('3D 函式庫沒有載入成功，請重新整理頁面再試一次。');
  if (THREE.ColorManagement) THREE.ColorManagement.legacyMode = false;
  const crew = hire(saved && typeof saved.x === 'number' ? { x: saved.x, y: -saved.z } : null); // 背景工人先開工（js/crew.js）

  // ---------- 畫面 ----------
  const canvas = $('view');
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) {
    return fatal('這個瀏覽器沒有開啟 WebGL，沒辦法顯示 3D 畫面。請換一個瀏覽器試試。');
  }
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.debug.checkShaderErrors = false; // 編譯著色器時不逐一等待，載入快很多

  const scene = new THREE.Scene();
  setupRenderer(renderer, scene);
  const camera = new THREE.PerspectiveCamera(58, 1, 0.15, 6000);
  Object.assign(crew, { renderer, camera });
  canvas.addEventListener('webglcontextrestored', () => window.location.reload()); // 手機把顯示卡的記憶體收走過：重新載入最乾淨
  let world, char, vehicles = [];
  // 車子照地圖資料停在各條街上；前兩台就在出生點旁邊
  const CAR_ORDER = ['hatch', 'pickup', 'sedan', 'suv', 'mpv', 'mini'];
  let carN = 0;
  crew.early = (spawns) => { vehicles = spawns.map((s) => { const v = s.k === 'car' ? createCar(carN ? s.c : 0xf2f1ec, CAR_ORDER[carN++ % CAR_ORDER.length]) : createScooter(); scene.add(v.group); return v; }); };
  try {
    const hero = loadHero().then((data) => { char = createCharacter(data); scene.add(char.root); });
    [world] = await Promise.all([createWorld(scene, crew), hero]);
  } catch (e) {
    console.error(e);
    if (e && e.crew) return window.location.reload(); // 工人開不起來：改用一條執行緒重來一次
    return fatal('古晉的地圖資料沒有載入成功，請重新整理頁面再試一次。');
  }
  const BX = world.bounds.hx, BZ = world.bounds.hz;

  vehicles.forEach((v, i) => { v.home = world.spawns[i]; });
  world.vehicles = vehicles;

  // 主角的兩種造型（A = 原本的人物，B = 使用者的模型），記住上次選的；瀏覽器不給存就每次從 B 開始
  const LOOK_KEY = 'kr-look-3'; // 換成第二版、第四版模型時改過名字：之前留在 A 的選擇不算，第一次打開一律先看到新角色
  let savedLook = null;
  try { savedLook = localStorage.getItem(LOOK_KEY); } catch (e) { /* 不能存也沒關係 */ }
  await char.setLook(savedLook === 'A' ? 'A' : 'B');
  function swapLook() {
    char.setLook(char.look === 'A' ? 'B' : 'A');
    try { localStorage.setItem(LOOK_KEY, char.look); } catch (e) { /* 不能存也沒關係 */ }
  }

  const player = { x: 0, y: 0, z: 0, h: 0, vy: 0, speed: 0, mx: 0, mz: 0, grounded: true, vehicle: null, kerbT: 0 };
  const cam = { yaw: 0, pitch: 0.2, dist: 4.8, zoom: 1, tx: 0, ty: 1.35, tz: 0, fov: 58, clip: 1 };

  function resetAll() {
    if (player.vehicle) leave(true);
    for (const v of vehicles) {
      v.place(v.home.x, v.home.z, v.home.h, world.groundAt(v.home.x, v.home.z, world.hAt(v.home.x, v.home.z)));
      if (v.kind === 'scooter') v.roll = -0.19;
    }
    const st = world.start;
    Object.assign(player, { x: st.x, y: world.groundAt(st.x, st.z, world.hAt(st.x, st.z)), z: st.z, h: st.yaw, vy: 0, speed: 0, grounded: true });
    Object.assign(cam, { yaw: st.yaw, pitch: 0.2, tx: player.x, ty: 1.35, tz: player.z, clip: 1 });
  }

  // ---------- 介面 ----------
  const ui = {
    zone: $('zone'), stick: $('stick'), knob: $('knob'),
    btnAct: $('btnAct'), btnB: $('btnB'), btnC: $('btnC'),
  };
  const input = createInput(ui);
  const audio = createAudio();
  input.onFirstGesture = () => audio.start();
  const body = document.body;
  const setTouchUI = (on) => {
    body.classList.toggle('touch', on);
    if (on) $('help').classList.add('closed');
  };
  input.onTouchMode = setTouchUI;
  setTouchUI(input.isTouch());

  const soundBtn = $('btnSound');
  const paintSound = () => { soundBtn.textContent = audio.muted ? '聲音：關' : '聲音：開'; soundBtn.setAttribute('aria-pressed', String(!audio.muted)); };
  soundBtn.addEventListener('click', () => { audio.toggle(); paintSound(); });
  paintSound();
  $('btnHelp').addEventListener('click', () => $('help').classList.toggle('closed'));
  $('btnReset').addEventListener('click', resetAll);
  $('btnLook').addEventListener('click', swapLook);

  let toastTimer = 0;
  function toast(text) {
    const el = $('toast');
    el.textContent = text;
    el.hidden = false;
    toastTimer = 1.8;
  }

  const hud = { kmh: -1, prompt: '', act: '', mode: '', street: null, place: null, tick: 0, moved: 0 };
  const mini = $('minimap'), mctx = mini.getContext('2d');
  function paintNav() {
    const st = world.streetAt(player.x, player.z);
    if (st !== hud.street) {
      hud.street = st;
      $('street').hidden = !st;
      if (st) { const q = signOf(st.n); $('streetName').textContent = st.n; $('streetZh').textContent = q.z || st.z || ''; $('streetPc').textContent = q.pc || ''; }
    }
    const pl = world.placeAt(player.x, player.z);
    if (pl !== hud.place) {
      hud.place = pl;
      $('place').hidden = !pl;
      if (pl) $('place').textContent = pl.z ? `${pl.z} · ${pl.n}` : pl.n;
    }
    // 小地圖：北朝上，顯示玩家周圍 300 公尺
    const S = mini.width, span = 300, k = S / span;
    mctx.fillStyle = '#dfe3d2';
    mctx.fillRect(0, 0, S, S);
    mctx.drawImage(world.minimap, player.x + BX - span / 2, player.z + BZ - span / 2, span, span, 0, 0, S, S);
    for (const v of vehicles) {
      if (v === player.vehicle) continue;
      const dx = (v.x - player.x) * k + S / 2, dz = (v.z - player.z) * k + S / 2;
      if (dx < 0 || dz < 0 || dx > S || dz > S) continue;
      mctx.fillStyle = v.kind === 'car' ? '#0c5aa6' : '#d8322a';
      mctx.beginPath(); mctx.arc(dx, dz, 5, 0, Math.PI * 2); mctx.fill();
    }
    mctx.save();
    mctx.translate(S / 2, S / 2);
    mctx.rotate(Math.PI - player.h);
    mctx.fillStyle = '#0d1012';
    mctx.strokeStyle = '#ffd21f';
    mctx.lineWidth = 3;
    mctx.beginPath(); mctx.moveTo(0, -15); mctx.lineTo(10, 11); mctx.lineTo(0, 5); mctx.lineTo(-10, 11); mctx.closePath();
    mctx.fill(); mctx.stroke();
    mctx.restore();
  }
  function paintHud(near) {
    const v = player.vehicle;
    const mode = v ? v.kind : 'foot';
    if (mode !== hud.mode) {
      hud.mode = mode;
      body.dataset.mode = mode;
      ui.btnB.textContent = v ? '手煞' : '跑';
      ui.btnC.textContent = v ? '喇叭' : '跳';
    }
    const kmh = v ? Math.round(v.speedKmh) : -1;
    if (kmh !== hud.kmh) { hud.kmh = kmh; $('kmh').textContent = kmh < 0 ? '0' : String(kmh); }
    const act = v ? '下車' : near ? (near.kind === 'scooter' ? '騎車' : '上車') : '';
    if (act !== hud.act) {
      hud.act = act;
      ui.btnAct.textContent = act || '上車';
      ui.btnAct.disabled = !act;
    }
    // 畫面下方的提示：車子旁邊是 F；走路被路緣石擋住的時候提示要跳
    const tip = v ? '下車' : near ? (near.kind === 'scooter' ? '騎上摩托車' : '坐進汽車') : player.kerbT > 0 ? '跳上路墩' : '';
    if (tip !== hud.prompt) {
      hud.prompt = tip;
      ui.btnC.classList.toggle('nudge', tip === '跳上路墩'); // 手機沒有這條提示，改成把「跳」那顆按鈕框起來
      const k = v || near ? 'F' : '空白鍵';
      $('promptText').textContent = tip;
      $('promptKey').textContent = k;
      $('promptKey').classList.toggle('wide', k.length > 1);
      $('prompt').hidden = !tip;
    }
  }

  // ---------- 上車、下車 ----------
  function nearestVehicle() {
    let best = null, bd = 1e9;
    for (const v of vehicles) {
      const d = Math.hypot(v.x - player.x, v.z - player.z);
      if (d < v.P.reach && d < bd && Math.abs(v.y - player.y) < 1.2) { best = v; bd = d; }
    }
    // 路邊停著的車和摩托車也可以開走
    if (player.y - world.hAt(player.x, player.z) < 1) {
      for (const p of world.parked) {
        if (p.taken) continue;
        const d = Math.hypot(p.x - player.x, p.z - player.z);
        if (d < (p.kind === 'scooter' ? 2.1 : p.reach || 3) && d < bd) { best = { kind: p.kind || 'car', parked: p }; bd = d; }
      }
    }
    return best;
  }
  function board(v) {
    player.vehicle = v;
    v.occupied = true;
    v.seat.add(char.root);
    char.root.position.set(0, 0, 0);
    char.root.rotation.set(0, 0, 0);
    char.setHelmet(v.kind === 'scooter');
    player.speed = 0;
  }
  function leave(force) {
    const v = player.vehicle;
    if (!v) return;
    if (!force && Math.abs(v.vf) > 5) return toast('車速太快，先減速再下車');
    const sh = Math.sin(v.h), ch = Math.cos(v.h);
    let px = v.x, pz = v.z;
    for (const [lx, , lz] of v.P.exit) {
      px = v.x + ch * lx + sh * lz;
      pz = v.z - sh * lx + ch * lz;
      if (world.isFree(px, pz, 0.32, v.y)) break;
    }
    v.occupied = false;
    player.vehicle = null;
    scene.add(char.root);
    char.setHelmet(false);
    Object.assign(player, { x: px, z: pz, y: Math.max(v.y, world.groundAt(px, pz, v.y)), h: v.h, speed: 0, vy: 0, grounded: false });
  }

  // ---------- 走路 ----------
  function stepFoot(dt, inp) {
    const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw);
    const dx = fx * inp.my - fz * inp.mx, dz = fz * inp.my + fx * inp.mx;
    const mag = Math.min(1, Math.hypot(dx, dz));
    let target = 0;
    if (mag > 0.05) {
      player.mx = dx / Math.hypot(dx, dz); player.mz = dz / Math.hypot(dx, dz);
      player.h = dampAngle(player.h, Math.atan2(dx, dz), 13, dt);
      target = mag * (inp.sprint ? 6.2 : 3.1);
    }
    const acc = (target > player.speed ? 20 : 30) * dt;
    player.speed += clamp(target - player.speed, -acc, acc);
    if (inp.jump && player.grounded) { player.vy = 5.6; player.grounded = false; }

    let nx = player.x + player.mx * player.speed * dt, nz = player.z + player.mz * player.speed * dt;
    const r = world.resolveCircle(nx, nz, 0.3, null, player.y);
    let blocked = r.hit;
    nx = r.x; nz = r.z;
    if (player.y < world.hAt(player.x, player.z) + world.kerb.y + world.kerb.h - 0.03) { // 路緣石（路墩）：人在馬路上（比人行道低一階），腳還沒高過它就被擋住，要跳才上得去；從人行道走下馬路不擋
      const k = world.kerbBlock(player.x, player.z, nx, nz);
      nx = k.x; nz = k.z;
      if (k.hit) { blocked = true; if (player.grounded && target > 0) player.kerbT = 0.3; } // kerbT：給畫面上的提示用
    }
    let g = levelAt(nx, nz);
    // 一步跨得上去的高度：平常 45 公分；騎樓、門廊的地板到 80 公分（斜坡上的店屋，騎樓比門口的路面高一截，當成有幾階樓梯）
    if (g - player.y > (world.arcadeY(nx, nz) !== undefined ? 0.8 : 0.45)) { nx = player.x; nz = player.z; g = levelAt(nx, nz); blocked = true; }
    // 正面頂著牆或路緣石（實際走不到想走的三成五）就停下來站著，不要原地踏步；斜著走照舊沿著滑
    if (blocked) { const got = Math.hypot(nx - player.x, nz - player.z); if (got < player.speed * dt * 0.35) player.speed = got / dt; }
    player.x = nx; player.z = nz;
    if (player.grounded && g >= player.y - 0.3) {
      player.y = g < player.y ? Math.max(g, player.y - 4 * dt) : Math.min(g, player.y + 6 * dt); // 往下最多每秒 4 公尺、往上最多每秒 6 公尺：上下台階不會瞬間跳一截（樓梯、斜坡一格動不到這麼多，不受影響）
    } else {
      player.grounded = false;
      player.vy -= GRAVITY * dt;
      player.y += player.vy * dt;
      if (player.y <= g) { player.y = g; player.vy = 0; player.grounded = true; }
    }
  }

  // 走路的人腳下的高度（馬路比人行道低一階，路緣石的頂跟人行道齊平，所以不用另外算路緣石）
  const levelAt = (x, z) => world.groundAt(x, z, player.y);
  const footGround = (x, z) => world.groundAt(x, z, player.y, true); // 給人物的腳用：這隻腳底下踩得到的高度（樓梯是一階一階的）
  // ---------- 一格物理 ----------
  const movers = [];
  function physics(dt, inp) {
    const v = player.vehicle;
    for (const veh of vehicles) {
      if (veh === v) {
        veh.update(dt, { throttle: Math.max(0, inp.my), brake: Math.max(0, -inp.my), steer: -inp.mx, handbrake: inp.handbrake }, world);
      } else {
        veh.update(dt, null, world);
      }
    }
    if (v) {
      Object.assign(player, { x: v.x, y: v.y, z: v.z, h: v.h });
    } else {
      stepFoot(dt, inp);
    }
    movers.length = 0;
    if (!v) movers.push({ x: player.x, z: player.z, r: 0.3, vx: player.mx * player.speed, vz: player.mz * player.speed });
    for (const veh of vehicles) {
      const sh = Math.sin(veh.h), ch = Math.cos(veh.h);
      for (const o of veh.P.circles) movers.push({ x: veh.x + sh * o, z: veh.z + ch * o, r: veh.P.radius, vx: veh.vx, vz: veh.vz });
    }
    world.update(dt, movers);
  }

  // ---------- 鏡頭：平順跟隨，不晃動 ----------
  let portrait = false;
  function stepCamera(dt, inp) {
    const v = player.vehicle;
    cam.yaw -= inp.lookDX * 0.0052;
    cam.pitch = clamp(cam.pitch + inp.lookDY * 0.004, -0.04, 1.25);
    cam.zoom = clamp(cam.zoom + inp.zoom * 0.1, 0.4, 1.9);
    if (v && inp.sinceLook > 1.2 && Math.abs(v.vf) > 1.5) {
      const want = v.h + (v.vf < -1.5 ? Math.PI : 0);
      cam.yaw = dampAngle(cam.yaw, want, 2.8 * Math.min(1, Math.abs(v.vf) / 8), dt);
    }
    const tx = player.x, tz = player.z, ty = player.y + (v ? v.P.camHeight : 1.35);
    cam.tx = damp(cam.tx, tx, 16, dt);
    cam.tz = damp(cam.tz, tz, 16, dt);
    cam.ty = damp(cam.ty, ty, 9, dt);
    const sp = v ? Math.abs(v.vf) : 0;
    const want = (v ? v.P.camDist + sp * 0.06 : 4.7) * cam.zoom * (portrait ? 1.12 : 1);
    cam.dist = damp(cam.dist, want, 4, dt);
    const cp = Math.cos(cam.pitch);
    // 鏡頭被高牆擋住時往前收，不要穿進建築裡
    const wx = cam.tx - Math.sin(cam.yaw) * cp * cam.dist, wz = cam.tz - Math.cos(cam.yaw) * cp * cam.dist;
    const hit = world.cameraClip(cam.tx, cam.tz, wx, wz, cam.ty + Math.sin(cam.pitch) * cam.dist);
    const clipTo = hit < 1 ? Math.max(Math.min(1, 1.5 / Math.max(cam.dist * cp, 0.01)), hit - 0.06) : 1;
    cam.clip = clipTo < cam.clip ? clipTo : damp(cam.clip, clipTo, 5, dt);
    const m = 1;
    const cx = clamp(cam.tx + (wx - cam.tx) * cam.clip, -BX + m, BX - m);
    const cz = clamp(cam.tz + (wz - cam.tz) * cam.clip, -BZ + m, BZ - m);
    let cy = Math.max(cam.ty + Math.sin(cam.pitch) * cam.dist * cam.clip, world.groundAt(cx, cz, cam.ty) + 0.3);
    { const af = world.arcadeY(cx, cz) ?? world.arcadeY(cam.tx, cam.tz); if (af !== undefined) cy = Math.min(cy, af + 2.81); } // 騎樓有天花板，鏡頭不要穿出去
    camera.position.set(cx, cy, cz);
    camera.lookAt(cam.tx, cam.ty + 0.2, cam.tz);
    const fov = (portrait ? 70 : 58) + Math.min(14, sp * 0.38);
    cam.fov = damp(cam.fov, fov, 4, dt);
    if (Math.abs(camera.fov - cam.fov) > 0.01) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
    world.sky.position.copy(camera.position);
    world.aimSun(cam.tx + Math.sin(cam.yaw) * 26, cam.tz + Math.cos(cam.yaw) * 26); // 陰影範圍往前移一點，看得到的地方才有陰影
  }

  // ---------- 主迴圈 ----------
  const dbg = { paused: false, fake: null };
  function tick(dt) {
    const real = input.read();
    const inp = dbg.fake ? { ...real, ...dbg.fake } : real;
    if (dbg.fake) { dbg.fake.action = false; dbg.fake.jump = false; dbg.fake.look = false; }
    if (inp.reset) resetAll();
    if (inp.look) swapLook();
    if (player.kerbT > 0) player.kerbT -= dt;
    if (inp.action) {
      if (player.vehicle) leave(false);
      else {
        let n = nearestVehicle();
        if (n && n.parked) {
          const p = n.parked;
          n = p.kind === 'scooter' ? createScooter(p.color) : createCar(p.color, p.type, p.plate);
          n.home = { x: p.x, z: p.z, h: p.h };
          n.place(p.x, p.z, p.h, world.groundAt(p.x, p.z, world.hAt(p.x, p.z)));
          if (p.kind === 'scooter') n.roll = -0.19; // 從側柱上扶正
          scene.add(n.group);
          vehicles.push(n);
          world.takeParked(p);
          hud.parkedDirty = true;
        }
        if (n) board(n);
      }
    }
    const n = Math.max(1, Math.ceil(dt / 0.0125));
    for (let i = 0; i < n; i++) physics(dt / n, i === 0 ? inp : { ...inp, jump: false });

    const v = player.vehicle;
    if (!v) {
      char.root.position.set(player.x, player.y, player.z);
      char.root.rotation.y = player.h;
    }
    char.update(dt, { mode: v ? v.kind : 'foot', speed: player.speed, grounded: player.grounded, anchors: v ? v.anchors : null, lean: v ? v.lean || 0 : 0, y: player.y, groundAt: dbg.noFootIK ? null : footGround });
    stepCamera(dt, inp);
    paintHud(v ? null : nearestVehicle());
    if (hud.parkedDirty) { world.cull.dirty = true; hud.parkedDirty = false; } // 停著的車、路燈…由 cull.js 在鏡頭動的時候重排
    if (hud.tick++ % 3 === 0) paintNav();
    if (hud.moved >= 0) {
      hud.moved += (v ? Math.abs(v.vf) : player.speed) * dt;
      if (hud.moved > 6) { hud.moved = -1; $('hint').hidden = true; }
    }
    audio.engine(v ? v.kind : null, v ? Math.abs(v.vf) / v.P.maxSpeed : 0, v ? Math.max(0, inp.my) : 0, inp.horn);
    if (toastTimer > 0 && (toastTimer -= dt) <= 0) $('toast').hidden = true;
  }

  function resize() {
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    portrait = h > w;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, input.isTouch() ? 1.75 : 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', resize);

  resetAll();
  if (saved && typeof saved.x === 'number') {
    if (world.isFree(saved.x, saved.z, 0.4)) {
      Object.assign(player, { x: saved.x, z: saved.z, h: saved.h || 0 });
      Object.assign(cam, { yaw: saved.yaw || 0, tx: player.x, tz: player.z });
    }
  }
  resize();
  tick(1 / 60);
  crew.opened = true; stepShare(1);
  await step(0.95, '準備畫面…');
  // 先把所有材質的著色器編譯好（還在載入畫面時做），免得玩到一半第一次看到某種材質時卡一下
  const link = world.stage.link;
  link.start(scene);
  for (const t0 = performance.now(); !link.ready() && performance.now() - t0 < 20000;) await new Promise((ok) => setTimeout(ok, 8));
  await link.finish();
  performance.mark?.('kr:96');
  renderer.render(scene, camera);
  performance.mark?.('kr:97');
  $('loading').hidden = true;
  window.KR_LOAD?.end();

  let last = performance.now();
  const perf = { n: 0, t: 0, level: 0 };
  function frame(t) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (dbg.paused || dt <= 0) return;
    tick(dt);
    renderer.render(scene, camera);
    // 跑得太慢的裝置自動降畫質：先關陰影，再降解析度（最多降兩次）。背景還在補建的時候不算
    if (perf.level < 3 && world.allReady.done && (perf.n += 1) > 20) {
      perf.t += dt;
      if (perf.n >= 110) {
        const fps = (perf.n - 20) / perf.t;
        if (fps < 27) {
          perf.level++;
          if (perf.level === 1) world.sun.castShadow = false;
          else renderer.setPixelRatio(perf.level === 2 ? 1 : 0.75);
          perf.n = 0; perf.t = 0;
        } else perf.level = 3;
      }
    }
  }
  requestAnimationFrame(frame);
  crew.onBroken = () => { if (!world.allReady.done) window.location.reload(); };
  // 第一格真的出現在螢幕上以後，其他的在背景補完
  requestAnimationFrame(() => requestAnimationFrame(() => world.stage.rest(() => dbg.paused).catch((e) => { console.error(e); if (e && e.crew) window.location.reload(); })));

  // 頁面更新時記住位置
  if (window.claude && window.claude.hot && window.claude.hot.snapshot) {
    window.claude.hot.snapshot(() => ({ x: player.x, z: player.z, h: player.h, yaw: cam.yaw }));
  }
  // 測試用
  window.__kr = { dbg, player, cam, camera, scene, renderer, vehicles, world, char, tick, resetAll, render: () => renderer.render(scene, camera) };
}

if (window.KR_WORKER) serve(); // 這一份是背景工人在跑
else {
const hot = window.claude && window.claude.hot;
const boot = (d) => start(d).catch((e) => { console.error(e); fatal('遊戲啟動失敗，請重新整理頁面再試一次。'); });
if (hot && hot.ready) hot.ready(boot);
else boot((hot && hot.data) || {});
}
