// 地標工具箱：用程式蓋地標建築（法院、方塔、砲台、廟…）時共用的零件。
// 蓋出來的東西都丟進店屋那幾個合併網格（Chunks），所以不會多出繪製次數，材質、光線、髒污也跟街上的店屋一致。
//
// 座標：每個地標有自己的「場地」（Site）。場地的局部座標 F：x 往右（站在正面外頭看）、y 向上、z 往外（朝正面的觀眾）。
// 原點在場地外框（照正面方向擺正的長方形）的中心、地面上。所以正面牆在 z = +D/2，背面 z = −D/2，左 x = −W/2，右 x = +W/2。
// 每一道牆另外有自己的「牆面座標」G（site.walls() 或 rectWalls()）：x 沿著牆往右（從外面看）從 0 到 w、z 往外。
// 四邊形頂點順序一律是從外面看逆時針：左下、右下、右上、左上。
//
// 材質名稱（K(name) 永遠畫、N(name) 只在附近畫，適合小零件）：
//   lwall   乾淨的灰泥牆（地標用：定期粉刷的白牆、線腳、柱子都用它；顏色用頂點色，白牆請用 LIME）
//   plaster 舊灰泥牆（跟老店屋一樣斑駁，故意要舊的地方才用）   trim 舊的平滑灰泥   prop 純色（木頭、鐵件、深色的洞口）
//   parts   零件圖集（百葉、玻璃窗…見 materials.js 的 PARTS）   tile 屋瓦（u 沿屋簷、v 沿斜坡，單位 2.4 公尺）
//   awn     雙面、純色（棚子、薄板）   lsign 地標自己的字和圖（label()、art()）   floor 地磚
//   canopy  半透明的薄板（印度街的採光罩）：不投影子、雙面
//   curtain 玻璃帷幕牆（現代大樓）：會反射天空的玻璃，貼圖是一格一格的窗框——貼圖座標 u 每 1 = 一片玻璃的寬、v 每 1 = 一層樓；
//           顏色用頂點色（深綠玻璃 C('#2f5d5a')、藍玻璃 C('#3a6f9a')、黑玻璃 C('#30363a')…）。curtainUV(x0, x1, y0, y1, 片寬, 層高) 幫你算
//   glass   沒有窗框的整片玻璃／亮面的板子（會反射）
import { Frame } from './shophouse.js';
import { PARTS, partUV } from './materials.js';
import { canvasTexture } from './util.js';
import { flagSet } from './flags.js';
const THREE = window.THREE;

export { Frame, PARTS, partUV };
// 顏色一律照 sRGB 換算。模組最外層的常數是在 main.js 打開色彩管理之前就算好的，用 new THREE.Color 會少換算一次、在城市裡變淡變粉（預覽頁看不出來）
export const C = (h) => { const m = THREE.ColorManagement, l = m && m.legacyMode; if (m) m.legacyMode = false; const c = new THREE.Color(h); if (m) m.legacyMode = l; return c; };
export const shade = (c, k) => ({ r: c.r * k, g: c.g * k, b: c.b * k });
export const WHITE = { r: 1, g: 1, b: 1 };
// 粉刷得很白的牆：灰泥貼圖本身偏灰，頂點色要超過 1 才會在太陽下白得起來。其他顏色的牆也可以用 paint('#f3d9d2') 這樣提亮
export const paint = (hex, k = 1.55) => shade(C(hex), k);
export const LIME = shade({ r: 0.984, g: 0.98, b: 0.957 }, 1.55);
const TAU = Math.PI * 2;

// ---------------------------------------------------------------- 基本面
// 牆面座標 G 上 x0..x1、y0..y1 這一塊牆的「裡面」：朝屋裡的一片，在牆面後面 t 公尺。騎樓盡頭的側牆、騎樓口的樑、柱子背後……從裡面看得到的都要補，不然是透明的
export function inside(B, G, x0, x1, y0, y1, t = 0.12, col = LIME, k = 0.7, m = 3) { G.box(B, x0, x1, y0, y1, -t, 0, col, 'b', m, k / 0.62); }
// 平面多邊形（凸的，扇形切三角）。pts：世界座標 [x, y, z]，從外面看逆時針。k：明暗（一個數，或每個頂點一個）。uv：每個頂點 [u, v]
export function fan(B, pts, col, k = 1, uv = null) {
  // 法線用整圈頂點算（Newell）：有兩個頂點疊在一起（拱頂旁邊那一片）也算得出來，不會變成零、整片發黑
  let nx = 0, ny = 0, nz = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; nx += (p[1] - q[1]) * (p[2] + q[2]); ny += (p[2] - q[2]) * (p[0] + q[0]); nz += (p[0] - q[0]) * (p[1] + q[1]); }
  const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
  const s = B.p.length / 3;
  pts.forEach((p, i) => {
    const m = Array.isArray(k) ? k[i] : k, t = uv ? uv[i] : [0, 0];
    B.p.push(p[0], p[1], p[2]); B.n.push(nx, ny, nz); B.c.push(col.r * m, col.g * m, col.b * m); B.u.push(t[0], t[1]);
  });
  for (let i = 1; i < pts.length - 1; i++) B.i.push(s, s + i, s + i + 1);
}

// 薄板（玻璃棚、布棚、隔牆…）：正反兩面都看得到。反面往背後退 t 公尺，兩片才不會疊在同一個平面上
export function sheet(B, pts, col, k = 1, uv = null, t = 0.03, kb = 0.7) {
  fan(B, pts, col, k, uv);
  const [a, b] = pts, c = pts[pts.length - 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = (Math.hypot(...n) || 1) / t;
  fan(B, pts.map((p) => [p[0] - n[0] / l, p[1] - n[1] / l, p[2] - n[2] / l]).reverse(), col, Array.isArray(k) ? k.map((q) => q * kb).reverse() : k * kb, uv ? uv.slice().reverse() : null);
}

// 長方塊（F 的局部座標）。faces：f 前 b 後 l 左 r 右 t 上 d 下。m：灰泥貼圖一張幾公尺（0 = 不鋪貼圖座標）。k：整塊的明暗
export function box(B, F, x0, x1, y0, y1, z0, z1, col, faces = 'fblrt', m = 3, k = 1) { F.box(B, x0, x1, y0, y1, z0, z1, col, faces, m, k); }

// 牆面上貼一塊（零件圖集的一格、招牌…）。z 是離牆面多遠（往外為正）
export function panel(B, G, x0, x1, y0, y1, z, uv, col = WHITE, k = 1) { G.face(B, x0, x1, y0, y1, z, uv, col, Array.isArray(k) ? k : [k, k, k, k]); }

// ---------------------------------------------------------------- 牆
// 一道牆，可以開洞。在牆面座標 G 裡：x0..x1、y0..y1。
// holes：[{ x0, x1, y0, y1, arch }]，arch = true 時洞的上緣是半圓拱（y1 是拱頂的高度）。洞在 x 方向不能重疊。
// o：{ z = 0 牆面往外多少, depth = 0.25 洞口側壁往裡多深（0 = 不畫側壁）, m = 3 貼圖一張幾公尺, k = 1 牆面明暗, kr = 0.7 側壁明暗, seg = 8 拱切幾段 }
// 洞裡面要放什麼（門板、百葉、玻璃、暗色的背板）自己再用 panel() 貼在 z − depth 的位置。
// back：這道牆的背後走得進去（拱廊、門廊、露天的院子）就要給——在 z − depth 再畫一層朝裡的牆，洞開在同樣的地方，值是它的明暗（true = 0.62）。不給的話，從裡面看出來牆是透明的
export function wall(B, G, x0, x1, y0, y1, holes, col, o = {}) {
  const z = o.z || 0, m = o.m ?? 3, k = o.k ?? 1, kr = o.kr ?? 0.7, dp = o.depth ?? 0.25, seg = o.seg || 8, off = m ? ((G.ax + G.az) % 3 + 3) % 3 : 0;
  const P = (x, y, zz = z) => G.p(x, y, zz), U = (x, y) => (m ? [(x + off) / m, y / m] : [0, 0]);
  const zb = z - dp, kb = o.back === true ? 0.62 : o.back;
  const rect = (xa, xb, ya, yb) => { if (xb - xa > 1e-4 && yb - ya > 1e-4) { fan(B, [P(xa, ya), P(xb, ya), P(xb, yb), P(xa, yb)], col, k, [U(xa, ya), U(xb, ya), U(xb, yb), U(xa, yb)]); if (kb) fan(B, [P(xb, ya, zb), P(xa, ya, zb), P(xa, yb, zb), P(xb, yb, zb)], col, kb, [U(xb, ya), U(xa, ya), U(xa, yb), U(xb, yb)]); } };
  const rev = (pts) => { if (dp) fan(B, pts, col, kr); };
  const hs = (holes || []).filter((h) => h.x1 - h.x0 > 1e-3 && h.y1 - h.y0 > 1e-3).map((h) => ({ ...h, x0: Math.max(x0, h.x0), x1: Math.min(x1, h.x1), y0: Math.max(y0, h.y0), y1: Math.min(y1, h.y1) })).sort((a, b) => a.x0 - b.x0);
  let x = x0;
  for (const h of hs) {
    rect(x, h.x0, y0, y1);
    rect(h.x0, h.x1, y0, h.y0);
    if (h.y0 > y0 + 1e-3) rev([P(h.x0, h.y0), P(h.x1, h.y0), P(h.x1, h.y0, z - dp), P(h.x0, h.y0, z - dp)]); // 窗台
    let sy = h.y1; // 直的側壁到哪個高度
    if (h.arch) {
      const r = (h.x1 - h.x0) / 2, cx = (h.x0 + h.x1) / 2;
      sy = Math.max(h.y0, h.y1 - r);
      const ry = h.y1 - sy; // 洞不夠高時拱會被壓扁
      for (let i = 0; i < seg; i++) {
        const a0 = Math.PI * (1 - i / seg), a1 = Math.PI * (1 - (i + 1) / seg);
        const xa = cx + Math.cos(a0) * r, ya = sy + Math.sin(a0) * ry, xb = cx + Math.cos(a1) * r, yb = sy + Math.sin(a1) * ry;
        fan(B, [P(xa, ya), P(xb, yb), P(xb, h.y1), P(xa, h.y1)], col, k, [U(xa, ya), U(xb, yb), U(xb, h.y1), U(xa, h.y1)]);
        if (kb) fan(B, [P(xb, yb, zb), P(xa, ya, zb), P(xa, h.y1, zb), P(xb, h.y1, zb)], col, kb, [U(xb, yb), U(xa, ya), U(xa, h.y1), U(xb, h.y1)]);
        rev([P(xa, ya, z - dp), P(xb, yb, z - dp), P(xb, yb), P(xa, ya)]);
      }
    } else rev([P(h.x0, h.y1, z - dp), P(h.x1, h.y1, z - dp), P(h.x1, h.y1), P(h.x0, h.y1)]);
    rev([P(h.x0, h.y0), P(h.x0, h.y0, z - dp), P(h.x0, sy, z - dp), P(h.x0, sy)]);
    rev([P(h.x1, h.y0, z - dp), P(h.x1, h.y0), P(h.x1, sy), P(h.x1, sy, z - dp)]);
    rect(h.x0, h.x1, h.y1, y1);
    x = h.x1;
  }
  rect(x, x1, y0, y1);
  return hs;
}
// 一排等寬的洞：回傳 holes（給 wall() 用）。o：{ n 幾個（或 bay 每格大約多寬）, w 洞寬, y0, y1, arch, margin 兩端留多少 }
export function row(x0, x1, o) {
  const mg = o.margin ?? 0, L = x1 - x0 - mg * 2, n = o.n || Math.max(1, Math.round(L / o.bay)), step = L / n, out = [];
  for (let i = 0; i < n; i++) { const cx = x0 + mg + step * (i + 0.5); out.push({ x0: cx - o.w / 2, x1: cx + o.w / 2, y0: o.y0, y1: o.y1, arch: !!o.arch, cx }); }
  return out;
}

// 百葉窗／門：n 扇並排。tint 是顏色（例如深褐、綠）。貼在牆面座標 G 的 z 位置
export function shutters(B, G, x0, x1, y0, y1, z, tint, n = 2, k = 1) {
  const lu = partUV(PARTS.LOUVRE), w = (x1 - x0) / n;
  for (let i = 0; i < n; i++) panel(B, G, x0 + w * i, x0 + w * (i + 1), y0, y1, z, lu, tint, k);
}
// 格子玻璃窗（深色玻璃 + 白框）
export function glazing(B, G, x0, x1, y0, y1, z, tint = WHITE, k = 1) { panel(B, G, x0, x1, y0, y1, z, partUV(PARTS.GLASS), tint, k); }

// ---------------------------------------------------------------- 圓的東西
// 圓柱／圓台／圓錐（r1 = 0）。x, z：F 裡的位置。o：{ seg = 12, a0, a1 只做一段弧（弧度；0 = +x，往 +z 轉）, k0, k1 底／頂的明暗, top, bottom 要不要封口, m 貼圖一張幾公尺, inner 朝裡面（圓筒的內壁） }
export function cyl(B, F, x, z, r0, r1, y0, y1, col, o = {}) {
  const seg = o.seg || 12, a0 = o.a0 ?? 0, a1 = o.a1 ?? TAU, k0 = o.k0 ?? 1, k1 = o.k1 ?? 1, m = o.m ?? 3, s = B.p.length / 3, sl = (r0 - r1) / ((y1 - y0) || 1), rm = (r0 + r1) / 2;
  for (let i = 0; i <= seg; i++) {
    const a = a0 + (a1 - a0) * i / seg, ca = Math.cos(a), sa = Math.sin(a);
    const p0 = F.p(x + ca * r0, y0, z + sa * r0), p1 = F.p(x + ca * r1, y1, z + sa * r1);
    let nx = F.tx * ca + F.nx * sa, nz = F.tz * ca + F.nz * sa, ny = sl; const l = (Math.hypot(nx, ny, nz) || 1) * (o.inner ? -1 : 1); nx /= l; ny /= l; nz /= l;
    const u = m ? -a * rm / m : 0;
    B.p.push(p0[0], p0[1], p0[2], p1[0], p1[1], p1[2]); B.n.push(nx, ny, nz, nx, ny, nz);
    B.c.push(col.r * k0, col.g * k0, col.b * k0, col.r * k1, col.g * k1, col.b * k1); B.u.push(u, m ? y0 / m : 0, u, m ? y1 / m : 0);
  }
  for (let i = 0; i < seg; i++) { const a = s + i * 2; if (o.inner) B.i.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); else B.i.push(a + 2, a, a + 1, a + 2, a + 1, a + 3); }
  const cap = (y, r, up, k) => {
    const pts = []; for (let i = 0; i < seg; i++) { const a = a0 + (a1 - a0) * (up ? seg - i : i) / seg; pts.push(F.p(x + Math.cos(a) * r, y, z + Math.sin(a) * r)); }
    fan(B, pts, col, k);
  };
  if (o.top && r1 > 0) cap(y1, r1, true, k1);
  if (o.bottom && r0 > 0) cap(y0, r0, false, k0 * 0.6);
}
// 旋轉體（圓頂、甕、尖頂上的珠子）：profile 是由下到上的一串 [半徑, 高度]，繞著 (x, z) 轉一圈。法線是平滑的
// o：{ seg = 16, k 明暗（一個數，或 (i 第幾圈) => 數）, m 貼圖一張幾公尺（0 = 不鋪） }
export function lathe(B, F, x, z, profile, col, o = {}) {
  const seg = o.seg || 16, n = profile.length, s = B.p.length / 3, m = o.m ?? 0;
  for (let j = 0; j < n; j++) {
    const [r, y] = profile[j], a = profile[Math.max(0, j - 1)], b = profile[Math.min(n - 1, j + 1)];
    let nr = b[1] - a[1], ny = a[0] - b[0]; const nl = Math.hypot(nr, ny) || 1; nr /= nl; ny /= nl; // 輪廓的法線（往外、往上）
    const k = typeof o.k === 'function' ? o.k(j) : o.k ?? 1;
    for (let i = 0; i <= seg; i++) {
      const t = TAU * i / seg, c = Math.cos(t), sn = Math.sin(t), p = F.p(x + c * r, y, z + sn * r);
      B.p.push(p[0], p[1], p[2]); B.n.push((F.tx * c + F.nx * sn) * nr, ny, (F.tz * c + F.nz * sn) * nr);
      B.c.push(col.r * k, col.g * k, col.b * k); B.u.push(m ? -t * r / m : 0, m ? y / m : 0);
    }
  }
  const w = seg + 1;
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < seg; i++) { const q = s + j * w + i; B.i.push(q + 1, q, q + w, q + 1, q + w, q + w + 1); }
}
// 圓頂：半球略帶洋蔥形（bulge 越大肚子越鼓），頂上收尖。r 半徑、y 底的高度。回傳頂點高度
export function dome(B, F, x, z, r, y, col, o = {}) {
  const n = o.rings || 9, bulge = o.bulge ?? 0.06, tall = o.tall ?? 1.0, prof = [];
  for (let j = 0; j <= n; j++) { const t = j / n * Math.PI / 2; prof.push([r * Math.cos(t) * (1 + bulge * Math.sin(2 * t) * 2), y + r * tall * Math.sin(t)]); }
  prof[n][0] = 0.001;
  lathe(B, F, x, z, prof, col, { seg: o.seg || 18, k: (j) => 0.86 + 0.14 * j / n });
  return y + r * tall;
}
// 一根柱子：圓柱身 + 方的柱礎和柱頭。o：{ r = 0.28, base = 0.25 柱礎高, cap = 0.2 柱頭高, seg = 10, square 方柱, k }
// 回傳柱子在世界座標的位置 [x, z]（要擋人的話丟給 site.post()）
export function column(B, F, x, z, y0, y1, col, o = {}) {
  const r = o.r ?? 0.28, bh = o.base ?? 0.25, ch = o.cap ?? 0.2, e = r * 1.28;
  if (bh) F.box(B, x - e, x + e, y0, y0 + bh, z - e, z + e, col, 'fblrt', 3, 0.92);
  if (ch) F.box(B, x - e, x + e, y1 - ch, y1, z - e, z + e, col, 'fblrd', 3, 0.95);
  if (o.square) F.box(B, x - r, x + r, y0 + bh, y1 - ch, z - r, z + r, col, 'fblr');
  else cyl(B, F, x, z, r, o.taper ? r * 0.86 : r, y0 + bh, y1 - ch, col, { seg: o.seg || 10, k0: 0.9, k1: 1 });
  const p = F.p(x, 0, z);
  return [p[0], p[2]];
}
// 牆面上的圓片（鐘面、圓形飾板）。貼在 G 的 z 位置。uv 給了就整張貼上去
export function disc(B, G, cx, cy, r, z, col, o = {}) {
  const seg = o.seg || 20, pts = [], uv = [];
  for (let i = 0; i < seg; i++) { const a = TAU * i / seg; pts.push(G.p(cx + Math.cos(a) * r, cy + Math.sin(a) * r, z)); if (o.uv) uv.push([o.uv[0] + (o.uv[2] - o.uv[0]) * (0.5 + Math.cos(a) / 2), o.uv[1] + (o.uv[3] - o.uv[1]) * (0.5 + Math.sin(a) / 2)]); }
  fan(B, pts, col, o.k ?? 1, o.uv ? uv : null);
}
// 牆面上的半圓拱形線腳（窗楣上那一道彎的）。cx 中心、y 起拱高度、r 內半徑、t 線腳寬、proj 凸出牆面多少
export function hood(B, G, cx, y, r, t, proj, col, o = {}) {
  const seg = o.seg || 8, a0 = o.a0 ?? 0, a1 = o.a1 ?? Math.PI, P = (a, rr, z) => G.p(cx + Math.cos(a) * rr, y + Math.sin(a) * rr, z);
  for (let i = 0; i < seg; i++) {
    const b0 = a1 - (a1 - a0) * i / seg, b1 = a1 - (a1 - a0) * (i + 1) / seg; // 從左到右
    fan(B, [P(b0, r, proj), P(b1, r, proj), P(b1, r + t, proj), P(b0, r + t, proj)], col, 1);        // 正面
    fan(B, [P(b0, r + t, proj), P(b1, r + t, proj), P(b1, r + t, 0), P(b0, r + t, 0)], col, 0.95);    // 上緣
    fan(B, [P(b0, r, 0), P(b1, r, 0), P(b1, r, proj), P(b0, r, proj)], col, 0.6);                     // 下緣
  }
}

// 兩點之間的一根桿子（世界座標 a → b，可以是斜的；r0、r1 兩端的半徑）。鋼管、樹枝狀的支撐、斜撐用
export function rod(B, a, b, r0, r1, col, o = {}) {
  const seg = o.seg || 5, k = o.k ?? 1, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1, ax = [dx / L, dy / L, dz / L];
  // 跟桿子垂直的兩個方向
  let u = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  let v = [ax[1] * u[2] - ax[2] * u[1], ax[2] * u[0] - ax[0] * u[2], ax[0] * u[1] - ax[1] * u[0]]; const vl = Math.hypot(...v); v = v.map((c) => c / vl);
  u = [v[1] * ax[2] - v[2] * ax[1], v[2] * ax[0] - v[0] * ax[2], v[0] * ax[1] - v[1] * ax[0]];
  const s = B.p.length / 3;
  for (let i = 0; i <= seg; i++) {
    const t = TAU * i / seg, c = Math.cos(t), sn = Math.sin(t), nx = u[0] * c + v[0] * sn, ny = u[1] * c + v[1] * sn, nz = u[2] * c + v[2] * sn;
    B.p.push(a[0] + nx * r0, a[1] + ny * r0, a[2] + nz * r0, b[0] + nx * r1, b[1] + ny * r1, b[2] + nz * r1);
    B.n.push(nx, ny, nz, nx, ny, nz); B.c.push(col.r * k, col.g * k, col.b * k, col.r * k, col.g * k, col.b * k); B.u.push(0, 0, 0, 0);
  }
  for (let i = 0; i < seg; i++) { const q = s + i * 2; B.i.push(q, q + 2, q + 3, q, q + 3, q + 1); }
}

// ---------------------------------------------------------------- 屋頂
export const roofUV = (pts) => { // u 沿第一條邊（屋簷）、v 沿斜坡，單位 2.4 公尺
  const a = pts[0], b = pts[1], ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], L = Math.hypot(ex, ey, ez) || 1;
  return pts.map((p) => { const dx = p[0] - a[0], dy = p[1] - a[1], dz = p[2] - a[2], s = (dx * ex + dy * ey + dz * ez) / L; return [s / 2.4, Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - s * s)) / 2.4]; });
};
// 四坡頂（F 的局部座標，蓋在 x0..x1 × z0..z1 這塊長方形的牆上）。y 牆頂、rise 屋脊比牆頂高多少、over 出簷多少。
// o：{ ridge: 'x' | 'z'（屋脊方向，預設沿長邊）, soffit: 顏色（簷下封板；給了才畫，用 SB 這個容器）, SB, fascia: 顏色（簷口立板）, k }
// 正方形的話就是攢尖頂。回傳屋脊高度
export function hipRoof(B, F, x0, x1, z0, z1, y, rise, over, col, o = {}) {
  const W = x1 - x0, D = z1 - z0, along = o.ridge ? o.ridge === 'x' : W >= D, half = (along ? D : W) / 2, sl = rise / half, ey = y - over * sl, run = half + over;
  const X0 = x0 - over, X1 = x1 + over, Z0 = z0 - over, Z1 = z1 + over, top = y + rise, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, k = o.k ?? 1;
  const P = (x, yy, z) => F.p(x, yy, z), T = (pts, kk = k) => fan(B, pts, col, kk, roofUV(pts));
  if (along) {
    const rl = P(Math.min(X0 + run, xc), top, zc), rr = P(Math.max(X1 - run, xc), top, zc);
    T([P(X0, ey, Z1), P(X1, ey, Z1), rr, rl]); T([P(X1, ey, Z0), P(X0, ey, Z0), rl, rr], k * 0.86);
    T([P(X1, ey, Z1), P(X1, ey, Z0), rr], k * 0.93); T([P(X0, ey, Z0), P(X0, ey, Z1), rl], k * 0.93);
  } else {
    const rf = P(xc, top, Math.max(Z1 - run, zc)), rb = P(xc, top, Math.min(Z0 + run, zc));
    T([P(X1, ey, Z1), P(X1, ey, Z0), rb, rf], k * 0.93); T([P(X0, ey, Z0), P(X0, ey, Z1), rf, rb], k * 0.93);
    T([P(X0, ey, Z1), P(X1, ey, Z1), rf]); T([P(X1, ey, Z0), P(X0, ey, Z0), rb], k * 0.86);
  }
  eaves(o, F, x0, x1, z0, z1, X0, X1, Z0, Z1, ey);
  return top;
}
// 兩坡頂。ridge：'x' 屋脊沿 x（山牆在左右）、'z' 屋脊沿 z（山牆在前後）。山牆的三角形用 o.gable = { B, col } 補（灰泥），不給就不補
export function gableRoof(B, F, x0, x1, z0, z1, y, rise, over, col, o = {}) {
  const along = (o.ridge || ((x1 - x0) >= (z1 - z0) ? 'x' : 'z')) === 'x', half = (along ? z1 - z0 : x1 - x0) / 2, sl = rise / half, ey = y - over * sl;
  const X0 = x0 - over, X1 = x1 + over, Z0 = z0 - over, Z1 = z1 + over, top = y + rise, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, k = o.k ?? 1, g = o.gable;
  const P = (x, yy, z) => F.p(x, yy, z), T = (pts, kk = k) => fan(B, pts, col, kk, roofUV(pts));
  const G3 = (a, b, c) => { if (g) fan(g.B, [a, b, c], g.col, g.k ?? 1, [[0, 0], [1, 0], [0.5, 0.5]]); };
  if (along) {
    T([P(X0, ey, Z1), P(X1, ey, Z1), P(X1, top, zc), P(X0, top, zc)]); T([P(X1, ey, Z0), P(X0, ey, Z0), P(X0, top, zc), P(X1, top, zc)], k * 0.86);
    G3(P(x1, y, z1), P(x1, y, z0), P(x1, top, zc)); G3(P(x0, y, z0), P(x0, y, z1), P(x0, top, zc));
  } else {
    T([P(X1, ey, Z1), P(X1, ey, Z0), P(xc, top, Z0), P(xc, top, Z1)], k * 0.93); T([P(X0, ey, Z0), P(X0, ey, Z1), P(xc, top, Z1), P(xc, top, Z0)], k * 0.93);
    G3(P(x0, y, z1), P(x1, y, z1), P(xc, top, z1)); G3(P(x1, y, z0), P(x0, y, z0), P(xc, top, z0));
  }
  eaves(o, F, x0, x1, z0, z1, X0, X1, Z0, Z1, ey);
  return top;
}
function eaves(o, F, x0, x1, z0, z1, X0, X1, Z0, Z1, ey) {
  const P = (x, yy, z) => F.p(x, yy, z), S = o.SB;
  if (S && o.soffit) { // 簷下封板：從下面抬頭看到的那一圈
    const c = o.soffit, q = (a, b, c2, d) => fan(S, [a, b, c2, d], c, 0.62);
    q(P(x0, ey, z1), P(x1, ey, z1), P(X1, ey, Z1), P(X0, ey, Z1)); q(P(X0, ey, Z0), P(X1, ey, Z0), P(x1, ey, z0), P(x0, ey, z0));
    q(P(x1, ey, z0), P(X1, ey, Z0), P(X1, ey, Z1), P(x1, ey, z1)); q(P(X0, ey, Z0), P(x0, ey, z0), P(x0, ey, z1), P(X0, ey, Z1));
  }
  if (S && o.fascia) { // 簷口立板
    const c = o.fascia, h = 0.16;
    fan(S, [P(X0, ey - h, Z1), P(X1, ey - h, Z1), P(X1, ey, Z1), P(X0, ey, Z1)], c); fan(S, [P(X1, ey - h, Z0), P(X0, ey - h, Z0), P(X0, ey, Z0), P(X1, ey, Z0)], c, 0.7);
    fan(S, [P(X1, ey - h, Z1), P(X1, ey - h, Z0), P(X1, ey, Z0), P(X1, ey, Z1)], c, 0.9); fan(S, [P(X0, ey - h, Z0), P(X0, ey - h, Z1), P(X0, ey, Z1), P(X0, ey, Z0)], c, 0.9);
    const d = 0.05, xa = X0 + d, xb = X1 - d, za = Z0 + d, zb = Z1 - d, y1 = ey - 0.005; // 立板的裡面：站在屋簷底下抬頭看得到
    fan(S, [P(xb, ey - h, zb), P(xa, ey - h, zb), P(xa, y1, zb), P(xb, y1, zb)], c, 0.6); fan(S, [P(xa, ey - h, za), P(xb, ey - h, za), P(xb, y1, za), P(xa, y1, za)], c, 0.6);
    fan(S, [P(xb, ey - h, za), P(xb, ey - h, zb), P(xb, y1, zb), P(xb, y1, za)], c, 0.6); fan(S, [P(xa, ey - h, zb), P(xa, ey - h, za), P(xa, y1, za), P(xa, y1, zb)], c, 0.6);
  }
}
// 圓錐頂（圓塔上的尖頂）。r 簷口半徑、y 簷口高度、rise 尖頂比簷口高多少
export function coneRoof(B, F, x, z, r, y, rise, col, o = {}) {
  const seg = o.seg || 14, tip = F.p(x, y + rise, z);
  for (let i = 0; i < seg; i++) {
    const a0 = TAU * i / seg, a1 = TAU * (i + 1) / seg, pts = [F.p(x + Math.cos(a1) * r, y, z + Math.sin(a1) * r), F.p(x + Math.cos(a0) * r, y, z + Math.sin(a0) * r), tip];
    fan(B, pts, col, 0.86 + 0.14 * Math.max(0, Math.sin((a0 + a1) / 2)), roofUV(pts));
  }
}

// ---------------------------------------------------------------- 小零件
// 城垛：沿著牆頂一塊一塊的垛口。G 牆面座標，x0..x1，y 牆頂。o：{ w = 0.55 垛寬, gap = 0.5 缺口寬, h = 0.55, t = 0.32 厚度, col, z = 0, corner }
// corner = true：這道牆是一圈牆的其中一道（兩端跟鄰牆的城垛在轉角疊在一起）——兩端那兩塊就不畫最外側的面，
// 不然它會跟鄰牆城垛的正面在同一個平面上、明暗又差一點，鏡頭一動就閃。只有一道牆、兩端是露出來的就不要給。
export function crenels(B, G, x0, x1, y, col, o = {}) {
  const w = o.w ?? 0.55, gap = o.gap ?? 0.5, h = o.h ?? 0.55, t = o.t ?? 0.32, z = o.z ?? 0, L = x1 - x0, n = Math.max(2, Math.round((L + gap) / (w + gap))), g = (L - n * w) / (n - 1);
  for (let i = 0; i < n; i++) { const a = x0 + i * (w + g); G.box(B, a, a + w, y, y + h, z - t, z, col, o.corner ? (i === 0 ? 'fbrt' : i === n - 1 ? 'fblt' : 'fblrt') : 'fblrt'); }
}
// 一道橫的線腳（腰線、簷口線）：凸出牆面 proj、高 h。兩端要不要封口用 faces 控制
export function band(B, G, x0, x1, y, h, proj, col, faces = 'ftd', k = 1) { G.box(B, x0, x1, y, y + h, 0, proj, col, faces, 3, k); }
// 階梯（F 的局部座標）：從 z = zTop（最高那階的前緣）往 +z 一階一階降下來。n 階、每階高 rise、深 tread
export function steps(B, F, x0, x1, zTop, yTop, n, rise, tread, col) {
  for (let i = 0; i < n; i++) F.box(B, x0, x1, 0, yTop - rise * i, zTop + tread * i, zTop + tread * (i + 1), col, 'flrt', 3, i % 2 ? 0.96 : 1);
}
// 長方形一圈四道牆的牆面座標：回傳 [{ G, w, side }]，side = front / right / back / left
export function rectWalls(F, x0, x1, z0, z1) {
  const W = x1 - x0, D = z1 - z0, mk = (x, z, tx, tz, nx, nz) => { const p = F.p(x, 0, z); return new Frame(p[0], p[2], F.tx * tx + F.nx * tz, F.tz * tx + F.nz * tz, F.tx * nx + F.nx * nz, F.tz * nx + F.nz * nz); };
  return [
    { side: 'front', w: W, G: mk(x0, z1, 1, 0, 0, 1) }, { side: 'right', w: D, G: mk(x1, z1, 0, -1, 1, 0) },
    { side: 'back', w: W, G: mk(x1, z0, -1, 0, 0, -1) }, { side: 'left', w: D, G: mk(x0, z0, 0, 1, -1, 0) },
  ];
}

// 帷幕牆的貼圖座標：牆面上 x0..x1、y0..y1 這一塊，每片玻璃 pane 公尺寬、每層樓 floor 公尺高
export const curtainUV = (x0, x1, y0, y1, pane = 1.5, floor = 3.6) => [x0 / pane, y0 / floor, x1 / pane, y1 / floor];
// 帷幕牆的貼圖：一片玻璃（上面四分之三是透光的玻璃、底下一條是樓板位置的不透光玻璃），右邊和上面各一條窗框
export function curtainTexture() {
  const t = canvasTexture(128, 256, (g, w, h) => {
    const gl = g.createLinearGradient(0, 0, 0, h); gl.addColorStop(0, '#8e989c'); gl.addColorStop(0.72, '#b4bcbf'); gl.addColorStop(0.73, '#d3d7d6'); gl.addColorStop(1, '#c6cbcb');
    g.fillStyle = gl; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.10)'; g.beginPath(); g.moveTo(0, h * 0.7); g.lineTo(w * 0.55, 0); g.lineTo(w * 0.8, 0); g.lineTo(0, h * 0.95); g.fill(); // 一道斜斜的反光
    g.fillStyle = '#eef0ef'; g.fillRect(w - 5, 0, 5, h); g.fillRect(0, 0, w, 5);
    g.fillStyle = 'rgba(20,28,30,0.35)'; g.fillRect(w - 7, 0, 2, h); g.fillRect(0, 5, w, 2);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

// ---------------------------------------------------------------- 場地
function obb(poly, front) {
  // 外框的方向跟著多邊形最長的那幾條邊走（最小面積的外接長方形），再挑最接近 front 的那一面當正面
  let best = null;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (L < 0.5) continue;
    const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
    let s0 = 1e9, s1 = -1e9, t0 = 1e9, t1 = -1e9;
    for (const p of poly) { const s = p[0] * ux + p[1] * uy, t = -p[0] * uy + p[1] * ux; s0 = Math.min(s0, s); s1 = Math.max(s1, s); t0 = Math.min(t0, t); t1 = Math.max(t1, t); }
    const ar = (s1 - s0) * (t1 - t0);
    if (!best || ar < best.ar) best = { ar, ux, uy };
  }
  let n = [best.ux, best.uy], bd = -2;
  for (const c of [[best.ux, best.uy], [-best.uy, best.ux], [-best.ux, -best.uy], [best.uy, -best.ux]]) { const d = c[0] * front[0] + c[1] * front[1]; if (d > bd) { bd = d; n = c; } }
  return n; // 正面的外法線（資料座標：東, 北）
}
export class Site {
  // b：建築資料；poly：外框（資料座標 [東, 北]）；face：正面朝向的參考——一個方向 [東, 北]，或 { to: [東, 北] } 朝著某個點
  constructor(kit, b, poly, face) {
    const cx = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length;
    let f = face && face.to ? [face.to[0] - cx, face.to[1] - cy] : face || [0, 1]; const fl = Math.hypot(f[0], f[1]) || 1; f = [f[0] / fl, f[1] / fl];
    const n = face && face.exact ? f : obb(poly, f), nx = n[0], nz = -n[1], tx = nz, tz = -nx; // 世界座標：正面法線 (nx, nz)、往右 (tx, tz)
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const p of poly) { const X = p[0] * tx + -p[1] * tz, Z = p[0] * nx + -p[1] * nz; x0 = Math.min(x0, X); x1 = Math.max(x1, X); z0 = Math.min(z0, Z); z1 = Math.max(z1, Z); }
    const ox = (x0 + x1) / 2, oz = (z0 + z1) / 2;
    this.kit = kit; this.b = b; this.poly = poly; this.W = x1 - x0; this.D = z1 - z0;
    this.F = new Frame(tx * ox + nx * oz, tz * ox + nz * oz, tx, tz, nx, nz);
    this.cx = this.F.ax; this.cz = this.F.az;
    // 多邊形在局部座標裡的樣子 [x, z]（給不規則的外框用）
    this.local = poly.map((p) => [p[0] * tx + -p[1] * tz - ox, p[0] * nx + -p[1] * nz - oz]);
  }
  K(name) { return this.kit.core.get(this.cx, this.cz, name); }   // 永遠畫
  N(name) { return this.kit.fine.get(this.cx, this.cz, name); }   // 只在附近畫（小零件）
  walls(x0 = -this.W / 2, x1 = this.W / 2, z0 = -this.D / 2, z1 = this.D / 2) { return rectWalls(this.F, x0, x1, z0, z1); }
  // 從局部座標 (x, z) 開一個子座標：turns = 0 同方向、1 正面朝右（+x）、2 朝後、3 朝左
  sub(x, z, turns = 0) {
    const F = this.F, p = F.p(x, 0, z), c = [1, 0, -1, 0][turns & 3], s = [0, 1, 0, -1][turns & 3];
    // 轉 turns × 90°：新的正面 n' = n·c + t·s，新的右 t' = t·c − n·s
    return new Frame(p[0], p[2], F.tx * c - F.nx * s, F.tz * c - F.nz * s, F.nx * c + F.tx * s, F.nz * c + F.tz * s);
  }
  // ---- 碰撞（局部座標）
  // 一塊實心的長方形：四道牆都擋。y0、y1 給了就只擋那個高度範圍（例如平台上面的牆）
  // （y0、y1 是地標自己的高度；場地被抬高的話（kit.baseY）這裡會一起加上去）
  solid(x0, x1, z0, z1, y0, y1, F = this.F) {
    const c = [F.p(x0, 0, z0), F.p(x1, 0, z0), F.p(x1, 0, z1), F.p(x0, 0, z1)], by = this.kit.baseY || 0;
    for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; this.kit.world.addSeg(a[0], a[2], b[0], b[2], true, y0 === undefined ? y0 : y0 + by, y1 === undefined ? y1 : y1 + by); }
  }
  // 一道牆（兩個局部座標的點）
  seg(xa, za, xb, zb, y0, y1, F = this.F) { const a = F.p(xa, 0, za), b = F.p(xb, 0, zb), by = this.kit.baseY || 0; this.kit.world.addSeg(a[0], a[2], b[0], b[2], true, y0 === undefined ? y0 : y0 + by, y1 === undefined ? y1 : y1 + by); }
  // 一根柱子（圓的）
  post(x, z, r = 0.3, F = this.F) { const p = F.p(x, 0, z); this.kit.world.addCircle(p[0], p[2], r); }
  // 走得進去的迴廊、門廊：地板比路面高 14 公分（跟店屋的五腳基一樣），人可以直接走上去
  floor(x0, x1, z0, z1, F = this.F) {
    const q = [F.p(x0, 0, z0), F.p(x1, 0, z0), F.p(x1, 0, z1), F.p(x0, 0, z1)].map((p) => [p[0], p[2]]);
    if (this.kit.world.addArcade) this.kit.world.addArcade(q, (this.kit.baseY || 0) + 0.14);
  }
  // 整個外框都擋（最省事：整棟不能進去）
  solidPoly(poly = this.poly) { for (let i = 0; i < poly.length; i++) { const a = poly[i], b = poly[(i + 1) % poly.length]; this.kit.world.addSeg(a[0], -a[1], b[0], -b[1], true); } }
}

// ---------------------------------------------------------------- 工具箱本體
export function createKit(world, env) {
  const cells = []; // 地標自己的字和圖：先排位置，最後一次畫成一張圖集
  const AW = 4096, AH = env.atlasH || 4096, AK = env.atlasK || 1, shelves = []; let top = 0, full = false; // 一層一層的架子：每一格放進「高度最接近、右邊還有空位」的那一層，沒有才開新的一層
  // 要一塊 w × h 像素的格子，draw(g, w, h) 到時候會被呼叫來畫。回傳貼圖座標 [u0, v0, u1, v1]
  function art(w, h, draw) {
    w = Math.ceil(w * AK); h = Math.ceil(h * AK);
    let s = null;
    for (const q of shelves) if (q.h >= h && q.h * 0.6 <= h && q.x + w + 2 <= q.e && (!s || q.h < s.h)) s = q;
    if (!s && top + h + 2 <= AH) { s = { x: 0, y: top, h, e: AW, main: 1 }; shelves.push(s); top += h + 2; }
    if (!s) for (const q of shelves) if (q.h >= h && q.x + w + 2 <= q.e && (!s || q.h < s.h)) s = q;
    if (!s) { if (!full) console.warn('地標圖集放不下了（js/lmkit.js 的 AW × AH 要加大）'); full = true; return [0, 0, 0.01, 0.01]; }
    const x = s.x + 1, y = s.y + 1; if (s.h - h > 14) shelves.push({ x: s.x, y: s.y + h + 2, h: s.h - h - 2, e: s.x + w + 2 }); s.x += w + 2;      // 這一格比架子矮：底下剩的再當一小格架子用（第 51 版）
    cells.push({ x, y, w, h, draw });
    return [(x + 0.5) / AW, 1 - (y + h - 0.5) / AH, (x + w - 0.5) / AW, 1 - (y + 0.5) / AH];
  }
  // 一塊有字的牌子。o：{ w 寬（公尺）, h 高（公尺）, bg, fg, sub 第二行小字, font: 'sans' | 'serif' | 'cjk', px = 每公尺幾個像素（預設 90）, border, weight }
  function label(text, o = {}) {
    const px = o.px || 90, w = Math.max(16, (o.w || 3) * px), h = Math.max(12, (o.h || 0.6) * px);
    const fonts = { sans: '"Barlow Condensed", "Arial Narrow", "Roboto Condensed", sans-serif', serif: 'Georgia, "Times New Roman", "Noto Serif", serif', cjk: '"Noto Serif TC", "Songti TC", "PMingLiU", "Noto Serif CJK TC", "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", serif' };
    return art(w, h, (g, W, H) => {
      g.fillStyle = o.bg || '#f4f1e8'; g.fillRect(0, 0, W, H);
      if (o.border) { g.strokeStyle = o.border; g.lineWidth = Math.max(2, H * 0.05); g.strokeRect(g.lineWidth, g.lineWidth, W - g.lineWidth * 2, H - g.lineWidth * 2); }
      g.fillStyle = o.fg || '#2b2b2b'; g.textAlign = 'center'; g.textBaseline = 'middle';
      const font = fonts[o.font || 'sans'], line = (t, y, size, wt) => { let s = size; for (; s > 6; s -= 1) { g.font = `${wt} ${s}px ${font}`; if (g.measureText(t).width <= W * 0.9) break; } g.fillText(t, W / 2, y); };
      if (o.sub) { line(text, H * 0.4, H * 0.5, o.weight || 700); line(o.sub, H * 0.78, H * 0.22, 500); } else line(text, H * 0.53, H * 0.66, o.weight || 700);
    });
  }
  // 圖集分條畫（背景工人一條一條畫、一條一條傳上顯示卡）：g 是只有那一條那麼高的畫布，y0、y1 是圖集裡的第幾列到第幾列
  function drawAtlas(g, y0, y1) {
    g.save(); g.translate(0, -y0); g.fillStyle = '#888'; g.fillRect(0, y0, AW, y1 - y0);
    for (const c of cells) if (c.y < y1 && c.y + c.h > y0) { g.save(); g.translate(c.x, c.y); g.beginPath(); g.rect(0, 0, c.w, c.h); g.clip(); c.draw(g, c.w, c.h); g.restore(); }
    g.restore();
  }
  drawAtlas.size = [AW, AH];
  drawAtlas.cuts = (min) => { const o = [0]; for (const q of shelves) if (q.main && q.y - o[o.length - 1] >= min) o.push(q.y); o.push(Math.min(AH, top + 256)); return o; };   // 從哪裡切條：架子跟架子中間（一塊牌子不會切成兩半）；用不到的下半截不畫
  const makeAtlas = () => canvasTexture(AW, AH, (g) => drawAtlas(g, 0, AH));
  const kit = { world, core: env.core, fine: env.fine, art, label, makeAtlas, drawAtlas, site: (b, poly, face) => new Site(kit, b, poly, face), atlasUse: () => ({ cells: cells.length, rows: top, of: AH, full }) };
  kit.flags = flagSet(kit, rod, C);   // 會垂、會飄的旗子：kit.flags.add({...})，用法見 js/flags.js 開頭
  return kit;
}
