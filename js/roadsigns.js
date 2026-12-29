// 街名路牌（第 26 版重做；使用者 2026-12-28 給三張實拍：「這個路牌應該是長得綠色的才對，不是現在這個藍色的」）。
// 古晉有兩個市政廳，路牌各一種樣子，都是綠底白邊、桿子那一頭是方的、另一頭是圓的，白字街名、下面中文街名、右下角黃色郵遞區號：
//   N = 北市（DBKU，老城區和北岸）：大小寫混用，上下夾一條鋁框、桿子旁一道白線，左下角小字 DBKU。
//   S = 南市（MBKS，浮羅岸那一帶）：全大寫，桿子旁多一塊白底的牌子。真的牌子上是市徽，這裡只寫 MBKS、不畫徽章。
// SIGNS：遊戲裡的街名 → { t 牌上的字（跟街名一樣就不寫）, z 中文, pc 郵遞區號, s 哪一種 }。HUD 的街名牌（main.js）也用這份。
// 「照實物」的是使用者的照片或街景上看到的牌子；其他的中文是維基百科〈List of roads in Kuching〉查得到的（轉成繁體），郵遞區號照鄰街；查不到中文的留空，不要自己翻譯。
import { mat, canvasTexture } from './util.js';
const THREE = window.THREE;

export const SIGNS = {
  'Jalan Main Bazaar': { z: '海唇街', pc: '93000', s: 'N' },   // 照實物
  'Jalan Ewe Hai': { z: '友海街', pc: '93000', s: 'N' },   // 照實物
  'Jalan Bukit Mata Kuching': { z: '古晉貓眼嶺路', pc: '93100', s: 'S' },   // 照實物
  'Jalan Carpenter': { z: '亞答街', pc: '93000', s: 'N' },   // 照實物
  'Lebuh Wayang': { z: '花香街', pc: '93000', s: 'N' },
  'Jalan Gambier': { z: '甘蜜街', pc: '93000', s: 'N' },
  'Jalan India': { z: '印度街', pc: '93000', s: 'N' },
  'Lebuh Temple': { z: '神廟街', pc: '93000', s: 'N' },   // 照實物
  'Jalan China': { z: '中國街', pc: '93000', s: 'N' },   // 照實物
  'Jalan Bishopgate': { t: 'Jalan Bishopsgate', z: '', pc: '93000', s: 'N' },   // 照實物
  'Jalan Court House': { z: '', pc: '93000', s: 'N' },
  'Jalan Barrack': { z: '', pc: '93000', s: 'N' },
  'Jalan Pearl': { z: '', pc: '93000', s: 'N' },   // 照實物
  'Lebuh Jawa': { z: '爪哇街', pc: '93000', s: 'N' },
  'Jalan Tun Abang Haji Openg': { z: '大石路', pc: '93000', s: 'N' },
  'Jalan McDougall': { z: '麥陀爾路', pc: '93000', s: 'N' },
  'Jalan Wawasan': { z: '', pc: '93000', s: 'N' },   // 照實物
  'Lorong Ban Hock': { z: '萬福巷', pc: '93000', s: 'N' },
  'Jalan Green Hill': { z: '', pc: '93100', s: 'N' },
  'Lorong Green Hill 3': { z: '', pc: '93100', s: 'N' },
  'Jalan Padungan': { z: '浮羅岸路', pc: '93100', s: 'S' },
  'Jalan Tunku Abdul Rahman': { t: 'Jln. Tunku Abdul Rahman', z: '東姑阿都拉曼路', pc: '93100', s: 'N' },   // 照實物
  'Jalan Abell': { z: '艾貝爾路', pc: '93100', s: 'S' },   // 照實物
  'Jalan Song Thian Cheok': { z: '宋天祝路', pc: '93100', s: 'S' },   // 照實物
  'Jalan Chan Chin Ann': { z: '', pc: '93100', s: 'S' },
  'Jalan Borneo': { z: '', pc: '93100', s: 'N' },   // 照實物
  'Jalan Bukit Mata': { z: '', pc: '93100', s: 'N' },   // 照實物
  'Jalan Mathies': { z: '馬提斯路', pc: '93100', s: 'S' },
  'Jalan Padungan Utara': { z: '', pc: '93100', s: 'S' },
  'Lorong Green Hill 1': { z: '', pc: '93100', s: 'N' },   // 照實物
  'Lorong Green Hill 2': { z: '', pc: '93100', s: 'N' },   // 照實物
  'Jalan Khoo Hun Yeang': { z: '漢陽街', pc: '93000', s: 'N' },   // 照實物
  'Upper China Street': { z: '', pc: '93000', s: 'N' },   // 照實物
};
export const signOf = (name) => SIGNS[name] || { z: '', pc: '', s: 'N' };

const W = 512, H = 152, COLS = 4, GREEN = '#078a5c', YELLOW = '#ffc42e';
const latin = (px, w = 700) => `${w} ${px}px "Barlow Condensed", "Arial Narrow", Arial, sans-serif`;
const arial = (px) => `700 ${px}px Arial, "Helvetica Neue", "Liberation Sans", sans-serif`;
const kai = (px) => `700 ${px}px "BiauKai", "DFKai-SB", "Kaiti TC", "STKaiti", "KaiTi", "Noto Serif TC", "Songti TC", "Noto Serif CJK TC", "PMingLiU", serif`;

// 一塊牌面。flip = false：桿子在左邊；true：桿子在右邊（從背後看的那一面）。圓的那一頭在另一邊
function face(g, name, d, flip) {
  const S = d.s === 'S', txt = d.t || (S ? name.toUpperCase() : name), r = H / 2 - 2;
  const X = (x) => (flip ? W - x : x);
  const shape = (inset) => { // 方頭在桿子那一邊的膠囊形
    const x0 = inset, x1 = W - inset, y0 = inset, y1 = H - inset, q = Math.min(r - inset * 0.6, (y1 - y0) / 2) * (S ? 1 : 0.92);
    g.beginPath();
    if (!flip) { g.moveTo(x0, y0); g.lineTo(x1 - q, y0); g.arcTo(x1, y0, x1, y0 + q, q); g.arcTo(x1, y1, x1 - q, y1, q); g.lineTo(x0, y1); } else { g.moveTo(x1, y0); g.lineTo(x0 + q, y0); g.arcTo(x0, y0, x0, y0 + q, q); g.arcTo(x0, y1, x0 + q, y1, q); g.lineTo(x1, y1); }
    g.closePath();
  };
  g.fillStyle = S ? '#eef0ec' : '#c9cccb'; shape(0); g.fill();
  g.fillStyle = GREEN; shape(S ? 10 : 11); g.fill();
  // 桿子那一頭
  const pad = S ? 86 : 26;
  if (S) {
    g.fillStyle = '#c2c6c6'; g.fillRect(Math.min(X(0), X(84)), 0, 84, H);
    g.fillStyle = '#f7f8f6'; g.fillRect(Math.min(X(8), X(76)), 14, 68, H - 28);
    g.fillStyle = '#23408e'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = latin(30); g.fillText('MBKS', X(42), H / 2 + 1, 60);
  } else { g.fillStyle = '#eef0ec'; g.fillRect(Math.min(X(17), X(23)), 11, 6, H - 22); }
  // 鉚釘
  g.fillStyle = '#7d8281';
  for (const x of S ? [5, 79] : [70, 235, 400]) for (const y of S ? [7, H - 7] : [5.5, H - 5.5]) { g.beginPath(); g.arc(X(x), y, 3, 0, 7); g.fill(); }
  // 字：街名在上、中文在左下、郵遞區號在右下（兩面都是由左往右讀）
  const a = flip ? 34 : pad + 12, b = flip ? W - pad - 12 : W - 34, w = b - a;
  g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
  const F = S ? latin : arial, words = txt.split(' '), low = !!(d.z || d.pc || !S);
  const fit = (s, px) => { for (g.font = F(px); px > 20 && g.measureText(s).width > w; px -= 1) g.font = F(px); return px; };
  const one = fit(txt, S ? 62 : 54);
  g.textAlign = 'left';
  if (S && one < 46 && words.length > 2) {
    let cut = 1, best = 1e9; for (let i = 1; i < words.length; i++) { const k = Math.abs(words.slice(0, i).join(' ').length - txt.length / 2); if (k < best) { best = k; cut = i; } }
    const l1 = words.slice(0, cut).join(' '), l2 = words.slice(cut).join(' '), px = Math.min(fit(l1, 48), fit(l2, 48));
    g.font = F(px); g.fillText(l1, a, 38, w); g.fillText(l2, a, 78, w);
  } else { g.font = F(one); g.fillText(txt, a, low ? 58 : H / 2 + 2, w); }
  const y = S ? 119 : 112;
  if (d.z) { g.font = kai(S ? 32 : 34); g.textAlign = 'left'; g.fillText(d.z, a + (S ? 0 : flip ? 0 : 58), y, w * 0.58); }
  if (d.pc) { g.fillStyle = YELLOW; g.font = F(S ? 36 : 32); g.textAlign = 'right'; g.fillText(d.pc, b - (flip ? (S ? 0 : 62) : 18), y); }
  if (!S) { g.fillStyle = '#ffffff'; g.font = latin(24); g.textAlign = flip ? 'right' : 'left'; g.fillText('DBKU', flip ? W - pad - 6 : pad + 6, 124); }
}

// 路口的轉角，牌子順著街的方向指。全部的牌面畫在同一張圖上、合併成一個網格
export function buildStreetSigns(scene, world, D) {
  if (world.bag === null) return;      // 路牌要避開東西（碰撞），在背景工人那邊擺（world.js 的 geo），這邊不用再做
  scene = world.bag || scene;
  const byName = new Map();
  for (const r of D.roads) {
    if (!r.n) continue;
    const cur = byName.get(r.n);
    if (!cur || r.p.length > cur.p.length) byName.set(r.n, r);
  }
  // 先蓋起點附近的時候（world.inReach）：只做附近那幾條街的
  if (world.inReach) for (const n of [...byName.keys()]) if (!D.roads.some((r) => r.n === n && r.p.some((v, i) => !(i & 1) && world.inReach(v, r.p[i + 1])))) byName.delete(n);
  const names = [...byName.keys()], cell = (i) => [(i % COLS) * W, Math.floor(i / COLS) * H], rows = Math.ceil(names.length * 2 / COLS);
  const TW = COLS * W, TH = rows * H;
  const tex = canvasTexture(TW, TH, (g) => names.forEach((n, k) => [false, true].forEach((flip, e) => {
    const [x, y] = cell(k * 2 + e);
    g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); face(g, n, { ...signOf(n), z: signOf(n).z || byName.get(n).z || '' }, flip); g.restore();
  })));
  const L = 1.62, HH = L * H / W, Y0 = 2.62, T = 0.018, SEG = 7;   // 牌子多長、多高、下緣離地、半個厚度
  const P = [], N = [], U = [], I = [], EP = [], EN = [], EI = [];
  const poles = [];
  const add = (x, z, y, h, k) => { // h：牌子從桿子往哪邊伸出去（世界座標的角度）
    const cx = Math.cos(h), cz = Math.sin(h), nx = -cz, nz = cx, pt = (u, v, t) => [x + cx * u + nx * t, y + v, z + cz * u + nz * t];
    // 外框：桿子那頭方、另一頭圓
    const R = HH / 2 * 0.94, out = [[0.05, 0], [0.05, HH]];
    for (let i = 0; i <= SEG; i++) { const a = Math.PI / 2 - Math.PI * i / SEG; out.push([0.05 + L - R + Math.cos(a) * R, HH / 2 + Math.sin(a) * HH / 2]); }
    for (const side of [1, -1]) {
      const [tx, ty] = cell(k * 2 + (side > 0 ? 0 : 1)), b = P.length / 3; // 從 +n 那一面看，桿子在左邊；從背面看在右邊
      for (const [u, v] of out) { const q = pt(u, Y0 + v, T * side), f = (u - 0.05) / L, uu = side > 0 ? f : 1 - f; P.push(...q); N.push(nx * side, 0, nz * side); U.push((tx + 1 + uu * (W - 2)) / TW, 1 - (ty + H - 1 - v / HH * (H - 2)) / TH); }
      for (let i = 1; i < out.length - 1; i++) side > 0 ? I.push(b, b + i + 1, b + i) : I.push(b, b + i, b + i + 1);
    }
    for (let i = 0; i < out.length; i++) { // 邊
      const a = out[i], c = out[(i + 1) % out.length], b = EP.length / 3, dv = [c[1] - a[1], -(c[0] - a[0])], l = Math.hypot(...dv) || 1, n = [cx * -dv[0] / l, -dv[1] / l, cz * -dv[0] / l];
      for (const [q, t] of [[a, T], [c, T], [c, -T], [a, -T]]) { EP.push(...pt(q[0], Y0 + q[1], t)); EN.push(...n); }
      EI.push(b, b + 1, b + 2, b, b + 2, b + 3);
    }
    poles.push([x, y, z, names[k], h]);
    world.addCircle(x, z, 0.12);
  };
  // 每條街放兩支（五百公尺以上的放四支）：從最長的那一段開始，試每一段的兩頭；路口那一點有東西擋著就往裡面退、或換到對面
  const free = (x, y) => !(Math.abs(x) > D.hx - 4 || Math.abs(y) > D.hy - 4 || world.resolveCircle(x, -y, 0.6, null).hit || world.roadDist(x, -y) < 0.35 || world.keepOut(x, -y, 0.6) || poles.some((q) => Math.hypot(q[0] - x, q[2] + y) < 1.2));
  const SPOTS = [0.9, 2.2, 4].flatMap((off) => [5, 9, 14].flatMap((t) => [[t, 1, off], [t, -1, off]]));
  const runs = new Map(); // 街名 → [[總長, 中心線, 路寬]…]
  for (const r of D.roads) if (r.n) { const l = []; for (let i = 0; i < r.p.length; i += 2) l.push([r.p[i], r.p[i + 1]]); let len = 0; for (let i = 1; i < l.length; i++) len += Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1]); if (!runs.has(r.n)) runs.set(r.n, []); runs.get(r.n).push([len, l, r.w]); }
  names.forEach((n, k) => {
    const R = runs.get(n).sort((a, b) => b[0] - a[0]), total = R.reduce((a, r) => a + r[0], 0), want = total > 500 ? 4 : 2, put = [];
    for (const gap of [70, 25]) for (const [, line, w] of R) for (const end of [0, 1]) {
      if (put.length >= want) return;
      const i = end ? line.length - 1 : 0, st = end ? -1 : 1, a = line[i], b = line[i + st], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (len < 0.5) continue;
      const ux = (b[0] - a[0]) / len, uy = (b[1] - a[1]) / len;   // 從路口往街裡面
      for (const [t, side, off] of SPOTS) {
        const x = a[0] + ux * t - uy * side * (w / 2 + off), y = a[1] + uy * t + ux * side * (w / 2 + off);
        if (t > len + 4 || !free(x, y) || put.some((q) => Math.hypot(q[0] - x, q[1] - y) < gap)) continue;
        add(x, -y, world.lvl(x, -y), Math.atan2(-uy, ux), k); put.push([x, y]); break;
      }
    }
  });
  const geo = (p, n, u, idx) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); if (u) g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); return g; };
  tex.anisotropy = 8;
  const plate = new THREE.Mesh(geo(P, N, U, I), new THREE.MeshStandardMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.14, roughness: 0.42, metalness: 0 }));
  const metal = mat(0xb9bdbd, { metalness: 0.45, roughness: 0.45, side: THREE.DoubleSide });
  const edge = new THREE.Mesh(geo(EP, EN, null, EI), metal);
  const pole = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.045, 0.045, Y0 + HH + 0.05, 8).translate(0, (Y0 + HH + 0.05) / 2, 0), metal, poles.length), m4 = new THREE.Matrix4();
  poles.forEach((q, i) => pole.setMatrixAt(i, m4.makeTranslation(q[0], q[1], q[2])));
  for (const m of [plate, edge, pole]) { m.castShadow = m !== edge; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
  world.streetSigns = poles.map((q) => ({ x: q[0], y: q[1], z: q[2], n: q[3], h: q[4] }));   // 測試、之後的任務可以用：每支路牌在哪、哪一條街、牌子朝哪邊伸
}
