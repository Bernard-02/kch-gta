// 河濱步道（Kuching Waterfront；第 28 版，使用者 2026-12-28：「河濱的那些應該是有一些檔口的…現在感覺空空的，而且河濱的圍欄好像也不太正確」）。
// 照街景的使用者全景和衛星圖（普查筆記在 /home/claude/refs/waterfront/NOTES_WF.md）：
//   黑色鑄鐵欄杆（js/riverrail.js）、灰色水泥收邊、深灰方石地磚上的米黃大渦紋、圓盤帽的黑色燈柱和彩色燈泡串、方尖花盆、
//   三座碼頭亭、亭子之間低一截的浮動碼頭和鋁舷梯、藍燈圓樁、方塔前面下到水邊的石階。
// 檔口、碼頭亭、白塔、鱷魚這些小建築在 js/lm/wf_*.js，擺在哪裡由這裡的 plan.props 決定（world.js 蓋地標的時候一個一個擺）。
// 沿著河岸線量的座標：s = 從西往東的長度、off = 往陸地幾公尺（負的 = 往河裡）。
const THREE = window.THREE;
import { canvasTexture, seeded, mergeColored } from './util.js';
import { railing } from './riverrail.js';

export const LOW = -0.72;              // 浮動碼頭的面（水面 -1.25）
const BAND = [0.9, 10.5];              // 渦紋地磚：從收邊到花圃
const W0 = [-436.7, 118.9], TOWER = [-385, 74], EAST = [190, -121];
const JET = [[-307, -13], [-242, -65], [-178, -105], [112, -150]], ROUND = [-103, -147];
// 步道以外、一樣沿著南岸的兩段：Gambier 河邊也是花欄杆，Riverbank 前面是直條欄杆
const ZONES = [[-745, -509, 'cast'], [189, 482, 'bars']];

export function planRiverside(SOUTH) {
  const n = SOUTH.length, len = [0]; for (let i = 1; i < n; i++) len.push(len[i - 1] + Math.hypot(SOUTH[i][0] - SOUTH[i - 1][0], SOUTH[i][1] - SOUTH[i - 1][1]));
  const raw = (s) => { let i = 0; while (i < n - 2 && len[i + 1] < s) i++; const t = (s - len[i]) / Math.max(1e-6, len[i + 1] - len[i]); return [SOUTH[i][0] + (SOUTH[i + 1][0] - SOUTH[i][0]) * t, SOUTH[i][1] + (SOUTH[i + 1][1] - SOUTH[i][1]) * t]; };
  // 離河岸最近的地方：[s, off]（off > 0 在陸地上）
  const near = (x, y) => { let best = 1e9, s = 0, off = 0; for (let i = 0; i < n - 1; i++) { const a = SOUTH[i], b = SOUTH[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy; if (!L2) continue; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L2)), ex = x - a[0] - dx * t, ey = y - a[1] - dy * t, d = ex * ex + ey * ey; if (d < best) { best = d; s = len[i] + Math.sqrt(L2) * t; off = Math.sqrt(d) * (ex * dy - ey * dx > 0 ? 1 : -1); } } return [s, off]; };
  // 平滑過的方向（前後 5 公尺平均）
  const at = (s, w = 5) => { const p = raw(s), a = raw(s - w), b = raw(s + w), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L; return { x: p[0], y: p[1], tx, ty, nx: ty, ny: -tx }; };
  const pt = (s, off) => { const p = at(s); return [p.x + p.nx * off, p.y + p.ny * off]; };
  const sOf = (q) => near(q[0], q[1])[0];
  const s0 = sOf(W0), sT = sOf(TOWER), s1 = len[SOUTH.reduce((b, q, i) => (Math.hypot(q[0] - EAST[0], q[1] - EAST[1]) < Math.hypot(SOUTH[b][0] - EAST[0], SOUTH[b][1] - EAST[1]) ? i : b), 0)];   // 停在河岸線的頂點上，跟下一段欄杆剛好接起來
  const jet = JET.map((c) => { const s = sOf(c), p = at(s); return { s, p, c: [p.x - p.nx * 6.8, p.y - p.ny * 6.8], to: [p.x - p.nx * 60, p.y - p.ny * 60] }; });
  const tower = (() => { const p = at(sT, 9); return { s: sT, p, c: [p.x + p.nx * 2.9, p.y + p.ny * 2.9], to: [p.x - p.nx * 60, p.y - p.ny * 60] }; })();
  // 方塔前的石階：河岸在白塔那裡有一個缺角，最後 7 公尺改成照前面的方向直直過去，停在白塔的牆角前面
  const sx = sT - 7, stepPt = (s, off) => { const p = at(Math.min(s, sx), 5), d = Math.max(0, s - sx); return [p.x + p.tx * d + p.nx * off, p.y + p.ty * d + p.ny * off]; };
  const corner = [tower.c[0] - tower.p.tx * 2.7 - tower.p.nx * 2.7, tower.c[1] - tower.p.ty * 2.7 - tower.p.ny * 2.7], q0 = stepPt(sx, 0), qp = at(sx);
  const steps = [s0, sx + (corner[0] - q0[0]) * qp.tx + (corner[1] - q0[1]) * qp.ty + 0.5];
  const round = (() => { const s = sOf(ROUND), p = at(s, 9); return { s, p, c: [p.x - p.nx * 3.75, p.y - p.ny * 3.75], to: [p.x - p.nx * 60, p.y - p.ny * 60] }; })();   // 圓亭：半圓的台子伸進河裡
  const gaps = [...jet.map((j) => [j.s - 2.4, j.s + 2.4]), [round.s - 3.3, round.s + 3.3]].sort((a, b) => a[0] - b[0]);              // 欄杆的開口：走進碼頭亭
  // 亭子之間：兩頭舷梯、中間浮動碼頭
  const floats = [[0, 1], [1, 2]].map(([a, b]) => {
    const A = jet[a], B = jet[b], O = 3.1, pa = [A.p.x + A.p.tx * 4 - A.p.nx * O, A.p.y + A.p.ty * 4 - A.p.ny * O], pb = [B.p.x - B.p.tx * 4 - B.p.nx * O, B.p.y - B.p.ty * 4 - B.p.ny * O];
    const L = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]); return { pa, pb, L, ux: (pb[0] - pa[0]) / L, uy: (pb[1] - pa[1]) / L, g: 10 };
  });
  const P = { raw, near, at, pt, stepPt, corner, sOf, s0, s1, sT, jet, round, tower, steps, gaps, floats, BAND, len };
  // ---------- 小建築和檔口擺在哪裡（js/lm/wf_*.js；heritage.js 的 PROPS 登記）：k 種類、s 沿岸的位置、off 離岸幾公尺、f 正面朝河(1)／朝馬路(-1)、r 樹和小東西要讓開的半徑
  // 檔口的年代以 2024-02 的夜景環景為準（最熱鬧的時候）。位置是普查點出來的；棚架和帳篷往馬路那邊挪一點，步道才走得過去
  const put = (k, s, off, r, f = 1) => { const p = at(s, 9), x = p.x + p.nx * off, y = p.y + p.ny * off; return { k, s, off, r, x, y, to: [x - p.nx * 60 * f, y - p.ny * 60 * f] }; };
  const sp = (x, y) => sOf([x, y]);
  P.props = [
    ...jet.map((j) => ({ k: 'wf-jetty', s: j.s, off: -6.8, r: 0, x: j.c[0], y: j.c[1], to: j.to })),
    { k: 'wf-tower', s: tower.s, off: 2.9, r: 5, x: tower.c[0], y: tower.c[1], to: tower.to },
    // 檔口（由西到東）。帳篷擺在台階和欄杆之間，棚架往馬路那邊挪一點，步道才走得過去
    put('wf-kiosk-maroon', sp(-260.2, -70.9), 10.9, 4), put('wf-tent-gula', sp(-240, -80), 7.6, 4),
    put('wf-pergola-long', sp(-229, -94), 15.4, 9.5), put('wf-tent-satay', sp(-226, -88), 6.6, 4), put('wf-kiosk-green', sp(-215, -102), 14.6, 4.4),
    put('wf-tent-souvenir', sp(-203.6, -104.5), 6.6, 4), put('wf-pergola', sp(-202, -111.5), 15.4, 8), put('wf-kiosk-drinks', sp(-189.8, -112.5), 10.8, 3.4), put('wf-table', sp(-173.2, -119.3), 9.8, 1.8),
    put('wf-bags', sp(-319, -32.2), 14.5, 3), put('wf-kebab', sp(-297.4, -39.4), 9.4, 3.2),
    put('wf-chinese-pavilion', sp(-147, -132.5), 10.6, 3.8), put('wf-food-tent', sp(-137, -144) + 1, 16, 8),
    put('wf-corn', sp(-94.2, -164.2), 10.6, 3.6), put('wf-craft', sp(-87, -168) + 0.6, 9.6, 3.4), put('wf-umbrella', sp(-80, -173.2) + 1.6, 10.8, 3.4),
    ...[['gula', 8, -188], ['satay-dark', 34, -184], ['souvenir', 59, -179], ['satay', 83, -168]].map(([k, x, y]) => put('wf-tent-' + k, sp(x, y), 6.8, 4)),   // Hilton 前面那一排帳篷
    put('wf-letters', sp(157, -140), 8.6, 3.8, -1), { k: 'wf-busstop', s: -1, off: 0, r: 7.5, x: -493, y: 87, to: [-493 - 36.1, 87 - 47.9] },   // 立體字正面朝步道和馬路
    { k: 'wf-ticket', s: -1, off: 0, r: 0, x: jet[2].c[0] + 2.4, y: jet[2].c[1] + 1, to: [jet[2].c[0] + 2.4 - 58, jet[2].c[1] + 1 - 15.5] },
    put('wf-toilet', sp(-315, -45), 25.8, 8, -1), { k: 'wf-round', s: round.s, off: -3.75, r: 0, x: round.c[0], y: round.c[1], to: round.to }, { k: 'wf-court', s: -1, off: 0, r: 0, x: -376, y: 42, to: [-376 + 60 * 0.809, 42 + 60 * 0.588] },
    ...[0.24, 0.5, 0.78].map((t) => put('wf-croc', s0 + (sT - 3.6 - s0) * t, -1.6, 0)),
  ];
  const stallS = P.props.filter((q) => q.k.startsWith('wf-') && q.off > 6 && q.off < 16).map((q) => [q.s, q.r]);
  P.busy = (s, w = 1) => stallS.some(([a, r]) => Math.abs(a - s) < r + w);  // 檔口前面不擺長椅
  P.clash = (x, y, m = 0) => P.props.some((q) => q.r && Math.hypot(x - q.x, y - q.y) < q.r + m);
  // 這一點的河岸線歸這裡管（world.js 不要畫舊的矮石牆）
  P.covers = (x, y) => { const [s] = near(x, y); return s > s0 && s < s1; };
  P.zone = (x, y) => { const z = ZONES.find((q) => x > q[0] && x < q[1]); return z && (z[2] === 'bars' || y > 90) ? z[2] : null; };
  // 在步道的範圍裡（樹、路燈、別的小東西不要長進來）
  P.inside = (x, y, r = 0, w = BAND[1]) => { if (x < -450 || x > 205 || y > 130 || y < -210) return false; const [s, off] = near(x, y); return s > s0 - 2 && s < s1 + 2 && off < w + r && off > -13; };
  P.lowAt = (x, z) => { // 浮動碼頭、舷梯的高度；不在上面回傳 undefined
    if (x < -310 || x > -165) return undefined;
    for (const f of floats) { const dx = x - f.pa[0], dy = -z - f.pa[1], u = dx * f.ux + dy * f.uy, v = Math.abs(dx * f.uy - dy * f.ux); if (u < -0.4 || u > f.L + 0.4) continue; const e = Math.min(u, f.L - u); if (e < f.g) { if (v < 0.95) return LOW * Math.max(0, Math.min(1, e / f.g)); } else if (v < 1.95) return LOW; }
    return undefined;
  };
  return P;
}

// 渦紋地磚：一張 19.2 × 9.6 公尺。底是深灰褐小方石（一排一排、稍微歪），上面用米黃方石排成一條起伏的藤蔓和一圈圈的捲。
function paving() {
  const W = 2048, H = 1024, K = W / 19.2, rnd = seeded(77);
  return canvasTexture(W, H, (g) => {
    g.fillStyle = '#4b4540'; g.fillRect(0, 0, W, H);
    const c = 0.1 * K;                                               // 一塊 10 公分
    for (let y = -1; y < H / c + 1; y++) for (let x = -1; x < W / c + 1; x++) { const k = 0.82 + rnd() * 0.36, r = rnd() < 0.18 ? 1.08 : 1, w = c * (0.8 + rnd() * 0.12); g.fillStyle = `rgb(${Math.round(112 * k * r)},${Math.round(103 * k)},${Math.round(97 * k)})`; g.fillRect(x * c + (y & 1 ? c / 2 : 0) + rnd() * 1.4, y * c + Math.sin(x * 0.34) * 2.4 + rnd() * 1.4, w, w); }
    // 沿著一條曲線鋪五排米黃方石
    const vine = (f, L0) => { const N = Math.ceil(L0 / 0.02); let acc = 0, p = f(0); const pts = [p]; for (let i = 1; i <= N; i++) { const q = f(i / N); acc += Math.hypot(q[0] - p[0], q[1] - p[1]); p = q; if (acc >= 0.105) { pts.push(q); acc = 0; } }
      for (const ox of [-19.2, 0, 19.2]) for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i + 1], t = Math.atan2(b[1] - a[1], b[0] - a[0]), m = Math.min(1, Math.min(i, pts.length - 1 - i) / 7);
        g.save(); g.translate((pts[i][0] + ox) * K, pts[i][1] * K); g.rotate(t); const w = 0.27 * K * (0.55 + 0.45 * m); g.fillStyle = '#5a5044'; g.fillRect(-0.056 * K, -w, 0.112 * K, 2 * w);
        const n = m > 0.6 ? 5 : 3; for (let j = 0; j < n; j++) { const k = 0.86 + ((i * 37 + j * 91) % 17) / 17 * 0.26; g.fillStyle = `rgb(${Math.round(192 * k)},${Math.round(172 * k)},${Math.round(133 * k)})`; g.fillRect(-0.046 * K, -w + (2 * w * (j + 0.09)) / n, 0.09 * K, (2 * w * 0.82) / n); } g.restore(); } };
    const T = Math.PI * 2;
    vine((t) => [t * 19.2, 4.8 + 1.7 * Math.sin(t * T * 2)], 24);
    // 捲：從藤蔓往外捲進去（cx, cy 圓心、r 起始半徑、a 起始角、d 方向、n 圈數）
    const curl = (cx, cy, r, a, d, n) => vine((t) => { const q = a + d * t * n * T, R = r * (1 - t * 0.74); return [cx + Math.cos(q) * R, cy + Math.sin(q) * R]; }, r * T * n * 0.65);
    for (let k = 0; k < 2; k++) { const x = k * 9.6; curl(x + 2.4, 3.9, 1.75, Math.PI * 0.42, -1, 1.45); curl(x + 7.2, 5.7, 1.75, -Math.PI * 0.58, -1, 1.45); curl(x + 5.0, 1.55, 1.15, Math.PI * 0.75, 1, 1.3); curl(x + 9.7, 8.05, 1.15, -Math.PI * 0.25, 1, 1.3); }
    g.fillStyle = '#8b867e'; g.fillRect(0, 0, 0.5 * K, H); g.fillStyle = 'rgba(40,36,32,.5)'; g.fillRect(0, 0, 2, H); g.fillRect(0.5 * K, 0, 2, H);   // 灰色水泥橫帶
    for (let i = 0; i < 26; i++) { const x = rnd() * W, y = rnd() * H, r = 60 + rnd() * 190, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(30,26,24,${0.05 + rnd() * 0.12})`); q.addColorStop(1, 'rgba(30,26,24,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
  });
}

export function buildRiverside(scene, world, P, env) {
  const { Batch, COL, add, layer, brick, plank, weather, cover } = env, { pt, at, jet, floats, gaps, steps, tower, s0, s1 } = P;
  const lvl = (q) => world.lvl(q[0], -q[1]), seg = (a, b, y0 = -9, y1 = 1.6) => world.addSeg(a[0], -a[1], b[0], -b[1], false, y0, y1);
  const V = (q, y) => [q[0], y, -q[1]];
  // ---------- 地面：水泥收邊、渦紋地磚；石階那一段鋪紅磚
  {
    const curb = new Batch(), pave = new Batch(), red = new Batch(), up = [0, 1, 0];
    const strip = (B, a, b, o0, o1, col, uv) => { for (let s = a; s < b - 0.01; s += 1.6) { const e = Math.min(b, s + 1.6), p = pt(s, o0), q = pt(e, o0), r = pt(e, o1), t = pt(s, o1); B.quad(V(t, 0), V(r, 0), V(q, 0), V(p, 0), uv(s, e, o0, o1), col, up); } };
    const S0 = tower.s + 3.2;
    strip(curb, S0, s1, 0, BAND[0], COL('#8d8880'), (a, b, c, d) => [a / 3, d / 3, b / 3, c / 3]);
    strip(pave, S0, s1, BAND[0], BAND[1], null, (a, b, c, d) => [(a - S0) / 19.2, 1, (b - S0) / 19.2, 0]);
    strip(red, s0, S0, 0, 9, null, (a, b, c, d) => [a / 3.2, d / 3.2, b / 3.2, c / 3.2]);
    const tex = paving(); tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.ClampToEdgeWrapping; tex.anisotropy = 8;
    add(red, layer(brick.map, 2.1, 0xe8dcd4, { normalMap: brick.normalMap, roughness: 0.86 }));
    add(pave, layer(tex, 2.2, 0xffffff, { roughness: 0.8 }));
    add(curb, layer(null, 2.3, 0xffffff, { vertexColors: true }));
  }
  const B = new Batch(), M = (o) => weather(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide, ...o }), 'wall', 0.6);
  // ---------- 岸壁（步道的邊往下到水裡）
  const wallC = COL('#7f7a72'), wallD = COL('#5f5b54');
  for (let s = tower.s - 3.6; s < s1; s += 2.5) { const a = pt(s, 0), b = pt(Math.min(s1, s + 2.5), 0); B.quad(V(a, -0.5), V(b, -0.5), V(b, 0.02), V(a, 0.02), null, wallC); B.quad(V(a, -2.2), V(b, -2.2), V(b, -0.5), V(a, -0.5), null, wallD); }
  // ---------- 石階：坐得下的矮牆＋六階下到水邊，最外面一條黃褐色的邊
  {
    const c = COL('#8493a0'), d = COL('#74828e'), t = COL('#a3a9ab'), y = COL('#a08a5c'), wal = COL('#9aa3a8');
    const sp = P.stepPt;
    for (let s = steps[0]; s < steps[1] - 0.01; s += 2) {
      const e = Math.min(steps[1], s + 2), Q = (o, h) => [V(sp(s, o), h), V(sp(e, o), h)], face = (o, h0, h1, col) => { const [a0, a1] = Q(o, h0), [b0, b1] = Q(o, h1); B.quad(a0, a1, b1, b0, null, col); }, top = (o0, o1, h, col) => { const [a0, a1] = Q(o0, h), [b0, b1] = Q(o1, h); B.quad(b0, b1, a1, a0, null, col, [0, 1, 0]); };
      face(0.62, -0.02, 0.45, wal); top(0, 0.62, 0.45, t); face(0, -0.2, 0.45, wal);
      for (let k = 0; k < 6; k++) { const o = -0.62 * k, h = -0.2 - 0.185 * k; top(o - 0.62, o, h, k === 5 ? y : c); face(o - 0.62, h - 0.185, h, k === 5 ? y : d); }
    }
    for (const s of steps) { const a = sp(s, 0.62), b = sp(s, 0); B.quad(V(a, 0), V(b, 0), V(b, 0.45), V(a, 0.45), null, wal); for (let k = 0; k < 6; k++) { const p = sp(s, -0.62 * k), q = sp(s, -0.62 * (k + 1)), h = -0.2 - 0.185 * k; B.quad(V(p, -2), V(q, -2), V(q, h), V(p, h), null, d); } }
    for (let s = steps[0]; s < steps[1]; s += 4) seg(sp(s, 0.62), sp(Math.min(steps[1], s + 4), 0.62));
    // 矮牆轉個彎接到白塔的牆角
    { const a = sp(steps[1] - 0.31, 0.62), b = P.corner, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, R = (o, w) => [a[0] + ux * o - uy * w, a[1] + uy * o + ux * w], A = R(-0.3, -0.31), C1 = R(L, -0.31), D1 = R(L, 0.31), E = R(-0.3, 0.31);
      B.quad(V(E, 0.452), V(D1, 0.452), V(C1, 0.452), V(A, 0.452), null, t, [0, 1, 0]); B.quad(V(A, -1.4), V(C1, -1.4), V(C1, 0.452), V(A, 0.452), null, wal); B.quad(V(D1, -1.4), V(E, -1.4), V(E, 0.452), V(D1, 0.452), null, wal);
      seg(sp(steps[1] - 0.62, 0.62), b); seg([tower.c[0] + tower.p.tx * 2.7 - tower.p.nx * 2.7, tower.c[1] + tower.p.ty * 2.7 - tower.p.ny * 2.7], pt(tower.s + 3.2, 0.4)); }
  }
  // ---------- 浮動碼頭、鋁舷梯、藍燈圓樁
  const rails = [], alu = new Batch(), deck = new Batch(), piles = [];
  const box = (T, p, ux, uy, x0, x1, w0, w1, y0a, y1a, y0b, y1b, col) => { // 沿 (ux, uy) 的長方塊；兩頭的高度可以不一樣（斜的舷梯）
    const q = (x, w) => [p[0] + ux * x - uy * w, p[1] + uy * x + ux * w], A = q(x0, w0), Bq = q(x1, w0), Cq = q(x1, w1), D = q(x0, w1);
    T.quad(V(A, y0a), V(Bq, y0b), V(Bq, y1b), V(A, y1a), null, col); T.quad(V(Cq, y0b), V(D, y0a), V(D, y1a), V(Cq, y1b), null, col); T.quad(V(A, y1a), V(Bq, y1b), V(Cq, y1b), V(D, y1a), null, col); T.quad(V(D, y0a), V(A, y0a), V(A, y1a), V(D, y1a), null, col); T.quad(V(Bq, y0b), V(Cq, y0b), V(Cq, y1b), V(Bq, y1b), null, col); };
  const dark = COL('#3a3733'), steel = COL('#9da1a2'), silver = COL('#b4b8bb');
  for (const f of floats) {
    const { pa, ux, uy, L, g } = f, at2 = (x, w) => [pa[0] + ux * x - uy * w, pa[1] + uy * x + ux * w];
    box(B, pa, ux, uy, g, L - g, -1.8, 1.8, -1.55, LOW - 0.03, -1.55, LOW - 0.03, dark);
    for (const w of [-1.8, 1.68]) box(alu, pa, ux, uy, g, L - g, w, w + 0.12, LOW - 0.1, LOW + 0.05, LOW - 0.1, LOW + 0.05, steel);
    for (let x = g; x < L - g - 0.01; x += 4) { const e = Math.min(L - g, x + 4), a = at2(x, -1.68), b = at2(e, -1.68), c = at2(e, 1.68), d = at2(x, 1.68); deck.quad(V(a, LOW), V(b, LOW), V(c, LOW), V(d, LOW), [x / 2, 0, e / 2, 1.68], null, [0, 1, 0]); }
    for (let x = g + 3; x < L - g - 1; x += 6) for (const w of [-1.55, 1.55]) box(alu, pa, ux, uy, x, x + 0.3, w - 0.05, w + 0.05, LOW, LOW + 0.14, LOW, LOW + 0.14, steel);   // 繫船的角
    for (const m of [0, 1]) { // 兩頭的舷梯
      const p = m ? f.pb : pa, vx = m ? -ux : ux, vy = m ? -uy : uy, a = 0.02, b = LOW + 0.04;
      box(alu, p, vx, vy, -0.1, g, -0.75, 0.75, a - 0.14, a, b - 0.14, b, silver);
      for (const w of [-0.78, 0.74]) { for (const h of [0.5, 1.0]) box(alu, p, vx, vy, 0, g + 0.3, w, w + 0.045, a + h - 0.025, a + h + 0.025, b + h - 0.025, b + h + 0.025, silver); for (let x = 0; x <= g + 0.1; x += 1.25) { const y = a + (b - a) * x / g; box(alu, p, vx, vy, x, x + 0.045, w, w + 0.045, y, y + 1, y, y + 1, silver); } }
      const e = (x, w) => [p[0] + vx * x - vy * w, p[1] + vy * x + vx * w];
      for (const w of [-0.95, 0.95]) seg(e(0.1, w), e(g, w)); for (const s of [-1, 1]) seg(e(g, 0.95 * s), e(g, 1.85 * s));
    }
    seg(at2(g, -1.85), at2(L - g, -1.85)); seg(at2(g, 1.85), at2(L - g, 1.85));
    for (let x = g + 2; x < L - g; x += 11) for (const d of [0, 0.75]) piles.push(at2(x + d, 2.15));
  }
  add(B, M(), true);
  add(alu, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.38, metalness: 0.5, side: THREE.DoubleSide }), true);
  add(deck, weather(new THREE.MeshStandardMaterial({ map: plank.map, normalMap: plank.normalMap, roughness: 0.8, color: 0xa89a8c }), 'ground', 0.8));
  // ---------- 欄杆：沿著岸（離邊 40 公分）、碼頭亭三面
  const G = [[tower.s - 3.6, tower.s + 3.2], ...gaps].sort((a, b) => a[0] - b[0]); let s = G[0][1];
  const line = (a, b) => { const q = [[...pt(a, 0.4), 0]]; for (let i = 0; i < P.len.length; i++) if (P.len[i] > a + 2.4 && P.len[i] < b - 2.4) { const p = q[q.length - 1], c = pt(P.len[i], 0.4); if (Math.hypot(c[0] - p[0], c[1] - p[1]) > 2.4) q.push([...c, 0]); } q.push([...pt(b, 0.4), 0]); return q; };
  for (const g of [...G.slice(1), [s1, s1]]) { rails.push(line(s, g[0])); s = g[1]; }
  for (const j of jet) {
    const L = (x, z) => [j.c[0] + j.p.tx * x - j.p.nx * z, j.c[1] + j.p.ty * x - j.p.ny * z], y = 0.02;  // x 往東、z 往河
    const K = (...q) => rails.push(q.map(([x, z]) => [...L(x, z), y]));
    const hasE = floats.some((f) => f.pa && Math.hypot(f.pa[0] - L(4, -3.7)[0], f.pa[1] - L(4, -3.7)[1]) < 2), hasW = floats.some((f) => Math.hypot(f.pb[0] - L(-4, -3.7)[0], f.pb[1] - L(-4, -3.7)[1]) < 2);
    for (const [m, has] of [[1, hasE], [-1, hasW]]) { const X = 3.85 * m; if (has) { K([2.4 * m, -7.2], [X, -6.35], [X, -4.65]); K([X, -2.75], [X, 3.85], [1.1 * m, 3.85]); } else K([2.4 * m, -7.2], [X, -6.35], [X, 3.85], [1.1 * m, 3.85]); }
    seg(L(-1.1, 3.95), L(1.1, 3.95)); // 正面上船的開口：走不出去
  }
  for (const r of rails) for (let i = 0; i < r.length - 1; i++) seg(r[i], r[i + 1]);
  seg(pt(s1, 0.4), pt(s1, -0.6));
  railing(scene, world, rails.concat(env.cast || []), env.bars || []);   // cast、bars：步道以外的兩段（world.js 河岸那一圈收集的）
  // ---------- 燈柱、燈泡串、花盆、垃圾桶、長椅（都是 nearInst：只畫附近看得到的）
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), one = new THREE.Vector3(1, 1, 1);
  const mtx = (q, y, h = 0, k = 1) => { q4.setFromAxisAngle(UP, h); return new THREE.Matrix4().compose(new THREE.Vector3(q[0], y, -q[1]), q4, one.set(k, k, k)); };
  const put = (list, q, h = 0, k = 1) => list.push([q[0], -q[1], mtx(q, lvl(q), h, k)]);
  const clear = (s0, r = 3.2) => jet.every((j) => Math.abs(j.s - s0) > r) && Math.abs(P.round.s - s0) > r + 1.2 && Math.abs(tower.s - s0) > 5;
  const lamps = [], pots = [], bins = [], seats = [], bulbs = [], wires = [], rnd = seeded(5);
  let last = null;
  const lampAt = (s, off) => { const p = at(s), q = pt(s, off); put(lamps, q, Math.atan2(p.ty, p.tx)); world.addCircle(q[0], -q[1], 0.14); const top = [q[0], lvl(q) + 4.45, -q[1]];
    if (last && Math.hypot(last[0] - top[0], last[2] - top[2]) < 14.5) { const n = 11; let pr = last; for (let i = 1; i <= n; i++) { const t = i / n, c = [last[0] + (top[0] - last[0]) * t, last[1] + (top[1] - last[1]) * t - 0.55 * 4 * t * (1 - t), last[2] + (top[2] - last[2]) * t]; wires.push(...pr, ...c); pr = c; if (i < n) bulbs.push([c[0], c[2], new THREE.Matrix4().makeTranslation(c[0], c[1] - 0.07, c[2]), i]); } } last = top; };
  for (let s = tower.s + 9; s < s1 - 2; s += 12) lampAt(clear(s) ? s : s + 4.4, 1.35);
  last = null; for (let s = steps[0] + 4; s < steps[1] - 4; s += 13) lampAt(s, 8.6);
  for (let s = tower.s + 13.6; s < s1 - 2; s += 8) if (clear(s, 4)) { const q = pt(s, 1.15); put(pots, q, rnd() * 3, 0.92 + rnd() * 0.16); world.addCircle(q[0], -q[1], 0.32); }
  for (let s = tower.s + 20, i = 0; s < s1 - 6; s += 15, i++) { const p = at(s), h = Math.atan2(p.ty, p.tx), q = pt(s, 9.9), b = pt(s + 1.7, 9.9); if (P.busy(s, 2) || (cover && (cover(q[0], -q[1]) || cover(b[0], -b[1])))) continue; put(seats, q, h); put(bins, b, h); for (const d of [-0.55, 0, 0.55]) world.addCircle(q[0] + p.tx * d, -(q[1] + p.ty * d), 0.3); world.addCircle(b[0], -b[1], 0.28); }
  const blk = 0x23272c, cyl = (r0, r1, h, n, y, x = 0, z = 0) => new THREE.CylinderGeometry(r0, r1, h, n).translate(x, y + h / 2, z), bx = (w, h, d, x, y, z) => new THREE.BoxGeometry(w, h, d).translate(x, y, z);
  const lampG = (n) => mergeColored([[cyl(0.1, 0.22, 0.34, n, 0), blk], [cyl(0.075, 0.09, 0.5, n, 0.34), blk], [cyl(0.05, 0.065, 4.0, n, 0.84), blk], [cyl(0.09, 0.05, 0.1, n, 4.84), blk], [cyl(0.14, 0.11, 0.42, n, 4.94), 0xf4f1e2], [cyl(0.05, 0.52, 0.13, n * 2, 5.36), 0x3a4046], [cyl(0.52, 0.5, 0.035, n * 2, 5.33), 0x2b3036], [cyl(0.03, 0.05, 0.09, n, 5.49), blk], [bx(0.95, 0.035, 0.035, 0.42, 4.45, 0), blk]]);
  const potG = (() => { const list = [[new THREE.CylinderGeometry(0.36, 0.25, 0.9, 4, 1).rotateY(Math.PI / 4).translate(0, 0.45, 0), 0x3b3b3e], [new THREE.CylinderGeometry(0.39, 0.38, 0.08, 4, 1).rotateY(Math.PI / 4).translate(0, 0.9, 0), 0x2f2f32], [new THREE.CylinderGeometry(0.32, 0.32, 0.02, 4, 1).rotateY(Math.PI / 4).translate(0, 0.945, 0), 0x4a3426], [cyl(0.02, 0.035, 0.6, 5, 0.9), 0x5a4332]]; const r = seeded(3); // 小樹：幾根細枝，葉子是一片一片的小菱形
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + r() * 0.5, t = 0.3 + r() * 0.3; list.push([new THREE.CylinderGeometry(0.008, 0.014, 0.55, 3, 1, true).translate(0, 0.27, 0).rotateZ(t).rotateY(a).translate(0, 1.3 + r() * 0.12, 0), 0x5a4332]); }
    for (let i = 0; i < 170; i++) { const a = r() * 6.28, h = r(), d = (0.12 + 0.34 * Math.sin(Math.min(1, h * 1.25) * Math.PI * 0.86)) * Math.sqrt(r()), k = 0.055 + r() * 0.035, q = new THREE.PlaneGeometry(k * 1.5, k).rotateZ(r() * 3).rotateX(-0.5 - r()).rotateY(r() * 6.28).translate(Math.cos(a) * d, 1.36 + h * 0.72, Math.sin(a) * d), n = q.attributes.normal; for (let v = 0; v < 4; v++) n.setXYZ(v, Math.cos(a) * 0.5, 0.8, Math.sin(a) * 0.5); list.push([q, [0x4a1420, 0x36101a, 0x5a2226, 0x2c3a1a][i % 4]]); }
    return mergeColored(list); })();
  const binG = mergeColored([[cyl(0.24, 0.21, 0.78, 12, 0.05), 0xe06a1c], [cyl(0.26, 0.26, 0.06, 12, 0.8), 0xc95610], [cyl(0.2, 0.26, 0.12, 12, 0.86), 0xe06a1c], [cyl(0.215, 0.215, 0.06, 12, 0), 0x2b2b2b], [bx(0.3, 0.13, 0.02, 0, 0.62, 0.232), 0x1d1d1d]]);
  const seatG = mergeColored([...[-0.7, 0.7].flatMap((x) => [[bx(0.05, 0.43, 0.05, x, 0.215, 0.2), blk], [bx(0.05, 0.84, 0.05, x, 0.42, -0.2), blk], [bx(0.05, 0.05, 0.5, x, 0.42, 0), blk], [bx(0.05, 0.05, 0.42, x, 0.64, 0.02), blk]]), ...[-0.15, -0.03, 0.09, 0.21].map((z) => [bx(1.55, 0.035, 0.1, 0, 0.455, z), 0x8a5a36]), ...[0.58, 0.7, 0.82].map((y) => [bx(1.55, 0.09, 0.03, 0, y, -0.225), 0x8a5a36])]);
  const vc = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: THREE.DoubleSide }), ins = (g, mat, l, r, r0, cast) => { if (!l.length) return null; const im = new THREE.InstancedMesh(g, mat, l.length); im.castShadow = !!cast; im.receiveShadow = true; scene.add(im); world.nearInst(im, l, r, r0); return im; };
  ins(lampG(8), vc, lamps, 60, 0, true); ins(lampG(5), vc, lamps, 420, 60); ins(potG, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.5 }), pots, 110, 0, true); ins(binG, vc, bins, 90, 0, true); ins(seatG, vc, seats, 100, 0, true);
  const pileG = mergeColored([[cyl(0.17, 0.17, 2.7, 10, -2.3), 0x1f2226], [cyl(0.2, 0.2, 0.05, 10, 0.4), 0x1f2226], [cyl(0.15, 0.15, 0.36, 10, 0.45), 0xbcd8ff], [cyl(0.05, 0.21, 0.09, 10, 0.81), 0x1f2226]]);
  ins(pileG, vc, piles.map((q) => [q[0], -q[1], mtx(q, 0)]), 200, 0, true);
  { // 燈泡：六種顏色輪流；線是一條一條的細線
    const cols = [0xfff2c4, 0xff5a4a, 0x55b6ff, 0xffc93c, 0x63d07a, 0xff8ad0], g = new THREE.OctahedronGeometry(0.075, 0);
    cols.forEach((c, k) => ins(g, new THREE.MeshBasicMaterial({ color: c, toneMapped: false }), bulbs.filter((b) => b[3] % 6 === k), 110, 0));
    const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wires, 3)); scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x2b2b2e })));
  }
  world.riverStat = { rails: rails.length, lamps: lamps.length, pots: pots.length, bulbs: bulbs.length, seats: seats.length };
}
