import { C, fan } from '../lmkit.js';
import { T, Y, BED, WALL, BURNER_S, BURNER_N, CENSER_BRONZE, CENSER_STEEL, FR } from './tpk_plan.js';
export default function build(site, kit) {  // 暫時的方塊（對位置用），負責的 agent 會整個換掉
  const P = site.K('prop'), F = T, brick = C('#a3262a'), blue = C('#3f74b5'), st = C('#b4b3ac');
  const strip = (l, y0, y1, c) => { for (let i = 0; i < l.length - 1; i++) { const a = l[i], b = l[i + 1]; { const q = [F.p(b[0], y0, b[1]), F.p(a[0], y0, a[1]), F.p(a[0], y1, a[1]), F.p(b[0], y1, b[1])]; fan(P, q, c); fan(P, q.slice().reverse(), c); }; } };
  strip(BED, 0, Y.bed, brick); strip(WALL, Y.mural0, Y.mural1, blue); strip(WALL, Y.mural1, Y.railTop, st);
  for (const [p, r, h] of [[BURNER_S, 1.3, 8.4], [BURNER_N, 1.1, 7.4], [CENSER_BRONZE, 0.6, 6.9], [CENSER_STEEL, 0.8, 5.9]]) F.box(P, p[0] - r, p[0] + r, 0, h, p[1] - r, p[1] + r, brick);
  const a = FR(8.5, -10), b = FR(15.3, 7.5); F.box(P, Math.min(a[0], b[0]), Math.max(a[0], b[0]), 0, Y.front, a[1], b[1], C('#c97b4e'));
  const c = FR(-4.1, -7.6), d = FR(8.5, 6.2); F.box(P, Math.min(c[0], d[0]), Math.max(c[0], d[0]), 0, Y.hall, c[1], d[1], C('#c97b4e'));
}
