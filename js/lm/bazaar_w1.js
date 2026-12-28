// 海唇街 #3030：轉角白樓東邊到 Bishopgate 街口的十五間（1-02～1-16）。使用者 2026-12-28：「它旁邊的店家，可以用Google map一個個幫我看過並還原」。
// 尺寸、顏色、招牌照 Google 街景 2024-09（筆記 /home/claude/refs/v35/NOTES_MB.md 的 A 段、照片 mb_*.jpg，只當參考）。零件在 bazaar_kit.js。
import { bazaar, C, LIME, WHITE, paint, shade, panel, cyl, disc, fan, rod } from './bazaar_kit.js';

export default function build(site, kit) {
  const B = bazaar(site, kit, [[-416.6, -3.8], [-343.9, -52.7]], { dep: 15.8, seed: 11 }), KS = B.len / (107.9 - 18.4);   // 筆記的 s（從白樓的角量）換成這一排臨街線上的位置：18.4～107.9 平均縮進外框裡（0.98 倍）
  const shop = (a, b, spec, more) => B.shop((a - 18.4) * KS, (b - 18.4) * KS, spec, more);

  // ---- 1-02 新聯合 Sin Lian Hak：沒漆的水泥灰、鏽紅浪板斜屋頂、一整排木框窗
  shop(18.4, 22.9, { h: 6.4, col: paint('#a9a698', 1.25), roof: { k: 'zinc', col: C('#a8705a'), rise: 1.9 }, yb: 2.6, yl: 3.6, beam: paint('#cfcab4', 1.1),
    wins: [{ k: 'grid', x0: 0.4, x1: 4.1, y0: 4.55, y1: 6.0, n: 8, m: 4, fr: C('#cfc9b6'), gl: C('#6f7d80'), t: 0.05 }],
    front: [{ k: 'wood', x0: 0.4, x1: 4.1, col: C('#7fa0b5') }] }, (T) => {
    T.sign(0.45, 4.05, 3.62, 4.42, '#3b3d40', (g, W, H, t) => { t('合 聯 新', 0.5, 0.36, 0.5, '#f0efe8', { f: 'kai' }); t('SIN LIAN HAK EMPORIUM STORE', 0.5, 0.82, 0.22, '#f0efe8'); });
    T.grime(0, T.w, 6.35, 0.5, 0.55); T.grime(0.1, T.w - 0.1, 3.58, 0.7, 0.7, paint('#cfcab4', 1.1)); T.bin(0.9);
  });
  // ---- 1-03 楊啟和貿易 Yong Khee Foh：灰藍發霉、薄荷綠柱、綠底金字匾、屋頂平台
  shop(22.9, 27.8, { h: 7.6, col: paint('#a9b2ba', 1.25), pier: paint('#4fb79b', 1.15), roof: { k: 'flat', back: 0.7 }, yb: 2.75, yl: 3.35,
    wins: [{ k: 'grid', x0: 0.35, x1: 4.55, y0: 4.5, y1: 6.45, n: 7, m: 3, fr: C('#26282b'), gl: C('#4a565c') }],
    front: [{ k: 'gate', x0: 0.4, x1: 4.5, col: C('#3a3b3d') }] }, (T) => {
    T.sign(0.5, 4.4, 3.4, 4.4, '#1f7a52', (g, W, H, t) => { t('楊啟和貿易商', 0.5, 0.36, 0.5, '#d8c25a', { f: 'kai' }); t('YONG KHEE FOH TRADING', 0.5, 0.8, 0.26, '#d8c25a'); });
    T.awn(0.2, 4.7, 7.0, 6.75, 0.6, C('#d9d3bf'), { k: 'zinc' }); T.blind(0.4, 4.5, 2.35, 2.75, C('#8fa79b')); T.grime(0, T.w, 7.55, 0.6, 0.55); T.grime(0, T.w, 4.45, 0.4, 0.7);
  });
  B.done();
}
