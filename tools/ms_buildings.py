"""微軟公開的房屋外框（GlobalMLBuildingFootprints，2026-02-03，CDLA Permissive 2.0）→ 我們的座標（第 54 版）。
tools/data/ms_buildings.json.gz：[[x0, y0, x1, y1, …], …]（公尺，東、北），只留地圖和外圍 700 公尺。原始檔：quadkey 132233302 的 Malaysia、Indonesia、Asia 三包。
跟地圖檔（OSM）的房子對過：東西差 0.15 公尺、南北差 1.1 公尺（往北移回來）。沒有高度，樓層照大小和地段推。"""
import gzip, json, math, os, random
from shapely.affinity import translate
from shapely.geometry import LineString, Polygon, box
from shapely.ops import split, unary_union
from shapely.strtree import STRtree
FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'ms_buildings.json.gz')

def raw(): return [translate(Polygon(list(zip(f[::2], f[1::2]))).buffer(0), .15, 1.1) for f in json.load(gzip.open(FILE, 'rt'))]
def polys(g): return [] if g.is_empty else [g] if g.geom_type == 'Polygon' else [q for q in getattr(g, 'geoms', []) for q in polys(q)]
def obb(g): return g.minimum_rotated_rectangle
def rects(g, depth=0):
    """不方正的外框拆成幾個長方形（斜屋頂要四個角才畫得出來）"""
    o = obb(g)
    if o.geom_type != 'Polygon' or g.area / max(o.area, 1) > .86 or depth > 2 or g.area < 70: return [o]
    c = list(o.exterior.coords); best = (sum(1 for _ in (0,)) * o.area * .97, None)
    for a, b in ((c[0], c[1]), (c[1], c[2])):
        l = math.dist(a, b); ux, uy = (b[0] - a[0]) / l, (b[1] - a[1]) / l
        for t in [i / 12 for i in range(2, 11)]:
            m = (a[0] + ux * l * t, a[1] + uy * l * t); cut = LineString([(m[0] - uy * 400, m[1] + ux * 400), (m[0] + uy * 400, m[1] - ux * 400)]); p = [q for q in split(g, cut).geoms if q.area > 8]
            if len(p) < 2: continue
            s = sum(obb(q).area for q in p)
            if s < best[0]: best = (s, p)
    return [o] if best[1] is None else [r for q in best[1] for r in rects(q, depth + 1)]

def build(P, near, avoid, water, bands, shops, is_north, osm_shops, core):
    """回傳新的方塊。near：已經有的房子（外框）；avoid：不能放的地方；bands：馬路；core：老街區的長方形（那裡只收北岸）"""
    rnd = random.Random(54); T = STRtree(near); sh = STRtree(osm_shops); out = []; pP = P; zone = P.buffer(450); nr = nw = 0
    from shapely.prepared import prep
    pz, pa, pw, pb = prep(zone), prep(avoid), prep(water), prep(bands)
    for g in raw():
        if not pz.intersects(g) or pw.contains(g.centroid) or g.area < 22: continue
        c = g.centroid; nth = is_north(c)
        if core.contains(c) and not nth: continue
        if pa.contains(c): continue
        hit = [near[i] for i in T.query(g)]; ov = sum(h.intersection(g).area for h in hit)
        if ov > .2 * g.area: nr += 1; continue
        if ov > 0: g = max(polys(g.difference(unary_union([h.buffer(.6) for h in hit]))), key=lambda q: q.area, default=None)
        if g is None or g.area < 22: continue
        far = not pP.intersects(g); g = g.simplify(.7); a0 = g.area; parts = [obb(g)] if far else rects(g)
        row = bool(len(sh.query(g.buffer(14)))) or shops.intersects(g)
        for q in parts:
            if q.geom_type != 'Polygon' or q.area < 16: continue
            if not far and pb.intersects(q):      # 壓到路：往內縮
                q = max(polys(q.difference(bands.buffer(.7, join_style='mitre')).buffer(-.5, join_style='mitre').buffer(.5, join_style='mitre')), key=lambda v: v.area, default=None)
                if q is None or q.area < 22: nw += 1; continue
                o = obb(q); q = o if q.area > .9 * o.area and not pb.intersects(o) else Polygon(q.exterior).simplify(.5)
                if len(q.exterior.coords) < 4: continue
            C = list(obb(q).exterior.coords); e0, e1 = sorted((math.dist(C[0], C[1]), math.dist(C[1], C[2]))); a = q.area; e0 = max(e0, 1)
            if a0 < 45: k, h = 13, 3.1
            elif nth: k, h = (1, 4.1 if rnd.random() < .7 else 6.9) if a < 420 else (6, 7.4)
            elif row and a > 120: k, h = 2, rnd.choice((7.6, 10.9, 10.9, 10.9) if a < 1500 else (10.9, 14.2))
            elif a > 1400 or (a > 700 and e1 / e0 < 2.2): k, h = 8, rnd.choice((6.5, 7.2, 8.0))
            elif e1 / e0 > 2.1 and e1 > 24: k, h = 14, rnd.choice((7.0, 7.0, 7.0, 4.0))
            else: k, h = 0, rnd.choice((4.2, 6.9, 6.9)) if a < 380 else 7.0
            out.append({'p': q if q.exterior.is_ccw else Polygon(q.exterior.coords[::-1]), 'h': h, 'c': rnd.randrange(6), 'r': 1, 'far': far, 't': 'ms', 'n': '', 'k0': k})
    print('微軟外框：新的房子', len(out), '棟，範圍內', sum(not b['far'] for b in out), '；已經有的', nr, '；壓到路拿掉', nw)
    return out
