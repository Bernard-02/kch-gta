// 遊河船票櫃檯（第三座碼頭亭裡）：往外彎的長條看板櫃檯，底下有小輪子，旁邊一塊立牌。看板的圖（河、舢舨、州議會的傘頂）是自己畫的。
// 參考：/home/claude/refs/waterfront/wf_ticket_counter_2024.jpg（左邊那一座）。
// 原點 = 櫃檯中間、地面；+z = 客人那一面。櫃檯寬 2.4、高 1.08；立牌在右手邊（+x）。
import { C, shade, fan, cyl, rod, panel, WHITE } from '../lmkit.js';
import { turn } from './cat_column.js';

// 一艘有頂棚的舢舨：(x, y) 船身中間的水線，s 大小
const sampan = (g, x, y, s, hull, roof) => {
  g.fillStyle = hull; g.beginPath(); g.moveTo(x - 62 * s, y - 15 * s); g.quadraticCurveTo(x - 20 * s, y - 5 * s, x + 30 * s, y - 7 * s); g.quadraticCurveTo(x + 52 * s, y - 9 * s, x + 66 * s, y - 20 * s); g.quadraticCurveTo(x + 58 * s, y + 5 * s, x + 40 * s, y + 6 * s); g.lineTo(x - 42 * s, y + 6 * s); g.quadraticCurveTo(x - 56 * s, y + 2 * s, x - 62 * s, y - 15 * s); g.fill();
  g.fillStyle = roof; g.beginPath(); g.moveTo(x - 44 * s, y - 26 * s); g.quadraticCurveTo(x - 4 * s, y - 40 * s, x + 36 * s, y - 27 * s); g.lineTo(x + 36 * s, y - 23 * s); g.lineTo(x - 44 * s, y - 22 * s); g.fill(); for (const d of [-40, -21, -2, 16, 32]) g.fillRect(x + d * s, y - 25 * s, 2 * s, 20 * s);
};
const fit = (g, t, x, y, w, size, fill, line) => { g.font = `700 ${size}px "Barlow Condensed", "Arial Narrow", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; if (line) { g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = line; g.strokeText(t, x, y, w); } g.fillStyle = fill; g.fillText(t, x, y, w); };

export default function build(site, kit) {
  const F = site.F, P = site.K('lwall'), S = site.K('lsign'), Q = site.K('prop'), n = site.N('prop'), u0 = P.u.length;
  const wood = shade(C('#8a5a37'), 1.25), woodD = shade(C('#6a4430'), 1.1), white = shade(C('#efece2'), 1.35), iron = C('#26282b');
  const board = kit.art(460, 166, (g, w, h) => {
    const b = g.createLinearGradient(0, 0, w, h); b.addColorStop(0, '#6e1f2c'); b.addColorStop(0.55, '#a5342b'); b.addColorStop(1, '#d9692a'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e98d33'; g.beginPath(); g.arc(w * 0.84, 100, 27, 0, 7); g.fill();
    g.fillStyle = '#54202b'; g.fillRect(0, 98, w, 6); g.beginPath(); g.moveTo(300, 99); g.lineTo(314, 86); g.lineTo(338, 82); g.lineTo(352, 58); g.lineTo(366, 82); g.lineTo(390, 86); g.lineTo(404, 99); g.fill(); // 對岸的剪影
    g.fillStyle = '#24485c'; g.fillRect(0, 103, w, 34); g.strokeStyle = 'rgba(240,215,160,0.5)'; g.lineWidth = 1.5; for (let i = 0; i < 26; i++) { const x = (i * 97) % w, y = 108 + (i * 13) % 26; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 16, y); g.stroke(); }
    sampan(g, 92, 126, 0.95, '#f2e6c8', '#f7f1e0'); sampan(g, 372, 128, 0.8, '#efc14a', '#c9362c');
    fit(g, 'SARAWAK TRADITIONAL BOAT CRUISE', w / 2, 23, w - 26, 34, '#ffd84a', '#3c1118');
    fit(g, 'ADULT RM19   CHILD RM9', w / 2 - 6, 66, w - 150, 42, '#d6f25a', '#2b1a16');
    fit(g, 'TICKETS ON SALE HERE', w / 2, 151, w - 90, 28, '#ffe27a', '#3c1118');
  });
  const poster = kit.art(120, 178, (g, w, h) => { // 立牌：傍晚的河、一艘大舢舨、遠遠的州議會
    const b = g.createLinearGradient(0, 0, 0, h); b.addColorStop(0, '#2c4f86'); b.addColorStop(0.42, '#e9905a'); b.addColorStop(0.5, '#f7cf86'); g.fillStyle = b; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a3a55'; g.beginPath(); g.moveTo(0, 88); g.lineTo(0, 78); g.quadraticCurveTo(24, 68, 42, 78); g.lineTo(56, 74); g.lineTo(68, 48); g.lineTo(80, 74); g.lineTo(96, 80); g.lineTo(w, 72); g.lineTo(w, 92); g.lineTo(0, 92); g.fill();
    const r = g.createLinearGradient(0, 90, 0, h); r.addColorStop(0, '#d98f5c'); r.addColorStop(1, '#1d4d63'); g.fillStyle = r; g.fillRect(0, 90, w, h - 90); g.strokeStyle = 'rgba(255,236,190,0.55)'; g.lineWidth = 2; for (let i = 0; i < 22; i++) { const x = (i * 53) % w, y = 98 + (i * 17) % 76; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 12 + i % 9, y); g.stroke(); }
    sampan(g, 58, 138, 0.82, '#5a2f22', '#c33a2c'); g.fillStyle = '#2a1b1a'; g.beginPath(); g.arc(97, 101, 3.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(93, 106); g.lineTo(101, 106); g.lineTo(103, 126); g.lineTo(92, 126); g.fill(); g.lineWidth = 2; g.strokeStyle = '#2a1b1a'; g.beginPath(); g.moveTo(108, 88); g.lineTo(99, 110); g.lineTo(90, 148); g.stroke(); // 船尾撐篙的船夫
  });

  // ---- 彎的櫃檯：圓心在後面，半徑 2.0
  const R = 2, A = Math.asin(0.6), M = 10, zc = -R + 0.2, D = 0.5, Y0 = 0.1, Y1 = 1.05, p = (a, r, y) => F.p(Math.sin(a) * r, y, zc + Math.cos(a) * r), at = (i) => -A + 2 * A * i / M;
  for (let i = 0; i < M; i++) {
    const a = at(i), b = at(i + 1), u = (t) => board[0] + (board[2] - board[0]) * t / M, q = (B, r0, y0, r1, y1, c, k, uv) => fan(B, [p(a, r0, y0), p(b, r0, y0), p(b, r1, y1), p(a, r1, y1)], c, k, uv), I = (B, r, y0, y1, c, k) => fan(B, [p(b, r, y0), p(a, r, y0), p(a, r, y1), p(b, r, y1)], c, k);
    q(S, R, Y0 + 0.03, R, Y1 - 0.03, WHITE, 1.2, [[u(i), board[1]], [u(i + 1), board[1]], [u(i + 1), board[3]], [u(i), board[3]]]);
    for (const [y0, y1] of [[Y0, Y0 + 0.03], [Y1 - 0.03, Y1]]) q(P, R + 0.012, y0, R + 0.012, y1, white, 0.95);                      // 上下兩道白邊
    q(P, R + 0.04, Y1, R + 0.04, Y1 + 0.04, wood, 0.9); q(P, R + 0.04, Y1 + 0.04, R - D, Y1 + 0.04, wood, i % 2 ? 1 : 0.94); I(P, R - D, Y1, Y1 + 0.04, wood, 0.7); fan(P, [p(a, R - D, Y1), p(b, R - D, Y1), p(b, R + 0.04, Y1), p(a, R + 0.04, Y1)], woodD, 0.55); // 木檯面（底面也要有，不然太陽會漏進去）
    I(P, R - 0.04, Y0, Y1, woodD, 0.7); { const c = b, L = (B, r0, r1, y, k, up) => fan(B, up ? [p(a, r0, y), p(c, r0, y), p(c, r1, y), p(a, r1, y)] : [p(a, r1, y), p(c, r1, y), p(c, r0, y), p(a, r0, y)], woodD, k); L(P, R - 0.04, R - D + 0.06, 0.55, 0.85, true); L(P, R - 0.04, R - D + 0.06, Y0, 0.6, true); } // 裡面的層板
  }
  for (const s of [-1, 1]) { const a = s * A, o = [p(a, R + 0.012, Y0), p(a, R - D, Y0), p(a, R - D, Y1), p(a, R + 0.012, Y1)], i = o.map((v) => { const c = F.p(-s * Math.cos(A) * 0.03, 0, Math.sin(A) * 0.03), z = F.p(0, 0, 0); return [v[0] + c[0] - z[0], v[1], v[2] + c[2] - z[2]]; }); fan(P, s > 0 ? o : o.slice().reverse(), white, 0.85); fan(P, s > 0 ? i.slice().reverse() : i, woodD, 0.75); fan(P, s > 0 ? [i[1], o[1], o[2], i[2]].reverse() : [i[1], o[1], o[2], i[2]], white, 0.7); }
  for (const a of [-A * 0.9, -A * 0.3, A * 0.3, A * 0.9]) for (const r of [R - 0.07, R - D + 0.08]) { const c = Math.sin(a) * r, z = zc + Math.cos(a) * r; rod(n, F.p(c - 0.02, 0.05, z), F.p(c + 0.02, 0.05, z), 0.05, 0.05, C('#8d9093'), { seg: 6 }); F.box(n, c - 0.03, c + 0.03, 0.05, 0.1, z - 0.03, z + 0.03, iron, 'fblr', 0); } // 小輪子
  // 檯面上：一疊票、筆筒、收錢的小鐵盒
  { const y = Y1 + 0.04, G = turn(F, 0.42, -0.02, 0.25); G.box(n, -0.1, 0.1, y, y + 0.05, -0.06, 0.06, C('#e7b53c'), 'fblrt', 0); G.box(n, -0.08, 0.1, y + 0.05, y + 0.07, -0.05, 0.05, C('#f1ece0'), 'fblrt', 0); F.box(n, -0.55, -0.25, y, y + 0.12, -0.2, 0.02, C('#3f5663'), 'fblrt', 0); F.box(n, -0.45, -0.35, y + 0.12, y + 0.14, -0.1, -0.08, iron, 'fblrt', 0); cyl(n, F, 0.02, -0.08, 0.04, 0.045, y, y + 0.11, C('#b5352b'), { seg: 6, m: 0 }); for (const d of [-1, 1]) rod(n, F.p(0.02, y + 0.05, -0.08), F.p(0.02 + d * 0.03, y + 0.19, -0.07), 0.007, 0.007, C('#2a4d8f'), { seg: 3 }); }

  // ---- 立牌
  { const G = turn(F, 1.95, -0.1, -0.28), w = 0.45, y0 = 0.32, y1 = 1.62; for (const s of [-1, 1]) { rod(Q, G.p(s * w, 0.03, 0), G.p(s * w, y1 + 0.04, 0), 0.022, 0.022, iron, { seg: 6 }); G.box(Q, s * w - 0.03, s * w + 0.03, 0, 0.05, -0.27, 0.27, iron, 'fblrt', 0); } for (const y of [y0 - 0.02, y1 + 0.02]) rod(Q, G.p(-w, y, 0), G.p(w, y, 0), 0.018, 0.018, iron, { seg: 5 });
    G.box(Q, -w + 0.03, w - 0.03, y0, y1, -0.012, 0.012, white, 'blrt', 0, 0.9); panel(S, G, -w + 0.03, w - 0.03, y0, y1, 0.014, poster, WHITE, 1.2); site.seg(-w, 0, w, 0, undefined, undefined, G); site.seg(-w, -0.27, -w, 0.27, undefined, undefined, G); site.seg(w, -0.27, w, 0.27, undefined, undefined, G); }

  for (let i = 0; i < 5; i++) { const a = -A + 2 * A * i / 5, b = -A + 2 * A * (i + 1) / 5; for (const r of [R + 0.04, R - D]) site.seg(Math.sin(a) * r, zc + Math.cos(a) * r, Math.sin(b) * r, zc + Math.cos(b) * r); }
  for (const s of [-1, 1]) site.seg(s * 0.6 * (R + 0.04), zc + 0.8 * (R + 0.04), s * 0.6 * (R - D), zc + 0.8 * (R - D));
  for (let k = u0; k < P.u.length; k++) P.u[k] *= 0.0008;
}
