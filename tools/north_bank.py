"""北岸：州議會前面的河岸廣場、Dataran Ibu Pertiwi（大旗桿的廣場）、樹林（第 36 版）。

位置對著衛星圖量的（z=19 的 A2、A3，z=20 的 bridge/north_z20；高的東西往西扣掉衛星的傾斜），2024-01 的環景、2026-07 的空拍核對樣子。
build_map.py（房子、樹、路、旗桿的位置）、build_paving.py（鋪面）、build_terrain.py（高度）都讀這一份；
js/lm/ibu_pertiwi.js、js/lm/dun_front.js 讀 kuching.json 裡的 D.ibu（= GEO），所以同一個形狀只寫在這裡。
座標：資料座標（東, 北）公尺。
"""
import math, random
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union

FLAG = (-103.1, 69.0)             # 地圖檔的點 (-76.5, 63) 是照衛星圖上「桿頂」的位置點的，差了二十幾公尺；桿腳在這裡
AX0, AX1, AX2 = (-92.6, 74.9), (-37.5, 106.0), (-1.5, 127.6)   # 正對古堡的走道
_L = math.dist(AX0, AX2)
AU = ((AX2[0] - AX0[0]) / _L, (AX2[1] - AX0[1]) / _L)
LEAF = [(-92.4, 76.3), (-89.1, 82.5), (-84.4, 86.6), (-78.6, 89.1), (-71.9, 89.8), (-64.4, 90.2), (-56, 95.4), (-42, 102.6), (-42.3, 98.8), (-47, 92.5), (-52.8, 86.8), (-60.3, 82.2), (-68.6, 78.6), (-76.9, 75.8), (-85.2, 74.0), (-91, 73.0)]
TIN = [(-88.6, 75.0), (-82, 78.0), (-73, 81.6), (-65, 85.6), (-58, 90.0), (-52, 94.8), (-47.4, 99.2)]       # 階梯看台：最裡面（低）那一條、最外面（高）那一條
TOUT = [(-88.0, 73.4), (-81, 74.6), (-72, 77.2), (-63, 81.0), (-55.4, 85.8), (-49, 91.4), (-44.6, 97.6)]
TIER_N, TIER_H = 6, 0.28
CAS = [(-161.5, 66.5), (-124.5, 101.5)]       # 從河邊爬上來的水階（中間）和兩側的樓梯：中線的下端、上端；寬 13 公尺
CAS_W, CAS_Z = 13.0, (0.15, 5.45)
PAVS = [(-116.6, 93.6, 46), (-132.0, 108.2, 46), (-103.6, 116.4, 10), (-59.6, 106.0, -6)]     # 紅瓦小亭：東, 北, 轉幾度
TERR = [(-122.4, 103.2), (-118, 105.6), (-111, 107.6), (-92, 112.6), (-82, 114.4), (-60, 112), (-42, 109.2), (-36.4, 105.4)]   # 北邊那條兩側有白欄杆的平台步道
PATH = [(-117.6, 92.2), (-108.6, 82.2), (-102.8, 76.0)]                        # 涼亭 → 旗桿
ZIG = [(-136.0, 81.0), (-133.4, 76.4), (-130.2, 71.0), (-113.6, 52.4)]         # 下坡到紅瓦大屋的小路（另一條從旗桿西邊接過來）
ZIG2 = [(-121.0, 88.2), (-112.4, 80.6), (-112.4, 62.0), (-108.6, 57.0), (-111.0, 52.6)]
HALL = {'c': (-135.6, 45.6), 'u': (0.658, -0.753), 'l': 30.0, 'd': 11.0}        # 河邊那棟橘紅瓦的長屋：中心、長邊方向（沿著河往東南）、長、深
# 州議會前面：以州議會中心為圓心的一圈一圈（真的就是同心圓：斜面的上緣離中心 115.5、下緣 125.7）
DUN, DB0, DB1 = (-172.9, 239.0), 211.0, 251.0       # 圓心；斜面兩端的方位角（從正北順時針）
DR = {'step0': 84.8, 'step1': 93.0, 'top': 115.5, 'foot': 125.7, 'edge': 131.0}
DZ = {'top': 8.0, 'terrace': 5.2}
GEO = {'flag': FLAG, 'ax': [AX0, AX1, AX2], 'tin': TIN, 'tout': TOUT, 'tier': [TIER_N, TIER_H], 'cas': CAS, 'casW': CAS_W, 'casZ': CAS_Z, 'pavs': PAVS, 'terr': TERR, 'path': PATH, 'zig': [ZIG, ZIG2], 'hall': HALL,
       'dun': {'c': DUN, 'b': [DB0, DB1], 'r': DR, 'z': DZ}, 'leaf': LEAF}

pol = lambda c, r, b: (c[0] + r * math.sin(math.radians(b)), c[1] + r * math.cos(math.radians(b)))   # noqa: E731


def sector(r0, r1, b0, b1, c=DUN, step=1.0):
    n = max(2, int(math.ceil((b1 - b0) / step)))
    B = [b0 + (b1 - b0) * i / n for i in range(n + 1)]
    return Polygon([pol(c, r1, b) for b in B] + [pol(c, r0, b) for b in reversed(B)])


def _rnd(seed):
    r = random.Random(seed)
    return r


# ---------------------------------------------------------------- 地圖：房子、樹、路
# 樹林（空拍圖上整片密密的）：多邊形, 幾平方公尺一棵, [樹種, 最小, 最大]…（0 椰子樹、1 傘形的大樹、2 小葉種）
WOODS = [
    ([(-114, 32), (-100, 40), (-88, 47), (-78, 48), (-70, 40), (-50, 42), (-30, 36), (-12, 36), (5, 42), (22, 40), (26, 18), (12, 1), (-30, -1), (-60, 2), (-90, 9), (-106, 16)], 78, 1.45, 2.3),        # 旗桿和河之間的樹林
    ([(-181, 93), (-172, 88), (-161, 86), (-152, 95), (-143, 106), (-138, 114), (-143, 122), (-152, 119), (-166, 113), (-178, 105)], 62, 1.5, 2.2),       # 水階西邊那一叢大樹
    ([(-306, 252), (-296, 262), (-284, 257), (-270, 252), (-262, 240), (-272, 226), (-290, 224), (-300, 236)], 95, 1.7, 2.5),                                # 橋北端旁邊那幾棵高的
    ([(18, 165), (30, 140), (36, 110), (34, 84), (42, 55), (60, 30), (110, 14), (130, 40), (124, 90), (112, 150), (92, 192), (44, 200)], 92, 1.3, 2.2),   # 古堡東邊的山坡
    ([(-74, 165), (-60, 150), (-36, 172), (-24, 200), (-48, 230), (-62, 262), (-74, 262)], 110, 1.3, 2.1),
    ([(-196, 336), (-150, 338), (-110, 326), (-84, 296), (-70, 268), (-44, 262), (-20, 270), (24, 296), (8, 330), (-8, 372), (-20, 391), (-150, 391), (-170, 372)], 118, 1.3, 2.3),   # 州議會後面
    ([(44, 268), (80, 256), (130, 270), (160, 292), (178, 312), (140, 350), (96, 391), (12, 391), (30, 330)], 125, 1.3, 2.3),
    ([(-392, 372), (-360, 332), (-344, 330), (-352, 372), (-330, 392), (-392, 392)], 85, 1.4, 2.2),                                                       # 總督府和 Pengkalan Sapi 中間
    ([(112, 190), (152, 168), (184, 178), (196, 214), (214, 262), (196, 286), (150, 262), (118, 240)], 135, 1.2, 1.9),
]
CLEAR = Polygon([(-176, 74), (-150, 42), (-128, 18), (-110, 40), (-92, 50), (-70, 46), (-46, 44), (-24, 42), (6, 44), (26, 60), (30, 118), (6, 128), (-40, 118), (-60, 130), (-84, 136), (-124, 122), (-140, 110), (-150, 96)])   # 廣場、草坡：本來亂數撒的樹拿掉
FRONT = sector(84, 134, 203, 258)
SINGLES = [(-44, 84, 2, 1.35), (-38.5, 81.5, 2, 1.5), (-34.5, 78, 2, 1.2), (-45.5, 66.5, 2, 1.6), (-40, 62.5, 2, 1.8), (-36.5, 67.5, 2, 1.7), (-31, 63, 2, 1.4), (-24, 64.5, 2, 1.1), (-42, 50.5, 2, 1.7), (-36, 47.5, 2, 1.9), (-33.5, 52, 2, 1.4),
           (12.5, 66, 2, 1.1), (-106.5, 50.5, 2, 1.3), (-101, 49, 2, 1.5), (-97, 51.5, 2, 1.1), (-93, 122.5, 2, 1.3), (-70, 128, 1, 1.1), (-34, 124, 1, 1.3), (-27, 133, 1, 1.5), (-40, 139, 2, 1.7),
           (-161, 138, 2, 1.7), (-166, 140, 2, 1.4), (-157, 135, 2, 1.2), (-139, 125, 2, 1.8), (-128, 128, 2, 1.3)]


def apply_map(houses, trees, roads, peds, pois, parks, free=lambda p, r: True):
    for q in pois:
        if q['k'] == 'flag':
            q['x'], q['y'], q['n'] = FLAG[0], FLAG[1], 'Dataran Ibu Pertiwi'
    n0, t0 = len(houses), len(trees)
    houses[:] = [h for h in houses if not (-332 < h[0] < 62 and h[1] < 392)]          # 州議會到古堡這一片沒有甘榜屋，是草坡和樹林
    west = Polygon([(-505, 82), (-508, 100), (-498, 116), (-478, 122), (-462, 118), (-458, 96), (-466, 82)])
    # 繞著州議會的那條路：正面那半圈離中心只有 71 公尺，壓在樹籬和兩道樓梯上、車子過不去；推到 81 公尺（樹籬外面、看台上面）
    for r in roads:
        p = r['p']
        if len(p) > 50 and abs(p[0] + 208.1) < 0.2 and abs(p[1] - 314.8) < 0.2:
            for i in range(0, len(p), 2):
                d = math.dist(DUN, (p[i], p[i + 1]))
                if d < 81.0: p[i], p[i + 1] = round(DUN[0] + (p[i] - DUN[0]) * 81.0 / d, 1), round(DUN[1] + (p[i + 1] - DUN[1]) * 81.0 / d, 1)
    # 不要的樹：先記下空出來的編號，樹林的樹先填進去（後面的樹編號不變，南岸的樹造型才不會全部換掉）
    onroad = unary_union([LineString([(r['p'][i], r['p'][i + 1]) for i in range(0, len(r['p']), 2)]).buffer(r['w'] / 2 + 0.9) for r in roads if len(r['p']) >= 4 and max(r['p'][1::2]) > 60 and min(r['p'][0::2]) > -350])
    dead = [i for i, t in enumerate(trees) if any(g.contains(Point(t[0], t[1])) for g in (CLEAR, FRONT, west, onroad))]
    fresh = []
    # 南岸橋頭旁邊的老雨樹（衛星圖：樹冠直徑四十公尺，廣場西邊那一棵蓋住整塊草地）：原本的位置放大
    big = {(-530.9, 105.5): 2.35, (-540.9, 122.0): 2.05, (-580.9, 121.5): 2.15, (-572.9, 108.0): 2.0, (-525.4, 121.0): 1.6, (-545.4, 99.5): 1.75, (-592.4, 120.0): None}
    for t in trees:
        k = (t[0], t[1])
        if big.get(k): t[3] = big[k]
    fresh.append([-484.0, 100.0, 1, 2.6])
    parks.append({'p': [c for p in [(-506, 97), (-500, 111), (-488, 121), (-472, 125), (-461, 119), (-464, 106), (-470, 93), (-479, 83), (-493, 85)] for c in p], 'n': '', 'w': 0, 'h': [], 'g': 1})
    # 樹林
    lines = [(LineString([(r['p'][i], r['p'][i + 1]) for i in range(0, len(r['p']), 2)]), r['w'] / 2 + 2.2) for r in roads if len(r['p']) >= 4 and max(r['p'][1::2]) > 20]
    paved = unary_union([l.buffer(w) for l, w in lines])
    rng, gone = _rnd(36), set(dead)
    added = 0
    for poly, area, s0, s1 in WOODS:
        g = Polygon(poly).difference(paved)
        x0, y0, x1, y1 = g.bounds
        have = [(t[0], t[1]) for t in [q for i, q in enumerate(trees) if i not in gone] + fresh if x0 - 9 < t[0] < x1 + 9 and y0 - 9 < t[1] < y1 + 9]
        want, tries, gap = int(g.area / area), 0, math.sqrt(area) * 0.62
        while want > 0 and tries < 9000:
            tries += 1
            p = (rng.uniform(x0, x1), rng.uniform(y0, y1))
            if not g.contains(Point(p)) or any(math.dist(p, q) < gap for q in have): continue
            have.append(p)
            k = 1 if rng.random() < 0.52 else 2
            fresh.append([round(p[0], 1), round(p[1], 1), k, round(rng.uniform(s0, s1) * (0.86 if k == 1 else 1.12), 2)])
            want -= 1; added += 1
    for x, y, k, s in SINGLES: fresh.append([x, y, k, s])
    # 停車場前面兩條車道旁邊一排一排修得細細的樹（空拍圖上最整齊的那幾排）
    rows = 0
    for ln, offs in (([(-205, 329), (-279, 463)], (5.2, -5.2)), ([(-224, 318), (-296, 455)], (5.2, -5.2))):
        l = LineString(ln)
        for o in offs:
            m = l.parallel_offset(abs(o), 'left' if o > 0 else 'right')
            for i in range(int(m.length // 8.5) + 1):
                p = m.interpolate(i * 8.5)
                if p.y > 398 or paved.contains(p) or p.distance(Point(DUN)) < 95: continue
                fresh.append([round(p.x, 1), round(p.y, 1), 2, 1.12, 2]); rows += 1
    for i in dead: trees[i][:] = fresh.pop()
    trees.extend(fresh)
    # 路：古堡前那條車道收在樓梯口上面（衛星圖），不要一路切到水階旁邊；舊的紅磚小路換成量過的鋪面
    for r in roads:
        p = r['p']
        if r['t'] == 'service' and abs(p[-2] + 147.6) < 0.2 and abs(p[-1] - 93.2) < 0.2:
            r['p'] = p[:-4] + [-130.0, 115.4, -135.0, 113.4]
    drop = 0
    for r in list(peds):
        p = r['p']; xs, ys = p[0::2], p[1::2]
        if max(ys) > 30 and -200 < min(xs) and max(xs) < -15 and max(ys) < 125 and len(p) < 60:
            peds.remove(r); drop += 1
    print(f'north bank: houses {n0} -> {len(houses)}, trees {t0} -> {len(trees)} (woods +{added}, rows {rows}), old paths removed {drop}')


# ---------------------------------------------------------------- 鋪面：一層「染色的碎石拼花」，每一塊一個顏色（world.js 的 gTint）
PAL = ['#d9d2c0', '#5c5e63', '#d8974c', '#b4b2ab', '#4b4d51', '#cdb994', '#94948f', '#74777a', '#c9bfa8']     # 米白碎石、深灰石、橘黃、淺灰花崗、斜面的深灰、廣場的土黃、收邊的中灰、斜面上的淺線、河邊步道


def bank_line(D):
    n = D['north']
    return LineString([(n[i], n[i + 1]) for i in range(0, len(n), 2)])


def tints(D, blocked, land):
    """回傳 [(顏色編號, Polygon)]，彼此不重疊、只在岸上（land）、扣掉 blocked（馬路、建築、木平台）"""
    out, used = [], [blocked]

    def put(c, g):
        g = g.intersection(land).difference(unary_union(used)).buffer(0)
        for q in (g.geoms if hasattr(g, 'geoms') else [g]):
            if q.geom_type == 'Polygon' and q.area > 0.12: out.append((c, q))
        used.append(g.buffer(0.004))
    disc = lambda r: Point(FLAG).buffer(r, 24)  # noqa: E731
    ax = LineString([AX0, AX1, AX2])
    leaf = Polygon(LEAF).buffer(0)
    tiers = Polygon(TIN + TOUT[::-1])
    put(6, tiers.buffer(0.1))                                                           # 看台底下（看台自己是立體的）
    # 橘黃的走道（正對古堡，到旗桿前面往西北彎、接到右邊那道樓梯），外側貼著一條深灰的、靠旗桿那一頭比較寬
    q = lambda s_, t: (FLAG[0] + AU[0] * s_ - AU[1] * t, FLAG[1] + AU[1] * s_ + AU[0] * t)  # noqa: E731
    smooth = lambda P: LineString(bezier(P))  # noqa: E731
    put(2, unary_union([smooth([AX1, q(40, 0), q(13, 0), q(9.4, 0.2), q(6.6, 1.6), q(4.9, 3.0), q(3.3, 3.5)]).buffer(1.02, cap_style='flat')]))
    put(1, Polygon([p for p in bezier([q(66, 0.9), q(40, 0.9), q(13, 0.9), q(9.4, 1.1), q(6.6, 2.5), q(4.9, 3.9), q(3.8, 4.6)])] + [p for p in reversed(bezier([q(66, 1.2), q(40, 1.9), q(13, 2.9), q(9.4, 2.7), q(7.2, 3.6), q(5.6, 4.8), q(4.6, 5.4)]))]).buffer(0))
    # 整片廣場的外形：葉子、旗桿前面的扇形、台子四周合在一起，凹進去的角補圓，外圈一條深灰的收邊
    fanp = disc(12.5).intersection(Polygon([FLAG, pol(FLAG, 40, 4), pol(FLAG, 40, 60), pol(FLAG, 40, 104)]))
    yard = unary_union([leaf, fanp, disc(7.4), Polygon([(-93, 72), (-86, 73), (-84, 80), (-92, 82)])]).buffer(3.2).buffer(-3.2).buffer(-1.0).buffer(1.0)
    put(6, yard.difference(yard.buffer(-0.55)))
    put(0, yard)
    put(8, LineString([AX1, AX2]).buffer(1.35, cap_style='flat'))
    for ln, w, c in ((TERR, 2.3, 3), (PATH, 1.6, 8), (ZIG, 1.0, 8), (ZIG2, 1.0, 8), ([(-37.4, 105.6), (-29.6, 100.4), (-15.4, 108.4)], 1.3, 3), ([(-81.6, 115), (-78.8, 121.6), (-79.4, 126.4)], 1.2, 3)):
        put(c, LineString(ln).buffer(w, cap_style='flat', join_style='mitre'))
    cu = ((CAS[1][0] - CAS[0][0]), (CAS[1][1] - CAS[0][1])); cl = math.hypot(*cu); cu = (cu[0] / cl, cu[1] / cl)
    ext = lambda p, d: (p[0] + cu[0] * d, p[1] + cu[1] * d)  # noqa: E731
    put(3, LineString([ext(CAS[0], -9), ext(CAS[1], 4)]).buffer(CAS_W / 2 + 0.6, cap_style='flat'))
    h, hu = HALL, HALL['u']; hn = (-hu[1], hu[0]) if -hu[1] > 0 else (hu[1], -hu[0])
    e = lambda a, b: (h['c'][0] + hu[0] * a + hn[0] * b, h['c'][1] + hu[1] * a + hn[1] * b)  # noqa: E731
    put(8, Polygon([e(-h['l'] / 2 - 2.6, -h['d'] / 2 - 4), e(h['l'] / 2 + 2.6, -h['d'] / 2 - 4), e(h['l'] / 2 + 2.6, h['d'] / 2 + 2.4), e(-h['l'] / 2 - 2.6, h['d'] / 2 + 2.4)]))
    # 州議會前面：看台、土黃的平台、深灰的斜面（上面一道一道淺灰的波浪線）、河邊的步道
    put(5, sector(DR['step0'] - 0.6, DR['top'], DB0, DB1))
    put(4, sector(DR['top'], DR['foot'], DB0, DB1))                                     # 斜面底下（斜面本身是立體的，js/lm/dun_front.js）
    put(8, sector(DR['foot'] - 1.5, DR['edge'], DB0 - 5.6, DB1 + 5.6))
    bank = bank_line(D)
    walk = bank.buffer(7.4).difference(bank.buffer(0.35)).intersection(Polygon([(-320, 262), (-300, 230), (-290, 200), (-262, 172), (-236, 142), (-206, 126), (-186, 110), (-170, 86), (-176, 70), (-300, 70), (-340, 200), (-340, 262)]))
    put(8, walk)
    # Pengkalan Sapi：橋北端到總督府之間的河邊平台
    put(3, bank.buffer(7.0).difference(bank.buffer(0.35)).intersection(Polygon([(-300, 262), (-326, 262), (-352, 290), (-386, 306), (-378, 340), (-330, 330), (-318, 296), (-306, 280)])))
    put(3, Polygon([(-377, 322), (-366, 311), (-350, 302), (-338, 296), (-330, 303), (-336, 316), (-340, 328), (-352, 338), (-370, 342)]))
    put(3, LineString([(-338, 300), (-331.5, 308), (-283, 273.6)]).buffer(1.7, cap_style='flat')); put(3, LineString([(-276, 262), (-275.6, 255), (-276.6, 248)]).buffer(1.5, cap_style='flat'))
    for z in [z for z in D['plazas'] if z['n'] == 'Darul Hana ring']:   # 橋北端落地的圓形廣場：空拍是淺灰的石板，不是紅磚
        D['plazas'].remove(z); put(3, Polygon([(z['p'][i], z['p'][i + 1]) for i in range(0, len(z['p']), 2)]))
    for r in D['peds']:                       # 北岸其餘的小步道：灰色水泥，不是紅磚（空拍圖上看不到紅磚）
        p = [(r['p'][i], r['p'][i + 1]) for i in range(0, len(r['p']), 2)]
        if r['t'] == 'pedestrian' or r.get('a') or not north_of(D, p[len(p) // 2]): continue
        r.pop('s', None)
        put(3, LineString(p).buffer(r['w'] / 2, cap_style='flat'))
    return out


def bezier(P, n=6):
    """通過這些點的平滑曲線（Catmull-Rom）"""
    out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(0, i - 1)], P[i], P[i + 1], P[min(len(P) - 1, i + 2)]
        k = min(1.0, math.dist(b, c) / max(0.1, math.dist(a, b), math.dist(c, d)))       # 長短差很多的地方收斂一點，才不會打結
        for j in range(n):
            t = j / n
            m0, m1 = [(c[e] - a[e]) / 2 * k for e in (0, 1)], [(d[e] - b[e]) / 2 * k for e in (0, 1)]
            out.append(tuple((2 * t ** 3 - 3 * t * t + 1) * b[e] + (t ** 3 - 2 * t * t + t) * m0[e] + (3 * t * t - 2 * t ** 3) * c[e] + (t ** 3 - t * t) * m1[e] for e in (0, 1)))
    return out + [P[-1]]


def frange(a, b, s):
    n = int(round((b - a) / s))
    return [a + (b - a) * i / n for i in range(n + 1)]


def north_of(D, p):
    n = D['north']
    return Polygon([(n[i], n[i + 1]) for i in range(0, len(n), 2)] + [(n[-2], 2000), (n[0], 2000)]).buffer(0).contains(Point(p))
