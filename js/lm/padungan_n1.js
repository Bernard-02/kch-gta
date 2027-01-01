// 浮羅岸北側、最靠近牌坊的一排（#25827 前面 14 公尺；第 49 版）：Kosmec 藥房到天利飲食坊，八間兩層樓。
// 使用者 2027-01-01：「你可以開始將拱門裏面的店面一個個比照真實的幫我建出來」。尺寸、顏色、招牌照 2026-02 街景（照片只當參考）；過年的棚子和燈籠不做，看不清楚的字留白。
import { row, ballLamp, P, C, WHITE, shade, panel, cyl, disc, fan, rod, Frame } from './padungan_kit.js';
const DK = C('#1c1c1c'), IRON = C('#33363a'), ALU = C('#c9cccb');

export default function build(site, kit) {
  const R = row(site, kit, [[953.3, -627.6], [989.2, -646.5]], { n: 8, seed: 11 }), { shop, rnd } = R, zinc = (c, q = {}) => ({ k: 'zinc', rise: 1.35, over: 0.55, col: C(c), fas: C('#5d3a33'), ...q });

  // ================================================================ 1 Kosmec 藥房：鮮黃，街角
  const YEL = P('#f2d84e', 1.3);
  shop(0, 1, { h: 6.55, col: YEL, side: YEL, endCol: YEL, roof: zinc('#a79a88', { fas: C('#6a2b24') }), endE: true, floor: C('#d8c8ae'),
    wins: [[0.5, 1.35], [1.95, 2.8], [3.4, 4.25]].map(([x0, x1]) => ({ k: 'grid', x0, x1, y0: 4.2, y1: 5.3, n: 2, m: 3, fr: C('#a8694f'), gl: C('#4c4436'), sur: { c: C('#b87a5f'), w: 0.07, d: 0.03 } })),
    front: [{ k: 'glass', x0: 0.5, x1: 4.6, n: 4, col: C('#5f7276'), fr: ALU }] }, (T) => {
    const w = T.w; T.ledge(5.5, 5.62, 0.22, YEL); T.ledge(3.98, 4.08, 0.1, YEL); T.ac(2.3, 5.72, 0.02); T.grime(0.1, w - 0.1, 5.48, 0.3, 0.8);
    T.sign(1.05, w - 0.03, 3.02, 3.95, '#2a63b8', (g, W, H, t) => { g.fillStyle = '#3f8f4a'; g.beginPath(); g.ellipse(W * 0.11, H * 0.5, H * 0.28, H * 0.36, 0.4, 0, 7); g.fill(); g.fillStyle = '#e46a58'; g.beginPath(); g.arc(W * 0.13, H * 0.34, H * 0.15, 0, 7); g.fill(); t('KOSMEC', 0.5, 0.33, 0.44, '#ffe14a', { wt: 800, it: true, max: 0.5 }); t('PHARMACY', 0.5, 0.74, 0.34, '#ffffff', { max: 0.5 }); t('康', 0.88, 0.5, 0.56, '#8fd25a', { f: 'cjk' }); }, { d: 0.14 });
    T.flag(0.6, 0.1, 0.95, 3.0, 4.0, '#e9eef0', (g, W, H, t) => { g.fillStyle = '#4b9a63'; g.beginPath(); g.arc(W / 2, H * 0.4, W * 0.3, 0, 7); g.fill(); t('FARMASI', 0.5, 0.84, 0.13, '#2a5a8a'); });
    T.pipe(w - 0.04, 0.2, 6.3, C('#e6e6e0'));
    // 西山牆：自己設計的壁畫（真的那面是別人的作品，不照抄）：老雜貨店的木架、藤籃、陶甕
    const E = T.E, uv = T.kit.art(440, 232, (g, W, H) => {
      g.fillStyle = '#8a5a38'; g.fillRect(0, 0, W, H); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(${i % 2 ? '50,28,14' : '190,130,84'},${0.1 + 0.15 * rnd()})`; g.fillRect(W * i / 26, 0, W / 26 - 1, H); }
      for (const y of [0.3, 0.58, 0.86]) { g.fillStyle = '#4a2c1a'; g.fillRect(W * 0.05, H * y, W * 0.9, H * 0.025); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(W * 0.05, H * (y + 0.025), W * 0.9, H * 0.03); }
      const bask = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - r, y - r * 0.95); g.quadraticCurveTo(x - r * 0.95, y, x - r * 0.6, y); g.lineTo(x + r * 0.6, y); g.quadraticCurveTo(x + r * 0.95, y, x + r, y - r * 0.95); g.fill(); g.strokeStyle = 'rgba(70,38,16,.55)'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x - r * (0.66 + i * 0.06), y - r * i * 0.17); g.lineTo(x + r * (0.66 + i * 0.06), y - r * i * 0.17); g.stroke(); } for (let i = -3; i < 4; i++) { g.beginPath(); g.moveTo(x + i * r * 0.18, y); g.lineTo(x + i * r * 0.28, y - r * 0.95); g.stroke(); } g.fillStyle = '#3a2212'; g.beginPath(); g.ellipse(x, y - r * 0.95, r, r * 0.2, 0, 0, 7); g.fill(); };
      const jar = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y - r, r * 0.8, r, 0, 0, 7); g.fill(); g.fillRect(x - r * 0.4, y - r * 2.15, r * 0.8, r * 0.35); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.ellipse(x - r * 0.3, y - r * 1.2, r * 0.16, r * 0.45, 0.2, 0, 7); g.fill(); };
      for (const [y, n] of [[0.3, 7], [0.58, 6], [0.86, 7]]) for (let i = 0; i < n; i++) { const x = W * (0.1 + 0.82 * i / (n - 1)), r = H * (0.085 + 0.02 * rnd()); (i * 7 + n) % 3 ? bask(x, H * y, r, ['#d9a860', '#c48a4a', '#e0bd80'][i % 3]) : jar(x, H * y, r, ['#3f6a78', '#a8482e', '#6a7a4a'][i % 3]); }
      g.fillStyle = 'rgba(255,226,160,.13)'; g.beginPath(); g.moveTo(W * 0.3, 0); g.lineTo(W * 0.55, 0); g.lineTo(W * 0.85, H); g.lineTo(W * 0.35, H); g.fill(); });
    panel(T.S, E, 0.3, 11.5, 0.5, 6.4, 0.02, uv); for (const [x, y] of [[2.2, 5.2], [5.2, 4.6]]) { const q = [E.p(x, y + 0.35, 0.02), E.p(x, y, 0.75), E.p(x + 1.5, y, 0.75), E.p(x + 1.5, y + 0.35, 0.02)]; fan(T.A, q, C('#9aa09e'), 1); }
    for (const [x, y] of [[3.4, 3.7], [4.6, 3.7], [8.4, 3.6]]) { E.box(T.nq, x, x + 0.8, y, y + 0.55, 0.02, 0.36, C('#dcdcd6'), 'flrtd', 0); disc(T.nq, E, x + 0.3, y + 0.28, 0.2, 0.37, C('#4a4f52'), { seg: 7 }); }
    { const z = T.kit.art(128, 40, (g, W, H) => { g.fillStyle = '#2a4f9a'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = '700 24px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PHARMACY', W / 2, H / 2); }); E.box(T.Q, 11.75, 13.8, 2.75, 3.2, 0, 0.1, C('#2a4f9a'), 'lrtd', 0); panel(T.S, E, 11.75, 13.8, 2.75, 3.2, 0.1, z); }
  });

  // ================================================================ 2 Dayuh Cuisine：奶油色，一長條窗
  const CRM = P('#e9d5a4', 1.3);
  shop(1, 1, { h: 6.5, col: CRM, pier: P('#e6dcc4'), roof: zinc('#c4ccd2'), floor: C('#8f8478'),
    wins: [{ k: 'grid', x0: 0.75, x1: 4.55, y0: 4.45, y1: 5.55, n: 4, m: 1, fr: C('#4a3a2e'), gl: C('#39413f') }, { k: 'grid', x0: 0.75, x1: 4.55, y0: 5.57, y1: 5.9, n: 4, m: 1, fr: C('#4a3a2e'), gl: C('#2c312f') }],
    front: [{ k: 'gate', x0: 0.35, x1: 4.7, col: shade(C('#c4c0b8'), 1.3) }] }, (T) => {
    const w = T.w; T.ledge(6.02, 6.1, 0.12, CRM); T.ledge(3.9, 4.0, 0.1, CRM); T.grime(0.1, w - 0.1, 4.4, 0.9, 0.7); for (const x of [0.12, w - 0.1]) { T.pipe(x, 0.2, 6.3, C('#e9e9e3'), 0.12); }
    T.sign(0.45, 1.9, 2.32, 2.66, '#8f231f', (g, W, H, t) => t('DAYUH', 0.5, 0.54, 0.8, '#f2e2c0', { wt: 800 }), { z: -0.55, d: 0.05 }); T.sign(3.05, 4.6, 2.32, 2.66, '#c99a3e', (g, W, H, t) => t('CUISINE', 0.5, 0.54, 0.8, '#2a1c10', { wt: 800 }), { z: -0.55, d: 0.05 });
    T.flag(0.34, 0.12, 0.92, 3.5, 5.8, '#efe6e8', (g, W, H) => { g.strokeStyle = '#6a3a5a'; g.lineWidth = W * 0.06; g.strokeRect(0, 0, W, H); g.fillStyle = '#c8405a'; for (const [x, y] of [[0.4, 0.18], [0.6, 0.24], [0.45, 0.31]]) { g.beginPath(); g.arc(W * x, H * y, W * 0.07, 0, 7); g.fill(); } g.fillStyle = '#6a3a5a'; for (const [y, l] of [[0.52, 0.5], [0.64, 0.42], [0.76, 0.46]]) g.fillRect(W * (0.5 - l / 2), H * y, W * l, H * 0.035); }, { side: '#6a3a5a' });
    T.table(1.2, -1.1, { n: 2, chair: '#d8452c' }); T.table(3.5, -1.1, { n: 3, chair: '#d8452c' });
  });

  // ================================================================ 3 大蔬食尚 Big Veggie：三個紅拱
  const BEI = P('#dccfb9', 1.3), RED = C('#a83a30');
  shop(2, 1, { h: 6.5, col: BEI, roof: zinc('#8fb0c8'), floor: C('#cfc8bc'),
    wins: [[0.6, 1.5, 4.5, 5.8], [2.05, 3.0, 4.05, 5.8], [3.55, 4.45, 4.5, 5.8]].map(([x0, x1, y0, y1]) => ({ k: 'grid', x0, x1, y0, y1, n: 2, m: 1, fr: C('#eceee9'), gl: C('#3f8f76') })),
    front: [{ k: 'gate', x0: 0.3, x1: 2.3, col: C('#4b4a48') }, { k: 'gate', x0: 2.45, x1: 4.75, col: shade(C('#4fa593'), 1.9) }] }, (T) => {
    const w = T.w; T.arcs([1.05, 2.53, 4.0], 5.72, 0.62, 0.12, 0.06, RED, 0.55); T.ac(-0.1, 4.05, 0.02); T.ledge(2.86, 3.02, 0.08, RED, 4.5, w);
    T.bx(T.Q, 0.25, w - 0.25, 2.5, 2.75, -0.35, -0.1, C('#3f8378'), 'flrd');
    T.sign(0.05, 4.62, 3.08, 4.0, '#eef2ec', (g, W, H, t) => { g.fillStyle = '#8fc43f'; g.beginPath(); g.moveTo(0, H); g.quadraticCurveTo(W * 0.5, H * 0.82, W, H * 0.9); g.lineTo(W, H); g.fill(); t('大蔬食尚', 0.29, 0.42, 0.56, '#2f7a3a', { f: 'kai', wt: 900, max: 0.46 }); t('Super Tasty', 0.5, 0.78, 0.2, '#3f6a4a', { it: true, max: 0.2 }); t('Big Veggie', 0.78, 0.62, 0.42, '#1f7f58', { wt: 800, max: 0.4 }); g.fillStyle = '#c0392b'; g.beginPath(); g.ellipse(W * 0.56, H * 0.25, H * 0.09, H * 0.15, 0, 0, 7); g.fill(); }, { d: 0.14 });
    T.flag(w - 0.3, 0.08, 0.62, 4.15, 5.65, '#56616c', (g, W, H, t) => '大蔬食尚'.split('').forEach((c, i) => t(c, 0.5, 0.17 + i * 0.22, 0.17, '#e9eef0', { f: 'kai' })));
    T.pipe(0.05, 0.2, 6.3, C('#e9e9e3')); T.plant(4.7, -0.4, 0.7);
  });

  // ================================================================ 4 深灰：三個拱、鐵捲門，沒有招牌
  const CHAR = P('#5c5d63', 1.15), GB = C('#8f979f');
  shop(3, 1, { h: 6.5, col: CHAR, roof: zinc('#8fb0c8', { fas: C('#d9dcda') }), yb: 2.7, floor: C('#77706a'), inner: P('#4c4d52'),
    wins: [[0.62, 1.62], [3.45, 4.45]].map(([x0, x1]) => ({ k: 'grid', x0, x1, y0: 4.6, y1: 5.8, n: 4, m: 4, fr: GB, gl: C('#3b3a3c'), t: 0.045, sur: { c: GB, w: 0.06, d: 0.03 } })),
    front: [{ k: 'gate', x0: 0.25, x1: 0.95, col: shade(C('#4f9b88'), 1.9) }, { k: 'roller', x0: 1.1, x1: 4.75, col: C('#8b8780') }] }, (T) => {
    const w = T.w; T.arcs([1.12, 2.53, 3.95], 5.78, 0.6, 0.12, 0.07, GB, 0.48); T.french(2.02, 3.02, 3.85, 5.95, GB, { m: 3 }); T.ledge(3.52, 3.66, 0.12, CHAR); T.ledge(3.04, 3.1, 0.06, CHAR);
    for (let i = 0; i < 9; i++) T.patch(1.0 + 3.4 * rnd(), 3.32 + 0.12 * rnd(), 0.05 + 0.1 * rnd(), C('#dcdad4'), 0.014);
    T.crate(1.9, 2.5, 0.14, 0.95, -1.9, -1.5, '#33363a'); T.crate(2.7, 3.2, 0.14, 0.8, -1.9, -1.4, '#3f4246'); T.crate(3.3, 3.75, 0.14, 0.75, -1.8, -1.4, '#a97b50'); T.crate(3.1, 4.1, 0.14, 0.55, -0.85, -0.45, '#b98a5c'); T.crate(4.25, 4.6, 0.14, 0.7, -0.7, -0.35, '#2b2c2e');
    for (const [x, z] of [[2.15, -1.4], [2.95, -1.35]]) rod(T.nq, T.G.p(x, 0.5, z), T.G.p(x + 0.1, 1.15, z + 0.35), 0.02, 0.02, C('#a82a24'), { seg: 4 });
    T.pipe(w - 0.05, 0.2, 6.3, C('#e3e4df'), 0.1); T.vine(w - 0.12, 2.2, 3.9, 0.3, C('#7a6a3a'));
  });

  // ================================================================ 5 大隆貿易公司：橘粉，兩塊招牌、藍帆布
  const SAL = P('#e59a84', 1.25);
  shop(4, 1, { h: 6.55, col: SAL, pier: SAL, roof: zinc('#8f7468', { fas: C('#c9cbc6') }), floor: C('#8a7f74'),
    wins: [{ k: 'grid', x0: 0.2, x1: 4.75, y0: 4.3, y1: 5.35, n: 4, m: 1, fr: C('#cfd2d0'), gl: C('#34383a') }], front: [{ k: 'open', x0: 0.3, x1: 4.75, y1: 2.55, cs: ['#6a3a34', '#33363a', '#3a4a5e', '#7a5a44', '#4a4d4f', '#6a6250'] }] }, (T) => {
    const w = T.w; T.ledge(5.38, 5.46, 0.14, SAL);
    T.sign(0.4, 4.6, 5.48, 6.32, '#3a2440', (g, W, H, t) => { g.fillStyle = '#d9cfae'; g.fillRect(0, 0, W * 0.15, H); g.fillRect(W * 0.9, 0, W * 0.1, H); g.fillStyle = '#8f8768'; for (let i = 0; i < 5; i++) g.fillRect(W * 0.03, H * (0.18 + i * 0.15), W * 0.09, H * 0.05); t('大隆貿易公司', 0.53, 0.37, 0.52, '#f0c84a', { f: 'kai', wt: 900, max: 0.66 }); t('TAI LEONG TRADING COMPANY', 0.53, 0.8, 0.24, '#f0dc9a', { max: 0.7 }); }, { d: 0.18, side: '#cfc8ae' });
    T.sign(0.4, 4.6, 3.22, 4.1, '#e6dfb4', (g, W, H, t) => { g.fillStyle = '#7fb3b0'; g.fillRect(0, H * 0.84, W, H * 0.16); t('TAI LEONG TRADING CO.', 0.04, 0.16, 0.17, '#3a4a5a', { al: 'left', max: 0.5 }); t('大隆貿易公司', 0.5, 0.16, 0.17, '#3a4a5a', { f: 'cjk', al: 'left', max: 0.3 }); t('Jetmaster', 0.82, 0.42, 0.34, '#e07a2a', { wt: 800, max: 0.3 }); t('WATER PRESSURE SOLUTION', 0.82, 0.66, 0.1, '#3a5a7a', { max: 0.3 }); [['#c8452c', 0.08], ['#2f6fa8', 0.2], ['#e0a02a', 0.32], ['#3f8a5a', 0.44], ['#55585a', 0.55]].forEach(([c, x]) => { g.fillStyle = c; g.fillRect(W * x, H * 0.48, W * 0.06, H * 0.28); g.beginPath(); g.arc(W * (x + 0.03), H * 0.48, W * 0.026, 0, 7); g.fill(); g.fillStyle = '#222'; for (const k of [0.01, 0.05]) { g.beginPath(); g.arc(W * (x + k), H * 0.78, H * 0.05, 0, 7); g.fill(); } }); }, { d: 0.12 });
    T.awn(0.02, w - 0.02, 3.15, 2.72, 1.05, C('#2f6fc0'), { skirt: 0.28 }); { const uv = T.kit.art(288, 18, (g, W, H) => { g.fillStyle = '#2f6fc0'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = 'italic 700 14px Arial'; g.textBaseline = 'middle'; for (let i = 0; i < 4; i++) g.fillText('Jetmaster', 8 + i * 72, H / 2); }); panel(T.S, T.G, 0.05, w - 0.05, 2.45, 2.71, 1.075, uv); }
    T.flag(0.3, 0.1, 0.85, 3.2, 6.1, '#e6dcb0', (g, W, H, t) => { g.fillStyle = '#4a7f9a'; g.fillRect(0, H * 0.72, W, H * 0.28); '大隆貿易公司'.split('').forEach((c, i) => t(c, 0.5, 0.08 + i * 0.1, 0.075, '#33406a', { f: 'cjk' })); }, { side: '#dcdcd4', d: 0.22 });
    // 水泥攪拌機、藍色空壓機、手推車（門口擺的貨）
    { const p = T.at(3.7, 0.35), F = new Frame(p[0], -p[1], 0.8, 0.6, -0.6, 0.8); cyl(T.Q, F, 0, 0, 0.18, 0.42, 0.45, 0.78, C('#d8502a'), { seg: 10, m: 0, bottom: true }); cyl(T.Q, F, 0, 0, 0.42, 0.26, 0.78, 1.15, C('#d8502a'), { seg: 10, m: 0, top: true }); for (const x of [-0.25, 0.25]) F.box(T.nq, x - 0.03, x + 0.03, 0.03, 0.6, -0.25, 0.25, C('#33363a'), 'fblr', 0); }
    { const p = T.at(2.9, 0.1), F = new Frame(p[0], -p[1], 1, 0, 0, 1); cyl(T.Q, F, 0, 0, 0.24, 0.24, 0.16, 0.72, C('#2f6fb8'), { seg: 9, m: 0, top: true }); cyl(T.nq, F, 0, 0, 0.1, 0.1, 0.72, 0.9, C('#33363a'), { seg: 7, m: 0, top: true }); }
    for (let i = 0; i < 7; i++) T.crate(0.5 + i * 0.58, 0.92 + i * 0.58, 0.14, 0.6 + 0.7 * rnd(), -1.5 - 0.3 * rnd(), -1.05, ['#33363a', '#8a342c', '#55606a', '#8f7a4a', '#3f4a44', '#6a6d70', '#7a4434'][i]);
    T.grime(0.1, w - 0.1, 4.28, 0.18, 0.55); T.grime(0, 0.4, 2.7, 2, 0.5, SAL, 0.014); T.pipe(0.06, 0.2, 6.3, C('#e9e9e3'), 0.1);
  });

  // ================================================================ 6 J.H.D.L. Company 仁和假牙技工：四台冷氣
  const OFF = P('#d9d4c9', 1.25);
  shop(5, 1, { h: 6.5, col: OFF, roof: zinc('#b0935a'), floor: C('#5f5c58'), inner: P('#3a3a3c'),
    wins: [{ k: 'grid', x0: 0.55, x1: 4.55, y0: 4.35, y1: 5.5, n: 6, m: 1, fr: C('#e6e8e6'), gl: C('#55636c') }, { k: 'grid', x0: 0.55, x1: 4.55, y0: 5.52, y1: 5.88, n: 3, m: 1, fr: C('#e6e8e6'), gl: C('#3f484e') }],
    front: [{ k: 'dark', x0: 0.3, x1: 3.4 }, { k: 'glass', x0: 3.55, x1: 4.75, n: 2, col: C('#4d585b') }] }, (T) => {
    const w = T.w; T.ac(0.12, 4.28, 0.05); T.ac(1.72, 4.22, 0.05); T.ac(3.3, 4.22, 0.05); T.ac(4.12, 4.28, 0.05);
    T.sign(0.08, 4.95, 3.44, 4.14, '#2b2f96', (g, W, H, t) => { t('J. H. D. L. COMPANY', 0.5, 0.38, 0.56, '#ffffff', { wt: 800, max: 0.86 }); t('仁 和 假 牙 技 工', 0.5, 0.8, 0.28, '#ffffff', { f: 'cjk' }); }, { d: 0.1 });
    T.awn(-0.1, w + 0.1, 3.16, 2.82, 1.25, C('#b9b7ae'), { k: 'zinc' }); T.grime(0.1, w - 0.1, 3.42, 0.3, 0.4);
    T.flag(0.24, 0.1, 0.9, 4.75, 5.5, '#d9c9a8', (g, W, H, t) => t('DAB', 0.5, 0.5, 0.5, '#8f8f88', { wt: 800 })); T.crate(-0.2, 0.3, 3.7, 4.2, 0.05, 0.5, '#8a4a3a');
    T.flag(w - 0.22, 0.1, 0.72, 2.95, 5.7, '#33343a', (g, W, H) => { g.fillStyle = '#e0484a'; g.beginPath(); g.arc(W / 2, H * 0.42, W * 0.2, 0, 7); g.fill(); g.beginPath(); g.moveTo(W * 0.33, H * 0.44); g.lineTo(W * 0.67, H * 0.44); g.lineTo(W * 0.5, H * 0.55); g.fill(); g.fillStyle = '#33343a'; g.beginPath(); g.arc(W / 2, H * 0.42, W * 0.08, 0, 7); g.fill(); }, { d: 0.24 });
    for (const [a, b] of [[0.3, 2.0], [3.3, 4.8]]) { T.bx(T.Q, a, b, 1.0, 1.06, -0.28, 0.02, C('#a8683a'), 'fblrtd'); for (const x of [a + 0.05, b - 0.05]) T.bx(T.nq, x - 0.03, x + 0.03, 0.14, 1.0, -0.16, -0.1, DK, 'fblr'); }
    for (const x of [0.5, 1.5, 2.5]) T.table(x + 0.2, -1.2, { n: 2, chair: '#e6e6e2', top: '#6a4a34', r: 0.32 }); T.vine(0.25, 3.1, 3.5, 0.25);
  });

  // ================================================================ 7 橄欖綠麵店：圓招牌、中式格子鐵花
  const OLI = P('#b3b878', 1.25), TEA = C('#2f6660');
  shop(6, 1, { h: 6.5, col: OLI, roof: zinc('#b0935a'), floor: C('#4f4b48'),
    wins: [[0.4, 1.35, 4.55, 5.75], [3.6, 4.45, 4.55, 5.75]].map(([x0, x1, y0, y1]) => ({ k: 'louvre', x0, x1, y0, y1, n: 2, fr: TEA, open: x0 < 1 ? 2 : 0, gl: C('#3a2f28'), sur: { c: TEA, w: 0.06, d: 0.03 } })),
    front: [{ k: 'gate', x0: 0.3, x1: 3.4, col: shade(C('#6f9a80'), 1.7) }, { k: 'open', x0: 3.55, x1: 4.75, cs: ['#6a4a34', '#55585a', '#7a4438'] }] }, (T) => {
    const w = T.w, G = T.G; T.french(2.05, 3.0, 3.7, 5.75, TEA, { mid: 0.5, gl: C('#274f4c') }); T.awn(-0.05, w - 0.25, 6.3, 5.98, 1.1, C('#a8564a'), { k: 'tile' }); T.ledge(3.52, 3.62, 0.1, OLI); T.ledge(3.06, 3.14, 0.08, OLI); T.arcs([1.0, 2.5, 4.0], 5.9, 0.55, 0.09, 0.04, OLI, 0.4);
    { const a = 1.2, b = 4.2, y0 = 2.45, y1 = 3.45, z = 0.35, bar = (x0, x1, y2, y3) => T.bx(T.nq, x0, x1, y2, y3, z - 0.02, z + 0.02, IRON, 'fblrtd'); for (const y of [y0, y1]) bar(a, b, y - 0.02, y + 0.02); for (const x of [a, b]) bar(x - 0.02, x + 0.02, y0, y1); for (const [x0, x1] of [[a, 2.05], [3.35, b]]) { for (const y of [y0 + 0.25, (y0 + y1) / 2, y1 - 0.25]) bar(x0, x1, y - 0.015, y + 0.015); for (let i = 1; i < 4; i++) { const x = x0 + (x1 - x0) * i / 4; bar(x - 0.015, x + 0.015, y0 + (i % 2) * 0.25, y1 - (i % 2) * 0.25); } }
      const uv = T.kit.art(96, 96, (g, W, H) => { g.fillStyle = '#f2efe8'; g.fillRect(0, 0, W, H); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(W / 2, H / 2, W * 0.47, 1.2, 4.6); g.fill(); g.strokeStyle = '#c8302a'; g.lineWidth = 3; g.beginPath(); g.arc(W / 2, H / 2, W * 0.46, 0, 7); g.stroke(); g.fillStyle = '#f2efe8'; g.beginPath(); g.arc(W * 0.34, H * 0.56, W * 0.2, 0, Math.PI); g.fill(); g.strokeStyle = '#f2efe8'; for (const x of [0.26, 0.34, 0.42]) { g.beginPath(); g.moveTo(W * x, H * 0.5); g.quadraticCurveTo(W * (x - 0.05), H * 0.4, W * x, H * 0.3); g.stroke(); } g.fillStyle = '#1c1c1c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 44px "Noto Serif CJK TC","Songti TC",serif'; g.fillText('麵', W * 0.64, H * 0.6); });
      const m = 20, cx = 2.7, cy = 2.95, r = 0.66, ps = Array.from({ length: m }, (_, i) => [Math.cos(i * 2 * Math.PI / m), Math.sin(i * 2 * Math.PI / m)]); fan(T.S, ps.map(([x, y]) => G.p(cx + x * r, cy + y * r, z + 0.1)), WHITE, 1, ps.map(([x, y]) => [uv[0] + (uv[2] - uv[0]) * (x + 1) / 2, uv[1] + (uv[3] - uv[1]) * (y + 1) / 2])); fan(T.Q, ps.slice().reverse().map(([x, y]) => G.p(cx + x * r, cy + y * r, z - 0.02)), C('#d9d6cf'), 0.8); for (let i = 0; i < m; i++) { const a2 = ps[i], b2 = ps[(i + 1) % m]; fan(T.Q, [G.p(cx + a2[0] * r, cy + a2[1] * r, z + 0.1), G.p(cx + a2[0] * r, cy + a2[1] * r, z - 0.02), G.p(cx + b2[0] * r, cy + b2[1] * r, z - 0.02), G.p(cx + b2[0] * r, cy + b2[1] * r, z + 0.1)], C('#b02a24')); }
      for (const x of [1.3, 4.1]) rod(T.nq, G.p(x, y1, z), G.p(x, y1 + 0.3, 0), 0.015, 0.015, IRON, { seg: 3 }); }
    T.plant(0.2, 0.35, 1.5, C('#8a8a84'), C('#8aa63f')); { const uv = T.kit.art(44, 112, (g, W, H) => { g.fillStyle = '#2a2624'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2efe8'; g.fillRect(0, 0, W, H * 0.2); g.fillStyle = '#c8302a'; g.fillRect(W * 0.1, H * 0.05, W * 0.8, H * 0.1); g.fillStyle = '#c98a4a'; g.beginPath(); g.ellipse(W / 2, H * 0.62, W * 0.34, H * 0.1, 0, 0, 7); g.fill(); g.fillStyle = '#e8c070'; g.beginPath(); g.ellipse(W / 2, H * 0.6, W * 0.25, H * 0.06, 0, 0, 7); g.fill(); }); T.bx(T.Q, 0.55, 1.15, 0.05, 1.75, 0.3, 0.34, C('#c9cccb'), 'blrt'); panel(T.S, G, 0.55, 1.15, 0.05, 1.75, 0.345, uv); }
    T.table(4.1, -1.1, { n: 2, chair: '#6a4a34', top: '#a8743f' }); T.pipe(0.05, 0.2, 6.3, C('#cfd0ca'), 0.1);
  });

  // ================================================================ 8 天利飲食坊 T. Lee Cafe：三扇拱窗、屋頂小山牆
  const VAN = P('#f0e2a2', 1.28), BRN = C('#5f3528');
  shop(7, 1, { h: 6.55, col: VAN, side: VAN, endCol: VAN, roof: zinc('#8a4a40'), endW: true, floor: C('#a58f78'), front: [{ k: 'open', x0: 0.35, x1: 4.7, y1: 2.5, cs: ['#6a4a34', '#8a4a38', '#a89a80', '#55585a', '#4a5a4e'] }] }, (T) => {
    const w = T.w, G = T.G; for (const x of [0.45, 1.95, 3.45]) { T.archWin(x, x + 1.05, 4.3, 6.05, BRN, C('#4a4038'), 3); }
    T.sign(0.03, w - 0.05, 3.18, 4.12, '#9a1f2c', (g, W, H, t) => { g.fillStyle = '#1f5a3a'; g.beginPath(); g.ellipse(W * 0.1, H * 0.38, W * 0.085, H * 0.27, 0, 0, 7); g.fill(); g.strokeStyle = '#f2ead0'; g.lineWidth = 2; g.stroke(); t('LEAVES', 0.1, 0.39, 0.24, '#f6f0da', { wt: 800, max: 0.14 }); t('天利', 0.33, 0.5, 0.66, '#f6f0e6', { f: 'kai', wt: 900, max: 0.24 }); t('飲食坊', 0.56, 0.3, 0.32, '#f6f0e6', { f: 'kai', max: 0.24 }); t('T. Lee Cafe', 0.63, 0.72, 0.36, '#f0d9b0', { f: 'script', max: 0.36 }); t('24HR', 0.91, 0.48, 0.34, '#ffffff', { wt: 800, max: 0.12 }); }, { d: 0.16 });
    T.awn(0.05, w - 0.02, 3.12, 2.62, 1.0, C('#6a3f34'), { skirt: 0.2 }); for (const x of [1.1, 3.9]) { const uv = T.kit.art(64, 26, (g, W, H) => { g.fillStyle = '#6a3f34'; g.fillRect(0, 0, W, H); g.fillStyle = '#1f5a3a'; g.beginPath(); g.ellipse(W / 2, H / 2, W * 0.48, H * 0.46, 0, 0, 7); g.fill(); g.fillStyle = '#f6f0da'; g.font = '800 14px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('LEAVES', W / 2, H / 2); }), q = (X, u) => G.p(X, 3.12 - 0.5 * u + 0.012, 0.01 + u); fan(T.S, [q(x - 0.55, 0.85), q(x + 0.55, 0.85), q(x + 0.55, 0.4), q(x - 0.55, 0.4)], WHITE, 1, [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]); }
    // 屋頂的小山牆（老虎窗）
    { const a = 0.55, b = 4.0, m = (a + b) / 2, y0 = 6.5, y1 = 8.05, z = 0.3, F3 = (p, q, r, c, X = T.W) => fan(X, [p, q, r], c, 0.95); F3(G.p(a + 0.2, y0, z), G.p(b - 0.2, y0, z), G.p(m, y1 - 0.15, z), VAN); for (const [x0, x1] of [[m - 0.5, m + 0.5]]) { panel(T.nq, G, x0, x1, 6.72, 7.25, z + 0.012, null, BRN); for (let i = 0; i < 3; i++) panel(T.GL, G, x0 + 0.06 + i * 0.31, x0 + 0.31 + i * 0.31, 6.78, 7.19, z + 0.02, null, C('#3b3f40')); }
      for (const s of [0, 1]) { const e = s ? b + 0.15 : a - 0.15, q = [G.p(m, y1, z + 0.35), G.p(m, y1, -3.9), G.p(e, y0 - 0.1, -0.6), G.p(e, y0 - 0.1, z + 0.35)]; fan(T.A, s ? q.slice().reverse() : q, C('#8a4a40'), s ? 1.05 : 0.9); rod(T.nq, G.p(m, y1, z + 0.35), G.p(e, y0 - 0.1, z + 0.35), 0.06, 0.06, BRN, { seg: 4 }); } }
    for (let i = 0; i < 3; i++) T.table(0.95 + i * 1.5, -1.05, { chair: i % 2 ? '#b0b6b2' : '#4a3228', top: '#a8743f' }); T.table(2.2, 0.5, { n: 2, chair: '#55585a', top: '#8a5a34' });
    T.flag(w - 0.14, 0.1, 1.15, 4.95, 5.7, '#1f3d2c', (g, W, H, t) => t('KINO', 0.5, 0.52, 0.62, '#3fd25a', { wt: 800, max: 0.8 }));
    for (const x of [3, 6.5, 10]) { T.V.box(T.nq, x, x + 1.1, 4.5, 5.7, 0, 0.04, BRN, 'flrtd', 0); panel(T.GL, T.V, x + 0.08, x + 1.02, 4.58, 5.62, 0.045, null, C('#3b4040')); fan(T.A, [T.V.p(x - 0.15, 5.85, 0.55), T.V.p(x + 1.25, 5.85, 0.55), T.V.p(x + 1.25, 6.15, 0.02), T.V.p(x - 0.15, 6.15, 0.02)], C('#9aa09e')); }
    T.pipe(0.05, 0.2, 6.3, C('#cfd0ca'), 0.1);
  });
  ballLamp(site, kit, 989.9, -646.9);
  R.done(); void IRON;
}
