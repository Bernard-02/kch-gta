// 印度街（Jalan India）徒步街的頂蓋：街中央一排白色的樹狀鋼柱，撐著一片半透明的採光罩（白色和青綠色的板子交錯）。
// 參考：/home/claude/refs/landmarks/indiastreet_roof.jpg、indiastreet_search.jpg
// pz：kuching.json 的 plazas 裡那一筆（c 中線 [東, 北, …]、w 寬度）。這不是一棟建築，由 heritage.js 的 cover() 呼叫。
import { C, shade, cyl, rod, fan, Frame } from '../lmkit.js';

export default function build(pz, kit) {
  const line = []; for (let i = 0; i < pz.c.length; i += 2) line.push([pz.c[i], -pz.c[i + 1]]); // 世界座標 [x, z]
  const hw = pz.w / 2 - 0.35, EDGE = 8.5, MID = 9.75, TOP = 10.3, STEP = 3.0;
  const white = shade(C('#ffffff'), 1.25), steel = shade(C('#f4f5f2'), 1.15), teal = C('#7fd6cc'), mint = C('#c9f0e4'), grey = C('#b9b6ad');
  // 沿中線每 STEP 公尺一個斷面
  const st = [];
  for (let i = 0; i < line.length - 1; i++) {
    const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / STEP));
    for (let k = i ? 1 : 0; k <= n; k++) { const t = k / n; st.push({ x: a[0] + (b[0] - a[0]) * t, z: a[1] + (b[1] - a[1]) * t, ux: (b[0] - a[0]) / L, uz: (b[1] - a[1]) / L }); }
  }
  // 轉角的地方方向取前後兩段的平均，板子才接得起來
  for (let i = 1; i < st.length - 1; i++) { const dx = st[i + 1].x - st[i - 1].x, dz = st[i + 1].z - st[i - 1].z, l = Math.hypot(dx, dz) || 1; st[i].ux = dx / l; st[i].uz = dz / l; }
  const OFF = [-1, -0.5, 0, 0.5, 1], HT = [EDGE, MID, TOP, MID, EDGE];
  // 斷面上第 j 個點：往街的右手邊（朝前進方向看）偏 OFF[j] × hw；每隔一個斷面高低差一點，看起來是一摺一摺的
  const pt = (i, j) => { const s = st[i], zig = (i & 1 ? 0.22 : -0.22) * (j === 2 ? 1 : j === 1 || j === 3 ? -1 : 0); return [s.x - s.uz * OFF[j] * hw, HT[j] + zig, s.z + s.ux * OFF[j] * hw]; };
  const K = (i, name) => kit.core.get(st[i].x, st[i].z, name);
  for (let i = 0; i < st.length - 1; i++) {
    const R = K(i, 'canopy'), S = K(i, 'prop');
    for (let j = 0; j < 4; j++) {
      const a = pt(i, j), b = pt(i, j + 1), c = pt(i + 1, j + 1), d = pt(i + 1, j), h = (i * 7 + j * 13) % 11;
      // 每一格切成兩片三角形，顏色交錯；偶爾空一片（透天）
      const c1 = h % 3 === 0 ? teal : h % 3 === 1 ? white : mint, c2 = (h + 1) % 4 === 0 ? teal : white;
      if (h !== 5) fan(R, (i + j) & 1 ? [a, d, c] : [a, d, b], c1);
      if (h !== 8) fan(R, (i + j) & 1 ? [a, c, b] : [b, d, c], c2);
    }
    // 鋼架：兩側邊樑、中脊、每個斷面一道肋
    for (const j of [0, 2, 4]) rod(S, pt(i, j), pt(i + 1, j), 0.07, 0.07, steel, { seg: 4 });
    if (i % 2 === 0) for (let j = 0; j < 4; j++) rod(S, pt(i, j), pt(i, j + 1), 0.05, 0.05, steel, { seg: 4 });
  }
  // 樹狀柱：每 12 公尺一根，立在街中央，上面分岔撐住採光罩
  for (let i = 2; i < st.length - 2; i += 4) {
    const s = st[i], S = K(i, 'prop'), F = new Frame(s.x, s.z, s.ux, s.uz, -s.uz, s.ux);
    cyl(S, F, 0, 0, 0.42, 0.42, 0, 0.45, grey, { seg: 8, top: true, m: 0 });
    cyl(S, F, 0, 0, 0.24, 0.19, 0.45, 6.3, steel, { seg: 8, m: 0, k0: 0.9 });
    const fork = [s.x, 6.1, s.z];
    for (const [di, j] of [[-1, 1], [-1, 3], [1, 1], [1, 3], [-1, 2], [1, 2], [0, 0], [0, 4]]) {
      const tip = pt(i + di, j);
      rod(S, j === 0 || j === 4 ? [s.x, 5.2, s.z] : fork, tip, 0.1, 0.055, steel, { seg: 5 });
    }
    kit.world.addCircle(s.x, s.z, 0.36);
  }
}
