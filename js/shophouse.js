// 店屋臨街的那一面：五腳基（騎樓）、退進去的店面、樓上凹進去的窗、腰線、女兒牆、招牌、冷氣、水管、電線…
// 全部是便宜的方塊和平面，照位置分塊合併成幾個大網格：看不到的塊不畫，細小的東西遠了就收起來。
import { CELL, SHOPS, REAL0, shopForBay, shopUV, signUV, realSignUV, STYLES, FH, upperUV } from './facade.js';
import { PARTS, partUV } from './materials.js';
const THREE = window.THREE;

export const GH = 3.9;            // 一樓高度
const IN = 2.25, FL = 0.14;       // 騎樓深度、騎樓地面比路面高多少
const CEIL = 3.56, BEAM = 3.12;   // 騎樓天花板、正面大樑的底
const ventUV = (() => { const u = partUV(PARTS.VENT); return [u[0], u[1], u[2], u[1] + (u[3] - u[1]) * 0.25]; })();
const COLW = 0.46;                // 柱子寬

const C = (h) => new THREE.Color(h);
const scale = (c, k) => ({ r: c.r * k, g: c.g * k, b: c.b * k });
const WHITE = { r: 1, g: 1, b: 1 };
// 老街常見：白、米白佔大多數，夾雜粉彩和少數濃一點的顏色
const WALLS = ['#f1ece0', '#efe7d3', '#ece6d8', '#f3e3bd', '#e9d9b4', '#f0d2bd', '#d7e2cd', '#cfdfe3', '#efe9dd', '#e6c48e', '#a9cdc2', '#d9a088', '#e8cfcf', '#f2edd9', '#c3d3df'].map(C);
const SHUT = ['#2f5a48', '#33646b', '#5b3c28', '#6f8265', '#31495f', '#7d2f27', '#b9b39f', '#446b50', '#2b4a44'].map(C);
const TRIM = ['#f4f1e8', '#f4f1e8', '#efe6d0', '#c9d6cf', '#f6efe0'].map(C);
const ROLL = ['#d2cdbf', '#c9c3b4', '#d2c09a', '#9fb0a2', '#c9b496', '#a9b2b4'].map(C);
const AWN = ['#a62a20', '#24563a', '#28406b', '#c58a1c', '#7a2320', '#2d6f73'].map(C);
const DADO = ['#7a4a3a', '#4f6a63', '#8a8172', '#5c6670', '#93794f'].map(C);

// 合併用的容器。k 是四個角各自的明暗（烘進頂點色的遮蔽）
export class Soup {
  constructor() { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; }
  quad(a, b, c, d, uv, col, k, nrm) {
    if (!nrm) {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - a[0], vy = d[1] - a[1], vz = d[2] - a[2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z) || 1;
      nrm = [x / l, y / l, z / l];
    }
    const s = this.p.length / 3, q = uv || [0, 0, 1, 1];
    this.p.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2], d[0], d[1], d[2]);
    for (let j = 0; j < 4; j++) { const m = k ? k[j] : 1; this.n.push(nrm[0], nrm[1], nrm[2]); this.c.push(col.r * m, col.g * m, col.b * m); }
    this.u.push(q[0], q[1], q[2], q[1], q[2], q[3], q[0], q[3]);
    this.i.push(s, s + 1, s + 2, s, s + 2, s + 3);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3));
    g.setIndex(this.i);
    g.computeBoundingSphere();
    return g;
  }
}
// 地勢（第 22 版）：東西都是照「地面在 y = 0」蓋的，蓋完再整批抬到實際的地面高度。
// lift.begin() 之後從 Chunks 拿過的容器都會被記下來（連同當時已經有多少頂點）；lift.end(dy, feet) 把這段時間新加的頂點全部抬高 dy。
// feet > 0：原本貼地（y ≤ 0.001）的頂點另外往下伸 feet 公尺（柱腳、牆腳、台階的立面埋進斜坡裡，低的那一側才不會懸空）。
// 不是從 Chunks 拿的容器（world.js 的 wallB、roofB…）用 lift.touch(容器) 自己登記。
// 可以一層套一層：裡面那一層抬過的頂點，外面那一層結束時會再抬一次（等於位移相加）。
// 注意：容器要在 begin() 之後才拿（site.K()、core.get() 都是）；先拿好放在變數裡、之後才 begin() 的話，那個容器不會被記到。
export const lift = {
  stack: [],
  begin() { this.stack.push(new Map()); },
  touch(s) { for (const m of this.stack) if (!m.has(s)) m.set(s, s.p.length); return s; },
  end(dy = 0, feet = 0) {
    const m = this.stack.pop();
    if (dy || feet) for (const [s, from] of m) { const p = s.p; for (let k = from + 1; k < p.length; k += 3) p[k] = feet && p[k] <= 0.001 ? p[k] - feet + dy : p[k] + dy; }
  },
  // 包一段：蓋的時候當成平地，蓋完抬高 dy
  wrap(dy, feet, f) { if (!dy && !feet) return f(); this.begin(); try { return f(); } finally { this.end(dy, feet); } },
};
// 依位置分塊。key 是材質名，core 永遠畫，fine 只在附近畫
export class Chunks {
  constructor(size) { this.size = size; this.map = new Map(); }
  get(x, z, name) {
    const k = Math.floor(x / this.size) + ',' + Math.floor(z / this.size) + ',' + name;
    let s = this.map.get(k);
    if (!s) { this.map.set(k, (s = new Soup())); s.name = name; }
    if (lift.stack.length) lift.touch(s);
    return s;
  }
  flush(scene, mats, opt = {}) {
    const out = [];
    for (const s of this.map.values()) {
      if (!s.i.length) continue;
      const m = new THREE.Mesh(s.build(), mats[s.name]); m.name = s.name;
      m.castShadow = !(opt.noShadow || []).includes(s.name);
      m.receiveShadow = true;
      m.matrixAutoUpdate = false;
      scene.add(m); out.push(m);
    }
    return out;
  }
}
// 局部座標：x 沿牆往右（從外面看）、y 向上、z 往外
export class Frame {
  constructor(ax, az, tx, tz, nx, nz) { Object.assign(this, { ax, az, tx, tz, nx, nz }); }
  p(x, y, z) { return [this.ax + this.tx * x + this.nx * z, y, this.az + this.tz * x + this.nz * z]; }
  // 面朝外的矩形
  face(B, x0, x1, y0, y1, z, uv, col, k) { B.quad(this.p(x0, y0, z), this.p(x1, y0, z), this.p(x1, y1, z), this.p(x0, y1, z), uv, col, k); }
  // 長方塊。f 是要畫的面：f 前 b 後 l 左 r 右 t 上 d 下；m 是貼圖一張幾公尺（0 = 整張貼上去）
  box(B, x0, x1, y0, y1, z0, z1, col, f = 'flrtd', m = 3, kk = 1, uv = null) {
    const P = (x, y, z) => this.p(x, y, z), U = (a, b, c, d) => uv || (m ? [a / m, b / m, c / m, d / m] : null), o = m ? (this.ax + this.az) % 3 : 0;
    const K = (v) => [v * kk, v * kk, v * kk, v * kk];
    if (f.includes('f')) B.quad(P(x0, y0, z1), P(x1, y0, z1), P(x1, y1, z1), P(x0, y1, z1), U(x0 + o, y0, x1 + o, y1), col, K(1));
    if (f.includes('b')) B.quad(P(x1, y0, z0), P(x0, y0, z0), P(x0, y1, z0), P(x1, y1, z0), U(x0 + o, y0, x1 + o, y1), col, K(0.62));
    if (f.includes('l')) B.quad(P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0), U(z0, y0, z1, y1), col, K(0.9));
    if (f.includes('r')) B.quad(P(x1, y0, z1), P(x1, y0, z0), P(x1, y1, z0), P(x1, y1, z1), U(z0, y0, z1, y1), col, K(0.9));
    if (f.includes('t')) B.quad(P(x0, y1, z1), P(x1, y1, z1), P(x1, y1, z0), P(x0, y1, z0), U(x0 + o, z0, x1 + o, z1), col, K(1));
    if (f.includes('d')) B.quad(P(x0, y0, z0), P(x1, y0, z0), P(x1, y0, z1), P(x0, y0, z1), U(x0 + o, z0, x1 + o, z1), col, K(0.55));
  }
}

const mixh = (n) => { let h = (n | 0) + 0x9e3779b9; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };

// 多邊形往內縮，但每一邊縮的距離不一樣（只有臨街的邊縮）。回傳每一邊新的起點、終點
function insetEdges(poly, d) {
  const n = poly.length, dir = [], nin = [], E = [];
  for (let i = 0; i < n; i++) {
    const a = poly[i], b = poly[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-6;
    dir.push([(b[0] - a[0]) / l, (b[1] - a[1]) / l]);
    nin.push([-(b[1] - a[1]) / l, (b[0] - a[0]) / l]);
    E.push({ s: a, e: b });
  }
  for (let i = 0; i < n; i++) { // 頂點 i 在邊 j=i-1 和邊 i 之間
    const j = (i + n - 1) % n, p = poly[i], u = dir[j], v = dir[i];
    if (!d[i] && !d[j]) continue;
    const pj = [p[0] + nin[j][0] * d[j], p[1] + nin[j][1] * d[j]], pi = [p[0] + nin[i][0] * d[i], p[1] + nin[i][1] * d[i]];
    const cr = u[0] * v[1] - u[1] * v[0];
    if (Math.abs(cr) < 0.18) {
      if (d[i] === d[j]) { const m = [(pi[0] + pj[0]) / 2, (pi[1] + pj[1]) / 2]; E[j].e = m; E[i].s = m; } else { E[j].e = pj; E[i].s = pi; }
    } else {
      const t = ((pi[0] - pj[0]) * v[1] - (pi[1] - pj[1]) * v[0]) / cr, q = [pj[0] + u[0] * t, pj[1] + u[1] * t];
      E[j].e = q; E[i].s = q;
    }
  }
  return { E, dir, nin };
}

export function createShophouses(world, api) {
  const { isParty, inPoly, realBy = new Map() } = api;
  let inner = null; // 目前這棟樓縮進去之後的平面
  // 店裡的空間可以做多深：不能戳出後牆、側牆，也不能跟隔壁那條街（轉角）、背後那條街的店裡疊在一起——疊到的話，站在這一間會看到那一間側牆的背面（透明的）。
  // 轉角兩間：前一條街的最後一間做深的，下一條街的第一間只做 30 公分（剛好躲在它的側牆外面）
  let roomDp = 1.9;
  const roomDepth = (R, street, d, i, j, gp, gw) => {
    const n = street.length, u = R.dir[i], v = R.nin[i], pv = (i + n - 1) % n, at = (x, z) => [gp[0] + u[0] * x + v[0] * z, gp[1] + u[1] * x + v[1] * z];
    if (j === 0 && street[pv] && d[pv] && R.dir[pv][0] * u[1] - R.dir[pv][1] * u[0] > 0.3) return 0.3;
    const far = (p, k) => { const a = R.E[k].s, b = R.E[k].e, ex = b[0] - a[0], ey = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ex + (p[1] - a[1]) * ey) / (ex * ex + ey * ey || 1))); return Math.hypot(p[0] - a[0] - ex * t, p[1] - a[1] - ey * t); };
    for (const dp of [1.9, 1.2]) {
      const ok = [0.32, gw / 2, gw - 0.32].every((x) => { const p = at(x, dp), q = at(x, dp + 0.3); return inPoly(inner, p[0], p[1]) && inPoly(inner, q[0], q[1]) && street.every((st, k) => !st || k === i || !d[k] || far(p, k) > (R.dir[k][0] * u[0] + R.dir[k][1] * u[1] < -0.5 ? dp + 0.1 : 0.31)); });
      if (ok) return dp;
    }
    return 0.3;
  };
  const core = new Chunks(180), fine = new Chunks(70);
  let arc = new Map(), arcList = []; const AG = 8; // 騎樓地面的格子索引
  const bays = [];               // 給街道家具用
  const stats = { bays: 0, arcade: 0, real: 0, realUp: 0, realLost: 0 };

  // 騎樓、門廊的地板高度（不在騎樓裡回傳 undefined）。斜坡上每一間的地板各自一個高度（q.y）
  world.arcadeY = (x, z) => {
    const l = arc.get(Math.floor(x / AG) * 4096 + Math.floor(z / AG));
    if (l) for (const q of l) if (inPoly(q, x, z)) return q.y;
    return undefined;
  };
  world.arcadeAt = (x, z) => world.arcadeY(x, z) !== undefined;
  world.addArcade = (q, y = FL) => addArcade(q, y); // 地標的迴廊、門廊也用這個（地板比路面高 14 公分、人走得上去）
  function addArcade(q, y = FL) {
    q.y = y; arcList.push(q);
    const xs = q.map((p) => p[0]), zs = q.map((p) => p[1]);
    for (let cx = Math.floor(Math.min(...xs) / AG); cx <= Math.floor(Math.max(...xs) / AG); cx++) for (let cz = Math.floor(Math.min(...zs) / AG); cz <= Math.floor(Math.max(...zs) / AG); cz++) {
      const k = cx * 4096 + cz;
      if (!arc.has(k)) arc.set(k, []);
      arc.get(k).push(q);
    }
  }

  // ---------- 樓上一層一個開間 ----------
  function upper(F, w, y, u, id, last, first) {
    const cx = F.ax + F.tx * w / 2, cz = F.az + F.tz * w / 2, K = (n) => core.get(cx, cz, n), N = (n) => fine.get(cx, cz, n);
    const st = STYLES[u.style], uv = upperUV(u.style, mixh(id * 5 + y * 10) & 1), W = K('upper');
    const U = (x0, y0, x1, y1) => [uv[0] + (uv[2] - uv[0]) * x0 / w, uv[1] + (uv[3] - uv[1]) * y0 / FH, uv[0] + (uv[2] - uv[0]) * x1 / w, uv[1] + (uv[3] - uv[1]) * y1 / FH];
    const wall = (x0, x1, y0, y1) => F.face(W, x0, x1, y + y0, y + y1, 0, U(x0, y0, x1, y1), u.wall);
    const D = 0.17, sc = u.shut, L = K('parts'), T = N('trim'), Lf = N('parts');
    wall(0, w, 0, st.y0);
    let px = 0;
    st.win.forEach(([a, b], k) => {
      const x0 = a * w, x1 = b * w, yA = y + st.y0, yB = y + st.y1, h = mixh(id * 31 + k * 7 + Math.round(y * 10)), ws = scale(u.wall, 0.8);
      wall(px, x0, st.y0, st.y1);
      px = x1;
      // 窗洞側面
      const P = (x, yy, z) => F.p(x, yy, z), uu = U(0.02, 0.1, 0.2, 0.4);
      W.quad(P(x0, yA, 0), P(x0, yA, -D), P(x0, yB, -D), P(x0, yB, 0), uu, ws);
      W.quad(P(x1, yA, -D), P(x1, yA, 0), P(x1, yB, 0), P(x1, yB, -D), uu, ws);
      W.quad(P(x0, yA, 0), P(x1, yA, 0), P(x1, yA, -D), P(x0, yA, -D), uu, u.wall);
      let top = st.y1;
      if (st.arch) {
        // 圓拱窗楣：牆面沿著拱切開，拱裡面是扇形氣窗
        const n = 6, ac = (x0 + x1) / 2, ar = (x1 - x0) / 2, at = (i) => { const t = Math.PI * (1 - i / n); return [ac + Math.cos(t) * ar, st.y1 + Math.sin(t) * st.arch]; };
        for (let i = 0; i < n; i++) {
          const [xa, ya] = at(i), [xb, yb] = at(i + 1), q0 = U(xa, ya, xb, FH);
          const s0 = W.p.length / 3;
          W.quad(P(xa, y + ya, 0), P(xb, y + yb, 0), P(xb, y + FH, 0), P(xa, y + FH, 0), q0, u.wall);
          W.u[(s0 + 1) * 2 + 1] = U(0, yb, 0, 0)[1];
          W.quad(P(xa, y + ya, 0), P(xa, y + ya, -D), P(xb, y + yb, -D), P(xb, y + yb, 0), uu, scale(u.wall, 0.5));
          // 拱邊的線腳
          const o = 1.13, xa2 = ac + (xa - ac) * o, xb2 = ac + (xb - ac) * o, ya2 = st.y1 + (ya - st.y1) * o * 1.06, yb2 = st.y1 + (yb - st.y1) * o * 1.06;
          T.quad(P(xa, y + ya, 0.07), P(xb, y + yb, 0.07), P(xb2, y + yb2, 0.07), P(xa2, y + ya2, 0.07), [0, 0, 0.1, 0.1], u.trim);
          T.quad(P(xa2, y + ya2, 0.07), P(xb2, y + yb2, 0.07), P(xb2, y + yb2, 0), P(xa2, y + ya2, 0), [0, 0, 0.1, 0.1], u.trim);
        }
        F.face(L, x0, x1, yB, yB + st.arch, -D, partUV(PARTS.GLASS), WHITE, [0.7, 0.7, 0.4, 0.4]);
        top = st.y1 + st.arch;
      } else {
        W.quad(P(x0, yB, -D), P(x1, yB, -D), P(x1, yB, 0), P(x0, yB, 0), uu, scale(u.wall, 0.45));
        wall(x0, x1, st.y1, FH);
      }
      // 窗扇
      const nl = st.leaves || 2, lw = (x1 - x0) / nl, lu = partUV(PARTS.LOUVRE);
      if (st.alu) {
        F.face(L, x0, x1, yA, yB, -D + 0.02, partUV(PARTS.ALU), WHITE, [1, 1, 0.6, 0.6]);
        if (h % 100 < 60) { // 鐵窗花往外凸一格
          const z = 0.3, cg = N('partsA'), cu = partUV(PARTS.CAGE), cc = h & 8 ? WHITE : scale(C('#6d8f86'), 1);
          for (let i = 0; i < 3; i++) F.face(cg, x0 + (x1 - x0) * i / 3, x0 + (x1 - x0) * (i + 1) / 3, yA - 0.05, yB, z, cu, cc);
          cg.quad(P(x0, yA - 0.05, 0), P(x0, yA - 0.05, z), P(x0, yB, z), P(x0, yB, 0), [cu[0], cu[1], cu[0] + 0.1, cu[3]], cc);
          cg.quad(P(x1, yA - 0.05, z), P(x1, yA - 0.05, 0), P(x1, yB, 0), P(x1, yB, z), [cu[0], cu[1], cu[0] + 0.1, cu[3]], cc);
          F.box(T, x0, x1, yA - 0.1, yA - 0.05, 0, z, C('#8b8f8c'), 'ftd', 3);
        }
        // 遮雨的小鐵皮
        T.quad(P(x0 - 0.12, yB + 0.1, 0.55), P(x1 + 0.12, yB + 0.1, 0.55), P(x1 + 0.12, yB + 0.32, 0), P(x0 - 0.12, yB + 0.32, 0), [0, 0, 1, 0.2], u.tin);
        T.quad(P(x0 - 0.12, yB + 0.32, 0), P(x1 + 0.12, yB + 0.32, 0), P(x1 + 0.12, yB + 0.1, 0.55), P(x0 - 0.12, yB + 0.1, 0.55), [0, 0, 1, 0.2], scale(u.tin, 0.4));
      } else {
        for (let i = 0; i < nl; i++) {
          const a0 = x0 + lw * i, a1 = a0 + lw, pair = i >> 1, open = ((h >>> (pair * 3)) & 7) < (st.leaves ? 3 : 2), kk = [1, 1, 0.62, 0.62];
          if (!open) { F.face(L, a0, a1, yA, yB, -D + 0.05, lu, scale(sc, 0.92 + ((h >>> (i + 6)) & 3) * 0.05), kk); continue; }
          F.face(L, a0, a1, yA, yB, -D, partUV(PARTS.GLASS), WHITE, [1, 1, 0.5, 0.5]);
          // 打開的窗扇：以窗邊為軸往外轉
          const left = i % 2 === 0, hx = left ? a0 : a1, ang = st.leaves ? 1.45 + ((h >>> 9) % 5) * 0.09 : 1.8 + ((h >>> (i * 2 + 9)) % 7) * 0.17;
          const ex = hx + (left ? 1 : -1) * Math.cos(ang) * lw, ez = Math.sin(ang) * lw;
          const A = P(hx, yA, 0.01), B = P(ex, yA, ez), t = yB - yA, up = (q) => [q[0], q[1] + t, q[2]];
          Lf.quad(A, B, up(B), up(A), lu, scale(sc, 0.95)); Lf.quad(B, A, up(A), up(B), lu, scale(sc, 0.8));
        }
      }
      F.box(T, x0 - 0.09, x1 + 0.09, yA - 0.11, yA, 0, 0.15, u.trim, 'flrtd');
      if (!st.arch && !st.alu) { F.box(T, x0 - 0.09, x1 + 0.09, yB + 0.02, yB + 0.13, 0, 0.13, u.trim, 'flrtd'); F.box(T, x0 - 0.15, x1 + 0.15, yB + 0.13, yB + 0.19, 0, 0.2, u.trim, 'flrtd'); }
      if (st.leaves) F.box(T, x0, x1, yA - 0.62, yA - 0.2, 0, 0.035, scale(u.trim, 0.96), 'flrtd');
    });
    wall(px, w, st.y0, st.y1);
    // 窗與窗之間（上方）的牆
    let qx = 0;
    for (const [a, b] of st.win) { wall(qx, a * w, st.y1, FH); qx = b * w; }
    wall(qx, w, st.y1, FH);
    // 壁柱
    const Tc = K('trim');
    F.box(Tc, 0, 0.17, y, y + FH - 0.16, 0, 0.08, u.pil, 'fr'); F.box(Tc, w - 0.17, w, y, y + FH - 0.16, 0, 0.08, u.pil, 'fl');
    // 腰線 / 簷口
    if (last) { F.box(Tc, 0, w, y + FH - 0.34, y + FH - 0.2, 0, 0.13, u.trim, 'ftd'); F.box(Tc, 0, w, y + FH - 0.2, y + FH, 0, 0.24, u.trim, 'flrtd'); }
    else F.box(Tc, 0, w, y + FH - 0.13, y + FH + 0.05, 0, 0.17, u.trim, 'flrtd');
  }

  // ---------- 女兒牆 ----------
  function parapet(F, w, H, u, id) {
    const cx = F.ax + F.tx * w / 2, cz = F.az + F.tz * w / 2, B = core.get(cx, cz, 'trim'), kind = u.par;
    const h = 0.72;
    F.box(B, 0, w, H, H + h, -0.22, 0.02, u.wall, 'fbt');
    F.box(B, 0, w, H + h, H + h + 0.12, -0.28, 0.1, u.trim, 'fblrtd');
    for (const x of [0, w - 0.34]) { F.box(B, x, x + 0.34, H, H + h + 0.34, -0.28, 0.08, u.trim, 'fblrt'); }
    if (kind === 1) { // 中間一塊高起來的山牆
      const a = w * 0.3, b = w * 0.7, t = H + h + 0.12;
      F.box(B, a, b, t, t + 0.55, -0.2, 0.05, u.wall, 'fblr');
      const P = (x, y, z) => F.p(x, y, z), m = w / 2;
      B.quad(P(a - 0.1, t + 0.55, 0.12), P(m, t + 0.55, 0.12), P(m, t + 1.05, 0.12), P(a - 0.1, t + 0.6, 0.12), null, u.trim);
      B.quad(P(m, t + 0.55, 0.12), P(b + 0.1, t + 0.55, 0.12), P(b + 0.1, t + 0.6, 0.12), P(m, t + 1.05, 0.12), null, u.trim);
      B.quad(P(m, t + 0.55, -0.22), P(a - 0.1, t + 0.55, -0.22), P(a - 0.1, t + 0.6, -0.22), P(m, t + 1.05, -0.22), null, u.trim);
      B.quad(P(b + 0.1, t + 0.55, -0.22), P(m, t + 0.55, -0.22), P(m, t + 1.05, -0.22), P(b + 0.1, t + 0.6, -0.22), null, u.trim);
      B.quad(P(a - 0.1, t + 0.6, 0.12), P(m, t + 1.05, 0.12), P(m, t + 1.05, -0.22), P(a - 0.1, t + 0.6, -0.22), null, u.trim);
      B.quad(P(m, t + 1.05, 0.12), P(b + 0.1, t + 0.6, 0.12), P(b + 0.1, t + 0.6, -0.22), P(m, t + 1.05, -0.22), null, u.trim);
      F.box(B, w * 0.42, w * 0.58, t + 0.1, t + 0.44, 0.05, 0.09, u.shut, 'flrt');
    } else if (kind === 2) { // 欄杆式：一排小柱
      const T = fine.get(cx, cz, 'trim');
      for (let i = 1; i < 9; i++) { const x = 0.34 + (w - 0.68) * i / 9; F.box(T, x - 0.07, x + 0.07, H + 0.12, H + h - 0.08, 0.02, 0.07, u.trim, 'flr'); }
    }
  }

  // ---------- 一樓：騎樓 ----------
  // F：柱線（外牆線）；G：退進去的店面線；q：地面四角（世界 x,z）
  // shop：這一間開什麼店（SHOPS 的編號；≥ REAL0 是地圖上真的有名字的店）。up：樓上另一家（旅館、公司…）的編號，沒有就是 -1
  function ground(F, w, G, gw, u, shop, id, up = -1, base = 0) {
    const real = shop >= REAL0, look = real ? SHOPS[shop][5] : shop;   // 店裡的樣子、鐵門…照十六種裡的哪一種
    const SG = (i) => (i >= REAL0 ? K('rsign') : K('sign')), SU = (i, vert) => (i >= REAL0 ? realSignUV(i - REAL0) : signUV(i, vert));
    const cx = F.ax + F.tx * w / 2, cz = F.az + F.tz * w / 2, K = (n) => core.get(cx, cz, n), N = (n) => fine.get(cx, cz, n);
    const T = K('trim'), PL = K('plaster'), h = mixh(id * 977 + 5), P = (x, y, z) => F.p(x, y, z), Q = (x, y, z) => G.p(x, y, z);
    // 正面大樑（外、底、內）
    F.box(PL, 0, w, BEAM, GH - 0.13, -0.32, 0, u.wall, 'fbd' + (u.ends || '')); // ends：一排的頭尾，樑的斷面露在外面
    F.box(T, 0, w, GH - 0.13, GH + 0.05, 0, 0.17, u.trim, 'flrtd');
    // 天花板和地面（跟著內外兩條線走，轉角才會密合）
    const a0 = P(0, CEIL, 0), a1 = P(w, CEIL, 0), b0 = Q(0, CEIL, 0), b1 = Q(gw, CEIL, 0);
    PL.quad(b0, b1, a1, a0, [0, 0, w / 3, IN / 3], C('#d8d2c4'), [0.36, 0.36, 0.62, 0.62]);
    const f0 = P(0, FL, 0.1), f1 = P(w, FL, 0.1), g0 = Q(0, FL, 0), g1 = Q(gw, FL, 0), m = 2.4;
    const o = (F.ax * F.tx + F.az * F.tz) / m;
    K('floor').quad(f0, f1, g1, g0, [o, 0, o + w / m, IN / m], u.floor, [1, 1, 0.56, 0.56]);
    F.face(K('kerb'), 0, w, 0, FL, 0.1, [0, 0, w / 2, 0.5], C('#d8d3c6'), [0.6, 0.6, 1, 1]);
    // 店面牆：左右牆墩、門楣
    const px = 0.34, top = 2.86, dk = [0.62, 0.62, 0.5, 0.5], dd = [0.5, 0.5, 0.62, 0.62], back = u.back;
    const pier = (x0, x1) => { G.face(PL, x0, x1, FL, 1.2, 0, [x0 / 3, 0, x1 / 3, 0.35], u.dado, dd); G.face(PL, x0, x1, 1.2, top, 0, [x0 / 3, 0.35, x1 / 3, 0.95], back, dk); };
    pier(0, px); pier(gw - px, gw);
    G.face(PL, 0, gw, top, CEIL, 0, [0, 0.95, gw / 3, 1.2], back, [0.5, 0.5, 0.3, 0.3]);
    const closed = !real && (shop === 14 || h % 100 < 13), gate = !closed && (look === 15 || (h >>> 7) % 100 < (real ? 5 : 10)), x0 = px, x1 = gw - px, ow = x1 - x0;
    if (closed) {
      const s = (h >>> 5) & 1, sv = K('shutter');
      G.face(sv, x0, x1, FL, top, -0.1, [s * 0.5 + 0.004, 0, s * 0.5 + 0.496, 1], u.roll, [0.92, 0.92, 0.6, 0.6]);
      G.box(T, x0, x1, top - 0.3, top, -0.08, 0.1, scale(u.roll, 0.8), 'fd', 3, 0.7);
    } else {
      // 往裡面真的有一個空間：後牆是貨架，左右、天花板是暗的
      const dp = roomDp, uvs = shopUV(look), dark = C('#8a7c68'), R = K('shop');
      const mid = [0, 0, dp / 3, 0.9], k1 = [0.9, 0.5, 0.35, 0.6];
      G.face(R, x0, x1, FL, top, -dp, uvs, WHITE);
      PL.quad(Q(x0, FL, 0), Q(x0, FL, -dp), Q(x0, top, -dp), Q(x0, top, 0), mid, dark, k1);
      PL.quad(Q(x1, FL, -dp), Q(x1, FL, 0), Q(x1, top, 0), Q(x1, top, -dp), mid, dark, [0.5, 0.9, 0.6, 0.35]);
      PL.quad(Q(x0, top, -dp), Q(x1, top, -dp), Q(x1, top, 0), Q(x0, top, 0), mid, dark, [0.5, 0.5, 0.2, 0.2]);
      K('floor').quad(Q(x0, FL, 0), Q(x1, FL, 0), Q(x1, FL, -dp), Q(x0, FL, -dp), [0, 0, ow / m, dp / m], u.floor, [0.55, 0.55, 0.3, 0.3]);
      if (gate) for (let i = 0; i < 3; i++) G.face(K('partsA'), x0 + ow * i / 3, x0 + ow * (i + 1) / 3, FL, top, -0.06, partUV(PARTS.GATE), C('#b9b2a4'), [0.8, 0.8, 0.55, 0.55]);
      else {
        // 兩側收起來的木摺門、門框、門檻上的氣窗
        const L = K('parts'), lu = partUV(PARTS.LOUVRE), dc = u.shut;
        for (const [hx, s] of [[x0, 1], [x1, -1]]) for (let k = 0; k < 2; k++) {
          const xa = hx + s * 0.05 * k, xb = hx + s * (0.32 + 0.3 * k), za = -0.02 + k * 0.3, zb = 0.32 + k * 0.05, A = Q(xa, FL, za), B = Q(xb, FL, zb), up = (q) => [q[0], 2.5, q[2]];
          if (k === 0 || (h >>> 9) & 1) { L.quad(A, B, up(B), up(A), lu, dc, dd); L.quad(B, A, up(A), up(B), lu, dc, [0.5, 0.5, 0.4, 0.4]); }
        }
        G.box(N('trim'), x0, x1, 2.5, 2.58, -0.06, 0.05, u.shut, 'fd', 3, 0.6);
        for (let i = 0; i < 5; i++) G.face(N('parts'), x0 + ow * i / 5, x0 + ow * (i + 1) / 5, 2.58, top, -0.03, ventUV, back, [0.6, 0.6, 0.45, 0.45]);
        // 櫃台、貨堆擺在門口，讓店裡有前後
        const pr = N('parts'), cw = ow * (0.32 + ((h >>> 11) % 4) * 0.07), cs = (h >>> 13) & 1 ? x0 + 0.12 : x1 - 0.12 - cw;
        if (dp > 1) G.box(pr, cs, cs + cw, FL, 1.02, -1.25, -0.75, C(['#ffffff', '#d9cdb8', '#b9c2b4', '#e0b89a'][(h >>> 15) & 3]), 'flrt', 0, 0.62, partUV(PARTS.PANEL));
      }
      G.box(T, x0 - 0.07, x0, FL, top + 0.07, 0, 0.05, u.trim, 'flr', 3, 0.55); G.box(T, x1, x1 + 0.07, FL, top + 0.07, 0, 0.05, u.trim, 'flr', 3, 0.55);
      G.box(T, x0 - 0.07, x1 + 0.07, top, top + 0.09, 0, 0.06, u.trim, 'ftd', 3, 0.5);
    }
    // 店面上方的小橫匾（走在騎樓裡看得到）
    if ((h >>> 17) % 100 < (real ? 60 : 45) && gw > 3.4) { const a = gw * 0.24, b = gw * 0.76; G.box(SG(shop), a, b, 2.96, 3.38, 0.02, 0.09, WHITE, 'f', 0, 0.62, SU(shop, false)); }
    // 騎樓裡掛的小直招（跟街道垂直）
    if ((h >>> 21) % 100 < 34) {
      const hang = real ? shop : (shop + 14) % 14, x = w * 0.5, S = SG(hang), su = SU(hang, false), y0 = 2.5, y1 = 2.88, z0 = -1.75, z1 = -0.55;
      S.quad(P(x + 0.04, y0, z1), P(x + 0.04, y0, z0), P(x + 0.04, y1, z0), P(x + 0.04, y1, z1), su, WHITE, [0.75, 0.7, 0.55, 0.6]);
      S.quad(P(x - 0.04, y0, z0), P(x - 0.04, y0, z1), P(x - 0.04, y1, z1), P(x - 0.04, y1, z0), su, WHITE, [0.7, 0.75, 0.6, 0.55]);
      const pr = N('prop'); for (const z of [z0 + 0.1, z1 - 0.1]) F.box(pr, x - 0.012, x + 0.012, y1, CEIL, z - 0.012, z + 0.012, C('#55504a'), 'fblr', 0);
    }
    // 日光燈
    if ((h >>> 3) % 100 < 60) { F.box(N('light'), w / 2 - 0.6, w / 2 + 0.6, CEIL - 0.09, CEIL - 0.045, -1.25, -1.19, WHITE, 'fblrd', 0); F.box(N('prop'), w / 2 - 0.66, w / 2 + 0.66, CEIL - 0.045, CEIL, -1.29, -1.15, C('#cfcdc4'), 'fblr', 0, 0.6); }
    // 招牌：掛在大樑上的盒子
    if (closed ? h % 3 : true) {
      const tall = 0.62 + ((h >>> 19) % 3) * 0.05, wd = 0.86 - ((h >>> 23) % 4) * 0.05, a = w * (1 - wd) / 2, S = SG(shop), su = SU(shop, false), y0 = BEAM + 0.05, z = 0.13;
      F.box(S, a, w - a, y0, y0 + tall, 0.02, z, WHITE, 'f', 0, 1, su);
      const ec = C(SHOPS[shop][2]);
      F.box(T, a - 0.05, w - a + 0.05, y0 - 0.05, y0, 0, z + 0.035, scale(ec, 0.6), 'flrtd'); F.box(T, a - 0.05, w - a + 0.05, y0 + tall, y0 + tall + 0.05, 0, z + 0.035, scale(ec, 0.6), 'flrtd');
      F.box(T, a - 0.05, a, y0, y0 + tall, 0, z + 0.035, scale(ec, 0.6), 'flr'); F.box(T, w - a, w - a + 0.05, y0, y0 + tall, 0, z + 0.035, scale(ec, 0.6), 'flr');
    }
    // 直招牌：鐵架伸出去。樓上另有一家（旅館、公司…）的話掛的是它的名字
    const vs = up >= 0 ? up : shop;
    if (up >= 0 || ((h >>> 2) % 100 < 44 && (real || shop < 14))) {
      const x = w * (0.02 + ((h >>> 6) & 1) * 0.96), y0 = 4.35 + ((h >>> 9) % 4) * 0.14, z0 = 0.3, ec = scale(C(SHOPS[vs][2]), 0.6), pr = N('prop'), ir = C('#4a4641');
      if (vs >= REAL0) {
        // 真店名是橫寫的：整塊轉九十度（從上往下讀），做成窄窄一條的直招牌
        const S = K('rsign'), su = realSignUV(vs - REAL0), hh = 2.2, z1 = z0 + hh / 6.56, t = 0.07, y1 = y0 + hh;
        S.quad(P(x + t, y1, z1), P(x + t, y0, z1), P(x + t, y0, z0), P(x + t, y1, z0), su, WHITE);
        S.quad(P(x - t, y1, z0), P(x - t, y0, z0), P(x - t, y0, z1), P(x - t, y1, z1), su, WHITE);
        F.box(T, x - t, x + t, y0, y1, z0, z1, ec, 'fbtd'); F.box(T, x - t - 0.015, x + t + 0.015, y0 - 0.04, y0, z0 - 0.02, z1 + 0.02, ec, 'fblrd'); F.box(T, x - t - 0.015, x + t + 0.015, y1, y1 + 0.04, z0 - 0.02, z1 + 0.02, ec, 'fblrt');
        for (const y of [y0 + 0.2, y1 - 0.25]) F.box(pr, x - 0.02, x + 0.02, y, y + 0.04, 0, z0 + 0.02, ir, 'lrtd', 0);
      } else {
        const S = K('sign'), su = signUV(vs, true), hh = 1.9, z1 = 0.94;
        S.quad(P(x + 0.07, y0, z1), P(x + 0.07, y0, z0), P(x + 0.07, y0 + hh, z0), P(x + 0.07, y0 + hh, z1), su, WHITE);
        S.quad(P(x - 0.07, y0, z0), P(x - 0.07, y0, z1), P(x - 0.07, y0 + hh, z1), P(x - 0.07, y0 + hh, z0), su, WHITE);
        F.box(T, x - 0.07, x + 0.07, y0, y0 + hh, z0, z1, ec, 'fbtd'); F.box(T, x - 0.085, x + 0.085, y0 - 0.04, y0, z0 - 0.02, z1 + 0.02, ec, 'fblrd'); F.box(T, x - 0.085, x + 0.085, y0 + hh, y0 + hh + 0.04, z0 - 0.02, z1 + 0.02, ec, 'fblrt');
        for (const y of [y0 + 0.2, y0 + hh - 0.25]) F.box(pr, x - 0.02, x + 0.02, y, y + 0.04, 0, z0 + 0.02, ir, 'lrtd', 0);
      }
    }
    // 遮雨棚：條紋帆布 + 垂邊
    if ((h >>> 12) % 100 < 26) {
      const A = K('awn'), c1 = u.awn, c2 = C('#ece5d4'), n = 12, a = 0.12, b = w - 0.12, y1 = BEAM + 0.02, y0 = 2.62, z = 1.3;
      for (let i = 0; i < n; i++) {
        const xa = a + (b - a) * i / n, xb = a + (b - a) * (i + 1) / n, c = i & 1 ? c2 : c1;
        A.quad(P(xa, y0, z), P(xb, y0, z), P(xb, y1, 0.14), P(xa, y1, 0.14), null, c, [1, 1, 0.8, 0.8]);
        A.quad(P(xa, y0 - 0.2, z), P(xb, y0 - 0.2, z), P(xb, y0, z), P(xa, y0, z), null, c, [0.8, 0.8, 0.95, 0.95]);
      }
      const pr = N('prop'); for (const x of [a, b]) { pr.quad(P(x - 0.02, y0 - 0.02, z), P(x + 0.02, y0 - 0.02, z), P(x + 0.02, 2.5, 0.02), P(x - 0.02, 2.5, 0.02), null, C('#6b6660')); pr.quad(P(x + 0.02, y0 - 0.05, z), P(x - 0.02, y0 - 0.05, z), P(x - 0.02, 2.46, 0.02), P(x + 0.02, 2.46, 0.02), null, C('#4a4641')); }
    }
    props(F, w, G, gw, u, shop, id, h, N, closed);
    bays.push({ F, w, id, shop: look, h, real, name: real ? SHOPS[shop][0] : '', up: up >= 0 ? SHOPS[up][0] : '', y: base }); // y：這一間的地板底（騎樓地板在 y + 0.14）
  }

  // 柱子：柱礎、柱身、柱頭
  function column(F, x, u) {
    const p = F.p(x, 0, 0), B = core.get(p[0], p[2], 'plaster'), T = core.get(p[0], p[2], 'trim'), c = COLW / 2;
    F.box(B, x - c, x + c, 0.42, BEAM + 0.02, -COLW + 0.03, 0.03, u.wall, 'fblr', 3);
    F.box(T, x - c - 0.05, x + c + 0.05, 0, 0.42, -COLW - 0.02, 0.08, scale(u.dado, 0.95), 'fblrt', 3);
    F.box(T, x - c - 0.05, x + c + 0.05, BEAM - 0.2, BEAM - 0.06, -COLW - 0.02, 0.08, u.trim, 'fblrtd', 3);
    // 柱子之間往店裡走的樑
    F.box(B, x - 0.13, x + 0.13, BEAM + 0.12, CEIL, -IN, -COLW, scale(u.wall, 0.75), 'lrd', 3, 0.7);
    const q = F.p(x, 0, -COLW / 2 + 0.03);
    world.addCircle(q[0], q[2], 0.27);
  }

  // 冷氣、水管、電線、騎樓裡的雜物
  const GREY = C('#d3d3cc'), DARK = C('#3d3f3e'), RUSTY = C('#6e4a34'), PVC = C('#c9c6bb');
  function ac(B, F, x, y, z0, flip) {
    F.box(B, x - 0.42, x + 0.42, y, y + 0.56, z0 + 0.12, z0 + 0.44, GREY, 'fblrtd', 0);
    // 風扇：深色八角盤 + 格柵
    const n = 8, r = 0.21, fx = x - 0.12, fy = y + 0.28, z = z0 + 0.446;
    for (let i = 0; i < n; i += 2) { const p = (k) => { const a = (k + 0.5) / n * 6.2832; return F.p(fx + Math.cos(a) * r, fy + Math.sin(a) * r, z); }; B.quad(F.p(fx, fy, z), p(i), p(i + 1), p(i + 2), null, i % 4 ? DARK : scale(DARK, 1.5)); }
    for (let k = 0; k < 4; k++) F.box(B, x + 0.18, x + 0.36, y + 0.1 + k * 0.1, y + 0.13 + k * 0.1, z0 + 0.44, z0 + 0.447, DARK, 'f', 0);
    F.box(B, x - 0.4, x - 0.36, y - 0.05, y, z0, z0 + 0.46, RUSTY, 'flrd', 0); F.box(B, x + 0.36, x + 0.4, y - 0.05, y, z0, z0 + 0.46, RUSTY, 'flrd', 0);
    const px = x + (flip ? -0.5 : 0.5);
    F.box(B, px - 0.02, px + 0.02, Math.max(GH + 0.2, y - 1.3), y + 0.2, z0, z0 + 0.05, PVC, 'flr', 0); F.box(B, Math.min(px, x), Math.max(px, x), y + 0.16, y + 0.2, z0, z0 + 0.12, PVC, 'ftd', 0);
  }
  function pipe(B, F, x, y0, y1, z, r, col) { // 水管（朝外三面；落到一樓的，在騎樓裡看得到背後，再補一片）+ 管箍
    const pts = [[-1, 0], [-0.6, 0.8], [0.6, 0.8], [1, 0]], low = y0 < 1;
    for (let i = 0; i < (low ? 4 : 3); i++) { const [a, b] = pts[i], [c, d] = pts[(i + 1) % 4]; B.quad(F.p(x + a * r, y0, z + b * r), F.p(x + c * r, y0, z + d * r), F.p(x + c * r, y1, z + d * r), F.p(x + a * r, y1, z + b * r), null, col); }
    for (let y = y0 + 0.5; y < y1; y += 1.55) F.box(B, x - r - 0.03, x + r + 0.03, y, y + 0.05, z - 0.02, z + r + 0.02, scale(col, 0.72), low && y < GH ? 'fblrtd' : 'flrtd', 0);
  }
  function wire(B, F, x0, x1, y0, y1, z, sag, col, t = 0.018) {
    const n = 6;
    for (let i = 0; i < n; i++) {
      const u = i / n, v = (i + 1) / n, Y = (k) => y0 + (y1 - y0) * k - sag * 4 * k * (1 - k), xa = x0 + (x1 - x0) * u, xb = x0 + (x1 - x0) * v;
      B.quad(F.p(xa, Y(u) - t, z), F.p(xb, Y(v) - t, z), F.p(xb, Y(v) + t, z), F.p(xa, Y(u) + t, z), null, col);
      B.quad(F.p(xa, Y(u) + t, z), F.p(xb, Y(v) + t, z), F.p(xb, Y(v) + t, z - t * 2), F.p(xa, Y(u) + t, z - t * 2), null, col);
    }
  }
  const CRATE = ['#7d5f3c', '#8a6f4a', '#a7382c', '#2f5f8f', '#3a7448', '#a98a5a', '#5f6a6a'].map(C);
  function props(F, w, G, gw, u, shop, id, h, N, closed) {
    const B = N('prop'), k = mixh(id * 7717 + 3);
    // 騎樓裡：貨箱、盆栽、椅子，靠著店面牆墩或柱子
    const col = (x, z, r) => { const p = F.p(x, 0, z); world.addCircle(p[0], p[2], r); };
    if (k % 100 < 58) {
      const s = (k >>> 7) & 1, x = s ? w - 0.72 : 0.72, n = 2 + ((k >>> 9) % 3);
      const Bp = N('parts');
      let y = FL;
      for (let i = 0; i < n; i++) { const hh = 0.24 + ((k >>> (i * 3)) & 7) * 0.025, ww = 0.26 + ((k >>> (i * 2 + 5)) & 3) * 0.03; const q = (k >>> (i * 4 + 2)) % 5, t = q < 2 ? PARTS.CARTON : q < 4 ? PARTS.CRATE : PARTS.BASKET, jx = ((k >>> (i * 3 + 1)) & 3) * 0.02; F.box(Bp, x - ww + jx, x + ww + jx, y, y + hh, -IN + 0.12, -IN + 0.62, t === PARTS.BASKET ? CRATE[2 + (k >>> 5) % 3] : WHITE, 'flrt', 0, 0.68, partUV(t)); y += hh; }
      col(x, -IN + 0.35, 0.3);
    }
    if (!closed && SHOPS[shop][4] === 'kopitiam') { // 真實的餐廳、咖啡店也算
      const x = w * 0.5, z = -0.95, cy = FL + 0.72, n = 8;
      for (let i = 0; i < n; i += 2) { const p = (q, yy, r) => { const a = q / n * 6.2832; return F.p(x + Math.cos(a) * r, yy, z + Math.sin(a) * r); }; B.quad(F.p(x, cy, z), p(i + 2, cy, 0.42), p(i + 1, cy, 0.42), p(i, cy, 0.42), null, C('#cfc9ba'), [0.8, 0.8, 0.8, 0.8]); }
      F.box(B, x - 0.42 * 0.7, x + 0.42 * 0.7, cy - 0.05, cy - 0.005, z - 0.3, z + 0.3, C('#8d8678'), 'fblr', 0); F.box(B, x - 0.04, x + 0.04, FL, cy - 0.05, z - 0.04, z + 0.04, DARK, 'fblr', 0); F.box(B, x - 0.2, x + 0.2, FL, FL + 0.04, z - 0.2, z + 0.2, DARK, 'fblrt', 0);
      for (const [dx, dz, c] of [[-0.72, 0, '#a7382c'], [0.72, 0.05, '#2f5f8f'], [0.1, 0.68, '#a7382c']]) { const X = x + dx, Z = z + dz; F.box(B, X - 0.15, X + 0.15, FL + 0.4, FL + 0.45, Z - 0.15, Z + 0.15, C(c), 'fblrt', 0); for (const [lx, lz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) F.box(B, X + lx * 0.13 - 0.018, X + lx * 0.13 + 0.018, FL, FL + 0.4, Z + lz * 0.13 - 0.018, Z + lz * 0.13 + 0.018, scale(C(c), 0.7), 'fblr', 0); }
      col(x, z, 0.4);
    }
    // 外牆：冷氣、水管、電線
    const floors = u.lv;
    for (let f = 1; f < floors; f++) {
      const q = mixh(id * 53 + f * 11), y = GH + (f - 1) * FH;
      if (q % 100 < 34) { const st = STYLES[u.style], sd = (q >>> 8) & 1, x = st.win.length === 3 ? w * (sd ? 0.65 : 0.35) : st.win.length === 2 ? w * 0.5 : w * (sd ? 0.75 : 0.25); ac(B, F, x, y + 0.12, 0, sd); }
    }
    const top = GH + (floors - 1) * FH;
    if ((k >>> 15) % 100 < 52) pipe(B, F, 0.32, 0.12, top - 0.1, 0.09, 0.055, (k >>> 4) & 1 ? PVC : C('#7f7a6e'));
    if ((k >>> 18) % 100 < 26) pipe(B, F, w - 0.3, GH, top - 0.3, 0.09, 0.03, C('#6e5a48'));
    const bl = C('#1d1c1b');
    wire(B, F, 0, w, GH + 0.16, GH + 0.16, 0.2, 0.05 + (k & 7) * 0.012, bl, 0.02);
    if (k & 16) wire(B, F, 0, w, GH + 0.13, GH + 0.13, 0.22, 0.14 + (k >>> 5 & 7) * 0.015, bl, 0.011);
    if (floors > 2 && k & 32) wire(B, F, 0, w, GH + FH + 0.1, GH + FH + 0.1, 0.19, 0.08, bl, 0.013);
    if ((k >>> 21) % 100 < 22) { const x = w - 0.34; F.box(B, x - 0.13, x + 0.13, GH + 0.2, GH + 0.56, 0, 0.16, C('#9b9a92'), 'flrtd', 0); for (let i = 0; i < 3; i++) pipe(B, F, x - 0.07 + i * 0.07, GH + 0.56, GH + 1.9 + i * 0.25, 0.02, 0.013, bl); }
    // 門牌（藍底）、電錶箱掛在柱子上
    if ((k >>> 11) % 100 < 50) { F.box(B, 0.02, 0.2, 2.1, 2.24, 0.03, 0.045, C('#1c4f8f'), 'flrtd', 0); F.box(B, 0.05, 0.17, 2.15, 2.19, 0.045, 0.048, C('#e8e6da'), 'f', 0); }
    if ((k >>> 25) % 100 < 60) { G.box(B, 0.06, 0.28, 1.5, 1.85, 0, 0.1, C('#8f938c'), 'flrtd', 0, 0.7); }
  }

  // 五腳基的地磚：同一批蓋的（連著二到四間）同一種。紅缸磚最多，再來是水泥、米白
  const FLOORS = ['#c8755a', '#bd6a52', '#c27b63', '#a9a69e', '#9c9a92', '#cfc3a8'].map(C);

  // ---------- 整棟幾層 ----------
  // 沿街抄過的店有每一間實際的樓層（p.lv）和牆色（p.wall）。一整排在地圖上是同一塊外框、同一個樓層數，但實際上高高低低：
  // 整棟照抄到的樓層裡矮的那一種蓋，比它高的間由 extra() 往上加。抄到的不到四間就照地圖。
  const plans = new Map();
  function plan(b) {
    if (plans.has(b.id)) return plans.get(b.id);
    if (b.ul) { const own = b.ul.flat().filter(Boolean); if (own.length) { const lo = Math.min(...own), r = { lv: lo, un: lo, tall: Math.max(...own) > lo }; plans.set(b.id, r); return r; } }
    const l = (realBy.get(b.id) || []).filter((p) => p.st && p.lv).map((p) => p.lv).sort((x, y) => x - y);
    const r = l.length < 4 ? { lv: b.lv, tall: false, un: b.lv } : { lv: Math.max(2, l[Math.floor(l.length * 0.12)]), un: l[l.length >> 1] };
    if (r.tall === undefined) r.tall = l[l.length - 1] > r.lv;
    plans.set(b.id, r);
    return r;
  }
  // 比整棟高的那一間：樓上再加 k 層（正面跟樓下一樣的窗，兩側和背面素牆，平屋頂）。leftUp / rightUp：隔壁那一間蓋到幾層，被擋住的側牆不畫
  function extra(F, w, U, id, lv, top, leftUp, rightUp, poly, pitch) { // pitch：上面蓋斜屋頂（world.js 的 shopRoofs 畫），不然是平屋頂。回傳往後面蓋多深
    for (let f = lv; f < top; f++) upper(F, w, GH + (f - 1) * FH, U, id, f === top - 1);
    parapet(F, w, GH + (top - 1) * FH, U, id);
    const cx = F.ax + F.tx * w / 2, cz = F.az + F.tz * w / 2, PL = core.get(cx, cz, 'plaster'), P = (x, y, z) => F.p(x, y, z), c = scale(U.wall, 0.82);
    let dp = 11;
    for (; dp > 4; dp -= 1) { const a = P(0.1, 0, -dp), e = P(w - 0.1, 0, -dp); if (inPoly(poly, a[0], -a[2]) && inPoly(poly, e[0], -e[2])) break; }
    const y1 = GH + (top - 1) * FH, wallAt = (from, x, side) => {
      const y0 = GH + (Math.max(lv, from) - 1) * FH - 0.4;
      if (from >= top) return;
      const uv = [0, y0 / 3, dp / 3, (y1 + 0.5) / 3];
      if (side < 0) PL.quad(P(x, y0, -dp), P(x, y0, 0), P(x, y1 + 0.5, 0), P(x, y1 + 0.5, -dp), uv, c, [0.8, 0.9, 1, 1]);
      else PL.quad(P(x, y0, 0), P(x, y0, -dp), P(x, y1 + 0.5, -dp), P(x, y1 + 0.5, 0), uv, c, [0.9, 0.8, 1, 1]);
    };
    wallAt(leftUp, 0, -1); wallAt(rightUp, w, 1);
    const yb = GH + (lv - 1) * FH - 0.4;
    PL.quad(P(w, yb, -dp), P(0, yb, -dp), P(0, y1 + 0.5, -dp), P(w, y1 + 0.5, -dp), [0, yb / 3, w / 3, (y1 + 0.5) / 3], c, [0.8, 0.8, 1, 1]);
    if (!pitch) core.get(cx, cz, 'trim').quad(P(0, y1 + 0.02, -0.2), P(w, y1 + 0.02, -0.2), P(w, y1 + 0.45, -dp), P(0, y1 + 0.45, -dp), [0, 0, w / 3, dp / 3], C('#8d8a82'), [0.7, 0.7, 1, 1]);
    return dp;
  }

  // ---------- 切成幾間 ----------
  // 第 30 版起照實際：b.u[i] = 第 i 條邊上每一間的寬度（公尺，從外面看由左到右；tools/data/bays.json 對著衛星圖的屋頂分界和街景抄的），
  // b.ul[i] = 每一間蓋幾層、b.uc[i] = 樓上牆的顏色（沒有就 0）。沒有抄到的邊照 BAYW 平分。回傳每一間的左緣 [0, …, L]
  const BAYW = 4.9;
  function cuts(b, i, L) {
    const u = b.u && b.u[i];
    if (u && u.length) { const t = u.reduce((x, y) => x + y, 0), X = [0]; for (const w of u) X.push(X[X.length - 1] + w / t * L); X[X.length - 1] = L; return X; }
    const nb = L < 2.6 ? 1 : Math.max(1, Math.round(L / BAYW)), X = []; for (let j = 0; j <= nb; j++) X.push(L * j / nb); return X;
  }
  const attr = (b, k, i, j) => (b[k] && b[k][i] && b[k][i][j]) || 0;

  // ---------- 一整棟 ----------
  function building(poly, b, o) {
    const n = poly.length, id = b.id, PLN = plan(b), lv = PLN.lv, d = new Array(n).fill(0), street = [], party = [];
    for (let i = 0; i < n; i++) {
      const a = poly[i], c = poly[(i + 1) % n], L = Math.hypot(c[0] - a[0], c[1] - a[1]), nx = (c[1] - a[1]) / (L || 1), ny = -(c[0] - a[0]) / (L || 1);
      let st = 0, pt = 0; const m = Math.max(2, Math.round(L / 4));
      for (let k = 0; k < m; k++) { const t = (k + 0.5) / m, x = a[0] + (c[0] - a[0]) * t, y = a[1] + (c[1] - a[1]) * t; if (isParty(x + nx * 0.5, y + ny * 0.5, b)) pt++; else if (world.roadDist(x + nx * 4, -(y + ny * 4)) < 5 || world.mallDist(x + nx * 4, -(y + ny * 4)) < 1.5) st++; }
      party.push(pt > m * 0.5); street.push(L > 3.3 && st > m * 0.5 && !party[i] && !(b.us && b.us[i])); // us：轉角那一間的側牆，不是一排店面
      if (street[i]) d[i] = IN;
    }
    // 角落算出來不合理的邊（太短、反過來）就不做騎樓
    let R;
    for (let it = 0; it < 6; it++) {
      R = insetEdges(poly, d);
      let bad = false;
      for (let i = 0; i < n; i++) {
        const e = R.E[i], u = R.dir[i], l = (e.e[0] - e.s[0]) * u[0] + (e.e[1] - e.s[1]) * u[1], full = Math.hypot(poly[(i + 1) % n][0] - poly[i][0], poly[(i + 1) % n][1] - poly[i][1]);
        if (l < Math.min(1.2, full * 0.3) || l > full + 5) { bad = true; if (d[i]) d[i] = 0; else { d[(i + 1) % n] = 0; d[(i + n - 1) % n] = 0; } }
      }
      if (!bad) break;
      if (it === 5) { d.fill(0); R = insetEdges(poly, d); }
    }
    const par = o.parapet, W = (p) => [p[0], -p[1]];
    inner = [];
    for (let i = 0; i < n; i++) {
      const p = R.E[(i + n - 1) % n].e, q = R.E[i].s;
      if (Math.hypot(p[0] - q[0], p[1] - q[1]) > 0.02) inner.push(p); // 相鄰兩邊縮的距離不同、又幾乎平行
      inner.push(q);
    }
    // 這棟樓裡地圖上有名字的店：配到最近的臨街開間。一間一家；配不到一樓的（多半是樓上的旅館、公司）掛在樓上的招牌
    const realAt = new Map(), places = realBy.get(id);
    if (places) {
      const slots = [];
      for (let i = 0; i < n; i++) {
        if (!street[i] || !d[i]) continue;
        const a = poly[i], c = poly[(i + 1) % n], L = Math.hypot(c[0] - a[0], c[1] - a[1]), u = R.dir[i], X = cuts(b, i, L);
        for (let j = 0; j < X.length - 1; j++) { const m = (X[j] + X[j + 1]) / 2; slots.push({ k: i * 256 + j, x: a[0] + u[0] * m, y: a[1] + u[1] * m, u, w: X[j + 1] - X[j], wall: attr(b, 'uc', i, j) }); }
      }
      // 沿街抄過的店：照順序排進去（隔壁還是隔壁），整條街一起算、讓大家離自己的位置最近。排不下的留給後面兩輪
      const sv = places.filter((p) => p.st && slots.length).map((p) => {
        let k = 0, bd = 1e9;
        slots.forEach((q, t) => { const l = Math.hypot(p.x - q.x, p.y - q.y); if (l < bd) { bd = l; k = t; } });
        const q = slots[k];
        return { p, s: k + ((p.x - q.x) * q.u[0] + (p.y - q.y) * q.u[1]) / q.w, bd };
      }).filter((e) => e.bd < 14).sort((A, B) => A.s - B.s);
      if (sv.length > 1) {
        const M = slots.length, N = sv.length, SKIP = 2.6, D = Array.from({ length: N + 1 }, () => new Float64Array(M + 1)), T = Array.from({ length: N + 1 }, () => new Uint8Array(M + 1));
        for (let i = 1; i <= N; i++) { D[i][0] = D[i - 1][0] + SKIP; T[i][0] = 1; }
        for (let j = 1; j <= M; j++) T[0][j] = 2;
        for (let i = 1; i <= N; i++) for (let j = 1; j <= M; j++) {
          const pw = sv[i - 1].p.wall, qw = slots[j - 1].wall, hue = pw && qw ? (pw === qw ? -0.8 : 0.4) : 0; // 牆色抄到一樣的就是那一間
          const m = D[i - 1][j - 1] + Math.abs(sv[i - 1].s - (j - 1)) + hue + (sv[i - 1].p.upper ? 0.8 : 0), a = D[i - 1][j] + SKIP - (sv[i - 1].p.upper ? 1 : 0), e = D[i][j - 1];
          if (m <= a && m <= e) { D[i][j] = m; T[i][j] = 0; } else if (e <= a) { D[i][j] = e; T[i][j] = 2; } else { D[i][j] = a; T[i][j] = 1; }
        }
        for (let i = N, j = M; i > 0;) {
          const t = T[i][j];
          if (t === 0) { const { p } = sv[i - 1]; realAt.set(slots[j - 1].k, { main: p.i, wall: p.wall, lv: p.lv }); p.done = true; stats.real++; i--; j--; } else if (t === 2) j--; else i--;
        }
      }
      const cost = (p, q) => { const dx = p.x - q.x, dy = p.y - q.y, along = Math.abs(dx * q.u[0] + dy * q.u[1]), across = Math.abs(dx * q.u[1] - dy * q.u[0]); return along + across * 0.3; };
      for (const pass of ['main', 'up']) {
        const pairs = [];
        for (const p of places) if (!p.done) for (const q of slots) {
          if (realAt.get(q.k)?.[pass] !== undefined) continue;
          const c = cost(p, q) + (pass === 'main' && p.upper ? 9 : 0); // 旅館、公司搶一樓搶不過店
          if (c < 26) pairs.push([c, p, q]);
        }
        pairs.sort((A, B) => A[0] - B[0]);
        for (const [, p, q] of pairs) {
          const cur = realAt.get(q.k) || {};
          if (p.done || cur[pass] !== undefined) continue;
          cur[pass] = p.i; if (p.wall && !cur.wall) { cur.wall = p.wall; cur.lv = p.lv; } realAt.set(q.k, cur); p.done = true;
          if (pass === 'main') stats.real++; else stats.realUp++;
        }
      }
      for (const p of places) if (!p.done) stats.realLost++;
    }
    // ---- 地勢：這一棟是不是在斜坡上。在的話，臨街的每一間「一樓」（騎樓地板、柱子、店面）各自落在自己門口的地面上（一間一階），
    // 樓上、女兒牆、屋頂整棟用同一個高度 ref（最高那一間的地板），一樓和樓上之間差的那一段補一條素牆。
    const TR = world.terrain, hAt = (p) => TR.h(p[0], -p[1]);
    let sloped = false, ref = 0, lo = 0;
    if (TR && TR.top > 0) { const mm = TR.minMax(poly, 2.5); lo = mm[0]; sloped = mm[1] > 0.02; }
    // 一間的騎樓地板要比它腳下（門口到店面那一段）的地面都高：取最高的那一點。回傳 [騎樓底下最高, 全部最低, 店裡那一段最高]
    // （店裡的地面如果比騎樓還高——街道沿著山腰走、店在靠山那一側——店裡另外墊一階，見下面）
    const bayGround = (fp, gp, w, gw, u, nin) => {
      let hi = -1e9, low = 1e9, room = -1e9;
      for (const t of [0, 0.5, 1]) for (const [p, len, ds] of [[fp, w, [-0.6, 0]], [gp, gw, [0, 2]]]) for (const d of ds) {
        const v = hAt([p[0] + u[0] * len * t + nin[0] * d, p[1] + u[1] * len * t + nin[1] * d]);
        if (d === 2) { if (v > room) room = v; } else if (v > hi) hi = v;
        if (v < low) low = v;
      }
      return [hi, low, room];
    };
    const bases = new Map();
    if (sloped) {
      ref = -1e9;
      for (let i = 0; i < n; i++) {
        if (!street[i]) continue;
        const a = poly[i], c = poly[(i + 1) % n], L = Math.hypot(c[0] - a[0], c[1] - a[1]), e = R.E[i], u = R.dir[i];
        if (L < 0.05) continue;
        const X = cuts(b, i, L), kg = ((e.e[0] - e.s[0]) * u[0] + (e.e[1] - e.s[1]) * u[1]) / L;
        for (let j = 0; j < X.length - 1; j++) {
          const x0 = X[j], w = X[j + 1] - x0, g = bayGround([a[0] + u[0] * x0, a[1] + u[1] * x0], [e.s[0] + u[0] * kg * x0, e.s[1] + u[1] * kg * x0], w, w * kg, u, R.nin[i]);
          bases.set(i * 256 + j, g); if (g[0] > ref) ref = g[0];
        }
      }
      if (ref === -1e9) ref = lo; // 沒有臨街的面：整棟坐在最低的那一點，高的那一側埋進坡裡
    }
    inner.ref = ref;
    // 後牆、側牆：整棟抬到 ref，牆腳往下伸到這一段腳下最低的地方
    const WBK = sloped ? { quad: (p0, p1, p2, p3, uv, col, k, nrm) => o.wallB().quad([p0[0], p0[1] + ref, p0[2]], [p1[0], p1[1] + ref, p1[2]], [p2[0], p2[1] + ref, p2[2]], [p3[0], p3[1] + ref, p3[2]], uv, col, k, nrm) } : null;
    const units = []; inner.units = units; inner.street = street; // 每一間：第幾條邊、左右緣、蓋幾層（world.js 照這個一間一間蓋屋頂）
    let bay = id | 0;
    for (let i = 0; i < n; i++) {
      const a = poly[i], c = poly[(i + 1) % n], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
      const e = R.E[i], u = R.dir[i];
      if (L < 0.05) continue;
      const nx = u[1], nz = u[0]; // 世界座標的外法線 (nx, nz) = (dy, dx)
      const F0 = (p) => new Frame(p[0], -p[1], u[0], -u[1], nx, nz);
      const X = cuts(b, i, L), nb = X.length - 1, kg = ((e.e[0] - e.s[0]) * u[0] + (e.e[1] - e.s[1]) * u[1]) / L; // kg：店面線（往裡縮的那一條）跟柱線的長度比
      if (!street[i]) {
        // 後面、側面、跟隔壁共用的牆：貼圖集就好
        const WBi = WBK || o.wallB();
        for (let j = 0; j < nb; j++) {
          const x0 = X[j], w = X[j + 1] - x0, gw = w * kg, bid = bay++, col = scale(WALLS[mixh(id * 31 + (bid >> 1)) % WALLS.length], 0.74), short = L < 2.6;
          // 跟隔壁共用的牆，一樓也要畫（以前省掉了）：隔壁常常短一截、矮一截、是縮在外框裡的地標，或那一頭剛好是隔壁的騎樓，少了就整間看穿
          const fp = [a[0] + u[0] * x0, a[1] + u[1] * x0], F = F0(fp), gp = [e.s[0] + u[0] * kg * x0, e.s[1] + u[1] * kg * x0], G = F0(gp);
          let y0 = o.y0;
          if (sloped) y0 = Math.min(hAt(gp), hAt([gp[0] + u[0] * gw / 2, gp[1] + u[1] * gw / 2]), hAt([gp[0] + u[0] * gw, gp[1] + u[1] * gw])) - ref - 0.3;
          G.face(WBi, 0, gw, Math.min(y0, BEAM - 1), BEAM, 0, o.cellUV(short || party[i] ? CELL.PLAIN : CELL.SBK), col);
          F.face(WBi, 0, w, BEAM, GH, 0, o.cellUV(CELL.PLAIN), col);
          for (let f = 1; f < lv; f++) F.face(WBi, 0, w, GH + (f - 1) * FH, GH + f * FH, 0, o.cellUV(short || party[i] ? CELL.PLAIN : [CELL.SU1, CELL.SU3, CELL.SU4][mixh(bid * 7 + f) % 3]), col);
        }
        continue;
      }
      stats.arcade++;
      // 臨街：一到四間算同一批蓋的，樣式一樣，顏色各自刷
      let run = 0, look = null, F = null;
      for (let j = 0; j < nb; j++) {
        const x0 = X[j], w = X[j + 1] - x0, gw = w * kg, bid = bay++, h = mixh(id * 101 + bid);
        if (!run) { run = 2 + (h >>> 5) % 3; look = { style: [0, 1, 2, 2, 0, 1, 2][(h >>> 9) % 7], trim: TRIM[(h >>> 13) % TRIM.length], par: (h >>> 17) % 3, dado: DADO[(h >>> 21) % DADO.length], floor: FLOORS[(h >>> 25) % FLOORS.length] }; }
        run--;
        const cw = mixh(id * 7 + (h % 3 ? bid : bid + 1)); let wall = WALLS[cw % WALLS.length];
        const s2 = (h >>> 3) % 7 === 0 ? 3 : look.style; // 偶爾一間改建成鋁窗
        const rs = realAt.get(i * 256 + j), upTo = (jj) => { const r = jj < 0 || jj >= nb ? null : realAt.get(i * 256 + jj); const own = attr(b, 'ul', i, jj); return own ? Math.max(lv, Math.min(6, own)) : PLN.tall ? Math.max(lv, Math.min(5, r?.lv ?? PLN.un)) : lv; }, my = upTo(j);
        { const own = attr(b, 'uc', i, j); if (own) wall = C(own); else if (rs?.wall) wall = C(rs.wall); }
        const U = { ...look, style: s2, lv: my, wall, pil: (cw >>> 5) & 1 ? look.trim : scale(wall, 0.97), shut: SHUT[(cw >>> 8) % SHUT.length], back: WALLS[(cw >>> 12) % 7], roll: ROLL[(cw >>> 16) % ROLL.length], awn: AWN[(cw >>> 20) % AWN.length], tin: C(['#8d6a55', '#6f8a86', '#a8a79e'][(cw >>> 4) % 3]), floor: look.floor, ends: (j ? '' : 'l') + (j === nb - 1 ? 'r' : '') };
        const fp = [a[0] + u[0] * x0, a[1] + u[1] * x0], gp = [e.s[0] + u[0] * kg * x0, e.s[1] + u[1] * kg * x0];
        F = F0(fp); const G = F0(gp);
        stats.bays++;
        const g = sloped ? bases.get(i * 256 + j) : null, base = g ? g[0] : 0;
        // 一樓：照平地蓋，蓋完抬到這一間自己的高度；貼地的柱腳、台階立面往下伸到門口最低的地方
        if (g) lift.begin();
        roomDp = roomDepth(R, street, d, i, j, gp, gw);
        ground(F, w, G, gw, U, rs?.main ?? shopForBay(id, bid - id), bid, rs?.up ?? -1, base);
        column(F, j ? 0 : COLW / 2 + 0.02, U);
        if (j === nb - 1) column(F, w - COLW / 2 - 0.02, U);
        if (g) {
          // 地板兩側的立面（隔壁那一間比較低的時候，從那邊看過來才不會看到地板底下是空的）
          const KB = core.get(F.ax + F.tx * w / 2, F.az + F.tz * w / 2, 'kerb'), kc = C('#cfc9bb'), a0 = F.p(0, 0, 0.1), a1 = F.p(w, 0, 0.1), b0 = G.p(0, 0, 0), b1 = G.p(gw, 0, 0), up = (q) => [q[0], FL, q[2]];
          KB.quad(b0, a0, up(a0), up(b0), [0, 0, IN / 2, 0.5], kc, [0.55, 0.55, 0.8, 0.8]);
          KB.quad(a1, b1, up(b1), up(a1), [0, 0, IN / 2, 0.5], kc, [0.55, 0.55, 0.8, 0.8]);
          // 店裡的地面比騎樓高：店裡墊高一階（門檻），不然後面的地面會從店裡的地板冒出來
          if (g[2] > base + FL - 0.03) {
            const sy = g[2] - base + 0.05, px = 0.34;
            core.get(F.ax + F.tx * w / 2, F.az + F.tz * w / 2, 'floor').quad(G.p(px, sy, 0), G.p(gw - px, sy, 0), G.p(gw - px, sy, -1.95), G.p(px, sy, -1.95), [0, 0, (gw - px * 2) / 2.4, 0.8], U.floor, [0.55, 0.55, 0.3, 0.3]);
            KB.quad(G.p(px, FL, 0.01), G.p(gw - px, FL, 0.01), G.p(gw - px, sy, 0.01), G.p(px, sy, 0.01), [0, 0, gw / 2, 0.3], kc, [0.7, 0.7, 0.9, 0.9]);
          }
          lift.end(base, base - g[1] + 0.3);
          // 一樓的簷口到樓上之間補一條素牆
          if (ref - base > 0.02) F.face(core.get(F.ax + F.tx * w / 2, F.az + F.tz * w / 2, 'plaster'), 0, w, base + GH - 0.13, ref + GH, 0, [0, 0, w / 3, (ref - base + 0.13) / 3], U.wall);
          // 同一段的左右兩側（從騎樓的那一頭、斜坡下面看上來，不然看得到裡面是空的）
          if (ref - base > 0.02) {
            const PB = core.get(F.ax + F.tx * w / 2, F.az + F.tz * w / 2, 'plaster'), ya = base + CEIL, yb = ref + GH, sd = scale(U.wall, 0.86), uv = [0, 0, IN / 3, (yb - ya) / 3];
            PB.quad(G.p(0, ya, -0.3), F.p(0, ya, 0), F.p(0, yb, 0), G.p(0, yb, -0.3), uv, sd); PB.quad(F.p(w, ya, 0), G.p(gw, ya, -0.3), G.p(gw, yb, -0.3), F.p(w, yb, 0), uv, sd);
          }
          addArcade([[F.ax, F.az], [F.ax + F.tx * w, F.az + F.tz * w], [G.ax + G.tx * gw, G.az + G.tz * gw], [G.ax, G.az]], base + FL);
          lift.begin();
        }
        for (let f = 1; f < lv; f++) upper(F, w, GH + (f - 1) * FH, U, bid, f === my - 1);
        const unit = { i, j, x0, x1: x0 + w, tall: my > lv, h, up: (my - lv) * FH, dp: 0, pitch: b.ur && b.ur[i] ? b.ur[i][j] !== 13 : (h >>> 11) % 4 > 0 }; units.push(unit);
        if (my > lv) unit.dp = extra(F, w, U, bid, lv, my, j ? upTo(j - 1) : lv, j < nb - 1 ? upTo(j + 1) : lv, poly, unit.pitch);
        else if (par) parapet(F, w, GH + (lv - 1) * FH, U, bid);
        if (g) lift.end(ref);
      }
      const q = [W(a), W(c), W(e.e), W(e.s)];
      if (!sloped) addArcade(q);
      // 碰撞：柱線只擋車（人可以走進騎樓），鏡頭高的時候也擋
      world.addSeg(a[0], -a[1], c[0], -c[1], 2);
    }
    return inner;
  }

  // 工人那邊蓋好的騎樓地板（js/stage.js）：arcs() 整份交出去、setArcs() 整份換掉
  const arcs = () => arcList.map((q) => [q.y, ...q.flat()]);
  const setArcs = (list) => { const now = [arc, arcList]; arc = new Map(); arcList = []; for (const [y, ...f] of list) { const q = []; for (let i = 0; i < f.length; i += 2) q.push([f[i], f[i + 1]]); addArcade(q, y); } const next = [arc, arcList]; [arc, arcList] = now; return () => { [arc, arcList] = next; }; };
  return { building, plan, core, fine, bays, stats, arcs, setArcs };
}
