// 河濱步道的黑色鑄鐵欄杆（第 28 版；使用者 2026-12-28：「河濱的圍欄好像也不太正確」。對照街景的使用者全景：黑色鑄鐵、
// 圓管扶手、一根有球頂一根沒有的立柱交錯，兩根立柱中間一片花格：左右兩格，每格一個十字圓圈、四個角各一段弧）。
// 用法：railing(scene, world, runs)：runs = [[[東, 北, 高], …], …] 一條一條的折線（扶手沿著它走）。
// 近的（35 公尺內）是真的一根一根的鐵條，遠的花格是一張透明貼圖——全部用 world.nearInst，只畫附近、看得到的。
const THREE = window.THREE;
import { canvasTexture } from './util.js';

export const UNIT = 1.56;                              // 立柱的間距（公尺）
const Y0 = 0.17, Y1 = 0.88, RAIL = 1.0, A = 0.1, B = UNIT - 0.1;   // 花格的下緣、上緣、扶手中心高、花格左右兩邊
const IRON = 0x24272a;

class Soup { // 三角形收集器（平面著色）
  constructor() { this.p = []; this.n = []; }
  quad(a, b, c, d, n) { this.p.push(...a, ...b, ...c, ...a, ...c, ...d); for (let i = 0; i < 6; i++) this.n.push(...n); }
  // 花格裡的一根鐵條：在 z = 0 的面上從 (x0, y0) 到 (x1, y1)，寬 w、厚 t，前後兩面和上下兩面
  bar(x0, y0, x1, y1, w, t) {
    const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, nx = -uy * w / 2, ny = ux * w / 2, h = t / 2;
    const P = (x, y, s, z) => [x + nx * s, y + ny * s, z];
    this.quad(P(x0, y0, -1, h), P(x1, y1, -1, h), P(x1, y1, 1, h), P(x0, y0, 1, h), [0, 0, 1]);
    this.quad(P(x1, y1, -1, -h), P(x0, y0, -1, -h), P(x0, y0, 1, -h), P(x1, y1, 1, -h), [0, 0, -1]);
    this.quad(P(x0, y0, 1, h), P(x1, y1, 1, h), P(x1, y1, 1, -h), P(x0, y0, 1, -h), [-uy, ux, 0]);
    this.quad(P(x0, y0, -1, -h), P(x1, y1, -1, -h), P(x1, y1, -1, h), P(x0, y0, -1, h), [uy, -ux, 0]);
  }
  arc(cx, cy, r, a0, a1, n, w, t) { for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; this.bar(cx + Math.cos(p) * r, cy + Math.sin(p) * r, cx + Math.cos(q) * r, cy + Math.sin(q) * r, w, t); } }
  // 沿 y 軸轉一圈的東西：prof = [[半徑, 高], …]
  lathe(prof, seg, x = 0) {
    for (let i = 0; i < prof.length - 1; i++) { const [r0, y0] = prof[i], [r1, y1] = prof[i + 1], ny = r0 - r1, nr = y1 - y0, L = Math.hypot(ny, nr) || 1;
      for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, b = (k + 1) / seg * Math.PI * 2, m = (a + b) / 2, P = (r, y, t) => [x + Math.cos(t) * r, y, -Math.sin(t) * r]; this.quad(P(r0, y0, a), P(r0, y0, b), P(r1, y1, b), P(r1, y1, a), [Math.cos(m) * nr / L, ny / L, -Math.sin(m) * nr / L]); } }
  }
  geo(sx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); return g; }
}
// 花格的線條（真的鐵條和貼圖用同一份）：bar(x0,y0,x1,y1,寬)、arc(cx,cy,r,起,止,段,寬)
function lattice(bar, arc) {
  const c = (B - A) / 2, h = Y1 - Y0, my = (Y0 + Y1) / 2, f = 0.03, w = 0.02;
  bar(A, Y0, B, Y0, f); bar(A, Y1, B, Y1, f); bar(A, Y0, A, Y1, f); bar(B, Y0, B, Y1, f);
  bar(A, my, B, my, w); bar(A + c, Y0, A + c, Y1, f);
  for (let k = 0; k < 2; k++) {
    const x0 = A + c * k, x1 = x0 + c, mx = x0 + c / 2, R = 0.185, r = 0.18;
    bar(mx, Y0, mx, Y1, w); arc(mx, my, R, 0, Math.PI * 2, 16, w);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      const px = sx < 0 ? x0 : x1, py = sy < 0 ? Y0 : Y1, a = sx < 0 ? (sy < 0 ? 0 : -Math.PI / 2) : (sy < 0 ? Math.PI / 2 : Math.PI);
      arc(px, py, r, a, a + Math.PI / 2, 5, w);
      const dx = px - mx, dy = py - my, L = Math.hypot(dx, dy), s = R / L, e = (L - r) / L; bar(mx + dx * s, my + dy * s, mx + dx * e, my + dy * e, w);
    }
  }
}
const SPIKE = { ball: [[0.052, 0.94], [0.07, 0.96], [0.07, 1.055], [0.045, 1.075], [0.036, 1.095], [0.066, 1.135], [0.07, 1.17], [0.05, 1.215], [0.001, 1.235]], plain: [[0.052, 0.94], [0.062, 0.965], [0.062, 1.045], [0.03, 1.07], [0.001, 1.075]] };
function post(kind, seg) {
  const S = new Soup(), low = seg < 8;
  // 底座：方的鐵板，上面一段四角錐
  const sq = (r0, y0, r1, y1) => { for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2, b = a + Math.PI / 2, P = (r, y, t) => [Math.cos(t) * r * 1.414, y, -Math.sin(t) * r * 1.414], m = (a + b) / 2, nr = y1 - y0, ny = r0 - r1, L = Math.hypot(nr, ny) || 1; S.quad(P(r0, y0, a), P(r0, y0, b), P(r1, y1, b), P(r1, y1, a), [Math.cos(m) * nr / L, ny / L, -Math.sin(m) * nr / L]); } };
  if (low) sq(0.11, 0, 0.06, 0.16); else { sq(0.12, 0, 0.12, 0.025); sq(0.12, 0.025, 0.085, 0.03); sq(0.085, 0.03, 0.055, 0.15); }
  S.lathe(low ? [[0.05, 0.14], [0.05, 0.94]] : [[0.052, 0.13], [0.07, 0.16], [0.07, 0.185], [0.05, 0.2], [0.047, 0.84], [0.066, 0.855], [0.066, 0.885], [0.05, 0.9], [0.052, 0.94]], seg);
  S.lathe(low ? (kind === 'ball' ? [[0.05, 0.94], [0.066, 0.97], [0.05, 1.08], [0.07, 1.15], [0.001, 1.235]] : [[0.05, 0.94], [0.062, 1.0], [0.001, 1.07]]) : SPIKE[kind], seg);
  return S.geo();
}
function span(near) { // 一段扶手＋花格（近的）
  const S = new Soup(), seg = near ? 8 : 5, r = 0.042;
  for (let k = 0; k < seg; k++) { const a = k / seg * Math.PI * 2, b = (k + 1) / seg * Math.PI * 2, m = (a + b) / 2, P = (x, t) => [x, RAIL + Math.sin(t) * r, Math.cos(t) * r]; S.quad(P(0, a), P(UNIT, a), P(UNIT, b), P(0, b), [0, Math.sin(m), Math.cos(m)]); }
  if (near) lattice((x0, y0, x1, y1, w) => S.bar(x0, y0, x1, y1, w, 0.022), (cx, cy, R, a0, a1, n, w) => S.arc(cx, cy, R, a0, a1, n, w, 0.018));
  return S.geo();
}

// 直條欄杆（Riverbank 前面的水泥平台）：扁的扶手、上下兩根橫桿、每 13 公分一根直條
const barsLine = (bar) => { bar(0, 0.16, UNIT, 0.16, 0.035); bar(0, 0.9, UNIT, 0.9, 0.035); for (let x = 0.13; x < UNIT - 0.05; x += 0.13) bar(x, 0.16, x, 0.9, 0.02); };
function barSpan(near) {
  const S = new Soup(), bx = (x0, x1, y0, y1, w) => { S.quad([x0, y1, w], [x1, y1, w], [x1, y1, -w], [x0, y1, -w], [0, 1, 0]); S.quad([x0, y0, w], [x1, y0, w], [x1, y1, w], [x0, y1, w], [0, 0, 1]); S.quad([x1, y0, -w], [x0, y0, -w], [x0, y1, -w], [x1, y1, -w], [0, 0, -1]); S.quad([x1, y0, w], [x1, y0, -w], [x1, y1, -w], [x1, y1, w], [1, 0, 0]); S.quad([x0, y0, -w], [x0, y0, w], [x0, y1, w], [x0, y1, -w], [-1, 0, 0]); };
  bx(0, UNIT, 1.04, 1.09, 0.045); bx(-0.03, 0.03, 0, 1.04, 0.03);
  if (near) barsLine((x0, y0, x1, y1, w) => S.bar(x0, y0, x1, y1, w, 0.02));
  return S.geo();
}

export function railing(scene, world, runs, bars = []) {
  const list = { span: [], ball: [], plain: [], bar: [] }, m4 = new THREE.Matrix4(), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3();
  const put = (key, x, y, z, ux, uz, sx = 1, slope = 0) => { X.set(ux * sx, slope * sx, uz * sx); Z.set(-uz, 0, ux); m4.makeBasis(X, Y, Z).setPosition(x, y, z); list[key].push([x + ux * 0.8, z + uz * 0.8, m4.clone()]); };
  for (const [set, B2] of [[runs, false], [bars, true]]) for (const run of set) {
    let k = 0; const last = run.length - 1;
    for (let i = 0; i < last; i++) {
      const a = run[i], b = run[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
      const n = Math.max(1, Math.round(L / UNIT)), s = L / n / UNIT, ux = (b[0] - a[0]) / L, uz = -(b[1] - a[1]) / L, dy = ((b[2] || 0) - (a[2] || 0)) / L;
      for (let j = 0; j < n; j++) { const t = j / n, x = a[0] + (b[0] - a[0]) * t, z = -(a[1] + (b[1] - a[1]) * t), y = (a[2] || 0) + ((b[2] || 0) - (a[2] || 0)) * t; if (B2) { put('bar', x, y, z, ux, uz, s, dy); continue; } put('span', x, y, z, ux, uz, s, dy); put(k % 2 ? 'plain' : 'ball', x, y, z, ux, uz); k++; }
      if (i === last - 1 && !B2) put(k % 2 ? 'plain' : 'ball', b[0], b[2] || 0, -b[1], ux, uz);
    }
  }
  const iron = new THREE.MeshStandardMaterial({ color: IRON, roughness: 0.52, metalness: 0.3, side: THREE.DoubleSide });
  const inst = (g, mat, l, r, r0, o = {}) => { if (!l.length) return; const im = new THREE.InstancedMesh(g, mat, l.length); im.castShadow = !!o.cast; im.receiveShadow = true; if (o.order) im.renderOrder = o.order; im.name = 'riverrail'; scene.add(im); world.nearInst(im, l, r, r0); };
  const NEAR = 34;
  inst(span(true), iron, list.span, NEAR, 0, { cast: true });
  inst(span(false), iron, list.span, 420, NEAR);
  for (const k of ['ball', 'plain']) { inst(post(k, 9), iron, list[k], NEAR, 0, { cast: true }); inst(post(k, 5), iron, list[k], 420, NEAR); }
  inst(barSpan(true), iron, list.bar, NEAR, 0, { cast: true }); inst(barSpan(false), iron, list.bar, 420, NEAR);
  // 遠的花格：一張透明貼圖
  const W = 512, H = 256, X2 = (x) => (x - A + 0.02) / (B - A + 0.04) * W, Y2 = (y) => (1 - (y - Y0 + 0.02) / (Y1 - Y0 + 0.04)) * H, kx = W / (B - A + 0.04), ky = H / (Y1 - Y0 + 0.04);
  const tex = canvasTexture(W, H, (g) => {
    g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(36,39,42,0.01)'; g.fillRect(0, 0, W, H); g.strokeStyle = '#24272a';
    lattice((x0, y0, x1, y1, w) => { g.lineWidth = w * kx * 1.1; g.beginPath(); g.moveTo(X2(x0), Y2(y0)); g.lineTo(X2(x1), Y2(y1)); g.stroke(); },
      (cx, cy, R, a0, a1, n, w) => { g.lineWidth = w * kx * 1.1; g.beginPath(); g.ellipse(X2(cx), Y2(cy), R * kx, R * ky, 0, -a1, -a0); g.stroke(); });
  });
  tex.anisotropy = 8;
  const pg = new THREE.PlaneGeometry(B - A + 0.04, Y1 - Y0 + 0.04).translate((A + B) / 2, (Y0 + Y1) / 2, 0);
  inst(pg, new THREE.MeshStandardMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.6 }), list.span, 420, NEAR, { order: 2 });
  if (list.bar.length) {
    const bt = canvasTexture(256, 128, (g) => { g.clearRect(0, 0, 256, 128); g.fillStyle = 'rgba(36,39,42,0.01)'; g.fillRect(0, 0, 256, 128); g.strokeStyle = '#2b2e31'; const X = (x) => x / UNIT * 256, Y = (y) => (1 - (y - 0.14) / 0.78) * 128; barsLine((x0, y0, x1, y1, w) => { g.lineWidth = Math.max(3, w * 164); g.beginPath(); g.moveTo(X(x0), Y(y0)); g.lineTo(X(x1), Y(y1)); g.stroke(); }); });
    bt.anisotropy = 8;
    inst(new THREE.PlaneGeometry(UNIT, 0.78).translate(UNIT / 2, 0.53, 0), new THREE.MeshStandardMaterial({ map: bt, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: 0.6 }), list.bar, 420, NEAR, { order: 2 });
  }
  world.railStat = { span: list.span.length, ball: list.ball.length, plain: list.plain.length, bar: list.bar.length };
}
