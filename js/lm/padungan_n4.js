// 浮羅岸北側第四排（#25831 前面 14 公尺；第 50 版）：古晉新世界到永香，十間。照 2026-02 街景，說明見 padungan_n1.js。
import { row, ballLamp, P, C, WHITE, shade, panel, fan } from './padungan_kit.js';
const ALU = C('#c9cccb'), gate = (c, k = 1.25) => shade(C(c), k);

export default function build(site, kit) {
  const R = row(site, kit, [[820.9, -530.5], [859.1, -562.0]], { n: 10, seed: 71 }), { shop, rnd } = R, flat = (c, q = {}) => ({ k: 'flat', back: 0.9, fas: C(c), top: C('#a9a59a'), ...q });

  // ================================================================ 1 古晉新世界／MI LAI（西邊臨小巷，側牆一整面壁畫）
  const DG = P('#4a4e54', 1.25), CW = P('#dcd6c2', 1.25);
  shop(0, 1, { h: 7.7, col: CW, pier: C('#1f7a44'), beam: C('#1f8a4a'), side: P('#8f8b80', 1.1), endCol: P('#8f8b80', 1.1), roof: flat('#4a4e54'), endE: true, tank: false, floor: C('#8a7a6a'), inner: C('#1f8a4a'), wins: [{ k: 'grid', x0: 0.85, x1: 1.75, y0: 4.85, y1: 6.2, n: 2, m: 2, fr: C('#3c4046'), gl: C('#b9bcb4') }, { k: 'grid', x0: 3.35, x1: 4.25, y0: 4.85, y1: 6.2, n: 2, m: 2, fr: C('#3c4046'), gl: C('#b9bcb4') }], front: [{ k: 'glass', x0: 0.35, x1: 4.6, n: 4, col: C('#7a8a80'), fr: C('#1f7a44') }] }, (T) => {
    const w = T.w; for (const x of [0.22, w - 0.22]) { T.bx(T.W, x - 0.22, x + 0.22, 3.1, 8.0, 0, 0.14, DG, 'flrt'); T.bx(T.W, x - 0.28, x + 0.28, 7.0, 7.15, 0, 0.22, DG, 'flrtd'); } T.urn(0.22, 8.0, C('#55585a')); T.ledge(6.95, 7.08, 0.2, DG); T.arcs([1.3, 2.55, 3.8], 6.42, 0.5, 0.1, 0.08, C('#55585a'), 0.3);
    T.french(2.05, 3.05, 3.95, 6.25, C('#4a4e54'), { mid: 0.35, m: 2, n: 1, gl: C('#b9bcb4') }); T.grime(0.45, w - 0.45, 6.9, 1.6, 0.6);
    T.txt(0.6, w - 0.45, 7.2, 8.35, '#b0643a', [['古晉新世界有限公司', 0.5, 0.34, 0.36, '#e8c86a', { f: 'kai', wt: 900, max: 0.92 }], ['Kuching New World Sdn. Bhd.', 0.5, 0.74, 0.24, '#3a2418', { f: 'serif', it: true, wt: 700, max: 0.9 }]], { d: 0.14 });
    T.sign(0.1, w - 0.1, 2.85, 3.7, '#1f9a50', (g, W, H, t) => t('MI LAI', 0.5, 0.52, 0.72, '#f0eedc', { f: 'serif', wt: 700 }), { d: 0.14 }); T.awn(0.2, w - 0.2, 2.85, 2.1, 1.1, C('#e6d8b0'), { k: 'stripe', c2: C('#d9b0a0'), sw: 0.55, skirt: 0.18 }); T.vine(w - 0.15, 4.0, 5.2, 0.4); T.vine(0.2, 3.7, 4.6, 0.35);
    // 壁畫：自己畫的，犀鳥飛過雨林（現場那幅是別人的作品，不照抄）
    T.mould(T.E, 0.05, 13.9, 3.1, 7.65, '#9a978c', 1); T.mural(T.E, 3.4, 11.7, 0.3, 6.9, (g, W, H) => { g.fillStyle = '#9a978c'; g.fillRect(0, 0, W, H); const leaf = (x, y, r, a, c) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(r * 0.5, -r * 0.34, r, 0); g.quadraticCurveTo(r * 0.5, r * 0.34, 0, 0); g.fill(); g.restore(); };
      for (let i = 0; i < 90; i++) { const x = W * (i % 30) / 29, y = H * (0.72 + 0.3 * rnd()); leaf(x, y, W * (0.12 + 0.1 * rnd()), -Math.PI / 2 + (rnd() - 0.5) * 2, ['#2f5a44', '#3f7a54', '#5a8a5a', '#24483a', '#7a9a5a'][i % 5]); }
      g.fillStyle = '#e0a04a'; g.beginPath(); g.arc(W * 0.7, H * 0.26, H * 0.13, 0, 7); g.fill(); g.fillStyle = '#26282c'; g.beginPath(); g.ellipse(W * 0.45, H * 0.42, W * 0.16, H * 0.07, -0.25, 0, 7); g.fill(); g.beginPath(); g.moveTo(W * 0.36, H * 0.42); g.lineTo(W * 0.16, H * 0.12); g.lineTo(W * 0.34, H * 0.2); g.lineTo(W * 0.52, H * 0.38); g.fill(); g.fillStyle = '#eceadf'; g.beginPath(); g.moveTo(W * 0.3, H * 0.44); g.lineTo(W * 0.1, H * 0.5); g.lineTo(W * 0.11, H * 0.57); g.lineTo(W * 0.33, H * 0.49); g.fill(); g.fillStyle = '#26282c'; g.beginPath(); g.arc(W * 0.62, H * 0.35, H * 0.045, 0, 7); g.fill(); g.fillStyle = '#e6b84a'; g.beginPath(); g.moveTo(W * 0.63, H * 0.32); g.quadraticCurveTo(W * 0.76, H * 0.32, W * 0.8, H * 0.42); g.quadraticCurveTo(W * 0.72, H * 0.38, W * 0.63, H * 0.385); g.fill(); g.fillStyle = '#d8582a'; g.beginPath(); g.ellipse(W * 0.67, H * 0.305, W * 0.045, H * 0.02, -0.2, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(W * 0.63, H * 0.345, H * 0.008, 0, 7); g.fill(); }); T.sw(T.E, [[1.6, 4.6, 1.0, 1.2, '#8a4a44']]);
  });

  // ================================================================ 2 Check in（四層高的水泥方塊）
  const OCH = P('#b09a6c', 1.2);
  shop(1, 1, { h: 11.3, col: OCH, pier: P('#8f7a50', 1.15), side: P('#a8946a', 1.15), roof: flat('#a08a5c'), floor: C('#b0643a'), wins: [4.7, 7.95].flatMap((y) => [0, 1, 2].map((i) => ({ k: 'grid', x0: 0.35 + i * 1.47, x1: 1.6 + i * 1.47, y0: y, y1: y + 1.3, n: 2, m: 1, fr: C('#e6e8e4'), gl: C('#3b4652') }))), front: [{ k: 'glass', x0: 0.3, x1: 2.4, n: 2 }, { k: 'dark', x0: 2.5, x1: 4.6 }] }, (T) => {
    const w = T.w; T.ledge(3.35, 3.45, 0.14, OCH); T.ledge(7.55, 7.62, 0.1, OCH); for (const x of [0.7, 3.1, 4.05]) T.ac(x, 7.45, 0.05); T.txt(0.95, w - 0.8, 6.1, 6.95, '#55585a', [['Check in', 0.54, 0.55, 0.66, '#f0f0ec', { f: 'script', wt: 700, max: 0.7 }]], { pre: (g, W, H) => { g.fillStyle = '#c9ccc8'; for (let i = 0; i < 5; i++) { g.save(); g.translate(W * 0.12, H * 0.5); g.rotate(-0.8 + i * 0.4); g.fillRect(-W * 0.07, -H * 0.03, W * 0.07, H * 0.06); g.restore(); } } });
    T.grime(0.05, w - 0.05, 4.6, 1.1, 0.55); T.grime(0.05, w - 0.05, 11.2, 1.2, 0.7); T.pipe(w - 0.1, 0.2, 10.8, C('#d9dbd6'), 0.08); T.awn(0.1, w - 0.1, 3.0, 2.7, 0.9, C('#77706a'), { k: 'zinc' });
  });

  // ================================================================ 3 Makino Kochi Ramen Bar：白色、彎彎的山牆
  const WT = P('#f0f0ea', 1.25);
  shop(2, 1, { h: 7.55, col: WT, pier: WT, roof: flat('#c9c9c2'), floor: C('#55585a'), wins: [{ k: 'grid', x0: 0.75, x1: 4.2, y0: 4.35, y1: 5.5, n: 5, m: 1, fr: C('#dfe2e0'), gl: C('#26292c') }], front: [{ k: 'glass', x0: 0.3, x1: 4.65, n: 4, fr: C('#3a2a24'), col: C('#6a5a4a') }] }, (T) => {
    const w = T.w; T.crest(7.53, Array.from({ length: 17 }, (_, i) => { const u = i / 16, s = Math.sin(u * Math.PI); return [0.1 + (w - 0.2) * u, 7.65 + 1.35 * (s * s * 0.45 + s * 0.55)]; }), WT, C('#dedfd8')); T.arcs([1.2, 2.47, 3.75], 7.35, 0.5, 0.06, 0.05, WT, 0.22); T.arc(2.47, 7.75, 1.5, 0.75, 0.08, 0.06, WT); for (const x of [0.16, w - 0.16]) T.bx(T.W, x - 0.16, x + 0.16, 3.1, 7.6, 0, 0.14, WT, 'flrt'); T.ledge(6.9, 7.02, 0.2, WT); T.awn(0.35, w - 0.3, 6.3, 5.95, 0.7, C('#8a8f92'), { k: 'zinc' }); T.grime(0.3, w - 0.3, 6.9, 0.6, 0.7);
    T.txt(1.65, w - 0.05, 3.62, 4.12, '#eef0ee', [['MAKINO KOCHI RAMEN BAR', 0.5, 0.53, 0.4, '#4a6a8a', { wt: 700, max: 0.9 }]]); T.blade(0.9, 3.5, 4.7, 0.75, '#17181a', [['MK', 0.5, 0.34, 0.46, '#d9a640', { f: 'serif', wt: 700 }]], { pre: (g, W, H) => { g.strokeStyle = '#d9a640'; g.lineWidth = 2; g.strokeRect(3, 3, W - 6, H - 6); g.beginPath(); g.ellipse(W / 2, H * 0.74, W * 0.24, H * 0.09, 0, 0, 7); g.stroke(); } }); T.plant(3.0, 0.15, 0.9, C('#a4583a'), C('#5b8a3c'), 4.35); T.awn(0.1, w - 0.1, 3.05, 2.45, 1.2, C('#6a2a28'), { skirt: 0.2 }); T.blind(0.4, w - 0.4, 1.55, 2.4, C('#d9d0b0'), { bg: '#26407a', draw: (g, W, H, t) => { t('高知', 0.3, 0.5, 0.6, '#f0eedc', { f: 'kai', wt: 900 }); t('ラーメン', 0.68, 0.5, 0.5, '#f0eedc', { f: 'cjk', max: 0.4 }); } });
  });

  // ================================================================ 4 三層白房子：每層兩個黑拱窗
  shop(3, 1, { h: 9.45, col: WT, pier: WT, roof: flat('#c9c9c2'), floor: C('#8a8884'), front: [{ k: 'roller', x0: 0.3, x1: 1.5, col: C('#b9bab4') }, { k: 'gate', x0: 1.65, x1: 4.65, col: gate('#c9ccc8') }] }, (T) => {
    const w = T.w; for (const y of [4.45, 7.15]) for (const x of [1.25, 3.4]) { T.archWin(x - 0.6, x + 0.6, y, y + 1.85, C('#26282a'), C('#33383c'), 2); T.ledge(y - 0.1, y, 0.1, WT, x - 0.7, x + 0.7); } T.ledge(6.7, 6.8, 0.08, WT); T.ledge(3.55, 3.68, 0.14, WT); T.arcs([1.25, 3.7], 3.68, 0.9, 0.05, 0.05, WT, 0.25); T.ac(1.95, 5.2, 0.05); T.grime(0.05, w - 0.05, 9.4, 0.9, 0.7); T.grime(0.05, w - 0.05, 7.2, 0.7, 0.72); T.pipe(0.1, 0.2, 8.8, C('#e6e8e6'), 0.1);
  });

  // ================================================================ 5 富貴香：老牆、三片拱形的板子、紅招牌
  const OM = P('#cfc6a4', 1.22);
  shop(4, 1, { h: 7.75, col: OM, pier: C('#d9a02a'), roof: flat('#8a8672'), floor: C('#a06a44'), inner: C('#e0b040'), front: [{ k: 'open', x0: 0.35, x1: 4.6, cs: ['#c8302a', '#d9a02a', '#a8342c', '#e6c04a'] }] }, (T) => {
    const w = T.w; T.mould(T.G, 0.03, w - 0.03, 7.0, 7.72, '#b9b294', 1); T.ledge(6.85, 7.0, 0.2, OM); for (const x of [0.16, w - 0.16]) T.bx(T.W, x - 0.16, x + 0.16, 3.1, 7.0, 0, 0.12, OM, 'flr'); for (const x of [1.05, 2.47, 3.9]) { T.arc(x, 6.1, 0.6, 0.36, 0.1, 0.07, OM); panel(T.nw, T.G, x - 0.56, x + 0.56, 4.9, 6.1, 0.015, null, x === 2.47 ? C('#e0dcc8') : C('#c0a878')); } T.shut(0.55, 1.55, 4.9, 6.05, C('#b9a278')); T.shut(3.4, 4.4, 4.9, 6.05, C('#b9a278')); T.grime(0.3, w - 0.3, 6.85, 1.3, 0.5);
    T.txt(0.25, w - 0.25, 3.6, 4.82, '#b02a30', [['富貴香', 0.5, 0.38, 0.56, '#f0c84a', { f: 'kai', wt: 900, max: 0.42 }], ['FU KWEE SIANG DRIED PORK MINCED PORK', 0.5, 0.85, 0.19, '#f0e0b0', { wt: 700, max: 0.9 }], ['肉乾', 0.12, 0.38, 0.24, '#f0c84a', { f: 'kai' }], ['肉絲', 0.88, 0.38, 0.24, '#f0c84a', { f: 'kai' }]], { d: 0.14 });
    T.awn(0, w, 3.35, 2.95, 1.0, C('#7a3a30'), { k: 'tile' }); T.txt(0.7, w - 0.7, 2.35, 2.72, '#a8242a', [['富貴香', 0.5, 0.52, 0.72, '#f0c84a', { f: 'kai', wt: 900 }]], { z: -0.35, d: 0.04 }); T.blade(w - 0.25, 3.5, 6.2, 0.7, '#b02a30', [['富', 0.5, 0.2, 0.17, '#f0c84a', { f: 'kai', wt: 900 }], ['貴', 0.5, 0.5, 0.17, '#f0c84a', { f: 'kai', wt: 900 }], ['香', 0.5, 0.8, 0.17, '#f0c84a', { f: 'kai', wt: 900 }]]); T.crate(0.6, 2.0, 0.14, 1.0, -0.7, -0.2, '#c8302a'); T.crate(3.0, 4.2, 0.14, 1.0, -0.7, -0.2, '#d9a02a');
  });

  // ================================================================ 6 我家包点 Home-made Steam Buns
  shop(5, 1, { h: 7.75, col: P('#e6e6de', 1.25), pier: P('#e6e6de', 1.25), roof: flat('#b9b9b0'), floor: C('#77706a'), wins: [{ k: 'louvre', x0: 0.65, x1: 1.25, y0: 4.45, y1: 5.9, n: 1, fr: C('#17181a'), col: C('#26282a') }, { k: 'grid', x0: 1.3, x1: 3.65, y0: 4.45, y1: 5.9, n: 3, m: 1, fr: C('#26282a'), gl: C('#3b4246') }, { k: 'louvre', x0: 3.7, x1: 4.3, y0: 4.45, y1: 5.9, n: 1, fr: C('#17181a'), col: C('#26282a') }], front: [{ k: 'open', x0: 0.3, x1: 4.65, cs: ['#c9ccc8', '#8a8d90', '#c8342c', '#d9d0b0'] }] }, (T) => {
    const w = T.w, WB = P('#e6e6de', 1.25); T.grime(0.05, w - 0.05, 7.7, 0.6, 0.5); T.ledge(6.85, 7.0, 0.2, WB); T.arcs([1.1, 2.47, 3.85], 6.2, 0.56, 0.1, 0.08, WB, 0.3);
    T.txt(0.35, w - 0.1, 3.1, 4.3, '#3a2a28', [['我家包点', 0.6, 0.34, 0.46, '#d85a4a', { f: 'kai', wt: 900, max: 0.62 }], ['Home-made Steam Buns', 0.52, 0.79, 0.3, '#f0d85a', { f: 'script', wt: 700, max: 0.88 }]], { d: 0.16, pre: (g, W, H) => { g.fillStyle = '#c8302a'; g.fillRect(W * 0.07, H * 0.12, W * 0.13, H * 0.44); g.fillStyle = '#f0d85a'; g.beginPath(); g.arc(W * 0.135, H * 0.34, H * 0.13, 0, 7); g.fill(); } }); T.crate(1.9, 2.7, 0.14, 1.7, -0.9, -0.3, '#b9bdc0'); T.crate(3.0, 3.8, 0.14, 1.9, -0.9, -0.3, '#c9ccc8');
  });

  // ================================================================ 7 Ban Hong 芳萬：車子零件
  shop(6, 1, { h: 7.75, col: OM, pier: OM, roof: flat('#8a8672'), floor: C('#77706a'), wins: [0, 1, 2].map((i) => ({ k: 'panel', x0: 0.5 + i * 1.4, x1: 1.55 + i * 1.4, y0: 4.6, y1: 6.4, n: 2, fr: C('#5a5246'), col: C('#a89a78'), mid: 0.3 })), front: [{ k: 'open', x0: 0.3, x1: 4.65, cs: ['#33363a', '#55585a', '#2f4f8a', '#8a2f2a'] }] }, (T) => {
    const w = T.w; T.mould(T.G, 0.03, w - 0.03, 7.0, 7.72, '#a8a48e', 0.9); T.awn(0, w, 6.95, 6.6, 0.8, C('#a9aba6'), { k: 'zinc' }); T.grime(0.1, w - 0.1, 4.5, 1.2, 0.5); T.txt(0.2, w - 0.2, 3.1, 4.05, '#dccfa6', [['BAN HONG', 0.5, 0.35, 0.34, '#26282a', { wt: 800, max: 0.5 }], ['proton genuine parts / perodua', 0.5, 0.78, 0.22, '#3a3a36', { max: 0.86 }], ['芳萬', 0.88, 0.35, 0.34, '#a8242a', { f: 'kai', wt: 900 }]]);
  });

  // ================================================================ 8 中街老店：湖水綠、黑底金字
  const TU = P('#5fbcc4', 1.25);
  shop(7, 1, { h: 7.75, col: TU, pier: TU, roof: flat('#3f8f98'), floor: C('#55585a'), wins: [{ k: 'grid', x0: 1.25, x1: 3.5, y0: 4.6, y1: 5.8, n: 3, m: 1, fr: C('#2a5a60'), gl: C('#3f6a5a') }], front: [{ k: 'glass', x0: 0.4, x1: 4.55, n: 3, fr: C('#3a2a24'), col: C('#8a6a4a') }] }, (T) => {
    const w = T.w; T.grime(0.05, w - 0.05, 7.7, 1.0, 0.6); T.ledge(6.9, 7.0, 0.12, TU); T.ledge(5.85, 5.95, 0.16, TU, 1.0, 3.8); T.txt(0.15, w - 0.55, 3.15, 4.3, '#1c1d1f', [['中街', 0.44, 0.48, 0.74, '#d9b45a', { f: 'kai', wt: 900, max: 0.5 }], ['老店', 0.83, 0.68, 0.3, '#d9b45a', { f: 'kai', wt: 700 }]], { d: 0.2 });
    for (const [x, s] of [[0.12, '傳統餅家'], [4.2, '古晉名產']]) T.sign(x, x + 0.6, 0.5, 2.95, '#c0282c', (g, W, H, t) => [...s].forEach((c, i) => t(c, 0.5, 0.16 + i * 0.23, 0.17, '#f0e8d0', { f: 'kai', wt: 900 })), { z: 0.02, d: 0.06 }); T.crate(1.2, 3.6, 0.14, 1.0, -1.2, -0.7, '#6a4a30');
  });

  // ================================================================ 9 Orimas／聯發興 Lian Huat Hin：藍柱、粉紅招牌
  const BL = P('#4a62b8', 1.25), WH = P('#eceae4', 1.25);
  shop(8, 1, { h: 7.7, col: WH, pier: BL, roof: flat('#4a62b8'), floor: C('#77706a'), wins: [{ k: 'grid', x0: 0.6, x1: 4.3, y0: 4.55, y1: 5.45, n: 5, m: 1, fr: C('#c98a98'), gl: C('#8a5a68') }], front: [{ k: 'open', x0: 0.35, x1: 4.6, cs: ['#c9ccc8', '#b9bdc0', '#8a8d90', '#dfe2e0'] }] }, (T) => {
    const w = T.w; for (const x of [0.2, w - 0.2]) T.bx(T.W, x - 0.2, x + 0.2, 3.1, 7.9, 0, 0.14, BL, 'flrt'); T.ledge(7.15, 7.28, 0.14, BL); T.arcs([1.2, 2.47, 3.75], 6.5, 0.52, 0.12, 0.08, BL, 0.34); T.awn(0.3, w - 0.3, 6.15, 5.6, 0.7, C('#c8404a'), { skirt: 0.25 }); T.txt(0.5, w - 0.5, 5.35, 5.58, '#c8404a', [['ORIMAS', 0.3, 0.5, 0.8, '#f4ece6', { wt: 800 }]], { z: 0.68, d: 0.03 });
    T.txt(0.35, w - 0.3, 3.1, 4.35, '#d8688c', [['ORIMAS', 0.3, 0.34, 0.4, '#a82c4c', { wt: 800, max: 0.5 }], ['Food Processing Equipment', 0.62, 0.62, 0.14, '#f4e6ea', { max: 0.6 }], ['LIAN HUAT HIN TRADING SDN BHD', 0.5, 0.84, 0.19, '#f8f0f2', { wt: 800, max: 0.92 }]], { d: 0.14 }); for (let i = 0; i < 4; i++) T.crate(0.5 + i * 1.05, 1.2 + i * 1.05, 0.14, 0.9 + 0.3 * (i % 2), -0.9, -0.2, ['#c9ccc8', '#b9bdc0', '#dfe2e0', '#a9adb0'][i]);
  });

  // ================================================================ 10 永香：黃色轉角，鐵窗、生鏽的雨庇，側牆是斜屋頂
  const YW = P('#e0c070', 1.25), YL = P('#e6d6a0', 1.2);
  shop(9, 1, { h: 6.9, col: YW, pier: YW, side: YL, endCol: YL, roof: { k: 'zinc', rise: 1.3, over: 0.3, col: C('#8a8a84'), fas: C('#b9a060') }, endW: true, tank: false, floor: C('#8a5a44'), wins: [{ k: 'grid', x0: 0.45, x1: 4.15, y0: 4.55, y1: 6.1, n: 6, m: 2, fr: C('#eceee8'), gl: C('#3b4246'), bars: C('#d9dbd6') }], front: [{ k: 'open', x0: 0.3, x1: 4.65, cs: ['#a8342c', '#d9a02a', '#8a5a3c', '#c9a86a'] }] }, (T) => {
    const w = T.w; T.ledge(6.35, 6.5, 0.2, YW); T.grime(0.05, w - 0.05, 6.85, 0.6, 0.55); T.awn(-0.1, w + 0.1, 4.4, 4.0, 1.0, C('#a8705a'), { k: 'zinc' }); T.txt(0.25, w - 0.2, 2.9, 3.85, '#a8302c', [['永香中秋', 0.5, 0.5, 0.6, '#e8c85a', { f: 'kai', wt: 900, max: 0.7 }]], { d: 0.12 }); T.sw(T.V, [[2.6, 4.9, 0.8, 1.0, '#8a4a44'], [6.2, 4.9, 0.8, 1.0, '#8a4a44'], [9.8, 4.9, 0.8, 1.0, '#8a4a44'], [5.0, 1.8, 0.7, 0.8], [9.0, 1.8, 0.7, 0.8]]); T.grime(0.3, w - 0.3, 3.9, 0.8, 0.5); for (let i = 0; i < 2; i++) T.table(1.2 + i * 2.2, -1.1, { n: 2, chair: '#c8342c' });
  });
  ballLamp(site, kit, 820.64, -531.78);
  R.done(); void WHITE; void fan; void ALU;
}
