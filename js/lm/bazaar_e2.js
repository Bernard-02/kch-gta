// 海唇街 #3033：第三排東半、到 Wayang 街口的十二間（3-21～3-32）。使用者 2026-12-28：「它旁邊的店家，可以用Google map一個個幫我看過並還原」。
// 尺寸、顏色、招牌照 Google 街景 2024-09（筆記 /home/claude/refs/v35/NOTES_MB.md 的 A 段、照片 mb_*.jpg，只當參考）。零件在 bazaar_kit.js。
import { bazaar, C, LIME, WHITE, paint, shade, panel, cyl, disc, fan, rod } from './bazaar_kit.js';

export default function build(site, kit) {
  const B = bazaar(site, kit, [[-180.12, -156.25], [-160.0, -164.6], [-144.2, -174.1], [-133.7, -186.3]], { dep: 14, seed: 11 });
  const shop = (a, b, spec, more) => B.shop(a - 96.8, b - 96.8, spec, more);     // a、b：筆記裡的 s
  B.done(); void shop;
}
