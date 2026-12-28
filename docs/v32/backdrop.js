// 圍籬外面的城市（第 25 版）：玩家走不到，只是背景——不然從高的地方、或越過圍籬看出去是一大片空地，像世界的盡頭。
// 地圖檔只有玩的那一塊，外面沒有資料，所以這裡是照古晉的樣子隨機排的（不是真的街道）：一排排兩到四層的店屋、零星的大樓，中間夾著樹。
// 全部用最便宜的做法：牆是圖集的一格一格（world.addWalls）、屋頂是 world.addRoof，跟其他建築合併在同一個網格，不多一次繪製。
// 做三件事：lands() 圍籬外的地面（蓋在鋪面上面半公尺，草地和街區）、build() 房子、trees() 樹（接在地圖的樹後面一起種）。
import { CELL } from './facade.js';

const mix = (n) => { let h = (n | 0) + 0x9e3779b9; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; };
const LIFT = 0.55;          // 比地圖的鋪面高多少：遠看才不會跟底下那一層搶（圍籬兩公尺多高，走在路上看不到這一階）
const STEP_X = 96, STEP_Y = 58, ROT = 0.14;   // 街區的大小、街道的方向（跟浮羅岸那一帶差不多）

// 用一條垂直或水平的線切多邊形（留下 keep(p) 為真的那一側）
function clip(poly, axis, v, sign) {
  const out = [], d = (p) => (p[axis] - v) * sign;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], da = d(a), db = d(b);
    if (da >= 0) out.push(a);
    if ((da >= 0) !== (db >= 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
  }
  return out;
}

// HX HY：玩的範圍；south / north：兩岸的外框（資料座標，一直到 FAR）；boxes：地圖上的建築（{x0,x1,y0,y1}）；inPoly
export function planBackdrop({ HX, HY, south, north, boxes, inPoly, clear = [] }) {
  const free = (x, y) => !clear.some((r) => x > r[0] && x < r[1] && y > r[2] && y < r[3]);
  const M = 16, blocks = [], trees = [], c = Math.cos(ROT), s = Math.sin(ROT);
  const at = (u, v) => [u * c - v * s, u * s + v * c];
  const outside = (x, y, m = M) => Math.abs(x) > HX + m || Math.abs(y) > HY + m;
  const hitsBox = (x, y, r) => boxes.some((q) => x > q.x0 - r && x < q.x1 + r && y > q.y0 - r && y < q.y1 + r);
  const inShore = (x, y, poly, m) => inPoly(poly, x, y) && inPoly(poly, x + m, y) && inPoly(poly, x - m, y) && inPoly(poly, x, y + m) && inPoly(poly, x, y - m);
  for (let i = -16; i <= 16; i++) for (let j = -18; j <= 4; j++) {
    const [x, y] = at(i * STEP_X, j * STEP_Y), h = mix(i * 73 + j * 179 + 5), r = Math.hypot(Math.max(0, Math.abs(x) - HX), Math.max(0, Math.abs(y) - HY));
    if (r > 460 || Math.abs(y) > 900) continue;
    const W = STEP_X - 14, H = STEP_Y - 12, cor = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const q = at(i * STEP_X + a * W / 2, j * STEP_Y + b * H / 2); return q; });
    if (!cor.every((q) => free(q[0], q[1]) && outside(q[0], q[1]) && inShore(q[0], q[1], south, 16))) continue;
    if (cor.concat([[x, y]]).some((q) => hitsBox(q[0], q[1], 9)) || boxes.some((q) => { const mx = (q.x0 + q.x1) / 2, my = (q.y0 + q.y1) / 2, u = (mx - x) * c + (my - y) * s, v = -(mx - x) * s + (my - y) * c; return Math.abs(u) < W / 2 + 9 && Math.abs(v) < H / 2 + 9; })) continue;
    const k = h % 100, south2 = y < -HY;                       // 南邊是小山坡、墓園，樹比較多；東西兩邊是街
    const kind = k < (south2 ? 42 : 22) ? 'green' : k < (south2 ? 52 : 33) ? 'tower' : 'rows';
    blocks.push({ i, j, x, y, h, kind, W, H, cor });
  }
  // 第二輪：緊貼圍籬那一圈大街區放不下的空檔，補一小排一小排的店屋（走在路上越過圍籬看到的就是這一圈）
  const small = [], sx = 44, sy = 27, near = (q, u, v, w, d) => Math.abs(u) < w && Math.abs(v) < d;
  for (let i = -30; i <= 30; i++) for (let j = -32; j <= 10; j++) {
    const [x, y] = at(i * sx + 11, j * sy + 7), h = mix(i * 131 + j * 977 + 3), r = Math.hypot(Math.max(0, Math.abs(x) - HX), Math.max(0, Math.abs(y) - HY));
    if (r > 190 || h % 100 < (y < -HY ? 34 : 16)) continue;
    const W = 38, H = 14.5, cor = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => at(i * sx + 11 + a * W / 2, j * sy + 7 + b * H / 2));
    if (!cor.every((q) => free(q[0], q[1]) && outside(q[0], q[1], 9) && inShore(q[0], q[1], south, 14))) continue;
    if (cor.concat([[x, y]]).some((q) => hitsBox(q[0], q[1], 7)) || boxes.some((q) => { const dx = (q.x0 + q.x1) / 2 - x, dy = (q.y0 + q.y1) / 2 - y; return near(q, dx * c + dy * s, -dx * s + dy * c, W / 2 + 7, H / 2 + 7); })) continue;
    if (blocks.some((b) => b.kind !== 'green' && near(b, (b.x - x) * c + (b.y - y) * s, -(b.x - x) * s + (b.y - y) * c, (b.W + W) / 2 + 5, (b.H + H) / 2 + 6))) continue;
    small.push({ x, y, h, u: i * sx + 11, v: j * sy + 7, W, H, cor });
  }
  // 樹：綠地那幾格密一點，街區邊上零星幾棵；北岸圍籬外面一片林子
  const tree = (x, y, h) => { if (free(x, y) && outside(x, y, 6) && !hitsBox(x, y, 5) && !small.some((b) => near(b, (b.x - x) * c + (b.y - y) * s, -(b.x - x) * s + (b.y - y) * c, b.W / 2 + 3, b.H / 2 + 3))) trees.push([+x.toFixed(1), +y.toFixed(1), h % 5 ? 1 : 2, 0.9 + ((h >>> 5) % 40) / 100]); };
  for (const b of blocks) {
    const n = b.kind === 'green' ? 9 : 3;
    for (let k = 0; k < n; k++) {
      const h = mix(b.h + k * 991), u = ((h % 1000) / 1000 - 0.5) * b.W, v = b.kind === 'green' ? (((h >>> 10) % 1000) / 1000 - 0.5) * b.H : (h & 4 ? 1 : -1) * (b.H / 2 + 3);
      const [x, y] = at(b.i * STEP_X + u, b.j * STEP_Y + v);
      tree(x, y, h);
    }
  }
  const nT = trees.length + 460;
  for (let k = 0; k < 1400 && trees.length < nT; k++) {
    const h = mix(k * 37 + 11), x = ((h % 2000) / 1000 - 1) * 1000, y = HY + 8 + ((mix(h) % 1000) / 1000) ** 1.4 * 330, yy = k % 3 ? y : 150 + (mix(h + 3) % 420), xx = k % 3 ? x : (h & 1 ? 1 : -1) * (HX + 8 + (mix(h + 9) % 230));
    if (inShore(xx, yy, north, 9)) tree(xx, yy, h);
  }
  return { blocks, small, trees, at };
}

export function buildBackdrop(plan, k) {
  const { Batch, COL, addWalls, addRoof, roofB, TR, south, HX, HY, siteOf, setSite, lift, tileB, inset } = k;
  // ---- 地面：草地蓋住圍籬外的鋪面，有房子的那幾格再墊一塊灰的街面
  const green = new Batch(), street = new Batch(), M = 14, G = COL('#dfe8cc'), S = COL('#c9c6bd');
  const parts = [clip(south, 0, -(HX + M), -1), clip(south, 0, HX + M, 1), clip(clip(clip(south, 0, -(HX + M), 1), 0, HX + M, -1), 1, -(HY + M), -1)];
  for (const p of parts) if (p.length > 2) green.flat(p, LIFT, 9, G);
  for (const b of plan.blocks) if (b.kind !== 'green') street.flat([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => plan.at(b.i * STEP_X + a * (STEP_X / 2 + 0.5), b.j * STEP_Y + c * (STEP_Y / 2 + 0.5))), LIFT + 0.35, 6, S);
  for (const b of plan.small) street.flat([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => plan.at(b.u + a * (b.W / 2 + 3.2), b.v + c * (b.H / 2 + 6))), LIFT + 0.35 + (b.h % 5) * 0.04, 6, S);
  for (const B of [green, street]) if (B.i.length) TR.drape(B);
  // ---- 房子
  const wall = k.wallCols, roofs = k.roofCols;
  const rect = (b, u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => plan.at(b.i * STEP_X + u, b.j * STEP_Y + v));
  const SU = [CELL.SU1, CELL.SU2, CELL.SU3, CELL.SU4];
  let n = 0;
  const put = (poly, seed, f) => { const st = siteOf(poly); setSite(st); lift.begin(); lift.touch(roofB); lift.touch(tileB); f(seed); lift.end(st.ref); n++; };
  for (const b of plan.blocks) {
    if (b.kind === 'green') continue;
    if (b.kind === 'tower') {
      const w = 26 + b.h % 16, d = 18 + (b.h >>> 4) % 10, ox = ((b.h >>> 9) % 30) - 15, lv = 5 + (b.h >>> 14) % 9, poly = rect(b, ox - w / 2, ox + w / 2, -d / 2, d / 2), hotel = (b.h >>> 18) & 1, tint = k.modernCols[(b.h >>> 20) % k.modernCols.length];
      put(poly, b.h, (seed) => {
        const fl = [{ h: 5, cell: () => CELL.MG }]; for (let q = 1; q < lv; q++) fl.push({ h: 3.6, cell: () => (hotel ? CELL.MF2 : CELL.MF1) }); fl.push({ h: 1.2, cell: () => CELL.MTOP });
        addWalls(poly, { seed: seed % 9999, bayW: 8, floors: fl, tint: () => tint });
        roofB.flat(poly, 5 + (lv - 1) * 3.6 + 1.2, 1, COL('#8e9296'));
      });
      continue;
    }
    // 兩排背對背的店屋；一排切成兩三段，高低、顏色不一樣
    for (const side of [-1, 1]) {
      const D = 15, v0 = side < 0 ? -b.H / 2 : b.H / 2 - D, parts2 = 2 + ((b.h >>> (side < 0 ? 3 : 6)) & 1);
      for (let q = 0; q < parts2; q++) {
        const h = mix(b.h + side * 17 + q * 71), u0 = -b.W / 2 + b.W * q / parts2, u1 = u0 + b.W / parts2, lv = 2 + (h % 7 < 4 ? 0 : h % 7 < 6 ? 1 : 2), poly = rect(b, u0, u1, v0, v0 + D), H = 3.9 + (lv - 1) * 3.4;
        put(poly, h, (seed) => {
          const fl = [{ h: 3.9, cell: () => CELL.SBK }]; for (let e = 1; e < lv; e++) fl.push({ h: 3.4, cell: (id) => SU[mix(id * 3 + e) % 4] });
          addWalls(poly, { seed: seed % 99999, bayW: 5.4, floors: fl, tint: (id) => wall[mix(id >> 1) % wall.length] });
          addRoof(poly, H, { inset: 5, rise: 2.4, overhang: 0.7, tile: true, color: roofs[h % roofs.length], topColor: COL('#a07a68') });
        });
      }
    }
  }
  for (const b of plan.small) {
    const lv = 2 + (b.h % 7 < 3 ? 0 : b.h % 7 < 6 ? 1 : 2), poly = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, c]) => plan.at(b.u + a * b.W / 2, b.v + c * b.H / 2)), H = 3.9 + (lv - 1) * 3.4;
    put(poly, b.h, (seed) => {
      const fl = [{ h: 3.9, cell: () => CELL.SBK }]; for (let e = 1; e < lv; e++) fl.push({ h: 3.4, cell: (id) => SU[mix(id * 3 + e) % 4] });
      addWalls(poly, { seed: seed % 99999, bayW: 5.4, floors: fl, tint: (id) => wall[mix(id >> 1) % wall.length] });
      addRoof(poly, H, { inset: 5, rise: 2.4, overhang: 0.7, tile: true, color: roofs[(b.h >>> 4) % roofs.length], topColor: COL('#a07a68') });
    });
  }
  return { green, street, count: n };
}
