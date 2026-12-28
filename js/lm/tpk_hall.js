import { C, fan } from '../lmkit.js';
import { T, Y, HALL, STAGE, SHED } from './tpk_plan.js';
export default function build(site, kit) {  // 暫時的方塊
  const P = site.K('prop'), F = T, pr = (l, y0, y1, c) => { for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; for (const s of [0, 1]) { const q = [F.p(b[s ? 0 : 0], y0, b[1]), F.p(a[0], y0, a[1]), F.p(a[0], y1, a[1]), F.p(b[0], y1, b[1])]; fan(P, q, c); fan(P, q.slice().reverse(), c); }; } };
  F.box(P, -4.5, 4.5, Y.hall, 7.9, -4.1, 4.1, C('#a8242b')); F.box(P, -4.5, 4.5, 7.9, 10.3, -0.3, 0.3, C('#2e6b52'));
  F.box(P, -3.7, 3.7, 7.7, 8.1, 4.2, 9.0, C('#2e6b52')); F.box(P, -2.75, 2.75, 8.1, 9.4, 6.4, 6.8, C('#2e6b52'));
  for (const x of [-2.4, 2.4]) for (const z of [5.2, 7.4]) F.box(P, x - 0.25, x + 0.25, Y.hall, 7.7, z - 0.25, z + 0.25, C('#8e908e'));
  pr(STAGE, 0, 8.0, C('#8a5a50')); pr(SHED, 0, 8.3, C('#5a2a2a'));
}
