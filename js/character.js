// 主角：真正建模、有骨架的人物（Microsoft Rocketbox，MIT 授權），動作是動態捕捉的走、跑、衝刺、站、坐。
// 人物朝 +Z，原點在腳底。坐車時手腳用 IK 對到方向盤（或龍頭）和踏板上。
import { clamp, damp, mat } from './util.js';
const THREE = window.THREE;

export const HERO_SCALE = 0.95; // 身高約 173 公分
export const SIT_HIP = 0.591 * HERO_SCALE; // 坐姿時骨盆離腳底的高度

export async function loadHero() {
  const url = (f) => new URL('data/' + f, import.meta.url).href;
  const get = async (f) => { const r = await fetch(url(f)); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
  const [h, packed] = await Promise.all([get('hero.json').then((r) => r.json()), get('hero_mesh.json').then((r) => r.json())]);
  const bin = atob(packed.b64), bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const buf = bytes.buffer;
  return { h, buf, url };
}

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const p0 = V(), p1 = V(), p2 = V(), d0 = V(), d1 = V(), dir = V(), perp = V(), elbow = V(), reach = V(), q0 = Q(), q1 = Q(), q2 = Q();

// 把 bone 轉到讓 child 落在 target 的方向上
function aim(bone, child, target) {
  bone.getWorldPosition(p0); child.getWorldPosition(p1);
  d0.subVectors(p1, p0).normalize(); d1.subVectors(target, p0).normalize();
  q0.setFromUnitVectors(d0, d1);
  bone.getWorldQuaternion(q1).premultiply(q0);
  bone.parent.getWorldQuaternion(q2).invert();
  bone.quaternion.copy(q2.multiply(q1));
  bone.updateWorldMatrix(false, true);
}
// 兩節肢體（上臂＋前臂、大腿＋小腿）的 IK：末端對到 target，關節往 pole 的方向彎
function limbIK(a, b, c, target, pole) {
  a.getWorldPosition(p0); b.getWorldPosition(p1); c.getWorldPosition(p2);
  const l1 = p0.distanceTo(p1), l2 = p1.distanceTo(p2);
  dir.subVectors(target, p0);
  const d = clamp(dir.length(), 0.05, l1 + l2 - 0.004);
  dir.normalize();
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
  perp.copy(pole).addScaledVector(dir, -pole.dot(dir));
  if (perp.lengthSq() < 1e-6) perp.set(0, -1, 0);
  perp.normalize();
  elbow.copy(p0).addScaledVector(dir, x).addScaledVector(perp, h);
  reach.copy(p0).addScaledVector(dir, d);
  aim(a, b, elbow);
  aim(b, c, reach);
}
// 以世界座標的軸轉動一根骨頭
function turn(bone, axis, angle) {
  q0.setFromAxisAngle(axis, angle);
  bone.getWorldQuaternion(q1).premultiply(q0);
  bone.parent.getWorldQuaternion(q2).invert();
  bone.quaternion.copy(q2.multiply(q1));
  bone.updateWorldMatrix(false, true);
}

export function createCharacter(data) {
  const { h, buf, url } = data;
  const root = new THREE.Group();
  const rig = new THREE.Group();
  rig.scale.setScalar(HERO_SCALE);
  root.add(rig);

  // ---------- 骨架
  const bones = h.nodes.map((n) => {
    const b = new THREE.Bone();
    b.name = n.n;
    b.position.fromArray(n.t); b.quaternion.fromArray(n.r); b.scale.fromArray(n.s);
    return b;
  });
  h.nodes.forEach((n, i) => { if (n.p >= 0) bones[n.p].add(bones[i]); });
  rig.add(bones[0]);
  const B = {};
  for (const b of bones) B[b.name] = b;
  const ibm = new Float32Array(buf, h.ibm, h.joints.length * 16);
  const skeleton = new THREE.Skeleton(h.joints.map((j) => bones[j]), h.joints.map((_, i) => new THREE.Matrix4().fromArray(ibm, i * 16)));

  // ---------- 網格
  const geo = new THREE.BufferGeometry();
  const nv = h.verts;
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(buf, h.pos, nv * 3), 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(buf, h.nor, nv * 3), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(buf, h.uv, nv * 2), 2));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(buf, h.ji, nv * 4), 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(buf, h.jw, nv * 4), 4, true));
  geo.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, h.idx, h.indices), 1));
  h.groups.forEach((g, i) => geo.addGroup(g.start, g.count, i));
  const loader = new THREE.TextureLoader();
  const tex = (f) => { const t = loader.load(url(f)); t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
  const mats = [
    mat(0xffffff, { map: tex('hero_body.jpg'), roughness: 0.85 }),
    mat(0xffffff, { map: tex('hero_head.jpg'), roughness: 0.8 }),
    mat(0xffffff, { map: tex('hero_hair.png'), roughness: 0.9, alphaTest: 0.45, side: THREE.DoubleSide }),
  ];
  const mesh = new THREE.SkinnedMesh(geo, mats);
  mesh.bind(skeleton, new THREE.Matrix4());
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  rig.add(mesh);

  // ---------- 動作
  const mixer = new THREE.AnimationMixer(rig);
  const A = {};
  for (const c of h.clips) {
    const tracks = [];
    const dur = Math.max((c.frames - 1) / c.fps, 0.001);
    for (const t of c.tracks) {
      const size = t.path === 'r' ? 4 : 3;
      const values = new Float32Array(buf, t.off, t.n * size);
      const times = new Float32Array(t.n);
      for (let i = 0; i < t.n; i++) times[i] = i / c.fps;
      const name = h.nodes[t.node].n + (t.path === 'r' ? '.quaternion' : '.position');
      tracks.push(t.path === 'r' ? new THREE.QuaternionKeyframeTrack(name, times, values) : new THREE.VectorKeyframeTrack(name, times, values));
    }
    const act = mixer.clipAction(new THREE.AnimationClip(c.name, dur, tracks));
    act.play();
    act.setEffectiveWeight(c.name === 'idle' ? 1 : 0);
    A[c.name] = { act, dur, speed: c.speed, w: c.name === 'idle' ? 1 : 0 };
  }
  mixer.update(0);
  root.updateWorldMatrix(true, true);
  // 坐姿每根骨頭的角度。坐著的時候動作是靜止的，混合器不會每一格重寫骨頭，所以調整前要自己先還原
  const sitPose = [];
  {
    const c = h.clips.find((q) => q.name === 'sit');
    for (const t of c.tracks) if (t.path === 'r') sitPose.push([B[h.nodes[t.node].n], new THREE.Quaternion().fromArray(new Float32Array(buf, t.off, 4))]);
  }

  // 哪一邊是左手（+X）
  const side = (name) => B['Bip01_L_' + name].getWorldPosition(V()).x > 0 ? ['L', 'R'] : ['R', 'L'];
  const [LS, RS] = side('UpperArm');
  const limb = (s, a, b, c) => [B[`Bip01_${s}_${a}`], B[`Bip01_${s}_${b}`], B[`Bip01_${s}_${c}`]];
  const armL = limb(LS, 'UpperArm', 'Forearm', 'Hand'), armR = limb(RS, 'UpperArm', 'Forearm', 'Hand');
  const legL = limb(LS, 'Thigh', 'Calf', 'Foot'), legR = limb(RS, 'Thigh', 'Calf', 'Foot');

  // ---------- 安全帽（騎車時戴上，掛在頭骨上）
  const helmet = new THREE.Group();
  {
    const shell = new THREE.Mesh(new THREE.SphereGeometry(0.138, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), mat(0xf4f2ec, { roughness: 0.35 }));
    shell.scale.set(1, 1.02, 1.12);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.136, 0.012, 6, 20), mat(0xb3261e, { roughness: 0.5 }));
    band.rotation.x = Math.PI / 2;
    band.scale.set(1, 1.12, 1);
    band.position.y = -0.045;
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.09), mat(0x1c1e21, { roughness: 0.6 }));
    visor.position.set(0, 0.03, 0.155);
    visor.rotation.x = 0.12;
    helmet.add(shell, band, visor);
    const head = B.Bip01_Head.getWorldPosition(V());
    root.worldToLocal(head);
    helmet.position.set(0, head.y / HERO_SCALE + 0.15, head.z / HERO_SCALE + 0.01);
    rig.add(helmet);
    rig.updateWorldMatrix(true, true);
    B.Bip01_Head.attach(helmet);
    helmet.visible = false;
    shell.castShadow = true;
  }

  // 握住把手、方向盤時手指要彎起來（四指三個關節都繞自己的 Z 軸彎）
  const curl = [];
  for (const sd of ['L', 'R']) for (let f = 1; f <= 4; f++) for (const [j, a] of [['', 0.9], ['1', 1.15], ['2', 0.6]]) {
    const b = B[`Bip01_${sd}_Finger${f}${j}`];
    if (b) curl.push([b, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), a)]);
  }
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const pole = V(), right = V(), up = V(), fwd = V(), tgt = V();
  let phase = 0, idleT = 0;

  function update(dt, st) {
    const seated = st.mode !== 'foot';
    const v = st.speed;
    let wIdle = 0, wWalk = 0, wRun = 0, wSprint = 0, wSit = 0;
    if (seated) wSit = 1;
    else if (!st.grounded) wRun = 1;
    else {
      const moving = sm(0.08, 0.55, v), jog = sm(1.5, 2.4, v);
      wSprint = sm(3.9, 5.2, v);
      wIdle = 1 - moving;
      wWalk = moving * (1 - jog);
      wRun = moving * jog * (1 - wSprint);
      wSprint *= moving;
    }
    const want = { idle: wIdle, walk: wWalk, run: wRun, sprint: wSprint, sit: wSit };
    let sum = 0;
    for (const k in A) { A[k].w = seated || A.sit.w > 0.5 ? want[k] : damp(A[k].w, want[k], 12, dt); sum += A[k].w; }
    // 走、跑、衝刺共用同一個步伐相位，換動作時腳步才接得上；播放速度跟著實際移動速度，腳才不會滑
    let rate = 0, ws = 0;
    for (const k of ['walk', 'run', 'sprint']) {
      const a = A[k];
      if (a.w < 1e-3) continue;
      const lim = k === 'walk' ? [0.55, 2.2] : k === 'run' ? [0.6, 1.45] : [0.7, 1.25];
      rate += (a.w * clamp(v / a.speed, lim[0], lim[1])) / a.dur;
      ws += a.w;
    }
    if (ws > 0) phase = (phase + (rate / ws) * dt * (st.grounded ? 1 : 0.25)) % 1;
    idleT = (idleT + dt) % A.idle.dur;
    for (const k in A) {
      const a = A[k];
      a.act.setEffectiveWeight(a.w / (sum || 1));
      a.act.time = k === 'idle' ? idleT : k === 'sit' ? 0 : phase * a.dur;
    }
    mixer.update(0);

    if (seated && st.anchors) {
      for (const [bone, q] of sitPose) bone.quaternion.copy(q);
      for (const [bone, q] of curl) bone.quaternion.multiply(q);
      root.updateWorldMatrix(true, true);
      const m = root.matrixWorld.elements;
      right.set(m[0], m[1], m[2]).normalize(); up.set(m[4], m[5], m[6]).normalize(); fwd.set(m[8], m[9], m[10]).normalize();
      if (st.lean) turn(B.Bip01_Spine, right, st.lean);
      const an = st.anchors;
      // 腳：膝蓋朝前上方彎
      pole.copy(up).addScaledVector(fwd, 0.6).addScaledVector(right, 0.25);
      limbIK(legL[0], legL[1], legL[2], an.footL.getWorldPosition(tgt), pole);
      pole.copy(up).addScaledVector(fwd, 0.6).addScaledVector(right, -0.25);
      limbIK(legR[0], legR[1], legR[2], an.footR.getWorldPosition(tgt), pole);
      // 手：手肘朝外下方
      pole.copy(up).multiplyScalar(-1).addScaledVector(right, 0.55).addScaledVector(fwd, -0.2);
      limbIK(armL[0], armL[1], armL[2], an.handL.getWorldPosition(tgt), pole);
      pole.copy(up).multiplyScalar(-1).addScaledVector(right, -0.55).addScaledVector(fwd, -0.2);
      limbIK(armR[0], armR[1], armR[2], an.handR.getWorldPosition(tgt), pole);
    }
  }

  return {
    root, update, bones: B, actions: A,
    setHelmet(on) { helmet.visible = on; mats[2].visible = !on; },
  };
}
