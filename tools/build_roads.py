#!/usr/bin/env python3
"""路口整理：把 js/data/kuching.json 裡一條一條的路，合成一整片路面，補上路口的洞，再算出連續的路緣石線。

為什麼需要：路是一條條有寬度的線。兩條路在路口分岔或匯合時，中間會留下三角形的縫，
沒有任何一條路蓋到，結果露出底下的地磚，而且各自的路緣石會斷成一截一截卡在路口中間。

做法（全部離線算好，寫回 kuching.json）：
  1. 所有路的帶狀範圍聯集成路面 R。
  2. 細縫（窄於 0.9 公尺）直接併進路面。
  3. 路口附近「小而不狹長」的缺口（三角島的尖端、轉角）補成柏油，轉角因此變成圓弧。
     狹長的缺口是分隔島，保留。
  4. 有路緣石的路（寬 5.4 公尺以上、不是 service/track）加上補的部分，外框就是路緣石線；
     小巷和便道的出入口不放路緣石。

輸出欄位：
  surf：整片路面，{v: [x,y, x,y, ...]（東, 北）, i: [三角形的點編號, ...]}
  kerbs：路緣石折線清單，每條 [x,y, x,y, ...]，走的方向是「路面在左手邊」

用法：python3 -I tools/build_roads.py js/data/kuching.json [除錯圖輸出資料夾]
"""
import json, math, sys
from shapely.geometry import LineString, Polygon, MultiPolygon, Point
from shapely.ops import unary_union, triangulate
from shapely import constrained_delaunay_triangles

SLIVER = 0.45      # 併掉窄於 2×SLIVER 的細縫
CORNER = 3.0       # 轉角圓弧半徑；也是「小缺口」的判斷尺度
FILL_MAX_AREA = 150.0   # 小缺口的面積上限（平方公尺）
MEDIAN_MIN_LEN = 22.0   # 比這個長、又細的缺口算分隔島，不補
ISLAND_MIN_AREA = 45.0  # 補完後比這個小的殘餘小島整個填掉
KERB_MIN_W = 5.4


def polys(g):
    if g.is_empty:
        return []
    if isinstance(g, Polygon):
        return [g]
    return [p for p in getattr(g, 'geoms', []) if isinstance(p, Polygon) and p.area > 1e-6]


def main(path, debug=None):
    D = json.load(open(path))
    strips, kerbed, plain = [], [], []
    for r in D['roads']:
        p = r['p']
        line = LineString([(p[i], p[i + 1]) for i in range(0, len(p), 2)])
        s = line.buffer(r['w'] / 2, cap_style='round', join_style='round', quad_segs=6)
        strips.append(s)
        (kerbed if r['w'] >= KERB_MIN_W and r['t'] not in ('service', 'track') else plain).append(s)
    R = unary_union(strips)
    # 2. 細縫
    R1 = R.buffer(SLIVER, join_style='round', quad_segs=6).buffer(-SLIVER, join_style='round', quad_segs=6)
    # 3. 小缺口
    R2 = R1.buffer(CORNER, quad_segs=8).buffer(-CORNER, quad_segs=8)
    fills, medians = [], []
    for g in polys(R2.difference(R1)):
        mr = g.minimum_rotated_rectangle
        xs, ys = mr.exterior.coords.xy
        e = sorted([math.hypot(xs[i + 1] - xs[i], ys[i + 1] - ys[i]) for i in range(2)])
        length = e[1]
        if g.area > FILL_MAX_AREA or (length >= MEDIAN_MIN_LEN and g.area / max(length, 1e-6) < 6.5):
            medians.append(g)
        else:
            fills.append(g)
    surface = unary_union([R1] + fills)                       # 最後的路面
    # 補完之後剩下的迷你小島（一小圈圓形的殘餘）沒有意義，整個填掉
    for poly in polys(surface):
        for h in poly.interiors:
            hp = Polygon(h.coords)
            mr = hp.minimum_rotated_rectangle
            xs, ys = mr.exterior.coords.xy
            length = max(math.hypot(xs[i + 1] - xs[i], ys[i + 1] - ys[i]) for i in range(2))
            width = min(math.hypot(xs[i + 1] - xs[i], ys[i + 1] - ys[i]) for i in range(2))
            if (hp.area < ISLAND_MIN_AREA and length < MEDIAN_MIN_LEN) or width < 1.0:
                fills.append(hp.buffer(0.05))
    surface = unary_union([surface] + fills).buffer(0.02).buffer(-0.02)
    # 整片路面切成三角形交給遊戲直接畫（不再一條一條路各畫各的，路口才不會有任何沒蓋到的縫）。
    # 往外多畫 8 公分，邊緣藏在路緣石底下。
    verts, index = {}, []
    for poly in polys(surface.buffer(0.08, join_style='mitre').simplify(0.05)):
        for t in polys(constrained_delaunay_triangles(poly)):
            ids = []
            for x, y in list(t.exterior.coords)[:3]:
                k = (round(x, 2), round(y, 2))
                if k not in verts:
                    verts[k] = len(verts)
                ids.append(verts[k])
            if len(set(ids)) == 3:
                index.extend(ids)
    extra = surface.difference(R)
    npieces, farea = len([g for g in polys(extra) if g.area > 0.35]), extra.area
    # 4. 路緣石
    K = unary_union(kerbed)
    Kf = unary_union([K.buffer(SLIVER).buffer(-SLIVER)] + [f for f in fills if f.distance(K) < 0.5])
    Kf = Kf.intersection(surface.buffer(0.01)).union(K)
    Kf = Kf.buffer(0.02).buffer(-0.02)
    lanes = unary_union(plain).buffer(0.35) if plain else None
    deep = surface.buffer(-0.25)   # 路緣石只能在路面的邊上；跑進柏油裡面的部分（巷口、便道口被補寬的地方）切掉
    half = D['hx'] + 25, D['hy'] + 25
    kerbs = []
    for poly in polys(Kf):
        for ring in [poly.exterior] + list(poly.interiors):
            line = LineString(ring.coords)
            if lanes is not None:
                line = line.difference(lanes)
            line = line.difference(deep)
            for seg in ([line] if isinstance(line, LineString) else list(getattr(line, 'geoms', []))):
                if seg.is_empty or seg.length < 3.0:   # 兩個巷口之間剩下的一小截不放，免得路中間冒出一塊碎路緣石
                    continue
                seg = seg.simplify(0.04)
                c = list(seg.coords)
                # 方向：讓路面在左手邊
                i = len(c) // 2
                (x0, y0), (x1, y1) = c[max(0, i - 1)], c[min(len(c) - 1, i if i > 0 else 1)]
                L = math.hypot(x1 - x0, y1 - y0) or 1
                mx, my, nx, ny = (x0 + x1) / 2, (y0 + y1) / 2, -(y1 - y0) / L, (x1 - x0) / L
                if not surface.contains(Point(mx + nx * 0.25, my + ny * 0.25)):
                    c.reverse()
                if all(abs(x) > half[0] or abs(y) > half[1] for x, y in c):
                    continue
                kerbs.append([round(v, 2) for pt in c for v in pt])
    D.pop('fills', None)
    D['surf'] = {'v': [c for k in verts for c in k], 'i': index}
    D['kerbs'] = kerbs
    json.dump(D, open(path, 'w'), separators=(',', ':'))
    print(f'路面 {len(verts)} 個點、{len(index) // 3} 個三角形（其中路口補的柏油 {npieces} 塊、{farea:.0f} m²）；分隔島/大島保留 {len(medians)} 塊；'
          f'路緣石 {len(kerbs)} 條、共 {sum(LineString([(k[i], k[i+1]) for i in range(0, len(k), 2)]).length for k in kerbs):.0f} m、{sum(len(k) // 2 for k in kerbs)} 個點')
    if debug:
        import matplotlib
        matplotlib.use('Agg')
        import matplotlib.pyplot as plt
        def draw(ax, g, **kw):
            for p in polys(g):
                x, y = p.exterior.xy
                ax.fill(x, y, **kw)
                for h in p.interiors:
                    x, y = h.xy
                    ax.fill(x, y, color='#e9e2d0', zorder=kw.get('zorder', 1) + 0.1)
        views = {'temple': (-70, -240, 70), 'start': (-290, -70, 80), 'padungan': (300, -210, 90), 'west': (-520, -100, 110), 'all': (0, 0, 780)}
        for name, (cx, cy, rad) in views.items():
            fig, ax = plt.subplots(figsize=(12, 12 if name != 'all' else 7))
            ax.set_facecolor('#e9e2d0')
            draw(ax, surface, color='#9a9a9a', zorder=1)
            draw(ax, extra, color='#d0463a', zorder=2)
            for k in kerbs:
                ax.plot(k[0::2], k[1::2], '-', color='k', lw=1.1, zorder=4)
                ax.plot(k[0:2:2], k[1:2:2], '.', color='b', ms=3, zorder=5)
            ax.set_xlim(cx - rad, cx + rad)
            ax.set_ylim(cy - rad * (1 if name != 'all' else 0.52), cy + rad * (1 if name != 'all' else 0.52))
            ax.set_aspect('equal')
            fig.savefig(f'{debug}/roads_{name}.png', dpi=80, bbox_inches='tight')
            plt.close(fig)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
