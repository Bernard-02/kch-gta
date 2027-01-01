// 路上墊高的紅磚斑馬道（第 53 版，照 2026-02 街景）：比柏油高 10 公分，四邊各一段緩坡。
// 畫磚的（lm/padungan_median.js）和算地面高度的（world.js 的 lvl、groundAt、rideAt）都看這一份，輪子才不會陷進磚裡。
// 每一座：[x0, y0, x1, y1]＝沿著馬路的基準線（資料座標），s0～s1＝順著馬路，t0～t1＝橫過馬路（往南）
export const HUMP_H = 0.1, HUMP_R = 0.7;
export const HUMPS = {
  X: { line: [621.6, -380.6, 630.9, -381.95], s0: 0, s1: 9.3, t0: -5.6, t1: 10.6 },     // 香港麵粥家門口
  N5: { line: [751.7, -445.75, 778.8, -485.35], s0: 7.9, s1: 16.0, t0: 1.95, t1: 19.1 },
  N3: { line: [863.5, -565.57, 902.4, -595.98], s0: 1.2, s1: 9.4, t0: 1.95, t1: 19.1 },
};
const L = Object.values(HUMPS).map((o) => { const [x0, y0, x1, y1] = o.line, l = Math.hypot(x1 - x0, y1 - y0); return { ...o, x0, y0, u: (x1 - x0) / l, v: (y1 - y0) / l, R: 32 }; });
const rise = (d) => { const k = Math.min(1, Math.max(0, d / HUMP_R)); return HUMP_H * k; };
export const humpST = (o, s, t) => rise(Math.min(s - o.s0, o.s1 - s, t - o.t0, o.t1 - t));
// 世界座標 (x, z) 這一點的柏油被墊高多少
export const humpAt = (x, z) => { for (const o of L) { const dx = x - o.x0, dy = -z - o.y0; if (dx * dx + dy * dy > o.R * o.R) continue; const h = humpST(o, o.u * dx + o.v * dy, o.v * dx - o.u * dy); if (h > 0) return h; } return 0; };
