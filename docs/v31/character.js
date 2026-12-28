// 主角：一個角色、兩種造型，隨時可以切換（setLook）
//   造型 A：Microsoft Rocketbox 人物（MIT 授權），動作是動態捕捉的走、跑、衝刺、站、坐。
//   造型 B：使用者自己做的人物（tools/bake_player.py）。造型 A 的骨架當作看不見的「動作骨架」照常播放動作，每一格把姿勢轉到 B 的骨頭上。
// 人物朝 +Z，原點在腳底。坐車時手腳用 IK 對到方向盤（或龍頭）和踏板上。
import { clamp, damp, mat } from './util.js';
import { createFootIK } from './footik.js';
const THREE = window.THREE;

export const HERO_SCALE = 0.95; // 身高約 173 公分
export const SIT_HIP = 0.591 * HERO_SCALE; // 坐姿時骨盆離腳底的高度

export async function loadHero() {
  const url = (f) => new URL('data/' + f, import.meta.url).href;
  const get = async (f) => { const r = await fetch(url(f)); if (!r.ok) throw new Error(f + ' ' + r.status); return r; };
  const unpack = ({ b64 }) => {
    const bin = atob(b64), bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes.buffer;
  };
  // 主角的貼圖也在這裡先載好（跟地圖同時進行）。以前是人物建好才開始載，載入畫面一收、貼圖還在路上，主角會先全黑一下
  const texLoader = new THREE.TextureLoader(), tex = {};
  const texJobs = HERO_TEX.map((f) => texLoader.loadAsync(url(f)).then((t) => { tex[f] = t; }, () => { /* 載不到就照舊：之後用到時再載 */ }));
  const [h, hm, m, mm] = await Promise.all(['hero.json', 'hero_mesh.json', 'hero2.json', 'hero2_mesh.json'].map((f) => get(f).then((r) => r.json())));
  await Promise.all(texJobs);
  return { h, buf: unpack(hm), h2: m, buf2: unpack(mm), url, tex };
}
const HERO_TEX = ['hero2_body.jpg', 'hero_body.jpg', 'hero_head.jpg', 'hero_hair.png'];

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

// 直接指定一根骨頭在世界裡的角度
function setWorldQuat(bone, q) {
  bone.parent.getWorldQuaternion(q2).invert();
  bone.quaternion.copy(q2.multiply(q));
  bone.updateWorldMatrix(false, true);
}

// ============================================================
// 造型 B：使用者做的人物
// ============================================================
// 哪根骨頭跟著動作骨架的哪根轉（父節點要排在前面）；to = 這一節的末端，方向要跟動作骨架完全一致
const FOLLOW = [
  { node: 'Hips', bone: 'Bip01_Pelvis' },
  { node: 'Spine', bone: 'Bip01_Spine1', mix: 'Bip01_Spine2' },
  { node: 'Head', bone: 'Bip01_Head' },
];
for (const s of ['L', 'R']) {
  FOLLOW.push(
    { node: 'UpperArm_' + s, bone: `Bip01_${s}_UpperArm`, end: `Bip01_${s}_Forearm`, to: 'Forearm_' + s, out: 1 },
    { node: 'Forearm_' + s, bone: `Bip01_${s}_Forearm`, end: `Bip01_${s}_Hand`, to: 'Hand_' + s, out: 1 },
    { node: 'Hand_' + s, bone: `Bip01_${s}_Hand`, like: true, out: 1 },
    { node: 'Thigh_' + s, bone: `Bip01_${s}_Thigh`, end: `Bip01_${s}_Calf`, to: 'Shin_' + s, toe: s },
    { node: 'Shin_' + s, bone: `Bip01_${s}_Calf`, end: `Bip01_${s}_Foot`, to: 'Foot_' + s, toe: s },
    { node: 'Foot_' + s, bone: `Bip01_${s}_Foot`, toe: s },
  );
}
const ARM_OUT = 0.07; // 走路時手臂往外張一點（弧度）：這個人肩膀比動作骨架窄、短褲比較寬，不張開手會擦過口袋
// 手指彎的角度（四指三節，繞自己的 Z 軸）：放鬆、握住把手。拇指握住時三節各自的方向（左手，x 負的是掌心側）
const RELAX = [0.25, 0.3, 0.2], GRASP = [0.76, 0.98, 0.86];
const THUMB = [[-0.024, -0.022, 0.018], [-0.02, -0.012, 0.01], [-0.01, -0.016, 0.004]];
const THUMB_FIST = [[20, 7, -18], [24, -4, 8], [18, -10, 28]]; // 空手握拳時的拇指（左手，度；取自模型自帶的出拳動作）
const GRIP = [-0.0325, -0.0822]; // 握住的桿子中心，從左手手腕算（掌心側、手指方向）；桿子沿 Z（拇指側）
// 坐車時兩隻手握的桿子（左手；右手左右相反）：at = 桿子中心從錨點算（錨點是原本人物手腕的位置）、bar = 桿子往拇指側的方向、along = 手掌往前的大致方向
const HOLD = {
  scooter: { L: [0, -0.035, 0.057], R: [0, -0.017, 0.063], bar: [-0.133, 0.011, 0.057], along: [0, -0.17, 1] },
  car: { L: [0.004, 0.001, 0.02], R: [-0.004, 0.001, 0.02], bar: [-0.35, 0.94, 0], along: [0, 0, 1] },
};
const SLIDE = 0.8; // 方向盤上手最多跟著轉多少（弧度）
const FEET = { scooter: { pitch: 0, out: 0.12, sole: -0.084 }, car: { pitch: -0.5, out: 0.1, sole: -0.096 } }; // 腳尖上下、外八、鞋底在錨點下面多少（腳踝再照每個模型自己的腳踝高度往上放，換模型不用重調）
const ARM_REF = 0.55, LEAN_PER_M = 1.3, LEAN_MAX = 0.12; // 手臂（肩到手腕）比 55 公分短的人，坐車時上身多往前傾一點才握得到把手：每短 1 公分多傾 0.013 弧度

const m0 = new THREE.Matrix4();
// 以 along 為手指方向、thumb 為拇指側，組出一隻手的角度
function handBasis(out, along, thumb) {
  const z = thumb.clone().normalize(), y = along.clone().addScaledVector(z, -along.dot(z)).normalize();
  return out.setFromRotationMatrix(m0.makeBasis(new THREE.Vector3().crossVectors(y, z), y, z));
}

// B：動作骨架的骨頭；idleW：站著不動的比重（0..1）
function createLookB(root, h, buf, url, bones, B, pre = {}) {
  const list = h.nodes.map((n) => { const b = new THREE.Bone(); b.name = 'B_' + n.n; b.position.fromArray(n.t); return b; });
  const N = {};
  h.nodes.forEach((n, i) => { N[n.n] = list[i]; if (n.p >= 0) list[n.p].add(list[i]); });
  const rig = new THREE.Group();
  root.add(rig);
  rig.add(list[0]);

  // ---------- 網格
  const nv = h.verts, geo = new THREE.BufferGeometry();
  const pos = new Float32Array(nv * 3), nor = new Int8Array(buf, h.nor, nv * 3), ji = new Uint8Array(nv * 4), jw = new Uint8Array(nv * 4);
  {
    const nw = h.nw || 2, P = new Uint16Array(buf, h.pos, nv * 3), J = new Uint8Array(buf, h.ji, nv * nw), W = new Uint8Array(buf, h.jw, nv * nw);
    for (let i = 0; i < nv * 3; i++) pos[i] = h.lo[i % 3] + (P[i] / 65535) * h.size[i % 3];
    for (let i = 0; i < nv; i++) for (let k = 0; k < nw; k++) { ji[i * 4 + k] = J[i * nw + k]; jw[i * 4 + k] = W[i * nw + k]; }
  }
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(nor, (v) => v / 127), 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(buf, h.uv, nv * 2), 2, true));
  geo.setAttribute('skinIndex', new THREE.BufferAttribute(ji, 4));
  geo.setAttribute('skinWeight', new THREE.BufferAttribute(jw, 4, true));
  geo.setIndex(new THREE.BufferAttribute(new Uint16Array(buf, h.idx, h.indices), 1));
  const map = pre['hero2_body.jpg'] || new THREE.TextureLoader().load(url('hero2_body.jpg'));
  map.flipY = false; map.encoding = THREE.sRGBEncoding; map.anisotropy = 4;
  const mesh = new THREE.SkinnedMesh(geo, mat(0xffffff, { map, roughness: 0.94 }));
  const ibm = new Float32Array(buf, h.ibm, h.joints.length * 16);
  mesh.bind(new THREE.Skeleton(h.joints.map((j) => list[j]), h.joints.map((_, i) => new THREE.Matrix4().fromArray(ibm, i * 16))), new THREE.Matrix4());
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  rig.add(mesh);

  // ---------- 動作骨架：用得到的骨頭連同祖先照順序排好，每一格自己往下乘一遍，得到「相對於人物」的位置和角度
  const used = new Set();
  const need = (name) => { for (let b = B[name]; b && b.isBone; b = b.parent) used.add(b); };
  for (const f of FOLLOW) for (const k of [f.bone, f.mix, f.end]) if (k) need(k);
  for (const s of ['L', 'R']) for (const k of ['Toe0', 'Finger1', 'Finger2', 'Finger4']) need(`Bip01_${s}_${k}`);
  const chain = bones.filter((b) => used.has(b)).map((b) => ({ b, p: V(), q: Q() }));
  const at = new Map(chain.map((c) => [c.b, c]));
  for (const c of chain) c.up = at.get(c.b.parent);
  const read = () => {
    for (const c of chain) {
      if (c.up) { c.q.copy(c.up.q).multiply(c.b.quaternion); c.p.copy(c.b.position).applyQuaternion(c.up.q).add(c.up.p); }
      else { c.q.copy(c.b.quaternion); c.p.copy(c.b.position); }
    }
  };
  read();
  // 對照姿勢 = 站立動作的第一格。base：模型在那個姿勢下應有的角度 = 動作骨架角度 × base
  const follow = FOLLOW.map((f) => ({
    ...f, node: N[f.node], side: f.node.slice(-1), c: at.get(B[f.bone]), mix: f.mix && at.get(B[f.mix]), end: f.end && at.get(B[f.end]),
    seg: f.to && N[f.to].position.clone().normalize(), q: Q(), base: Q(), baseMix: Q(), fix: Q(),
  }));
  for (const f of follow) f.up = follow.find((g) => g.node === f.node.parent);
  const point = (f) => { // 讓 f.q 的這一節對準動作骨架的方向
    d0.copy(f.seg).applyQuaternion(f.q);
    d1.subVectors(f.end.p, f.c.p).normalize();
    f.q.premultiply(f.fix.setFromUnitVectors(d0, d1));
  };
  for (const f of follow) {
    f.q.identity(); // 模型靜止時每根骨頭都沒有旋轉
    if (f.toe) { // 動作骨架站立時腳尖略朝外，模型的腳是正的：先轉到同一個方向，走路才不會內八
      d0.subVectors(at.get(B[`Bip01_${f.toe}_Toe0`]).p, at.get(B[`Bip01_${f.toe}_Foot`]).p);
      f.q.setFromAxisAngle(d1.set(0, 1, 0), Math.atan2(d0.x, d0.z));
    }
    if (f.like) { // 手掌：用「手指方向」和「拇指側」把模型的手對到動作骨架的手
      const bone = (k) => at.get(B[`Bip01_${f.side}_${k}`]).p;
      handBasis(q0, V().subVectors(bone('Finger2'), f.c.p), V().subVectors(bone('Finger1'), bone('Finger4')));
      f.q.copy(q0).multiply(handBasis(Q(), V().set(0, -1, 0), V().set(0, 0, 1)).invert());
    }
    if (f.seg) point(f);
    f.base.copy(f.c.q).invert().multiply(f.q);
    if (f.mix) f.baseMix.copy(f.mix.q).invert().multiply(f.q);
  }
  // 腿長不同：骨盆的起伏和位移照腿長比例縮放，腳底才會剛好踩在地上，步伐也照這個比例變小
  const hip = at.get(B.Bip01), restY = (k) => { let y = 0; for (let b = N[k]; b.isBone; b = b.parent) y += b.position.y; return y; };
  const len = (a, b) => at.get(B[a]).p.distanceTo(at.get(B[b]).p);
  const legRatio = (N.Shin_L.position.length() + N.Foot_L.position.length()) / (len('Bip01_L_Thigh', 'Bip01_L_Calf') + len('Bip01_L_Calf', 'Bip01_L_Foot'));
  const ankleA = at.get(B.Bip01_L_Foot).p.y, ankleB = restY('Foot_L'), drop = -N.Thigh_L.position.y;
  const reachLean = clamp((ARM_REF - N.Forearm_L.position.length() - N.Hand_L.position.length()) * LEAN_PER_M, -0.04, LEAN_MAX);
  const tw = Q();
  function retarget() {
    read();
    N.Hips.position.set(hip.p.x * legRatio, (hip.p.y - ankleA) * legRatio + ankleB + drop, hip.p.z * legRatio);
    for (const f of follow) {
      f.q.copy(f.c.q).multiply(f.base);
      if (f.mix) f.q.slerp(q0.copy(f.mix.q).multiply(f.baseMix), 0.5);
      if (f.seg) point(f);
      if (f.out) { // 手臂整條繞身體的前後軸往外張
        d0.set(0, 0, 1).applyQuaternion(follow[1].q);
        f.q.premultiply(tw.setFromAxisAngle(d0, f.side === 'L' ? ARM_OUT : -ARM_OUT));
      }
      if (f.up) f.node.quaternion.copy(f.up.q).invert().multiply(f.q);
      else f.node.quaternion.copy(f.q);
    }
  }

  // ---------- 手指
  const digits = [];
  for (const s of ['L', 'R']) {
    const m = s === 'L' ? 1 : -1, z = new THREE.Vector3(0, 0, 1);
    for (const f of ['Index', 'Middle', 'Ring', 'Pinky']) for (const k of [0, 1, 2]) {
      digits.push({ b: N[`${f}${k}_${s}`], open: Q().setFromAxisAngle(z, -m * RELAX[k]), shut: Q().setFromAxisAngle(z, -m * GRASP[k]) });
    }
    const prev = Q();
    for (const k of [0, 1, 2]) { // 拇指：每一節轉到指定的方向
      const rest = N[`Thumb${Math.min(k + 1, 2)}_${s}`].position.clone().normalize();
      const w = Q().setFromUnitVectors(rest, V().set(THUMB[k][0] * m, THUMB[k][1], THUMB[k][2]).normalize());
      digits.push({ b: N[`Thumb${k}_${s}`], open: Q().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.07), shut: prev.clone().invert().multiply(w), fist: Q().setFromEuler(new THREE.Euler(...THUMB_FIST[k].map((v, i) => (v * Math.PI) / 180 * (i ? m : 1)))) });
      prev.copy(w);
    }
  }
  let fist = -1;
  const setFist = (k) => { if (Math.abs(fist - k) > 0.004) { fist = k; for (const d of digits) d.b.quaternion.slerpQuaternions(d.open, k < 1 && d.fist || d.shut, k); } }; // 0 放鬆 .. 1 握住桿子；中間是空手半握

  const limb = (...k) => k.map((n) => N[n]);
  const arms = { L: limb('UpperArm_L', 'Forearm_L', 'Hand_L'), R: limb('UpperArm_R', 'Forearm_R', 'Hand_R') };
  const legs = { L: limb('Thigh_L', 'Shin_L', 'Foot_L'), R: limb('Thigh_R', 'Shin_R', 'Foot_R') };

  // ---------- 鞋底不能穿過地面：鞋子是硬的，腳跟離地時鞋尖會往下插，插多少就把腳踝抬高多少，膝蓋跟著彎
  const soles = ['L', 'R'].map((s) => {
    const k = h.joints.indexOf(h.nodes.findIndex((n) => n.n === 'Foot_' + s)), cell = new Map(), o = V(), rest = V();
    for (let b = N['Foot_' + s]; b.isBone; b = b.parent) rest.add(b === N.Hips ? o.fromArray(h.nodes[0].t) : b.position);
    for (let i = 0; i < nv; i++) {
      if (ji[i * 4] !== k || jw[i * 4] < 250 || pos[i * 3 + 1] > 0.035) continue;
      const p = V().fromArray(pos, i * 3).sub(rest), key = Math.round(p.x / 0.03) + ',' + Math.round(p.z / 0.03); // 每三公分見方留最低的一點就夠
      if (!cell.has(key) || cell.get(key).y > p.y) cell.set(key, p);
    }
    return { leg: legs[s], pts: [...cell.values()] };
  });
  const ankle = V(), knee = V(), bend = V(), footQ = Q(), tv = V();
  const stairs = createFootIK({ legs: [legs.L, legs.R], hip: N.Hips, limbIK, root });
  function plantFeet(idleW, st) {
    root.updateWorldMatrix(true, true);
    const base = root.matrixWorld.elements[13];
    for (const { leg, pts } of soles) {
      let low = 1, ground = base;
      if (st && st.groundAt) { // 樓梯：這隻腳底下的那一階有多高
        leg[2].getWorldPosition(ankle);
        const dh = st.groundAt(ankle.x, ankle.z) - (st.y || 0);
        if (Math.abs(dh) < 0.6) ground += dh;
      }
      for (const p of pts) low = Math.min(low, tv.copy(p).applyMatrix4(leg[2].matrixWorld).y - ground);
      if (low > 0) low = Math.min(low, 0.02) * idleW; // 站著不動時兩腳都要踩實
      if (Math.abs(low) < 0.001) continue;
      leg[2].getWorldQuaternion(footQ);
      leg[2].getWorldPosition(ankle); leg[1].getWorldPosition(knee); leg[0].getWorldPosition(bend);
      bend.add(ankle).multiplyScalar(-0.5).add(knee).normalize(); // 膝蓋原本彎的方向
      bend.addScaledVector(tv.setFromMatrixColumn(root.matrixWorld, 2), 0.3);
      ankle.y -= low;
      limbIK(leg[0], leg[1], leg[2], ankle, bend);
      setWorldQuat(leg[2], footQ);
    }
  }

  // ---------- 坐車
  const hands = ['L', 'R'].map((s) => {
    const m = s === 'L' ? 1 : -1, hold = {};
    for (const k in HOLD) { const c = HOLD[k]; hold[k] = { at: V().fromArray(c[s]), bar: V().set(c.bar[0] * m, c.bar[1], c.bar[2]).normalize(), along: V().set(c.along[0] * m, c.along[1], c.along[2]) }; }
    return { m, s, arm: arms[s], hold, grip: V().set(GRIP[0] * m, GRIP[1], 0), rest: handBasis(Q(), V().set(0, -1, 0), V().set(0, 0, 1)).invert() };
  });
  const right = V(), up = V(), fwd = V(), pole = V(), tgt = V(), bar = V(), along = V(), mid = V(), fore = V(), hq = Q(), rq = Q(), slip = Q(), eul = new THREE.Euler(0, 0, 0, 'YXZ');
  function sit(st) {
    N.Hips.position.set(0, SIT_HIP, hip.p.z * HERO_SCALE);
    for (const k of ['L', 'R']) for (const b of [arms[k][0], arms[k][1], legs[k][0], legs[k][1]]) b.quaternion.identity(); // 手腳從靜止姿勢直接彎過去，關節才不會扭
    root.updateWorldMatrix(true, true);
    const m = root.matrixWorld.elements;
    right.set(m[0], m[1], m[2]).normalize(); up.set(m[4], m[5], m[6]).normalize(); fwd.set(m[8], m[9], m[10]).normalize();
    root.getWorldQuaternion(rq);
    turn(N.Spine, right, st.lean + reachLean); turn(N.Head, right, -st.lean - reachLean * 0.5); // 手臂短的人多往前傾一點；頭還是看前面
    const an = st.anchors, F = FEET[st.mode];
    // 腳：膝蓋朝前上方彎，鞋底放在踏板上
    for (const [s, m] of [['L', 1], ['R', -1]]) {
      pole.copy(up).addScaledVector(fwd, 0.6).addScaledVector(right, 0.25 * m);
      hq.setFromEuler(eul.set(F.pitch, F.out * m, 0)).premultiply(rq);
      an['foot' + s].getWorldPosition(tgt).add(tv.set(0, F.sole + ankleB, 0).applyQuaternion(hq));
      limbIK(legs[s][0], legs[s][1], legs[s][2], tgt, pole);
      setWorldQuat(legs[s][2], hq);
    }
    // 手：手掌可以繞著桿子轉，往前臂的方向靠，手腕才不會折；手肘朝外下方
    for (const { m, s, arm, hold, grip, rest } of hands) {
      const a = an['hand' + s], c = hold[st.mode];
      // 方向盤打很多時手不會一路跟到底（手臂不夠長，真人也會換手）：小角度完全跟著轉，越轉越多就沿著圓周滑
      const th = st.mode === 'car' ? a.parent.rotation.z : 0;
      slip.setFromAxisAngle(tv.set(0, 0, 1), SLIDE * Math.tanh(th / SLIDE) - th);
      a.parent.getWorldQuaternion(q2).multiply(slip);
      bar.copy(c.bar).applyQuaternion(q2);
      along.copy(c.along).applyQuaternion(q2).normalize();
      a.parent.localToWorld(mid.copy(a.position).add(c.at).applyQuaternion(slip));
      pole.copy(up).multiplyScalar(-1).addScaledVector(right, 0.55 * m).addScaledVector(fwd, -0.2);
      for (let i = 0; i < 3; i++) {
        fore.copy(along);
        if (i) fore.addScaledVector(d1.subVectors(arm[2].getWorldPosition(p2), arm[1].getWorldPosition(p1)).normalize(), 0.8);
        handBasis(hq, fore, bar).multiply(rest);
        tgt.copy(grip).applyQuaternion(hq).negate().add(mid);
        limbIK(arm[0], arm[1], arm[2], tgt, pole);
      }
      // 手掌轉的角度分一部分給前臂，皮膚才不會全擰在手腕上
      fore.copy(arm[2].position).normalize();
      arm[1].getWorldQuaternion(q1).invert().multiply(hq);
      const t = 2 * Math.atan2(q1.x * fore.x + q1.y * fore.y + q1.z * fore.z, q1.w), tn = Math.atan2(Math.sin(t), Math.cos(t));
      arm[1].quaternion.multiply(q0.setFromAxisAngle(fore, tn * 0.55));
      arm[1].updateWorldMatrix(false, true);
      setWorldQuat(arm[2], hq);
    }
  }

  // ---------- 安全帽（騎車時戴上）：半罩式，前緣高、兩側和後面往下包。戴上時不畫鴨舌帽
  const helmet = new THREE.Group();
  {
    const rim = (az) => Math.PI * (0.5775 - 0.1225 * Math.cos(az)); // az = 0 是正前方
    const shape = (r0, t0, t1, seg) => {
      const g = new THREE.SphereGeometry(1, 28, seg, 0, Math.PI * 2, 0.01, 3);
      const p = g.attributes.position, uv = g.attributes.uv;
      for (let i = 0; i < p.count; i++) {
        const az = uv.getX(i) * Math.PI * 2, th = (t0 + (t1 - t0) * (1 - uv.getY(i))) * rim(az), r = Math.sin(th);
        p.setXYZ(i, Math.sin(az) * r * 0.113 * r0, Math.cos(th) * 0.125 * r0, Math.cos(az) * r * 0.133 * r0);
      }
      g.computeVertexNormals();
      return g;
    };
    const shell = new THREE.Mesh(shape(1, 0, 1, 14), mat(0xf4f2ec, { roughness: 0.35, side: THREE.DoubleSide }));
    const band = new THREE.Mesh(shape(1.025, 0.9, 1.0, 2), mat(0xb3261e, { roughness: 0.5, side: THREE.DoubleSide }));
    // 帽簷：沿著帽殼前緣的弧形薄片，中間長、兩邊收掉
    const vg = new THREE.BoxGeometry(1, 0.007, 1, 14, 1, 2), vp = vg.attributes.position;
    for (let i = 0; i < vp.count; i++) {
      const az = vp.getX(i) * 2.1, out = vp.getZ(i) + 0.5, r = 0.985 + out * 0.5 * Math.pow(Math.cos(az * 1.45), 0.6);
      vp.setXYZ(i, Math.sin(az) * r * 0.113, 0.032 + vp.getY(i) - (r - 1) * 0.03 - (1 - Math.cos(az)) * 0.05, Math.cos(az) * r * 0.133);
    }
    vg.computeVertexNormals();
    const visor = new THREE.Mesh(vg, mat(0x1c1e21, { roughness: 0.6 }));
    helmet.add(shell, band, visor);
    helmet.position.set(0, 0.133, 0.004);
    shell.castShadow = true;
    helmet.visible = false;
    N.Head.add(helmet);
  }

  // 模型自帶的出拳動作，之後做打架時用（還沒接進遊戲）
  const clips = h.clips.map((c) => new THREE.AnimationClip(c.name, (c.frames - 1) / c.fps, c.tracks.map((t) => {
    const times = Float32Array.from({ length: t.n }, (_, i) => i / c.fps), name = list[t.node].name;
    if (t.path === 't') return new THREE.VectorKeyframeTrack(name + '.position', times, new Float32Array(buf, t.off, t.n * 3));
    return new THREE.QuaternionKeyframeTrack(name + '.quaternion', times, Float32Array.from(new Int16Array(buf, t.off, t.n * 4), (v) => v / 32767));
  })));

  return {
    rig, bones: N, clips, stride: legRatio,
    pose(st, idleW, dt) {
      retarget();
      const seated = st.mode !== 'foot' && st.anchors;
      setFist(seated ? 1 : clamp((st.speed - 1.6) / 3, 0, 0.75)); // 跑起來手會半握
      stairs(dt, { on: !seated && st.grounded && !!st.groundAt, groundAt: st.groundAt, y: st.y || 0 }); // 腳掌配合樓梯、台階的高度
      if (seated) sit(st);
      else if (st.grounded) plantFeet(idleW, st);
    },
    setHelmet(on) { helmet.visible = on; geo.setDrawRange(0, on ? h.bare : h.indices); },
  };
}

export function createCharacter(data) {
  const { h, buf, h2, buf2, url } = data, pre = data.tex || {};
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
  const tex = (f) => { const t = pre[f] || loader.load(url(f)); t.flipY = false; t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; };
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

  // ---------- 造型：A = Rocketbox，B = 使用者的模型。沒選到的那一個整組藏起來，不會畫也不會算蒙皮
  const lookB = createLookB(root, h2, buf2, url, bones, B, pre);
  let look = 'A', last = null;
  function setLook(k) {
    look = k === 'B' ? 'B' : 'A';
    rig.visible = look === 'A';
    lookB.rig.visible = look === 'B';
    if (last) update(0, last);
  }
  setLook('A');

  const plantA = createFootIK({ legs: [legL, legR], hip: B.Bip01, limbIK, root });
  function update(dt, st) {
    last = st;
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
      rate += (a.w * clamp(v / (look === 'B' ? a.speed * lookB.stride : a.speed), lim[0], lim[1])) / a.dur; // B 的腿長跟動作骨架不一樣，步頻照腿長比例調，腳才不會滑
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

    if (seated && st.anchors) for (const [bone, q] of sitPose) bone.quaternion.copy(q);
    plantA(dt, { on: look === 'A' && !seated && st.grounded && !!st.groundAt, groundAt: st.groundAt, y: st.y || 0 }); // 腳掌配合樓梯、台階的高度（造型 B 在自己的骨架上做）
    if (look === 'B') return lookB.pose(st, A.idle.w / (sum || 1), dt);
    if (seated && st.anchors) {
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
    root, update, bones: B, actions: A, setLook,
    get look() { return look; },
    lookB, // 造型 B 的骨頭（bones）和出拳動作（clips）
    setHelmet(on) { helmet.visible = on; mats[2].visible = !on; lookB.setHelmet(on); },
  };
}
