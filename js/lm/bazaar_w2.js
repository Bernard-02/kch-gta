// 海唇街 #3031：Bishopgate 街口到 China Street 的十九間（2-01～2-19）。使用者 2026-12-28：「它旁邊的店家，可以用Google map一個個幫我看過並還原」。
// 尺寸、顏色、招牌照 Google 街景 2024-09（筆記 /home/claude/refs/v35/NOTES_MB.md 的 A 段、照片 mb_*.jpg，只當參考）。零件在 bazaar_kit.js。
import { bazaar, C, LIME, WHITE, paint, shade, panel, cyl, disc, fan, rod } from './bazaar_kit.js';

export default function build(site, kit) {
  const B = bazaar(site, kit, [[-338.8, -59.0], [-269.5, -106.4]], { dep: 14, seed: 11 });
  const shop = (a, b, spec, more) => B.shop(a - 0, b - 0, spec, more);     // a、b：筆記裡的 s
  B.done(); void shop;
}
