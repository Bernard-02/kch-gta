#!/usr/bin/env python3
"""馬路上的標線和紅綠燈：黃色橫條（減速的緩衝帶）、斑馬線、停止線、黃色網格、號誌 → kuching.json 的 marks、signals。

使用者 2026-12-28：「馬路上有黃色的緩衝帶，以及斑馬綫，還有紅綠燈的部分，你可以比照地圖幫我補上嗎」。
位置是對著衛星圖讀的（z=20 的截圖，只當參考、不進 repo；讀圖工具 tools/ref/roadgrid.py），號誌路口跟 OSM 的 highway=traffic_signals 對過：四個路口都在。
遊戲裡的路比實際窄一點、位置差一兩公尺，所以這裡只寫「在哪一條路的哪一段」，左右寬度由這支程式貼合遊戲的路面（D.surf）去算。
順序：build_map → build_roads → build_marks（要用 D.surf）→ build_decks → build_shops → build_terrain。
用法：python3 -I tools/build_marks.py js/data/kuching.json [除錯圖.png]
"""
import json, math, sys
from shapely.geometry import Polygon, LineString, Point
from shapely.ops import unary_union

# 黃色橫條：路中線上的起點、終點（資料座標），整個車道寬都畫，每 2.6 公尺一條、38 公分寬
BARS = [
    ('TAR／Sarawak Plaza 和 Tun Jugah 中間', (412, -209.5), (457, -231.5)),
    ('同一條，路口前最後一小段', (380.5, -275), (388.5, -286)),
    ('Jalan Bukit Mata 往西，Wisma Hasil 旁邊', (340, -316), (367, -304)),
    ('TAR 往西南，Riverside 前面', (152, -166.5), (118, -179.5)),
    ('TAR，大伯公廟旁邊', (-1, -253), (-47, -247)),
]
# 斑馬線：中心點；方向（沿著車道）自動取最近那條路的方向。st：要不要在前面畫停止線
ZEBRA = [
    ('Sarawak Plaza 西口', (406, -206.8), 1), 
    ('Bukit Mata 號誌西側', (215, -345.5), 1), ('Bukit Mata 號誌南側', (228, -357.5), 1), ('Jalan Borneo 口', (146, -360), 0),
    ('Main Bazaar 往 TAR', (-77, -235.6), 1), ('大伯公廟前', (-73.5, -253.5), 1), ('Main Bazaar 西側車道', (-88.7, -250), 0),
    ('Main Bazaar／Wayang', (-130.5, -194), 0), ('Lebuh Wayang', (-176, -271), 1), ('Jalan Wawasan 東端', (-184, -252), 1),
    ('Jalan Pearl', (-565, -190), 1), ('Tun Abang Haji Openg', (-541.5, -190), 1), ('Jalan Wawasan 西端', (-508, -204), 0),
]
# 海唇街（第 35 版，使用者：「分隔島上…還有紅路燈，以及黃色的減速帶」；位置照街景＋衛星圖）。方向一律是行車方向；左邊是路邊、右邊是分隔島
MB_E, MB_W = (0.82, -0.57), (-0.82, 0.57)
# 黃色減速帶：一道兩塊（一條車道一塊、中間讓開車道線），(一道一道的中心, 行車方向, 左邊留給停車格的寬度)
HUMPS = [([(-288.2 + 19.6 * i / 9, -75.8 - 14.4 * i / 9) for i in range(10)], MB_E, 0), ([(-216.5 - 26.0 * i / 9, -132 + 15.0 * i / 9) for i in range(10)], MB_W, 2.1),
         ([(-145.4, -157.6), (-143.4, -159), (-141.2, -160.4), (-138.5, -162.2), (-135.6, -164.7), (-133.2, -166.7), (-131.3, -168.4), (-129.3, -170.4), (-127.4, -172.6)], (0.75, -0.66), 2.1)]
# China Street 口：黃色斑馬線（中心、方向）、停止線、每一線道的箭頭和字（字, 位置, 方向, 停車格寬）
Y_ZEBRA = [((-255.2, -98.2), MB_E, 0), ((-259.3, -107.3), MB_W, 0), ((462.0, -233.8), (0.87, -0.49), 0)]      # 最後一筆：Sarawak Plaza 東口（第 52 版：街景是黃色的）
STOPS = [((-260.0, -96.0), MB_E, 0), ((-252.3, -110.4), MB_W, 0)]
LANE_MARK = [('>', (-263.6, -93.5), MB_E, 0), ('AWAS', (-267.6, -90.9), MB_E, 0), ('SLOW', (-292.5, -73.2), MB_E, 0), ('>', (-248.6, -112.9), MB_W, 2.1), ('AWAS', (-245.2, -115.3), MB_W, 2.1), ('SLOW', (-150.2, -154.4), (0.86, -0.5), 2.1)]
SIGNAL_AT = [(-258.9, -101.6, MB_W, 0, -4.7), (-254.0, -104.6, MB_E, 0, -4.5)]                    # 站在分隔島上的兩支：(東, 北, 來車方向, 第幾組, 橫臂；負的往左伸)
# 黃色網格路口：四個角（畫外框和對角線）
BOX = [('Bukit Mata 號誌', [(219, -341), (236, -338.5), (237.5, -351), (220.5, -354)]), ('Wawasan／Pearl', [(-552.4, -189.2), (-541.4, -193.9), (-545.6, -201.8), (-556.4, -197.0)]),
       ('Abell／Chan Chin Ann', [(557.2, -299.6), (564.0, -302.4), (561.6, -310.4), (555.6, -309.8)])]
# 號誌：路口中心、每一個進路口的方向（燈桿位置附近的一點、車子開進來的方向 [東, 北]、第幾組同時綠）；arm：橫臂伸到路上幾公尺
SIGNALS = [
    ('Bukit Mata', [((213, -338.5), (1, 0.12), 0, 5.0), ((243, -351.5), (-1, -0.12), 0, 5.0), ((224.5, -369), (0.02, 1), 1, 3.6)]),
    ('Wawasan／Pearl', [((-567, -186.5), (0.93, -0.37), 0, 4.2), ((-538, -207.5), (-0.95, 0.3), 0, 4.2), ((-531.5, -176), (-0.47, -0.88), 1, 4.2)]),
    ('大伯公廟／Lebuh Temple', [((-71, -256.5), (-0.62, -0.78), 0, 3.6), ((-91.5, -267), (0.66, 0.75), 1, 3.6)]),
    ('Lebuh Wayang', [((-179.5, -275), (0.08, 1), 0, 3.0), ((-188, -249), (0.95, -0.3), 1, 3.6)]),
    ('貓家族雕像', [((342.6, -188.0), (0.94, -0.34), 0, 6.2), ((336.9, -208.6), (-0.46, 0.89), 0, 6.0)]),
    ('海唇街／China Street', [((-256.5, -94.5), MB_E, 0, 0)]),
]
T_POST = [(343.2, -196.2, (0.94, -0.34), 0), (348.6, -197.9, (-0.94, 0.34), 0), (343.4, -208.1, (-0.46, 0.89), 0)]         # 貓雕像廣場上行人看的矮號誌燈（東, 北, 來車方向）
# 車道箭頭：位置、方向、轉不轉（Chan Chin Ann 三線道：左邊那條過貓柱東邊、右邊兩條過西邊）
ARROWS = [((555.7 + k * 3.65, -319.5 + k * -0.35), (-0.1, -1), 0) for k in (-1, 0, 1)] + [((553.6 + k * 3.65, -337.5 + k * -0.4), (-0.16, -1), 1 if k < 1 else 0) for k in (-1, 0, 1)]
# ---- 貓家族雕像到 Riverside Majestic（第 36 版，2026-02 街景＋衛星圖）。T['e']、T['w'] 是往東、往西兩線道中間那條線
T_HUMP = [('e', 0, (275.0, -154.3), (311.5, -173.2), 4.1, 4.1), ('w', 0, (349.8, -230.6), (347.6, -226.4), 4.0, 3.9), ('m', 1, (353.2, -230.9), (373.6, -265.4), 6.35, 6.35)]     # 黃色減速帶：哪條線、幾線道（1＝三線道）、從哪到哪、往左往右多寬
T_WALK = [((346.5, -191.8), (0.94, -0.34), 7.6), ((340.4, -212.2), (-0.46, 0.89), 8.0)]             # 黃色塊狀的行人穿越：中心、行車方向、路多寬
T_WORD = [('SLOW', 'e', (268.5, -152.2)), ('AWAS', 'e', (314.6, -175.6)), ('AWAS', 'w', (347.3, -224.6)), ('SLOW', 'b', (358.0, -221.5))]
T_ARROW = [('e', (331.5, -184.8)), ('w', (334.3, -200.6)), ('w', (240.5, -153.2)), ('e', (243, -143.5))]
# 停止線：起點、終點、寬
LINES = [((560.6, -296.2), (564.8, -302.2), 0.32), ((539.4, -358.9), (542.4, -364.5), 0.32), ((544.6, -368.6), (540.6, -374.4), 0.32)]
LINES += [((530.5 + o * 0.45, -271.6 - o * 0.9), (545.2 + o * 0.45, -279.2 - o * 0.9), 0.12) for o in (-0.15, 0.15)]                     # 直走和右轉中間的雙白實線
LINES += [((532.0 + 4.6 * k, -276.2 - 2.55 * k - 0.12 * k * k), (534.2 + 4.6 * k, -277.4 - 2.55 * k - 0.12 * k * k), 0.12) for k in range(3)]   # 右轉的兩線中間
# 海唇街西口，分隔島前面的三角形導流區：外框＋一條一條斜的白線（衛星圖、街景 2024-09）
TRI = [(-445.5, 29.0), (-441.0, 24.9), (-439.5, 19.4), (-440.0, 12.0), (-432.6, 15.4), (-431.2, 20.0)]
LINES += [(TRI[i], TRI[(i + 1) % 6], 0.16) for i in (0, 1, 2, 3, 5)]
for _k in range(-12, 13):
    _u = (0.82, 0.572); _c = (-438.0 - _u[1] * 1.1 * _k, 18.5 + _u[0] * 1.1 * _k); _s = LineString([(_c[0] - _u[0] * 20, _c[1] - _u[1] * 20), (_c[0] + _u[0] * 20, _c[1] + _u[1] * 20)]).intersection(Polygon(TRI).buffer(-0.2))
    for _q in getattr(_s, 'geoms', [_s]):
        if _q.length > 0.6: LINES.append((_q.coords[0], _q.coords[-1], 0.42))
LINES += [((341.2, -185.4), (337.9, -191.8), 0.3), ((340.7, -220.3), (348.7, -216.2), 0.3)]                              # 貓雕像兩側穿越線前的停止線
LINES += [((327.0, -182.6), (333.2, -186.0), 0.16), ((333.2, -186.0), (338.9, -188.8), 0.16)]                                # 往東兩線道中間的實線（路口前不能變換車道）
# Tun Jugah 旁邊的車道（2026-02 街景）：兩邊黃線（後巷那一段只有靠大樓的一邊）、一塊一塊的黃色減速帶、出口的停止線和箭頭。座標同 build_map.py 的 TJ：x 往西、z 往北
TJ = lambda x, z: (426.5 - 0.8935 * x + 0.4491 * z, -229.1 + 0.4491 * x + 0.8935 * z)   # noqa: E731
TJ_LINE = [[(-29.95, -60.6), (-29.75, -60.0)], [(-31.5, -46.6), (-31.52, -43.0), (-32.15, -38.35), (-33.35, -34.0), (-35.85, -30.05), (-39.3, -28.05), (-43.0, -27.7), (-82.0, -27.95)], [(-33.55, -61.6), (-34.0, -60.0), (-34.65, -50.0), (-35.1, -43.0), (-35.7, -39.0), (-36.6, -36.0), (-37.9, -33.6)]]
TJ_BARS = [((-33.45, -41.2), (0.09, 1), (-1.75, -0.35), (0.15, 1.7)), ((-33.8, -39.0), (0.14, 1), (-1.75, 0.2), (0.6, 1.7)), ((-34.7, -35.4), (0.35, 1), (-1.6, 0.1), (0.7, 1.75)), ((-36.0, -32.6), (0.75, 1), (-1.7, 1.75), None), ((-38.4, -30.4), (1, 0.45), (-1.7, 1.75), None)] \
    + [((-42.0 - 3.3 * k, -29.5), (1, 0.005), (0.25, 1.55), None) for k in range(13)]                          # 位置、方向（往東／往北）、橫的從哪到哪（往左為正；兩塊）
LINES += [(TJ(-30.2, -60.9), TJ(-33.9, -62.6), 0.3)]
ARROWS += [((*TJ(-32.35, -55.5),), (-0.47, -0.88), 0)]
# 槽化線（白色斜條）：外側的邊線、裡側（安全島）的邊、幾條
# 雙白線（不能超車的雙向道中線）：折線、兩條線中心的距離
DOUBLE = [([(369.4, -204.4), (377, -205.0), (386.8, -205.6)], 0.34), ([(-226.5, -241.4), (-239.8, -236.9), (-251.5, -233.4), (-300.0, -224.2), (-338.4, -216.9), (-355.0, -213.8), (-369.0, -212.9)], 0.34)]
HATCH = [([(546.4, -278.6), (551.6, -284.4), (554.4, -290.2), (556.2, -297.4)], [(549.6, -279.8), (555.6, -284.8), (556.5, -289.6), (558.6, -296)], 13)]
# 路面上的字：（字, 路上的一點, 行車方向, 每一線道各寫一個：幾線道、路寬）。開車的人看過去是正的
WORDS = [('SLOW', (408.5, -208.3), (0.93, -0.37), 3, 13.2)]
# 字的筆畫（寬 1、高 1 的格子，左下角是原點）
_arc = lambda cx, cy, rx, ry, a0, a1, m: [(cx + rx * math.cos(math.radians(a0 + (a1 - a0) * i / m)), cy + ry * math.sin(math.radians(a0 + (a1 - a0) * i / m))) for i in range(m + 1)]
GLYPH = {'S': [_arc(.5, .74, .4, .24, 40, 270, 6) + _arc(.5, .26, .4, .24, 90, -140, 6)], 'L': [[(.12, 1), (.12, .05), (.9, .05)]], 'O': [_arc(.5, .5, .42, .48, 0, 360, 12)], 'W': [[(0, 1), (.27, .02), (.5, .7), (.73, .02), (1, 1)]], 'A': [[(.02, .02), (.5, 1), (.98, .02)], [(.2, .36), (.8, .36)]]}
GLYPH.update({'H': [[(.08, 0), (.08, 1)], [(.92, 0), (.92, 1)], [(.08, .5), (.92, .5)]], 'T': [[(0, .96), (1, .96)], [(.5, .96), (.5, 0)]], 'E': [[(.95, .96), (.1, .96), (.1, .04), (.95, .04)], [(.1, .52), (.8, .52)]], 'P': [[(.1, 0), (.1, .96), (.6, .96), (.92, .84), (.92, .6), (.6, .48), (.1, .48)]],
              'I': [[(.5, 0), (.5, 1)]], 'N': [[(.08, 0), (.08, 1), (.92, 0), (.92, 1)]], 'G': [_arc(.5, .5, .42, .47, 45, 300, 8) + [(.92, .12), (.92, .46), (.58, .46)]], 'C': [_arc(.5, .5, .42, .47, 45, 315, 8)], 'R': [[(.1, 0), (.1, .96), (.6, .96), (.92, .84), (.92, .6), (.6, .48), (.1, .48)], [(.5, .48), (.95, 0)]], 'K': [[(.1, 0), (.1, 1)], [(.92, 1), (.1, .44)], [(.34, .6), (.95, 0)]]})
# Riverside Majestic 車道口（第 36 版，2024-09 街景）：黃字（字, 最前面那一筆的中心, 行車方向, 字寬, 字高）、黃邊線（沿車道邊）、車道口的斑馬線和外側白線
MAJ_WORDS = [('HOTEL', (307.1, -196.25), (-0.88, -0.46), 0.66, 2.2), ('SHOPPING', (300.3, -192.8), (-0.97, -0.24), 0.35, 1.7), ('CAR PARK', (302.9, -191.3), (-0.97, -0.24), 0.35, 1.8)]
MAJ_LINES = [[(305.0, -192.15), (299.4, -194.55), (294.4, -196.85), (292.4, -197.95), (290.4, -198.55), (286.3, -200.25)], [(305.9, -194.6), (301.5, -197.1), (297.2, -200.0), (294.7, -201.7), (292.2, -203.4)], [(302.8, -188.8), (300.7, -191.2), (298.3, -192.35), (297.3, -192.3)],
             [(297.3, -192.3), (291.9, -191.05), (293.6, -193.6), (297.3, -192.3)], [(296.1, -192.0), (296.0, -192.8)], [(294.9, -191.75), (294.8, -193.2)], [(293.7, -191.5), (293.8, -193.4)], [(292.8, -191.3), (293.0, -192.6)]]
MAJ_ZEBRA = ((302.9, -187.2), (312.0, -193.9), 9)
BAR_W, BAR_STEP, INSET = 0.38, 2.6, 0.45
Z_LEN, Z_W, Z_GAP = 3.0, 0.5, 0.55


def un(f): return [(f[i], f[i + 1]) for i in range(0, len(f), 2)]


def main(path, debug=None):
    D = json.load(open(path))
    V, I = un(D['surf']['v']), D['surf']['i']
    surf = unary_union([Polygon([V[I[k]], V[I[k + 1]], V[I[k + 2]]]).buffer(0.01) for k in range(0, len(I), 3)])
    roads = [(LineString(un(r['p'])), r) for r in D['roads'] if len(r['p']) >= 4]
    yellow, white, cut, report = [], [], [], []

    def road_dir(p):
        ln, r = min(roads, key=lambda t: t[0].distance(Point(p)) - t[1]['w'] * 0.3)
        s = ln.project(Point(p)); a, b = ln.interpolate(max(0, s - 2.5)), ln.interpolate(min(ln.length, s + 2.5))
        l = math.hypot(b.x - a.x, b.y - a.y) or 1
        return ((b.x - a.x) / l, (b.y - a.y) / l), r

    def across(p, t, limit=11.0):   # 過 p、垂直於 t 的線被路面切出來的那一段（往左、往右各多遠）
        n = (-t[1], t[0])
        g = LineString([(p[0] - n[0] * limit, p[1] - n[1] * limit), (p[0] + n[0] * limit, p[1] + n[1] * limit)]).intersection(surf)
        for q in (g.geoms if hasattr(g, 'geoms') else [g]):
            if q.length > 1 and q.distance(Point(p)) < 0.6:
                c = [(x - p[0]) * n[0] + (y - p[1]) * n[1] for x, y in q.coords]
                return min(c), max(c)
        return None

    def quad(p, t, u0, u1, v0, v1):  # 沿路 u、橫向 v
        n = (-t[1], t[0]); f = lambda u, v: (p[0] + t[0] * u + n[0] * v, p[1] + t[1] * u + n[1] * v)   # noqa: E731
        return [round(c, 2) for q in (f(u0, v0), f(u1, v0), f(u1, v1), f(u0, v1)) for c in q]

    for name, a, b in BARS:
        L = math.dist(a, b); n = int(L / BAR_STEP) + 1; got = []; d = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
        for i in range(n):
            k = i * BAR_STEP / L; p = (a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)
            t, _ = road_dir(p)
            if abs(t[0] * d[0] + t[1] * d[1]) < math.cos(math.radians(14)): t = d       # 最近的那條路是岔路：用這一段自己的方向
            if t[0] * d[0] + t[1] * d[1] < 0: t = (-t[0], -t[1])
            s = across(p, t)
            if s and s[1] - s[0] >= 3: got.append((p, t, s))
        if not got: report.append(f'bars {name}: 沒有落在路上！'); continue
        lo, hi = sorted(g[2][0] for g in got)[len(got) // 2], sorted(g[2][1] for g in got)[len(got) // 2]
        for p, t, s in got:                                                              # 岔路口、停車場口那幾條不要跟著伸進去
            yellow.append(quad(p, t, -BAR_W / 2, BAR_W / 2, max(s[0], lo - 0.8) + INSET, min(s[1], hi + 0.8) - INSET))
        report.append(f'bars {name}: {len(got)}/{n} 條，寬 {hi - lo:.1f}')
    for name, p, st in ZEBRA:
        t, r = road_dir(p); s = across(p, t)
        if not s:                                                                        # 遊戲的路跟衛星圖差了幾公尺：移到最近的路中線上
            ln = min((l for l, _ in roads), key=lambda l: l.distance(Point(p))); q = ln.interpolate(ln.project(Point(p)))
            if ln.distance(Point(p)) < 9: p = (q.x, q.y); t, r = road_dir(p); s = across(p, t)
        if not s: report.append(f'zebra {name}: 沒有落在路上！'); continue
        w = s[1] - s[0]; m = max(2, int((w - 0.5) / (Z_W + Z_GAP))); v = (s[0] + s[1]) / 2 - (m * (Z_W + Z_GAP) - Z_GAP) / 2
        for i in range(m): white.append(quad(p, t, -Z_LEN / 2, Z_LEN / 2, v + i * (Z_W + Z_GAP), v + i * (Z_W + Z_GAP) + Z_W))
        cut.append([round(p[0], 1), round(p[1], 1), 2.4 + w / 2])
        if st:  # 停止線：單行道一條，雙向道兩邊各半條（靠左走）
            c = (s[0] + s[1]) / 2
            if r.get('o'): white.append(quad(p, t, -Z_LEN / 2 - 1.5, -Z_LEN / 2 - 1.1, s[0] + INSET, s[1] - INSET))
            else:
                white.append(quad(p, t, -Z_LEN / 2 - 1.5, -Z_LEN / 2 - 1.1, c + 0.1, s[1] - INSET)); white.append(quad(p, t, Z_LEN / 2 + 1.1, Z_LEN / 2 + 1.5, s[0] + INSET, c - 0.1))
        report.append(f'zebra {name}: {r.get("n", "")} 寬 {w:.1f}、{m} 條' + (' ＋停止線' if st else ''))

    # ---- 海唇街
    def lane_zone(p, d, pk):                    # 這一點的行車方向、兩條車道的範圍（往左為正）：左邊扣掉停車格
        t, _ = road_dir(p); t = t if t[0] * d[0] + t[1] * d[1] > 0 else (-t[0], -t[1])
        s = across(p, t); return t, s[0] + 0.3, s[1] - 0.3 - pk
    for pts, d, pk in HUMPS:
        for p in pts:
            t, a, b = lane_zone(p, d, pk); m = (a + b) / 2
            for v0, v1 in ((a, m - 0.24), (m + 0.24, b)): yellow.append(quad(p, t, -0.275, 0.275, v0, v1))
        cut.append([round(pts[-1][0], 1), round(pts[-1][1], 1), 5.0])
    if D.get('siam'):                           # 浮羅岸 Siam、Makan Sama 門口的便道：一道道黃色減速帶
        t = D['siam']['d']
        for x, y, o0, o1 in D['siam']['humps']: yellow.append(quad((x, y), t, -0.27, 0.27, -o1, -o0))
    for p, d, pk in Y_ZEBRA:
        t, a, b = lane_zone(p, d, pk); m = max(2, int((b - a + 0.6) / 1.1)); v = (a + b) / 2 - (m * 1.1 - 0.6) / 2
        for i in range(m): yellow.append(quad(p, t, -1.15, 1.15, v + i * 1.1, v + i * 1.1 + 0.5))
        cut.append([round(p[0], 1), round(p[1], 1), 6.5])
    for p, d, pk in STOPS: t, a, b = lane_zone(p, d, pk); white.append(quad(p, t, -0.15, 0.15, a, b))
    for word, p, d, pk in LANE_MARK:
        t, a, b = lane_zone(p, d, pk); lw = (b - a) / 2; rt = (t[1], -t[0])
        for k in (0, 1):
            c = a + lw * (k + 0.5)
            if word == '>': white.append(quad(p, t, -1.9, 0.7, c - 0.09, c + 0.09)); f = lambda u, v: (p[0] + t[0] * u - t[1] * v, p[1] + t[1] * u + t[0] * v); white.append([round(q, 2) for w in (f(0.7, c - 0.36), f(2.0, c), f(2.0, c), f(0.7, c + 0.36)) for q in w]); continue   # noqa: E731,E702
            gw, gap, gh, sw = 0.4, 0.12, 2.4, 0.1; x0 = -c - (len(word) * gw + (len(word) - 1) * gap) / 2
            for ch in word:
                for st in GLYPH[ch]:
                    for (ax, ay), (bx, by) in zip([(x0 + u * gw, v * gh) for u, v in st], [(x0 + u * gw, v * gh) for u, v in st][1:]):
                        L = math.hypot(bx - ax, by - ay) or 1; ux, uy = (bx - ax) / L, (by - ay) / L; wx = sw / 2 * (0.75 + 0.9 * abs(ux)); e = sw * 0.3; f = lambda x, y: (p[0] + rt[0] * x + t[0] * y, p[1] + rt[1] * x + t[1] * y)   # noqa: E731
                        white.append([round(q, 2) for w in (f(ax - ux * e + uy * wx, ay - uy * e - ux * wx), f(bx + ux * e + uy * wx, by + uy * e - ux * wx), f(bx + ux * e - uy * wx, by + uy * e + ux * wx), f(ax - ux * e - uy * wx, ay - uy * e + ux * wx)) for q in w])
                x0 += gw + gap
    for p, d, turn in ARROWS:                    # 車道上的箭頭：0 直走、1 右彎、-1 左彎
        l = math.hypot(*d); t = (d[0] / l, d[1] / l); r = (t[1], -t[0])
        f = lambda x, y: (p[0] + r[0] * x + t[0] * y, p[1] + r[1] * x + t[1] * y)   # noqa: E731
        if turn: Q4 = [(-0.08, -1.7), (0.08, -1.7), (0.08, 0.4), (-0.08, 0.4)], [(-0.08 * turn, 0.4), (0.08 * turn, 0.25), (0.62 * turn, 0.85), (0.52 * turn, 1.05)], [(0.28 * turn, 1.35), (0.86 * turn, 0.45), (1.12 * turn, 1.6), (1.12 * turn, 1.6)]
        else: Q4 = [(-0.08, -1.7), (0.08, -1.7), (0.08, 0.6), (-0.08, 0.6)], [(-0.36, 0.6), (0.36, 0.6), (0, 1.9), (0, 1.9)]
        for q in Q4: white.append([round(v, 2) for x, y in (q if turn >= 0 else q[::-1]) for v in f(x, y)])
    for L in TJ_LINE:                            # Tun Jugah 車道的黃色邊線
        for a, b in zip(L, L[1:]):
            a, b = TJ(*a), TJ(*b); l = math.dist(a, b); yellow.append(quad(a, ((b[0] - a[0]) / l, (b[1] - a[1]) / l), 0, l, -0.055, 0.055))
    for p, d, *spans in TJ_BARS:
        o = TJ(*p); e = TJ(p[0] + (d[0] if abs(d[1]) > 0.5 and abs(d[0]) < 0.9 else 0) * -1, p[1] + 1) if abs(d[0]) < 0.9 else TJ(p[0] - 1, p[1] + d[1]); l = math.dist(o, e); t = ((e[0] - o[0]) / l, (e[1] - o[1]) / l)
        for sp in spans:
            if sp: yellow.append(quad(o, t, -0.27, 0.27, *sp))
    for a, b, w in LINES:                        # 一條一條的白線（停止線）
        l = math.dist(a, b); u = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); n = (-u[1] * w / 2, u[0] * w / 2)
        white.append([round(v, 2) for q in ((a[0] - n[0], a[1] - n[1]), (b[0] - n[0], b[1] - n[1]), (b[0] + n[0], b[1] + n[1]), (a[0] + n[0], a[1] + n[1])) for v in q])
    for A, B, m in HATCH:                        # 槽化線：兩條邊線中間一條一條斜的白條
        PA, PB = LineString(A), LineString(B)
        for L in (PA,):
            c = list(L.coords)
            for a, b in zip(c, c[1:]):
                l = math.dist(a, b); u = ((b[0] - a[0]) / l, (b[1] - a[1]) / l); n = (-u[1] * 0.07, u[0] * 0.07)
                white.append([round(v, 2) for q in ((a[0] - n[0], a[1] - n[1]), (b[0] - n[0], b[1] - n[1]), (b[0] + n[0], b[1] + n[1]), (a[0] + n[0], a[1] + n[1])) for v in q])
        for k in range(m):
            t = (k + 0.7) / m; a, a2 = PA.interpolate(t, True), PA.interpolate(min(1, t + 0.35 / PA.length), True); b, b2 = PB.interpolate(min(1, t + 0.08), True), PB.interpolate(min(1, t + 0.08 + 0.35 / PB.length), True)
            white.append([round(v, 2) for q in ((a.x, a.y), (a2.x, a2.y), (b2.x, b2.y), (b.x, b.y)) for v in q])
    for word, p, d, lanes, wide in WORDS:        # 一筆一筆畫成長條；字高 2.6 公尺（順著路拉長）、每個字寬 0.62
        l = math.hypot(*d); t = (d[0] / l, d[1] / l); rt = (t[1], -t[0]); n = 0
        q = min((LineString(un(r['p'])) for r in D['roads'] if r.get('l') == lanes), key=lambda g: g.distance(Point(p)), default=None)   # 對準那條路的中線（路口會變寬，用鋪面的中間會偏，字會壓到車道線）
        if q is not None and q.distance(Point(p)) < 6: c = q.interpolate(q.project(Point(p))); p = (c.x, c.y)
        lw = (wide - 0.8) / lanes; gw, gap, gh, sw = 0.6, 0.17, 2.6, 0.13
        for k in range(lanes):
            x0 = (k - (lanes - 1) / 2) * lw - (len(word) * gw + (len(word) - 1) * gap) / 2
            for ch in word:
                for st in GLYPH[ch]:
                    q = [(x0 + a * gw, b * gh) for a, b in st]
                    for (ax, ay), (bx, by) in zip(q, q[1:]):
                        L = math.hypot(bx - ax, by - ay) or 1; ux, uy = (bx - ax) / L, (by - ay) / L; wx = sw / 2 * (0.75 + 0.9 * abs(ux)); e = sw * 0.3   # 橫的筆畫粗一點（路面上的字是拉長的）
                        f = lambda x, y: (p[0] + rt[0] * x + t[0] * y, p[1] + rt[1] * x + t[1] * y)   # noqa: E731
                        c = [f(ax - ux * e + uy * wx, ay - uy * e - ux * wx), f(bx + ux * e + uy * wx, by + uy * e - ux * wx), f(bx + ux * e - uy * wx, by + uy * e + ux * wx), f(ax - ux * e - uy * wx, ay - uy * e + ux * wx)]
                        white.append([round(v, 2) for xy in c for v in xy]); n += 1
                x0 += gw + gap
        report.append(f'字 {word}：{lanes} 線道、{n} 筆')

    if D.get('maj'):
        for word, p, d, gw, gh in MAJ_WORDS:
            l = math.hypot(*d); t = (d[0] / l, d[1] / l); rt = (t[1], -t[0]); gap = gw * 0.3; x0 = -(len(word) * gw + (len(word) - 1) * gap) / 2; sw = 0.13 if gw > 0.6 else 0.1
            f = lambda x, y: (p[0] + rt[0] * x + t[0] * y, p[1] + rt[1] * x + t[1] * y)   # noqa: E731
            for ch in word:
                for st in GLYPH.get(ch, []):
                    q = [(x0 + a * gw, b * gh) for a, b in st]
                    for (ax, ay), (bx, by) in zip(q, q[1:]):
                        L = math.hypot(bx - ax, by - ay) or 1; ux, uy = (bx - ax) / L, (by - ay) / L; wx = sw / 2 * (0.8 + 0.6 * abs(ux)); e = sw * 0.3
                        yellow.append([round(v, 2) for xy in (f(ax - ux * e + uy * wx, ay - uy * e - ux * wx), f(bx + ux * e + uy * wx, by + uy * e - ux * wx), f(bx + ux * e - uy * wx, by + uy * e + ux * wx), f(ax - ux * e - uy * wx, ay - uy * e + ux * wx)) for v in xy])
                x0 += gw + gap
        for pts in MAJ_LINES:
            for a, b in zip(pts, pts[1:]): L = math.dist(a, b); yellow.append(quad(a, ((b[0] - a[0]) / L, (b[1] - a[1]) / L), 0, L + 0.03, -0.06, 0.06))
        a, b, m = MAJ_ZEBRA; L = math.dist(a, b); t = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
        for i in range(m): white.append(quad(a, t, L * (i + 0.12) / m, L * (i + 0.62) / m, -1.15, 1.15))
        white.append(quad(a, t, -0.2, L, -1.75, -1.6)); cut.append([307.5, -190.6, 7.5])
    for pts, gap in DOUBLE:
        for i in range(len(pts) - 1):
            a, b = pts[i], pts[i + 1]; L = math.dist(a, b); t = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); m = max(1, round(L / 9))
            for j in range(m):
                p = (a[0] + t[0] * L * j / m, a[1] + t[1] * L * j / m)
                for v in (-gap / 2, gap / 2): white.append(quad(p, t, 0, L / m, v - 0.055, v + 0.055))
        report.append(f'雙白線：{len(pts) - 1} 段')

    def line(a, b, w):
        L = math.dist(a, b); t = ((b[0] - a[0]) / L, (b[1] - a[1]) / L); g = LineString([a, b]).intersection(surf.buffer(-0.3))
        for q in (g.geoms if hasattr(g, 'geoms') else [g]):
            if q.length > 0.5: c = q.coords; yellow.append(quad(c[0], t, 0, q.length, -w / 2, w / 2))
    for name, q in BOX:
        for i in range(4): line(q[i], q[(i + 1) % 4], 0.22)
        line(q[0], q[2], 0.18); line(q[1], q[3], 0.18)
    # 燈桿：從那一點往左（靠左行駛，燈在車道左邊的人行道上）找到路面的邊，再退 0.7 公尺
    # ---- 貓家族雕像到 Riverside Majestic
    if D.get('tar'):
        T = D['tar']; LN = {k: LineString(un(T[k])) for k in ('e', 'w')}
        LN['m'] = LineString([(391.4, -285.7), (384.5, -278.5), (377.5, -270), (369.6, -260), (363, -250), (357.7, -240), (353.8, -232), (351.5, -227.5)]); LN['b'] = LineString([(359.4, -236), (357.8, -229), (357.9, -223), (359.2, -217.8), (361.5, -214.3)])
        LN['w'] = LineString([(353.8, -234), (350.6, -231.6), (347.8, -225.4), (344.9, -219.4), (340.6, -211.8)] + un(T['w'])[::-1])
        rd = Polygon(un(T['road'])).buffer(0).difference(unary_union([Polygon(un(q)).buffer(0) for q in T['isles']]))
        def at(ln, s): a, b, q = ln.interpolate(max(0, s - 1)), ln.interpolate(min(ln.length, s + 1)), ln.interpolate(s); l = math.dist((a.x, a.y), (b.x, b.y)); return (q.x, q.y), ((b.x - a.x) / l, (b.y - a.y) / l)
        def clip(q, col):                                    # 只留在路面上的那一塊（四個角；切出來不是四邊形的就用原本的）
            g = Polygon(un(q)).intersection(rd.buffer(-0.45))
            if g.is_empty or g.geom_type != 'Polygon': return
            c = list(g.exterior.coords)[:-1]
            if len(c) == 4: col.append([round(v, 2) for p in (c if g.exterior.is_ccw else c[::-1]) for v in p])
            elif g.area > 0.8 * Polygon(un(q)).area: col.append(q)
        for k, tri3, a, b, lw, rw in T_HUMP:
            ln = LN[k]; s0, s1 = sorted((ln.project(Point(a)), ln.project(Point(b)))); m = round((s1 - s0) / 3.05)
            for i in range(m + 1):
                p, t = at(ln, s0 + (s1 - s0) * i / max(1, m)); cuts = [-rw, -2.08, 2.08, lw] if tri3 else [-rw, 0, lw]
                for v0, v1 in zip(cuts, cuts[1:]): clip(quad(p, t, -0.26, 0.26, v0 + (0.22 if v0 != -rw else 0), v1 - (0.22 if v1 != lw else 0)), yellow)
        for p, d, w in T_WALK:                               # 一塊 0.9×2.5 公尺
            l = math.hypot(*d); t = (d[0] / l, d[1] / l); m = round((w + 0.55) / 1.45)
            for i in range(m): v = -((m - 1) * 1.45) / 2 + i * 1.45; yellow.append(quad(p, t, -1.25, 1.25, v - 0.45, v + 0.45))
            cut.append([p[0], p[1], 6.0])
        for word, k, p in T_WORD:
            ln = LN[k]; q, t = at(ln, ln.project(Point(p))); rt = (t[1], -t[0]); gw, gap, gh, sw = 0.6, 0.2, 2.9, 0.19
            for c in ((0,) if k == 'b' else (-2.05, 2.05)):
                x0 = c - (len(word) * gw + (len(word) - 1) * gap) / 2
                for ch in word:
                    for st in GLYPH[ch]:
                        for (ax, ay), (bx, by) in zip([(x0 + u * gw, v * gh) for u, v in st], [(x0 + u * gw, v * gh) for u, v in st][1:]):
                            L = math.hypot(bx - ax, by - ay) or 1; ux, uy = (bx - ax) / L, (by - ay) / L; wx = sw / 2 * (0.75 + 0.9 * abs(ux)); e = sw * 0.3; f = lambda x, y: (q[0] + rt[0] * x + t[0] * y, q[1] + rt[1] * x + t[1] * y)   # noqa: E731
                            white.append([round(o, 2) for w in (f(ax - ux * e + uy * wx, ay - uy * e - ux * wx), f(bx + ux * e + uy * wx, by + uy * e - ux * wx), f(bx + ux * e - uy * wx, by + uy * e + ux * wx), f(ax - ux * e - uy * wx, ay - uy * e + ux * wx)) for o in w])
                    x0 += gw + gap
        for k, p in T_ARROW:                                 # 直走箭頭：全長 4 公尺
            ln = LN[k]; q, t = at(ln, ln.project(Point(p)))
            for c in (-2.05, 2.05): white.append(quad(q, t, -2.0, 0.9, c - 0.11, c + 0.11)); f = lambda u, v: (q[0] + t[0] * u - t[1] * v, q[1] + t[1] * u + t[0] * v); white.append([round(o, 2) for w in (f(0.9, c - 0.42), f(2.3, c), f(2.3, c), f(0.9, c + 0.42)) for o in w])   # noqa: E731
        H = Polygon(un(T['hatch'])).buffer(0); c = un(T['hatch'])[:9]                                                     # 白色斜線區：外側的邊線（安全島那一側是路緣石）＋一條一條斜的
        for a, b in zip(c, c[1:]): l = math.dist(a, b); white.append(quad(a, ((b[0] - a[0]) / l, (b[1] - a[1]) / l), 0, l, -0.08, 0.08))
        BAR = [(354.6, -211.9 - 1.02 * k, 7 + 1.6 * k) for k in range(15)] + [(361.6 + 0.9 * k * 0.72, -208.9 + 0.72 * k, -3 - 3.4 * k) for k in range(7)] + [(357.9, -211.2, 47), (359.0, -211.5, 47), (360.0, -212.0, 47)]     # 三段方向不一樣：南邊那一臂、東邊那一臂、中間轉角（衛星圖）
        for x, y, dg in BAR:
            u = (math.cos(math.radians(dg)), math.sin(math.radians(dg))); g = LineString([(x - u[0] * 9, y - u[1] * 9), (x + u[0] * 9, y + u[1] * 9)]).intersection(H.buffer(-0.14))
            if dg == 47: g = LineString([(x - u[0] * 1.0, y - u[1] * 1.0), (x + u[0] * 1.0, y + u[1] * 1.0)]).intersection(H.buffer(-0.14))
            elif dg > 0: g = g.intersection(Polygon([(340, -211.4), (357.4, -211.4), (358.6, -214), (358.6, -240), (340, -240)]))
            else: g = g.intersection(Polygon([(359.4, -210.4), (359.4, -200), (380, -200), (380, -210.4)]))
            for o in (g.geoms if hasattr(g, 'geoms') else [g]):
                if o.geom_type == 'LineString' and o.length > 0.5: white.append(quad(o.coords[0], u, 0, o.length, -0.23, 0.23))
        report.append('TAR：減速帶、穿越線、字、箭頭、斜線區')
    signals = []
    for gi, (name, arms) in enumerate(SIGNALS):
        for p, d, phase, arm in arms:
            l = math.hypot(*d); d = (d[0] / l, d[1] / l); left = (-d[1], d[0]); best = None
            for k in range(-10, 80):   # 往左找（往右最多退兩公尺半）
                q = (p[0] + left[0] * k * 0.25, p[1] + left[1] * k * 0.25)
                if surf.distance(Point(q)) > 0.7: 
                    # 右邊要是路面
                    if surf.distance(Point(q[0] - left[0] * 1.6, q[1] - left[1] * 1.6)) < 0.01 and (best is None or abs(k) < abs(best[1])): best = (q, k)
            if not best: report.append(f'signal {name} {p}: 找不到路邊'); continue
            q = best[0]; signals.append({**({'c': 1} if name == '貓家族雕像' else {}), 'x': round(q[0], 2), 'y': round(q[1], 2), 'd': [round(d[0], 3), round(d[1], 3)], 'g': gi, 'p': phase, 'a': arm})
            report.append(f'signal {name}: ({q[0]:.1f}, {q[1]:.1f}) 移了 {abs(best[1]) * 0.25:.1f} 公尺')
    for x, y, d, ph, arm in SIGNAL_AT:
        l = math.hypot(*d); signals.append({'x': x, 'y': y, 'd': [round(d[0] / l, 3), round(d[1] / l, 3)], 'g': len(SIGNALS) - 1, 'p': ph, 'a': arm})
    for k, out, w in (('y', yellow, 0.12), ('w', white, 0.1)):                    # 停車場裡的線（張和興那一棟四周，座標在 build_map.py 的 LOT_LINES）
        for x0, y0, x1, y1 in (D.get('lotLines') or {}).get(k, []):
            L = math.dist((x0, y0), (x1, y1)); out.append(quad((x0, y0), ((x1 - x0) / L, (y1 - y0) / L), 0, L, -w / 2, w / 2))
    for x, y, d, ph in T_POST: l = math.hypot(*d); signals.append({'x': x, 'y': y, 'd': [round(d[0] / l, 3), round(d[1] / l, 3)], 'g': [n for n, _ in SIGNALS].index('貓家族雕像'), 'p': ph, 'a': 0})
    D['marks'] = {'y': yellow, 'w': white, 'cut': cut}; D['signals'] = signals
    json.dump(D, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('\n'.join(report)); print(f'黃 {len(yellow)}、白 {len(white)}、號誌 {len(signals)} 支')


if __name__ == '__main__':
    main(*sys.argv[1:3])
