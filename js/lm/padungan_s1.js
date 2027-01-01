// 浮羅岸南側、最靠近牌坊的一排（#25824 前面 14 公尺；第 49 版）：Lorong 1 街角往西八間兩層樓，到小巷為止。照 2026-02 街景，說明見 padungan_n1.js。
import { row, ballLamp, P, C, WHITE, shade, panel, wall, cyl, disc, fan, rod, Frame } from './padungan_kit.js';
const DK = C('#1c1c1c'), IRON = C('#33363a');

export default function build(site, kit) {
  const R = row(site, kit, [[973.3, -662.0], [936.0, -643.0]], { n: 8, seed: 23 }), { shop, rnd } = R, zinc = (c, q = {}) => ({ k: 'zinc', rise: 1.35, over: 0.55, col: C(c), fas: C('#5d3a33'), ...q });
  const TILE = C('#62302a');

  const mould = (T, w, h, bg, k = 1) => T.kit.art(w, h, (g, W, H) => { g.fillStyle = bg; g.fillRect(0, 0, W, H); for (let i = 0; i < 260 * k; i++) { const dark = rnd() < 0.5, x = W * rnd(), y = dark ? H * rnd() ** 1.8 : H * rnd(), r = H * (0.02 + 0.09 * rnd() ** 2); g.fillStyle = dark ? `rgba(38,38,32,${0.1 + 0.28 * rnd()})` : `rgba(226,225,216,${0.12 + 0.35 * rnd()})`; g.beginPath(); for (let j = 0; j < 9; j++) { const a = j * 0.698, q = r * (0.5 + 0.9 * rnd()); g.lineTo(x + Math.cos(a) * q * 1.3, y + Math.sin(a) * q); } g.fill(); } for (let i = 0; i < 46 * k; i++) { const x = W * rnd(), l = H * (0.15 + 0.5 * rnd()), d = g.createLinearGradient(0, 0, 0, l); d.addColorStop(0, `rgba(24,24,20,${0.35 + 0.3 * rnd()})`); d.addColorStop(1, 'rgba(24,24,20,0)'); g.fillStyle = d; g.fillRect(x, 0, W * (0.006 + 0.02 * rnd()), l); } });

  // ================================================================ 1 街角茶室：發黑的白牆、弧形女兒牆、屋頂上還有一層鐵皮棚
  const WHT = P('#dcdcd8', 1.25), YB = P('#e0bb5c', 1.2), SOOT = P('#a9a89f', 1.1);
  shop(0, 1, { h: 7.55, col: WHT, pier: P('#bfc2c0'), side: SOOT, endCol: SOOT, roof: { k: 'flat', back: 1.2, fas: C('#5d5d58') }, tank: false, endE: true, floor: C('#a07a66'),
    wins: [[0.45, 2.2], [2.75, 4.5]].map(([x0, x1]) => ({ k: 'grid', x0, x1, y0: 4.55, y1: 5.9, n: 6, m: 4, fr: C('#6a3426'), gl: C('#3b3a38'), t: 0.045, sur: { c: C('#6a3426'), w: 0.06, d: 0.04 } })),
    front: [{ k: 'open', x0: 0.3, x1: 3.2, cs: ['#8a8d90', '#b04a34', '#5a5d60'] }, { k: 'gate', x0: 3.3, x1: 4.8, col: shade(C('#b9b6b0'), 1.3) }] }, (T) => {
    const w = T.w, G = T.G; panel(T.Q, G, 0.02, w - 0.02, 3.1, 3.85, 0.013, null, C('#d9ac4c')); panel(T.Q, G, 0.02, w - 0.02, 6.02, 6.28, 0.013, null, C('#c99d48')); T.ledge(6.3, 6.5, 0.3, C('#5a5a54')); panel(T.S, G, 0.02, w - 0.02, 6.5, 7.54, 0.012, mould(T, 200, 44, '#a5a49a', 0.5)); T.grime(0.02, w - 0.02, 6.28, 0.3, 0.3, WHT, 0.02); T.grime(0.02, w - 0.02, 4.5, 0.9, 0.62); T.grime(0.02, w, 3.84, 0.5, 0.75, C('#d9ac4c'), 0.016);
    { const m = 10, a = 0.9, b = 4.2, y = (t) => 7.55 + 0.5 * Math.sin(Math.PI * t) ** 0.6, pts = [[a, 7.5], [b, 7.5]]; for (let i = 0; i <= m; i++) pts.push([b - (b - a) * i / m, y(i / m)]); for (const [z, f] of [[0.03, 0], [-0.2, 1]]) { const q = pts.map(([x, v]) => G.p(x, v, z)); fan(T.W, f ? q.reverse() : q, SOOT, 0.8); } for (let i = 0; i < m; i++) { const p = pts[2 + i], q = pts[3 + i]; fan(T.W, [G.p(q[0], q[1], 0.03), G.p(p[0], p[1], 0.03), G.p(p[0], p[1], -0.2), G.p(q[0], q[1], -0.2)], SOOT, 0.7); } }
    for (const x of [0.2, w - 0.2]) for (const z of [-0.4, -6, -11]) T.bx(T.nq, x - 0.05, x + 0.05, 6.4, 9.0 - 0.02 * z, z - 0.05, z + 0.05, IRON, 'fblr'); { const q = [G.p(-0.3, 8.85, 0.7), G.p(w + 0.3, 8.85, 0.7), G.p(w + 0.3, 9.35, -12), G.p(-0.3, 9.35, -12)]; fan(T.A, q, C('#55565a'), 1); T.bx(T.nq, -0.3, w + 0.3, 8.75, 8.87, 0.66, 0.72, C('#3a3b3e'), 'fblrtd'); }
    T.awn(0, w - 0.02, 3.02, 2.6, 1.15, TILE, { k: 'tile' }); T.ac(0.0, 4.0, 0.02); for (let i = 0; i < 4; i++) T.bx(T.W, 0.02 + i * 0.07, 0.06 + i * 0.07, 0, 2.7, 0, 0.03, P('#c9ccc9'), 'flr');
    // 餐台、玻璃櫃、紅柱子、瓦斯桶
    T.bx(T.Q, 0.85, 1.55, 0.14, 1.0, -0.7, -0.2, C('#c9ced0'), 'fblrt'); T.bx(T.GL, 0.87, 1.53, 1.0, 1.75, -0.66, -0.24, C('#8a9a9c'), 'fblrt'); T.bx(T.Q, 0.85, 1.55, 1.75, 2.1, -0.7, -0.18, C('#c8342c'), 'fblrt'); T.bx(T.Q, 2.0, 3.4, 0.9, 1.0, -1.7, -1.1, C('#a9adae'), 'fblrtd'); for (const [x, z] of [[2.05, -1.15], [3.35, -1.15]]) T.bx(T.nq, x - 0.03, x + 0.03, 0.14, 0.9, z - 0.03, z + 0.03, C('#8a8d90'), 'fblr'); { const p = T.at(0.55, -0.35), F = new Frame(p[0], -p[1], 1, 0, 0, 1); cyl(T.Q, F, 0, 0, 0.09, 0.09, 0.1, 2.7, C('#b8342c'), { seg: 7, m: 0 }); } { const p = T.at(1.95, -0.45), F = new Frame(p[0], -p[1], 1, 0, 0, 1); cyl(T.Q, F, 0, 0, 0.16, 0.16, 0.16, 0.66, C('#c8302a'), { seg: 9, m: 0, top: true }); }
    T.vine(-0.05, 3.4, 6.2, 0.4);
    // 東側牆（Lorong 1）：斑駁的灰泥、一扇小窗、整排紅浪板雨遮
    const E = T.E; E.box(T.nq, 6.2, 7.3, 4.6, 6.0, 0, 0.04, C('#6a4a3a'), 'flrtd', 0); panel(T.GL, E, 6.28, 7.22, 4.68, 5.92, 0.045, null, C('#3b3a38')); E.box(T.nw, 6.0, 7.5, 6.08, 6.18, 0, 0.3, SOOT, 'flrtd', 0);
    // 斑駁：一大片、軟邊的黑霉和掉漆（畫成一張圖，不是貼一塊一塊）
    panel(T.S, E, 0.02, 13.98, 3.05, 7.52, 0.012, mould(T, 336, 108, '#a9a89f'));
    { const q = (x, u) => E.p(x, 3.0 - 0.45 * u, 0.02 + 1.1 * u); for (let i = 0; i < 24; i++) { const x = 0.2 + i * 0.48; fan(T.A, [q(x, 1), q(x + 0.48, 1), q(x + 0.48, 0), q(x, 0)], C('#8a3a38'), i % 2 ? 1.1 : 0.85); } } E.box(T.nq, 7.6, 11.2, 0.1, 2.4, 0.005, 0.03, C('#2b2a29'), 'flrt', 0); for (let i = 0; i < 9; i++) E.box(T.nq, 7.6 + i * 0.42, 7.63 + i * 0.42, 0.1, 2.4, 0.03, 0.05, C('#8a8884'), 'flr', 0);
    E.box(T.Q, 13.2, 13.9, 3.3, 4.3, 0.05, 0.16, C('#e3e4de'), 'flrtd', 0); E.box(T.Q, 13.2, 13.9, 4.4, 5.6, 0.05, 0.16, C('#dfe0da'), 'flrtd', 0);
  });

  // ================================================================ 2 橘黃：灰藍百葉門窗，右邊一棵榕樹長在牆上
  const ORG = P('#e6b868', 1.28), GBL = C('#9aa8b0');
  shop(1, 1, { h: 6.55, col: ORG, pier: P('#a9aaa6'), roof: zinc('#8a8670', { fas: C('#6a2f28') }), floor: C('#55504c'), front: [{ k: 'gate', x0: 0.3, x1: 4.75, col: shade(C('#a9a6a4'), 1.2) }] }, (T) => {
    const w = T.w; T.arcs([1.5, 3.95], 6.05, 0.72, 0.09, 0.05, ORG, 0.38); T.french(1.0, 1.98, 3.95, 5.72, GBL); T.french(3.45, 4.43, 3.95, 5.72, GBL); T.awn(0.15, w - 0.3, 6.1, 5.9, 0.85, C('#7f868c'), { k: 'zinc' }); T.ledge(3.55, 3.66, 0.14, ORG); T.awn(0, w, 3.08, 2.66, 1.2, TILE, { k: 'tile' }); T.grime(0.05, w - 0.05, 3.9, 0.4, 0.7); T.vine(w - 0.35, 3.3, 6.5, 1.0); T.vine(w - 0.25, 2.6, 4.4, 0.55); T.pipe(w - 0.05, 0.2, 6.3, C('#dcdcd6'), 0.12);
  });

  // ================================================================ 3 新福昇茶室；樓上 Marco Polo 民宿
  const GRN = P('#5f6846', 1.1), WD = C('#5a3428');
  shop(2, 1, { h: 6.55, col: GRN, pier: GRN, roof: zinc('#cdd0cc', { fas: C('#8a8f82') }), floor: C('#7f9a90'), wins: [[0.75, 1.75], [3.15, 4.15]].map(([x0, x1]) => ({ k: 'grid', x0, x1, y0: 4.3, y1: 5.5, n: 3, m: 3, fr: WD, gl: C('#3a3230') })), front: [{ k: 'open', x0: 0.3, x1: 4.75, y1: 2.5, cs: ['#8a8d90', '#a9734a', '#6a8a80', '#c9c6bc'] }] }, (T) => {
    const w = T.w, G = T.G; for (const x of [1.25, 3.65]) { const r = 0.55, q = [[x - r, 5.85], [x + r, 5.85]]; for (let i = 1; i < 10; i++) q.push([x + Math.cos(Math.PI * i / 10) * r, 5.85 + Math.sin(Math.PI * i / 10) * r * 0.85]); fan(T.Q, q.map(([a, b]) => G.p(a, b, 0.014)), C('#dcdcd4'), 1); T.arc(x, 5.85, r, r * 0.85, 0.1, 0.06, GRN); }
    T.sign(0.9, 4.15, 4.98, 5.9, '#d9d2e2', (g, W, H, t) => { g.fillStyle = '#26262a'; g.fillRect(W * 0.64, 0, W * 0.36, H); t('HOTEL', 0.05, 0.14, 0.15, '#3a3440', { al: 'left' }); t('SPOT ON', 0.33, 0.46, 0.4, '#3a3440', { wt: 500, max: 0.52 }); ["MARCO POLO'S", 'GUEST HOUSE', '89904'].forEach((s, i) => t(s, 0.66, 0.3 + i * 0.18, 0.15, '#f0eef2', { al: 'left', max: 0.32 })); }, { d: 0.12 }); T.ac(0.75, 4.1, 0.05); T.ac(3.0, 4.05, 0.05);
    T.sign(0.02, w - 0.1, 3.02, 4.02, '#eef1ee', (g, W, H, t) => { g.fillStyle = '#2f8f86'; g.fillRect(0, 0, W * 0.31, H); g.fillStyle = '#8a2f4a'; g.beginPath(); g.roundRect(W * 0.05, H * 0.12, W * 0.21, H * 0.34, 6); g.fill(); t('Signatures', 0.155, 0.3, 0.2, '#ffffff', { max: 0.19 }); t('We deliver with', 0.155, 0.6, 0.14, '#e8f4f0', { max: 0.24 }); t('GrabFood', 0.155, 0.81, 0.24, '#ffffff', { wt: 800, max: 0.24 }); t('新福昇茶室', 0.655, 0.4, 0.5, '#2f8f86', { f: 'kai', wt: 900, max: 0.6 }); t('SING FOOK SENG CAFE', 0.655, 0.82, 0.24, '#2f7f78', { wt: 800, max: 0.62 }); }, { d: 0.16 });
    T.awn(0.15, w - 0.1, 3.0, 2.7, 1.0, C('#d9dcda'), { skirt: 0.12 }); { const c = C('#5c5a58'), q = (x, y, z) => G.p(x, y, z), m = 8; for (let i = 0; i < m; i++) { const a = 0.1 + i * 0.48, b = a + 0.48, d = (x) => 2.55 - 0.95 * Math.exp(-(((x - 0.3) / 0.9) ** 2)) - 0.25 * Math.sin((x - 0.1) * 0.9); fan(T.A, [q(a, d(a), 0.95), q(b, d(b), 0.95), q(b, 2.66, 1.0), q(a, 2.66, 1.0)], c, i % 2 ? 1.1 : 0.9); } }
    T.bx(T.Q, 3.45, 4.7, 0.14, 1.05, -0.5, 0.05, C('#b9bdbe'), 'fblrt'); T.bx(T.GL, 3.48, 4.67, 1.05, 1.85, -0.45, 0, C('#9aa6a6'), 'fblrt'); T.sign(3.45, 4.7, 1.9, 2.35, '#b8241f', (g, W, H, t) => { t('哥羅麵', 0.5, 0.66, 0.5, '#f4d84a', { f: 'kai', max: 0.8 }); t('KOLO MEE', 0.5, 0.24, 0.32, '#ffffff', { it: true, max: 0.8 }); }, { z: -0.2, d: 0.06 });
    T.table(1.1, -1.1, { chair: '#e9ebe8', top: '#dfe3e0' }); T.table(2.5, -1.25, { chair: '#e9ebe8', top: '#dfe3e0' }); for (const [x, c] of [[0.6, '#e6e8e6'], [1.05, '#2a2b2d']]) { const p = T.at(x, 0.12), F = new Frame(p[0], -p[1], 1, 0, 0, 1); cyl(T.Q, F, 0, 0, 0.13, 0.16, 0.05, 0.42, C(c), { seg: 8, m: 0 }); } T.pipe(0.05, 0.2, 6.3, C('#e3e4df'), 0.1);
  });

  // ================================================================ 4 合众香：綠牆紅柱
  const REDP = P('#b9343c', 1.25);
  shop(3, 1, { h: 6.55, col: GRN, pier: REDP, beam: REDP, roof: zinc('#a0524a', { fas: C('#8a8f82') }), floor: C('#6a5148'), wins: [{ k: 'grid', x0: 0.5, x1: 4.45, y0: 4.55, y1: 5.85, n: 10, m: 3, fr: WD, gl: C('#3a3230'), t: 0.045 }], front: [{ k: 'open', x0: 0.3, x1: 4.75, cs: ['#a86a3a', '#c8963a', '#7a3a2a', '#d9b070'] }] }, (T) => {
    const w = T.w; T.arcs([1.3, 3.75], 6.0, 0.75, 0.1, 0.05, GRN, 0.38); panel(T.Q, T.G, 0.02, w - 0.02, 3.1, 4.0, 0.013, null, C('#a82c34')); for (const x of [0.25, 1.95, 2.95, 4.05]) T.ac(x, 4.02, 0.05);
    T.sign(1.0, 3.95, 3.0, 4.14, '#eceeec', (g, W, H, t) => { g.fillStyle = '#c8343a'; g.beginPath(); g.ellipse(W * 0.16, H * 0.42, W * 0.07, H * 0.25, 0, 0, 7); g.fill(); g.strokeStyle = '#eceeec'; g.lineWidth = 2; for (const k of [0.3, 0.42, 0.54]) { g.beginPath(); g.moveTo(W * 0.12, H * k); g.lineTo(W * 0.2, H * k); g.stroke(); } t('合・众・香', 0.61, 0.42, 0.42, '#26262a', { f: 'kai', wt: 900, max: 0.66 }); g.fillStyle = '#e0882a'; g.beginPath(); g.ellipse(W * 0.9, H * 0.86, W * 0.05, H * 0.06, 0, 0, 7); g.fill(); }, { d: 0.14 });
    T.awn(0.2, w + 0.1, 3.0, 2.65, 1.0, TILE, { k: 'tile' }); T.flag(0.1, 0.1, 1.05, 4.2, 5.75, '#2f6a48', (g, W, H, t) => { g.fillStyle = '#d9c84a'; g.beginPath(); g.arc(W / 2, H * 0.4, W * 0.33, 0, 7); g.fill(); g.fillStyle = '#2f6a48'; g.fillRect(W * 0.46, H * 0.27, W * 0.1, H * 0.25); g.beginPath(); g.arc(W * 0.5, H * 0.24, W * 0.07, 0, 7); g.fill(); t("MARCO POLO'S", 0.5, 0.78, 0.085, '#e8eed0', { max: 0.9 }); t('GUEST HOUSE', 0.5, 0.88, 0.075, '#e8eed0', { max: 0.9 }); }, { side: '#d9d6cf', d: 0.2 });
    for (let i = 0; i < 5; i++) T.crate(0.6 + i * 0.75, 1.25 + i * 0.75, 0.7, 0.95, -0.95, -0.35, ['#c89a5a', '#a8643a', '#d9b070', '#8a5a34', '#c8803a'][i]); T.bx(T.Q, 0.5, 4.4, 0.14, 0.7, -1.0, -0.3, C('#a9aaac'), 'fblrt');
  });

  // ================================================================ 5 斑駁白牆：淺藍綠百葉門
  const PAL = C('#8fb4b6');
  shop(4, 1, { h: 6.55, col: P('#dfdfdd', 1.28), pier: P('#c9c6bd'), roof: zinc('#d0cbb8', { fas: C('#b9bab4') }), floor: C('#55504c'), inner: P('#5a2320'), front: [{ k: 'gate', x0: 1.0, x1: 2.6, col: shade(C('#8f8d88'), 1.2) }, { k: 'wood', x0: 2.7, x1: 4.7, n: 4, col: C('#35594f') }] }, (T) => {
    const w = T.w, WH = P('#d6d6d3', 1.28); T.arcs([1.45, 3.75], 5.98, 0.72, 0.1, 0.06, WH, 0.42); T.french(1.0, 1.92, 3.85, 5.85, PAL, { mid: 0.5 }); T.french(3.28, 4.2, 3.85, 5.85, PAL, { mid: 0.5 }); T.ledge(3.5, 3.62, 0.16, WH); T.ledge(3.06, 3.14, 0.1, P('#a9b0b8')); T.grime(0.05, w - 0.05, 3.8, 0.6, 0.55); T.grime(0.05, w - 0.05, 3.48, 0.4, 0.3); for (let i = 0; i < 9; i++) T.patch(0.4 + 4.3 * rnd(), 3.2 + 2.9 * rnd() ** 2, 0.1 + 0.14 * rnd(), i % 2 ? C('#9fb0c8') : C('#b9a58f'), 0.014 + i * 0.0004);
    T.sign(3.3, 4.3, 2.1, 2.5, '#b8342c', (g, W, H, t) => { g.fillStyle = '#e0a040'; for (const x of [0.15, 0.38, 0.62, 0.85]) { g.beginPath(); g.arc(W * x, H / 2, H * 0.24, 0, 7); g.fill(); } void t; }, { z: -1.9, d: 0.05 }); T.crate(0.4, 0.95, 0.14, 0.9, -1.7, -1.1, '#a9743a'); T.crate(0.4, 1.5, 0.75, 0.95, -1.0, -0.5, '#d9dad6'); T.bx(T.nq, 4.25, 4.28, 4.2, 5.2, 0, 0.05, DK, 'flr'); T.pipe(0.05, 0.2, 6.3, C('#cfc6b4'), 0.1);
  });

  // ================================================================ 6 李恆昌貿易公司：四台冷氣、一樓白色玻璃店面
  const DIR = P('#d3d2ca', 1.22);
  shop(5, 1, { h: 6.6, col: DIR, pier: P('#dad8d0'), roof: zinc('#d6cdb0', { fas: C('#2f4a5a') }), floor: C('#3f3f40'), inner: P('#dcdedb'), wins: [{ k: 'grid', x0: 0.2, x1: 4.75, y0: 4.45, y1: 5.9, n: 6, m: 1, fr: C('#55503f'), gl: C('#3b4143') }], front: [{ k: 'gate', x0: 0.25, x1: 1.35, col: shade(C('#8a8884'), 1.2) }, { k: 'glass', x0: 1.9, x1: 4.6, n: 3, fr: C('#e6e8e5'), col: C('#6a7674') }] }, (T) => {
    const w = T.w; T.awn(0, w, 6.5, 6.1, 0.95, C('#7d848a'), { k: 'zinc' }); for (const x of [0.02, 1.15, 2.2, 3.5]) T.ac(x, 3.95, 0.05);
    T.sign(0.3, 4.75, 3.08, 3.92, '#d6d8d2', (g, W, H, t) => { t('李恆昌貿易公司', 0.55, 0.35, 0.5, '#d07a80', { f: 'kai', wt: 900, max: 0.78 }); t('LEE HENG CHEONG TRADING CO', 0.53, 0.8, 0.28, '#5f7f80', { wt: 800, max: 0.86 }); g.strokeStyle = '#a9aca6'; g.strokeRect(W * 0.03, H * 0.16, W * 0.055, H * 0.5); }, { d: 0.12 }); T.awn(-0.1, w, 3.06, 2.68, 1.1, TILE, { k: 'tile' });
    T.plant(1.0, -0.3, 1.1); T.plant(1.45, -0.15, 1.0, C('#b06a44'), C('#7a9a4a')); T.plant(4.35, -0.35, 1.9, C('#8a8a84'), C('#4f8a44')); for (const x of [2.3, 3.2]) for (const [a, b] of [[x, -0.5], [x + 0.35, -0.5]]) { T.bx(T.nq, a - 0.02, a + 0.02, 0.14, 1.0, b - 0.02, b + 0.02, C('#1f4a38'), 'fblr'); for (const y of [0.4, 0.97]) T.bx(T.nq, x, x + 0.35, y, y + 0.03, b - 0.02, b + 0.02, C('#1f4a38'), 'fbtd'); }
    { const G = T.G, p = T.at(w - 0.1, 0.55), H = new Frame(p[0], -p[1], G.nx, G.nz, -G.tx, -G.tz), m = 16, q = (i, z, k = 1) => H.p(Math.cos(i * 2 * Math.PI / m) * 0.42 * k, 5.15 + Math.sin(i * 2 * Math.PI / m) * 0.8 * k, z); for (const [z, f] of [[0.1, 0], [-0.1, 1]]) { const pts = Array.from({ length: m }, (_, i) => q(i, z)); fan(T.Q, f ? pts.reverse() : pts, C('#26282e'), 1); const ring = Array.from({ length: m }, (_, i) => q(i, z + (f ? -0.008 : 0.008), 0.86)); fan(T.nq, f ? ring.reverse() : ring, C('#c9ccd0'), 1); } for (let i = 0; i < m; i++) fan(T.Q, [q(i, 0.1), q(i, -0.1), q(i + 1, -0.1), q(i + 1, 0.1)], C('#1c1d22')); }
    T.grime(0.1, w - 0.1, 4.4, 0.45, 0.6); T.pipe(0.06, 0.2, 6.3, C('#a9714a'), 0.1);
  });

  // ================================================================ 7 Hong Kong Pau Cafe：深紅店面
  const OWH = P('#dedcd0', 1.25), DRED = C('#6f2420');
  shop(6, 1, { h: 6.6, col: OWH, pier: P('#7a4a44'), beam: P('#8a5048'), roof: zinc('#cdbf9a', { fas: C('#7a4a42') }), floor: C('#7a4a3a'), inner: P('#6f2420'), wins: [{ k: 'grid', x0: 0.25, x1: 4.75, y0: 4.45, y1: 5.5, n: 6, m: 1, fr: C('#4a3a2e'), gl: C('#39403e') }, { k: 'grid', x0: 0.25, x1: 4.75, y0: 5.52, y1: 5.9, n: 3, m: 1, fr: C('#4a3a2e'), gl: C('#2d3230') }], front: [{ k: 'open', x0: 0.6, x1: 3.5, y1: 2.35, cs: ['#a9adae', '#b98a4a', '#8a8d90', '#c9a86a'] }] }, (T) => {
    const w = T.w; T.ledge(6.02, 6.08, 0.06, OWH); T.ac(3.85, 3.95, 0.05); T.grime(0.1, w - 0.1, 4.4, 1.2, 0.55); T.awn(0, w, 3.06, 2.68, 1.1, TILE, { k: 'tile' });
    T.sign(0.9, 3.9, 2.3, 2.72, '#8a2420', (g, W, H, t) => { g.fillStyle = '#e6c040'; g.beginPath(); g.arc(W * 0.09, H / 2, H * 0.42, 0, 7); g.fill(); t('旬', 0.09, 0.53, 0.62, '#8a2420', { f: 'kai', wt: 900 }); t('HONG KONG PAU CAFE', 0.57, 0.54, 0.5, '#e6c040', { f: 'serif', max: 0.78 }); }, { z: -1.9, d: 0.06 });
    for (let i = 0; i < 3; i++) { const x = 0.75 + i * 0.85; T.bx(T.Q, x, x + 0.72, 0.14, 1.6, -1.75, -1.25, C('#aeb2b3'), 'fblrt'); for (let j = 0; j < 4; j++) panel(T.nq, T.G, x + 0.06, x + 0.66, 0.35 + j * 0.3, 0.56 + j * 0.3, -1.245, null, C(j % 2 ? '#d9c9a0' : '#e6dcc0')); } for (let i = 0; i <= 8; i++) T.bx(T.nq, 0.6 + i * 0.36, 0.63 + i * 0.36, 0.14, 2.25, -1.12, -1.09, DRED, 'fblr');
    T.table(1.3, -0.35, { r: 0.4, n: 2, top: '#a9743f', chair: '#d8602a' }); T.table(3.9, -0.9, { top: '#a9743f', chair: '#d8602a' }); T.bx(T.Q, 4.55, w - 0.02, 2.75, 6.5, 0, 0.1, C('#5f6266'), 'flr'); T.pipe(4.5, 3.9, 6.5, C('#2f62a8'), 0.08);
  });

  // ================================================================ 8 白牆灰邊的轉角（也是茶室）：兩個拱、西邊臨小巷
  const WG = P('#e4e6ea', 1.3), TR = C('#5b5e63');
  shop(7, 1, { h: 6.6, col: WG, side: WG, endCol: P('#8a8d90', 1.15), roof: zinc('#a9a9a2', { fas: C('#55585c') }), yb: 2.45, yl: 2.9, pw: 0.9, endW: true, floor: C('#b8603a'), inner: P('#7a3326'), front: [{ k: 'wood', x0: 0.35, x1: 2.6, n: 9, col: C('#7f3a2a') }, { k: 'dark', x0: 2.7, x1: 4.6 }], wins: [[0.85, 1.9], [3.1, 4.15]].map(([x0, x1]) => ({ k: 'grid', x0, x1, y0: 4.35, y1: 5.55, n: 2, m: 1, fr: C('#f0f1f0'), gl: C('#3b4246') })),
  }, (T) => {
    const w = T.w; T.arcs([1.35, 3.65], 5.65, 0.78, 0.17, 0.08, TR, 0.62); T.ledge(5.6, 5.76, 0.08, TR, 0.28, 0.56); T.ledge(5.6, 5.76, 0.08, TR, 2.14, 2.86); T.ledge(5.6, 5.76, 0.08, TR, 4.44, w - 0.28); T.ledge(3.12, 3.28, 0.12, TR, 0.28, w - 0.28); for (const x of [0.14, w - 0.14]) { T.bx(T.Q, x - 0.14, x + 0.14, 0.02, 6.4, 0, 0.12, TR, 'flr'); T.bx(T.Q, x - 0.2, x + 0.2, 3.05, 3.35, 0, 0.18, TR, 'flrtd'); T.bx(T.Q, x - 0.2, x + 0.2, 6.2, 6.42, 0, 0.18, TR, 'flrtd'); }
    T.table(1.3, -0.9, { top: '#c98a5a', chair: '#d8602a' }); T.table(3.3, -0.8, { top: '#c98a5a', chair: '#d8602a' }); T.table(4.3, -1.4, { n: 2, top: '#c98a5a', chair: '#d8602a' }); T.pipe(w - 0.35, 0.2, 6.3, TR, 0.15);
    // 西側（小巷）：白牆小窗、下半灰、紅色拉門
    const H = T.V; for (const [x, y] of [[3.4, 4.5], [7.2, 4.5]]) { H.box(T.nw, x - 0.15, x + 0.85, y + 1.02, y + 1.16, 0, 0.14, TR, 'flrtd', 0); H.box(T.nq, x, x + 0.7, y, y + 1.0, 0, 0.03, C('#f0f1f0'), 'flrtd', 0); panel(T.GL, H, x + 0.05, x + 0.33, y + 0.05, y + 0.95, 0.035, null, C('#3b4246')); panel(T.GL, H, x + 0.37, x + 0.65, y + 0.05, y + 0.95, 0.035, null, C('#3b4246')); } for (const x of [4.6, 8.6]) { H.box(T.nq, x, x + 1.7, 0.1, 2.3, 0, 0.03, C('#a83a34'), 'flrt', 0); for (let i = 0; i < 8; i++) H.box(T.nq, x, x + 1.7, 0.2 + i * 0.27, 0.23 + i * 0.27, 0.03, 0.045, C('#8a2c28'), 'ftd', 0); } H.box(T.nq, 9.5, 10.3, 3.6, 4.15, 0.02, 0.34, C('#dcdcd6'), 'flrtd', 0); H.box(T.nw, 2.4, 14, 2.85, 2.95, 0, 0.06, TR, 'flrtd', 0);
  });
  ballLamp(site, kit, 973.6, -660.6); ballLamp(site, kit, 934.0, -640.6);
  R.done(); void WHITE; void disc; void wall;
}
