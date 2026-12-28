// 車輛：物理和把車身組成可以開的車（摩托車在 scooter.js，汽車車身在 cars.js）。模型朝 +Z；右駕（駕駛在模型的 -X 側）
import { clamp, damp, mat, rod, plateTexture } from './util.js';
import { SIT_HIP } from './character.js';
import { CAR_TYPES, parkedCarGeometry, buildCar, addWheel, Shell, PART_COLORS, carModel, carGeometry, carMaterials, PLATES } from './cars.js';
const GRAVITY = 16;
const THREE = window.THREE;

const tireMat = () => mat(0x1b1c1f, { roughness: 0.95 });

// ============================================================
// 物理：街機式手感。速度拆成「前進」和「側滑」，抓地力負責把側滑吃掉
// ============================================================
export class Vehicle {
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
    this.liftF = 0; this.liftVF = 0; this.liftR = 0; this.liftVR = 0; // 壓到路緣石時前、後輪被頂起來的高度和速度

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

  place(x, z, h, y = 0) {
    this.x = x; this.z = z; this.h = h; this.y = y;
    this.vx = this.vy = this.vz = 0;
    this.steer = 0; this.yawRate = 0; this.pitch = 0; this.roll = 0;
    this.liftF = this.liftVF = this.liftR = this.liftVR = 0;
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

    // 高低差：斜坡側面太高就當成牆。rideAt：馬路邊那一階（15 公分）當成一小段斜坡，車身是慢慢被頂上去的
    const gAt = world.rideAt || world.groundAt;
    let g = gAt(nx, nz, this.y);
    if (g - this.y > 0.5) {
      nx = this.x; nz = this.z;
      this.vx *= -0.3; this.vz *= -0.3;
      g = gAt(nx, nz, this.y);
    }
    // 路緣石：前軸或後軸壓過去時車身被頂一下、掉一點速度（慢慢蹭過去會被擋得更明顯）
    if (world.kerbCross && this.grounded && this.y - (world.hAt ? world.hAt(this.x, this.z) : 0) < 0.5) {
      const hw = P.wheelbase / 2, sp = Math.hypot(this.vx, this.vz);
      if (sp > 0.05) for (const o of [hw, -hw]) {
        if (!world.kerbCross(this.x + s2 * o, this.z + c2 * o, nx + s2 * o, nz + c2 * o)) continue;
        const keep = sp < 1.6 ? 0.55 : this.kind === 'scooter' ? 0.86 : 0.9;
        this.vx *= keep; this.vz *= keep;
        const kick = clamp(3.6 + sp * 0.22, 3.6, 7);
        if (o > 0) this.liftVF += kick; else this.liftVR += kick;
        this.kerbHit = sp;
      }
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
      const hf = gAt(this.x + s2 * half, this.z + c2 * half, this.y);
      const hr = gAt(this.x - s2 * half, this.z - c2 * half, this.y);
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

    // 被路緣石頂起來的部分像彈簧一樣落回去
    this.liftVF += (-260 * this.liftF - 24 * this.liftVF) * dt; this.liftF = clamp(this.liftF + this.liftVF * dt, -0.03, 0.2);
    this.liftVR += (-260 * this.liftR - 24 * this.liftVR) * dt; this.liftR = clamp(this.liftR + this.liftVR * dt, -0.03, 0.2);

    this.wheelSpin += (vf / P.wheelR) * dt;
    this.sync(dt);
  }

  sync() {
    this.group.position.set(this.x, this.y + (this.liftF + this.liftR) / 2, this.z);
    this.group.rotation.y = this.h;
    this.slope.rotation.x = this.pitch - Math.atan2(this.liftF - this.liftR, this.P.wheelbase);
    this.body.rotation.z = this.roll;
    this.body.rotation.x = -this.dive;
    for (const w of this.spinners) w.rotation.x = this.wheelSpin;
    for (const p of this.steerPivots) p.rotation.y = this.steerAngle * (this.kind === 'scooter' ? 0.85 : 1);
    if (this.steerRing) this.steerRing.rotation.z = -this.steer * 1.6;
    if (this.stand) this.stand.visible = !this.occupied && Math.abs(this.vf) < 1;
  }

  get speedKmh() { return Math.abs(this.vf) * 3.6; }
}

// Kapcai（摩托車）的造型在 scooter.js
export { createScooter, parkedScooterGeometry, SCOOTER_COLORS } from './scooter.js';

// ============================================================
// 汽車：車身在 cars.js，這裡把它組成可以開的車
// ============================================================
export { CAR_TYPES, parkedCarGeometry };

const PLATE_LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXY';
function randomPlate() {
  const L = () => PLATE_LETTERS[Math.floor(Math.random() * PLATE_LETTERS.length)];
  return `Q${Math.random() < 0.6 ? 'A' : 'K'}${L()} ${1000 + Math.floor(Math.random() * 8999)}${Math.random() < 0.5 ? ' ' + L() : ''}`;
}

export function createCar(color = 0x2460c8, type = 'hatch', plate = Math.floor(Math.random() * PLATES)) {
  const made = carModel(type), { T, S, wheels } = made ? { T: CAR_TYPES[type] } : buildCar(type, 2);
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
  if (made) return assemble(v, T, color, plate);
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
  setAnchors(v, T, ring, fy);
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

// 手腳要放的位置（左手、右手、左腳、右腳）：手在方向盤上，跟著轉。人物坐姿是照這幾個點算的，換車身不要動
function setAnchors(v, T, ring, fy) {
  const [sx, , sz] = T.hip;
  const spot = (parent, x, y, z) => { const o = new THREE.Object3D(); o.position.set(x, y, z); parent.add(o); return o; };
  v.anchors = {
    handL: spot(ring, 0.16, 0.06, -0.02), handR: spot(ring, -0.16, 0.06, -0.02),
    footL: spot(v.body, sx + 0.12, fy + 0.1, sz + 0.68), footR: spot(v.body, sx - 0.1, fy + 0.1, sz + 0.72),
  };
}

// 用 Blender 工具做好的車款：車漆、其他、玻璃各一個網格，加四個輪子和方向盤
function assemble(v, T, color, plate) {
  const G = carGeometry(v.type), M = carMaterials(color, plate);
  const part = (geo, m, parent, cast) => { const o = new THREE.Mesh(geo, m); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
  part(G.paint, M.paint, v.body, true);
  part(G.rest, M.rest, v.body, true);
  part(G.glass, M.glass, v.body, false).renderOrder = 2;
  const [sx, hy, sz] = T.hip;
  const ring = part(G.steer, M.rest, v.body, false);
  ring.position.set(sx, hy + 0.3, sz + 0.43);
  ring.rotation.x = -0.42;
  const column = rod([sx, hy + 0.29, sz + 0.44], [sx, hy + 0.16, sz + 0.75], 0.035, mat(0x1b1c1f, { roughness: 0.9 }), 8);
  column.castShadow = false;
  v.body.add(column);
  v.steerRing = ring;
  setAnchors(v, T, ring, T.floor + 0.04);
  for (const [z, steer] of [[T.axF, true], [T.axR, false]]) for (const s of [1, -1]) {
    const piv = new THREE.Group(), g = new THREE.Group();
    piv.position.set(s * (T.track - T.tireW / 2), T.R, z);
    if (s < 0) part(G.wheel, M.rest, g, true).rotation.y = Math.PI; else part(G.wheel, M.rest, g, true);
    piv.add(g);
    v.slope.add(piv); // 輪子不跟著車身側傾
    v.spinners.push(g);
    if (steer) v.steerPivots.push(piv);
  }
  v.seat.position.set(...v.P.seatPos);
  return v;
}
