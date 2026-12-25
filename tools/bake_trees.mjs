// 樹的幾何（離線執行，遊戲不會載入這支）：雨樹、小行道樹用 ez-tree（MIT）長出枝幹骨架，棕櫚是自己寫的。
//
//   mkdir /home/claude/treework/gen && cd 那裡 && npm install three@0.169
//   把 dgreenheck-ez-tree-1.1.0.tgz 解開放進 node_modules/@dgreenheck/ez-tree
//   node tools/bake_trees.mjs <工作資料夾> <gen 資料夾>
//   python3 -I tools/bake_trees.py <工作資料夾> <ez-tree 套件資料夾>
//
// 只拿 ez-tree 的枝條骨架（每一節的位置與粗細）和葉子的著生點；枝幹的面、葉卡、法線、遮蔽都在這裡重做，
// 因為遊戲用 three r149，而且面數要省。輸出 raw.json（給 bake_trees.py 打包）。
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const [WORK, GEN] = process.argv.slice(2);
globalThis.document = { createElementNS: () => ({ addEventListener() {}, removeEventListener() {}, style: {} }) };
const req = createRequire(path.join(path.resolve(GEN), 'x.js'));
const load = (n) => import(pathToFileURL(n));
const { Tree } = await load(path.join(path.resolve(GEN), 'node_modules/@dgreenheck/ez-tree/build/ez-tree.es.js'));
void req;

// 圖集分格 [x, y, 寬, 高]，2048 × 1024
const TILES = {
  rainA: [0, 0, 512, 512], rainB: [512, 0, 512, 512], leafA: [0, 512, 512, 512], leafB: [512, 512, 512, 512],
  frondA: [1024, 0, 1024, 224], frondB: [1024, 224, 1024, 192], frondDry: [1024, 416, 1024, 160],
  barkRain: [1024, 576, 448, 448], barkSmall: [1472, 576, 256, 448], barkPalm: [1728, 576, 192, 448],
  nut: [1920, 576, 128, 128], soil: [1920, 704, 128, 192], stone: [1920, 896, 128, 128],
};
const uvOf = (name, u, v, pad = 2) => { // u 0→1 由左到右，v 0→1 由下到上
  const [x, y, w, h] = TILES[name];
  return [(x + pad + u * (w - pad * 2)) / 2048, 1 - (y + pad + (1 - v) * (h - pad * 2)) / 1024];
};

// ---------- 小工具 ----------
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const nrm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const cl = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rot = (v, ax, a) => { // 繞軸轉
  const c = Math.cos(a), s = Math.sin(a), k = cross(ax, v), d = dot(ax, v) * (1 - c);
  return [v[0] * c + k[0] * s + ax[0] * d, v[1] * c + k[1] * s + ax[1] * d, v[2] * c + k[2] * s + ax[2] * d];
};

// 頂點：位置、法線、uv、aux = [遮蔽 0-1, 擺動量 0-1, 每片葉子的亂數 0-1, 種類 0 樹皮 / 1 葉子]
class Geo {
  constructor() { this.p = []; this.n = []; this.u = []; this.a = []; this.i = []; this.cards = 0; this.meta = []; }
  get count() { return this.p.length / 3; }
  v(p, n, uv, aux) { this.p.push(...p); this.n.push(...n); this.u.push(...uv); this.a.push(...aux); return this.count - 1; }
  tri(a, b, c) { this.i.push(a, b, c); }
}

// 沿著一串 [中心, 半徑] 做管子；vLen = 貼圖直向一格代表幾公尺，貼圖用鏡射接續（圖集不能重複貼）
function tube(g, rings, seg, tile, vLen, opt = {}) {
  let frame = null, dist = 0;
  const rows = [];
  // 每節長度落在貼圖一格裡：v 走三角波，並在轉折處插一圈
  for (let k = 0; k < rings.length; k++) {
    const [c, r] = rings[k];
    const a = rings[Math.max(0, k - 1)][0], b = rings[Math.min(rings.length - 1, k + 1)][0];
    const t = nrm(sub(b, a));
    if (k) dist += len(sub(c, rings[k - 1][0]));
    if (!frame) frame = nrm(Math.abs(t[1]) > 0.9 ? cross(t, [0, 0, 1]) : cross(t, [0, 1, 0]));
    frame = nrm(add(frame, t, -dot(frame, t)));
    const bi = cross(t, frame);
    const q = dist / vLen, v = Math.abs(((q + 1) % 2) - 1);
    const row = [];
    for (let j = 0; j <= seg; j++) {
      const an = (j % seg) / seg * Math.PI * 2;
      const dir = add([frame[0] * Math.cos(an), frame[1] * Math.cos(an), frame[2] * Math.cos(an)], bi, Math.sin(an));
      const rr = r * (opt.lobe ? opt.lobe(an, c, k) : 1);
      row.push(g.v(add(c, dir, rr), dir, uvOf(tile, (opt.uRep || 1) * j / seg, v), [opt.ao ? opt.ao(c) : 1, 0, 0.5, 0]));
    }
    rows.push(row);
  }
  for (let k = 0; k + 1 < rows.length; k++) for (let j = 0; j < seg; j++) {
    g.tri(rows[k][j], rows[k + 1][j], rows[k][j + 1]); g.tri(rows[k][j + 1], rows[k + 1][j], rows[k + 1][j + 1]);
  }
  if (opt.fixN) { // 樹根外擴的地方重算法線
    void 0;
  }
}

// 把 v 三角波的轉折點插進骨架，否則貼圖會被壓扁
function splitV(rings, vLen) {
  const out = [rings[0]];
  let d = 0;
  for (let k = 1; k < rings.length; k++) {
    const [a, ra] = rings[k - 1], [b, rb] = rings[k], L = len(sub(b, a));
    let m = (Math.floor(d / vLen) + 1) * vLen;
    while (m < d + L - 1e-4) { const t = (m - d) / L; if (t > 0.08 && t < 0.92) out.push([mix(a, b, t), ra + (rb - ra) * t]); m += vLen; }
    out.push([b, rb]); d += L;
  }
  return out;
}

// ---------- ez-tree 的骨架 ----------
const U = 5; // ez-tree 內部單位 = 公尺 × 5（它的粗細公式是照大數字調的）
function skeleton(o) {
  const t = new Tree();
  const branches = [], anchors = [];
  t.generateBranchIndices = function (off, b) {
    const N = b.segmentCount + 1, rings = [];
    for (let i = 0; i <= b.sectionCount; i++) {
      const c = [0, 0, 0];
      for (let j = 0; j < b.segmentCount; j++) for (let k = 0; k < 3; k++) c[k] += this.branches.verts[(off + i * N + j) * 3 + k] / b.segmentCount;
      const v0 = this.branches.verts.slice((off + i * N) * 3, (off + i * N) * 3 + 3);
      rings.push([c.map((x) => x / U), len(sub(v0, c)) / U]);
    }
    branches.push({ level: b.level, rings });
  };
  t.generateLeaf = function (origin, e) {
    const d = origin.clone().set(0, 1, 0).applyEuler(e);
    anchors.push([[origin.x / U, origin.y / U, origin.z / U], [d.x, d.y, d.z]]);
  };
  const B = o.branch, k3 = (f) => Object.fromEntries([0, 1, 2, 3].map((i) => [i, f(i)]));
  Object.assign(t.options.bark, { textured: false });
  t.options.seed = o.seed;
  t.options.type = 'deciduous';
  Object.assign(t.options.branch, {
    levels: B.levels, angle: { 1: B.angle[0], 2: B.angle[1], 3: B.angle[2] }, children: { 0: B.children[0], 1: B.children[1], 2: B.children[2] },
    force: { direction: { x: 0, y: 1, z: 0 }, strength: B.force }, gnarliness: k3((i) => B.gnarl[i]), length: k3((i) => B.length[i] * U),
    radius: k3((i) => (i ? B.radius[i] : B.radius[0] * U)), sections: k3((i) => B.sections[i]), segments: k3(() => 6),
    start: { 1: B.start[0], 2: B.start[1], 3: B.start[2] }, taper: k3((i) => B.taper[i]), twist: k3(() => 0),
  });
  Object.assign(t.options.leaves, { count: o.leaves, start: o.leafStart ?? 0.2, angle: 45, billboard: 'single', size: 1, sizeVariance: 0 });
  t.generate();
  return { branches, anchors };
}

// ---------- 闊葉樹 ----------
function broadleaf(o) {
  const R = seeded(o.seed * 31 + 7);
  const sk = skeleton(o);
  // 樹冠壓扁：雨樹是傘形
  const warp = (p) => { let y = p[1]; if (y > o.squashFrom) y = o.squashFrom + (y - o.squashFrom) * o.squash; const s = o.spread ? 1 + (o.spread - 1) * cl((p[1] - 1.5) / 3) : 1; 
    const r = Math.hypot(p[0], p[2]) * s;
    if (o.top) { const lim = o.top - o.dome * r * r, e = y - (lim - 1.1); if (e > 0) y = lim - 1.1 + 1.1 * (1 - Math.exp(-e / 1.1)); } // 傘頂：超過的壓進樹冠頂層
    return [p[0] * s, y, p[2] * s];
  };
  for (const b of sk.branches) for (const r of b.rings) r[0] = warp(r[0]);
  let A = sk.anchors.map(([p, d]) => [warp(p), d]);
  // 樹冠中心與大小
  const cx = A.reduce((s, a) => s + a[0][0], 0) / A.length, cz = A.reduce((s, a) => s + a[0][2], 0) / A.length;
  // 把整棵移回主幹正上方一些（ez-tree 會長歪）
  const lean = (p) => { const k = cl(p[1] / 4) ** 2 * 0.75; return [p[0] - cx * k, p[1], p[2] - cz * k]; };
  for (const b of sk.branches) for (const r of b.rings) r[0] = lean(r[0]);
  A = A.map(([p, d]) => [lean(p), d]);
  // 傘底：離中心越遠可以越低；太低的葉子拿掉
  A = A.filter(([p]) => { const r = Math.hypot(p[0], p[2]); return p[1] > o.under(r) && r < o.rMax; });
  if (process.env.DBG) { const b = [0, 1, 2].map((k) => [Math.min(...sk.anchors.map((a) => a[0][k])).toFixed(1), Math.max(...sk.anchors.map((a) => a[0][k])).toFixed(1)]); console.log('anchors', sk.anchors.length, 'kept', A.length, JSON.stringify(b), 'branches', sk.branches.length, 'r', [0, 1, 2, 3].map((l) => sk.branches.find((b) => b.level === l)?.rings[0][1].toFixed(3))); }
  // 孤零零飄在外面的葉子拿掉
  A = A.filter(([p]) => { let n = 0; for (const [q] of A) if (len(sub(q, p)) < o.size * 1.05) n++; return n > 7; });
  // 太多就均勻抽掉（保留外層）
  const dens = (p, rr) => { let n = 0; for (const [q] of A) if (len(sub(q, p)) < rr) n++; return n; };
  const wgt = A.map((a) => [a, R() * dens(a[0], 0.7) ** 0.8]).sort((x, y) => x[1] - y[1]);
  A = wgt.slice(0, o.cards).map((w) => w[0]);
  o = { ...o, cards: A.length };
  const yMin = Math.min(...A.map((a) => a[0][1])), yMax = Math.max(...A.map((a) => a[0][1]));
  const C = [0, yMin + (yMax - yMin) * o.centre, 0];
  // 葉團（k-means），每一團有自己的「外側」，樹冠才會有一球一球的明暗
  let K = A.slice(0, o.clumps).map((a) => a[0].slice());
  let own = [];
  for (let it = 0; it < 12; it++) {
    own = A.map(([p]) => { let b = 0, bd = 1e9; K.forEach((k, i) => { const d = (p[0] - k[0]) ** 2 + (p[1] - k[1]) ** 2 * 2 + (p[2] - k[2]) ** 2; if (d < bd) { bd = d; b = i; } }); return b; });
    K = K.map((k, i) => { const m = A.filter((_, j) => own[j] === i); return m.length ? m.reduce((s, a) => add(s, a[0], 1 / m.length), [0, 0, 0]) : k; });
  }
  // 遮蔽：往上半球走，看穿過多少葉子
  const V = 0.45, grid = new Map(), key = (p) => `${Math.floor(p[0] / V)},${Math.floor(p[1] / V)},${Math.floor(p[2] / V)}`;
  for (const [p, d] of A) { const q = add(p, d, o.size * 0.4); const k = key(q); grid.set(k, (grid.get(k) || 0) + (o.size * o.size) / (o.cards / 900)); }
  const dirs = [];
  for (let i = 0; i < 26; i++) { const y = 0.12 + 0.88 * (i + 0.5) / 26, a = i * 2.399963, r = Math.sqrt(1 - y * y); dirs.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  const occ = (p) => { let s = 0; for (const d of dirs) { let t = 0; for (let k = 1.4; k < 12; k++) t += grid.get(key(add(p, d, k * V))) || 0; s += Math.exp(-t * o.occK); } return s / dirs.length; };
  const nOf = (q, i) => {
    const crown = nrm([q[0] / o.ell[0], (q[1] - C[1]) / o.ell[1], q[2] / o.ell[0]]);
    const k = K[own[i]], cl2 = nrm([q[0] - k[0], (q[1] - k[1]) * 1.3 + 0.25, q[2] - k[2]]);
    return nrm(add(crown, cl2, 0.85));
  };

  const cardsTo = (g, list, size, bend) => {
    for (const [i, sc] of list) {
      const [p0, d0] = A[i];
      const out = nOf(p0, i);
      const r1 = R(), r2 = R(), r3 = R(), r4 = R(), r5 = R();
      const S = size * sc * (0.78 + r5 * 0.44);
      // 生長方向：枝條方向 + 往外 + 隨機；卡片的面大致朝外，但有不少歪的，才不像貼在球上
      let t = nrm([d0[0] + out[0] * 0.7 + (r1 - 0.5) * 1.1, d0[1] * 0.6 + out[1] * 0.3 + (r2 - 0.5) * 0.9 + o.lift, d0[2] + out[2] * 0.7 + (r3 - 0.5) * 1.1]);
      let f = nrm(add(add(out, [(R() - 0.5), (R() - 0.5) + o.flat, (R() - 0.5)], o.jit), t, 0));
      let w = nrm(cross(t, f)); f = cross(w, t);
      const base = add(p0, t, -S * 0.28);
      const ao = cl(0.06 + occ(add(p0, t, S * 0.3)) * 0.94 + (R() - 0.5) * 0.08);
      const tile = r4 < 0.5 ? o.tiles[0] : o.tiles[1], flip = R() < 0.5;
      const rowsN = bend ? 2 : 1, row = [];
      for (let k = 0; k <= rowsN; k++) {
        const v = k / rowsN;
        for (const s of [-1, 1]) {
          const dr = -v * v * S * (s > 0 ? 0.34 : 0.1); // 葉梢往下垂，兩角不一樣高，卡片就不是平的
          const cup = bend ? 0.1 * S * (k === 1 ? 1 : 0.2) : 0;
          let q = add(add(add(base, t, v * S), w, s * S / 2), f, dr + cup * (s === 1 ? 0.6 : -0.2));
          const n = nrm(add(nOf(q, i), f, 0.22));
          row.push(g.v(q, n, uvOf(tile, flip ? (1 - s) / 2 : (1 + s) / 2, v), [ao, v * 0.3, r5 * 0.98 + 0.01, 1]));
        }
      }
      g.cards++; g.meta.push((r4 < 0.5 ? 0 : 2) + (flip ? 1 : 0));
      for (let k = 0; k < rowsN; k++) { const a = row[k * 2], b = row[k * 2 + 1], c = row[k * 2 + 2], d = row[k * 2 + 3]; g.tri(a, b, c); g.tri(b, d, c); }
    }
  };

  const woodTo = (g, segs, skip, minR) => {
    const aoT = (c) => cl(0.35 + 0.65 * occ(add(c, [0, 0.3, 0])));
    // 第一輪：決定留哪些枝條。梢部沒有葉子的往回剪；接不到母枝的拿掉，才不會有浮在空中的斷枝
    const bare = (c) => { let n = 0; for (const [q] of A) if (len(sub(q, c)) < 0.8) n++; return n < 5; };
    const segD = (p, a, b) => { const ab = sub(b, a), t = cl(dot(sub(p, a), ab) / (dot(ab, ab) || 1)); return len(sub(p, add(a, ab, t))); };
    const kept = [];
    for (const b of sk.branches) {
      const sk2 = skip === 1 ? [1, 1, 2, 3][b.level] : b.level > 1 ? 4 : skip;
      let rings = b.rings.filter((_, k) => k % sk2 === 0 || k === b.rings.length - 1 || (b.level === 0 && k < 2));
      if (b.level >= segs.length || rings[0][1] < minR) continue;
      rings = rings.map(([c, r]) => [c, Math.max(r, 0.008)]);
      if (b.level >= 1) {
        if (!kept.some((k) => k.rings.some((r, i) => i && segD(rings[0][0], k.rings[i - 1][0], r[0]) < 0.12))) continue;
        if (b.level >= 2) while (rings.length > 1 && bare(rings[rings.length - 1][0])) rings.pop();
        if (rings.length < 2) continue;
      }
      kept.push({ level: b.level, rings });
    }
    for (const b of kept) {
      let rings = b.rings;
      const e = rings[rings.length - 1];
      // 第二輪：沒有子枝接續的梢收尖
      if (!kept.some((k) => k !== b && len(sub(k.rings[0][0], e[0])) < 0.05)) rings = [...rings.slice(0, -1), [e[0], Math.max(0.006, e[1] * 0.18)]];
      if (b.level === 0) {
        // 樹根外擴：最下面加兩圈，並埋進地面一點
        const r0 = rings[0][1], up = rings.slice(1).filter(([c]) => c[1] > 0.75);
        const at = (y) => rings[0][0][1] <= y ? mix(rings[0][0], rings[1][0], cl(y / Math.max(0.01, rings[1][0][1]))) : rings[0][0];
        const fl = o.flare;
        const base = segs[0] > 6 ? [[add(at(0), [0, -0.12, 0]), r0 * (1.1 + fl)], [at(0.06), r0 * (1.02 + fl * 0.72)], [at(0.22), r0 * (1 + fl * 0.34)], [at(0.55), r0 * (1 + fl * 0.08)]] : [[add(at(0), [0, -0.1, 0]), r0 * (1.02 + fl * 0.8)], [at(0.4), r0 * (1 + fl * 0.12)]];
        rings = [...base, ...up];
        const ph = o.seed;
        const lobe = segs[0] > 6 ? (an, c) => 1 + (0.055 + o.flare * 0.24 * Math.max(0, 1 - Math.max(0, c[1]) / 0.6) ** 1.5) * (Math.sin(an * 5 + ph) * 0.6 + Math.sin(an * 3 + ph * 2) * 0.4) : null;
        tube(g, splitV(rings, o.vLen), segs[0], o.bark, o.vLen, { ao: aoT, lobe });
      } else tube(g, splitV(rings, o.vLen * (b.level > 1 ? 1.2 : 1)), segs[b.level], o.bark, o.vLen * (b.level > 1 ? 1.2 : 1), { ao: aoT });
    }
  };

  const L0 = new Geo(), L1 = new Geo();
  woodTo(L0, o.segs, 1, 0.012);
  cardsTo(L0, A.map((_, i) => [i, 1]), o.size, o.bend);
  woodTo(L1, o.segs1, 2, 0.03);
  // 遠一點的版本：每 N 片合成一片大的
  const step = o.cards / o.cards1, pick = [];
  for (let i = 0; i < o.cards1; i++) pick.push([Math.floor(i * step), 1]);
  cardsTo(L1, pick, o.size * Math.sqrt(step) * o.grow1, false);
  return { L0, L1, trunkR: sk.branches[0].rings[0][1] };
}

// ---------- 棕櫚 ----------
function palm(o) {
  const mk = (det) => {
    const R = seeded(o.seed * 977);
    const g = new Geo();
    // 樹幹：底部膨大、往上彎一點點
    const n = det ? 11 : 5, rings = [], top = [o.lean[0], o.h, o.lean[1]];
    const at = (t) => { const k = t ** 1.7; return [top[0] * k, o.h * t, top[2] * k]; };
    const rad = (t) => o.r1 + (o.r0 - o.r1) * Math.exp(-t * 5.5) + (o.r0 * 0.28) * Math.exp(-t * 34);
    for (let i = 0; i <= n; i++) { const t = (i / n) ** (det ? 1.25 : 1.5); rings.push([at(t), rad(t)]); }
    rings.unshift([[0, -0.12, 0], rad(0) * 1.06]);
    tube(g, splitV(rings, 1.45), det ? 10 : 6, 'barkPalm', 1.45, { ao: (c) => cl(1 - 0.55 * cl((c[1] - o.h + 0.7) / 0.7)), lobe: det ? (a, c) => 1 + 0.035 * Math.sin(a * 3 + c[1] * 2) : null });
    // 葉鞘：樹幹頂端的一束
    const cr = add(top, [0, 0.12, 0]);
    // 一片葉子：中肋是一條彎下去的曲線，兩邊各一片往下折的葉面
    const frond = (az, el, L, W, droop, tile, rn, aoB, roll) => {
      const seg = det ? 8 : 4, dirH = [Math.cos(az), 0, Math.sin(az)], side = [-Math.sin(az), 0, Math.cos(az)];
      let a = el, p = add(cr, dirH, 0.07), rows = [];
      p = add(p, [0, 1, 0], (el / 1.5) * 0.16);
      const st = L / seg;
      for (let k = 0; k <= seg; k++) {
        const f = k / seg;
        const t = [dirH[0] * Math.cos(a), Math.sin(a), dirH[2] * Math.cos(a)];
        let up = nrm([-dirH[0] * Math.sin(a), Math.cos(a), -dirH[2] * Math.sin(a)]);
        const tw = roll * f; const sd = nrm(add(side, up, Math.tan(tw))); up = nrm(cross(sd, t)); if (up[1] < 0 && Math.cos(a) > 0) up = up.map((x) => -x);
        rows.push([p, t, up, sd, f]);
        p = add(p, t, st);
        a -= (droop / seg) * (0.55 + 1.1 * f);
      }
      const phase = R();
      for (const s of [-1, 1]) {
        const cols = [];
        for (const [q, t, up, sd, f] of rows) {
          const ao = cl(aoB + (1 - aoB) * cl(f * 2.2)), wdt = W;
          // 葉片先稍微往上（V 形），外半段垂下來
          const v1 = det ? 0.5 : 1, c = [];
          const hang = o.hang * (0.5 + 0.6 * f);
          const mid = add(add(q, sd, s * wdt * 0.5 * 0.96), up, wdt * 0.5 * 0.18 - hang * 0.12 * wdt);
          const end = add(add(q, sd, s * wdt * (0.96 - 0.28 * hang)), [0, -1, 0], wdt * hang * 0.62);
          const pts = det ? [[q, 0], [mid, v1], [end, 1]] : [[q, 0], [end, 1]];
          pts.forEach(([x, v], k) => {
            const out = nrm(add(add(up, sd, s * (0.18 + 0.5 * v * hang)), nrm(sub(x, add(cr, [0, -0.9, 0]))), 0.55));
            c.push(g.v(x, out, uvOf(tile, f, 1 - v, 1), [ao * (1 - 0.12 * v), cl(f * f * 0.85 + v * 0.15 * f), phase * 0.98 + 0.01, 1]));
          });
          cols.push(c);
        }
        for (let k = 0; k + 1 < cols.length; k++) for (let j = 0; j + 1 < cols[k].length; j++) {
          const A = cols[k][j], B = cols[k + 1][j], C = cols[k][j + 1], D = cols[k + 1][j + 1];
          if (s > 0) { g.tri(A, B, C); g.tri(B, D, C); } else { g.tri(A, C, B); g.tri(B, C, D); }
        }
      }
    };
    const N = det ? o.fronds : o.fronds1;
    for (let i = 0; i < N; i++) {
      const f = (i + 0.5) / N; // 0 = 最老（最低）、1 = 剛長出來的
      const az = i * 2.399963 + (R() - 0.5) * 0.35;
      const el = -0.42 + 1.82 * f ** 1.05 + (R() - 0.5) * 0.16;
      const L = o.L * (0.86 + 0.2 * Math.sin(Math.PI * cl(f * 1.05)) - 0.22 * cl((f - 0.86) / 0.14)) * (0.93 + R() * 0.14);
      frond(az, el, L, o.W * (0.95 + R() * 0.12) * (det ? 1 : 1.12), (o.droop + (R() - 0.5) * 0.3) * (1.12 - 0.5 * f), o.tile, R(), 0.42 + 0.3 * f, (R() - 0.5) * 0.7);
    }
    const nd = det ? o.dry : Math.ceil(o.dry / 2);
    for (let i = 0; i < nd; i++) frond(i * 2.3 + o.seed + R(), -0.95 - R() * 0.25, o.L * (0.62 + R() * 0.15), o.W * 0.72, 0.75, 'frondDry', R(), 0.5, (R() - 0.5) * 0.9);
    // 椰子：一小串
    if (det) for (let i = 0; i < o.nuts; i++) {
      const az = 0.7 + i * 2.05 + (i % 3) * 0.25, r = 0.24 + (i % 2) * 0.08, c = add(cr, [Math.cos(az) * r, -0.32 - (i % 3) * 0.13, Math.sin(az) * r]);
      const rr = 0.115, rows = [];
      for (let k = 0; k <= 3; k++) { const row = []; for (let j = 0; j <= 5; j++) { const ph = Math.PI * k / 3, th = j / 5 * 6.2832, d = [Math.sin(ph) * Math.cos(th), Math.cos(ph) * 1.2, Math.sin(ph) * Math.sin(th)]; row.push(g.v(add(c, d, rr), nrm(d), uvOf('nut', j / 5, 1 - k / 3), [0.55 + 0.1 * k * 0, 0, 0.5, 0])); } rows.push(row); }
      for (let k = 0; k < 3; k++) for (let j = 0; j < 5; j++) { if (k) g.tri(rows[k][j], rows[k][j + 1], rows[k + 1][j]); if (k < 2) g.tri(rows[k][j + 1], rows[k + 1][j + 1], rows[k + 1][j]); }
    }
    return g;
  };
  return { L0: mk(true), L1: mk(false), trunkR: o.r0 };
}

// ---------- 樹種 ----------
const RAIN = {
  kind: 1, tiles: ['rainA', 'rainB'], bark: 'barkRain', vLen: 1.5, flare: 0.5, bend: false,
  leaves: 14, leafStart: 0.1, squashFrom: 3.2, squash: 0.8, top: 7.0, dome: 0.04, spread: 1.04, cards: 1650, cards1: 520, grow1: 0.9, size: 1.02, clumps: 26, centre: 0.1, ell: [6.2, 3.0], occK: 0.55,
  lift: 0.1, flat: 0.5, jit: 1.15, rMax: 7.4, under: (r) => 4.5 - 0.022 * r * r, segs: [12, 7, 4, 3], segs1: [7, 4, 3],
  branch: { levels: 3, angle: [52, 48, 50], children: [5, 5, 4], force: 0.012, gnarl: [0.05, 0.11, 0.16, 0.12], length: [2.9, 3.6, 2.3, 1.15], radius: [0.36, 0.62, 0.62, 0.6], sections: [7, 7, 5, 3], start: [0.72, 0.3, 0.2], taper: [0.28, 0.55, 0.6, 0.7] },
};
const SMALL = {
  kind: 2, tiles: ['leafA', 'leafB'], bark: 'barkSmall', vLen: 1.3, flare: 0.5, bend: false,
  leaves: 9, leafStart: 0.15, squashFrom: 2.4, squash: 0.95, cards: 620, cards1: 210, grow1: 0.9, size: 0.82, clumps: 13, centre: 0.38, ell: [2.2, 2.0], occK: 0.75,
  lift: 0.15, flat: 0.25, jit: 1.15, rMax: 2.9, under: (r) => 2.25 - 0.05 * r * r, segs: [9, 5, 3, 3], segs1: [6, 3],
  branch: { levels: 3, angle: [42, 46, 45], children: [5, 4, 3], force: 0.02, gnarl: [0.05, 0.12, 0.16, 0.12], length: [2.2, 1.7, 1.1, 0.65], radius: [0.13, 0.6, 0.6, 0.6], sections: [6, 6, 4, 3], start: [0.62, 0.25, 0.15], taper: [0.3, 0.5, 0.6, 0.7] },
};
const br = (b, o) => ({ ...b, ...o, branch: { ...b.branch, ...(o.branch || {}) } });
const DEFS = [
  ['rain1', () => broadleaf(br(RAIN, { seed: 11 }))],
  ['rain2', () => broadleaf(br(RAIN, { seed: 28, branch: { children: [4, 6, 4] } }))],
  ['small1', () => broadleaf(br(SMALL, { seed: 5 }))],
  ['small2', () => broadleaf(br(SMALL, { seed: 17, squash: 0.8, spread: 1.12, rMax: 3.1, branch: { angle: [50, 46, 45] } }))],
  ['small3', () => broadleaf(br(SMALL, { seed: 33, squash: 1.12, spread: 0.92, branch: { angle: [36, 42, 45] } }))],
  ['palm1', () => palm({ seed: 3, h: 7.7, r0: 0.2, r1: 0.105, lean: [0.75, 0.2], fronds: 24, fronds1: 15, dry: 3, nuts: 7, L: 3.9, W: 0.74, droop: 1.5, hang: 0.95, tile: 'frondA' })],
  ['palm2', () => palm({ seed: 8, h: 5.1, r0: 0.23, r1: 0.14, lean: [-0.25, 0.18], fronds: 28, fronds1: 16, dry: 4, nuts: 0, L: 3.3, W: 0.6, droop: 1.35, hang: 0.55, tile: 'frondB' })],
];
const KIND = { rain: 1, small: 2, palm: 0 };
const tilesOf = { rain: ['rainA', 'rainB'], small: ['leafA', 'leafB'], palm: null };
const only = process.env.ONLY;
const out = { tiles: TILES, atlas: [2048, 1024], trees: [] };
for (const [name, f] of DEFS) {
  if (only && !name.startsWith(only)) continue;
  const t0 = Date.now(), r = f();
  const ext = (g) => { let y = 0, rr = 0; for (let i = 0; i < g.p.length; i += 3) { y = Math.max(y, g.p[i + 1]); rr = Math.max(rr, Math.hypot(g.p[i], g.p[i + 2])); } return [y, rr]; };
  const e = ext(r.L0);
  console.log(name, 'L0', r.L0.i.length / 3, 'L1', r.L1.i.length / 3, 'h', e[0].toFixed(2), 'r', e[1].toFixed(2), 'trunk', r.trunkR.toFixed(2), Date.now() - t0 + 'ms');
  out.trees.push({ name, kind: KIND[name.replace(/\d/, '')], trunkR: +r.trunkR.toFixed(3), h: +e[0].toFixed(2), r: +e[1].toFixed(2), lods: [r.L0, r.L1].map((g) => ({ p: g.p.map((x) => +x.toFixed(4)), n: g.n.map((x) => +x.toFixed(3)), u: g.u.map((x) => +x.toFixed(6)), a: g.a.map((x) => +x.toFixed(3)), i: g.i, cards: g.cards, meta: g.meta })) , leaf: tilesOf[name.replace(/\d/, '')] });
}
fs.writeFileSync(path.join(WORK, 'raw.json'), JSON.stringify(out));
