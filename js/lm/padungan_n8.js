// 浮羅岸北側、Jalan Abell 路口往東（第 51 版）：大賓、Vono、保寧藥房、Philips、乾洗店、老街美食風味，一整排三層樓；轉角再過去是 Padungan Hotel。
// 照 2026-02 街景，做法見 padungan_s6.js。過年的紅布條、燈籠不放；廣告布條留白。
import { rowM, seg, ballLamp, P, C, WHITE, shade, panel, fan, rod, Frame, flatRoof, gateC, ALU } from './padungan_kit.js';
const N8 = [[660.6, -376.7], [706.0, -382.5]], GL = C('#3b4a58');
// 二、三樓各一道窗帶
const two = (x0, x1, n, fr = ALU, gl = GL, m = 3) => [4.75, 7.95].map((y) => ({ k: 'grid', x0, x1, y0: y, y1: y + 1.5, n, m, fr, gl }));

export function n8(site, kit) {
  const s0 = 0, R = rowM(site, kit, seg(N8, 0, 45.2), 0, { seed: 161 }), { shop, rnd } = R, H = 10.2, roof = (c = '#c9c4b4') => flatRoof(c, { back: 0.25 });
  const eave = (T, c) => { T.bx(T.W, 0, T.w, 9.9, 10.2, 0, 0.55, c, 'flrtd'); T.ledge(6.95, 7.1, 0.2, c); T.ledge(4.45, 4.55, 0.16, c); };
  // 1 大賓酒店／大賓坊的東半邊
  const TB = P('#cfc39c', 1.2);
  shop(s0, 5.0, { h: H, col: TB, pier: TB, side: TB, endCol: TB, endE: true, roof: roof(), floor: C('#77604a'), inner: P('#55453a'), wins: two(1.1, 4.5, 4), front: [{ k: 'open', x0: 0.4, x1: 4.5, cs: ['#c8302a', '#d9b45a', '#8a5a3c', '#c9cccb'] }] }, (T) => { const w = T.w; eave(T, TB); for (const y of [5.55, 4.8]) T.ac(0.15, y, 0.05); T.paintOn(0.5, w - 0.3, 7.12, 7.85, '#cfc39c', (g, W, H2, t) => t('大賓酒店', 0.5, 0.52, 0.8, '#e9e2c8', { f: 'kai', wt: 900, max: 0.9 })); T.awn(0, w, 4.55, 4.05, 1.1, C('#3f7a5a'), { k: 'zinc' }); T.txt(0.1, w - 0.1, 3.15, 4.0, '#2a6a6c', [['大賓坊', 0.42, 0.52, 0.8, '#d8342c', { f: 'kai', wt: 900, max: 0.56 }], ['TAI PAN', 0.83, 0.52, 0.34, '#f0d48a', { wt: 800, max: 0.26 }]], { d: 0.2 }); for (const x of [1.0, 2.6, 4.0]) T.table(x, -0.7, { n: 3, chair: '#c8502c' }); T.sw(T.E, [[3, 4.8, 1.3, 1.4], [8, 4.8, 1.3, 1.4], [3, 8, 1.3, 1.4], [8, 8, 1.3, 1.4]], ALU, GL); T.grime(0.1, w - 0.1, 9.8, 0.6, 0.55); });
  // 2、3 Vono／Kingwood Trading：橘柱、萊姆綠橫帶、整片玻璃、四支藍旗
  const OV = P('#dc6a34', 1.28), LM = C('#8fb23a');
  for (const [a, b, k] of [[5.0, 10.1, 0], [10.1, 15.2, 1]]) shop(a, b, { h: H, col: OV, pier: OV, roof: roof('#b85a30'), floor: C('#8a8d90'), inner: P('#55585a'), wins: [{ k: 'grid', x0: 0.35, x1: 4.75, y0: 4.55, y1: 6.3, n: 3, m: 1, fr: C('#55585a'), gl: C('#4a5660') }, { k: 'grid', x0: 0.35, x1: 4.75, y0: 7.5, y1: 9.7, n: 3, m: 1, fr: C('#55585a'), gl: C('#4a5660') }], front: [{ k: 'glass', x0: 0.4, x1: 4.7, n: 4, fr: C('#33363a'), col: C('#7a8a90') }] }, (T) => { const w = T.w; for (const x of [0.17, w - 0.17]) T.bx(T.W, x - 0.17, x + 0.17, 3.1, 9.9, 0, 0.22, OV, 'flr'); T.bx(T.W, 0, w, 9.9, 10.2, 0, 0.6, OV, 'flrtd'); T.bx(T.Q, 0, w, 6.45, 6.85, 0, 0.45, LM, 'flrtd'); T.bx(T.W, 0, w, 6.9, 7.3, 0, 0.2, OV, 'flrtd');
    for (const x of k ? [1.3, 3.2] : [1.2, 3.1, 4.9]) { T.blade(x, 7.5, 9.9, 0.55, '#2b4fa8', [['V', 0.5, 0.3, 0.12, '#f0f0ea', { wt: 700 }], ['o', 0.5, 0.45, 0.12, '#f0f0ea', { wt: 700 }], ['n', 0.5, 0.59, 0.12, '#f0f0ea', { wt: 700 }], ['o', 0.5, 0.73, 0.12, '#f0f0ea', { wt: 700 }]], { d: 0.05 }); rod(T.nq, T.G.p(x, 9.9, 0), T.G.p(x, 9.9, 0.75), 0.02, 0.02, C('#55585a'), { seg: 4 }); }
    T.txt(0.05, w, 3.15, 3.95, '#2b4f94', k ? [['KINGWOOD TRADING (S) SDN BHD', 0.34, 0.52, 0.34, '#f0f0ea', { wt: 800, max: 0.56 }], ['Vono', 0.82, 0.52, 0.6, '#e8902a', { wt: 800, max: 0.3 }]] : [['KINGWOOD TRADING (S) SDN BHD', 0.5, 0.52, 0.42, '#f0f0ea', { wt: 800, max: 0.9 }]], { d: 0.2 }); if (k) T.txt(0.6, 3.6, 4.9, 5.9, '#4a5660', [['Vono', 0.5, 0.5, 0.95, '#e6e8ea', { wt: 800, max: 0.94 }]], { d: 0.03 }); if (k) for (const y of [5.7, 5.0]) T.ac(3.9, y, 0.05); });
  // 4 保寧藥房 Poliklinik
  const CM = P('#dcd6c4', 1.24);
  const plain = (T, c = CM) => { eave(T, c); T.pipe(T.w - 0.08, 0.2, 9.9, C('#d9dbd6'), 0.1); T.grime(0.1, T.w - 0.1, 6.9, 0.5, 0.65); };
  shop(15.2, 20.1, { h: H, col: CM, pier: CM, roof: roof(), floor: C('#77706a'), wins: two(0.8, 4.4, 5), front: [{ k: 'glass', x0: 0.4, x1: 2.6, n: 2, fr: C('#2f5a4a'), col: C('#8aa89a') }, { k: 'gate', x0: 2.8, x1: 4.4, col: gateC('#a9a8a4') }] }, (T) => { plain(T); T.txt(0.1, T.w - 0.1, 3.2, 4.25, '#1f2022', [['保寧藥房', 0.5, 0.32, 0.42, '#e6e6e2', { f: 'kai', wt: 900, max: 0.84 }], ['POLIKLINIK', 0.5, 0.77, 0.36, '#e6e6e2', { wt: 800, max: 0.8 }]], { d: 0.2 }); T.txt(0.5, 4.2, 2.3, 2.68, '#2f5a4a', [['POLIKLINIK', 0.5, 0.54, 0.6, '#e6e6e2', { max: 0.6 }]], { z: -0.3, d: 0.03 }); });
  // 5 Philips 電器行
  shop(20.1, 25.05, { h: H, col: CM, pier: CM, roof: roof(), floor: C('#77706a'), wins: two(0.5, 4.5, 6), front: [{ k: 'gate', x0: 0.4, x1: 1.4, col: gateC('#c9cccb') }, { k: 'open', x0: 1.5, x1: 4.5, cs: ['#e6e8e6', '#55585a', '#c9cccb', '#2f5fb0'] }] }, (T) => { plain(T); T.txt(0.05, T.w - 0.05, 3.5, 4.35, '#3f86c8', [['PHILIPS', 0.62, 0.52, 0.62, '#eaf2fa', { wt: 800, max: 0.54 }]], { d: 0.2 }); T.txt(0.05, T.w - 0.05, 3.15, 3.48, '#dfe2e4', [['ELECTRIC & REFRIGERATION WORKS SDN BHD', 0.5, 0.54, 0.56, '#26407a', { wt: 700, max: 0.94 }]], { d: 0.18 }); });
  // 6 Spotfree 乾洗店：粉紫牆
  const PV = P('#d0a4c8', 1.24);
  shop(25.05, 29.9, { h: H, col: PV, pier: PV, roof: roof('#c090b8'), floor: C('#77706a'), wins: two(0.45, 4.4, 6), front: [{ k: 'roller', x0: 0.5, x1: 3.0, col: C('#a9acac') }, { k: 'glass', x0: 3.1, x1: 4.4, n: 1, fr: C('#8a5a80'), col: C('#8a8d90') }] }, (T) => { plain(T, PV); T.ac(0.6, 4.55, 0.3); T.txt(0.1, T.w - 0.1, 3.15, 4.0, '#c890bc', [['SPOTFREE', 0.5, 0.36, 0.5, '#4a4a50', { wt: 800, max: 0.6 }], ['LAUNDRY AND DRY CLEAN', 0.5, 0.8, 0.26, '#4a4a50', { wt: 700, max: 0.7 }]], { d: 0.14 }); });
  // 7、8 奶油色兩間：紅瓦棚，第一間樓下是紫色店面
  shop(29.9, 35.1, { h: H, col: CM, pier: CM, roof: roof(), floor: C('#77706a'), inner: P('#7a5a9a', 1.1), wins: two(0.6, 4.6, 5), front: [{ k: 'glass', x0: 0.4, x1: 4.7, n: 3, fr: C('#6a4a8a'), col: C('#8a78a0') }] }, (T) => { plain(T); T.awn(0, T.w, 3.7, 3.15, 1.2, C('#9a4a3c'), { k: 'tile' }); T.ac(3.5, 7.15, 0.3); });
  shop(35.1, 39.9, { h: H, col: CM, pier: CM, roof: roof(), floor: C('#77706a'), wins: two(0.45, 4.3, 5), front: [{ k: 'open', x0: 0.4, x1: 4.3, cs: ['#c8302a', '#e0a030', '#2f6fb0', '#55585a'] }] }, (T) => { plain(T); T.awn(0, T.w, 3.7, 3.15, 1.2, C('#9a4a3c'), { k: 'tile' }); });
  // 9 轉彎前的白牆那間：一排窄窗、紅瓦棚、樓上加蓋藍鐵皮
  const WC = P('#e3e0d4', 1.24);
  shop(39.9, 45.2, { h: H, col: WC, pier: WC, roof: roof(), floor: C('#77706a'), wins: two(0.5, 4.9, 6), front: [{ k: 'roller', x0: 0.4, x1: 2.5, col: C('#a9acac') }, { k: 'roller', x0: 2.7, x1: 4.8, col: C('#a9acac') }] }, (T) => { const w = T.w; eave(T, WC); T.txt(0.3, w - 0.2, 3.5, 4.4, '#e6dfd2', []); T.awn(0, w, 3.5, 3.0, 1.2, C('#a8563c'), { k: 'tile' }); T.canopy(0.2, w - 0.2, 11.2, -10, C('#3a6ab0')); });
  R.done(); void rnd; void WHITE; void panel; void fan;
}

// 老街美食風味／老城街茶室：路口斜的那一間，綠窗框
export function corner(site, kit) {
  const f = [[705.5, -382.45], [710.2, -384.9]], L = Math.hypot(4.7, 2.45), R = rowM(site, kit, f, 0, { seed: 162, dep: 4 }), WC = P('#e6e4da', 1.24), GR = C('#2f7a4a');
  R.shop(0, L, { h: 10.2, col: WC, pier: WC, side: WC, tank: false, roof: flatRoof('#c9c4b4', { back: 0.25 }), floor: C('#77706a'), wins: [5.0, 8.3].map((y) => ({ k: 'grid', x0: 0.55, x1: 4.7, y0: y, y1: y + 1.35, n: 4, m: 1, fr: GR, gl: C('#4a5a54') })), front: [{ k: 'open', x0: 0.4, x1: 2.4, cs: ['#a8302a', '#8a6a48', '#c9cccb'] }, { k: 'roller', x0: 2.6, x1: 4.8, col: C('#a9acac') }] }, (T) => { const w = T.w; T.bx(T.W, 0, w, 9.9, 10.2, 0, 0.55, WC, 'flrtd'); T.txt(0.3, w - 0.2, 6.9, 8.0, '#eceae4', [['老街美食风味', 0.5, 0.38, 0.5, '#c8302a', { f: 'cjk', wt: 800, max: 0.84 }], ['OLD STREET LOCAL DELICACIES', 0.5, 0.8, 0.2, '#c8302a', { max: 0.84 }]]); T.awn(0.1, w - 0.1, 6.85, 6.55, 0.7, C('#a8563c'), { k: 'tile' }); T.txt(0.2, w - 0.2, 3.75, 4.7, '#e2e0d4', [['老城街茶室', 0.5, 0.4, 0.46, '#33503c', { f: 'kai', wt: 900, max: 0.7 }], ['Old Street Town Kopitiam', 0.5, 0.8, 0.24, '#33503c', { f: 'serif', max: 0.76 }]]); T.awn(0, w, 3.7, 3.15, 1.2, C('#a8563c'), { k: 'tile' }); for (const x of [1.0, 2.6]) T.table(x, -0.7, { n: 3, chair: '#c8302a', top: '#d9d6cf' }); for (const x of [0.2, w - 0.3, w - 0.8]) T.plant(x, 0.6, 1.0, C('#a4583a')); });
  ballLamp(site, kit, 704.8, -383.9); R.done();
}

// Padungan Hotel：五層，深灰外框套著蜜桃色的凸窗、兩道綠玻璃、黃柱子騎樓；名字是自己排的白字
export function hotel(site, kit) {
  const poly = [[711.3, -385.9], [713.2, -387.2], [728.6, -377.2], [727.6, -374.9], [717.8, -365.4], [711.6, -362.0], [712.4, -378.0], [712.9, -381.2]], H = 17.4, K = (n) => kit.core.get(719, 377, n), N = (n) => kit.fine.get(719, 377, n);
  const W = K('lwall'), Q = K('prop'), GLS = K('glass'), S = K('lsign'), nq = N('prop'), A = K('awn'), GY = P('#85868a', 1.18), DG = C('#3a3d42'), PE = P('#e0b08c', 1.25), YE = C('#e0963a'), GN = C('#4a8a4a'), u0 = W.u.length;
  const face = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / l, ty = (b[1] - a[1]) / l; return { l, F: new Frame(a[0], -a[1], tx, -ty, ty, tx) }; };
  const E = poly.map((p, i) => face(p, poly[(i + 1) % poly.length]));
  E.forEach(({ l, F }, i) => { const front = i === 1; panel(W, F, 0, l, front ? 3.4 : -0.5, H, 0, null, GY); panel(W, F, -0.05, l + 0.05, H, H + 0.6, 0.05, null, DG, 1); });
  const F0 = new Frame(0, 0, 1, 0, 0, 1); fan(A, poly.map(([x, y]) => F0.p(x, H + 0.1, -y)), C('#8f8d88'), 1);
  const { l, F } = E[1], box = (X, x0, x1, y0, y1, z0, z1, c, f = 'flrtd', k = 1) => F.box(X, x0, x1, y0, y1, z0, z1, c, f, 0, k);
  // 騎樓：退進去的玻璃門、地板、黃柱子
  panel(Q, F, 0, l, 0.14, 3.4, -2.4, null, C('#2b2d30')); for (let i = 0; i < 9; i++) panel(GLS, F, 0.5 + i * 2, 2.2 + i * 2, 0.2, 2.7, -2.37, null, C(i % 3 ? '#4a5a60' : '#8a6a48')); fan(K('floor'), [[0, 0], [l, 0], [l, -2.4], [0, -2.4]].map(([x, z]) => F.p(x, 0.14, z)), C('#8a8d90'), 1); fan(Q, [[0, -2.4], [l, -2.4], [l, 0], [0, 0]].map(([x, z]) => F.p(x, 3.4, z)), C('#55585a'), 1);
  for (let i = 0; i <= 5; i++) { const x = Math.min(l - 0.5, i * l / 5); box(Q, x, x + 0.5, 0.1, 3.4, -0.5, 0, YE, 'fblr'); }
  box(Q, -0.2, l + 0.2, 3.3, 4.5, -0.05, 0.9, DG, 'flrtd'); for (let i = 0; i < 26; i++) box(nq, 0.1 + i * 0.71, 0.14 + i * 0.71, 3.35, 4.45, 0.9, 0.93, C('#55585e'), 'flr');
  panel(S, F, l * 0.3, l * 0.86, 3.5, 4.35, 0.94, kit.art(660, 62, (g, W2, H2) => { g.fillStyle = '#3a3d42'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#f0f0ea'; g.font = `800 ${H2 * 0.92}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P A D U N G A N   H O T E L', W2 / 2, H2 * 0.54, W2 * 0.98); }));
  // 凸窗：深灰大框、裡面蜜桃色底、一扇窗、下面一條格柵陽台
  const bay = (G, X0, X1, y, n = 1) => { const bx = (X, a, b, c, d, e, f, col, fs = 'flrtd') => G.box(X, a, b, c, d, e, f, col, fs, 0); panel(W, G, X0 + 0.15, X1 - 0.15, y + 0.15, y + 2.65, 0.06, null, PE); for (const [a, b, c, d] of [[X0, X1, y + 2.6, y + 2.85], [X0, X0 + 0.2, y, y + 2.6], [X1 - 0.2, X1, y, y + 2.6], [X0, X1, y, y + 0.18]]) bx(Q, a, b, c, d, 0, 0.45, DG); const g = (X1 - X0) / n; for (let i = 0; i < n; i++) { const c = X0 + g * (i + 0.5); bx(nq, c - 0.75, c + 0.75, y + 0.75, y + 2.2, 0.06, 0.1, C('#2b2d30'), 'flrtd'); for (const s of [0, 1]) panel(GLS, G, c - 0.7 + s * 0.72, c - 0.02 + s * 0.72, y + 0.8, y + 2.15, 0.105, null, C('#4f6a68')); } bx(Q, X0 + 0.3, X1 - 0.3, y + 0.2, y + 0.75, 0.4, 0.85, C('#33363b'), 'flrtd'); for (let j = 0; j < 4; j++) bx(nq, X0 + 0.3, X1 - 0.3, y + 0.25 + j * 0.13, y + 0.28 + j * 0.13, 0.85, 0.88, C('#5a5d63'), 'ftd'); };
  for (let f = 0; f < 4; f++) { const y = 4.9 + f * 3.05; bay(F, 0.5, 4.1, y); bay(F, 6.0, 12.4, y, 2); bay(F, 14.6, 18.0, y); }
  for (const [x0, x1] of [[4.5, 5.6], [12.9, 14.2]]) { box(Q, x0, x1, 4.6, H, 0.02, 0.14, C('#26282b'), 'flrtd'); for (let j = 0; j < 8; j++) for (let i = 0; i < 2; i++) panel(j % 2 && i ? Q : GLS, F, x0 + 0.06 + i * (x1 - x0) / 2, x0 - 0.02 + (i + 1) * (x1 - x0) / 2, 4.75 + j * 1.55, 6.2 + j * 1.55, 0.15, null, x0 > 10 ? GN : C('#5f8f84')); }
  box(Q, -0.5, l + 0.5, H + 0.5, H + 0.7, -1.5, 1.3, C('#8a7468'), 'fblrtd');
  // 西側直的名牌（街景上看得到的那一面）、東側的窗
  { const G = E[0].F, uv = kit.art(40, 330, (g, W2, H2) => { g.fillStyle = '#3a3d42'; g.fillRect(0, 0, W2, H2); g.fillStyle = '#c9cccb'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${W2 * 0.55}px "Barlow Condensed", "Arial Narrow", sans-serif`; [...'PADUNGAN HOTEL'].forEach((c, i) => g.fillText(c, W2 / 2, H2 * (i + 0.9) / 14.8)); }); G.box(Q, 0.9, 1.7, 6.5, 13.5, 0, 0.5, DG, 'lrtd', 0); panel(S, G, 0.9, 1.7, 6.5, 13.5, 0.505, uv); }
  for (const i of [3, 4]) { const e = E[i], n = Math.floor(e.l / 3.2); for (let k = 0; k < n; k++) for (let f = 0; f < 4; f++) { const x = (k + 0.5) * e.l / n, y = 5.6 + f * 3.05; e.F.box(nq, x - 0.7, x + 0.7, y, y + 1.4, 0, 0.05, C('#2b2d30'), 'flrtd', 0); panel(GLS, e.F, x - 0.64, x + 0.64, y + 0.06, y + 1.34, 0.055, null, C('#4f6a68')); } }
  for (const [x, z] of [[2, 1.0], [5.5, 1.0]]) { const c = C('#a9adb0'); for (const s of [0, 1]) box(nq, x + s * 2.2, x + 0.05 + s * 2.2, 0.1, 1.0, z, z + 0.05, c, 'fblr'); for (const y of [0.5, 0.97]) box(nq, x, x + 2.25, y, y + 0.05, z, z + 0.05, c, 'fbtd'); }
  for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; if (i === 1) { const p = F.p(0, 0, -2.4), q = F.p(l, 0, -2.4); kit.world.addSeg(p[0], p[2], q[0], q[2], true); } else kit.world.addSeg(a[0], -a[1], b[0], -b[1], true); }
  if (kit.world.addArcade) void u0; void GLS; void shade;
}
