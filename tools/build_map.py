#!/usr/bin/env python3
"""把 OpenStreetMap 匯出的 .osm 檔轉成遊戲用的 data/kuching.json。

用法：python3 tools/build_map.py map.osm data/kuching.json

座標：x = 東（公尺）、y = 北（公尺），原點在匯出範圍的中心。
"""
import json, math, os, random, sys
import xml.etree.ElementTree as ET
from PIL import Image, ImageDraw

SRC, OUT = sys.argv[1], sys.argv[2]
random.seed(20261225)
root = ET.parse(SRC).getroot()
B = root.find('bounds').attrib
minlat, minlon, maxlat, maxlon = (float(B[k]) for k in ('minlat', 'minlon', 'maxlat', 'maxlon'))
lat0, lon0 = (minlat + maxlat) / 2, (minlon + maxlon) / 2
MX, MY = 111320 * math.cos(math.radians(lat0)), 110574
HX, HY = (maxlon - minlon) * MX / 2, (maxlat - minlat) * MY / 2


def tags(e):
    return {t.get('k'): t.get('v') for t in e.findall('tag')}


NODE, NODETAGS = {}, {}
for n in root.findall('node'):
    NODE[n.get('id')] = ((float(n.get('lon')) - lon0) * MX, (float(n.get('lat')) - lat0) * MY)
    tg = tags(n)
    if tg:
        NODETAGS[n.get('id')] = tg
WAYS = {w.get('id'): (tags(w), [nd.get('ref') for nd in w.findall('nd')]) for w in root.findall('way')}


def pts_of(wid):
    return [NODE[n] for n in WAYS[wid][1]]


def rnd(p):
    return [round(p[0], 1), round(p[1], 1)]


def flat(pts):
    out = []
    for p in pts:
        out += rnd(p)
    return out


def area(poly):
    return sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly))) / 2


def centroid(poly):
    return (sum(p[0] for p in poly) / len(poly), sum(p[1] for p in poly) / len(poly))


def ring(pts):
    """去掉重複的收尾點，轉成逆時針。"""
    p = list(pts)
    if len(p) > 1 and p[0] == p[-1]:
        p = p[:-1]
    if area(p) < 0:
        p.reverse()
    return p


def inside(p, m=0.0):
    return abs(p[0]) <= HX + m and abs(p[1]) <= HY + m


def seg_dist(p, a, b):
    dx, dy = b[0] - a[0], b[1] - a[1]
    L2 = dx * dx + dy * dy
    t = 0 if L2 == 0 else max(0, min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2))
    return math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t)


def line_dist(p, line):
    return min(seg_dist(p, line[i], line[i + 1]) for i in range(len(line) - 1))


def zh(tg):
    return tg.get('name:zh-Hant') or tg.get('name:zh') or ''


# ------------------------------------------------------------ 河
def bank_run(wid):
    pts = pts_of(wid)
    idx = [i for i, p in enumerate(pts) if inside(p)]
    a, b = idx[0], idx[-1]
    while a > 0 and abs(pts[a][0]) < 1000:
        a -= 1
    while b < len(pts) - 1 and abs(pts[b][0]) < 1000:
        b += 1
    run = pts[a:b + 1]
    if run[0][0] > run[-1][0]:
        run.reverse()
    return run  # 西 → 東


runs = [bank_run('53820020'), bank_run('799103676')]
runs.sort(key=lambda r: sum(p[1] for p in r if inside(p)) / max(1, sum(1 for p in r if inside(p))))
SOUTH, NORTH = runs
print('river: south bank', len(SOUTH), 'pts, north bank', len(NORTH), 'pts')

# ------------------------------------------------------------ 橋
BRIDGE_IDS = ['634697570', '779037132', '568501299']
bridge = []
for wid in BRIDGE_IDS:
    p = pts_of(wid)
    bridge += p if not bridge else p[1:]
if bridge[0][1] > bridge[-1][1]:
    bridge.reverse()  # 南 → 北
BRIDGE_W = 3.6
print('bridge', len(bridge), 'pts, length', round(sum(math.dist(bridge[i], bridge[i + 1]) for i in range(len(bridge) - 1))))

# ------------------------------------------------------------ 路
WIDTH = {'primary': 11, 'primary_link': 6, 'secondary': 9, 'secondary_link': 5.5, 'tertiary': 7.5, 'residential': 6.5,
         'unclassified': 6.5, 'service': 4.2, 'track': 3, 'pedestrian': 6, 'footway': 2.4, 'path': 1.8, 'steps': 2.4}
CAR = {'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'residential', 'unclassified', 'service', 'track'}
STREET_ZH = {'Jalan Carpenter': '亞答街', 'Jalan Main Bazaar': '海唇街', 'Jalan India': '印度街', 'Jalan Padungan': '浮羅岸',
             'Jalan Ewe Hai': '友海街', 'Lebuh Wayang': '花香街', 'Jalan Gambier': '甘蜜街', 'Jalan China': '大井巷'}
# 地圖檔沒寫（或寫錯）車道數、對著衛星圖改的：way 編號 →（路寬, 幾線道）
# Tun Jugah／Sarawak Plaza 中間到 Abell Hotel 前面：實際是三線道、13 公尺寬（使用者 2026-12-28：「我記得tun jugah這裏是三個lane的車道，目前游戲裏面是2個」）
REAL_LANES = {k: (13.2, 3) for k in ('68023794', '1245135103', '1245135102')}
# 路口的形狀跟地圖檔的中線差太多、對著衛星圖重畫中線的：way 編號 →（中線點, 路寬, 幾線道）
# Tunku Abdul Rahman／Abell 路口到貓柱（使用者 2026-12-28 給三張街景：「往右邊的那個lane，其實是三個的，但在游戲裏變成了2個」）：
#   Chan Chin Ann 是 12 公尺寬的三線道、靠西邊 5 公尺；貓柱的安全島比地圖上大、往西北一點，柱子才放得進路緣石裡面
REAL_PATH = {
    '69063573': ([(571.4, -296.9), (565.5, -298.6), (560.6, -302.2), (557.6, -307.5), (556.4, -313)], 8.0, 2),          # 從 Abell 東邊過來左轉
    '232143136': ([(530.1, -269.9), (539, -274.9), (547, -281.4), (552.6, -288.6), (555.2, -296), (556, -304), (556.4, -313)], 7.2, 1),   # 路口前先右轉出來的那一道（旁邊有槽化線）
    '878833014': ([(556.4, -311), (555.4, -320), (554.6, -328), (553.4, -337), (552.2, -345)], 11.8, 3),                 # Chan Chin Ann 三線道
    '69063575': ([(552.6, -341), (550.9, -348.6), (547.9, -354.8), (543, -359.8), (536.5, -362.4), (527.6, -364.2)], 6.8, 2),   # 過貓柱西邊、接浮羅岸往西
    '69063574': ([(553.2, -341), (554.4, -349), (554.9, -356), (555.0, -361), (555.9, -364.6), (558.2, -367.4), (562.6, -369.5), (570, -370.7)], 4.4, 1,        # 過貓柱東邊、接浮羅岸往東
                 ([(570, -372.1), (584, -373.8), (597.2, -375.3), (606, -376.3)], 3.3, 1), ([(606, -374.9), (612, -375.6), (621, -376.9), (632, -378.5), (645, -380.7), (653, -382.3)], 6.3, 1), ([(653, -383.6), (660, -385.3), (672, -388.1), (686.9, -392.6)], 3.4, 1)),   # 再往東：分隔島的北邊（含一排路邊停車）
    '196052942': ([(539.6, -273.6), (546.5, -269.8), (552.4, -265.2), (557.4, -260.4)], 5.0, 1),     # Chan Chin Ann 北段口：三角草地西邊
    '232143135': ([(560.6, -258), (562.8, -265), (564.4, -272), (566.4, -280.5)], 5.0, 1),              # 三角草地東邊
    '641536700': ([(663.2, -284.6), (650, -281.6), (640, -281.6), (628, -281.0), (600, -277.3), (575, -274.0), (565.5, -272.9)], 2.4, 1),   # CIMB 停車場中間的車道
    '1245135100': ([(557.4, -260.4), (560.6, -258)], 5.0, 1), '1245135099': ([(564.4, -272), (566.4, -280.5)], 5.0, 1),
    '878833013': ([(609.3, -338.7), (607.4, -353), (605.5, -372.6)], 3.4, 1),        # 加帛旅社那一排東邊的小巷（Lorong 2）：夾在 Hotlink 和 Meritin 中間，接到馬路就停，不要穿過分隔島
    # Jalan Bukit Mata 從山頂往西下坡、繞過壽山亭停車場到大伯公廟（使用者 2026-12-28 晚上：「hilton那邊往下坡，右手邊應該是一個壽山亭停車場」）：照街景相機走過的位置，比地圖檔的中線靠北四、五公尺
    '129257599': ([(122, -371), (108, -371.0), (93.5, -370.1), (78, -368.1), (62.5, -366.6), (45, -365.9), (33, -366.5), (22, -367.9), (12, -369.0), (2, -369.2), (-7, -367.7), (-14, -364.8), (-21, -360.2), (-27.5, -354.2), (-32.5, -347.2), (-36.8, -341.0), (-43.6, -327), (-68.7, -286.3), (-72.5, -281.7), (-77.7, -276.1), (-84.1, -275.1), (-92.2, -275.2)], 6.8, 1),
    # Riverside Majestic 前面的架高停車平台（第 36 版）：整片是停車場的柏油（tools/data/majestic.json），這兩條只留東、西兩個車道口的短樁
    '637964726': ([(206.6, -160.6), (204.6, -153.2)], 4.2, 1), '637964727': ([(313.0, -187.2), (307.4, -190.1)], 4.2, 2),
    '232222468': ([(549.2, -346), (546, -350.6), (542, -354.3), (537.4, -355.6), (531, -354.4), (523.6, -351.8), (420.5, -300.3), (414, -297.6), (409.6, -300.5)], 3.4, 1),   # 北側店屋前面的便道（中線照 2026-02 街景相機走過的地方）
}
# 海唇街（使用者 2026-12-28 深夜：「路其實都有分割島的，現在都沒有」）：中間一條 1.7 公尺寬的分隔島，只在 China Street 口的斑馬線斷開一次。
# BAZ_W、BAZ_E：兩段島的中心線（2024～2026 的街景＋衛星圖量的，筆記 /home/claude/refs/v35/NOTES_MB.md；房子靠得太近的地方往旁邊讓半公尺）。
# 兩邊的車道從島的邊往外算：河邊那側往東、店家那側往西（含 2.1 公尺的平行停車格）。
BAZ_W = [(-429.64, 17.51), (-385.3, -12.7), (-349.0, -37.73), (-257.8, -102.4)]
BAZ_E = [(-255.0, -104.0), (-243.8, -111.0), (-230.7, -119.1), (-220.2, -126.0), (-211.4, -130.3), (-194.05, -138.17), (-178.65, -145.8), (-168.45, -150.5), (-152.95, -156.8), (-144.95, -161.75), (-133.8, -170.8), (-128, -177.5)]
BAZ_HALF, BAZ_N, BAZ_S, BAZ_NE = 0.85, 6.1, 7.4, 7.4                          # 島的半寬；河邊那側（西段）、店家那側、河邊那側（東段，含停車格）的寬度


def _off(P, d):                                                              # 折線往左（正）往右（負）平移
    from shapely.geometry import LineString
    return [(round(x, 2), round(y, 2)) for x, y in LineString(P).offset_curve(d, join_style=2).coords]


_ww = [(-441.5, 25.6)] + BAZ_W                                                # 往西延長一點，接到路口
REAL_PATH['68332963'] = ([(-446.3, 32.6)] + _off(_ww, BAZ_HALF + BAZ_N / 2)[:-1] + [(-268.7, -90.3)], BAZ_N, 2, ([(-268.7, -90.3), (-260.0, -96.2), (-252.6, -100.3)], 6.8, 2), (_off(BAZ_E, BAZ_HALF + BAZ_NE / 2)[:-1] + [(-123.0, -178.6)], BAZ_NE, 2))
REAL_PATH['69725588'] = ([(-132.4, -180.3)] + _off(BAZ_E, -(BAZ_HALF + BAZ_S / 2))[::-1][1:] + _off(BAZ_W, -(BAZ_HALF + BAZ_S / 2))[::-1] + [(-434.8, 12.6), (-440.0, 11.3)], BAZ_S, 2)
# 舊法庭前面那一段（Gambier 的尾巴）真的有 13 公尺寬，路面是波浪形的石磚
REAL_PATH['217916874'] = ([(-768.1, 34.2), (-759.8, 57.9), (-752.2, 71.2), (-746.8, 78.3), (-739.3, 82.5), (-677.7, 88.2), (-663.8, 90.8), (-661.3, 90.7), (-599.3, 94.4), (-585.2, 95.6), (-564.1, 94.2), (-512.5, 80.2), (-494.8, 67.7)], 7.4, 2, ([(-494.8, 67.7), (-486.5, 60.4), (-481.0, 56.0)], 10.4, 1), ([(-481.4, 56.0), (-463.2, 42.1), (-452.6, 34.3)], 13.0, 1))
# 貓家族雕像到 Riverside Majestic（使用者 2026-12-29 附 2026-02 街景：「這個路墩應該是有延申的，但你這邊繪製到一半就斷掉了」；第 36 版）。
# 兩個方向的馬路、Bukit Mata 匯進來那一段不照中線加寬，直接給路面的外框（TAR['road']）再挖掉分隔島（TAR['isles']）：都是對著衛星圖描的路緣石線。
# 中線只拿來畫車道線、查街名、開車問「離路多遠」。build_roads.py、build_marks.py、build_paving.py、js/lm/tar_street.js 都讀 D['tar']。
def _cr(P, n=4):                                                             # 通過每一點的平滑曲線
    Q = [(2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1])] + list(P) + [(2 * P[-1][0] - P[-2][0], 2 * P[-1][1] - P[-2][1])]; out = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for k in range(n):
            t = k / n; out.append(tuple(round(0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t ** 3), 2) for e in (0, 1)))
    return out + [tuple(P[-1])]


T_NW = [(201, -138.7), (212, -137.5), (222, -136.6), (232, -138.2), (240, -139.7), (250, -141.6), (258.5, -143.7), (266, -146.2), (275, -149.4), (283.2, -152.6)]                                                   # 北側路緣，圓屋到 Riverbank Suites 門口
T_HOT = [(309.3, -163.2), (312, -164.6), (316, -167.2), (320, -170.1), (325, -173.7), (330, -177.4), (335, -181), (340, -184.3), (345, -187), (350, -188.9), (355, -190.3), (360, -191.6), (365, -193), (370, -194.3), (375, -195.5), (380, -196.9), (385, -198.1), (390, -199.2), (395, -200.1), (400, -200.6), (404, -201.4)]    # 北側路緣，Grand Margherita 前面
T_TEO = [(404, -215), (400, -213.9), (395, -212.4), (388, -210.5), (382, -209.6), (377, -209.7), (373, -210.4), (369, -211.8), (365.5, -213.9), (363, -216.3), (361.3, -219.3), (360.4, -222.5), (360, -226), (360.7, -230), (362.3, -234), (365.1, -239.4), (367.8, -244.4), (370.5, -249.3), (373.2, -253.8), (377, -258.7), (381, -263.6), (385.5, -268.6), (388.8, -272.6), (392.2, -277.4), (395.2, -281.6)]   # 張和興停車場那一側
T_BANK = [(312.5, -195), (317, -194.9), (320, -195.6), (323.5, -198.6), (327, -201.2), (330, -203.8), (333, -207.3), (335.3, -210.8), (337, -214), (340, -219.6), (343, -225.3), (346.5, -232.4), (350, -239.8), (354.7, -249.3), (359.5, -257.6), (364.2, -264.5), (367.4, -269.2)]    # 銀行這一側
T_TIP = [(374.4, -275.8), (377, -277.4), (379.4, -280), (380.6, -283.5), (380.7, -287), (379.4, -290.6)]                                             # 銀行停車場出入口南邊的三角草地
T_MAJ = [(201, -156.2), (206, -155.6), (210.6, -154.5), (215, -153.9), (225, -155.3), (235, -158.1), (245, -161.5), (256, -164.5), (271, -167.9), (279.3, -170.9), (287.7, -174.8), (296, -180), (299.8, -182.9), (301.2, -185.5)]    # Riverside Majestic 那一側（跟 deck 的線一樣）
M_N = [(196, -147.0), (201, -146.4), (206, -145.5), (212, -144.8), (220, -144.7), (225, -145), (230, -145.6), (235, -146.4), (240, -147.4), (245, -148.6), (250, -149.9), (255, -151.3), (260, -152.7), (265, -154.4), (270, -156.2), (275, -158.1), (280, -160.2), (285, -162.7), (290, -165.3), (295, -168.1), (300, -171), (305, -174), (310, -177), (315, -179.9), (320, -183.2), (325, -185.8), (330, -188.7), (335, -191.2), (340, -193.3), (344, -195.2), (350, -197.5), (355, -199.2), (360, -200.9), (364.5, -202.5), (367.3, -203.7)]     # 分隔島的北緣，一路到貓雕像廣場的東尖
M_S = [(196, -148.9), (201, -148.6), (206, -147.4), (212, -146.4), (220, -146.2), (225, -146.5), (230, -147.1), (235, -147.9), (240, -148.9), (245, -150.1), (250, -151.4), (255, -152.8), (260, -154.3), (265, -155.9), (270, -157.7), (275, -159.6), (280, -161.7), (285, -164.2), (290, -166.8), (295, -169.6), (300, -172.5), (305, -175.5), (310, -178.5), (315, -181.5), (320, -184.9), (324, -187.3), (328, -190.2), (331.5, -193), (334.5, -195.8), (337, -198.4), (339, -200.6), (341, -203.4), (342.5, -206.6), (344, -210.2), (346, -213.6), (348, -216.8), (349.8, -219.7)]   # 南緣，到南尖
M_E = [(351.0, -219.9), (352.2, -217.9), (353.5, -215.5), (355.5, -212.8), (357, -211.2), (359.5, -209), (361.5, -206.9), (364.5, -205.2)]                                    # 東南緣（外面是白色斜線區）
TAR = {'road': _cr(T_NW) + [(286.5, -154.2), (296, -158.9), (304, -162.6), (307.5, -163.2)] + _cr(T_HOT) + _cr(T_TEO) + [(396.5, -289), (389, -290.5)] + _cr(T_TIP)[::-1] + [(371, -272.4)] + _cr(T_BANK)[::-1] + [(307, -191.5)] + _cr(T_MAJ)[::-1],
       'isles': [_cr(M_N) + _cr(M_E)[::-1] + _cr(M_S)[::-1]],
       'cut': [[(376, -195.8)] + [p for p in _cr(T_HOT) if p[0] > 376] + [(404, -198), (385, -190), (376, -188)]],             # Abell 三線道的圓頭多出來的一塊，還給人行道
       'ramps': [(346.8, -188.0, 1.75), (344.9, -195.6, 1.75), (344.7, -211.6, 1.75), (336.3, -212.7, 1.75)],                    # 行人穿越線的兩頭：沒有黑白路墩，直接走得上去
       'hatch': [(369.6, -204.6), (366, -206.8), (362.5, -209.6), (359.2, -213.4), (356.9, -217.6), (355.7, -222.4), (354.6, -227.6), (352.9, -224.6), (351.0, -219.9), (352.2, -217.9), (353.5, -215.5), (355.5, -212.8), (357, -211.2), (359.5, -209), (361.5, -206.9), (364.5, -205.2), (367.3, -203.7)]}
T_E = _off(_cr(M_N), 4.2)                                                    # 往東的中線：離島的邊 4.2 公尺
T_W = _off(_cr([p for p in M_S if p[0] < 343]), -4.2)
_t = lambda P, x0, x1: [p for p in P if x0 <= p[0] <= x1]                    # noqa: E731
_e1, _e2, _e3, _e4 = _t(T_E, 205, 262), _t(T_E, 262, 327), _t(T_E, 327, 350), _t(T_E, 350, 364)
_thin = lambda P: [P[0]] + P[4:-3:4] + [P[-1]]                                # noqa: E731
REAL_PATH['68023792'] = ([(-73.5, -238.6), (-65.4, -238.1), (-64.8, -238.0), (-52.4, -238.2), (-41.5, -239.6), (-29.4, -242.8), (-12.5, -244.2), (5.2, -242.6), (21.0, -238.3), (81.0, -191.0), (96.5, -180.1), (119.8, -168.3), (172.2, -148.7), (192.6, -143.2), (203.5, -142.1)], 7.4, 2,
                         ([(203.5, -142.1)] + _thin(_e1), 8.2, 2), ([_e1[-1]] + _thin(_e2), 8.2, 2), ([_e2[-1]] + _thin(_e3), 8.4, 1), ([_e3[-1]] + _thin(_e4) + [(369, -198.8), (378, -201.2), (387.3, -203.6)], 8.2, 2))
REAL_PATH['1535315127'] = ([(527.6, -364.5), (513.8, -357.3), (500.5, -351.1), (473.1, -335.6), (446.4, -322.5), (432.8, -315.6), (420.0, -309.1), (409.6, -300.5), (401.4, -295.1), (391.4, -285.7)], 7.6, 2,
                           ([(391.4, -285.7), (384.5, -278.5), (377.5, -270), (369.6, -260), (363, -250), (357.7, -240), (353.8, -232)], 13.3, 3))
_w1, _w2 = _t(T_W[::-1], 300, 343)[::1], _t(T_W[::-1], 203, 300)
REAL_PATH['68330050'] = ([(353.8, -232), (350.6, -231.6), (347.8, -225.4), (344.9, -219.4)], 8.2, 2, ([(344.9, -219.4), (340.6, -211.8)] + [_w1[0]], 8.2, 1), (_thin(_w1), 8.2, 2), ([_w1[-1]] + _thin(_w2) + [(202.0, -152.8)], 8.2, 2))
REAL_PATH['69063564'] = ([(359.4, -236), (357.8, -229), (357.9, -223), (359.2, -217.8), (361.5, -214.3), (364.8, -210.9), (369, -208.3), (374, -207), (382, -206.7), (392, -207.4)], 5.4, 1)
# 銀行（Wisma Bukit Mata）往西挪了 5 公尺（見後面），後巷跟著挪；前面不是巷子、是停車場
REAL_PATH['353474359'] = ([(331.9, -306.1), (298.3, -242.9), (297.4, -237.0), (298.6, -231.8)], 4.2, 1)
REAL_PATH['353474551'] = ([(331.9, -306.1), (334.2, -309.8), (338.0, -316.1)], 4.2, 1)
REAL_PATH['353475470'] = ([(377.9, -271.8), (370.6, -272.6), (365.6, -273.6), (361.5, -271.0)], 5.6, 1)
# Grand Margherita 門口：門廊前面的車道 7 公尺寬、停車場中間的車道
REAL_PATH['244904306'] = ([(405.3, -177.4), (395.0, -180.6), (385.0, -184.0), (375.0, -185.2), (360.0, -180.5), (353.2, -177.6)], 7.0, 1, ([(353.2, -177.6), (318.4, -155.6), (312.6, -153.2), (308.6, -155.0), (305.8, -160.0), (302.4, -166.7)], 3.4, 1))
REAL_ONLY = {'353474359'}                          # 只要新畫的那一段（原本是繞一圈的線，剩下的不接）
# Tun Jugah 的南面（使用者 2026-12-29 附 2026-02 街景：「tun jugah的另外一側你也沒有做好」）。這一帶都用大樓自己的座標寫：
# x 沿著正面往西、z 往北（正面的牆），原點 = 外框的西北角 (426.5, -229.1)，跟 js/lm/tun_jugah.js 的 T、js/lm/tj_lane.js 是同一套。位置是六張街景互相對過、再對衛星圖的。
TJ = lambda x, z: (round(426.5 - 0.8935 * x + 0.4491 * z, 2), round(-229.1 + 0.4491 * x + 0.8935 * z, 2))   # noqa: E731
TJ_LANE = [(-83.3, -29.7), (-43.0, -29.45), (-39.6, -29.8), (-36.9, -31.4), (-35.0, -34.6), (-33.95, -38.5), (-33.3, -43.0), (-32.8, -50.0), (-32.1, -60.0), (-31.5, -67.5)]   # 後巷往西、繞過歡樂茶室出到浮羅岸（單行，只能出來）
REAL_PATH['244904965'] = ([(493.2, -250.7), (489.2, -287.4), (488.5, -290.5), (487.6, -293.0)], 3.4, 1, ([(487.6, -293.0)] + [TJ(*q) for q in TJ_LANE[1:]], 4.2, 1))
REAL_PATH['244904843'] = ([(397.4, -291.8), (398.6, -284.0), (400.6, -274.5), (403.0, -264.9)], 3.4, 1)          # 西面的後巷南半段：往西讓三公尺，轉角的花槽和門廊的車道口才放得下（街景相機就開在這條線上）
REAL_NAME = {'129257599': 'Jalan Bukit Mata'}     # 地圖檔沒寫路名、街景上有的


def real_paths():
    for wid, n in REAL_NAME.items():
        if wid in WAYS: WAYS[wid][0].setdefault('name', n)
    # 換掉的那一段照 REAL_PATH；同一條路剩下的部分照原本的寬度接下去
    for wid, (tg, nds) in list(WAYS.items()):
        if wid not in REAL_PATH:
            yield wid, (tg, nds); continue
        new, w, lanes, *more = REAL_PATH[wid]
        yield wid, ({**tg, '_w': (w, lanes)}, [tuple(q) for q in new])
        for k, (new, w, lanes) in enumerate(more): yield f'{wid}{chr(98 + k)}', ({**tg, '_w': (w, lanes)}, [tuple(q) for q in new])   # 第二段（寬度不一樣）
        k = min(range(len(nds)), key=lambda i: math.dist(NODE[nds[i]], new[-1]))
        if k < len(nds) - 1 and wid not in REAL_ONLY: yield wid + 'r', (tg, [tuple(new[-1])] + list(nds[k + 1:]))


roads, peds = [], []
for wid, (tg, nds) in real_paths():
    h = tg.get('highway')
    if h not in WIDTH or wid in BRIDGE_IDS or tg.get('tunnel') or tg.get('area') == 'yes':
        continue
    pts = [NODE[n] if isinstance(n, str) else n for n in nds]
    if not any(inside(p, 60) for p in pts):
        continue
    one = tg.get('oneway') == 'yes' or tg.get('junction') == 'roundabout'
    w = WIDTH[h]
    if h in CAR:
        if tg.get('lanes'):
            w = int(tg['lanes']) * 3.3 + 0.8
        elif one and h in ('primary', 'secondary'):
            w = 7.6
        elif h == 'service':
            w = {'alley': 3.4, 'parking_aisle': 4.8, 'driveway': 3.6}.get(tg.get('service'), 4.2)
    lanes = int(tg['lanes']) if h in CAR and tg.get('lanes') else (max(1, round((w - 0.8) / 3.3)) if one else 2)
    if wid in REAL_LANES: w, lanes = REAL_LANES[wid]
    if tg.get('_w'): w, lanes = tg['_w']
    # 範圍外太遠的部分切掉
    run = []
    for p in pts + [None]:
        if p is not None and inside(p, 320):
            run.append(p)
        else:
            if len(run) > 1:
                rec = {'t': h, 'w': round(w, 1), 'p': flat(run)}
                if tg.get('name'):
                    rec['n'] = tg['name']
                    if STREET_ZH.get(tg['name']) or tg.get('name:zh-Hant'):
                        rec['z'] = STREET_ZH.get(tg['name']) or tg['name:zh-Hant']
                if one:
                    rec['o'] = 1
                if (tg.get('_w') and w < 6.4) or tg.get('name') == 'Jalan Wawasan': rec['k'] = 1      # 窄但是有路緣石的（貓柱東邊那一段、鳳山寺後面的 Jalan Wawasan）
                if h in CAR and lanes != 2:
                    rec['l'] = lanes
                if wid == '68023794':
                    rec['dbl'] = [2, 0.2, 77]      # 第 2、3 線道中間這一段是雙白線（不能變換車道）
                (roads if h in CAR else peds).append(rec)
            run = []
TAR_POLY = __import__('shapely.geometry', fromlist=['Polygon']).Polygon(TAR['road']).buffer(0)
for r in roads:                                                              # 路面由 TAR['road'] 給的那幾條：不自動加寬、不自動立路燈（路燈在分隔島上，js/lm/tar_street.js）
    if r['t'] in ('primary', 'primary_link') and TAR_POLY.buffer(1.0).contains(__import__('shapely.geometry', fromlist=['LineString']).LineString([(r['p'][i], r['p'][i + 1]) for i in range(0, len(r['p']), 2)])): r['sf'] = r['nl'] = 1
print('roads', len(roads), 'pedestrian ways', len(peds), 'TAR', sum(1 for r in roads if r.get('sf')))

# ------------------------------------------------------------ 建築
LEVELS = {'Hilton Kuching': 15, 'Riverside Majestic Hotel': 17, 'Harbour View Hotel': 14, 'Merdeka Palace Hotel & Suites': 16,
          'Abell Hotel': 12, 'Imperial Riverbank Hotel Kuching': 10, 'Menara SEDC': 10, 'Wisma Bukit Mata Kuching': 21,
          'Tun Jugah Mall': 7, 'Sarawak Plaza': 5, 'Centrepoint Shopping Centre': 4, 'Plaza Merdeka': 8, 'City Inn': 4,
          'Lagenda': 8, 'The Hills': 7, 'Plaza Aurora': 6, 'Wisma Hasil': 12, 'UTC Kuching (Urban Transformation Centre)': 6,
          'Yayasan Sarawak Building': 8, 'PELITA Car Park Complex': 5, 'Saujana Car Park Complex': 6, 'Sheraton Kuching Hotel': 10,
          'Riverside Shopping Complex': 4, 'Block G': 4, 'Electra House': 4}
HERITAGE = {'Old Court House', 'Fort Margherita', 'Kuching Square Tower', 'Round Tower', 'The Pavilion', 'Pejabat Pos Besar Kuching',
            'Chinese History Museum', 'Kuching Waterfront Management Office', 'Songket and Keringkam Gallery'}
ZH = {'Old Court House': '古晉舊法庭', 'Fort Margherita': '瑪格麗塔堡', 'Kuching Square Tower': '方塔', 'Round Tower': '圓塔',
      'Pejabat Pos Besar Kuching': '郵政總局', 'Chinese History Museum': '華族歷史文物館', 'Tua Pek Kong Temple': '大伯公廟',
      'Hong San Si Temple': '鳳山寺', 'Hiang Thian Siang Ti Temple': '上帝廟', 'Masjid India Bandar Kuching': '印度清真寺',
      'Sarawak State Assembly': '砂拉越州議會大廈', 'Plaza Merdeka': '獨立廣場購物中心', 'Padang Merdeka': '獨立廣場'}

river_mid_south = lambda p: line_dist(p, SOUTH) < line_dist(p, NORTH)  # noqa: E731


def is_north(p):
    # 在北岸線的北邊
    best, by = 1e9, 0
    for i in range(len(NORTH) - 1):
        a, b = NORTH[i], NORTH[i + 1]
        if min(a[0], b[0]) - 1 <= p[0] <= max(a[0], b[0]) + 1 and abs(b[0] - a[0]) > 1e-6:
            y = a[1] + (b[1] - a[1]) * (p[0] - a[0]) / (b[0] - a[0])
            if abs(p[1] - y) < best:
                best, by = abs(p[1] - y), y
    return p[1] > by if best < 1e9 else p[1] > 100


buildings, special = [], {}


def add_building(tg, poly, wid):
    if len(poly) < 3:
        return
    c = centroid(poly)
    if not inside(c, 120):
        return
    name, kind_tag, a = tg.get('name', ''), tg.get('building', 'yes'), abs(area(poly))
    if tg.get('man_made') == 'ceremonial_gate':
        special['gate'] = {'x': round(c[0], 1), 'y': round(c[1], 1), 'p': flat(poly)}
        return
    if name == 'Sarawak State Assembly':
        special['dun'] = {'p': flat(poly), 'x': round(c[0], 1), 'y': round(c[1], 1)}
        return
    north = is_north(c)
    if kind_tag == 'roof':
        kind, lv = 'roof', 1
    elif kind_tag == 'mosque':
        kind, lv = 'mosque', 2
    elif 'Temple' in name:
        kind, lv = 'temple', 1
    elif kind_tag == 'parking':
        kind, lv = 'parking', LEVELS.get(name, 4)
    elif name in HERITAGE or 'Cathedral' in name or tg.get('amenity') == 'school' or (north and a > 60):
        kind, lv = 'heritage', int(tg.get('building:levels', 2))
    elif name in LEVELS or kind_tag in ('hotel', 'office') or tg.get('tourism') == 'hotel' or a > 5200:
        kind, lv = 'modern', LEVELS.get(name, int(tg.get('building:levels', 0)) or (5 if a > 5200 else 8))
    elif kind_tag in ('toilets',) or a < 45:
        kind, lv = 'small', 1
    else:
        kind = 'shophouse'
        lv = int(tg.get('building:levels', 0)) or (2 if (c[0] < -60 and random.random() < 0.7) else 3)
        if lv > 4:
            kind = 'modern'
    if tg.get('building:levels') and kind in ('modern', 'heritage'):
        lv = int(tg['building:levels'])
    rec = {'k': kind, 'lv': lv, 'p': flat(poly), 'id': int(wid) % 100000}
    if name:
        rec['n'] = name
        if zh(tg) or name in ZH:
            rec['z'] = ZH.get(name) or zh(tg)
    buildings.append(rec)


for wid, (tg, nds) in WAYS.items():
    if 'building' in tg:
        add_building(tg, ring([NODE[n] for n in nds]), wid)
for rel in root.findall('relation'):
    tg = tags(rel)
    if tg.get('type') == 'multipolygon' and 'building' in tg:
        for m in rel.findall('member'):
            if m.get('role') == 'outer' and m.get('ref') in WAYS:
                add_building(tg, ring(pts_of(m.get('ref'))), m.get('ref'))
# 只標成「場地」的廟：把範圍縮小當成建築
for wid, (tg, nds) in WAYS.items():
    if 'building' not in tg and tg.get('amenity') == 'place_of_worship' and 'Temple' in tg.get('name', ''):
        poly = ring([NODE[n] for n in nds])
        c = centroid(poly)
        add_building({'name': tg['name'], 'building': 'yes'}, [(c[0] + (p[0] - c[0]) * 0.72, c[1] + (p[1] - c[1]) * 0.72) for p in poly], wid)
print('buildings', len(buildings), {k: sum(1 for b in buildings if b['k'] == k) for k in sorted({b['k'] for b in buildings})}, 'special', list(special))

# ------------------------------------------------------------ 綠地、停車場、碼頭、行樹
parks, parking, piers, tree_rows = [], [], [], []
for wid, (tg, nds) in WAYS.items():
    pts = [NODE[n] for n in nds]
    if not any(inside(p, 40) for p in pts):
        continue
    if tg.get('leisure') in ('park', 'pitch') or tg.get('landuse') in ('grass', 'recreation_ground') or tg.get('natural') == 'wood':
        if len(pts) > 3 and pts[0] == pts[-1]:
            parks.append({'p': flat(ring(pts)), 'n': tg.get('name', ''), 'w': 1 if tg.get('natural') == 'wood' else 0})
    elif tg.get('amenity') == 'parking' and 'building' not in tg and len(pts) > 3 and pts[0] == pts[-1]:
        parking.append(flat(ring(pts)))
    elif tg.get('man_made') == 'pier':
        piers.append(flat(pts))
    elif tg.get('natural') == 'tree_row':
        tree_rows.append(pts)

# ------------------------------------------------------------ 佔用圖（1 px = 1 m），用來擺樹、甘榜屋、出生點
PAD = 160
GW, GH = int(2 * (HX + PAD)), int(2 * (HY + PAD))
occ = Image.new('L', (GW, GH), 0)
dr = ImageDraw.Draw(occ)


def px(p):
    return (p[0] + HX + PAD, GH - (p[1] + HY + PAD))


def unflat(f):
    return [(f[i], f[i + 1]) for i in range(0, len(f), 2)]


water = SOUTH + NORTH[::-1]
dr.polygon([px(p) for p in water], fill=3)
for r in roads + peds:
    dr.line([px(p) for p in unflat(r['p'])], fill=1, width=int(r['w'] + 3), joint='curve')
for b in buildings:
    dr.polygon([px(p) for p in unflat(b['p'])], fill=2)
for k in special.values():
    dr.polygon([px(p) for p in unflat(k['p'])], fill=2)
dr.line([px(p) for p in bridge], fill=1, width=8)
OCC = occ.load()


def free(p, r=2, ok=(0,)):
    x, y = px(p)
    for dx in (-r, 0, r):
        for dy in (-r, 0, r):
            xx, yy = int(x + dx), int(y + dy)
            if not (0 <= xx < GW and 0 <= yy < GH) or OCC[xx, yy] not in ok:
                return False
    return True


def claim(p, r):
    x, y = px(p)
    dr.ellipse([x - r, y - r, x + r, y + r], fill=4)


def poly_contains(poly, p):
    c = False
    for i in range(len(poly)):
        a, b = poly[i], poly[(i + 1) % len(poly)]
        if (a[1] > p[1]) != (b[1] > p[1]) and p[0] < a[0] + (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]):
            c = not c
    return c


def along(line, step, offset=0.0):
    """沿折線每 step 公尺取一點，回傳 (點, 方向)。offset > 0 往左偏。"""
    out, carry = [], step / 2
    for i in range(len(line) - 1):
        a, b = line[i], line[i + 1]
        L = math.dist(a, b)
        if L < 1e-6:
            continue
        ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
        d = carry
        while d < L:
            out.append(((a[0] + ux * d - uy * offset, a[1] + uy * d + ux * offset), (ux, uy)))
            d += step
        carry = d - L
    return out


# 甘榜屋：北岸的路兩旁
houses = []
for r in roads:
    line = unflat(r['p'])
    if r['t'] not in ('residential', 'service', 'unclassified', 'track') or not is_north(line[len(line) // 2]):
        continue
    for side in (1, -1):
        for p, u in along(line, 11 + random.random() * 2, side * (r['w'] / 2 + 6)):
            if not inside(p, -8) or not is_north(p) or not free(p, 4) or random.random() < 0.1:
                continue
            houses.append([round(p[0], 1), round(p[1], 1), round(math.atan2(u[1], u[0]), 2), round(6.5 + random.random() * 3, 1), round(7.5 + random.random() * 3.5, 1), random.randrange(6)])
            claim(p, 6)
print('kampung houses', len(houses))

# 樹：0 椰樹、1 雨樹、2 小樹
trees = []


def tree(p, kind, r=3):
    if inside(p, -3) and free(p, 2):
        trees.append([round(p[0], 1), round(p[1], 1), kind, round(0.8 + random.random() * 0.5, 2)])
        claim(p, r)


for row in tree_rows:
    for p, _ in along(row, 9):
        tree(p, 1)
for p, _ in along(SOUTH, 15, -7):  # 河濱步道
    if p[0] < 420:
        tree(p, 0 if random.random() < 0.65 else 1)
for pk in parks:
    poly = unflat(pk['p'])
    xs, ys = [p[0] for p in poly], [p[1] for p in poly]
    n = int(abs(area(poly)) / (160 if pk['w'] else 420))
    edge_only = 'Padang' in pk['n']
    for _ in range(n * 6):
        if n <= 0:
            break
        p = (random.uniform(min(xs), max(xs)), random.uniform(min(ys), max(ys)))
        if not poly_contains(poly, p):
            continue
        if edge_only and line_dist(p, poly + [poly[0]]) > 9:
            continue
        before = len(trees)
        tree(p, 1 if random.random() < 0.6 else 2, 4)
        n -= len(trees) - before
for _ in range(5200):  # 北岸的樹林
    p = (random.uniform(-HX, HX), random.uniform(-HY, HY))
    if is_north(p) and len(trees) < 760:
        tree(p, random.choice((0, 0, 1, 2, 2)), 4)
south_extra = 0
for _ in range(3000):  # 南岸零星的樹
    p = (random.uniform(-HX, HX), random.uniform(-HY, HY))
    if not is_north(p) and south_extra < 90 and free(p, 4):
        before = len(trees)
        tree(p, random.choice((0, 1, 2)), 5)
        south_extra += len(trees) - before
print('trees', len(trees))

# ------------------------------------------------------------ 地標、出生點
pois = []
for nid, tg in NODETAGS.items():
    p = NODE[nid]
    if not inside(p):
        continue
    n = tg.get('name', '')
    if tg.get('tourism') == 'artwork' and 'Cat' in n and 'artwork' not in n:
        pois.append({'k': 'cat', 'x': round(p[0], 1), 'y': round(p[1], 1), 'n': 'Cat Statue', 'z': '貓雕像'})
    elif 'Flag Pole' in n:
        pois.append({'k': 'flag', 'x': round(p[0], 1), 'y': round(p[1], 1), 'n': 'Ibu Pertiwi', 'z': '大旗桿'})
    elif n == 'Kuching Sign':
        pois.append({'k': 'sign', 'x': round(p[0], 1), 'y': round(p[1], 1), 'n': 'Kuching Sign', 'z': ''})
    elif n == 'Brooke Memorial':
        pois.append({'k': 'memorial', 'x': round(p[0], 1), 'y': round(p[1], 1), 'n': n, 'z': '布洛克紀念碑'})
for b in buildings:
    if b.get('n') and (b['k'] in ('heritage', 'temple', 'mosque') or b['n'] in ZH):
        c = centroid(unflat(b['p']))
        pois.append({'k': 'place', 'x': round(c[0], 1), 'y': round(c[1], 1), 'n': b['n'], 'z': b.get('z', '')})
for pk in parks:
    if pk['n'] in ZH:
        c = centroid(unflat(pk['p']))
        pois.append({'k': 'place', 'x': round(c[0], 1), 'y': round(c[1], 1), 'n': pk['n'], 'z': ZH[pk['n']], 'r': 90})
if 'dun' in special:
    pois.append({'k': 'place', 'x': special['dun']['x'], 'y': special['dun']['y'], 'n': 'Dewan Undangan Negeri Sarawak', 'z': '砂拉越州議會大廈', 'r': 110})
if 'gate' in special:
    pois.append({'k': 'place', 'x': special['gate']['x'], 'y': special['gate']['y'], 'n': 'Carpenter Street', 'z': '亞答街牌坊', 'r': 30})
mid = bridge[len(bridge) // 2]
pois.append({'k': 'place', 'x': round(mid[0], 1), 'y': round(mid[1], 1), 'n': 'Jambatan Darul Hana', 'z': '達魯哈納橋', 'r': 150})


def road_named(name):
    best = None
    for r in roads:
        if r.get('n') == name:
            line = unflat(r['p'])
            if not inside(line[len(line) // 2], -25):
                continue
            L = sum(math.dist(line[i], line[i + 1]) for i in range(len(line) - 1))
            if best is None or L > best[0]:
                best = (L, r, line)
    return best


def park_spot(name, frac, kind, color=None, side=1):
    got = road_named(name)
    if not got:
        return None
    L, r, line = got
    d, acc = L * frac, 0
    for i in range(len(line) - 1):
        a, b = line[i], line[i + 1]
        s = math.dist(a, b)
        if acc + s >= d and s > 0:
            t = (d - acc) / s
            ux, uy = (b[0] - a[0]) / s, (b[1] - a[1]) / s
            off = side * (r['w'] / 2 - (0.6 if kind == 'scooter' else 1.15))
            p = (a[0] + (b[0] - a[0]) * t - uy * off, a[1] + (b[1] - a[1]) * t + ux * off)
            rec = {'k': kind, 'x': round(p[0], 1), 'y': round(p[1], 1), 'h': round(math.atan2(ux, -uy), 3)}
            if color:
                rec['c'] = color
            return rec, (ux, uy), r
        acc += s
    return None


spawns = []
start = None
got = park_spot('Jalan Main Bazaar', 0.42, 'scooter')
if got:
    # 第 37 版：起點搬到靠河的車道邊、順著車流往東（開場鏡頭從空拍沿著河飛過來，正好落在主角背後；右邊就是整排店屋）
    got[0].update(x=-250.0, y=-99.9, h=1.1)
    spawns.append(got[0])
    u = got[1]
    line_of_start = unflat(got[2]['p'])
    start_clear = got[2]['w'] / 2 + 1.5
    car = park_spot('Jalan Main Bazaar', 0.47, 'car', 0x2460c8)
    spawns.append(car[0])
    # 玩家站在靠河的那一側人行道
    sx, sy = got[0]['x'], got[0]['y']
    cands = []
    for side in (1, -1):
        for d in (4.5, 6, 8, 10):
            p = (sx - u[1] * side * d + u[0] * 2.5, sy + u[0] * side * d + u[1] * 2.5)
            if free(p, 1, (0, 1)) and line_dist(p, line_of_start) > start_clear:
                cands.append(p)
                break
    if cands:
        p = min(cands, key=lambda q: line_dist(q, SOUTH))  # 靠河的那一側
        start = {'x': round(p[0], 1), 'y': round(p[1], 1)}
for name, frac, kind, color in [('Jalan Padungan', 0.3, 'car', 0xd9d6cf), ('Jalan Padungan', 0.62, 'scooter', None),
                                ('Jalan Carpenter', 0.5, 'scooter', None), ('Jalan Tunku Abdul Rahman', 0.35, 'car', 0xb3261e),
                                ('Jalan Gambier', 0.5, 'car', 0x2f7d4f), ('Jalan India', 0.5, 'scooter', None),
                                ('Jalan Ewe Hai', 0.4, 'car', 0xe0a11b), ('Lorong Gersik 3', 0.5, 'scooter', None),
                                ('Jalan Song Thian Cheok', 0.5, 'car', 0x4a4f57), ('Lebuh Wayang', 0.5, 'scooter', None)]:
    g = park_spot(name, frac, kind, color)
    if g and inside((g[0]['x'], g[0]['y']), -15):
        spawns.append(g[0])
print('spawns', len(spawns), 'start', start)

# ------------------------------------------------------------ 後處理：印度街（Jalan India）
# 這一段放在最後、不用亂數，前面照亂數擺的樹、甘榜屋、出生點才不會跟著變。
# OSM 把印度街畫成一整片「行人徒步區」（highway=pedestrian + area=yes，有頂蓋），兩側的店屋各畫成一大塊：
# 以前徒步區整個被跳過、兩大塊因為面積太大被當成五層樓的現代大樓，印度街等於不存在。
from shapely.geometry import Polygon as SPoly, LineString as SLine, Point as SPoint   # noqa: E402
from shapely.geometry.polygon import orient   # noqa: E402

BLOCK_LEVELS = {89135: 2, 89138: 2}     # 印度街北側、甘蜜街南側：兩排背靠背的兩層店屋
CUT_LANES = {'196047762': 3.4}          # 印度清真寺巷（Indian Mosque Lane）：從印度街穿過店屋通到甘蜜街的窄巷，把它經過的房子切開
for bid, lv in BLOCK_LEVELS.items():
    hit = [b for b in buildings if b['id'] == bid]
    assert len(hit) == 1, bid
    hit[0]['k'], hit[0]['lv'] = 'shophouse', lv
used = {b['id'] for b in buildings}


def cut_out(shape, label, skip=None):
    """把 shape 這塊範圍從它壓到的店屋（或現代大樓、小屋）挖掉；一棟被切成幾塊就變成幾棟。"""
    out = []
    for b in buildings:
        poly = SPoly(unflat(b['p'])).buffer(0)
        if b is skip or b['k'] not in ('shophouse', 'modern', 'small') or not poly.intersects(shape) or poly.intersection(shape).area < 1:
            out.append(b)
            continue
        rest = poly.difference(shape)
        parts = sorted([g for g in getattr(rest, 'geoms', [rest]) if g.geom_type == 'Polygon' and g.area > 30], key=lambda g: -g.area)
        for k, g in enumerate(parts):
            rec = dict(b)
            rec['p'] = flat(list(orient(g.simplify(0.05), 1.0).exterior.coords)[:-1])
            if k:
                nid = b['id']
                while nid in used:
                    nid = (nid + 7919) % 100000
                used.add(nid)
                rec['id'] = nid
            out.append(rec)
        print(f"{label} cut building {b['id']} ({b['k']}) into {len(parts)} parts: {[round(g.area) for g in parts]} m2")
    buildings[:] = out


for wid, width in CUT_LANES.items():
    pts = pts_of(wid)
    ext = lambda a, b, d: (a[0] + (a[0] - b[0]) / math.dist(a, b) * d, a[1] + (a[1] - b[1]) / math.dist(a, b) * d)  # noqa: E731
    cut_out(SLine([ext(pts[0], pts[1], 4)] + pts + [ext(pts[-1], pts[-2], 4)]).buffer(width / 2, cap_style=2, join_style=2), f'lane {wid}')

# 上帝廟（亞答街）：OSM 只畫了「場地」，前面的規則把場地縮成 0.72 倍當成建築，結果整間縮進店屋街區裡、臨街那面被店屋擋住。
# 它的場地本來就從亞答街邊一路往後，所以改回整塊場地，並把它從所在的店屋街區挖掉（廟兩側變成跟店屋共用的牆）。
TEMPLE_SITES = {'1388134054'}
for wid in TEMPLE_SITES:
    tg = WAYS[wid][0]
    hit = [b for b in buildings if b.get('n') == tg['name']]
    assert len(hit) == 1, tg['name']
    site = SPoly(ring(pts_of(wid))).buffer(0)
    hit[0]['p'] = flat(list(orient(site, 1.0).exterior.coords)[:-1])
    cut_out(site.buffer(0.12, join_style=2), f"temple {tg['name']}", skip=hit[0])

plazas = []
for wid, (tg, nds) in WAYS.items():
    if tg.get('highway') != 'pedestrian' or tg.get('area') != 'yes':
        continue
    poly = SPoly(ring([NODE[n] for n in nds])).buffer(0)
    if not inside(poly.centroid.coords[0], 40) or poly.area < 80:
        continue
    # 中線：沿著長邊每隔幾公尺切一刀，取每一刀的中點
    rect = list(poly.minimum_rotated_rectangle.exterior.coords)
    e1, e2 = (rect[1][0] - rect[0][0], rect[1][1] - rect[0][1]), (rect[2][0] - rect[1][0], rect[2][1] - rect[1][1])
    u = e1 if math.hypot(*e1) >= math.hypot(*e2) else e2
    L = math.hypot(*u)
    u = (u[0] / L, u[1] / L)
    c0 = poly.minimum_rotated_rectangle.centroid.coords[0]
    mid, widths = [], []
    n = max(2, int(L // 6))
    for i in range(n + 1):
        t = -L / 2 + 1.5 + (L - 3) * i / n
        q = (c0[0] + u[0] * t, c0[1] + u[1] * t)
        cut = SLine([(q[0] - u[1] * 300, q[1] + u[0] * 300), (q[0] + u[1] * 300, q[1] - u[0] * 300)]).intersection(poly)
        segs = [g for g in getattr(cut, 'geoms', [cut]) if g.geom_type == 'LineString' and g.length > 0.5]
        if not segs:
            continue
        g = max(segs, key=lambda s: s.length)
        mid.append(g.interpolate(0.5, normalized=True).coords[0])
        widths.append(g.length)
    line = list(SLine(mid).simplify(0.4).coords)
    w = round(sorted(widths)[len(widths) // 2], 1)
    name = tg.get('name', '')
    rec = {'t': 'pedestrian', 'w': w, 'p': flat(line), 'a': 1}      # a：這條「路」其實是一片徒步區，鋪面照 plazas 裡的外框畫，中線只拿來查街名、畫小地圖
    if name:
        rec['n'] = name
        if STREET_ZH.get(name) or zh(tg):
            rec['z'] = STREET_ZH.get(name) or zh(tg)
    peds.append(rec)
    plazas.append({'p': flat(list(orient(poly, 1.0).exterior.coords)[:-1]), 'n': name, 'cov': 1 if tg.get('covered') == 'yes' else 0, 'w': w, 'c': flat(line)})
    before = len(trees)
    keep = poly.buffer(2.5)
    trees[:] = [t for t in trees if not keep.contains(SPoint(t[0], t[1]))]
    print(f"plaza {name!r}: {round(poly.area)} m2, centre line {len(line)} pts / {round(SLine(line).length)} m, width {w} m, removed {before - len(trees)} trees")

# ------------------------------------------------------------ 後處理：貓柱
# 浮羅岸路口那一個「貓雕像」其實是貓柱（Tugu Kucing：四隻白貓圍著一根柱子；使用者 2026-12-27 附街景要求照樣子做）。
# OSM 兩個都只標成貓雕像；這裡把它的名字改掉，遊戲照名字換成貓柱的模型（js/lm/cat_column.js）。另一個是貓家族雕像，照舊。
for q in pois:
    if q['k'] == 'cat' and math.dist((q['x'], q['y']), (550.0, -365.3)) < 6:
        q['n'], q['z'], q['col'] = 'Cat Column', '貓柱', 1
        q['x'], q['y'] = 549.7, -365.7        # 第 29 版：照衛星圖量的位置（台座四個角離路緣石都有 0.8 公尺以上）
# 喜來登（使用者同一天要求加進去，js/lm/sheraton.js）：走近時畫面上也報它的名字
# 地圖檔裡沒有的建築：對著衛星圖把外框描出來補上（東, 北；逆時針）
# Riverside Majestic 的 Astana Wing（Jalan Tunku Abdul Rahman 和 Jalan Borneo 的轉角，Hilton 對面）：比較新的樓，OSM 檔裡那一塊是空的。
# 使用者 2026-12-27 附街景要求加（js/lm/riverside_majestic.js）。
EXTRA_BUILDINGS = [
    {'id': 3010, 'k': 'modern', 'lv': 18, 'n': 'Riverside Majestic Hotel Astana Wing',
     'p': [(155.5, -205.5), (184, -207), (189.5, -189), (194.5, -170), (188, -168), (177, -167.5), (167.5, -169), (161, -172.5), (157, -178), (155.5, -186)]},
    # 第 24 版：沿著街景走的時候發現的（位置是從街景、空拍三角測量的，誤差 4 公尺左右；都在玩家走得到的範圍南邊外面，是看得到的天際線）
    {'id': 3011, 'k': 'modern', 'lv': 22, 'n': 'Gateway Kuching', 'p': [(322, -460), (386, -455), (388, -440), (325, -438)]},
    {'id': 3012, 'k': 'modern', 'lv': 9, 'n': '華商大廈', 'p': [(250, -457), (276, -457), (276, -431), (250, -431)]},
    {'id': 3013, 'k': 'modern', 'lv': 6, 'n': 'SEGi College Sarawak', 'p': [(279, -457), (318, -458), (318, -438), (279, -438)]},
    {'id': 3014, 'f': 'borneo_museum', 'k': 'modern', 'lv': 8, 'n': 'Borneo Cultures Museum', 'p': [(-747, -437), (-783, -425), (-813, -402), (-833, -447), (-855, -481), (-822, -504), (-789, -516), (-771, -482)]},
    {'id': 3015, 'f': 'open_market', 'k': 'modern', 'lv': 1, 'n': 'Open Air Market', 'p': [(-789, -61), (-773, -61), (-773, -45), (-789, -45)]},
    {'id': 3016, 'f': 'astana', 'k': 'modern', 'lv': 2, 'n': 'The Astana', 'p': [(-482, 430), (-394, 430), (-394, 466), (-482, 466)]},   # 砂拉越總督府：真正的位置在地圖北界外面，當背景
    {'id': 3017, 'f': 'st_mary_hall', 'k': 'modern', 'lv': 1, 'n': "St Mary's Hall", 'p': [(-250, -378), (-215, -361), (-221, -349), (-256, -366)]},        # 聖瑪麗小學的風雨操場（開放的棚子）
    # 第 27 版：沿街抄店名的時候發現地圖檔裡缺的店屋（refs/shops/NOTES_B.md「資料裡缺的建築」；外框照路邊推的，不是量的）
    {'id': 3018, 'k': 'shophouse', 'lv': 2, 'n': '', 'p': [(628.4, -393.4), (663.2, -398.6), (660.6, -416.4), (625.8, -411.2)]},          # 浮羅岸路尾南側一整排兩層店屋（照衛星圖對過：騎樓就在路緣石後面）
    {'id': 3027, 'f': 'hotlink_corner', 'k': 'shophouse', 'lv': 2, 'n': '', 'p': [(598.15, -367.6), (603.1, -368.27), (605.7, -349.2), (606.3, -341.7), (601.4, -341.0)]},   # Boonia 隔壁、小巷口的那一間：樓下 Hotlink、樓上刺青店（地圖檔的外框少畫了這一間）
    {'id': 3040, 'f': 'huan_loke', 'k': 'shophouse', 'lv': 2, 'n': '', 'p': [TJ(*q) for q in ((-44.0, -59.6), (-55.0, -59.6), (-49.4, -37.2), (-42.9, -37.2), (-42.6, -36.3), (-37.95, -36.3), (-39.0, -39.7))]},   # 歡樂茶室 Huan Loke Cafe：浮羅岸這一排最西邊的兩間（地圖檔的外框少畫了；紅山牆朝著 Tun Jugah 的車道）
    {'id': 3019, 'k': 'shophouse', 'lv': 2, 'n': '', 'p': [(687, -408.5), (695, -411), (702, -415.5), (708, -421.5), (713, -428.5), (700, -437), (692, -428), (684, -424)]},
    {'id': 3020, 'k': 'shophouse', 'lv': 2, 'n': '', 'p': [(716, -433), (758, -497), (744.6, -505.8), (702.6, -441.8)]},
    {'id': 3021, 'k': 'shophouse', 'lv': 4, 'n': '', 'p': [(-89.9, -402.8), (-74.5, -412), (-81.2, -423.2), (-96.6, -414)]},      # Green Hill 裡面：文華酒店（白色四層）
    {'id': 3022, 'k': 'shophouse', 'lv': 4, 'n': '', 'p': [(-113, -430.4), (-104.6, -418), (-93.8, -425.3), (-102.3, -437.7)]},   # 粉紅色四層樓，樓下是 555 Mini Market
]
for eb in EXTRA_BUILDINGS:
    if eb.get('f') and not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../js/lm', eb['f'] + '.js')):
        continue   # 造型還沒做好的先不放（不然會變成一塊通用的方塊大樓）
    q = eb['p']
    if sum(q[i][0] * q[(i + 1) % len(q)][1] - q[(i + 1) % len(q)][0] * q[i][1] for i in range(len(q))) < 0:
        q = q[::-1]
    buildings.append({'k': eb['k'], 'lv': eb['lv'], 'p': flat(q), 'id': eb['id'], 'n': eb['n']})
    trees[:] = [t for t in trees if not SPoly(q).buffer(2).contains(SPoint(t[0], t[1]))]
# 其實連在一起的建築群：外框合成一塊，交給同一個地標去蓋（另一棟從資料裡拿掉）
# Riverbank Suites + Imperial Riverbank Hotel Kuching：同一棟粉橘色的大樓，入口雨遮就在兩塊外框的交界上（js/lm/riverbank.js）
# Riverside Majestic 主樓（77301）整個落在商場的外框裡、西邊那塊停車樓也連在一起：三塊當成一個地標（js/lm/riverside_main.js，第 24 版）
MERGE = {4728: [62235], 68586: [97322]}
buildings[:] = [b for b in buildings if b.get('id') not in (42747, 77301, 7280, 7281, 7282, 7283, 7284, 7285)]   # 728x：OSM 標成總督府的古蹟，其實是苗圃的黑網棚（街景看到的）   # SEDC 辦公樓由 Sarawak Plaza 那個檔一起蓋；商場的外框一個點都不要動（模型照頂點順序對位）
for b in buildings:                      # OSM 把這家飯店畫成兩塊，建築那一塊沒有名字（js/lm/grand_margherita.js，同一天）
    if b.get('id') == 88972: b['n'] = 'Grand Margherita Hotel'
    if b.get('id') == 88667: b['n'] = 'Sarawak Steamship'
    if b.get('id') == 99003: b['n'], b['lv'] = 'The Marian', 2      # 以前照面積猜成八層樓，其實是兩層的黑白木構洋房
    if b.get('id') == 28839: b['lv'] = 6
    if b.get('id') == 30758: b['n'] = 'Masjid Hidayatul Rahman'
# 第 27 版：街景看到的樓層和樣子跟猜的差很多的（refs/shops/NOTES_B.md）
SURVEYED = {39777: ('shophouse', 4), 17818: ('shophouse', 2), 17817: ('modern', 3), 98032: ('shophouse', 5), 81997: ('shophouse', 2), 25966: ('modern', 7), 40643: ('shophouse', 4), 40688: ('shophouse', 4), 13581: ('shophouse', 1), 79082: ('shophouse', 1)}
buildings[:] = [b for b in buildings if b.get('id') != 90370]   # 不是樓，是停車場和小木屋旁邊的草坡
for b in buildings:
    if b.get('id') in SURVEYED: b['k'], b['lv'] = SURVEYED[b['id']]
# Wisma Bukit Mata（渣打銀行那棟）：地圖檔的外框是照傾斜的空拍描的，離馬路太近。衛星圖扣掉樓高的視差（樓身正面）、街景量的距離都對到西北西 5 公尺；前面才放得下停車場
BANK_D = (-4.7, 1.9)
for b in buildings:
    if b.get('id') == 97349: b['p'] = flat([(x + BANK_D[0], y + BANK_D[1]) for x, y in unflat(b['p'])])
# Tun Jugah（40273）：南翼照街景重量（以前整塊往西偏了兩公尺、門廊那一塊當成實心的）；門廊底下車子開得過去，不算在外框裡
for b in buildings:
    if b.get('id') == 40273:
        b['p'] = flat([(484.6, -258.3), (426.5, -229.1), (424.1, -228.5), (422.0, -229.1)] + [TJ(*q) for q in (
            (2.6, -8.0), (2.4, -21.0), (0.9, -21.0), (0.9, -43.7), (-2.0, -43.7), (-2.0, -54.15), (-9.4, -54.15), (-9.4, -53.0), (-18.8, -53.0), (-18.8, -54.15), (-24.8, -54.15), (-24.8, -25.6))] + [(482.6, -286.9), (487.1, -285.7), (489.5, -270.9), (480.5, -266.5)])
# Plaza Aurora（37204）：衛星圖上的白屋頂比 OSM 的外框往東北、東南多出幾公尺，而且沒有那個缺口
for b in buildings:
    if b.get('id') == 37204:
        u = SPoly(unflat(b['p'])).buffer(0).union(SPoly([(-566, -356), (-531, -378), (-541, -394), (-577, -374)])).buffer(0.6, join_style=2).buffer(-0.6, join_style=2).simplify(0.5)
        b['p'] = flat([(round(x, 1), round(y, 1)) for x, y in list(u.exterior.coords)[:-1]]); b['lv'] = 4
# 大伯公廟（81302）：OSM 的外框只有主殿＋後棚那一塊。第 27 版照實際的整組重蓋（九龍壁、平台、主殿、戲台、山門、慈善會），
# 外框換成整組的外圍（NOTES_tpk.md 量的座標，加上 js/lm/tpk_plan.js 的 SHIFT）
for b in buildings:
    if b.get('id') == 81302:
        b['p'] = flat([(round(x + 2.5, 1), round(y - 2.0, 1)) for x, y in reversed([
            (-64.8, -284.3), (-71.9, -270.8), (-72.8, -267.3), (-72.3, -264.1), (-71.2, -259.8), (-69.2, -255.9), (-66.4, -252.3), (-62.9, -249.9), (-59.7, -249.0), (-55.8, -249.4),
            (-52.2, -250.3), (-48.7, -251.9), (-40.0, -258.2), (-34.0, -265.2), (-32.1, -270.1), (-38.6, -274.2), (-39.6, -283.4), (-46.3, -292.3), (-53.6, -296.9)])])
for keep, others in MERGE.items():
    kb = next(b for b in buildings if b.get('id') == keep)
    u = SPoly(unflat(kb['p'])).buffer(0.15)
    for oid in others:
        ob = next(b for b in buildings if b.get('id') == oid)
        u = u.union(SPoly(unflat(ob['p'])).buffer(0.15))
        buildings.remove(ob)
    u = orient(u.buffer(-0.15).simplify(0.25), 1.0)
    kb['p'] = flat([(round(x, 1), round(y, 1)) for x, y in list(u.exterior.coords)[:-1]])
# Riverside Majestic（第 36 版）：正面的外框換成量出來的（OSM 描的是衛星圖上往外倒的屋頂），前面的平台才鋪得到牆腳
MAJ = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'majestic.json'), encoding='utf-8'))
_g = SPoly(MAJ['isle']).buffer(-0.88, quad_segs=8).buffer(0.88, quad_segs=8).simplify(0.012); MAJ['isle'] = [[round(x, 2), round(y, 2)] for x, y in list(_g.exterior.coords)[:-1]]           # 車道中間的鋪面島：頭尾磨圓；tile = 島面的磚（留一圈水泥邊）
MAJ['tile'] = [[round(x, 2), round(y, 2)] for x, y in list(_g.buffer(-0.24, quad_segs=8).simplify(0.012).exterior.coords)[:-1]]
for b in buildings:
    if b.get('id') == 68586:
        b['p'] = flat([(184.0, -210.3), (233.5, -221.6), (226.8, -254.8), (279.5, -265.8)] + [tuple(q) for q in MAJ['rim']] + [(196.4, -168.2)])
# 名稱（或編號）→（顯示的名字, 中文, 半徑, 位置：不給就用外框中心）
NAMED = {
    'Sheraton Kuching Hotel': (None, '喜來登酒店', 75), 'Hilton Kuching': (None, '希爾頓酒店', 85), 'Riverside Majestic Hotel Astana Wing': (None, '', 60), 'Riverbank Suites': (None, '', 55),
    'Grand Margherita Hotel': (None, '', 60, (370.0, -163.0)), 'Sarawak Plaza': (None, '', 50), 'Tun Jugah Mall': ('Tun Jugah', '', 50),
    # 第 24 版：沿著街景自己找出來、照實蓋的
    'Riverside Shopping Complex': ('Riverside Majestic Hotel', '', 60, (262.0, -185.0)), 'Wisma Bukit Mata Kuching': ('Wisma Bukit Mata', '', 45, (348.0, -258.0)), 'Wisma Hasil': ('Bangunan HASIL', '', 40, (300.0, -312.0)),
    'UTC Kuching (Urban Transformation Centre)': ('UTC Sarawak', 'Topspot 美食中心', 65, (330.0, -345.0)),
    'Merdeka Palace Hotel & Suites': (None, '', 70, (-630.0, -365.0)), 'Plaza Aurora': (None, '', 40), 'Harbour View Hotel': (None, '', 50), 'PELITA Car Park Complex': ('Pelita Car Park', '', 45),
    'Yayasan Sarawak Building': ('Yayasan Sarawak', '', 45), 'Wisma Empire': (None, '', 35), 'Electra House': (None, '', 55), 'Saujana Car Park Complex': ('Bangunan Saujana', '', 45), 'Abell Hotel': (None, '', 40),
    'Sarawak Steamship': (None, '砂拉越輪船公司', 32), 'The Marian': (None, '', 35), 'Centrepoint Shopping Centre': ('Centrepoint', '中心点', 32), 'City Inn': (None, '古城大酒店', 30), 'Masjid Hidayatul Rahman': (None, '', 35),
    85008: ('Balai Polis Sentral', '中央警局', 34), 89505: ('James Brooke Bistro & Cafe', '', 28), 37280: ('Tune Hotel', '', 34, (144.0, -245.0)),   # 第 27 版
    'The Hills': ('The Hills · Pullman', '', 70, (184.0, -400.0)), 'Lagenda': (None, '', 50, (53.0, -400.0)), 'Borneo Cultures Museum': (None, '婆羅洲文化博物館', 80, (-770.0, -430.0)),
}
for b in buildings:
    key = b.get('n') if b.get('n') in NAMED else b.get('id')
    if key in NAMED:
        v = NAMED[key]
        c = v[3] if len(v) > 3 else centroid(unflat(b['p']))
        rec = {'k': 'place', 'x': round(c[0], 1), 'y': round(c[1], 1), 'n': v[0] or b['n'], 'r': v[2]}
        if v[1]:
            rec['z'] = v[1]
        pois.append(rec)

# ------------------------------------------------------------ 後處理：店屋前面的停車場
# 使用者 2026-12-27（附街景）：浮羅岸路口那一棟（張和興／McDonald's／MIXUE・Solarvest，建築 39823）「前面明明有一排停車場」，OSM 沒畫。
# 第 36 版整塊照 2026-02 街景重排：OSM 的外框是描衛星圖的屋頂（斜拍，屋頂往東偏了六公尺），東西又少了兩公尺多，結果後巷太窄停不了車、西邊停車場太深。
# 外框改成街景量的大小（29 × 20.8 公尺，東邊兩個角切掉），東牆往西退兩公尺；四周（西邊停車場、北邊單行小路、南邊停車格、後巷西半邊）鋪成連著的一整片柏油。
# _teo(u, v)：從西南角算起，u 往東（後巷）、v 往北（大馬路）。模型 js/lm/mcd_block.js、mcd_yard.js 用同一套尺寸，改了要一起改。
_teo = lambda u, v: (382.79 + 0.9534 * u + 0.3016 * v, -249.89 - 0.3016 * u + 0.9534 * v)   # noqa: E731
TEO_U, TEO_V = [0.9534, -0.3016], [0.3016, 0.9534]
TEO_BOX = [_teo(*q) for q in ((0, 29), (0, 0), (18.2, 0), (20.8, 1.8), (20.8, 26.8), (18.9, 29))]
TEO_APRON = SPoly([_teo(*q) for q in ((-2.3, 30.35), (-2.3, 1.2), (-0.4, -1.25), (18.6, -1.25), (20.95, 0.6), (20.95, 27.3), (19.4, 30.35))])      # 房子外面一圈：瓷磚地、水溝蓋、破水泥
TEO_YARD = SPoly([_teo(24, 36.2), _teo(0, 36.2), (387.5, -213.9), (380.8, -213.0), (376.4, -213.3), (373.6, -215.8), (370.9, -222.5), (368.4, -230.5), (366.7, -236.0), (367.9, -239.2), (370.1, -243.2), (372.8, -248.1), (375.5, -252.3),
                  (379.0, -257.0), (383.0, -261.9), (387.0, -266.7), (390.9, -265.8), (392.3, -267.5), (392.2, -271.0), (391.2, -273.2), (389.0, -273.8), (388.2, -276.8), (390.2, -280.0), (395.6, -285.6), (397.8, -290.4), (400.15, -284.0), (402.1, -274.5), (403.0, -264.9), (405.4, -260.1), (408, -255.5), (411.9, -241.6), (419.4, -225.3)])
_bs = [b for b in buildings if b['id'] == 39823]
assert len(_bs) == 1
_bs[0]['p'] = flat([(round(x, 2), round(y, 2)) for x, y in TEO_BOX])
_yard = TEO_YARD.difference(TEO_APRON)
for _half in (SPoly([(300, -400), (_teo(10, -80)), (_teo(10, 80)), (300, -100)]), SPoly([_teo(10, -80), (500, -400), (500, -100), _teo(10, 80)])):      # 中間有個洞（房子），切成兩半才是單純的多邊形
    for g in getattr(_yard.intersection(_half), 'geoms', [_yard.intersection(_half)]):
        if g.area > 1: parking.append(flat([(round(x, 2), round(y, 2)) for x, y in list(orient(g, 1.0).exterior.coords)[:-1]]))
for r in roads:                                                            # 車道的中線跟著改（單行：南口進來 → 停車場 → 北邊小路 → 後巷口出去）；柏油已經鋪滿，路寬只留車道
    if r['t'] == 'service' and abs(r['p'][0] - 403.0) < 0.2 and abs(r['p'][1] + 264.9) < 0.2 and len(r['p']) > 12:
        r['w'] = 3.0
        r['p'] = flat([(round(x, 1), round(y, 1)) for x, y in [(403.0, -264.9), (397.5, -263.3), (391.0, -261.1), (388.1, -257.3), (384.4, -254.1), (379.4, -252.4)] + [_teo(*q) for q in ((-6.8, 0.4), (-10.4, 6), (-10.6, 25), (-8.6, 30.8), (-3.5, 32.6), (2, 32.4), (18.9, 32.4))] + [(419.8, -224.8)]])
_row = lambda a, b, d, pitch, ln, **k: {'a': [round(c, 2) for c in _teo(*a)], 'b': [round(c, 2) for c in _teo(*b)], 'd': [round(c, 4) for c in d], 'pitch': pitch, 'len': ln, **k}   # noqa: E731
_neg = lambda d: [-c for c in d]   # noqa: E731
lot_rows = [_row((-4.95, 6.4), (-4.95, 28.6), _neg(TEO_U), 2.75, 5.0, f=92),                      # 店門口那一排：車頭朝外
            _row((-16.6, 9.0), (-16.6, 29.9), _neg(TEO_U), 2.6, 5.0, f=88),                       # 靠大馬路那一排：車頭朝草地
            _row((11.7, -3.8), (17.2, -3.8), TEO_V, 2.7, 4.8, f=100),                             # MIXUE 南邊兩格：車頭朝店
            {'a': [382.9, -257.7], 'b': [388.3, -264.2], 'd': [-0.77, -0.638], 'pitch': 2.75, 'len': 4.6, 'f': 100},      # 南口旁邊、靠樹籬的三格
            _row((-2.6, 35.1), (20.4, 35.1), TEO_U, 5.7, 2.0, f=100, par=1),                       # 北邊小路：靠草地停一排（沒有格子，只有 T 字線）
            _row((22.1, 3.2), (22.1, 24.6), TEO_V, 5.3, 2.0, f=100, par=1)]                       # 後巷：靠牆停一排，車頭朝北
LOT_LINES = {'y': [[*_teo(-1.6, 30.66), *_teo(19.4, 30.66)], [*_teo(-1.6, -1.58), *_teo(6.6, -1.58)], [*_teo(19.7, 30.5), *_teo(21.3, 27.6)]],      # 貼著水溝邊的黃線
             'w': [[*_teo(u, 34.0), *_teo(u, 35.0)] for u in (3.1, 8.8, 14.5)] + [[*_teo(u - 0.6, 34.0), *_teo(u + 0.6, 34.0)] for u in (3.1, 8.8, 14.5)]}
# 摩托車（東, 北, 車頭方向, 第幾種顏色）：MIXUE 門口停車場那一頭一排、東北角送餐的三台、南邊騎樓外一台。street.js 照著擺，可以騎走
BIKES = [[*(round(c, 2) for c in _teo(u, v)), round(math.degrees(math.atan2(*d)) + a, 1), c0] for u, v, d, a, c0 in
         ((-3.7, 0.9, _neg(TEO_U), 6, 0), (-3.6, 1.8, _neg(TEO_U), -4, 3), (-3.7, 2.7, _neg(TEO_U), 8, 5), (-3.6, 3.6, _neg(TEO_U), 0, 1), (-3.7, 4.6, _neg(TEO_U), -7, 2), (20.9, 29.3, TEO_U, -28, 4), (21.6, 28.3, TEO_U, -20, 1), (22.5, 27.4, TEO_U, -36, 6), (6.4, -2.35, TEO_V, 160, 0))]
print(f'#39823: yard {round(_yard.area)} m2, {len(lot_rows)} rows')

# Grand Margherita 門口那一排停車位（使用者 2026-12-28 的街景、衛星圖都有）：在飯店和它前面的車道中間，車頭朝飯店。
GM_LOT = {'road': ((318.5, -157.9), (350.0, -177.7)), 'in': (0.532, 0.847), 'near': 1.6, 'deep': 7.8, 'bay': 6.2}
_a, _b = GM_LOT['road']; _n = GM_LOT['in']; _at = lambda p, d: (p[0] + _n[0] * d, p[1] + _n[1] * d)   # noqa: E731
GM_POLY = SPoly([_at(_a, GM_LOT['near']), _at(_b, GM_LOT['near']), _at(_b, GM_LOT['deep']), _at(_a, GM_LOT['deep'])])
# 第 36 版（使用者 2026-12-29：「左邊那個hotel的停車場比例也不對，開衛星圖幫我調整吧」）：照衛星圖＋2026-02 街景重量——兩排車中間一條單行車道，南排車頭斜斜朝馬路，外面一條草帶；
# 西邊是 Riverbank Suites 門口整片柏油（沒有路緣石，車直接開進來），中間一塊紅磚；西北角還有一小塊停車場
HOTEL_LOT = [(309.6, -161.0), (309.6, -157.8), (313, -156.8), (315.5, -160.6), (318, -163.4), (322, -166.6), (326, -169.2), (330, -171.8), (334, -174.4), (338, -176.7), (342, -178.7), (346, -180.2), (350, -181.3), (354, -182.6),
             (357.6, -176.4), (354.8, -170.1), (333.2, -156.5), (331.6, -152.6), (333.2, -143.0), (327.6, -138.6), (325.4, -141.4), (322.0, -149.6), (318, -149.8), (311, -148.8), (302.4, -152.2), (290.2, -147.6), (287.0, -152.0), (290, -157.5), (298, -161.5), (304, -164.4), (308, -164.6)]
parking.append(flat(HOTEL_LOT))
lot_rows.append({'a': rnd(_at(_a, GM_LOT['bay'])), 'b': rnd(_at(_b, GM_LOT['bay'])), 'd': [0.391, 0.92], 'pitch': 2.7, 'len': 5.0, 'f': 82})
lot_rows.append({'a': [317.35, -160.6], 'b': [348.1, -178.9], 'd': [-0.848, -0.53], 'pitch': 2.85, 'len': 4.9, 'f': 88})
lot_rows.append({'a': [324.2, -148.6], 'b': [331.6, -149.6], 'd': [0.2, 0.98], 'pitch': 2.5, 'len': 4.8, 'f': 70})

# Riverside Majestic 前面（第 36 版，使用者 2026-12-29：「左邊那個hotel的停車場比例也不對，開衛星圖幫我調整吧」）：東端路口斜坡開上架高的平台、沿著商場正面一路到西端下來；
# 酒店的 HOTEL 車道和前庭是同一片柏油，中間隔一條鋪面島。平台沿著白牆停一排車（平行停，照衛星圖），前庭靠矮牆停一排。高低在 build_terrain.py 的 majestic()
_wl = SLine(MAJ['wall']).offset_curve(-0.45); _wl = [q for q in _wl.coords if q[0] < 297]
MAJ_POLY = SPoly([(205.5, -154.6)] + _wl + [(298.2, -192.0), (300.4, -190.9), (302.4, -188.3), (307, -190.4), (312.5, -195.0)] + [tuple(q) for q in MAJ['court'][::-1]][1:] + [(290.2, -205.0), (281.2, -204.4)] + [tuple(q) for q in MAJ['rim'][4:8]] + [tuple(q) for q in MAJ['lane'][::-1]]).buffer(0)
if MAJ_POLY.geom_type != 'Polygon': MAJ_POLY = max(MAJ_POLY.geoms, key=lambda g: g.area)
parking.append(flat([(round(x, 2), round(y, 2)) for x, y in list(orient(MAJ_POLY, 1.0).exterior.coords)[:-1]]))
_w2 = SLine(MAJ['wall']).offset_curve(-1.75); _at2 = lambda x: min((_w2.interpolate(d / 4) for d in range(int(_w2.length * 4))), key=lambda q: abs(q.x - x))   # noqa: E731
for xa, xb, f_ in ((233.5, 250.4, 78), (260.4, 271.8, 92), (271.8, 290.6, 90)):
    a_, b_ = _at2(xb), _at2(xa); l_ = math.dist((a_.x, a_.y), (b_.x, b_.y))
    lot_rows.append({'a': rnd((a_.x, a_.y)), 'b': rnd((b_.x, b_.y)), 'd': [round((b_.x - a_.x) / l_, 4), round((b_.y - a_.y) / l_, 4)], 'pitch': 5.9, 'len': 2.0, 'f': f_, 'par': 1})
lot_rows.append({'a': [280.9, -202.2], 'b': [273.9, -187.8], 'd': [-0.437, 0.899], 'pitch': 5.8, 'len': 2.0, 'f': 100, 'par': 1})      # 大廳柱子外面那一排
lot_rows.append({'a': [307.6, -204.4], 'b': [299.5, -215.1], 'd': [0.797, -0.603], 'pitch': 2.75, 'len': 5.0, 'f': 70})

# 貓柱西邊、貓城大廈對面那一條便道（Siam、Makan Sama 門口）：靠大馬路那一側只有一條窄的黑白路墩。第 29 版照舊衛星圖做成一整排斜的停車格，
# 使用者 2026-12-29 附 2026 年的街景更正：「這個根本沒有parking lot才對，但是會有車在停，你幫我加上黃色的減速帶」——沒有格線，車子順著路停在便道兩邊，路面一道道黃色減速帶。
_a, _b = (438.0, -310.5), (529.0, -356.0); _l = math.dist(_a, _b); _u = ((_b[0] - _a[0]) / _l, (_b[1] - _a[1]) / _l); _n = (-_u[1], _u[0])
_at = lambda s_, d: (_a[0] + _u[0] * s_ + _n[0] * d, _a[1] + _u[1] * s_ + _n[1] * d)   # noqa: E731
ST_POLY = SPoly([_at(-17, -1.5), _at(-10, -2.3), _at(45, -2.3), _at(66, -3.5), _at(_l + 1, -3.6), (533.8, -357.9), (534.5, -355), _at(_l + 1, 5.2), _at(-3, 5.2), _at(-17, 3.0)])
parking.append(flat([(round(x, 1), round(y, 1)) for x, y in list(orient(ST_POLY, 1.0).exterior.coords)[:-1]]))
for s0, s1, o_, f_ in ((-15.0, 45.0, -1.2, 80), (62.0, _l - 3, -2.4, 78), (7.0, 48.0, 4.15, 90), (60.0, _l - 6, 4.15, 90)):      # par：順著路停，不畫格線（f：幾成有車）
    lot_rows.append({'a': rnd(_at(s0, o_)), 'b': rnd(_at(s1, o_)), 'd': [round(-_u[0], 4), round(-_u[1], 4)], 'pitch': 5.9, 'len': 2.0, 'f': f_, 'par': 1})
SIAM = {'humps': [[*rnd(_at(3 + 3.15 * i, 0)), round(-2.05 if i < 14 else -2.05 - 1.2 * min(1, (i - 13) / 6), 2), 1.95] for i in range(31)], 'd': [round(-_u[0], 4), round(-_u[1], 4)]}      # 減速帶：(東, 北, 從哪到哪；往店家為正)，每 3.15 公尺一道
SIAM_WALK = [rnd(q) for q in (_at(5, 5.21), _at(_l - 1.5, 5.21), _at(_l - 1.5, 8.4), _at(5, 8.4))]

# ------------------------------------------------------------ 後處理：南岸的樹和草地（照實際的樹蔭分布）
# 使用者 2026-12-27：「樹你沒有種好，現在很多地方都禿禿的」。OSM 檔裡整個老城區只有 19 棵樹、幾塊綠地的資料，以前南岸的樹是沿河岸和
# 隨便撒的，博物館、河濱、聖多馬座堂後面的山坡、大伯公廟後面那幾片樹林都是空的地磚。
# tools/data/greens.json 是對著衛星圖整理出來的參考資料：樹冠的位置和大小（東, 北, 半徑）、草地的外框（可以有洞）。衛星圖只當參考、不在 repo 裡；
# 之後要增減，直接改那個檔案（或在下面的 EXTRA_TREES 補）。這裡把南岸原本的樹全部換成它。

from shapely.ops import unary_union   # noqa: E402
from shapely.prepared import prep   # noqa: E402

GREENS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'greens.json'), encoding='utf-8'))
# 外框凹進去的地標：凹進去的地方是前院、車道，不種樹
HULL_KEEP = ('Sheraton Kuching Hotel', 'Old Court House', 'Hilton Kuching', 'Pejabat Pos Besar Kuching')
# 地標外框以外另外要空出來的範圍（資料座標的多邊形）
HILTON_N, HILTON_T, HILTON_O = (-0.547, 0.837), (-0.837, -0.547), None   # Hilton 的局部座標：正面法線、往右（跟 heritage.js 的 face.to + exact 一致）
no_tree = []
for b in buildings:
    q = SPoly(unflat(b['p']))
    if not q.is_valid:
        q = q.buffer(0)
    no_tree.append(q.buffer(2.2))
    if b.get('n') in HULL_KEEP:
        no_tree.append(q.convex_hull.buffer(1.5))
    if b.get('n') == 'Hilton Kuching':
        P_ = unflat(b['p'])
        X_ = [p[0] * HILTON_T[0] + p[1] * HILTON_T[1] for p in P_]
        Z_ = [p[0] * HILTON_N[0] + p[1] * HILTON_N[1] for p in P_]
        ox_, oz_ = (min(X_) + max(X_)) / 2, (min(Z_) + max(Z_)) / 2
        HILTON_O = (ox_ * HILTON_T[0] + oz_ * HILTON_N[0], ox_ * HILTON_T[1] + oz_ * HILTON_N[1])
        hl = lambda x, z: (HILTON_O[0] + x * HILTON_T[0] + z * HILTON_N[0], HILTON_O[1] + x * HILTON_T[1] + z * HILTON_N[1])  # noqa: E731
        no_tree.append(SPoly([hl(-54, 44), hl(42, 44), hl(42, 66), hl(-54, 66)]))            # 正面的花園（模型自己有花台和草地）
for r in roads:
    no_tree.append(SLine(unflat(r['p'])).buffer(r['w'] / 2 + 2.0))                           # 車道 + 路邊放路燈護柱的那一條
for r in peds:
    line = unflat(r['p'])
    if len(line) > 1:
        no_tree.append(SLine(line).buffer(r.get('w', 2.5) / 2 + 0.7))
for q in parking:
    no_tree.append(SPoly(unflat(q)).buffer(0.6))
for pz in plazas:
    no_tree.append(SPoly(unflat(pz['p'])).buffer(2.5))
no_tree.append(SPoint(-50.5, -267.8).buffer(27))                                             # 大伯公廟（模型比地圖上的外框大：平台、樓梯、擋土牆）
for q in pois:
    if q['k'] in ('cat', 'memorial', 'sign', 'flag'):
        no_tree.append(SPoint(q['x'], q['y']).buffer(6.5))
no_tree.append(SPoint(start['x'], start['y']).buffer(6))
NO_TREE = prep(unary_union([g if g.is_valid else g.buffer(0) for g in no_tree]))
south_land = SPoly(SOUTH + [(SOUTH[-1][0], -HY - 60), (SOUTH[0][0], -HY - 60)]).buffer(0)
SOUTH_LAND = prep(south_land.buffer(-1.5))
bank = SLine(SOUTH)


def green_tree(x, y, r, palm=False):
    """照樹冠半徑挑樹種和大小。回傳 [東, 北, 樹種, 縮放]。"""
    h = (int(round(x * 10)) * 73856093 ^ int(round(y * 10)) * 19349663) & 0xffff
    if palm:
        return [round(x, 1), round(y, 1), 0, round(0.92 + (h % 30) / 100, 2)]
    if r >= 4.6:
        return [round(x, 1), round(y, 1), 1, round(min(1.7, max(0.72, r / 7.0)), 2)]
    if h % 2 == 0 and bank.distance(SPoint(x, y)) < 16:
        return [round(x, 1), round(y, 1), 0, round(min(1.2, max(0.8, r / 4.2)), 2)]      # 河邊的小樹一半是椰子樹
    return [round(x, 1), round(y, 1), 2, round(min(1.5, max(0.8, r / 3.0)), 2)]


before = len(trees)
trees[:] = [t for t in trees if is_north((t[0], t[1]))]
dropped = before - len(trees)
added = skipped = 0
planted = []
for x, y, r in GREENS['trees']:
    ok = lambda q: inside(q, -3) and SOUTH_LAND.contains(SPoint(q)) and not NO_TREE.contains(SPoint(q)) and all(math.dist(q, o) > 2.6 for o in planted)  # noqa: E731
    spot = (x, y) if ok((x, y)) else None
    if spot is None:
        # 樹幹剛好落在不能種的地方（太貼路邊、牆邊）：往旁邊挪一點，最多挪半個樹冠
        for d in (1.5, 3.0, 4.5, 6.0):
            if d > max(3.0, r * 0.6):
                break
            for k in range(12):
                q = (x + d * math.cos(k * math.pi / 6), y + d * math.sin(k * math.pi / 6))
                if ok(q):
                    spot = q
                    break
            if spot:
                break
    if spot is None:
        skipped += 1
        continue
    planted.append(spot)
    trees.append(green_tree(spot[0], spot[1], r))
    added += 1
# Hilton 正面草地上的一排椰子樹（使用者的街景截圖）：局部座標 x 沿著正面、z 往馬路；門口和側邊小路留空
if HILTON_O:
    for x_, z_ in ((-46, 61.6), (-36, 62.0), (-26, 61.4), (-19.5, 57.4), (-2, 61.8), (7, 57.2), (16, 61.9), (33, 61.5)):
        q = hl(x_, z_)
        if not any(SLine(unflat(r['p'])).distance(SPoint(q)) < r['w'] / 2 + 0.8 for r in roads):
            trees.append(green_tree(q[0], q[1], 4, palm=True))
            added += 1
# Hilton 東北角草地上的那一叢椰子樹（Jalan Tunku Abdul Rahman／Jalan Borneo 路口）：使用者 2026-12-27 的 Riverside Majestic 街景截圖右邊
# 那幾棵又高又斜的（「我看到也有一些是椰子樹，你也可以幫我補上去」）。位置是對著衛星圖點的——那一叢的樹冠是放射狀的、認得出是椰子樹；
# 其他地方的椰子樹從俯視圖分不出來，要等使用者的街景。原本落在這裡的雨樹、小樹就地換成椰子樹（不刪，後面的樹編號才不會跟著變）。
# 第五個數 = 指定造型（0 = 高的、樹幹斜的、有椰子；1 = 矮的），不給就照編號亂數挑（js/trees.js）。
PALM_GROVE = [(119.5, -189), (123.5, -186.3), (127.5, -185), (131.5, -186.5), (135.5, -188), (139, -190.5), (125, -191.5), (129.5, -190.5),
              (133.5, -193), (137.5, -195), (122, -195.5), (127.5, -196.5), (111.5, -197), (116, -197.8), (107.3, -203),
              # Grand Margherita 前面草地上那一叢（五棵細高的）和往右的兩棵、Tun Jugah 側面人行道上的兩棵（使用者 2026-12-28 的兩張街景）
              (324.5, -141.5), (326.8, -143.2), (325.2, -145), (328.6, -145.8), (327, -147.6), (337.2, -152.8), (349.6, -167.0), TJ(3.5, -11.0), TJ(3.5, -16.2)]   # 最後兩棵：Tun Jugah 西牆外面花槽裡的兩棵高的（2026-02 街景）
for t in trees:   # Riverside Majestic 字牆前面那一棵：衛星圖上那團其實是裙樓頂的棕櫚；挪到計程車站旁邊（街景裡那裡有一棵大的）
    if abs(t[0] - 275.3) < 1.5 and abs(t[1] + 188) < 1.5:
        t[0], t[1] = 316.0, -211.0
grove_left = list(PALM_GROVE)


def grove_palm(q):
    k = (int(round(q[0] * 10)) * 7 + int(round(-q[1] * 10)) * 13) % 36
    return [round(q[0], 1), round(q[1], 1), 0, round(1.25 + k / 100, 2), 1 if k % 5 == 0 else 0]   # 街景裡大約 12～15 公尺高


for i, t in enumerate(trees):
    near = [q for q in grove_left if math.dist((t[0], t[1]), q) < 3.2]
    if near and not is_north((t[0], t[1])):
        q = min(near, key=lambda q: math.dist((t[0], t[1]), q))
        grove_left.remove(q)
        trees[i] = grove_palm(q)
for q in grove_left:
    trees.append(grove_palm(q))
    added += 1
# 州議會四周（使用者 2026-12-27 給的正面照：蓋在河邊的草丘上，正面是一片乾淨的草坡斜到水邊，樹在兩側）。
# 模型（js/lm/dun.js）的平台、字牆、樓梯佔到離中心 78 公尺；丘頂整平到 90 公尺（tools/build_terrain.py 的 DUN_PAD），再往外是草坡。
# - 正面朝哪：外框的九個角裡特別凸出去的那一個（大門），記在 special.dun.f（單位向量 [東, 北]），heritage.js、載入畫面都照它
# - 甘榜屋：丘頂上的、正面草坡上的拿掉
# - 樹：丘頂上的往外挪到圈外；正面那一個扇形（左右各 58°、到 150 公尺）裡的轉到扇形外面（不刪，後面的樹編號才不會變）
# - 通到建築的便道：切到圈外（不然會一頭插進平台的擋土牆裡）
if 'dun' in special:
    dcx, dcy, DR = special['dun']['x'], special['dun']['y'], 84.0
    dp = unflat(special['dun']['p'])
    far = max(dp, key=lambda q: math.hypot(q[0] - dcx, q[1] - dcy))
    fl = math.hypot(far[0] - dcx, far[1] - dcy)
    fx, fy = (far[0] - dcx) / fl, (far[1] - dcy) / fl
    special['dun']['f'] = [round(fx, 4), round(fy, 4)]
    FB = math.atan2(fx, fy)                                     # 正面的方位角
    SECT, SR = math.radians(58), 150.0
    off = lambda x, y: (math.atan2(x - dcx, y - dcy) - FB + math.pi) % (2 * math.pi) - math.pi   # 跟正面差幾度（−π～π）
    nh = len(houses)
    houses[:] = [hh for hh in houses if math.hypot(hh[0] - dcx, hh[1] - dcy) > DR + 14 and not (math.hypot(hh[0] - dcx, hh[1] - dcy) < SR and abs(off(hh[0], hh[1])) < SECT)]
    moved = turned = 0
    for t in trees:
        dd = math.hypot(t[0] - dcx, t[1] - dcy)
        if dd < DR:
            k = (DR + 3 + (int(t[0] * 7 + t[1] * 13) % 12)) / max(dd, 1.0)
            t[0], t[1] = round(dcx + (t[0] - dcx) * k, 1), round(dcy + (t[1] - dcy) * k, 1)
            dd = math.hypot(t[0] - dcx, t[1] - dcy)
            moved += 1
        a = off(t[0], t[1])
        if dd < SR and abs(a) < SECT:
            na = FB + math.copysign(SECT + math.radians(3 + (int(t[0] * 11 + t[1] * 5) % 16)), a if a else 1)
            t[0], t[1] = round(dcx + math.sin(na) * dd, 1), round(dcy + math.cos(na) * dd, 1)
            turned += 1
    cut = 0
    for r in roads + peds:
        P = [(r['p'][i], r['p'][i + 1]) for i in range(0, len(r['p']), 2)]
        ins = [math.hypot(x - dcx, y - dcy) < DR for x, y in P]
        if not any(ins) or all(ins):
            if all(ins):
                r['_drop'] = True
                cut += 1
            continue
        # 只處理「一端伸進圈裡」的：從圈外那一端走到第一個進圈的點，在圈上截斷
        if ins[0] and not ins[-1]:
            P.reverse(); ins.reverse()
        if ins[-1] and not ins[0]:
            k = ins.index(True)
            a, b = P[k - 1], P[k]
            lo_, hi_ = 0.0, 1.0
            for _ in range(30):
                m = (lo_ + hi_) / 2
                if math.hypot(a[0] + (b[0] - a[0]) * m - dcx, a[1] + (b[1] - a[1]) * m - dcy) < DR: hi_ = m
                else: lo_ = m
            P = P[:k] + [(round(a[0] + (b[0] - a[0]) * lo_, 1), round(a[1] + (b[1] - a[1]) * lo_, 1))]
            r['p'] = [c for q in P for c in q]
            cut += 1
    roads[:] = [r for r in roads if not r.pop('_drop', False)]
    peds[:] = [r for r in peds if not r.pop('_drop', False)]
    print(f'DUN: front bearing {math.degrees(FB) % 360:.0f} deg; removed {nh - len(houses)} houses, moved {moved} trees off the mound, turned {turned} trees out of the front lawn, trimmed {cut} roads/paths')
lawn_n = 0
for l in GREENS['lawns']:
    parks.append({'p': l['p'], 'n': '', 'w': 0, 'h': l.get('h') or [], 'g': 1})
    lawn_n += 1
print(f"greens: south bank trees {dropped} -> {added} (skipped {skipped} of {len(GREENS['trees'])}); kinds {[sum(1 for t in trees if not is_north((t[0], t[1])) and t[2] == k) for k in (0, 1, 2)]}; lawns +{lawn_n}; trees total {len(trees)}")

# 張和興那一棟四周：現在沒有樹（2026-02 街景），只有樹籬和圓灌木（js/lm/mcd_yard.js）
_keep = TEO_YARD.union(SPoly(TEO_BOX)).union(SPoly([(360, -224), (366, -212), (392, -210), (420, -220), (392, -276), (364, -240)])).buffer(1.0)
trees[:] = [t for t in trees if not _keep.contains(SPoint(t[0], t[1]))]

# ------------------------------------------------------------ 後處理：Abell 路口到貓柱（使用者 2026-12-28：「而且要幫我種些草跟裝飾性的草叢」）
# 草地的外框可以畫大一點、壓到馬路上：馬路是另外一層，只有路緣石裡面的地方才看得到草。綠籬、石板路、欄杆在 js/lm/abell_street.js
ABELL_LAWNS = [
    [(538, -366), (550, -354), (556, -360), (561, -369), (578, -373), (604, -376), (640, -381), (640, -387), (600, -384), (577, -380.5), (556, -374.5), (541, -370)],   # 貓柱的安全島和往東的分隔島
    [(553, -284), (560, -284), (594, -292), (594, -296.5), (572, -295), (560, -299)],                      # 路口中間的三角島
    [(547, -273.5), (560.6, -261.5), (563.5, -277.8), (552, -276)],                                       # Chan Chin Ann 北段口的三角島
    [(566, -236), (574, -236), (571, -264.5), (570, -267.4), (564.5, -266)],                              # CIMB 西邊牆腳
    [(574.2, -280.7), (581.8, -282.55), (595.9, -284.45), (628.5, -288.65), (642, -290.5), (642, -289.6), (628.5, -287.75), (595.9, -283.6), (581.8, -281.7), (573.6, -279.7)],   # CIMB 停車場外面的一小條矮草（2026-02 街景：路緣石 → 紅磚人行道 2.2 公尺 → 草 0.9 公尺 → 停車格）
    [(642.2, -290.35), (646.5, -283.25), (650, -283.3), (660.4, -285.75), (659.5, -292.8)],                 # City Inn 前面那塊草地（三棵棕櫚）
    [(485.5, -236.6), (533.5, -261.6), (540, -264.4), (546, -261.5), (556, -261), (553, -267), (547, -271), (536, -269), (484, -242)],                                    # 路口西北角
]
for q in ABELL_LAWNS: parks.append({'p': flat(q), 'n': '', 'w': 0, 'h': [], 'g': 1, 'i': 1})   # i：安全島上的草地，路邊那一條紅磚人行道不要鋪上來、護柱路燈不要長上來
ABELL_TREES = [(563.6, -373.2, 1, 1.2), (573.4, -375.4, 1, 1.25), (583.4, -376.9, 1, 1.15), (589.7, -377.7, 1, 1.2), (558.2, -270.2, 2, 0.7)]   # 分隔島上只有四棵大雨樹（街景），再往東到 x 635 沒有
for x, y, k, z in ABELL_TREES: trees.append([x, y, k, z])

# Jalan Wawasan 爬坡那一段（鳳山寺後面，2024-09 街景）：兩邊路緣石和人行道中間各一條草帶，草帶上每隔十公尺左右一棵行道樹；
# 南邊的擋土牆、有頂的斜坡走廊（js/lm/wawasan.js）佔掉的地方不要長樹。座標是照 build_roads.py 算出來的路緣石量的，路形再改的話要重新對
WAW_S = [(-187.4, -256.2), (-214.5, -250.6), (-252.6, -238.5), (-354.2, -219.7), (-366.5, -217.7), (-376.0, -218.2), (-392.3, -223.9), (-407.0, -233.9)]     # 往西的車道的南緣
WAW_N = [(-236.0, -233.0), (-250.5, -228.4), (-300.0, -218.7), (-337.6, -211.3), (-347.0, -209.6)]                                                             # 往東的車道的北緣
for _l, _in, _out, _w in ((WAW_S, 'right', 'left', 1.25), (WAW_N, 'left', 'right', 1.15)):        # 兩條線都是由東往西畫：左手邊是南
    _q = SLine(_l)
    _o = [_q.parallel_offset(0.3, _in, join_style=2), _q.parallel_offset(_w, _out, join_style=2)]
    _c = [list(g.coords) for g in _o]
    if (_c[0][0][0] < _c[0][-1][0]) == (_c[1][0][0] < _c[1][-1][0]): _c[1] = _c[1][::-1]
    parks.append({'p': flat([(round(x, 2), round(y, 2)) for x, y in _c[0] + _c[1]]), 'n': '', 'w': 0, 'h': [], 'g': 1, 'i': 1})
WAW_WALL = SLine(WAW_S).parallel_offset(2.8, 'left', join_style=2)
_n0 = len(trees)
_marian = SPoly([(-256.7, -291.8), (-229.5, -273.8), (-238, -256), (-236, -251), (-251, -241.5), (-279.0, -259.8)]).buffer(1.0)
trees[:] = [t for t in trees if not (-411 < t[0] < -198 and -300 < t[1] < -200 and (WAW_WALL.distance(SPoint(t[0], t[1])) < (4.2 if -232 < t[0] < -202 else 1.6) or SLine(WAW_S).distance(SPoint(t[0], t[1])) < 3 or _marian.contains(SPoint(t[0], t[1]))))]
_v = 0
for _l, _side, _step, _s0 in ((WAW_S, 'left', 10.5, 6.0), (WAW_N, 'right', 11.5, 5.0)):
    _g = SLine(_l).parallel_offset(0.75, _side, join_style=2)
    _s = _s0
    while _s < _g.length - 2:
        _p = _g.interpolate(_s)
        trees.append([round(_p.x, 1), round(_p.y, 1), 2, round(1.0 + 0.25 * ((_v * 7) % 5) / 4, 2)])
        _v += 1
        _s += _step * (0.85 + 0.3 * ((_v * 3) % 4) / 3)
print(f'Jalan Wawasan：拿掉 {_n0 + _v - len(trees)} 棵、種 {_v} 棵')

# CIMB 那一排前面的停車場（使用者的街景、衛星圖）：靠店面一排直的、靠馬路一排斜的，中間是車道
ABELL_LOT = [(566.5, -267.5), (571.3, -264.6), (631.2, -272.6), (640, -274), (647, -282), (642, -289.6), (628.5, -287.75), (595.9, -283.6), (581.8, -281.7), (573.6, -279.7), (572.5, -281.5), (566, -280.6)]
parking.append(flat(ABELL_LOT))
lot_rows.append({'a': [573.5, -269.3], 'b': [630.0, -276.8], 'd': [0.131, 0.991], 'pitch': 2.6, 'len': 5.0})
lot_rows.append({'a': [576.0, -278.3], 'b': [629.5, -285.35], 'd': [-0.5, -0.866], 'pitch': 2.9, 'len': 4.8})
# Atmosferah 那一長排前面的停車場（街景）：一排斜的，車頭朝馬路，外面是一條草帶和灰欄杆
ATMO_LOT = [(485, -228.6), (545, -258.8), (546, -262.6), (540, -264.4), (533.5, -261.6), (486.4, -237.0)]
parking.append(flat(ATMO_LOT))
lot_rows.append({'a': [488.6, -234.7], 'b': [537.5, -260.6], 'd': [-0.36, -0.933], 'pitch': 2.7, 'len': 4.8})
_lot = unary_union([SPoly(ABELL_LOT), SPoly(ATMO_LOT)]).buffer(0.8)
trees[:] = [t for t in trees if not _lot.contains(SPoint(t[0], t[1]))]
# 浮羅岸路北側店屋門口的斜停車格（使用者 2026-12-28 晚上附街景：「人行道也沒有那麽寬，這邊是有停車位的」）：車頭斜斜朝著店面。路面多鋪出去的那一條在 build_roads.py 的 WIDEN
PAD_BAYS = [((564.5, -367.15), (601.0, -371.8)), ((657.0, -381.5), (687.0, -386.3))]
for _a, _b in PAD_BAYS:
    _t = math.atan2(_b[1] - _a[1], _b[0] - _a[0]) + math.radians(38)
    lot_rows.append({'a': list(_a), 'b': list(_b), 'd': [round(math.cos(_t), 4), round(math.sin(_t), 4)], 'pitch': 3.75, 'len': 4.6, 'st': 1})
for t in trees:                          # 原本長在路邊、現在變成停車格的兩棵大樹：移到分隔島上
    if t[:2] == [663.6, -381.0]: t[0], t[1] = 662.5, -387.7
    elif t[:2] == [673.1, -383.0]: t[0], t[1] = 673.5, -390.4

# ------------------------------------------------------------ 後處理：壽山亭停車場、Jalan Bukit Mata 下坡、坡底大伯公廟旁邊
# （使用者 2026-12-28 晚上附三張街景：「hilton那邊往下坡，右手邊應該是一個壽山亭停車場，跟一些比較高大的樹。往下的view也不對」）
# 停車格照衛星圖；大樹、欄杆、小屋、矮牆、松樹、竹子在 js/lm/bukit_mata.js；停車場是平的、馬路比它高：build_terrain.py 的 siew_san_teng()
_bm = SLine(REAL_PATH['129257599'][0])
_walk = _bm.buffer(-5.35, single_sided=True, join_style=2)                # 行車方向右邊：車道 3.4 ＋ 路緣石 ＋ 紅磚人行道
_green = SPoly([(-52, -312), (-45.5, -324), (-37, -341), (-32, -348), (-26, -356), (-14, -364), (-4, -368), (12, -369), (33, -366.5), (62, -366.6), (93, -370), (117, -371), (117, -350), (104, -346), (62, -345), (60, -330), (40, -322), (-28, -300), (-44, -298)])
for q in list(parks):                                                    # 原本那塊樹林的草地：跟馬路和停車場中間的坡接起來，路邊留出人行道
    g = SPoly(unflat(q['p'])).buffer(0)
    if q.get('g') and not q['n'] and g.contains(SPoint(10, -300)) and g.area < 9000:
        parks.remove(q); _green = _green.union(g)
        for hh in q['h']: _green = _green.difference(SPoly(unflat(hh)).buffer(0))
_green = _green.difference(_walk).difference(_bm.buffer(3.5)).buffer(-0.3).buffer(0.3)
for g in getattr(_green, 'geoms', [_green]):
    if g.area > 6: parks.append({'p': flat([(round(x, 2), round(y, 2)) for x, y in g.simplify(0.05).exterior.coords[:-1]]), 'n': '', 'w': 0, 'h': [flat([(round(x, 2), round(y, 2)) for x, y in r.coords[:-1]]) for r in g.interiors], 'g': 1})
_bank = _bm.buffer(9.4, single_sided=True, join_style=2).difference(_bm.buffer(3.95)).intersection(SPoly([(-18.5, -355), (13.2, -355), (13.2, -385), (-26, -385)]))   # 左邊彎道外面的草坡：護欄外面往下掉到停車空地
for q in ([(round(x, 2), round(y, 2)) for x, y in max(getattr(_bank, 'geoms', [_bank]), key=lambda g: g.area).exterior.coords[:-1]],
          [(13.5, -374.6), (30, -372.0), (45, -371.2), (45, -376.7), (13.5, -377.6)],             # 左邊 Lagenda 前面的草地
          [(-91, -291.5), (-88.6, -287.4), (-84.4, -284.4), (-79.4, -285.2), (-74.6, -287.0), (-70, -291.2), (-56, -314), (-58.6, -316), (-70, -300.5), (-77.6, -291.8), (-86.2, -288.8)]):   # 坡底左邊、白色矮牆外面種松樹和竹子的那一條
    parks.append({'p': flat(q), 'n': '', 'w': 0, 'h': [], 'g': 1, 'i': 1})
_i = next(i for i, q in enumerate(parking) if SPoly(unflat(q)).buffer(0).contains(SPoint(0, -331)))
parking[_i] = flat([(-32.6, -325.4), (-29.8, -334.2), (-26.2, -342.9), (-17.0, -350.9), (-14, -349.2), (14, -351.6), (33.8, -350.6), (40.7, -332.2), (-27.4, -308.9)])      # 南邊讓出一條草坡（原本一路鋪到馬路旁邊）
_lp = SPoly(unflat(parking[_i])).buffer(0)
for r in list(roads):                                                     # 地圖檔在停車場裡面畫的車道不要（會把停車格擠掉）：只留進出口接到馬路的那一小段
    l = SLine(unflat(r['p']))
    if r['t'] == 'service' and l.intersects(_lp):
        o = l.difference(_lp.buffer(-1.0)); o = max(getattr(o, 'geoms', [o]), key=lambda g: g.length) if not o.is_empty else o
        if o.is_empty or o.length < 2.5 or _bm.distance(o) > 3: roads.remove(r)
        else: roads.remove(r)
roads.append(dict(p=flat([(-24.0, -349.9), (-23.2, -348.95), (-20.2, -345.4)]), w=9.2, t='service', n='', o=0))   # 出入口：有棚子、有收費亭，一進一出兩條道（使用者 2026-12-28 給的 2026-02 街景，棚子的柱子用兩張街景交叉量出來）
_u = lambda a, b: (lambda l: ((b[0] - a[0]) / l, (b[1] - a[1]) / l))(math.dist(a, b))  # noqa: E731
def _row(a, b, side, off=2.6, pitch=2.6, f=48):                           # 沿著 a→b 那條邊停一排：side = 1 車頭朝左手邊的那條線、車停在右邊
    ux, uy = _u(a, b); nx, ny = -uy * side, ux * side
    lot_rows.append({'a': [round(a[0] - nx * off, 2), round(a[1] - ny * off, 2)], 'b': [round(b[0] - nx * off, 2), round(b[1] - ny * off, 2)], 'd': [round(nx, 4), round(ny, 4)], 'pitch': pitch, 'len': 4.8, 'f': f})
_row((-24.6, -309.8), (36.5, -330.8), 1, 2.75)                            # 北邊一整排
_row((-32.4, -326.5), (-30.4, -333.0), -1, 2.75, f=60)                    # 西邊
SST_ISLES = [((-12.6, -319.5), (-19.3, -341.0)), ((4.6, -325.6), (-0.6, -342.6)), ((22.6, -332.0), (19.6, -341.8))]     # 停車場中間三條細長的水泥島，兩邊都停車
for _a, _b in SST_ISLES:
    _row(_a, _b, 1, 2.55); _row(_a, _b, -1, 2.55)
lot_rows.pop()                                                            # 最東邊那條島的東側是回轉的空間
parks.append({'p': [-102.4, -264.0, -92.7, -256.6, -92.0, -257.6, -92.45, -260.4, -93.35, -265.6, -97.4, -270.8, -99.3, -272.4, -103.6, -268.2], 'n': '', 'w': 0, 'h': [], 'g': 1})   # Corner of Good Hope 門口的草地（2026-02 街景）
# ---- 海唇街／舊法庭（第 35 版）
for r in list(roads):
    if r['t'] == 'service' and abs(r['p'][0] + 469.1) < 0.2 and abs(r['p'][-2] + 487.7) < 0.2: roads.remove(r)             # 地圖檔畫進前庭裡的那條車道：不是路，是空的廣場
    elif r['t'] == 'service' and abs(r['p'][0] + 533.2) < 0.2 and abs(r['p'][-2] + 469.1) < 0.2: r['p'] = flat([(-533.2, 36.0), (-510.6, 60.4), (-501.0, 62.2), (-489.0, 59.6)])
    if r.get('n') == 'Jalan Main Bazaar':
        r['nl'] = 1                                                                                                          # 路燈在分隔島上
        if r['w'] > 7: r['pk'] = 2.1                                                                                          # 左邊留一排平行停車格
    if r.get('n') == 'Jalan Gambier' and r['w'] > 9: r['nl'] = 1
roads.append(dict(p=flat([(-489.4, 55.2), (-480.4, 49.4), (-472.4, 42.3)]), w=4.6, t='service', n='', o=0))                  # 前庭跟馬路之間沒有路緣石，只有一條素面的邊
for q in parks:
    if q.get('g') and SPoly(unflat(q['p'])).buffer(0).contains(SPoint(-462, 25)):                                             # 法庭東側的草地：從前庭邊一直到南排
        q['p'] = flat([(-470.6, 35.6), (-459.2, 27.2), (-449.6, 20.0), (-447.8, 13.2), (-462.0, -14.8), (-476.0, -42.4), (-481.6, -39.2), (-489.6, -23.4), (-474.9, -4.0), (-458.6, 17.4), (-475.4, 30.3)]); q['h'] = []
parks.append({'p': flat([(-487.6, 47.0), (-492.8, 43.2), (-509.8, 56.0), (-504.0, 58.6), (-496.5, 58.4), (-490.6, 55.0), (-487.4, 50.6)]), 'n': '', 'w': 0, 'h': [], 'g': 1})   # 前庭西北角的矮花台
_ct = {(-460.4, 3.0): (-453.8, 1.0, 1, 1.75), (-453.9, 19.5): (-463.8, -20.0, 1, 1.6), (-463.9, 31.0): (-471.6, 27.6, 1, 1.95), (-485.6, 40.3): (-496.2, 48.6, 2, 1.25), (-500.9, 55.0): (-499.8, 51.3, 2, 1.35),
       (-468.4, 40.0): (-503.4, 54.2, 2, 1.2), (-451.9, 10.0): (-455.6, 9.4, 2, 1.5), (-473.4, 33.0): (-471.4, -31.0, 1, 1.2), (-454.4, 29.5): (-467.8, 6.0, 2, 0.95), (-466.9, -5.0): (-472.4, -8.6, 2, 1.0)}
for t in trees:                                                                                                                # 樹就地搬（不刪，後面的樹編號才不會變）：紀念碑四周是空的
    k = min(_ct, key=lambda c: math.dist(c, (t[0], t[1])))
    if math.dist(k, (t[0], t[1])) < 0.3: t[0], t[1], t[2], t[3] = _ct[k]
BM_NOPARK = [[round(p.x, 1), round(p.y, 1), 6.0] for p in (_bm.interpolate(d) for d in range(6, int(_bm.length) - 40, 8))]   # 下坡路整條都不停車（街景是黃線）
trees[:] = [t for t in trees if not (-62 < t[0] < 116 and -372 < t[1] < -340 and _bm.distance(SPoint(t[0], t[1])) < 30) and not SPoly([(-94, -293), (-90, -283), (-72, -283), (-54, -315), (-60, -318)]).contains(SPoint(t[0], t[1])) and not SPoly(unflat(parking[_i])).buffer(1).contains(SPoint(t[0], t[1]))]
BM_TREES = [     # 停車場和馬路中間的大樹（街景裡十五到二十公尺高、樹幹分好幾枝）：小葉種放大
    (57.5, -358.4, 2.5), (51, -356.8, 2.75), (44.5, -359.0, 2.6), (39, -355.2, 2.9), (32.5, -358.8, 2.55), (26.5, -356.2, 2.8), (17.5, -360.9, 2.3), (3.5, -361.4, 2.45), (-5.5, -359.6, 2.7), (-13.2, -354.4, 2.5), (-28.9, -337.2, 2.1), (-26.7, -340.3, 1.55),
    (55, -347.5, 2.7), (46.5, -346.5, 2.5), (48, -336.5, 2.6), (28, -347.6, 2.35), (52, -327, 2.4), (41, -323.8, 2.2), (-38.6, -318.5, 2.3), (-43.6, -312, 2.5), (-34.5, -306.8, 2.1), (-49.5, -303.5, 2.2),
    (12, -312, 2.3), (27, -316, 2.5), (-1, -304, 2.2), (17, -298, 2.6), (35, -305, 2.4), (5, -291, 2.2), (28, -288, 2.3)]
for x, y, z in BM_TREES: trees.append([x, y, 2, z])
for x, y, z in ((40.5, -373.6, 1.15), (33.5, -373.8, 1.05), (26.5, -374.6, 1.2), (19.5, -375.4, 1.0), (72, -361.5, 1.3), (108, -364, 1.5)): trees.append([x, y, 2, z])   # Lagenda 草地上一排細的行道樹
pois.append({'k': 'place', 'x': 0, 'y': -331, 'n': 'Siew San Teng Car Park', 'z': '壽山亭停車場', 'r': 34})

# ------------------------------------------------------------ 後處理：達魯哈納橋
for _p in pois:                          # 報地名的中心點移到新的橋中央
    if _p['n'] == 'Jambatan Darul Hana': _p['x'], _p['y'], _p['r'] = -395.0, 190.0, 165
# 前面撒樹、擺房子用的是 OSM 的中心線（不改，亂數才不會變）；遊戲畫的橋用 tools/build_bridge.py 對著衛星圖量的那一份。
# 橋、觀景台、落地的地方旁邊的樹往外挪（不刪，後面的樹編號才不會變），壓到的甘榜屋拿掉；北岸落地的圓環鋪一塊圓的鋪面。
BRIDGE = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'bridge.json')))
_bl = unflat(BRIDGE['p'])
_spots = [(x, y, 5.0) for x, y in _bl] + [(*BRIDGE['land'], 9.0), (*BRIDGE['ring'], 11.0)]
_moved, _nh = 0, len(houses)
for t in trees:
    if GM_POLY.buffer(1.5).contains(SPoint(t[0], t[1])): t[0], t[1] = round(t[0] + _n[0] * 5.5, 1), round(t[1] + _n[1] * 5.5, 1)
for t in trees:
    for _ in range(12):
        hit = min(_spots, key=lambda q: math.dist((t[0], t[1]), q[:2]) - q[2])
        d = math.dist((t[0], t[1]), hit[:2])
        if d >= hit[2]: break
        k = (hit[2] + 0.5) / max(d, 0.1)
        t[0], t[1] = round(hit[0] + (t[0] - hit[0]) * k, 1), round(hit[1] + (t[1] - hit[1]) * k, 1)
        _moved += 1
houses[:] = [hh for hh in houses if min(math.dist((hh[0], hh[1]), q[:2]) - q[2] for q in _spots) > 5.0]
_cx, _cy = BRIDGE['ring']
plazas.append({'p': flat([(round(_cx + 7.3 * math.cos(a * math.pi / 14), 2), round(_cy + 7.3 * math.sin(a * math.pi / 14), 2)) for a in range(28)]), 'n': 'Darul Hana ring', 'cov': 0, 'w': 0, 'c': []})
print(f'bridge (measured): {BRIDGE["len"]} m; {_moved} tree nudges, {_nh - len(houses)} houses removed')

# ---- 第 25 版：對岸的總督府——草坡前面不要有樹擋住房子和 ASTANA 字（照片裡只有東塔右前方一棵大的、左邊一叢）；清真寺門前擋住招牌的那棵拿掉
_nt = len(trees)
trees[:] = [t for t in trees if not (-506 < t[0] < -388 and 338 < t[1] < 480) and math.dist((t[0], t[1]), (473.9, 111.2)) > 1.5]
trees += [[-404.0, 424.0, 1, 1.35], [-490.0, 385.0, 1, 1.1], [-497.0, 377.0, 2, 1.0], [-486.0, 376.0, 2, 0.9], [-378.0, 404.0, 1, 1.15], [-512.0, 398.0, 1, 1.2]]
for q in pois:   # 紀念碑往旁邊讓兩公尺：平台才不會壓到舊法院前面的便道
    if q['k'] == 'memorial': q['x'], q['y'] = -481.2, 43.2
print(f'Astana / mosque: trees {_nt} -> {len(trees)}')

# ---- 第 27 版：大伯公廟四周——馬路和九龍壁之間整片是紅磚人行道；廟後面（戲台、後棚旁邊）是草地和樹坡，幾棵大樹靠著後棚；廟前面那一圈馬路不停車
plazas.append({'p': [-21.8, -262.1, -19.8, -266.9, -20.8, -266.0, -26.0, -258.0, -27.0, -257.5, -31.7, -257.0, -27.9, -258.0, -22.4, -266.5, -18.9, -269.8, -22.4, -266.5, -27.9, -258.0, -33.9, -256.5, -36.9, -257.5, -36.9, -260.5, -29.9, -264.5, -29.9, -267.5, -31.9, -270.5, -37.9, -275.5, -37.4, -283.0, -39.4, -287.0, -36.9, -290.0, -36.9, -298.0, -41.4, -301.5, -48.4, -298.5, -50.9, -300.5, -50.4, -303.0, -46.7, -308.9, -49.3, -309.8, -49.9, -309.8, -65.6, -284.4, -69.7, -279.4, -75.0, -273.6, -76.4, -272.7, -78.9, -272.1, -79.5, -271.9, -80.4, -271.0, -80.9, -269.8, -80.9, -268.6, -80.4, -267.4, -76.3, -263.3, -72.2, -258.2, -66.3, -251.5, -65.1, -250.7, -62.0, -249.5, -51.3, -249.3, -27.4, -255.1, -23.1, -260.0], 'n': 'Tua Pek Kong', 'cov': 0, 'w': 0, 'c': []})
for _p in [[-26.0, -258.0, -20.8, -266.0, -15.4, -271.0, -14.8, -273.2, -15.4, -273.0, -22.4, -266.5, -27.9, -258.0, -31.7, -257.0, -27.0, -257.5], [-31.0, -311.9, -28.4, -307.6, -26.2, -307.9, -30.0, -312.0], [-40.0, -292.0, -39.7, -289.4, -38.7, -288.0, -36.9, -290.0, -36.9, -298.0, -41.4, -301.4, -46.3, -299.3], [-31.2, -267.1, -36.6, -260.8, -36.6, -260.7, -29.9, -264.5, -29.9, -267.5, -30.7, -268.5]]: parks.append({'p': _p, 'n': '', 'w': 0, 'h': [], 'g': 1})
trees += [[-27.5, -286.0, 0, 0.95], [-34.0, -294.0, 1, 1.35], [-40.5, -303.0, 1, 1.1], [-26.5, -268.5, 1, 1.2]]
parks.append({'p': [-8.5, -381.5, -2, -379, 13, -379.5, 14, -416, 3, -423], 'n': '', 'w': 0, 'h': [], 'g': 1})   # 原本 90370 那一塊：草坡
trees += [[-2.0, -397.0, 1, 0.9], [6.0, -409.0, 1, 1.15], [8.5, -391.0, 2, 0.85]]
trees += [[-10.5, -205.5, 0, 1.1, 0], [-5.5, -207.5, 0, 1.0], [-15.0, -203.5, 0, 0.95], [-1.5, -211.0, 0, 1.05, 0]]   # James Brooke 餐廳後面那一叢椰子樹
# 犀鳥噴泉（第 44 版；2026-02 街景量的）：扇形水池弦的中點、中線方向（往河邊）；水池前後的廣場整片鋪磚，原本那兩條小路改成繞過水池，擋在水裡的樹拿掉、水道兩旁種高棕櫚
HORN = {'c': (-46.8, -226.5), 'a': (0.2309, 0.973)}
_hn = lambda u, v: (round(HORN['c'][0] + HORN['a'][1] * u + HORN['a'][0] * v, 2), round(HORN['c'][1] - HORN['a'][0] * u + HORN['a'][1] * v, 2))   # noqa: E731
HORN['plaza'] = flat([(-71, -240), (-100, -229), (-80, -213), (-72, -210), (-69, -219), (-65, -221.5), (-55.5, -212.5), _hn(-6, 14), _hn(-6, 37), _hn(6, 37), _hn(6, 14), (-29.5, -213.5), (-26.6, -218), (-20.8, -232), (-12, -233), (-12, -242), (-40, -238)])
for r in peds:      # 小路改走水道西邊那一條；東邊的從餐廳前面接過去
    if r['p'][:2] == [-73.5, -238.6]: r['p'] = flat([(-73.5, -238.6), (-71.6, -233.6), (-68.2, -231.5), (-60, -226.5), _hn(-4, 14), _hn(-4, 33), (-39.7, -189.0)])
    elif r['p'][:2] == [-44.0, -207.5]: r['p'] = flat([_hn(4, 33), _hn(4, 14), (-33, -222), (-29.4, -242.8)])
trees = [t for t in trees if (round(t[0], 1), round(t[1], 1)) not in {(-38.4, -215.5), (-50.9, -225.5), (-30.4, -216.0), (-44.9, -200.0), (-63.4, -225.0), (-32.4, -205.5), (-38.9, -186.9)}]
trees += [[*_hn(s * (8.2 + (i % 2) * 1.3), 13.5 + i * 3.4), 0, 1.12 + 0.07 * ((i * 7) % 4), 0] for s in (1, -1) for i in range(6)] + [[-62.5, -215.5, 1, 1.45], [-57.5, -207.0, 1, 1.1]]
no_park = [[546.0, -358.0, 9.0], [-57.0, -244.0, 21.0], [-76.0, -266.0, 14.0], [-66.0, -288.0, 13.0]]   # [東, 北, 半徑]
no_park += BM_NOPARK
no_park += [[x, y, 6.0] for x, y in ((566, -371), (575, -372), (584, -373), (593, -374.5), (601.5, -375.5), (659, -384.5), (668, -386.5), (677, -389), (685, -391.5))]   # 浮羅岸：已經有斜的停車格

# ---- 第 36 版：Jalan Abell 的分隔島（使用者 2026-12-29：「再往前的rj cafe，這個路中間的路墩應該是連著的，但你這邊斷掉了」）
# 一條 1.2 公尺寬（含路緣石）的窄島，從路口的三角島一路連到地圖東邊，中間沒有缺口（2026-02 街景）。中心線＝兩條車道的正中間，跟街景裡燈桿的位置對過。
# 兩條車道中間多出來的空隙先填成路面、再挖出這條島：build_roads.py 的 medians。島面的泥土和草、路燈在 js/lm/abell_street.js
ABELL_MED = [(580, -292.45), (585, -293.1), (591.5, -294.15), (597, -294.85), (628, -299.4), (662, -304.4), (678.9, -307.0), (711.8, -312.4), (719.5, -315.1), (729.2, -320.3), (746.6, -332.1), (771, -351.2)]
MEDIANS = [{'p': flat(ABELL_MED), 'h': 0.6, 'fill': flat([(590, -289.4), (595.3, -290.5), (628.0, -294.7), (662.0, -299.4), (678.9, -302.1), (711.8, -307.4), (725.7, -313.0), (731.2, -316.3), (749.7, -328.4), (778.4, -349.4),
                                                           (768.1, -356.7), (742.5, -335.0), (725.9, -323.0), (713.4, -318.0), (709.7, -316.6), (663.0, -309.6), (590, -298.2)])}]
BRICK_DARK = flat([(484, -225), (560, -225), (664, -262), (664, -319), (640, -319), (570, -352), (536, -352), (536, -300), (484, -248)])        # 路口這一帶的人行道是暗紅色的磚（2026-02 街景），別的地方是橘紅色
for r in roads:
    if r.get('n') == 'Jalan Abell' and max(r['p'][::2]) > 700: r['nl'] = 1                    # 路燈在分隔島上，兩邊人行道沒有
no_park += [[x, y, 6.0] for x, y in ((578, -286), (588, -288), (598, -290), (608, -291), (618, -292.5), (628, -294), (638, -295), (648, -296.5), (658, -298), (568, -300.5), (578, -299.5), (588, -300.5), (598, -302), (608, -303.5), (618, -305), (628, -306.5), (638, -308))]   # 黃線，不停車
trees += [[658.4, -287.8, 0, 0.62, 1], [655.0, -287.2, 0, 0.57, 1], [651.7, -286.6, 0, 0.64, 1]]       # City Inn 前面、celcomdigi 旁邊那三棵棕櫚

TPK_ISLE = [(-88.2, -240.3), (-80.8, -241.5), (-74.9, -242.2), (-70.5, -241.8), (-63.9, -240.5), (-58, -240.4), (-52.2, -241.2), (-46.3, -242.6), (-38.9, -244.1), (-33, -245.1), (-26.9, -246.4), (-20, -247.4),
            (-20, -248.0), (-27.2, -247.9), (-33, -246.8), (-38.9, -245.8), (-46.3, -244.3), (-52.2, -242.9), (-57.3, -242.2), (-62.4, -242.4), (-67.6, -244.1), (-72.7, -247.2), (-77.9, -251.8), (-80.8, -254.6), (-82.4, -256.0), (-83.3, -255.6), (-83.9, -253.3), (-85.1, -248.1), (-86.3, -244.1)]   # 大伯公廟前面的安全島
ISLE_EDGE = [flat(BAZ_W), flat(BAZ_E), flat(ABELL_MED), flat([(558, -286.2), (572, -289.6), (585, -292.4)]), flat([(558.5, -295), (564.4, -294.7), (572, -293), (585, -293.6)])]     # 海唇街分隔島的中心線（旁邊畫白實線、花盆和路燈照它擺）
# ---- 第 36 版：貓家族雕像到 Riverside Majestic（TAR 那一段的草地、花圃、停車場、樹）
_bk = SLine(_cr(T_BANK))
_off2 = lambda l, d: list((lambda g: max(getattr(g, 'geoms', [g]), key=lambda q: q.length))(l.offset_curve(d, join_style=2)).coords)             # noqa: E731
_hi, _ho = _off2(_bk, -2.9), _off2(_bk, -5.6)                                 # 銀行前面：路緣石 → 紅磚人行道 → 一條 2.7 公尺寬的灌木花圃 → 停車場
BANK_LOT = SPoly([(312.4, -203.4), (309.8, -208.2), (302.2, -219.2), (297.4, -220.6), (297.0, -229.0), (299.6, -232.6), (312, -226.4), (325.4, -219.8), (345.0, -255.0), (361.6, -291.0), (367.0, -291.6), (371.4, -289.4), (367.9, -279.4), (370.0, -276.8), (374.6, -276.4), (372.0, -271.0)] + [q for q in _ho[::-1] if q[1] < -208.5] + [(325.4, -207.4), (320.6, -206.8)]).buffer(0)
if BANK_LOT.geom_type != 'Polygon': BANK_LOT = max(BANK_LOT.geoms, key=lambda g: g.area)
parking.append(flat([(round(x, 2), round(y, 2)) for x, y in BANK_LOT.exterior.coords[:-1]]))
_bed = SPoly(_hi + _ho[::-1]).buffer(0).difference(SPoly([(325.2, -205.6), (326.9, -204.4), (331.4, -209.6), (327.8, -213.0), (324.0, -208.8)])).difference(SPoly([(305, -190), (323.4, -190), (323.4, -215), (305, -215)]))      # 花圃（西頭是候車亭，留空），中間讓一條人走的水泥小路（街景：往停車場的缺口）
for g in getattr(_bed, 'geoms', [_bed]):
    if g.area > 3: parks.append({'p': flat([(round(x, 2), round(y, 2)) for x, y in g.simplify(0.05).exterior.coords[:-1]]), 'n': '', 'w': 0, 'h': [], 'g': 1, 'i': 1})
# 停車格：靠花圃那一排斜的（車頭朝馬路、偏北）；北邊那塊：靠花圃一排、靠 Majestic 東牆一排、靠銀行北牆一排
_bc = SLine(_off2(_bk, -7.95))
_pt = lambda y: min((q for q in (_bc.interpolate(k * 0.5) for k in range(int(_bc.length * 2)))), key=lambda q: abs(q.y - y))    # noqa: E731
for _y0, _y1 in ((-212.5, -232.0), (-232.5, -248.0), (-248.5, -264.0)):
    _p, _q = _pt(_y0), _pt(_y1); lot_rows.append({'a': [round(_p.x, 2), round(_p.y, 2)], 'b': [round(_q.x, 2), round(_q.y, 2)], 'd': [0.342, 0.94], 'pitch': 3.55, 'len': 4.8, 'f': 86})
lot_rows.append({'a': [313.6, -207.4], 'b': [306.0, -218.2], 'd': [-0.819, 0.574], 'pitch': 2.6, 'len': 4.8, 'f': 85})
lot_rows.append({'a': [319.2, -220.6], 'b': [302.6, -229.0], 'd': [0.454, -0.891], 'pitch': 2.6, 'len': 4.8, 'f': 75})
lot_rows.append({'a': [387.0, -181.0], 'b': [399.6, -176.9], 'd': [0.951, 0.309], 'pitch': 6.2, 'len': 2.0, 'f': 100, 'par': 1})      # 飯店門廊東邊，順著車道停兩台
# 路邊順著停的車（街景：Majestic 前面從車道口一路停到圓屋，沒有格線）
for _p, _q in (((255.6, -163.2), (234.6, -156.6)), ((271.0, -166.7), (257.0, -163.5)), ((297.6, -179.6), (280.0, -169.9))):
    _l = math.dist(_p, _q); lot_rows.append({'a': list(_p), 'b': list(_q), 'd': [round((_q[0] - _p[0]) / _l, 4), round((_q[1] - _p[1]) / _l, 4)], 'pitch': 5.9, 'len': 2.0, 'f': 84, 'par': 1})
TAR_BEDS = {'nw': [(333.0, -193.0), (336.0, -193.0), (339.5, -194.5), (342.3, -195.9), (340.8, -198.6), (339.3, -200.2), (337.2, -197.7), (334.9, -195.2)],       # 廣場西北頭的草地花圃
            'east': [(357.6, -200.9), (361, -202.1), (364.6, -203.4), (364.0, -204.7), (361.2, -206.0), (358.6, -207.6), (357.2, -205.0)],                          # 東尖：紅朱蕉、黃葉、一棵大的林投
            'south': [(346.6, -212.9), (350.2, -213.4), (353.6, -213.6), (352.2, -216.3), (350.4, -219.0), (348.7, -216.9)]}                                        # 南尖
for q in [flat(v) for v in TAR_BEDS.values()]: parks.append({'p': q, 'n': '', 'w': 0, 'h': [], 'g': 1, 'i': 1})
for q in ([(334.4, -145.2), (333.0, -153.0), (334.2, -155.9), (355.6, -169.4), (358.6, -170.9)],                                                                       # 飯店西翼牆腳和停車場中間的花園
          [(368.6, -279.6), (371.0, -278.4), (374.2, -278.9), (376.6, -281.2), (377.9, -284), (377.9, -287), (376.6, -289.4), (372, -292.2), (366, -294.9), (352, -300.6), (341, -305.0), (339.6, -302.4), (361.8, -292.6), (367.2, -292.4), (372.2, -289.6)],   # 銀行東南角的三角草地和南邊那一條
          [(318.6, -204.2), (323.6, -203.6), (325.0, -206.6), (320.8, -206.1)]): parks.append({'p': flat(q), 'n': '', 'w': 0, 'h': [], 'g': 1})
if not any(math.dist(t[:2], (297.1, -242.5)) < 0.3 for t in trees): trees.insert(next(i for i, t in enumerate(trees) if t[:2] == [-328.9, -263.5]), [292.6, -245.5, 2, 0.97])      # 後巷往西挪，這棵被擠掉了：補回原本的編號
_mv = {(316.0, -211.0): (321.8, -205.2, 2, 1.15), (332.6, -153.0): (354.4, -166.6, 2, 0.62), (340.6, -157.5): (356.6, -169.4, 2, 0.55),
       (324.5, -141.5): (336.6, -150.6, 0, 0.95, 0), (326.8, -143.2): (337.9, -151.2, 0, 0.85, 0), (325.2, -145): (337.0, -152.4, 0, 0.9, 0), (328.6, -145.8): (343.4, -157.4, 0, 0.98, 0), (327, -147.6): (344.6, -158.6, 0, 0.86, 0), (337.2, -152.8): (347.6, -161.0, 0, 0.92, 0), (352.1, -162.1): (352.0, -164.6, 0, 0.8, 1), (400.1, -194.0): (404.6, -192.6, 2, 0.9)}
for t in trees:                                                              # 就地搬（不刪，後面的樹編號才不會變）：停車場裡不長樹，椰子樹在牆腳的花園
    k = min(_mv, key=lambda c: math.dist(c, (t[0], t[1])))
    if math.dist(k, (t[0], t[1])) < 0.3: t[:] = _mv[k]
trees += [[309.0, -212.4, 2, 0.8], [313.0, -206.6 - 0.4, 2, 0.72]]            # Majestic 東牆腳兩棵矮矮開展的樹
for _l in (T_E, T_W, [(391, -285), (384.5, -278.5), (377.5, -270), (369.6, -260), (363, -250), (357.7, -240), (353.8, -232), (347.8, -225.4)], [(357.8, -229), (357.9, -223), (361.5, -214.3), (369, -208.3), (382, -206.7)]):    # 街景：這一段都是黃線，路邊不停車（Majestic 前面那一排另外擺）
    _g = SLine(_l); no_park += [[round(_g.interpolate(d).x, 1), round(_g.interpolate(d).y, 1), 6.5] for d in range(0, int(_g.length) + 1, 7)]
TAR_D = {'road': flat(TAR['road']), 'isles': [flat(q) for q in TAR['isles']], 'cut': [flat(q) for q in TAR['cut']], 'ramps': [list(q) for q in TAR['ramps']], 'hatch': flat(TAR['hatch']),
         'bank': flat(_cr(T_BANK)), 'hot': flat(_cr(T_HOT)), 'e': flat(T_E), 'w': flat(T_W), 'med': [flat(_cr(M_N)), flat(_cr(M_S)), flat(_cr(M_E))]}
ISLE_EDGE += TAR_D['med']                                                         # 海唇街分隔島的中心線（旁邊畫白實線、花盆和路燈照它擺）
GREY_KERB = flat([(-432.2, 13.4), (-437.6, 10.8), (-452.5, -17.0), (-443.0, -16.0), (-425.5, -17.1), (-353, -66), (-346.8, -72), (-275.5, -120.9), (-272.7, -121.9), (-233.7, -148.5), (-187.8, -168.2), (-166.3, -177.1), (-144.3, -195.4), (-133.7, -186.3), (-125.5, -191.5), (-124, -186.6), (-140.6, -167.6), (-157.6, -158.0), (-180.6, -149.4), (-225.6, -129.4), (-261.6, -105.6), (-267.6, -100.6), (-340.6, -47.6), (-413.6, 1.8), (-430.8, 13.6)])      # 店家那一側的路緣：素水泥、不畫黃線
WHITE_KERB = flat([(-472, 46), (-443, 26), (-441, 12), (-474, -56), (-482, -52), (-450, 12), (-474, 36)])
no_park += [[-472.0, 50.0, 22.0], [-440.0, 20.0, 10.0]]                                          # 舊法庭前面、路口
for _x, _y, _k, _s in [(-205.0, -112.5, 1, 0.95), (-192.0, -118.5, 1, 1.0), (-169.0, -124.5, 1, 1.05), (-155.5, -126.0, 1, 1.0), (-155.0, -138.0, 1, 1.1), (-140.5, -137.5, 1, 1.05), (-127.5, -147.5, 1, 1.05), (-141.0, -150.5, 1, 1.0), (-232.0, -103.0, 1, 0.95), (-126.5, -156.0, 2, 1.2)]: trees.append([_x, _y, _k, _s])      # 海唇街東段河邊：衛星圖上是連成一片的樹蔭
# ------------------------------------------------------------ 後處理：Tun Jugah 朝浮羅岸那一面（使用者 2026-12-29；東西擺在 js/lm/tun_jugah.js、tj_lane.js）
roads.append(dict(p=flat([TJ(*q) for q in ((-24.6, -63.6), (-22.4, -59.8), (-19.6, -56.6), (-16.6, -55.4), (-13.0, -55.25), (-10.2, -56.0), (-8.0, -57.8), (-6.8, -60.2), (-6.0, -63.6))]), w=3.9, t='service', n='', o=1, l=1))   # 門廊底下的車道：從浮羅岸彎進來再出去
roads.append(dict(p=flat([TJ(*q) for q in ((-32.6, -50.2), (-29.9, -48.0), (-28.3, -44.6), (-27.85, -40.0), (-27.8, -27.4))]), w=3.1, t='service', n='', o=0, l=1))     # 往地下停車場的斜坡（遊戲裡是平的）
_tj = lambda P: flat([TJ(*q) for q in P])   # noqa: E731
TJ_PLAN = {
    # add：浮羅岸的路面一直鋪到門廊的路墩前面；keep：不是路面的地方（build_roads.py 補圓角會把它們蓋掉，最後再挖回來）——
    # 1 門口的露台、轉角、西南角的花槽；2 門廊前面站著兩根大柱子的長島；3 斜坡和車道中間的花槽、沿著南牆的石板道
    'add': _tj([(-0.2, -58.0), (-2.0, -56.0), (-8.0, -54.5), (-20.0, -54.5), (-23.0, -56.0), (-29.0, -55.0), (-31.0, -55.0), (-32.0, -67.0), (-20.0, -68.5), (-6.0, -69.5), (-1.8, -69.0)]),
    'keep': [_tj([(1.3, -50.0), (0.9, -52.5), (-0.2, -57.0), (-0.9, -59.3), (-1.7, -60.9), (-2.9, -61.6), (-4.2, -61.2), (-5.1, -60.2), (-5.5, -58.6), (-6.1, -56.6), (-7.5, -54.9), (-9.5, -53.8), (-12.0, -53.4), (-16.0, -53.4), (-18.6, -53.8), (-20.4, -54.5), (-21.8, -55.6),
                  (-22.8, -57.0), (-23.3, -58.4), (-24.1, -59.4), (-25.6, -59.8), (-27.4, -59.4), (-29.0, -58.2), (-29.9, -56.4), (-30.3, -54.0), (-30.5, -51.6), (-30.0, -50.4), (-28.9, -49.4), (-27.4, -48.0), (-26.5, -46.0), (-26.3, -43.0), (-26.3, -27.6), (-20.0, -27.6), (-20.0, -50.0)]),
             _tj([(-9.4, -57.1), (-8.9, -57.9), (-9.0, -59.0), (-9.9, -59.7), (-18.3, -59.7), (-19.3, -59.1), (-19.5, -58.0), (-18.9, -57.1), (-14.0, -57.0)]),
             _tj([(-29.4, -27.6), (-29.4, -44.4), (-29.9, -45.8), (-30.6, -46.5), (-31.0, -46.0), (-31.2, -43.0), (-31.85, -38.3), (-33.0, -33.8), (-35.6, -29.7), (-39.2, -27.7), (-43.0, -27.35), (-78.6, -27.55), (-79.2, -25.0), (-29.4, -25.0)])],
    # yard：這一塊不要紅磚人行道（自己的石板、草地、碎石都在模組裡鋪）
    'yard': _tj([(1.6, -45.0), (1.6, -52.0), (-1.0, -62.5), (-34.0, -62.5), (-34.0, -66.0), (-47.0, -63.0), (-45.0, -59.6), (-38.0, -36.3), (-40.0, -24.0), (-20.0, -24.0), (-20.0, -45.0)]),
    # walk：浮羅岸這一側的石板人行道往西接到車道口（頭兩點是沿路的方向）
    'walk': _tj([(-36.0, -64.1), (-53.5, -62.4), (-53.5, -59.7), (-45.2, -59.7), (-44.6, -61.0), (-36.0, -62.3), (-34.6, -62.4), (-34.4, -63.2)]),
    'grass': [_tj([(-34.95, -57.6), (-35.2, -53.0), (-35.6, -46.0), (-36.0, -41.5), (-36.7, -37.6), (-37.6, -35.4), (-38.1, -36.15), (-39.1, -39.7), (-44.5, -57.6)]), _tj([(-36.4, -62.2), (-44.4, -60.95), (-44.9, -59.9), (-35.0, -61.2)])]}
for q in TJ_PLAN['grass']: parks.append({'p': q, 'n': '', 'w': 0, 'h': [], 'g': 1, 'i': 1})                # 車道和歡樂茶室中間的草地
_tq = [SPoly(unflat(q)).buffer(1.0) for q in [TJ_PLAN['yard']] + TJ_PLAN['keep']]
trees[:] = [t for t in trees if not any(q.contains(SPoint(t[0], t[1])) for q in _tq)]
for _x, _z, _s in ((-30.35, -34.6, 0.98), (-32.0, -29.7, 1.05)): trees.append([*TJ(_x, _z), 2, _s])       # 長條花槽裡的兩棵樹
no_park += [[*TJ(*q), 7.0] for q in ((-31.5, -66.0), (-22.0, -64.5), (-8.0, -65.0), (-33.0, -52.0), (-50.0, -30.0), (-66.0, -30.0), (-80.0, -30.0))]
# ---- 第 36 版：北岸——大旗桿的廣場、州議會前面的河岸、樹林（形狀都在 tools/north_bank.py）
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import north_bank   # noqa: E402
north_bank.apply_map(houses, trees, roads, peds, pois, parks)
data = {
    'ibu': north_bank.GEO,
    'tpkIsle': flat(TPK_ISLE), 'horn': {'c': list(HORN['c']), 'a': list(HORN['a']), 'plaza': HORN['plaza']}, 'isleEdge': ISLE_EDGE, 'medians': MEDIANS, 'brickDark': BRICK_DARK, 'tar': TAR_D, 'tj': TJ_PLAN, 'siam': SIAM, 'siamWalk': SIAM_WALK, 'whiteKerb': WHITE_KERB, 'greyKerb': GREY_KERB, 'flush': flat([(-491.5, 54.5), (-489.5, 49), (-475, 37), (-470.2, 38.0), (-470.2, 42), (-482, 52)]),
    'hx': round(HX, 1), 'hy': round(HY, 1),
    'south': flat(SOUTH), 'north': flat(NORTH),
    'bridge': BRIDGE,
    'roads': roads, 'peds': peds, 'buildings': buildings, 'special': special,
    'maj': {k: v for k, v in MAJ.items() if k != '_'}, 'parks': parks, 'parking': parking, 'piers': piers, 'plazas': plazas, 'noPark': no_park, 'lotRows': lot_rows, 'lotLines': LOT_LINES, 'bikes': BIKES,
    'houses': houses, 'trees': trees, 'pois': pois, 'spawns': spawns, 'start': start,
}
with open(OUT, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
print('wrote', OUT)
occ.point(lambda v: v * 60).save(OUT.replace('.json', '-occupancy.png'))
