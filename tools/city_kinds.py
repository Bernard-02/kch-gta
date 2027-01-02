"""擴充範圍的方塊 → 是哪一種房子、哪一面朝馬路（第 53 版）。build_outer.py 在輸出前呼叫。js/city.js 照這個畫。
種類：0 獨棟住家  1 北岸的木頭高腳屋  2 店屋（有騎樓）  3 組屋、公寓  4 辦公樓  5 旅館  6 學校  7 商場  8 廠房、倉庫  9 停車樓  10 只有頂的棚子  11 清真寺  12 廟、教堂、會館  13 小屋  14 排屋住家"""
import math
from shapely.geometry import LineString, Point, Polygon
from shapely.strtree import STRtree

def classify(blocks, roads, lines, shops, keep, north, bands):
    """blocks 的每一筆加上 k（種類）、f（正面是第幾條邊）"""
    ok = [(r, g) for r, g in zip(roads, lines) if g.length > 3]; T = STRtree([g for _, g in ok]); BT = STRtree([b['p'] for b in blocks]); big = {'primary', 'secondary', 'tertiary', 'trunk'}
    for b in blocks:
        if b.get('x'): continue
        g = b['p']; P = list((g.exterior if g.exterior.is_ccw else Polygon(g.exterior.coords[::-1]).exterior).coords)[:-1]; n = len(P); best = None; c = g.centroid
        L = [math.dist(P[i], P[(i + 1) % n]) for i in range(n)]; near = [ok[i] for i in T.query(g.buffer(45))]
        for i in range(n):
            a, e, l = P[i], P[(i + 1) % n], L[i]
            if l < 3: continue
            mx, my = (a[0] + e[0]) / 2, (a[1] + e[1]) / 2; nx, ny = (e[1] - a[1]) / l, -(e[0] - a[0]) / l; probe = Point(mx + nx * 4, my + ny * 4); d = 60.; w = ''
            for r, q in near:
                v = q.distance(probe) + (0 if r.get('t') in big else 3 if r.get('t') != 'service' else 15)
                if v < d and LineString([(mx + nx * .2, my + ny * .2), q.interpolate(q.project(probe)).coords[0]]).intersection(g).length < 1: d, w = v, r.get('t', '')
            ray = LineString([(mx + nx * .3, my + ny * .3), (mx + nx * 30, my + ny * 30)]); gap = min([30.] + [blocks[j]['p'].distance(Point(mx, my)) for j in BT.query(ray) if blocks[j] is not b and blocks[j]['p'].intersects(ray)])      # 對面多遠才有別的房子：背對背的後巷很窄，正面那邊比較寬
            s = d - min(l, 40) * .45 - gap * .8
            if best is None or s < best[0]: best = (s, i, d, w)
        b['f'] = best[1] if best else 0; main = bool(best) and best[3] in big and best[2] < 26
        q = g.minimum_rotated_rectangle; C = list(q.exterior.coords); e0, e1 = sorted((math.dist(C[0], C[1]), math.dist(C[1], C[2]))) if q.geom_type == 'Polygon' else (1, 1)
        a, t, nm, H = g.area, b.get('t', ''), b.get('n', ''), b['h']; lo = nm.lower()
        if 'k0' in b:
            k = b['k0']
            if k in (0, 14) and bool(best) and best[3] in big and best[2] < 15 and a > 200 and not north(c): k = 2; b['h'] = max(b['h'], 7.4)      # 緊貼大馬路的：一樓是店
        elif t == 'roof': k = 10
        elif t == 'mosque' or 'masjid' in lo or 'surau' in lo: k = 11
        elif t in ('cathedral', 'church', 'temple') or 'temple' in lo or 'cathedral' in lo or 'church' in lo: k = 12
        elif t == 'parking' or 'car park' in lo: k = 9
        elif t == 'hotel' or 'hotel' in lo or ' inn' in lo: k = 5
        elif t in ('school', 'college') or 'college' in lo or lo.startswith(('sk ', 'smk ', 'blok ')): k = 6
        elif t == 'apartments': k = 3
        elif a < 60: k = 13
        elif t in ('house', 'detached') or not t or a < 330: k = 1 if north(c) else 0
        elif t == 'terrace': k = 14
        elif lo.startswith(('wisma', 'menara', 'bangunan')) or t in ('office', 'public') or H > 18: k = 4
        elif keep.contains(c): k = 6
        elif a > 2600: k = 7 if shops.contains(c) or t in ('retail', 'commercial') else 8
        elif t in ('retail', 'commercial') or shops.contains(c) or main: k = 2
        elif e1 / max(e0, 1) > 2.0: k = 2 if best and best[2] < 15 and best[3] in big else 14 if e0 < 19 else 3
        else: k = 8 if a > 900 else 2
        if k == 2 and not t and not main and not shops.contains(c) and a < 900 and 'k0' not in b: k = 14 if e1 / max(e0, 1) > 1.6 else 0; b['h'] = min(b['h'], 7.0)      # 巷子裡沒有資料的不是店，是住家（第 66 版，街景：Lorong Central Timur 12、Lorong Tabuan Timur 2）
        if not t and g.area > 260: k = 14      # 遠處背景的長條
        b['k'] = k; i = b['f']; a, e = P[i], P[(i + 1) % n]; l = L[i] or 1; nx, ny = (e[1] - a[1]) / l, -(e[0] - a[0]) / l      # o：門口有沒有 3.4 公尺的空地（放車棚、雨棚）
        b['o'] = 0      # 門口空地有幾公尺（沒有路、沒有別的房子；到 9 公尺為止）：不到 3.4 就當沒有
        if not b['far'] or k == 10:
            near_b = [blocks[j]['p'] for j in BT.query(g.buffer(10)) if blocks[j] is not b and not blocks[j].get('x')]
            for d in (3.4, 4.2, 5, 5.8, 6.6, 7.4, 8.2, 9):
                S = Polygon([(a[0] + nx * .25, a[1] + ny * .25), (e[0] + nx * .25, e[1] + ny * .25), (e[0] + nx * d, e[1] + ny * d), (a[0] + nx * d, a[1] + ny * d)]).buffer(0)
                if S.intersects(bands) or any(q.intersects(S) for q in near_b): break
                b['o'] = d
    return blocks
