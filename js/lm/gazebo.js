// 北岸河濱（Pengkalan Sapi 一帶、達魯哈納橋落地的旁邊）那幾座涼亭：矮台、一圈白柱子、金褐色的兩層攢尖頂，四面開放、走得進去。
// 參考：使用者 2026-12-28 給的橋的照片（遠處的亭子）和衛星圖（八角形的金褐色屋頂）。
import { C, LIME, cyl, coneRoof } from '../lmkit.js';

export default function build(site, kit) {
  const F = site.F, r = Math.max(2.6, Math.min(site.W, site.D) / 2 - 0.3), n = r > 5.5 ? 10 : 8;
  const P = site.K('lwall'), T = site.K('tile'), K = site.K('kerb'), roof = C('#c98f4a'), post = LIME, stone = C('#cfc8b6');
  const H = 3.0 + r * 0.08, seg = 8;
  const R = r + 0.25, M = 14, c = F.p(0, 0, 0), y = kit.baseY || 0;
  cyl(K, F, 0, 0, R, R, -5, 0.05, stone, { seg: M, top: true });                 // 石砌的台子：坐在坡上最高的那一點，低的那一側露出來
  if (kit.world.addGround) {
    kit.world.addGround((x, z, py) => (Math.hypot(x - c[0], z - c[2]) < R && y + 0.05 <= py + 1.3 ? y + 0.05 : -1e9));
    for (let k = 0; k < M; k++) { const a = (k / M) * Math.PI * 2, b = ((k + 1) / M) * Math.PI * 2; site.seg(Math.cos(a) * R, Math.sin(a) * R, Math.cos(b) * R, Math.sin(b) * R, -8, -0.5); }
  }
  for (let k = 0; k < n; k++) {
    const a = ((k + 0.5) / n) * Math.PI * 2, x = Math.cos(a) * (r - 0.35), z = Math.sin(a) * (r - 0.35);
    cyl(P, F, x, z, 0.17, 0.14, 0, H, post, { seg: 7 });
    cyl(P, F, x, z, 0.26, 0.26, 0, 0.4, post, { seg: 7, top: true });
    site.post(x, z, 0.22);
  }
  cyl(P, F, 0, 0, r - 0.18, r - 0.18, H - 0.3, H, post, { seg: n }); cyl(P, F, 0, 0, r - 0.34, r - 0.34, H - 0.3, H, post, { seg: n, inner: true, k0: 0.7, k1: 0.7 });            // 一圈橫樑
  coneRoof(T, F, 0, 0, r + 0.9, H - 0.12, r * 0.42, roof, { seg });             // 下層屋簷
  cyl(P, F, 0, 0, r * 0.5, r * 0.5, H + r * 0.16, H + r * 0.42, post, { seg });  // 兩層中間的透氣窗
  coneRoof(T, F, 0, 0, r * 0.62, H + r * 0.36, r * 0.42, roof, { seg });        // 上層
  cyl(site.N('prop'), F, 0, 0, 0.1, 0.02, H + r * 0.74, H + r * 0.74 + 0.8, C('#d9a033'), { seg: 6 });
}
