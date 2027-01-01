// 浮羅岸北側第五排的西半（#97931 前面 14 公尺；第 50 版）：浮羅岸警局到丁丁麵，十間；東邊隔一條小巷接 padungan_n6.js。照 2026-02 街景，說明見 padungan_n1.js。
import { row, ballLamp, P, C, WHITE, shade, panel, fan } from './padungan_kit.js';
const ALU = C('#c9cccb'), gate = (c, k = 1.25) => shade(C(c), k);

export default function build(site, kit) {
  const R = row(site, kit, [[751.7, -445.75], [778.8, -485.35]], { n: 10, seed: 81 }), { shop, rnd } = R, flat = (c, q = {}) => ({ k: 'flat', back: 0.9, fas: C(c), top: C('#a9a59a'), ...q });

  // ================================================================ 1、2 浮羅岸警局：寶藍色兩間（不做警徽）
  const PB = P('#1f4290', 1.25), PD = P('#183470', 1.2), PW = P('#e6e8ee', 1.25), BZ = C('#2c4a84');
  const police = (T, x0 = 0) => { const w = T.w; for (const x of [0.2, w - 0.2]) T.bx(T.W, x - 0.2, x + 0.2, 3.1, 7.4, 0, 0.14, PB, 'flrt'); T.awn(0.1, w - 0.05, 6.35, 6.05, 0.9, BZ, { k: 'tile' }); T.arc(w / 2, 5.25, 1.95, 0.75, 0.12, 0.08, PB); T.bx(T.nw, 0.4, w - 0.4, 3.55, 3.95, 0, 0.03, PW, 'flrtd'); for (let i = 0; i < 3; i++) T.bx(T.nq, 0.9 + i * 1.2, 1.6 + i * 1.2, 3.62, 3.88, 0.03, 0.05, PB, 'flrtd'); T.awn(0, w, 3.35, 3.0, 1.2, BZ, { k: 'zinc' }); void x0; };
  const pol = { h: 7.3, col: PB, pier: PD, side: PB, endCol: PB, roof: flat('#1f4290'), floor: C('#8a8d92'), inner: PB, front: [{ k: 'wood', x0: 0.35, x1: 1.7, n: 2, col: C('#26407a') }, { k: 'glass', x0: 1.9, x1: 4.45, n: 3, fr: C('#c9cccb'), col: C('#4a5a6a') }], wins: [{ k: 'grid', x0: 0.55, x1: 4.3, y0: 4.15, y1: 5.45, n: 6, m: 1, fr: C('#e6e8ea'), gl: C('#2b3a4a') }] };
  shop(0, 1, { ...pol, endE: true }, (T) => { const w = T.w; police(T); T.ped(7.28, 7.4, 8.3, PB, PW, 0.1, w - 0.1); T.bx(T.nw, 0.5, w - 0.5, 6.7, 7.15, 0, 0.04, PW, 'flrtd'); T.arcs([1.1, 1.9, 2.7, 3.5], 6.95, 0.22, 0.05, 0.03, PB, 0.14); T.txt(0.5, w - 0.2, 1.95, 2.7, '#1a2f66', [['BALAI POLIS PADUNGAN', 0.5, 0.36, 0.36, '#eef0f4', { wt: 800, max: 0.9 }], ['KUCHING', 0.5, 0.76, 0.2, '#eef0f4', { wt: 600 }]], { z: -0.3, d: 0.05 }); T.pole(w - 1.0, 3.75, '#e6c83a', 0.9); T.pole(w - 0.25, 3.75, 'my', 0.9); T.blade(0.15, 4.2, 5.5, 0.75, '#24489a', [['POLIS', 0.5, 0.52, 0.17, '#f0f2f6', { wt: 800, max: 0.8 }]], { d: 0.16 }); T.bin(0.7, 0.35); });
  shop(1, 1, pol, (T) => { const w = T.w; police(T); T.ledge(7.1, 7.25, 0.12, PW); T.bx(T.nw, 0.5, w - 0.5, 6.62, 7.0, 0, 0.04, PW, 'flrtd'); for (let i = 0; i < 6; i++) { const u = T.G; panel(T.nq, u, 0.85 + i * 0.56, 1.05 + i * 0.56, 6.7, 6.92, 0.045, null, PB); } T.pole(0.35, 3.75, '#6a4a9a', 0.9); T.ac(1.3, 2.45, -0.4); T.ac(3.0, 2.45, -0.4); T.crate(0.2, 0.9, 0.14, 1.75, -1.9, -1.4, '#c9ccc8'); T.vine(w - 0.3, 6.6, 7.4, 0.4); });

  // ================================================================ 3 Cat City Night Food
  const GY = P('#c9cac4', 1.22);
  shop(2, 1, { h: 7.5, col: GY, pier: GY, roof: flat('#a9aaa4'), floor: C('#6a655e'), wins: [{ k: 'grid', x0: 0.9, x1: 4.0, y0: 4.55, y1: 6.05, n: 6, m: 1, fr: C('#e6e8e4'), gl: C('#3b4246') }], front: [{ k: 'glass', x0: 0.35, x1: 4.45, n: 4, fr: C('#55382a'), col: C('#7a5a44') }] }, (T) => {
    const w = T.w; for (let i = 0; i < 9; i++) panel(T.nq, T.G, 0.5 + i * 0.44, 0.68 + i * 0.44, 6.95, 7.13, 0.02, null, shade(GY, 0.72)); T.ledge(7.2, 7.32, 0.16, GY); T.awn(0.1, w - 0.1, 6.6, 6.25, 0.8, C('#a9adae'), { k: 'zinc' }); T.grime(0.1, w - 0.1, 7.45, 0.7, 0.55);
    T.txt(0.3, w - 0.15, 3.35, 4.2, '#c07a3a', [['CAT CITY NIGHT FOOD', 0.6, 0.55, 0.26, '#f6f0e2', { wt: 800, max: 0.62 }]], { d: 0.2, pre: (g, W, H) => { g.fillStyle = 'rgba(90,46,18,0.35)'; for (let y = 0; y < H; y += H / 9) g.fillRect(0, y, W, H * 0.03); g.fillStyle = '#f6f0e2'; g.beginPath(); g.arc(W * 0.19, H * 0.54, H * 0.17, 0, 7); g.fill(); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W * 0.19 + s * H * 0.16, H * 0.5); g.lineTo(W * 0.19 + s * H * 0.14, H * 0.26); g.lineTo(W * 0.19 + s * H * 0.02, H * 0.4); g.fill(); } } });
    T.awn(0.35, w - 0.15, 3.15, 1.75, 0.85, C('#8a2f3c'), { k: 'stripe', c2: C('#b06a70'), sw: 0.13 }); for (let i = 0; i < 2; i++) T.table(1.3 + i * 2.1, -1.1, { n: 3, chair: '#3a2a24', top: '#b98a5a' });
  });

  // ================================================================ 4 空屋：發黑的水泥、屋頂上一片高高的鐵皮棚
  const DKG = P('#a3a298', 1.15);
  shop(3, 1, { h: 7.4, col: DKG, pier: P('#8f8d84', 1.1), roof: flat('#6a6860'), tank: false, floor: C('#77706a'), wins: [{ k: 'louvre', x0: 0.4, x1: 1.4, y0: 4.25, y1: 5.35, n: 2, fr: C('#e6e8e4'), col: C('#e6e8e4') }, { k: 'grid', x0: 1.45, x1: 3.3, y0: 4.25, y1: 5.35, n: 2, m: 1, fr: C('#e6e8e4'), gl: C('#26292c') }, { k: 'louvre', x0: 3.35, x1: 4.35, y0: 4.25, y1: 5.35, n: 2, fr: C('#e6e8e4'), col: C('#e6e8e4') }], front: [{ k: 'wood', x0: 0.4, x1: 2.3, n: 3, col: C('#6a5240') }, { k: 'roller', x0: 2.6, x1: 4.4, col: C('#b9b6ac') }] }, (T) => {
    const w = T.w; T.mould(T.G, 0.03, w - 0.03, 5.6, 7.35, '#98968c', 1); T.ledge(7.1, 7.22, 0.18, DKG); T.ledge(3.95, 4.15, 0.4, DKG); for (let i = 0; i < 9; i++) T.vine(0.3 + i * 0.53, 3.95, 4.35, 0.3); T.vine(0.25, 5.2, 6.9, 0.45); T.grime(0.05, w - 0.05, 3.9, 0.8, 0.45); T.canopy(-0.2, w + 0.1, 8.35, -11); T.crate(0.5, 1.2, 0.14, 1.9, -2.0, -1.5, '#b08a5a');
  });

  // ================================================================ 5 Worming Up／Leaves／Borneo Life：橘色
  const OR = P('#e0a048', 1.25);
  shop(4, 1, { h: 7.35, col: OR, pier: P('#a8442c', 1.2), roof: flat('#c98a3a'), floor: C('#8a5a44'), inner: C('#a8442c'), wins: [{ k: 'grid', x0: 0.45, x1: 4.35, y0: 4.45, y1: 5.55, n: 4, m: 1, fr: C('#33363a'), gl: C('#2b3236') }], front: [{ k: 'open', x0: 0.35, x1: 4.45, cs: ['#a8442c', '#5b8a3c', '#e0b040', '#8a5a3c'] }] }, (T) => {
    const w = T.w; T.dome(7.33, 7.45, 8.3, OR, P('#e6c07a'), 2.5, w - 0.15); for (let i = 0; i < 4; i++) { const x = 0.7 + i * 0.5; T.bx(T.nq, x - 0.15, x + 0.15, 6.85, 7.12, 0, 0.02, C('#3a2a1c'), 'f'); T.arcs([x], 6.98, 0.15, 0.05, 0.05, OR); } T.ledge(6.35, 6.5, 0.22, OR); T.awn(0.1, w - 0.1, 6.3, 5.95, 0.75, C('#8a6a48'), { k: 'zinc' }); for (const s of [-1, 1]) for (const q of [0, 1]) { const v = [[3.6, 8.3], [3.6 + s * 0.42, 8.75], [3.6, 8.6]]; if (q) v.reverse(); fan(T.Q, v.map(([x, y]) => T.G.p(x, y, 0)), C('#55401f'), 1); } T.bx(T.nq, 3.54, 3.66, 8.25, 8.75, -0.05, 0.05, C('#55401f'), 'fblrt'); T.crate(1.0, 1.7, 7.35, 7.9, -0.9, -0.5, '#e6a0a8');
    T.txt(0.2, w - 0.15, 3.55, 4.35, '#eef0ee', [['Worming up', 0.55, 0.42, 0.44, '#c8482c', { wt: 800, max: 0.56 }], ['Nurture Nature', 0.55, 0.8, 0.2, '#55585a', { it: true }]]); T.txt(0.2, w - 0.15, 2.7, 3.45, '#eef0ee', [['LEAVES', 0.14, 0.4, 0.24, '#f4d83a', { wt: 800, max: 0.2 }], ['BORNEO LIFE', 0.63, 0.5, 0.52, '#2a7a5c', { f: 'serif', wt: 700, max: 0.68 }]], { pre: (g, W, H) => { g.fillStyle = '#2f8a4a'; g.beginPath(); g.ellipse(W * 0.14, H * 0.4, W * 0.11, H * 0.24, 0, 0, 7); g.fill(); } });
    for (const x of [1.2, 2.9]) { T.bx(T.nq, x - 0.7, x + 0.7, 0.55, 0.62, -1.2, -0.75, C('#a8342c'), 'fblrtd'); T.bx(T.nq, x - 0.55, x + 0.55, 0.14, 0.55, -1.05, -0.95, C('#7a2a24'), 'fblr'); } T.vine(w - 0.1, 6.8, 7.8, 0.45);
  });

  // ================================================================ 6 新香齊企業 Sin Hian Chia
  const WT = P('#e2e0d6', 1.25);
  shop(5, 1, { h: 7.35, col: WT, pier: WT, roof: flat('#a8443a'), floor: C('#8a8884'), wins: [{ k: 'grid', x0: 0.5, x1: 4.3, y0: 4.55, y1: 5.5, n: 4, m: 1, fr: ALU, gl: C('#4a5254') }], front: [{ k: 'open', x0: 0.35, x1: 4.45, cs: ['#8a6a48', '#b9a278', '#c8a05a', '#55585a'] }] }, (T) => {
    const w = T.w; T.sign(0.1, w - 0.1, 6.55, 7.3, '#dddcd4', (g, W, H) => { g.strokeStyle = 'rgba(90,90,84,0.35)'; for (let x = 0; x < W; x += 9) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 9) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } }, { d: 0.05 }); T.awn(0, w, 6.5, 6.15, 0.9, C('#a8483c'), { k: 'tile' }); T.ac(0.6, 5.6, 0.05); T.ac(1.6, 5.6, 0.05); T.canopy(0.1, w + 0.1, 8.3, -11, C('#8a8a86'));
    T.paintOn(0.4, w - 0.4, 3.45, 4.4, '#ebe9e0', (g, W, H, t) => { t('新香齊企業', 0.5, 0.33, 0.48, '#b8302c', { f: 'kai', wt: 900, max: 0.9 }); t('SIN HIAN CHIA ENTERPRISE', 0.5, 0.78, 0.3, '#26407a', { f: 'serif', wt: 700, max: 0.96 }); }); T.ledge(3.15, 3.35, 0.16, WT); T.blind(0.3, w - 0.3, 1.05, 2.72, C('#1f8a70')); for (let i = 0; i < 4; i++) T.crate(0.5 + i * 1.0, 1.2 + i * 1.0, 0.14, 0.7 + 0.25 * (i % 2), -1.1, -0.5, ['#b08a5a', '#8a6a48', '#c8a878', '#a07a4a'][i]);
  });

  // ================================================================ 7 淺灰三層（最上面縮進去一排窗）、綠帆布
  const PG = P('#d2d0c8', 1.25);
  shop(6, 1, { h: 7.55, col: PG, pier: PG, roof: flat('#b9b7ae'), tank: false, floor: C('#77706a'), wins: [{ k: 'grid', x0: 0.45, x1: 4.35, y0: 4.4, y1: 5.4, n: 4, m: 1, fr: ALU, gl: C('#3b4246') }], front: [{ k: 'open', x0: 0.35, x1: 4.45, cs: ['#55585a', '#8a8d90', '#6a5240'] }] }, (T) => {
    const w = T.w, gl = C('#3b4246'); T.bx(T.W, 0.1, w - 0.1, 6.6, 8.5, -5.2, -1.3, PG, 'fblrt'); T.bx(T.Q, -0.1, w + 0.1, 8.5, 8.62, -5.5, -0.9, C('#b9b7ae'), 'fblrtd'); for (let i = 0; i < 4; i++) panel(T.GL, T.G, 0.4 + i * 1.03, 1.35 + i * 1.03, 7.5, 8.35, -1.285, null, gl); for (let i = 0; i < 8; i++) T.arcs([0.55 + i * 0.52], 7.1, 0.13, 0.05, 0.03, shade(PG, 0.85)); T.ledge(7.3, 7.42, 0.14, PG); T.arc(w / 2, 5.75, 1.95, 0.55, 0.12, 0.08, PG); T.awn(0.3, w - 0.3, 5.75, 5.5, 0.7, C('#b9b6a8'), { k: 'zinc' }); T.ledge(3.9, 4.1, 0.14, PG); T.ledge(3.3, 3.42, 0.12, PG); T.grime(0.05, w - 0.05, 7.5, 0.9, 0.6); T.blind(0.25, w - 0.25, 0.9, 2.74, C('#1f8a70')); T.ac(0.3, 6.65, -1.25);
  });

  // ================================================================ 8 灰房子：圓洞女兒牆、整片大拱窗
  shop(7, 1, { h: 7.55, col: PG, pier: PG, roof: flat('#b9b7ae'), floor: C('#77706a'), front: [{ k: 'gate', x0: 0.35, x1: 4.45, col: gate('#b9bab4') }] }, (T) => {
    const w = T.w; T.ledge(7.4, 7.55, 0.16, PG); for (let i = 0; i < 7; i++) { const x = 0.7 + i * 0.57; T.arcs([x], 6.98, 0.17, 0.05, 0.04, PG); panel(T.nq, T.G, x - 0.14, x + 0.14, 6.86, 7.12, 0.013, null, shade(PG, 0.55)); } T.awn(0.05, w - 0.05, 6.6, 6.3, 0.8, C('#6a7078'), { k: 'zinc' }); T.fanWin(0.45, 4.35, 4.2, 6.1, 0.85, 8, C('#e6e8e4'), C('#33393c'), { yt: [5.15] }); T.arc(w / 2, 5.25, 1.98, 0.88, 0.12, 0.08, PG); T.ledge(3.9, 4.05, 0.14, PG); T.ledge(3.3, 3.42, 0.12, PG); T.grime(0.05, w - 0.05, 7.4, 0.7, 0.55); T.pipe(w - 0.08, 0.2, 7.4, C('#e6e8e6'), 0.14); T.awn(0.1, w - 0.1, 3.05, 2.75, 0.9, C('#8a8f92'), { k: 'zinc' });
  });

  // ================================================================ 9 方榮摩多 Hong Yong Motor
  shop(8, 1, { h: 7.45, col: WT, pier: WT, roof: flat('#a9a79c'), floor: C('#55585a'), wins: [{ k: 'grid', x0: 0.45, x1: 4.2, y0: 4.45, y1: 5.65, n: 8, m: 2, fr: C('#b9bab0'), gl: C('#5a6a6c') }], front: [{ k: 'open', x0: 0.35, x1: 4.45, cs: ['#a8302a', '#26282a', '#2f4f8a', '#55585a', '#e0b040'] }] }, (T) => {
    const w = T.w; T.txt(0.35, w - 0.05, 5.95, 7.15, '#26387a', [['方榮摩多公司', 0.36, 0.28, 0.27, '#e8dca0', { f: 'kai', wt: 900, max: 0.58 }], ['HONG YONG MOTOR CO.', 0.4, 0.62, 0.34, '#f0f0ea', { wt: 800, max: 0.72 }]], { d: 0.14, pre: (g, W, H) => { g.fillStyle = '#d9a640'; g.fillRect(0, H * 0.86, W, H * 0.06); g.strokeStyle = '#e8dca0'; g.strokeRect(W * 0.79, H * 0.14, W * 0.17, H * 0.56); } });
    T.txt(0.1, w - 0.05, 3.55, 4.35, '#26242a', [["x'traseal", 0.17, 0.34, 0.34, '#e8485a', { wt: 800, max: 0.3 }]], { pre: (g, W, H) => { const d = g.createLinearGradient(W * 0.3, 0, W, 0); d.addColorStop(0, '#26242a'); d.addColorStop(0.4, '#c88aa0'); d.addColorStop(1, '#a84a70'); g.fillStyle = d; g.fillRect(W * 0.3, 0, W * 0.7, H); g.fillStyle = 'rgba(40,30,40,0.5)'; for (let i = 0; i < 7; i++) g.fillRect(W * (0.5 + i * 0.065), H * (0.3 + 0.1 * (i % 3)), W * 0.045, H * 0.5); } });
    T.txt(1.0, 3.8, 2.3, 2.65, '#7a2a24', [['HONG YONG MOTOR CO.', 0.5, 0.52, 0.6, '#e8c86a', { max: 0.9 }]], { z: -0.35, d: 0.04 }); T.ledge(3.2, 3.32, 0.12, WT); for (let i = 0; i < 2; i++) { const x = 0.9 + i * 2.2; T.crate(x, x + 0.34, 0.3, 0.9, -1.6, -0.4, i ? '#2f4f8a' : '#a8302a'); T.crate(x + 0.05, x + 0.29, 0.14, 0.75, -0.5, 0, '#17181a'); }
    { const c = C('#4f4d48'), m = 14, q = (i, r, y) => T.G.p(1.6 + Math.cos(i * 2 * Math.PI / m) * r, 8.7 + y + Math.sin(i * 2 * Math.PI / m) * r * 0.5, -2.4 - Math.sin(i * 2 * Math.PI / m) * r * 0.8); T.bx(T.nq, 1.55, 1.65, 6.5, 8.6, -2.45, -2.35, c, 'fblr'); for (let i = 0; i < m; i++) { fan(T.A, [q(i, 0.95, 0.12), q(i + 1, 0.95, 0.12), q(i + 1, 0.05, -0.1), q(i, 0.05, -0.1)], c, 0.9 + 0.2 * (i % 2)); } } T.plant(3.6, -0.6, 1.4, C('#a4583a'), C('#6a8a3c'), 6.6);
  });

  // ================================================================ 10 丁丁麵 DinDin Noodles（1926；東邊臨小巷）
  const TQ = P('#58bccc', 1.25), YL = C('#e6c45a');
  shop(9, 1, { h: 7.3, col: TQ, pier: TQ, side: TQ, endCol: TQ, roof: flat('#4aa8b8'), endW: true, tank: false, floor: C('#8a7a6a'), wins: [{ k: 'grid', x0: 0.6, x1: 4.2, y0: 4.25, y1: 5.5, n: 4, m: 1, fr: C('#1f4a54'), gl: C('#26343a') }], front: [{ k: 'glass', x0: 0.35, x1: 4.45, n: 4, fr: C('#55382a'), col: C('#8a6a4a') }] }, (T) => {
    const w = T.w; T.ped(7.28, 7.4, 8.6, TQ, YL); T.txt(1.75, 3.1, 7.45, 7.85, '#e6c45a', [['1926', 0.5, 0.52, 0.76, '#2a6a78', { f: 'serif', wt: 700 }]], { d: 0.06 }); for (const y of [7.15, 6.45]) T.ledge(y, y + 0.12, 0.18, YL); for (const [a, b] of [[0.4, 1.7], [1.9, 3.0], [3.2, 4.5]]) T.bx(T.nq, a, b, 6.65, 7.05, 0, 0.04, YL, 'flrtd'); T.fanWin(0.55, 4.25, 5.7, 6.35, 0.6, 7, YL, C('#3a7a88')); for (const x of [0.16, w - 0.16]) T.bx(T.W, x - 0.16, x + 0.16, 3.1, 7.3, 0, 0.14, TQ, 'flrt');
    T.txt(0.25, w - 0.1, 3.05, 4.15, '#8a2630', [['丁', 0.14, 0.5, 0.3, '#f0e8d0', { f: 'kai', wt: 900 }], ['丁', 0.25, 0.5, 0.3, '#f0e8d0', { f: 'kai', wt: 900 }], ['麵', 0.36, 0.5, 0.3, '#f0e8d0', { f: 'kai', wt: 900 }], ['DinDin Noodles', 0.69, 0.52, 0.24, '#8fd0a8', { f: 'serif', wt: 700, max: 0.48 }]], { d: 0.22, pre: (g, W, H) => { g.strokeStyle = '#4fb08a'; g.lineWidth = 3; for (const x of [0.14, 0.25, 0.36]) { g.beginPath(); g.arc(W * x, H * 0.5, H * 0.25, 0, 7); g.stroke(); } } });
    T.awn(0.2, w - 0.1, 3.0, 2.1, 1.3, C('#2f8aa8'), { k: 'stripe', c2: C('#eceee8'), sw: 0.32, skirt: 0.16 }); for (let i = 0; i < 2; i++) T.table(1.2 + i * 2.2, -1.1, { n: 3, chair: '#c8342c' }); T.sw(T.V, [[3.5, 4.8, 1.0, 1.2], [7.5, 4.8, 1.0, 1.2], [11, 4.8, 1.0, 1.2]], C('#e6e8e4')); 
  });
  ballLamp(site, kit, 778.63, -487.14);
  R.done(); void WHITE; void rnd;
}
