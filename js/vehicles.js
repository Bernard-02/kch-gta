// 車輛：kapcai 摩托車、小型掀背車。模型朝 +Z；右駕（駕駛在模型的 -X 側）
import { clamp, damp, mat, mesh, rod, plateTexture } from './util.js';
import { SIT_HIP } from './character.js';
import { CAR_TYPES, parkedCarGeometry, buildCar, addWheel, Shell, PART_COLORS } from './cars.js';
const GRAVITY = 16;
const THREE = window.THREE;

const tireMat = () => mat(0x1b1c1f, { roughness: 0.95 });
const chrome = () => mat(0xb9bfc4, { roughness: 0.3, metalness: 0.8 });

// ============================================================
// 物理：街機式手感。速度拆成「前進」和「側滑」，抓地力負責把側滑吃掉
// ============================================================
class Vehicle {
  constructor(kind, P) {
    this.kind = kind;
    this.P = P;
    this.x = 0; this.y = 0; this.z = 0; this.h = 0;
    this.vx = 0; this.vy = 0; this.vz = 0;
    this.steer = 0; this.steerAngle = 0; this.yawRate = 0;
    this.grounded = true;
    this.pitch = 0; this.roll = 0; this.dive = 0;
    this.vf = 0; this.slip = 0; this.accelG = 0;
    this.occupied = false;
    this.impact = 0;
    this.wheelSpin = 0;

    this.group = new THREE.Group(); // 位置 + 車頭方向
    this.slope = new THREE.Group(); // 斜坡俯仰
    this.body = new THREE.Group(); // 側傾、加減速點頭
    this.seat = new THREE.Group(); // 駕駛坐的位置
    this.group.add(this.slope);
    this.slope.add(this.body);
    this.body.add(this.seat);
    this.spinners = [];
    this.steerPivots = [];
  }

  place(x, z, h) {
    this.x = x; this.z = z; this.h = h; this.y = 0;
    this.vx = this.vy = this.vz = 0;
    this.steer = 0; this.yawRate = 0; this.pitch = 0; this.roll = 0;
    this.grounded = true;
    this.sync(0);
  }

  // c: {throttle, brake, steer(+左), handbrake}；沒人開就傳 null
  update(dt, c, world) {
    const P = this.P;
    const sh = Math.sin(this.h), ch = Math.cos(this.h);
    let vf = this.vx * sh + this.vz * ch;
    let vl = this.vx * ch - this.vz * sh;
    const vf0 = vf;
    const thr = c ? c.throttle : 0, brk = c ? c.brake : 0, st = c ? c.steer : 0;
    const hb = c ? c.handbrake : true;

    const back = st === 0 || Math.sign(st) !== Math.sign(this.steer);
    const rate = (back ? P.steerReturn : P.steerRate) * dt;
    this.steer += clamp(st - this.steer, -rate, rate);

    if (this.grounded) {
      if (thr > 0) {
        if (vf >= -0.3) vf += thr * P.accel * Math.max(0, 1 - Math.pow(Math.max(vf, 0) / P.maxSpeed, 2)) * dt;
        else vf = Math.min(0, vf + P.brake * dt);
      }
      if (brk > 0) {
        if (vf > 0.3) vf = Math.max(0, vf - brk * P.brake * dt);
        else vf = Math.max(-P.maxReverse, vf - brk * P.reverseAccel * dt);
      }
      const resist = P.roll + P.drag * vf * vf + (hb ? P.hbDecel : 0) + (c ? 0 : 2.5);
      vf -= Math.sign(vf) * Math.min(Math.abs(vf), resist * dt);
      vl *= Math.exp(-(hb && c ? P.gripDrift : P.grip) * dt);

      // 速度越快，方向盤能打的角度越小（以側向加速度上限換算）
      const sp = Math.abs(vf);
      const maxA = Math.min(P.maxSteer, Math.atan((P.latAcc * P.wheelbase) / Math.max(sp * sp, 1)));
      this.steerAngle = this.steer * maxA * (hb && c ? 1.35 : 1);
      this.yawRate = (vf * Math.tan(this.steerAngle)) / P.wheelbase;
      this.h += this.yawRate * dt;
    } else {
      this.h += this.yawRate * dt * 0.35;
    }

    this.vx = sh * vf + ch * vl;
    this.vz = ch * vf - sh * vl;
    this.vf = vf;
    this.slip = vl;
    this.accelG = damp(this.accelG, (vf - vf0) / Math.max(dt, 1e-4), 8, dt);

    // 移動 + 碰撞
    let nx = this.x + this.vx * dt, nz = this.z + this.vz * dt;
    const s2 = Math.sin(this.h), c2 = Math.cos(this.h);
    this.impact = 0;
    for (const o of P.circles) {
      const r = world.resolveCircle(nx + s2 * o, nz + c2 * o, P.radius, this, this.y);
      if (!r.hit) continue;
      nx = r.x - s2 * o; nz = r.z - c2 * o;
      const vn = this.vx * r.nx + this.vz * r.nz;
      if (vn < 0) {
        const other = r.other;
        const share = other ? (0.75 * P.mass) / (P.mass + other.P.mass) : 0;
        if (other) { other.vx += r.nx * vn * share * 1.4; other.vz += r.nz * vn * share * 1.4; }
        this.vx -= (1 + P.bounce) * vn * r.nx;
        this.vz -= (1 + P.bounce) * vn * r.nz;
        this.impact = Math.max(this.impact, -vn);
        // 撞到東西時車頭被帶偏一點
        this.h += clamp((r.nx * c2 - r.nz * s2) * o * 0.012 * -vn, -0.18, 0.18);
      }
      this.vx *= 0.992; this.vz *= 0.992;
    }

    // 高低差：斜坡側面太高就當成牆
    let g = world.groundAt(nx, nz, this.y);
    if (g - this.y > 0.5) {
      nx = this.x; nz = this.z;
      this.vx *= -0.3; this.vz *= -0.3;
      g = world.groundAt(nx, nz, this.y);
    }
    this.x = nx; this.z = nz;

    if (this.grounded && g >= this.y - 0.22) {
      this.vy = clamp((g - this.y) / Math.max(dt, 1e-4), -20, 14);
      this.y = g;
    } else {
      this.grounded = false;
      this.vy -= GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y <= g) {
        this.y = g;
        this.impact = Math.max(this.impact, -this.vy * 0.5);
        this.vy = 0;
        this.grounded = true;
      }
    }

    // 車身姿態
    const half = P.wheelbase / 2;
    let targetPitch;
    if (this.grounded) {
      const hf = world.groundAt(this.x + s2 * half, this.z + c2 * half, this.y);
      const hr = world.groundAt(this.x - s2 * half, this.z - c2 * half, this.y);
      targetPitch = -Math.atan2(hf - hr, P.wheelbase);
    } else {
      targetPitch = clamp(this.pitch + 0.5 * dt, -0.5, 0.22);
    }
    this.pitch = damp(this.pitch, targetPitch, this.grounded ? 14 : 3, dt);

    const lat = this.grounded ? vf * this.yawRate : 0;
    const targetRoll = this.kind === 'scooter'
      ? (this.occupied ? clamp(-Math.atan(lat / 9.8) * 0.95, -0.72, 0.72) : (Math.abs(vf) > 1 ? 0 : -0.19))
      : clamp(lat * 0.011, -0.075, 0.075);
    this.roll = damp(this.roll, targetRoll, this.kind === 'scooter' ? 9 : 6, dt);
    this.dive = damp(this.dive, clamp(this.accelG * P.diveK, -0.07, 0.06), 7, dt);

    this.wheelSpin += (vf / P.wheelR) * dt;
    this.sync(dt);
  }

  sync() {
    this.group.position.set(this.x, this.y, this.z);
    this.group.rotation.y = this.h;
    this.slope.rotation.x = this.pitch;
    this.body.rotation.z = this.roll;
    this.body.rotation.x = -this.dive;
    for (const w of this.spinners) w.rotation.x = this.wheelSpin;
    for (const p of this.steerPivots) p.rotation.y = this.steerAngle * (this.kind === 'scooter' ? 0.85 : 1);
    if (this.steerRing) this.steerRing.rotation.z = -this.steer * 1.6;
    if (this.stand) this.stand.visible = !this.occupied && Math.abs(this.vf) < 1;
  }

  get speedKmh() { return Math.abs(this.vf) * 3.6; }
}

// ============================================================
// Kapcai（underbone 小摩托）
// ============================================================
export function createScooter() {
  const v = new Vehicle('scooter', {
    label: '摩托車', mass: 110, wheelbase: 1.24, wheelR: 0.3,
    maxSpeed: 30, accel: 8.2, brake: 15, maxReverse: 2.2, reverseAccel: 4,
    roll: 0.35, drag: 0.0012, hbDecel: 5.5,
    grip: 9.5, gripDrift: 2.6, maxSteer: 0.62, latAcc: 9.5,
    steerRate: 3.6, steerReturn: 6.5, bounce: 0.25, diveK: 0.004,
    circles: [-0.5, 0.45], radius: 0.42,
    seatPos: [0, 0.93 - SIT_HIP, -0.3], exit: [[0.85, 0, -0.1], [-0.85, 0, -0.1], [0, 0, -1.5]],
    reach: 2.1, camDist: 5.6, camHeight: 1.25,
  });
  const red = mat(0xc9211e, { roughness: 0.45, metalness: 0.1 });
  const white = mat(0xf1efe9, { roughness: 0.5 });
  const dark = mat(0x1e2023, { roughness: 0.7 });
  const grey = mat(0x7a7f85, { roughness: 0.5, metalness: 0.5 });
  const cr = chrome();
  const B = v.body;

  function wheel() {
    const g = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.048, 8, 22), tireMat());
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    g.add(tire);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8), grey);
    hub.rotation.z = Math.PI / 2;
    g.add(hub);
    for (let i = 0; i < 3; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.47, 0.028), cr);
      spoke.rotation.x = (i * Math.PI) / 3;
      g.add(spoke);
    }
    return g;
  }

  // 後半車身
  const rear = wheel();
  rear.position.set(0, 0.3, -0.62);
  B.add(rear);
  v.spinners.push(rear);

  B.add(rod([0, 0.86, 0.42], [0, 0.5, -0.02], 0.075, red, 10)); // 主樑
  B.add(mesh(new THREE.BoxGeometry(0.21, 0.17, 0.5), red, 0, 0.5, -0.06));
  B.add(mesh(new THREE.BoxGeometry(0.25, 0.2, 0.3), grey, 0, 0.34, 0.04)); // 引擎
  B.add(rod([0, 0.37, 0.16], [0, 0.42, 0.36], 0.075, grey, 10));
  const tail = mesh(new THREE.BoxGeometry(0.27, 0.2, 0.72), red, 0, 0.64, -0.46);
  B.add(tail);
  const tip = mesh(new THREE.BoxGeometry(0.2, 0.13, 0.24), red, 0, 0.7, -0.88);
  tip.rotation.x = -0.22;
  B.add(tip);
  B.add(mesh(new THREE.BoxGeometry(0.15, 0.06, 0.04), mat(0xff3b30, { emissive: 0x8a0f0a }), 0, 0.72, -1.0, false));
  const seat = mesh(new THREE.CapsuleGeometry(0.115, 0.5, 4, 12), dark, 0, 0.79, -0.38);
  seat.rotation.x = Math.PI / 2;
  seat.scale.set(1.2, 1, 0.5);
  B.add(seat);
  B.add(mesh(new THREE.BoxGeometry(0.17, 0.02, 0.42), dark, 0, 0.61, -0.78)); // 後土除
  for (const s of [1, -1]) {
    B.add(rod([s * 0.115, 0.62, -0.5], [s * 0.095, 0.32, -0.62], 0.022, cr));
    B.add(rod([s * 0.085, 0.34, -0.1], [s * 0.085, 0.3, -0.62], 0.022, grey));
  }
  B.add(rod([-0.15, 0.3, 0.02], [-0.18, 0.37, -0.82], 0.048, cr, 10)); // 排氣管（右側）
  B.add(mesh(new THREE.BoxGeometry(0.02, 0.11, 0.5), dark, 0.11, 0.33, -0.36, false)); // 鏈條蓋
  B.add(rod([-0.25, 0.3, 0.03], [0.25, 0.3, 0.03], 0.016, dark));
  // 腿盾
  const shield = mesh(new THREE.BoxGeometry(0.4, 0.5, 0.05), white, 0, 0.64, 0.38);
  shield.rotation.x = -0.24;
  B.add(shield);
  for (const s of [1, -1]) {
    const wing = mesh(new THREE.BoxGeometry(0.05, 0.44, 0.17), white, s * 0.2, 0.62, 0.31);
    wing.rotation.x = -0.24;
    B.add(wing);
  }
  // 後車牌（機車牌是兩行）
  const plate = mesh(new THREE.PlaneGeometry(0.2, 0.125), mat(0xffffff, { map: plateTexture(['QAA', '8128']), roughness: 0.5 }), 0, 0.5, -1.02, false);
  plate.rotation.y = Math.PI;
  B.add(plate);
  // 側柱
  v.stand = rod([0.09, 0.3, -0.16], [0.26, 0.02, -0.2], 0.014, dark);
  B.add(v.stand);

  // 前叉、龍頭（會轉）
  const S = new THREE.Group();
  S.position.set(0, 0, 0.5);
  B.add(S);
  v.steerPivots.push(S);
  const front = wheel();
  front.position.set(0, 0.3, 0.12);
  S.add(front);
  v.spinners.push(front);
  for (const s of [1, -1]) S.add(rod([s * 0.075, 0.3, 0.12], [s * 0.075, 0.95, -0.05], 0.022, cr));
  // 前土除：把半圈圓環立起來，蓋在前輪上方
  const fenderGeo = new THREE.TorusGeometry(0.325, 0.05, 6, 14, Math.PI * 0.8);
  fenderGeo.rotateY(-Math.PI / 2);
  fenderGeo.rotateX(-0.31);
  const fender = new THREE.Mesh(fenderGeo, red);
  fender.position.set(0, 0.3, 0.12);
  fender.scale.x = 1.6;
  fender.castShadow = true;
  S.add(fender);
  S.add(mesh(new THREE.BoxGeometry(0.31, 0.17, 0.24), red, 0, 1.0, -0.01));
  S.add(mesh(new THREE.BoxGeometry(0.22, 0.03, 0.12), dark, 0, 1.095, -0.05, false)); // 儀表
  const lamp = mesh(new THREE.SphereGeometry(0.09, 14, 10), mat(0xfff6d8, { emissive: 0xb89a4a, roughness: 0.3 }), 0, 0.99, 0.11, false);
  lamp.scale.set(1.05, 0.9, 0.5);
  S.add(lamp);
  S.add(rod([-0.31, 1.05, -0.07], [0.31, 1.05, -0.07], 0.016, cr));
  for (const s of [1, -1]) {
    S.add(rod([s * 0.22, 1.05, -0.07], [s * 0.34, 1.05, -0.07], 0.024, dark));
    S.add(rod([s * 0.2, 1.05, -0.07], [s * 0.31, 1.27, -0.11], 0.008, dark));
    const mir = mesh(new THREE.SphereGeometry(0.06, 10, 8), dark, s * 0.31, 1.28, -0.11, false);
    mir.scale.set(1, 0.72, 0.25);
    S.add(mir);
  }
  // 前籃（raga）
  const basketGeo = new THREE.BoxGeometry(0.36, 0.22, 0.26);
  const basket = new THREE.Mesh(basketGeo, new THREE.MeshStandardMaterial({ color: 0x25272b, transparent: true, opacity: 0.42, roughness: 0.8, side: THREE.DoubleSide, depthWrite: false }));
  basket.position.set(0, 0.84, 0.3);
  basket.add(new THREE.LineSegments(new THREE.EdgesGeometry(basketGeo), new THREE.LineBasicMaterial({ color: 0x17181a })));
  S.add(basket);

  const spot = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  v.anchors = { handL: spot(S, 0.27, 1.07, -0.1), handR: spot(S, -0.27, 1.07, -0.1), footL: spot(B, 0.21, 0.41, 0.0), footR: spot(B, -0.21, 0.41, 0.0) };
  v.lean = 0.24; // 騎車時上半身往前傾
  v.seat.position.set(...v.P.seatPos);
  return v;
}

// ============================================================
// 汽車：車身在 cars.js，這裡把它組成可以開的車
// ============================================================
export { CAR_TYPES, parkedCarGeometry };

const PLATE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXY';
function randomPlate() {
  const L = () => PLATE_LETTERS[Math.floor(Math.random() * PLATE_LETTERS.length)];
  return `Q${Math.random() < 0.6 ? 'A' : 'K'}${L()} ${1000 + Math.floor(Math.random() * 8999)}${Math.random() < 0.5 ? ' ' + L() : ''}`;
}

export function createCar(color = 0x2460c8, type = 'hatch') {
  const { T, S, wheels } = buildCar(type, 2);
  const hw = T.W / 2 + 0.75, zc = (T.zF + T.zR) / 2;
  const v = new Vehicle('car', {
    label: T.label, mass: T.mass, wheelbase: T.wheelbase, wheelR: T.R,
    maxSpeed: T.maxSpeed, accel: T.accel, brake: 17, maxReverse: 9, reverseAccel: 6,
    roll: 0.3, drag: 0.0009, hbDecel: 7,
    grip: 8, gripDrift: 1.7, maxSteer: T.maxSteer || 0.6, latAcc: 11.5,
    steerRate: 3.0, steerReturn: 5.5, bounce: 0.2, diveK: 0.005,
    circles: T.circles, radius: T.radius,
    seatPos: [T.hip[0], T.hip[1] - SIT_HIP, T.hip[2]], exit: [[-hw, 0, zc], [hw, 0, zc], [0, 0, T.zR - 0.9]],
    reach: T.L / 2 + 1.1, camDist: T.cam[0], camHeight: T.cam[1],
  });
  v.type = type;
  const C = PART_COLORS;
  const decal = (c, o = {}) => mat(c, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, ...o });
  const paint = mat(color, { roughness: 0.28, metalness: 0.35 });
  const mats = {
    paint, handle: mat(C.handle, { roughness: 0.4, metalness: 0.5 }),
    glass: new THREE.MeshStandardMaterial({ color: 0x0e1820, roughness: 0.06, metalness: 0.5, transparent: true, opacity: 0.62, depthWrite: false, side: THREE.DoubleSide }),
    trim: mat(C.trim, { roughness: 0.8 }), trim2: decal(C.trim2, { roughness: 0.5, metalness: 0.4 }), seam: decal(C.seam), grille: decal(C.grille, { roughness: 0.6 }),
    head: decal(0xfdfbf0, { emissive: 0x8f8a78, roughness: 0.15, metalness: 0.3 }), tail: decal(0xd9231c, { emissive: 0x6a0c08, roughness: 0.25 }),
    amber: decal(C.amber, { emissive: 0x6a3a00, roughness: 0.3 }), white: decal(C.white, { roughness: 0.3 }),
    chrome: decal(0xd5dade, { roughness: 0.18, metalness: 0.9 }), plate: decal(C.plate), mirror: mat(C.mirror, { roughness: 0.1, metalness: 0.8 }),
    cabin: mat(C.cabin, { roughness: 0.9 }), seat: mat(C.seat, { roughness: 0.9 }),
    tire: tireMat(), rim: mat(0xc9ced3, { roughness: 0.3, metalness: 0.75 }), rimDark: mat(C.rimDark, { roughness: 0.6, metalness: 0.4 }),
  };
  for (const k of Object.keys(S.g)) {
    const geo = S.geometry(k);
    if (!geo) continue;
    const m = new THREE.Mesh(geo, mats[k]);
    m.castShadow = k === 'paint';
    m.receiveShadow = k === 'paint' || k === 'cabin';
    if (k === 'glass') m.renderOrder = 2;
    v.body.add(m);
  }
  // 真的有字的車牌
  const plateM = mat(0xffffff, { map: plateTexture([randomPlate()]), roughness: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
  const pf = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.11), plateM);
  pf.position.set(0, T.plateF, T.zF + 0.024);
  const pr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.11), plateM);
  pr.position.set(0, T.plateR, T.zR - 0.024);
  pr.rotation.y = Math.PI;
  v.body.add(pf, pr);
  // 方向盤，以及手腳要放的位置（左手、右手、左腳、右腳）
  const [sx, hy, sz] = T.hip, fy = T.bot(0) + 0.16;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.017, 6, 18), mats.trim);
  ring.position.set(sx, hy + 0.3, sz + 0.43);
  ring.rotation.x = -0.42;
  ring.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.03), mats.trim));
  const column = rod([sx, hy + 0.3, sz + 0.43], [sx, hy + 0.16, sz + 0.75], 0.03, mats.trim, 6);
  column.castShadow = false;
  v.body.add(ring, column);
  v.steerRing = ring;
  const spot = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  v.anchors = {
    handL: spot(ring, 0.16, 0.06, -0.02), handR: spot(ring, -0.16, 0.06, -0.02),
    footL: spot(v.body, sx + 0.12, fy + 0.1, sz + 0.68), footR: spot(v.body, sx - 0.1, fy + 0.1, sz + 0.72),
  };
  // 輪子（不跟著車身側傾）
  for (const w of wheels) {
    const out = Math.sign(w.x), tw = T.R > 0.36 ? 0.25 : 0.2;
    const WS = new Shell();
    addWheel(WS, { R: T.R }, (out * tw) / 2, 0, 2);
    const piv = new THREE.Group();
    piv.position.set(w.x - (out * tw) / 2, T.R, w.z);
    const g = new THREE.Group();
    for (const k of Object.keys(WS.g)) {
      const geo = WS.geometry(k);
      geo.translate(0, -T.R, 0);
      const m = new THREE.Mesh(geo, mats[k]);
      m.castShadow = k === 'tire';
      g.add(m);
    }
    piv.add(g);
    v.slope.add(piv);
    v.spinners.push(g);
    if (w.steer) v.steerPivots.push(piv);
  }
  v.seat.position.set(...v.P.seatPos);
  return v;
}
