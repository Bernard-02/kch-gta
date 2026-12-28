// 大伯公廟外圈的人行道小物（主 agent 做）：沿路緣石的灰鐵欄杆、米黃色方柱、褐色的古蹟說明牌、綠白條紋的電箱。
// 位置：照街景（NOTES_tpk.md「牆外」），欄杆貼著遊戲自己的路緣石（往內 55 公分）；斑馬線、號誌、山門前留空。座標直接用資料座標 [東, 北]。
import { C, Frame, rod, panel, shade } from '../lmkit.js';

const RAILS = [
  [[-26.6, -256.0], [-51.4, -250.0], [-61.4, -250.2]],                                    // Jalan Tunku Abdul Rahman 這一側
  [[-71.9, -259.0], [-75.7, -263.8], [-79.0, -267.0]],                                    // 路口
  [[-77.9, -271.7], [-76.1, -272.0], [-75.3, -272.5], [-74.5, -273.1], [-69.1, -278.9], [-66.6, -282.0]],   // Jalan Bukit Mata，到山門前面為止
];
export default function street(site, kit) {
  const P = site.K('prop'), n = site.N('prop'), grey = C('#8d9496'), dark = shade(grey, 0.82), w = kit.world, base = kit.baseY || 0;
  const G = new Frame(0, 0, 1, 0, 0, 1), at = (p, y) => [p[0], y, -p[1]];
  for (const line of RAILS) {
    for (let i = 0; i < line.length - 1; i++) {
      const a = line[i], b = line[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 2)), q = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      for (const y of [0.24, 0.8, 0.98]) rod(P, at(a, y), at(b, y), y > 0.9 ? 0.034 : 0.022, y > 0.9 ? 0.034 : 0.022, grey, { seg: 4 });
      for (let k = i ? 0 : 0; k <= m; k++) if (k < m || i === line.length - 2) { const p = q(k / m); G.box(P, p[0] - 0.035, p[0] + 0.035, -0.2, 1.02, -p[1] - 0.035, -p[1] + 0.035, dark, 'fblrt', 0); }
      const nb = Math.round(L / 0.17);
      for (let k = 1; k < nb; k++) { const p = q(k / nb); rod(n, at(p, 0.25), at(p, 0.8), 0.011, 0.011, grey, { seg: 3 }); }
      w.addSeg(a[0], -a[1], b[0], -b[1], false, base - 1, base + 1.6);
    }
  }
  // 米黃色方柱（綠、黃條紋），灰色方帽
  { const [x, y] = [-70.9, -275.4], cream = C('#e3d2a0'); G.box(P, x - 0.32, x + 0.32, -0.3, 1.75, -y - 0.32, -y + 0.32, cream, 'fblr', 0);
    for (const [y0, y1, c] of [[1.2, 1.32, '#2f7d4f'], [1.36, 1.42, '#e0b32a']]) G.box(P, x - 0.335, x + 0.335, y0, y1, -y - 0.335, -y + 0.335, C(c), 'fblrtd', 0);
    G.box(P, x - 0.4, x + 0.4, 1.75, 1.88, -y - 0.4, -y + 0.4, C('#b9b5a8'), 'fblrtd', 0); w.addCircle(x, -y, 0.42); }
  // 褐色的古蹟說明牌：立在戲台前的草地邊，朝馬路
  { const x = -35.6, y = -258.9, b = 35 * Math.PI / 180, nx = Math.sin(b), nz = -Math.cos(b), F = new Frame(x, -y, nz, -nx, nx, nz), brown = C('#6b4331');
    F.box(P, -0.62, 0.62, 0.75, 1.75, -0.05, 0.05, brown, 'fblrtd', 0); F.box(P, -0.7, 0.7, 1.75, 1.83, -0.09, 0.09, shade(brown, 0.8), 'fblrtd', 0);
    for (const s of [-1, 1]) F.box(P, s * 0.52 - 0.05, s * 0.52 + 0.05, -0.3, 0.75, -0.045, 0.045, shade(brown, 0.75), 'fblr', 0);
    panel(site.N('lsign'), F, -0.56, 0.56, 0.82, 1.68, 0.065, kit.art(150, 115, (g, W, H) => { g.fillStyle = '#6b4331'; g.fillRect(0, 0, W, H); g.fillStyle = '#efe3c4'; g.textAlign = 'center'; g.font = '700 17px "Noto Serif CJK TC", "Songti TC", "PMingLiU", serif'; g.fillText('大伯公廟', W / 2, 24); g.font = '700 11px "Barlow Condensed", sans-serif'; g.fillText('TUA PEK KONG TEMPLE', W / 2, 40); g.globalAlpha = 0.6; for (let i = 0; i < 7; i++) g.fillRect(16, 52 + i * 8, W - 32 - (i === 6 ? 40 : (i * 7) % 11), 2.4); }));
    w.addSeg(...(({ 0: ax, 2: az }) => [ax, az])(F.p(-0.65, 0, 0)), ...(({ 0: ax, 2: az }) => [ax, az])(F.p(0.65, 0, 0)), false, base - 1, base + 1.9); }
  // 電箱：白底綠條紋
  { const x = -31.8, y = -257.9; G.box(P, x - 0.55, x + 0.55, -0.2, 0.12, -y - 0.3, -y + 0.3, C('#9b978d'), 'fblrt', 0); G.box(P, x - 0.5, x + 0.5, 0.12, 1.25, -y - 0.25, -y + 0.25, C('#dfe3dc'), 'fblrt', 0);
    for (const h of [0.35, 0.75]) G.box(P, x - 0.512, x + 0.512, h, h + 0.18, -y - 0.262, -y + 0.262, C('#3f8a5c'), 'fblr', 0); w.addCircle(x, -y, 0.55); }
}
