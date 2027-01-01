// 浮羅岸南側第三排（#25830 前面 14 公尺；第 50 版）：砂樂水果、HAI-O 那七間，每間樓上三扇拱窗。站在馬路上看由左（東）到右（西）。照 2026-02 街景，說明見 padungan_n1.js。
import { row, ballLamp, P, C, WHITE, shade, panel, fan } from './padungan_kit.js';
const gate = (c, k = 1.25) => shade(C(c), k);

export default function build(site, kit) {
  const R = row(site, kit, [[885.9, -609.1], [858.1, -589.3]], { n: 7, seed: 101 }), { shop, rnd } = R, zinc = (c) => ({ k: 'zinc', rise: 1.3, over: 0.5, col: shade(C(c), 1.15), fas: shade(C(c), 0.6) });
  const XS = [1.0, 2.44, 3.88], FL = ['#e8485a', '#f0c83a', '#f0f0ea', '#d86aa0', '#e8883a'], FR = ['#e8a02a', '#c8302a', '#7ab04a', '#e6c83a', '#8a3a5a'];
  // 三扇拱窗：fr 框、gl 玻璃或門板色、arc 外面那圈線腳；lv = true 是百葉門板；fanT = 拱頂另外一個顏色
  const tri = (T, fr, gl, arc, q = {}) => { for (const x of XS) { if (q.lv) { T.archWin(x - 0.46, x + 0.46, 4.25, 5.95, fr, gl, 2); T.shut(x - 0.44, x + 0.44, 4.28, 5.45, gl); } else T.archWin(x - 0.46, x + 0.46, 4.25, 5.95, fr, gl, 3); if (q.fanT) for (let i = 0; i < 5; i++) { const a = Math.PI * (i + 0.15) / 5, b = Math.PI * (i + 0.85) / 5, p = (t, r) => T.G.p(x + Math.cos(t) * r, 5.5 + Math.sin(t) * r, 0.05); fan(T.nq, [p(a, 0.08), p(a, 0.4), p(b, 0.4), p(b, 0.08)], q.fanT, 1); } T.arc(x, 5.49, 0.52, 0.52, 0.13, 0.08, arc); T.bx(T.nw, x - 0.56, x + 0.56, 4.14, 4.25, 0, 0.12, arc, 'flrtd'); } T.ledge(6.55, 6.68, 0.12, arc); };
  const base = { h: 6.95, tank: false, floor: C('#8a7a6a') }, awn = (T, c = '#7a3a32') => T.awn(-0.05, T.w + 0.05, 3.5, 3.0, 1.3, C(c), { k: 'tile' });

  // 1 橘奶油色轉角：深色棚子、門口堆滿包裝貨
  const OC = P('#e2bc86', 1.25);
  shop(0, 1, { ...base, col: OC, pier: OC, side: OC, endCol: OC, roof: zinc('#a89a68'), endE: true, front: [{ k: 'open', x0: 0.35, x1: 4.5, cs: ['#c8302a', '#e0a030', '#a8342c', '#d9b45a'] }] }, (T) => { const w = T.w; tri(T, C('#7a4a30'), C('#4a3a30'), P('#eccb9a')); awn(T); T.awn(0, w, 2.95, 2.45, 2.0, C('#4a4c4a'), { skirt: 0.15 }); for (let i = 0; i < 6; i++) T.crate(0.45 + i * 0.68, 1.02 + i * 0.68, 0.14, 1.0 + 0.3 * (i % 2), -0.9, -0.3, ['#c8302a', '#e0a030', '#b8402c', '#d9c05a', '#c8302a', '#a87a3a'][i]); T.sw(T.E, [[3, 4.5, 0.8, 1.2], [7, 4.5, 0.8, 1.2], [11, 4.5, 0.8, 1.2]], C('#7a4a30'), C('#4a3a30')); });
  // 2 白牆、深灰拱窗、竹簾，屋簷下一叢樹
  const WH = P('#e0ded6', 1.25);
  shop(1, 1, { ...base, col: WH, pier: P('#a89a84'), roof: zinc('#7a3a38'), front: [{ k: 'open', x0: 0.35, x1: 4.5, cs: ['#6a5240', '#8a6a48', '#55585a'] }] }, (T) => { tri(T, C('#55585c'), C('#33383c'), WH); awn(T); T.blind(0.3, T.w - 0.3, 1.5, 2.74, C('#8a6a48')); for (let i = 0; i < 3; i++) T.vine(0.15 + i * 0.35, 3.5, 4.5 - i * 0.2, 0.6); T.crate(0.6, 2.2, 0.14, 1.1, -0.9, -0.3, '#6a5240'); });
  // 3 砂樂水果 Sara Fruits：花和水果擺到騎樓口
  shop(2, 1, { ...base, col: WH, pier: C('#e0b83a'), roof: zinc('#a89a68'), front: [{ k: 'open', x0: 0.35, x1: 4.5, cs: ['#e8a02a', '#7ab04a', '#c8302a', '#e6c83a'] }] }, (T) => { const w = T.w; tri(T, C('#26282a'), C('#2b3034'), WH, { fanT: C('#eceae2') }); awn(T); T.txt(0.3, w - 0.3, 3.5, 4.1, '#e8dcb8', [['砂樂水果有限公司', 0.5, 0.33, 0.46, '#d8702a', { f: 'kai', wt: 900, max: 0.9 }], ['SARA FRUITS SDN. BHD.', 0.5, 0.78, 0.3, '#b8302c', { wt: 800, max: 0.86 }]]); T.stall(0.4, 2.6, 3, FL, true); T.stall(2.7, w - 0.4, 3, FR); for (let i = 0; i < 12; i++) { const x = 0.5 + i * 0.35, y = 2.1 + 0.2 * (i % 3); T.bx(T.nq, x - 0.09, x + 0.09, y - 0.14, y + 0.14, -0.5, -0.32, C(FR[i % 5]), 'fblrtd'); T.bx(T.nq, x - 0.01, x + 0.01, y + 0.14, 2.75, -0.42, -0.4, C('#55585a'), 'flr'); } T.stall(0.3, 2.0, 2, FL, true, 0.95); });
  // 4 林振興（英文名中間一段被擋住，只寫看得到的）
  const CY = P('#e8d49c', 1.25);
  shop(3, 1, { ...base, col: CY, pier: P('#a8443a', 1.2), roof: zinc('#a89a68'), front: [{ k: 'open', x0: 0.35, x1: 4.5, cs: ['#a8342c', '#c8a05a', '#8a5a3c', '#55585a'] }] }, (T) => { const w = T.w; tri(T, C('#8a6a44'), C('#4a4438'), P('#c8a86a')); T.ac(w - 0.9, 4.5, 0.05); T.txt(0.1, w - 0.1, 2.85, 4.15, '#c02c2e', [['林振興', 0.5, 0.36, 0.5, '#f0d48a', { f: 'kai', wt: 900, max: 0.6 }], ['LIM CHIN HENG', 0.5, 0.8, 0.28, '#f0d48a', { wt: 800, max: 0.8 }]], { d: 0.16 }); T.awn(0.1, w - 0.1, 2.85, 2.2, 1.0, C('#b8383a'), { skirt: 0.2 }); for (let i = 0; i < 5; i++) T.crate(0.5 + i * 0.8, 1.15 + i * 0.8, 0.14, 0.8, -0.8, -0.3, ['#c8a05a', '#a87a3a', '#8a5a3c', '#d9b45a', '#a8342c'][i]); });
  // 5 HAI-O 海鷗
  shop(4, 1, { ...base, col: CY, pier: P('#8a2f38', 1.2), roof: zinc('#a8443c'), front: [{ k: 'glass', x0: 0.35, x1: 2.9, n: 3, fr: C('#6a2a2c'), col: C('#8a7a6a') }, { k: 'wood', x0: 3.1, x1: 4.5, n: 2, col: C('#6a3a2c') }] }, (T) => { const w = T.w; tri(T, C('#b07a68'), C('#c08a78'), P('#d8b070'), { lv: true }); T.txt(0, w - 0.1, 3.25, 4.15, '#8a2634', [['HAI-O', 0.25, 0.54, 0.42, '#f0d8a0', { wt: 800, max: 0.26 }], ['海鷗', 0.8, 0.54, 0.42, '#f0d8a0', { f: 'kai', wt: 900, max: 0.24 }]], { d: 0.16 }); T.txt(0.3, 2.9, 2.2, 2.72, '#8a2634', [['HAI-O 海鷗', 0.5, 0.52, 0.56, '#f0d8a0', { f: 'cjk', max: 0.8 }]], { z: -0.3, d: 0.04 }); T.awn(0, w, 3.2, 2.85, 1.0, C('#7a3a32'), { k: 'tile' }); T.blade(w - 0.15, 4.5, 6.5, 0.7, '#8a2634', [['海', 0.5, 0.22, 0.2, '#f0d8a0', { f: 'kai', wt: 900 }], ['鷗', 0.5, 0.5, 0.2, '#f0d8a0', { f: 'kai', wt: 900 }], ['HAI-O', 0.5, 0.8, 0.12, '#f0d8a0', { wt: 800, max: 0.84 }]]); });
  // 6 花攤
  const CG = P('#d8d2bc', 1.25);
  shop(5, 1, { ...base, col: CG, pier: P('#8f8878', 1.15), roof: zinc('#8a4a44'), front: [{ k: 'open', x0: 0.35, x1: 4.5, cs: ['#d86aa0', '#5b8a3c', '#e8c83a', '#55585a'] }] }, (T) => { const w = T.w; tri(T, C('#8a8f90'), C('#4a5254'), CG); T.ac(w - 1.0, 4.4, 0.05); awn(T); T.awn(0.1, w - 0.1, 2.95, 2.5, 1.9, C('#55585a'), { skirt: 0.12 }); T.stall(0.4, w - 0.4, 3, FL, true); T.stall(0.6, w - 1.0, 2, FL, true, 0.95); for (let i = 0; i < 4; i++) T.plant(0.6 + i * 1.2, -1.5, 1.2, C('#33363a')); });
  // 7 咖啡色轉角、綠拱窗、藍雨庇
  const BR = P('#8a5a40', 1.25);
  shop(6, 1, { ...base, col: BR, pier: BR, side: BR, endCol: BR, roof: zinc('#8a4a44'), endW: true, front: [{ k: 'gate', x0: 0.35, x1: 2.4, col: gate('#a9a8a4') }, { k: 'open', x0: 2.6, x1: 4.5, cs: ['#55585a', '#2f6f8a', '#8a8d90'] }] }, (T) => { tri(T, C('#3a7a4a'), C('#2f4a38'), P('#a8785a')); T.awn(-0.05, T.w + 0.05, 3.5, 3.0, 1.3, C('#3a6aa0'), { k: 'zinc' }); T.sw(T.V, [[3, 4.5, 0.8, 1.2], [7, 4.5, 0.8, 1.2], [11, 4.5, 0.8, 1.2]], C('#3a7a4a'), C('#2f4a38')); for (let i = 0; i < 2; i++) T.table(3.0 + i * 0.01 + i * 1.0, -1.2, { n: 2, chair: '#2f6fb8' }); });
  ballLamp(site, kit, 887.39, -608.75);
  R.done(); void WHITE; void rnd; void panel;
}
