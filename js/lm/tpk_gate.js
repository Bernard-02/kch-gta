import { C, fan } from '../lmkit.js';
import { T, GATE, CHARITY } from './tpk_plan.js';
export default function build(site, kit) {  // 暫時的方塊
  const P = site.K('prop'), F = T, pr = (l, y0, y1, c) => { for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; { const q = [F.p(b[0], y0, b[1]), F.p(a[0], y0, a[1]), F.p(a[0], y1, a[1]), F.p(b[0], y1, b[1])]; fan(P, q, c); fan(P, q.slice().reverse(), c); }; } };
  pr(GATE, 0, 4.3, C('#b01e24')); pr(CHARITY, 0, 3.1, C('#b5483c'));
}
