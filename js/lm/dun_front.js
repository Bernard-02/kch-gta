// 州議會前面的河岸廣場（2026-07 的空拍；使用者以前給的正面照是還沒蓋之前的草坡）：圍著州議會的同心圓——
// 丘頂往下八階弧形看台 → 土黃色的平台 → 五公尺高、深灰色的斜面 → 河邊步道。斜面兩端各有一塊有花台的樓梯。
// 形狀、半徑在 tools/north_bank.py（D.ibu.dun）；高度是 tools/build_terrain.py 的 dun_front()，鋪面是 D.pave.tint。這裡蓋立體的部分。
import { C, WHITE, paint, fan, rod } from '../lmkit.js';
import { ground } from './bazaar_median.js';
import { balustrade, mushroom, crotons, croton } from './ibu_pertiwi.js';
const RAD = Math.PI / 180;

export default function build(site, kit) {
  const { w, lv, V, K, N, base } = ground(kit), G = w.D.ibu && w.D.ibu.dun; if (!G) return;
  const [cx, cy] = G.c, [b0, b1] = G.b, R = G.r, Z = G.z, pt = (b, r) => [cx + r * Math.sin(b * RAD), cy + r * Math.cos(b * RAD)], at = (b, r, y) => { const p = pt(b, r); return [p[0], y - base, -p[1]]; };
  const cream = paint('#d3c6ab', 1.2), creamD = paint('#a89c84', 1.05), conc = paint('#c9c2b2', 1.15), concD = paint('#9a9384', 1.0), dark = C('#2a2b2e'), steel = C('#6f7274');
  // 從河上看過來：方位角小的在右手邊（東南）、大的在左手邊（西北）
  const step = (B, ba, bb, r, r2, ya, yb, k, c1 = cream, c2 = creamD) => { // 一階：立面在 r（朝河）、階面從 r 往裡到 r2
    fan(B, [at(bb, r, ya), at(ba, r, ya), at(ba, r, yb), at(bb, r, yb)], c2, 0.92, [[0, 0], [1, 0], [1, 0.15], [0, 0.15]]); fan(B, [at(bb, r, yb), at(ba, r, yb), at(ba, r2, yb), at(bb, r2, yb)], c1, k, [[0, 0], [1, 0], [1, 0.4], [0, 0.4]]);
  };
  const cap = (B, b, dir, r0, r1, y0, yTop, col) => { const q = [at(b, r1, y0), at(b, r0, y0), at(b, r0, yTop), at(b, r1, yTop)]; fan(B, dir > 0 ? q : [q[1], q[0], q[3], q[2]], col, 0.85); };

  // ---------- 弧形看台：八階，中間三道窄的走道（階面顏色深一點）
  const NS = 8, dr = (R.step1 - R.step0) / NS, dz = (Z.top - Z.terrace) / NS, S0 = b0 + 2, S1 = b1 - 2, M = 24;
  for (let j = 0; j < M; j++) {
    const ba = S0 + (S1 - S0) * j / M, bb = S0 + (S1 - S0) * (j + 1) / M, m = pt((ba + bb) / 2, R.step1), B = K(m[0], m[1], 'lwall'), aisle = j % 8 === 4;
    for (let i = 0; i < NS; i++) step(B, ba, bb, R.step1 - dr * i, R.step1 - dr * (i + 1), Z.terrace + dz * i - (i ? 0 : 0.4), Z.terrace + dz * (i + 1) + 0.02, i % 2 ? 0.98 : 1.06, aisle ? conc : cream, creamD);
  }
  for (const [b, d] of [[S0, 1], [S1, -1]]) { const p = pt(b, R.step1), B = K(p[0], p[1], 'lwall'); for (let i = 0; i < NS; i++) cap(B, b, d, R.step1 - dr * (i + 1), R.step1 - dr * i, Z.terrace - 0.6, Z.terrace + dz * (i + 1) + 0.02, creamD); }
  w.addGround((X, Zz, py, steps) => { const dx = X - cx, dy = -Zz - cy, r = Math.hypot(dx, dy); if (r > R.step1 || r < R.step0) return -1e9; const b = (Math.atan2(dx, dy) / RAD + 360) % 360; if (b < S0 || b > S1) return -1e9; const k = (R.step1 - r) / dr, h = Z.terrace + (steps ? dz * (Math.floor(k) + 1) + 0.02 : dz * (k + 0.5)); return h <= py + 1.3 ? h : -1e9; });

  // ---------- 斜面上緣：一道矮的壓頂、一排黑色短柱和橫桿（擋人；兩端的樓梯走得下去）
  const A0 = b0 + 0.4, A1 = b1 - 0.4, n = 44;
  for (let j = 0; j < n; j++) {
    const ba = A0 + (A1 - A0) * j / n, bb = A0 + (A1 - A0) * (j + 1) / n, r = R.top - 0.25, m = pt((ba + bb) / 2, r), B = K(m[0], m[1], 'lwall'), Q = K(m[0], m[1], 'prop'), y = Z.terrace, D = N(m[0], m[1], 'prop');
    fan(B, [at(bb, r + 0.3, y - 0.5), at(ba, r + 0.3, y - 0.5), at(ba, r + 0.3, y + 0.22), at(bb, r + 0.3, y + 0.22)], concD, 0.95); fan(B, [at(bb, r + 0.3, y + 0.22), at(ba, r + 0.3, y + 0.22), at(ba, r - 0.1, y + 0.22), at(bb, r - 0.1, y + 0.22)], conc, 1.05); fan(B, [at(ba, r - 0.1, y - 0.3), at(bb, r - 0.1, y - 0.3), at(bb, r - 0.1, y + 0.22), at(ba, r - 0.1, y + 0.22)], concD, 0.9);
    rod(Q, at(ba, r + 0.1, y + 0.2), at(ba, r + 0.1, y + 1.12), 0.05, 0.05, dark, { seg: 5 }); rod(Q, at(ba, r + 0.1, y + 1.1), at(bb, r + 0.1, y + 1.1), 0.04, 0.04, steel, { seg: 4 }); for (const h of [0.45, 0.78]) rod(D, at(ba, r + 0.1, y + h), at(bb, r + 0.1, y + h), 0.02, 0.02, steel, { seg: 3 });
    const p = at(ba, r, 0), q = at(bb, r, 0); w.addSeg(p[0], p[2], q[0], q[2], false, y - 0.8, y + 1.7);
  }
  // 斜面本身：一片真的平面（深灰的大石板），上面一道一道淺灰的弧線交叉成波浪紋；近看才有石板縫。底下的地面藏低半公尺
  const slab = paint('#4c4f54', 1.0), line = paint('#8d9194', 1.1), joint = C('#33363a'), yR = (r) => Z.terrace * (R.foot - r) / (R.foot - R.top), up = 0.014;
  for (let j = 0; j < n; j++) {
    const ba = b0 + (b1 - b0) * j / n, bb = b0 + (b1 - b0) * (j + 1) / n, m = pt((ba + bb) / 2, 120), B = K(m[0], m[1], 'lwall'), D = N(m[0], m[1], 'prop'), q = (b, r, h = 0) => at(b, r, yR(r) + h);
    fan(B, [q(bb, R.foot), q(ba, R.foot), q(ba, R.top), q(bb, R.top)], slab, 0.95 + 0.06 * ((j * 7) % 3), [[bb, 0], [ba, 0], [ba, 3.4], [bb, 3.4]].map(([a, v]) => [a * 0.7, v]));
    for (let k = 1; k < 6; k++) { const r = R.foot - (R.foot - R.top) * k / 6; fan(D, [q(bb, r, up), q(ba, r, up), q(ba, r - 0.05, up), q(bb, r - 0.05, up)], joint, 1); } { const e = 0.012; fan(D, [q(ba + 2 * e, R.foot, up), q(ba, R.foot, up), q(ba, R.top, up), q(ba + 2 * e, R.top, up)], joint, 1); }
  }
  for (let c = 0; c < 9; c++) for (let j = 0; j < 80; j++) {
    const b = (i) => b0 + 0.15 + (b1 - b0 - 0.3) * i / 80, r = (i) => R.top + 0.7 + 8.8 * (0.5 + 0.5 * Math.sin(((b(i) - b0) * 9 + c * 40) * RAD)), ba = b(j), bb = b(j + 1), ra = r(j), rb = r(j + 1), m = pt(ba, ra), h = up + 0.006 * (c % 3) + 0.004, w2 = 0.11;
    fan(K(m[0], m[1], 'lwall'), [at(bb, rb + w2, yR(rb + w2) + h), at(ba, ra + w2, yR(ra + w2) + h), at(ba, ra - w2, yR(ra - w2) + h), at(bb, rb - w2, yR(rb - w2) + h)], line, 1);
  }
  w.addGround((X, Zz, py) => { const dx = X - cx, dy = -Zz - cy, r = Math.hypot(dx, dy); if (r < R.top || r > R.foot) return -1e9; const b = (Math.atan2(dx, dy) / RAD + 360) % 360, h = yR(r); return b > b0 && b < b1 && h <= py + 1.3 ? h : -1e9; });
  // 斜面下緣的收邊
  for (let j = 0; j < n; j++) { const ba = b0 + (b1 - b0) * j / n, bb = b0 + (b1 - b0) * (j + 1) / n, r = R.foot + 0.25, m = pt((ba + bb) / 2, r), B = K(m[0], m[1], 'lwall'); fan(B, [at(bb, r, -0.3), at(ba, r, -0.3), at(ba, r, 0.24), at(bb, r, 0.24)], conc, 0.95); fan(B, [at(bb, r, 0.24), at(ba, r, 0.24), at(ba, r - 0.75, 0.24), at(bb, r - 0.75, 0.24)], conc, 1.05); }

  // ---------- 兩端：靠斜面那一半是樓梯（26 階），外面一半是三層花台
  for (const [e, s] of [[b0, -1], [b1, 1]]) {
    const NT = 26, L = R.foot - R.top, w1 = 2.3, w2 = 5.2; // 幾度
    const lo = (a, b) => [e + s * Math.min(a, b), e + s * Math.max(a, b)].sort((p, q) => p - q);
    { const [ba, bb] = lo(0.15, w1); const m = pt((ba + bb) / 2, R.top + 5), B = K(m[0], m[1], 'lwall'); for (let i = 0; i < NT; i++) { const r = R.foot - L * i / NT; step(B, ba, bb, r, r - L / NT, i ? Z.terrace * i / NT : -0.3, Z.terrace * (i + 1) / NT, i % 2 ? 0.98 : 1.06, conc, concD); }
      step(B, ba, bb, R.top, R.top - 2.4, Z.terrace - 0.6, Z.terrace + 0.015, 1.02, conc, concD); fan(B, [at(ba, R.top - 2.4, Z.terrace - 0.8), at(bb, R.top - 2.4, Z.terrace - 0.8), at(bb, R.top - 2.4, Z.terrace + 0.015), at(ba, R.top - 2.4, Z.terrace + 0.015)], concD, 0.85); for (const [b, d] of [[ba, 1], [bb, -1]]) cap(B, b, d, R.top - 2.4, R.top, Z.terrace - 0.8, Z.terrace + 0.015, concD); // 頂上的平台
      for (const [b, d] of [[ba, 1], [bb, -1]]) for (let i = 0; i < NT; i += 2) { const r = R.foot - L * i / NT; cap(B, b, d, r - 2 * L / NT, r, -0.5, Z.terrace * (i + 1) / NT, concD); } }
    const [ba, bb] = lo(w1 + 0.12, w2), T = 3; for (let i = 0; i < T; i++) { // 花台：矮牆圍起來、裡面種矮叢
      const r1 = R.foot - L * i / T, r0 = R.foot - L * (i + 1) / T, y = Z.terrace * (i + 1) / T - 0.35, m = pt((ba + bb) / 2, r1), B = K(m[0], m[1], 'lwall'), Q = K(m[0], m[1], 'prop');
      fan(B, [at(bb, r1, -0.5), at(ba, r1, -0.5), at(ba, r1, y), at(bb, r1, y)], conc, 0.95); fan(B, [at(bb, r1, y), at(ba, r1, y), at(ba, r1 - 0.3, y), at(bb, r1 - 0.3, y)], conc, 1.06); fan(Q, [at(bb, r1 - 0.3, y - 0.02), at(ba, r1 - 0.3, y - 0.02), at(ba, r0, y - 0.02), at(bb, r0, y - 0.02)], C('#58683a'), 1); cap(B, ba, 1, r0, r1, -0.5, y, concD); cap(B, bb, -1, r0, r1, -0.5, y, concD);
      const p0 = at(bb, r1, 0), p1 = at(ba, r1, 0), p2 = at(s > 0 ? bb : ba, r0, 0), p3 = s > 0 ? p0 : p1; w.addSeg(p0[0], p0[2], p1[0], p1[2], false, -1, y + 0.6); w.addSeg(p3[0], p3[2], p2[0], p2[2], false, -1, y + 0.6);
for (let k = 0; k < 16; k++) { const p = pt(ba + (bb - ba) * ((k % 8) + 0.5 + (k > 7 ? 0.4 : 0)) / 8.6, r1 - 0.8 - (k > 7 ? 1.15 : 0)); croton(kit, p[0], p[1], 1.15, 700 + i * 50 + k + Math.round(e), y - base - 0.06); }
    }
    w.addGround((X, Zz, py, steps) => { const dx = X - cx, dy = -Zz - cy, r = Math.hypot(dx, dy); if (r > R.foot || r < R.top - 2.4) return -1e9; const b = ((Math.atan2(dx, dy) / RAD + 360) % 360 - e) * s; if (b < 0.15 || b > w1) return -1e9; const k = Math.min(NT - 0.5, (R.foot - r) / L * NT), h = Z.terrace * (steps ? Math.floor(k) + 1 : k + 0.5) / NT; return h <= py + 1.3 ? h : -1e9; });
    { const [q0, q1] = [e + s * 0.02, e + s * (w1 + 0.06)]; for (const q of [q0, q1]) { const B = K(...pt(q, R.top + 5), 'lwall'); for (const h of [0.9]) rod(B, at(q, R.top, Z.terrace + h), at(q, R.foot, h), 0.045, 0.045, WHITE, { seg: 5 }); for (let i = 0; i <= 8; i++) { const t = i / 8; rod(B, at(q, R.top + L * t, Z.terrace * (1 - t) - 0.1), at(q, R.top + L * t, Z.terrace * (1 - t) + 0.92), 0.035, 0.035, WHITE, { seg: 4 }); } const a = at(q, R.top, 0), c = at(q, R.foot, 0); w.addSeg(a[0], a[2], c[0], c[2], false, -1, Z.terrace + 1.4); } }
  }

  // ---------- 河邊步道：黑色燈桿（樓梯口前面不放）、臨水一側的白欄杆（岸邊原本的矮牆外面）；平台上的旗桿和花圃
  const nb = w.D.north, bank = []; for (let i = 0; i < nb.length; i += 2) if (nb[i] > -316 && nb[i] < -184 && nb[i + 1] > 78 && nb[i + 1] < 256) bank.push([nb[i], nb[i + 1]]);
  const inn = (d) => bank.map((p, i) => { const a = bank[Math.max(0, i - 1)], b = bank[Math.min(bank.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [p[0] - (b[1] - a[1]) / l * d, p[1] + (b[0] - a[0]) / l * d]; });
  balustrade(kit, inn(0.75), { h: 0.9, gap: 0.34 });
  { const L = inn(6.6); let acc = 6; for (let i = 0; i < L.length - 1; i++) { const l = Math.hypot(L[i + 1][0] - L[i][0], L[i + 1][1] - L[i][1]); while (acc < l) { const t = acc / l, x = L[i][0] + (L[i + 1][0] - L[i][0]) * t, y = L[i][1] + (L[i + 1][1] - L[i][1]) * t, b = (Math.atan2(x - cx, y - cy) / RAD + 360) % 360; if (Math.min(Math.abs(b - b0 + 1.2), Math.abs(b - b1 - 1.2)) < 1.8) { acc += 2; continue; } mushroom(kit, x, y, 5); acc += 17; } acc -= l; } }
  for (const [ba, bb] of [[b0 + 3, b0 + 12], [b1 - 12, b1 - 3]]) crotons(kit, Array.from({ length: 6 }, (_, i) => pt(ba + (bb - ba) * i / 5, R.top - 2.4)), 2, 0.7, 0.9, Math.round(ba));
  for (const b of [b0 + 5, b0 + 14, b1 - 14, b1 - 5]) mushroom(kit, ...pt(b, R.top - 4.5), 7);
  void lv; void V;
}
