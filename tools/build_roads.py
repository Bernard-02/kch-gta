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

  5. 車走的地面（馬路 + 露天停車場）比人行道低一階（遊戲裡低 15 公分，路緣石頂跟人行道齊平——使用者 2026-12-27：
     「這個路墩其實是平的，它之間的磚塊不是凹進去的」）。所以路面不能伸到建築底下（扣掉建築），而且它的整圈外框都要有一道
     立面擋著：有路緣石的地方是黑白相間的路緣石，其餘（小巷、便道、停車場邊）是素面的水泥邊。

輸出欄位：
  surf：整片路面，{v: [x,y, x,y, ...]（東, 北）, i: [三角形的點編號, ...]}——就是真正的邊界，沒有往外多畫
  lotSurf：露天停車場（扣掉馬路蓋到的部分），格式同 surf
  kerbs：路緣石折線清單，每條 [x,y, x,y, ...]，走的方向是「車走的地面在左手邊」
  lips：沒有路緣石的邊（素面水泥邊），格式同 kerbs。kerbs + lips = 車走的地面的整圈外框，點的位置跟 surf／lotSurf 的邊界點完全一樣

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


# 路邊停車的地方：路面一直鋪到騎樓外面 side 公尺（人行道只剩那一條）。(路名, 範圍 x0 y0 x1 y1, 人行道寬, 往左邊最多補多遠)——只補行車方向的左邊（路邊），右邊是分隔島
# 使用者 2026-12-28 晚上：「（浮羅岸）人行道也沒有那麽寬，這邊是有停車位的」
WIDEN = [('Jalan Padungan', (566, -400, 604.5, -360), 1.9, 9.0), ('Jalan Padungan', (654, -400, 699, -372), 1.9, 9.0)]


# 地圖資料把一條雙向的馬路畫成兩條單行道，中間多出一條假的分隔島：把它填成路面（中間的雙白線在 build_marks.py 的 DOUBLE）
JOIN = [
    # Jalan Wawasan 爬坡那一段（2024-09 街景）：往東到 Lebuh Wayang 路口前才有分隔島
    [(-222.0, -241.2), (-239.6, -235.6), (-251.4, -232.2), (-338.4, -215.0), (-356.8, -211.8), (-372.0, -212.4), (-372.0, -214.2), (-366.1, -213.9), (-353.5, -216.0), (-251.5, -234.8), (-226.0, -243.0)],
    # 海唇街的分隔島：西端路口、China Street 口的缺口（使用者：「路其實都有分割島的」；島是兩條車道中間留出來的 1.7 公尺）
    [(-446.0, 33.0), (-431.2, 21.6), (-429.95, 18.75), (-431.0, 17.25), (-433.4, 13.4), (-440.5, 11.0), (-446.0, 20.0)],
    [(-460.0, 32.4), (-456.9, 30.3), (-446.4, 22.1), (-445.8, 20.5), (-441.0, 22.0), (-446.0, 32.0), (-452.0, 34.0)],      # 舊法庭轉角：路緣石是平順的一條弧線，不往路上鼓出來（街景 2026-01）
    [(-257.75, -101.2), (-255.9, -102.3), (-256.6, -104.8), (-258.4, -103.6)],
    # Jalan Bukit Mata 坡底：左邊一條車道繞去 Harbour View 和 Green Hill，中間只有一道細細的黑白路墩（js/lm/bukit_mata.js 蓋的），兩邊都是柏油
    [(-88.4, -278.6), (-85, -277.4), (-80, -277.9), (-75, -283), (-70.6, -291.0), (-74.8, -287.6), (-79.5, -285.8), (-84.5, -285.0), (-88.4, -287.8), (-91.2, -285.6), (-88.4, -281.5)],
]


# 補圓角的時候補過頭、要還給人行道的轉角：壽山亭停車場大門兩邊（照 2026-02 街景：左邊的轉角往馬路突出來，電線桿和牌子站在上面）
CUT = [[(-33.2, -340.2), (-31.7, -342.6), (-30.6, -345.0), (-29.7, -347.2), (-28.8, -348.5), (-27.9, -348.0), (-27.7, -346.4), (-26.4, -344.8), (-24.9, -343.0), (-26.5, -341.4), (-30.5, -339.0)],
       [(-22.0, -355.0), (-19.2, -352.2), (-17.2, -349.8), (-14.5, -349.9), (-14.5, -358.5), (-17.0, -358.9)]]

# 舊法庭西北角：往印度街的下坡車道和大馬路中間那個亂石牆花台（使用者 2026-12-28 的舊法庭街景右邊；牆和樹籬在 js/lm/court_yard.js）
STONE_ISLE = [(-507.5, 68.3), (-501.0, 67.0), (-496.0, 64.7), (-492.2, 62.0), (-489.8, 59.4), (-491.0, 59.0), (-495.5, 61.5), (-501.0, 63.3), (-507.5, 63.7)]


def polys(g):
    if g.is_empty:
        return []
    if isinstance(g, Polygon):
        return [g]
    return [p for p in getattr(g, 'geoms', []) if isinstance(p, Polygon) and p.area > 1e-6]


def main(path, debug=None):
    D = json.load(open(path))
    strips, kerbed, plain = [], [], []; pt0 = lambda f: Polygon(list(zip(f[0::2], f[1::2]))).buffer(0)   # noqa: E731
    T = D.get('tar') or {}                                    # 貓家族雕像到 Riverside Majestic：路面、分隔島直接給外框（build_map.py 的 TAR）
    ring = lambda f: Polygon([(f[i], f[i + 1]) for i in range(0, len(f), 2)]).buffer(0)   # noqa: E731
    tcut, tisle = unary_union([ring(q) for q in T.get('cut', [])]), unary_union([ring(q) for q in T.get('isles', [])])
    for r in D['roads']:
        if r.get('sf'): continue
        p = r['p']
        line = LineString([(p[i], p[i + 1]) for i in range(0, len(p), 2)])
        s = line.buffer(r['w'] / 2, cap_style='round', join_style='round', quad_segs=6)
        if not tcut.is_empty and s.intersects(tcut): s = s.difference(tcut)
        strips.append(s)
        (kerbed if (r.get('k') or r['w'] >= KERB_MIN_W) and r['t'] not in ('service', 'track') else plain).append(s)
    if T: g = ring(T['road']); strips.append(g); kerbed.append(g)
    for q in JOIN:
        g = Polygon(q).buffer(0.6, join_style='mitre'); strips.append(g); kerbed.append(g)
    # 窄的分隔島（build_map.py 的 MEDIANS）：兩條車道中間先填滿，最後再照中心線挖出一條等寬的島，才不會一段寬、一段窄、太窄的地方斷掉
    med = unary_union([LineString([(m['p'][i], m['p'][i + 1]) for i in range(0, len(m['p']), 2)]).buffer(m['h'], join_style='round', quad_segs=5) for m in D.get('medians', [])])
    # 大伯公廟前面的安全島（第 43 版；照衛星圖描的外框，2026-02 街景）：從海唇街口一整塊紅磚島，往東收窄、接到 Jalan Tunku Abdul Rahman 的分隔島
    if D.get('cutIsles'): med = unary_union([med] + [pt0(f) for f in D['cutIsles']])      # 直接給外框、從路面挖掉（牌坊北邊那根柱子站的草地尖端）
    for f in D.get('fillRoad', []): g = pt0(f); strips.append(g); kerbed.append(g)      # 直接給外框、補成路面（浮羅岸牌坊的路口）
    if D.get('tpkIsle'): g = pt0(D['tpkIsle']); med = unary_union([med, g]); g = g.buffer(1.2); strips.append(g); kerbed.append(g)
    for m in D.get('medians', []):
        q = m['fill']; g = Polygon([(q[i], q[i + 1]) for i in range(0, len(q), 2)]).buffer(0); strips.append(g); kerbed.append(g)
    tj = D.get('tj') or {'add': [], 'keep': []}      # Tun Jugah 門口（build_map.py 的 TJ_PLAN）：路面鋪到門廊的路墩前面，花槽、長島最後再挖回來
    pt2 = lambda f: Polygon([(f[i], f[i + 1]) for i in range(0, len(f), 2)]).buffer(0)   # noqa: E731
    keep = unary_union([pt2(q) for q in tj['keep']]) if tj['keep'] else Polygon()
    if tj['add']: g = pt2(tj['add']); strips.append(g); kerbed.append(g)
    MJ = D.get('maj')                                                 # Riverside Majestic 前面（第 36 版）：南側路緣照衛星圖／2026-02 街景（tools/data/majestic.json 的 kerb），以前的路窄了 2～5 公尺
    if MJ:
        MAJ_FRONT_ADD = [(205, -153)] + MJ['kerb'] + [(304, -189.4), (312.5, -195), (317, -194.9), (320, -195.6), (323.5, -198.6), (327, -201.2), (330, -203.8), (333, -207.3), (335.3, -210.8), (337, -214), (340, -219.6), (345.5, -223),
                         (339.3, -204.2), (328.8, -193.7), (317.7, -185.2), (310.8, -179.8), (293, -167.9), (269, -160.5), (245.5, -155.8), (214.7, -151.4)]
        MAJ_FRONT_WALK = Polygon(MJ['kerb'] + MJ['wall'][::-1]).buffer(0)
        g = Polygon(MAJ_FRONT_ADD).buffer(0); strips.append(g); kerbed.append(g)
    from shapely.geometry import box as _box
    bld = [Polygon([(b['p'][i], b['p'][i + 1]) for i in range(0, len(b['p']), 2)]).buffer(0) for b in D['buildings']]
    for name, bx, side, far in WIDEN:
        z = _box(*bx); off = unary_union([b.buffer(side, join_style='mitre') for b in bld if b.distance(z) < 3])
        g = unary_union([LineString([(r['p'][i], r['p'][i + 1]) for i in range(0, len(r['p']), 2)]).buffer(far, single_sided=True) for r in D['roads'] if r.get('n') == name and r['w'] < 6]).intersection(z).difference(off)
        g = g.buffer(-0.7).buffer(0.7).buffer(0.05); strips.append(g); kerbed.append(g)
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
    cut0 = Polygon(CUT[0]).buffer(-0.45).buffer(0.45)
    surface = surface.difference(unary_union([cut0] + [Polygon(q).buffer(-0.45).buffer(0.45).difference(unary_union(kerbed)) for q in CUT[1:]]))
    surface = surface.difference(Polygon(STONE_ISLE).buffer(-0.35).buffer(0.35)).difference(med).difference(tisle).difference(keep)
    if MJ:
        surface = surface.difference(unary_union([MAJ_FRONT_WALK, Polygon(MJ['isle']).buffer(0)]))
    full = surface
    # 5. 車走的地面比人行道低一階，不能伸到建築底下（不然牆腳會懸空 15 公分）：扣掉建築（外推 25 公分）和北岸的甘榜屋。
    def unflat(f):
        return [(f[i], f[i + 1]) for i in range(0, len(f), 2)]

    def house(h):
        x, y, rot, w, d = h[:5]
        c, sn = math.cos(rot), math.sin(rot)
        return Polygon([(x + c * lx - sn * ly, y + sn * lx + c * ly) for lx, ly in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))])

    def clean(g):
        g = g.buffer(0.02).buffer(-0.02)
        return unary_union([q for q in polys(g) if q.area > 2.0])

    solid = unary_union([Polygon(unflat(b['p'])).buffer(0).buffer(0.25, join_style='mitre') for b in D['buildings']]
                        + [house(h).buffer(0.25, join_style='mitre') for h in D.get('houses', [])])
    surface = clean(surface.difference(solid))
    lots = clean(unary_union([Polygon(unflat(q)).buffer(0) for q in D.get('parking', [])]).difference(solid)) if D.get('parking') else Polygon()
    if MJ:
        lots = lots.difference(unary_union([MAJ_FRONT_WALK, Polygon(MJ['isle']).buffer(0)]))
    V = clean(unary_union([surface, lots])).simplify(D.get('simp', 0.05))          # 車走的地面（這個外框就是立面站的位置）
    pad = D.get('simp', 0.05) + 0.1; road0 = surface; surface = V.intersection(surface.buffer(pad))                    # 路面和停車場都用 V 的邊界點，立面、路面、遮罩才會對得剛剛好
    lot_only = V.difference(road0.buffer(-0.06)).intersection(lots.buffer(pad + 0.05)) if not lots.is_empty else Polygon()  # 只在停車場旁邊（第 39 版以前沿著每條路的邊都多了一圈細長的三角形，佔 0.8 MB）
    #                    # 停車場往路面底下多伸 6 公分：兩塊中間不能留縫（會透出下面的地磚）

    # 切成三角形交給遊戲直接畫（不再一條一條路各畫各的，路口才不會有任何沒蓋到的縫）
    def mesh(g):
        verts, index = {}, []
        for poly in polys(g):
            for t in polys(constrained_delaunay_triangles(poly)):
                ids = []
                for x, y in list(t.exterior.coords)[:3]:
                    k = (round(x, 2), round(y, 2))
                    if k not in verts:
                        verts[k] = len(verts)
                    ids.append(verts[k])
                if len(set(ids)) == 3:
                    index.extend(ids)
        return verts, index
    verts, index = mesh(surface)
    lverts, lindex = mesh(lot_only)
    extra = full.difference(R)
    npieces, farea = len([g for g in polys(extra) if g.area > 0.35]), extra.area
    # 4. 路緣石
    K = unary_union(kerbed).difference(cut0).difference(med).difference(tisle).difference(keep)
    Kf = unary_union([K.buffer(SLIVER).buffer(-SLIVER)] + [f for f in fills if f.distance(K) < 0.5])
    Kf = Kf.intersection(surface.buffer(0.01)).union(K)
    Kf = Kf.buffer(0.02).buffer(-0.02)
    lanes = unary_union(plain).buffer(0.35) if plain else None
    deep = V.buffer(-0.25)   # 路緣石只能在車走的地面的邊上；跑進柏油裡面的部分（巷口、便道口被補寬的地方、貼著停車場的那一段）切掉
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
    # 上面算的是「哪些地方該有路緣石」。真正的線改用 V 的外框（跟路面、遮罩同一批點）：外框上每一小段，落在上面那些線旁邊的是路緣石，
    # 其餘是素面的水泥邊。太短的路緣石（不到 2.5 公尺）併進水泥邊，夾在兩段路緣石中間的一小段水泥邊（不到 0.8 公尺）併進路緣石。
    from shapely.geometry.polygon import orient
    zone = unary_union([LineString([(k[i], k[i + 1]) for i in range(0, len(k), 2)]) for k in kerbs]).buffer(0.22) if kerbs else None
    if zone is not None and T.get('ramps'): zone = zone.difference(unary_union([Point(x, y).buffer(r) for x, y, r in T['ramps']]))      # 行人穿越線的兩頭不放黑白路墩（素面的邊走得上去、不用跳）
    from shapely.prepared import prep
    pz = prep(zone) if zone is not None else None
    stone, lips = [], []
    for poly in polys(V):
        poly = orient(poly, 1.0)   # 外圈逆時針、洞順時針：V 都在左手邊
        for ring in [poly.exterior] + list(poly.interiors):
            c = [(round(x, 2), round(y, 2)) for x, y in ring.coords]
            c = [q for i, q in enumerate(c) if i == 0 or q != c[i - 1]]
            if len(c) < 4:
                continue
            n = len(c) - 1   # 段數（頭尾同一點）
            L = [math.hypot(c[i + 1][0] - c[i][0], c[i + 1][1] - c[i][1]) for i in range(n)]
            kind = [bool(pz and pz.contains(Point((c[i][0] + c[i + 1][0]) / 2, (c[i][1] + c[i + 1][1]) / 2))) for i in range(n)]
            for want, lim in ((False, 0.8), (True, 2.5)):   # 先把短的水泥邊併進路緣石，再把短的路緣石併進水泥邊
                if all(k == want for k in kind) or all(k != want for k in kind):
                    continue
                i0 = next(i for i in range(n) if kind[i] != kind[i - 1])
                i = 0
                while i < n:
                    a = (i0 + i) % n
                    j = i
                    while j < n and kind[(i0 + j) % n] == kind[a]:
                        j += 1
                    if kind[a] == want and sum(L[(i0 + k) % n] for k in range(i, j)) < lim:
                        for k in range(i, j):
                            kind[(i0 + k) % n] = not want
                    i = j
            if all(kind) or not any(kind):
                (stone if kind[0] else lips).append([v for q in c for v in q])
                continue
            i0 = next(i for i in range(n) if kind[i] != kind[i - 1])
            i = 0
            while i < n:
                a = (i0 + i) % n
                j = i
                while j < n and kind[(i0 + j) % n] == kind[a]:
                    j += 1
                run = [c[(i0 + k) % n] for k in range(i, j)] + [c[(i0 + j) % n]]
                (stone if kind[a] else lips).append([v for q in run for v in q])
                i = j
    kerbs = stone
    D.pop('fills', None)
    D['surf'] = {'v': [c for k in verts for c in k], 'i': index}
    D['lotSurf'] = {'v': [c for k in lverts for c in k], 'i': lindex}
    D['kerbs'] = kerbs
    D['lips'] = lips
    json.dump(D, open(path, 'w'), separators=(',', ':'))
    print(f'路面 {len(verts)} 個點、{len(index) // 3} 個三角形（其中路口補的柏油 {npieces} 塊、{farea:.0f} m²）；分隔島/大島保留 {len(medians)} 塊；'
          f'路緣石 {len(kerbs)} 條、共 {sum(LineString([(k[i], k[i+1]) for i in range(0, len(k), 2)]).length for k in kerbs):.0f} m、{sum(len(k) // 2 for k in kerbs)} 個點；'
          f'素面邊 {len(lips)} 條、共 {sum(LineString([(k[i], k[i+1]) for i in range(0, len(k), 2)]).length for k in lips):.0f} m、{sum(len(k) // 2 for k in lips)} 個點；'
          f'停車場 {len(lverts)} 個點、{len(lindex) // 3} 個三角形；扣掉建築後路面少了 {full.area - full.difference(solid).area:.0f} m²')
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
