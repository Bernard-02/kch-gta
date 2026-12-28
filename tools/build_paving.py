#!/usr/bin/env python3
"""人行道的鋪面（第 30 版）：python3 -I tools/build_paving.py js/data/kuching.json [檢查圖.png]
使用者 2026-12-28：「有的時候紅磚跟白磚會mix在一起，但不是這樣的」。以前是每條路兩邊各貼一條 2.3 公尺寬的紅磚，剩下的都是米白色大地磚——
紅磚的邊斜斜切過一片白地磚，轉角剩一塊三角形，很亂。照街景：古晉市區的人行道從路緣石到房子牆腳都是同一種紅磚；房子後面、停車的地方是水泥或柏油；
安全島是草。這裡把地面切成幾塊，**一塊只有一種鋪面**：
  brick  人行道：路緣石到房子之間整片紅磚（房子離路太遠就只鋪靠路的那一條，後面是水泥）
  green  安全島（寬 1.6 公尺以上）：草
  cement 窄的分隔島
剩下的地面＝底層（world.js 的 yard：舊水泥地）。磚的方向：每一塊跟著旁邊最長的那條路。
輸出 D.pave = {brick: {v, i, a}, green: {v, i}, cement: {v, i}}（三角形；a = 每個頂點那一塊的磚的角度）。在 build_roads.py、build_decks.py 之後跑。"""
import json, math, sys
from shapely.geometry import Polygon, LineString, MultiLineString, Point, box
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles
K = sys.argv[1]; D = json.load(open(K))
un = lambda f: list(zip(f[0::2], f[1::2]))   # noqa: E731
polys = lambda g: [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and not q.is_empty]   # noqa: E731
FAR = 950
BRICK_ISLES = [(350.5, -205.3)]             # 整塊鋪紅磚的安全島（貓家族雕像那一塊，使用者的街景）
BAND, FILL, REACH = 3.0, 3.4, 9.0          # 靠路那一條至少多寬；離房子剩不到 2×FILL 就整片鋪滿；最遠鋪到離路多遠

def tri_union(s):
    V, I = un(s['v']), s['i']; T = [Polygon([V[I[k]], V[I[k + 1]], V[I[k + 2]]]) for k in range(0, len(I), 3)]
    return unary_union([t.buffer(0.012, join_style='mitre') for t in T if t.area > 1e-6])
road = tri_union(D['surf']); lots = tri_union(D['lotSurf']) if D.get('lotSurf') else Polygon(); drive = unary_union([road, lots])
bld = unary_union([Polygon(un(b['p'])).buffer(0) for b in D['buildings']])
def ring(p): q = Polygon(un(p['p']), [un(h) for h in p.get('h', [])]); return q if q.is_valid else q.buffer(0)
parks = unary_union([ring(p) for p in D['parks']]); mall = unary_union([Polygon(un(p['p'])).buffer(0) for p in D['plazas'] if p['n'] != 'Abell'])
decks = unary_union([Polygon(un(d['p'] if isinstance(d, dict) else d)).buffer(0) for d in D.get('decks', [])])
kerbs = [LineString(un(k['p'] if isinstance(k, dict) else k)) for k in D['kerbs']]; KL = unary_union(kerbs)
hx, hy = D['hx'] + 22, D['hy'] + 22; view = box(-hx, -hy, hx, hy)
out = {'brick': [], 'green': [], 'cement': []}; stat = []
for name, line, sgn in (('south', D['south'], -1), ('north', D['north'], 1)):
    P = un(line); land = Polygon(P + [(P[-1][0], sgn * FAR), (P[0][0], sgn * FAR)]).buffer(0).intersection(view)
    free = land.difference(unary_union([drive, decks]))
    # ---- 安全島：四周都是馬路、上面沒有房子的地。窄的水泥、一般的全部種草、很寬的（路和便道中間那種）靠大路那一邊留一條紅磚人行道、裡面種草
    isles = [g for g in polys(free) if g.area < 7000 and not g.touches(land.exterior) and g.boundary.distance(land.exterior) > 0.5 and g.intersection(bld).area < 1]
    for g in isles:
        g2 = g.difference(unary_union([parks, mall])); brick = name == 'south' and any(Point(x, y).within(g) for x, y in BRICK_ISLES)
        side = Polygon() if name == 'north' or g.buffer(-4.5).is_empty else KL.buffer(2.4, cap_style='flat').intersection(g2).buffer(-0.2).buffer(0.2)
        for q in polys(g2.difference(side.buffer(0.01))):
            if q.area < 0.4: continue
            out['brick' if brick else 'cement' if q.buffer(-0.8).is_empty else 'green'].append(q)
        out['brick'] += [q for q in polys(side) if q.area > 8]
    rest = free.difference(unary_union(isles)) if isles else free
    if name == 'north': continue        # 北岸（甘榜、總督府、州議會）：路邊是草，沒有人行道
    # ---- 人行道
    near = KL.buffer(BAND, cap_style='flat', join_style='round')
    solid = unary_union([bld, drive])
    band = near.intersection(rest).difference(bld)
    filled = unary_union([band, solid]).buffer(FILL, join_style='mitre').buffer(-FILL, join_style='mitre')       # 房子跟人行道之間的窄縫填滿
    walk = unary_union([band, filled.intersection(KL.buffer(REACH)).intersection(rest)]).difference(unary_union([solid, parks, mall])).buffer(0)
    walk = walk.buffer(-0.25).buffer(0.25).intersection(rest)        # 去掉毛邊
    yard = rest.difference(unary_union([solid, parks, mall, walk]))
    # 剩下的零碎：窄的、小的併進人行道；人行道裡孤伶伶的小塊還給後院
    add = [q for q in polys(yard) if q.distance(walk) < 0.05 and (q.buffer(-1.3).is_empty or q.area < 30)]
    walk = unary_union([walk] + [q.buffer(0.03) for q in add]).intersection(rest).difference(unary_union([solid, parks, mall]))
    # 邊緣拉直：跟後院的交界線簡化
    keep = []
    for q in polys(walk):
        if q.area < 14 or q.buffer(-0.45).is_empty: continue
        keep.append(q.simplify(0.04))
    stat.append(f'{name}: 安全島 {len(isles)}、人行道 {len(keep)} 塊 {sum(q.area for q in keep):.0f} m²、併掉零碎 {len(add)}')
    out['brick'] += keep
# ---- 步道：只有穿過草地的那幾段鋪磚（穿過廣場、停車場、後院的不另外畫一條，不然又是一條紅的切過灰的）
N = un(D['north']); nland = Polygon(N + [(N[-1][0], FAR), (N[0][0], FAR)]).buffer(0).intersection(view)
grass = unary_union([parks, nland]).difference(unary_union([drive, bld, decks, mall])); done = unary_union(out['brick']); paths = []
for r in D['peds']:
    if r.get('a') or r.get('s') or r['t'] == 'pedestrian': continue
    g = LineString(un(r['p'])).buffer(r['w'] / 2, cap_style='flat', join_style='round').intersection(grass).difference(done)
    for q in polys(g):
        if q.area > 3: paths.append(q.simplify(0.03)); done = unary_union([done, q])
out['brick'] += paths
def tri(gs, ang=False):
    v, idx, a = [], [], []
    for g in gs:
        th = 0
        if ang:      # 磚的方向：這一塊邊上的路緣石，照長度加權（四分之一圈一樣看）
            sx = sy = 0; c = KL.intersection(g.buffer(1.2))
            for l in (c.geoms if hasattr(c, 'geoms') else [c]):
                if l.geom_type != 'LineString': continue
                q = list(l.coords)
                for (x0, y0), (x1, y1) in zip(q, q[1:]): L = math.hypot(x1 - x0, y1 - y0); t = 2 * math.atan2(y1 - y0, x1 - x0); sx += L * math.cos(t); sy += L * math.sin(t)
            th = round(math.atan2(sy, sx) / 2, 3)
        ids = {}
        for t in polys(constrained_delaunay_triangles(g)):
            k = []
            for x, y in list(t.exterior.coords)[:3]:
                key = (round(x, 2), round(y, 2))
                if key not in ids: ids[key] = len(v) // 2; v += key; a.append(th)
                k.append(ids[key])
            if len(set(k)) == 3: idx += k
    return {'v': v, 'i': idx, **({'a': a} if ang else {})}
D['pave'] = {'brick': tri(out['brick'], True), 'green': tri(out['green']), 'cement': tri(out['cement'])}
json.dump(D, open(K, 'w'), ensure_ascii=False, separators=(',', ':'))
print('鋪面：' + '；'.join(stat) + '；三角形 ' + '、'.join(f'{k} {len(q["i"]) // 3}' for k, q in D['pave'].items()))
if len(sys.argv) > 2:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    from matplotlib.patches import PathPatch; from matplotlib.path import Path
    fig, ax = plt.subplots(figsize=(30, 16)); ax.set_facecolor('#b9b4aa')
    def dr(g, c, z):
        for q in polys(g):
            vs, cs = [], []
            for r in [q.exterior] + list(q.interiors): p = list(r.coords); vs += p; cs += [Path.MOVETO] + [Path.LINETO] * (len(p) - 2) + [Path.CLOSEPOLY]
            ax.add_patch(PathPatch(Path(vs, cs), fc=c, ec='none', zorder=z))
    dr(drive, '#555', 1); dr(bld, '#e8d8b8', 2); dr(parks, '#7fae5f', 2)
    for g in out['brick']: dr(g, '#c4674a', 3)
    for g in out['green']: dr(g, '#5f9a3f', 3)
    for g in out['cement']: dr(g, '#eee', 3)
    ax.set_xlim(-785, 785); ax.set_ylim(-410, 410); ax.set_aspect('equal'); plt.tight_layout(); plt.savefig(sys.argv[2], dpi=75)
