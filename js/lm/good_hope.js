// 佔位：先放四面素牆和平屋頂，造型另外做
import { LIME, wall, fan, Frame } from '../lmkit.js';
export default function build(site) {
  const P = site.K('lwall'), q = site.poly, H = 7;
  for (let i = 0; i < q.length; i++) { const a = q[i], b = q[(i + 1) % q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, tz = -(b[1] - a[1]) / L, G = new Frame(a[0], -a[1], tx, tz, -tz, tx); wall(P, G, 0, L, -0.5, H, [], LIME); site.seg && 0; }
  fan(P, q.map(([x, y]) => [x, H, -y]), LIME);
}
