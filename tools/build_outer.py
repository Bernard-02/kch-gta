#!/usr/bin/env python3
"""擴充的地區（第 39 版）：python3 -I tools/build_outer.py <新的 OSM 檔> <舊的 OSM 檔> js/data/kuching.json js/data/outer.json [檢查圖.png]
使用者 2026-12-30：「你可以先做欸，地圖擴張的部分，但是建築物可以先block，不需要真實的那種」；範圍照他畫的紅線、貼著路切（tools/outer_area.py）。

老街區（kuching.json）是中間那個長方形 CORE，做得很細、進遊戲前就要有；外圍另外一包 outer.json，進遊戲後才補上（js/outer.js）。
兩包剛好在 CORE 的四邊接起來：馬路是「兩包的路合在一起」跑一次 build_roads.py，裡面的留給老街區（用老街區自己算的）、外面的進 outer.json，所以接縫兩邊的路一樣寬。
這支會把 kuching.json 超出 CORE 的路面、鋪面剪掉（以前往外多畫三百公尺當背景），所以**要從 build_map.py 開始整套重跑（tools/build_all.sh）**，不能只重跑這支。

outer.json：
  area      玩的範圍的外框（擋人的線）        land  兩岸的陸地（底層地面，[南岸, 東邊那塊, 北岸]；放在 kuching.json，一開始就要）
  surf lot kerbs lips   路面、停車場、路緣石、水泥邊（格式同 kuching.json）
  brick cement isle green park pond   鋪面：紅磚人行道、水泥、草地、公園、水池（三角形）
  roads     [{n, z, w, p}] 查街名、離路多遠；dash 車道線、lamps 路燈、trees 樹
  blocks    方塊房子 [{p, h, c, r}]：外框、高度、顏色編號、r=1 有斜屋頂；far = 1 是範圍外的（不擋人）
  banks     河岸的矮牆；bridges 過溪的橋兩側；barrier 邊界的紐澤西護欄
"""
import json, math, os, random, subprocess, sys, tempfile, time
T0 = time.time()
import numpy as np
from shapely.geometry import LineString, MultiLineString, Point, Polygon, box
from shapely.ops import unary_union, linemerge
from shapely.prepared import prep
from shapely.strtree import STRtree
from shapely import constrained_delaunay_triangles
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from outer_area import CORE, FARS, FARN, XW, XE, Osm, core_box, land, play_area, polys
NEW, OLD, K, OUT = sys.argv[1:5]; DBG = sys.argv[5] if len(sys.argv) > 5 else None
random.seed(20261230)
un = lambda f: list(zip(f[0::2], f[1::2]))   # noqa: E731
fl = lambda P, n=1: [round(v, n) for p in P for v in p]   # noqa: E731
o, o0 = Osm(NEW), Osm(OLD); D = json.load(open(K, encoding='utf-8')); HX, HY = CORE
assert abs(D['hx'] - HX) < .1 and abs(D['hy'] - HY) < .1
if D.get('clipped'): sys.exit('kuching.json 已經剪過了：請從 build_map.py 整套重跑')
P, EDGE, NAMES = play_area(o); LS, LN, WET, LE = land(o)
side = []                                                            # 邊界那幾條路整條留著（連分隔島另一邊的對向車道），再加對面的人行道
for k, (t, n) in o.W.items():
    if t.get('name') in NAMES and t.get('highway') not in (None, 'service', 'footway') and not (t.get('layer') or '0').startswith('-'):
        g = LineString(o.pts(k)).intersection(EDGE.buffer(24))
        if not g.is_empty: side.append(g.buffer((int(t['lanes']) * 3.3 + .8 if t.get('lanes') else 9) / 2 + 4.4))
side.append(EDGE.buffer(8.5)); P = unary_union([P, *side]).buffer(9).buffer(-15).buffer(6); P = Polygon(max(polys(P), key=lambda g: g.area).exterior).simplify(.25)
import pad_blocks      # noqa: E402
P = Polygon(unary_union([P, *[Polygon(q).buffer(.01) for q in pad_blocks.MORE]]).exterior).simplify(.25)      # 護欄往外推：路口對面照街景做好的那幾塊也放進來（第 62 版）
Z = P.buffer(110)                                                    # 做到範圍外 110 公尺（站在邊上看出去是真的街）
south = unary_union([LS, *LE]); pP, pZ, pcore = prep(P), prep(Z), prep(core_box)

# ------------------------------------------------------------ 路
WIDTH = {'trunk': 11, 'trunk_link': 6, 'primary': 11, 'primary_link': 6, 'secondary': 9, 'secondary_link': 5.5, 'tertiary': 7.5, 'tertiary_link': 5.5, 'residential': 6.5, 'living_street': 6, 'unclassified': 6.5, 'service': 4.2, 'track': 3}
CAR0 = {'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'residential', 'unclassified', 'service', 'track'}       # build_map.py 會放進老街區的
from opencc import OpenCC
S2T = OpenCC('s2t').convert
inside = lambda p, m: abs(p[0]) <= HX + m and abs(p[1]) <= HY + m   # noqa: E731
known = {r['n']: r['z'] for r in D['roads'] if r.get('n') and r.get('z')}
extra = []
for k, (t, n) in o.W.items():
    h = t.get('highway')
    if h not in WIDTH or t.get('area') == 'yes' or t.get('tunnel') or (t.get('layer') or '0').startswith('-'): continue
    pts = o.pts(k)
    if len(pts) < 2: continue
    if h == 'service' and t.get('service') == 'driveway' and LineString(pts).length < 28: continue
    one = t.get('oneway') == 'yes' or t.get('junction') == 'roundabout'; w = WIDTH[h]
    if t.get('lanes'): w = int(t['lanes']) * 3.3 + 0.8
    elif one and h in ('trunk', 'primary', 'secondary'): w = 7.6
    elif h == 'service': w = {'alley': 3.4, 'parking_aisle': 4.8, 'driveway': 3.6}.get(t.get('service'), 4.2)
    lanes = int(t['lanes']) if t.get('lanes') else (max(1, round((w - .8) / 3.3)) if one else 2)
    done = h in CAR0 and k in o0.W and any(inside(p, 60) for p in pts)          # 老街區那一包已經有這條路（到範圍外 320 公尺）：只補更遠的那一段
    runs, run = [], []
    for i, p in enumerate(pts):
        if done and inside(p, 320):
            if len(run) and not inside(run[-1], 320): run.append(p); runs.append(run)
            run = [p]
        else: run.append(p)
    runs.append(run)
    for q in runs:
        if len(q) < 2: continue
        for g in getattr(LineString(q).intersection(Z), 'geoms', [LineString(q).intersection(Z)]):
            if g.geom_type != 'LineString' or g.length < 1: continue
            r = {'t': h.replace('trunk', 'primary').replace('tertiary_link', 'tertiary').replace('living_street', 'residential'), 'w': round(w, 1), 'p': fl(g.coords)}
            if t.get('name'):
                r['n'] = t['name']; z = known.get(t['name']) or t.get('name:zh-Hant') or t.get('name:zh')
                if z: r['z'] = S2T(z)
            if one: r['o'] = 1
            if lanes != 2: r['l'] = lanes
            extra.append(r)
roads = D['roads'] + extra
# 一間一間照街景蓋的那幾排（js/lm/padungan_n1.js…，第 49 版）：從街區前面切 14 公尺下來當新的一棟。臨街線：站在馬路上看由左到右
PAD_ROWS = {'236525827': [(3101, [(953.3, -627.6), (989.2, -646.5)], 2)], '236525825': [(3102, [(907.6, -600.9), (946.5, -625.1)], 3)], '236525824': [(3103, [(973.3, -662.0), (936.0, -643.0)], 2)], '236525828': [(3104, [(932.1, -639.6), (900.5, -623.4)], 2)],
            '236525829': [(3105, [(863.5, -565.57), (902.4, -595.98)], 2)], '236525831': [(3106, [(820.9, -530.5), (859.1, -562.0)], 2)], '236497931': [(3107, [(751.7, -445.75), (778.8, -485.35)], 2), (3108, [(782.2, -490.9), (815.6, -526.1)], 2)],      # 第 50 版：往西到警局；警局那一塊中間有一條小巷
            '236525830': [(3109, [(885.9, -609.1), (858.1, -589.3)], 2)], '236525826': [(3110, [(854.3, -585.3), (810.4, -551.7)], 2)], '236525832': [(3111, [(807.58, -548.58), (768.83, -509.83)], 2)]}
PAD_F = {i: f for v in PAD_ROWS.values() for i, f, _ in v}
def front_strip(f, a, b):      # 臨街線往街區裡面 a～b 公尺那一條（負的是往馬路）
    (x0, y0), (x1, y1) = f; l = math.hypot(x1 - x0, y1 - y0); nx, ny = -(y1 - y0) / l, (x1 - x0) / l
    return Polygon([(x0 + nx * a, y0 + ny * a), (x1 + nx * a, y1 + ny * a), (x1 + nx * b, y1 + ny * b), (x0 + nx * b, y0 + ny * b)])
# 浮羅岸牌坊的路口（第 48 版）：OSM 的中心線是概略畫的，路面比實際寬、分隔島偏了兩三公尺，牌坊的腳才會踩在路緣上。
# 這裡的路緣照衛星圖描、再用 2026-02 的四個街景鏡頭交叉量過（每根柱腳離路緣約 0.4～0.7 公尺）
_mv = {(1030.2, -685.6): [(1038.5, -688.6), (1030.5, -684.4)], (1015.4, -677.8): [(1015, -676.8), (1002, -670)], (989.3, -665.9): [(989.3, -663.8)], (980.2, -660.5): [(980.2, -659.6)],
       (1010.1, -660.3): [(1009.5, -659.2), (1015.5, -660.5)], (1021.1, -662.8): [(1022, -660.3)], (1033.2, -658.9): [(1032, -657.3)]}
roads = [dict(r) for r in roads]
for r in roads:
    q = un(r['p'])
    if r['w'] > 7 and any(tuple(a) in _mv for a in q): r['p'] = fl([b for a in q for b in _mv.get(tuple(a), [a])])
# 第 59 版：Jalan Ban Hock 東段兩邊停車、13.5 公尺寬
for r in roads:
    if r.get('n') == 'Jalan Ban Hock' and min(r['p'][::2]) > 655: r['w'] = 13.5
# 第 58 版：Jalan Rumbia／Jalan Petanak 是四線道（衛星圖量 13 公尺）；往西那一頭中心線往南 1.5 公尺
for r in roads:
    if r.get('n') in ('Jalan Rumbia', 'Jalan Petanak') and 7 < r['w'] < 8 and not r.get('o') and max(r['p'][::2]) < 1250:
        r['w'], r['l'], r['dbl'] = 13.0, 4, 1 if r['n'] == 'Jalan Petanak' else 0
        if r['n'] == 'Jalan Rumbia': r['p'] = fl([(x, y - (1.5 if x < 935 else 0)) for x, y in un(r['p'])])
PAD_S = [(980.5, -666.1), (984.5, -666.5), (988.8, -667.9), (993.4, -669.9), (999.5, -672.6), (1005.3, -675.4), (1011, -678.4), (1018, -681.9), (1025, -685), (1031.3, -687.6), (1036, -690.3), (1039, -693), (1041.6, -696.3), (1045.6, -701.8), (1050.1, -706)]   # 南側路緣
PAD_N = [(1003.6, -653), (1005, -653.7), (1009, -655.1), (1012, -656), (1016, -656.8), (1019.5, -656.9), (1024, -656.3), (1031, -654.5), (1033.2, -653.4)]                                                                                                         # 北邊那根柱子站的草地，靠路的一側
PAD_ISLE = [(968, -645.6), (971.5, -647.3), (975, -648.85), (980, -650.9), (984, -652.5), (990.7, -655.4), (995.5, -657.7), (999.5, -659.5), (1003, -660.4), (1006, -661.3), (1009.9, -663.1), (1013.1, -664.1), (1017.3, -664.4), (1021.5, -664.1), (1025.3, -662.9), (1031.4, -660.4),
            (1032.8, -661.8), (1033.5, -668.5), (1034, -673.7), (1035.3, -678.3), (1037.7, -683.9), (1036.2, -684.3), (1029.8, -681.2), (1021.5, -676.9), (1014, -672.8), (1008.5, -669.7), (1004, -667.2), (997.7, -663.8), (990.2, -660), (985, -657), (980, -655.1), (975, -652.75), (971.5, -650.85), (968, -649.0)]   # 分隔島＋貓咪公園：同一塊
_rd = lambda q, r=.5: Polygon(q).buffer(-r).buffer(2 * r).buffer(-r)   # noqa: E731
PAD_ADD = [PAD_S + [(1054, -702), (1046, -690), (1041.5, -681), (1040, -672), (1040, -664), (1039, -657), (1035, -652.5)] + PAD_N[::-1] + [(1000, -652), (986, -646.5), (973, -641.5), (973, -661.5)],
           [(1000, -645), (1006, -642), (1013, -639), (1024, -641), (1023, -648), (1016.5, -651.9), (1012.5, -650.4), (1004, -646.9)]]
PAD_NODASH = Polygon([(980, -657), (1006, -668.3), (1038, -684.8), (1042, -697), (1008, -680), (980, -668)])      # 牌坊前後的標線在 js/lm/padungan_side.js
PAD_W = {3101: 1.5, 3102: 1.6, 3103: 1.8, 3104: 1.8}; PAD_WALK = [front_strip(f, -PAD_W.get(i, 1.7), .5) for i, f in PAD_F.items()]      # 店門口的人行道：街景量的路緣離柱子 1.6～2 公尺
for i, j in ((3103, 3104), (3107, 3108), (3106, 3105), (3109, 3110), (3110, 3111)):      # 兩排中間的小巷口：路緣接成一條（i 在左、j 在右，站在馬路上看）
    a, b = (front_strip(PAD_F[q], -PAD_W.get(q, 1.7), .5).exterior.coords for q in (i, j)); PAD_WALK.append(Polygon([a[1], b[0], b[3], a[2]]).convex_hull)
# 每排頭尾：人行道比原來的路緣寬 1 公尺的地方，斜斜接過去
# 分隔島（第 50 版）：衛星圖＋2026-02 街景量的，離北側店面 8.7～11.5 公尺、整條一樣寬；兩座紅磚斑馬道把它切斷。pt(排, s, t)：沿著店面 s、往馬路 t
def pad_pt(i, s, t):
    (x0, y0), (x1, y1) = PAD_F[i]; l = math.hypot(x1 - x0, y1 - y0); ux, uy = (x1 - x0) / l, (y1 - y0) / l; return (x0 + ux * s + uy * t, y0 + uy * s - ux * t)
def pad_line(t, a, b):      # 從 a 到 b（(排, s)）離店面 t 公尺的折線
    N = [3107, 3108, 3106, 3105, 3102]; i, j = N.index(a[0]), N.index(b[0]); L = [pad_pt(*a, t)]
    for k in range(i, j): L.append(tuple(LineString([pad_pt(N[k], -200, t), pad_pt(N[k], 300, t)]).intersection(LineString([pad_pt(N[k + 1], -300, t), pad_pt(N[k + 1], 200, t)])).coords[0]))
    return L + [pad_pt(*b, t)]
pad_band = lambda t0, t1, a, b: pad_line(t0, a, b) + pad_line(t1, a, b)[::-1]      # noqa: E731
PAD_WALK += [Polygon([pad_pt(i, s0, t0), pad_pt(i, s1, 1.7), pad_pt(i, s1, .4), pad_pt(i, s0, .2)]) for i, s0, t0, s1 in ((3107, -9, .69, .3), (3109, -7, .9, .3))]
PAD_MED = [pad_band(8.7, 11.5, (3107, 16.2), (3105, 1.0)), pad_band(8.7, 11.5, (3105, 9.6), (3105, 48)) ]
PAD_MED[1] = pad_line(8.7, (3105, 9.6), (3105, 48)) + [pad_pt(3102, 8, 9.0), pad_pt(3102, 19, 9.3), pad_pt(3102, 19, 11.7), pad_pt(3102, 8, 11.6)] + pad_line(11.5, (3105, 9.6), (3105, 48))[::-1]
PAD_ADD += [pad_band(1.5, 19.3, (3107, 7.6), (3107, 16.4)), pad_band(1.5, 19.3, (3105, .8), (3105, 9.8)), pad_band(1.5, 9.6, (3107, 14), (3102, 18)), pad_band(11.0, 19.3, (3107, 14), (3102, 18)), pad_band(8, 12.5, (3107, 14), (3102, 12))]
PAD_NODASH = unary_union([PAD_NODASH, Polygon(pad_band(11.0, 21, (3107, 7), (3102, 50))), Polygon(pad_band(0, 21, (3107, 7), (3107, 17))), Polygon(pad_band(0, 21, (3105, 0), (3105, 11)))])      # 南邊那一道只有一線車道＋停車格，斑馬道上沒有虛線
PAD_CUT = PAD_WALK + [_rd(q) for q in PAD_MED] + [_rd(PAD_ISLE), _rd(PAD_N[:-1] + [(1034.5, -652.2), (1037.5, -649.8), (1034, -648.8), (1030.5, -650.3), (1024, -650.4), (1016.5, -651.9), (1012.5, -650.3), (1004.3, -646.8), (1002.3, -648), (1002.1, -651)]), Polygon(PAD_S + [(1043, -706), (1036, -695), (1028, -691.5), (1010, -683), (998, -677), (980.5, -670)])]
lines = [LineString(un(r['p'])) for r in roads]
bands = unary_union([g.buffer(r['w'] / 2) for g, r in zip(lines, roads)])
print('新增的路', len(extra), '條', round(sum(LineString(un(r['p'])).length for r in extra) / 1000, 1), '公里')

# ------------------------------------------------------------ 土地用途
def way_poly(k):
    p = o.pts(k)
    if len(p) < 4 or o.W[k][1][0] != o.W[k][1][-1]: return None
    g = Polygon(p).buffer(0); return g if g.area > 5 else None
use = {k: [] for k in ('green', 'wood', 'shops', 'keep', 'pond', 'park', 'lot')}
old_park = {k for k in o0.W if any(inside(p, 40) for p in o0.pts(k))}
for k, (t, _) in o.W.items():
    g = way_poly(k)
    if g is None or not pZ.intersects(g): continue
    if t.get('natural') == 'water': use['pond'].append(g)
    elif t.get('landuse') in ('commercial', 'retail'): use['shops'].append(g)
    elif t.get('landuse') == 'cemetery' or t.get('amenity') in ('school', 'college', 'hospital', 'place_of_worship') or t.get('leisure') in ('sports_centre', 'track', 'swimming_pool'): use['keep'].append(g)
    elif t.get('natural') == 'wood' or t.get('landuse') == 'forest': use['wood'].append(g)
    elif t.get('leisure') in ('park', 'pitch', 'garden') or t.get('landuse') in ('grass', 'recreation_ground'): use['green' if k in old_park else 'park'].append(g)
    elif t.get('amenity') == 'parking' and 'building' not in t and not (k in o0.W and any(inside(p, 40) for p in o0.pts(k))): use['lot'].append(g)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pad_blocks      # noqa: E402,E702
use['lot'] += [q.difference(unary_union(pad_blocks.ISLES)) for q in pad_blocks.LOTS]
use['lot'].append(Polygon([(848.6, -410.2), (897.0, -467.6), (890.4, -473.0), (842.6, -415.0)]))      # Yung Kong Abell 前面的停車場（第 52 版，街景）
U = {k: unary_union(v) if v else Polygon() for k, v in use.items()}
core_park = unary_union([Polygon(un(p['p']), [un(h) for h in p.get('h', [])]).buffer(0) for p in D['parks']])

# ------------------------------------------------------------ 已經換成店屋的（第 41 版：Jalan Padungan 後半段到大貓）：放進 kuching.json，跟老街區用同一個店屋產生器；x = 1 是外圍的
REAL = {'236497931': 2, '236515222': 3, '236515297': 3, '236525479': 3, '236525480': 2, '236525824': 2, '236525825': 3, '236525826': 2, '236525827': 2, '236525828': 2, '236525829': 2, '236525830': 2, '236525831': 2, '236525832': 2}
have = [Polygon(un(b['p'])).buffer(0) for b in D['buildings']]; done_real = []
for k, lv in REAL.items():
    g = max(polys(way_poly(k).difference(bands.buffer(.7)).buffer(-.4, join_style='mitre').buffer(.4, join_style='mitre')), key=lambda q: q.area).simplify(.35); g = Polygon(g.exterior if g.exterior.is_ccw else g.exterior.coords[::-1])       # 店屋產生器要逆時針
    if any(h.intersection(g).area > .25 * min(g.area, h.area) for h in have): print('老街區已經有', k); continue
    if k in PAD_ROWS:
        for i, f, n in PAD_ROWS[k]:
            q = front_strip(f, 0, 14); D['buildings'].append({'k': 'shophouse', 'lv': n, 'p': fl((q.exterior if q.exterior.is_ccw else Polygon(q.exterior.coords[::-1]).exterior).coords[:-1]), 'id': i, 'x': 1}); done_real.append(q); g = g.difference(front_strip(f, -4, 14.02))
        if k == '236525832': g = g.difference(Polygon([pad_pt(3111, 54.75, -13), pad_pt(3111, 62, -13), pad_pt(3111, 62, -80), pad_pt(3111, 54.75, -80)]))      # 西邊側牆跟前面那棟對齊
        if k == '236497931': g = g.difference(front_strip([PAD_F[3107][1], PAD_F[3108][0]], -4, 60))      # 丁丁麵和民豐居中間的小巷一路通到後街
        g = sorted((q for q in polys(g.buffer(-.5, join_style='mitre').buffer(.5, join_style='mitre')) if q.area > 60), key=lambda q: -q.area)[:2 if k == '236497931' else 1]
    else: g = [g]
    for n, q in enumerate(g): q = Polygon(q.exterior if q.exterior.is_ccw else q.exterior.coords[::-1]); done_real.append(q); D['buildings'].append({'k': 'shophouse', 'lv': lv, 'p': fl(q.exterior.coords[:-1]), 'id': int(k) % 100000 + n * 500000, 'x': 1})
print('換成店屋', len(done_real), '排')
GATE = way_poly('1388131128'); CAT = Point(1025, -673); D['special']['gate2'] = {'p': fl(GATE.exterior.coords[:-1])}
# ------------------------------------------------------------ 房子：地圖檔的外框 → 方塊
cb = [Polygon(un(b['p'])).buffer(0) for b in D['buildings']]; ct = STRtree(cb)
special = [Polygon(un(v['p'])).buffer(0) for v in D['special'].values()]
blocks, bpoly = [], []
TALL = {'Hotel Grand Continental Kuching': 11, 'Grand Supreme Hotel': 5, 'Menara MAA': 12, 'Miramar Plaza': 7, 'Kuching Park Hotel': 6}
def add_block(t, g):
    if g.area < 18 or not (pZ.intersects(g) or (g.distance(P) < 620 and not WET.contains(g.centroid))): return
    if any(cb[i].intersection(g).area > .25 * min(g.area, cb[i].area) for i in ct.query(g)) or any(s.intersects(g) for s in special): return    # 老街區已經有
    q = g.simplify(.7).difference(bands.intersection(box(*g.bounds)).buffer(.7)) if g.distance(P) < 160 else g.simplify(1.6)      # 房子讓路：路的寬度是估的，外框壓到路就往內縮
    q = [Polygon(v.exterior).simplify(.45) for v in polys(q.buffer(-.4, join_style='mitre').buffer(.4, join_style='mitre')) if v.area > 16]
    kind, name, a = t.get('building'), t.get('name', ''), g.area
    if kind == 'roof': H = 4.2
    elif t.get('building:levels', '').isdigit(): H = int(t['building:levels']) * 3.3 + .8
    elif name in TALL: H = TALL[name] * 3.3 + 1
    elif 'Hotel' in name or kind == 'hotel': H = 8 * 3.3
    elif name.startswith(('Menara', 'Wisma')) or kind == 'office': H = 7 * 3.4
    elif kind == 'parking': H = 13
    elif kind in ('school', 'college') or U['keep'].contains(g.centroid): H = 10.4
    elif U['shops'].contains(g.centroid) or a > 420: H = (2 if a > 4200 else 3) * 3.5 + 1.0
    elif a < 60: H = 3.2
    else: H = random.choice((4.2, 7.0, 7.0)) if a < 330 else 10.8
    for v in q:
        far = not pP.intersects(v)
        blocks.append({'p': v, 'h': round(H + (0 if far and False else random.choice((0, 0, .3, -.3))), 1), 'c': random.randrange(6), 'r': 1 if a < 330 and H < 8 and len(v.exterior.coords) <= 8 else 0, 'far': far, 't': kind or 'yes', 'n': name}); bpoly.append(v)
for k, (t, _) in o.W.items():
    if 'building' in t:
        g = way_poly(k)
        if g is not None: add_block(t, g)
for t, m in o.R:
    if 'building' in t:
        for ref, role in m:
            if role == 'outer' and ref in o.W and way_poly(ref) is not None: add_block(t, way_poly(ref))
nreal = len(blocks); print('地圖檔裡的房子', nreal, '棟，範圍內', sum(not b['far'] for b in blocks))

# 地圖檔沒畫的房子：微軟公開的房屋外框（tools/ms_buildings.py，第 54 版；以前是沿著路推測的）
nor = prep(LN.buffer(-9)); sou = prep(south.buffer(-9))
import ms_buildings      # noqa: E402
_sh = [b['p'] for b in blocks if b['t'] in ('retail', 'commercial')] + done_real
_av = unary_union([U['pond'], core_park, *[g.buffer(6) for g in special], *[Polygon(un(q)).buffer(0) for q in []]])
_ms = ms_buildings.build(P, bpoly + cb, _av, WET, bands, U['shops'], lambda c: nor.contains(c), _sh, core_box)
_in = [b for b in _ms if core_box.contains(b['p'].centroid)]; _ms = [b for b in _ms if not core_box.contains(b['p'].centroid)]
blocks += _ms; bpoly += [b['p'] for b in _ms]
_vd = [Point(q) for q in pad_blocks.VOID]; _ht = [Point(q[0]) for q in pad_blocks.OUTER.values() if q[0]] + [Point(q) for q in pad_blocks.EXTRA.values()]; _k = [i for i, b in enumerate(blocks) if b['far'] or not any(b['p'].contains(q) for q in _vd) or any(b['p'].contains(q) for q in _ht)]; blocks, bpoly = [blocks[i] for i in _k], [bpoly[i] for i in _k]      # 沒有的房子在鋪路以前就拿掉，不然地上會留一塊凸起來的洞
# 老街區裡的北岸木屋（world.js 蓋的）也改成真的位置：[東, 北, 角度, 寬, 深, 顏色]
def _hs(b):
    q = list(b['p'].minimum_rotated_rectangle.exterior.coords); c = b['p'].centroid; w, d = math.dist(q[0], q[1]), math.dist(q[1], q[2]); return [round(c.x, 1), round(c.y, 1), round(math.atan2(q[1][1] - q[0][1], q[1][0] - q[0][0]), 2), round(w, 1), round(d, 1), b['c']]
_hz = prep(unary_union([b['p'].buffer(1.6) for b in _in])); _n0 = len(D['trees']); D['trees'] = [t for t in D['trees'] if t[1] < 150 or not _hz.contains(Point(t[:2]))]; print('木屋位置上的樹拿掉', _n0 - len(D['trees']))
print('老街區北岸的木屋', len(D['houses']), '→', len(_in)); _in = [b for b in _in if b['p'].area > 30 and math.dist(b['p'].centroid.coords[0], (-154.6, 384.3)) > 1 and not pad_blocks.KVOID.intersects(b['p'])]; D['houses'] = [_hs(b) for b in _in]

# ------------------------------------------------------------ 路面：兩包合在一起跑 build_roads.py
near = [b for b in blocks if b['p'].distance(P) < 160]
D2 = {**D, 'cutIsles': D.get('cutIsles', []) + [fl(g.exterior.coords[:-1]) for g in PAD_CUT], 'fillRoad': D.get('fillRoad', []) + [fl(q) for q in PAD_ADD], 'roads': roads, 'simp': .12, 'hx': 2600, 'hy': 2300, 'parking': D['parking'] + [fl(g.exterior.coords[:-1]) for q in use['lot'] for g in polys(q.difference(core_box).difference(WET))],
      'buildings': D['buildings'] + [{'p': fl(b['p'].exterior.coords[:-1], 2), 'k': 'x', 'lv': 1, 'id': 0} for b in near]}
tmp = tempfile.mkdtemp(); f2 = os.path.join(tmp, 'd2.json'); json.dump(D2, open(f2, 'w')); subprocess.run([sys.executable, '-I', os.path.join(HERE, 'build_roads.py'), f2], check=True); D2 = json.load(open(f2))

# ------------------------------------------------------------ 剪開：老街區留裡面、外圍留外面
def half(poly, ax, lim, sg):                                         # 多邊形（點可以帶別的數字）留 sg·(p[ax] − lim) <= 0 的那一半
    out = []
    for i in range(len(poly)):
        a, b = poly[i - 1], poly[i]; da, db = sg * (a[ax] - lim), sg * (b[ax] - lim)
        if (da <= 0) != (db <= 0): t = da / (da - db); out.append(tuple(u + (v - u) * t for u, v in zip(a, b)))
        if db <= 0: out.append(b)
    return out
def cut(V, I, A, keep_in):
    """A：每個頂點附帶的數字 [(名字, 每點幾個, 陣列)]。回傳 (V, I, {名字: 陣列})"""
    n = len(V) // 2; W = [tuple(V[i * 2:i * 2 + 2]) + tuple(v for _, m, a in A for v in a[i * m:i * m + m]) for i in range(n)]
    ids, nv, ni = {}, [], []
    def put(q):
        if len(q) < 3: return
        k = []
        for p in q:
            key = tuple(round(v, 3) for v in p)
            if key not in ids: ids[key] = len(nv); nv.append(key)
            if not k or k[-1] != ids[key]: k.append(ids[key])
        if len(k) > 2 and k[0] == k[-1]: k.pop()
        for j in range(1, len(k) - 1):
            a, b, c = nv[k[0]], nv[k[j]], nv[k[j + 1]]
            if len({k[0], k[j], k[j + 1]}) == 3 and abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-3: ni.extend((k[0], k[j], k[j + 1]))
    for j in range(0, len(I), 3):
        t = [W[I[j]], W[I[j + 1]], W[I[j + 2]]]; xs, ys = [p[0] for p in t], [p[1] for p in t]
        if max(xs) <= HX and min(xs) >= -HX and max(ys) <= HY and min(ys) >= -HY:
            if keep_in: put(t)
        elif min(xs) >= HX or max(xs) <= -HX or min(ys) >= HY or max(ys) <= -HY:
            if not keep_in: put(t)
        elif keep_in: put(half(half(half(half(t, 0, HX, 1), 0, -HX, -1), 1, HY, 1), 1, -HY, -1))
        else:
            put(half(t, 0, HX, -1)); put(half(t, 0, -HX, 1)); m = half(half(t, 0, HX, 1), 0, -HX, -1)
            if len(m) > 2: put(half(m, 1, HY, -1)); put(half(m, 1, -HY, 1))
    out, at = {}, 2
    for nme, m, a in A: out[nme] = [int(round(v)) if isinstance(a[0], int) else v for p in nv for v in p[at:at + m]]; at += m
    return [v for p in nv for v in p[:2]], ni, out
def cut_lines(L, keep_in):
    out = []
    for f in L:
        g = LineString(un(f)); q = g.intersection(core_box) if keep_in else g.difference(core_box)
        if q.is_empty: continue
        q = linemerge(q) if q.geom_type == 'MultiLineString' else q
        for s in getattr(q, 'geoms', [q]):
            if s.geom_type == 'LineString' and s.length > .05: out.append(fl(s.coords, 2))
    return out
kh, lh = cut_lines(D2['kerbs'], False), cut_lines(D2['lips'], False)
sv, si, _ = cut(D2['surf']['v'], D2['surf']['i'], [], False); lv, li, _ = cut(D2['lotSurf']['v'], D2['lotSurf']['i'], [], False)
for k in ('surf', 'lotSurf'): v, i, _ = cut(D[k]['v'], D[k]['i'], [], True); D[k] = {'v': v, 'i': i}
for k in ('kerbs', 'lips'): D[k] = cut_lines(D[k], True)
for k, q in D['pave'].items():
    A = [(n, 2 if n == 't' else 1, q[n]) for n in ('a', 't', 'c') if n in q]; v, i, e = cut(q['v'], q['i'], A, True); q.update({'v': v, 'i': i, **e})

# ------------------------------------------------------------ 鋪面
def tri_union(v, i):
    p = un(v); return unary_union([g.buffer(.012, join_style='mitre') for g in (Polygon([p[i[j]], p[i[j + 1]], p[i[j + 2]]]) for j in range(0, len(i), 3)) if g.area > 1e-6])
road, lots = tri_union(sv, si), tri_union(lv, li); drive = unary_union([road, lots]); KL = unary_union([LineString(un(k)) for k in kh])
bld = unary_union([b['p'] for b in near] + cb)
sland = south.intersection(Z).difference(core_box); nland = LN.intersection(Z).difference(core_box)
city = unary_union([U['shops']] + [g.buffer(13) for g in done_real] + [b['p'].buffer(13) for b in blocks[:nreal] if b['p'].area > 150 and not b['far']]).buffer(9).buffer(-9)
city = city.difference(unary_union([U['park'], U['wood'], U['green']]))
main = unary_union([g.buffer(r['w'] / 2 + 3.4) for g, r in zip(lines, roads) if r['t'] in ('primary', 'secondary', 'tertiary') and pZ.intersects(g)]).intersection(south)        # 大馬路兩邊一定有人行道
free_ = sland.difference(drive); solid = unary_union([bld, drive])
isles = [g for g in polys(free_) if g.area < 7000 and g.boundary.distance(sland.boundary) > .5 and g.intersection(bld).area < 1]
green, cement = [], []
for g in isles: (cement if g.buffer(-.8).is_empty else green).append(g)
rest = free_.difference(unary_union(isles)); band = KL.buffer(3.0, cap_style='flat', join_style='round').intersection(rest).difference(bld)
fill = unary_union([band, solid]).buffer(3.4, join_style='mitre').buffer(-3.4, join_style='mitre')
walk = unary_union([band, fill.intersection(KL.buffer(9)).intersection(rest)]).difference(solid).intersection(city.union(main)).buffer(-.3).buffer(.3).intersection(rest)
walk = [q for q in polys(walk) if q.area > 10 and not q.buffer(-.45).is_empty]
paths = unary_union([LineString(o.pts(k)).buffer(1.1, cap_style='flat') for k, (t, n) in o.W.items() if t.get('highway') in ('footway', 'path', 'pedestrian', 'steps') and len(o.pts(k)) > 1 and not t.get('tunnel') and LineString(o.pts(k)).distance(P) < 60])
paths = paths.intersection(unary_union([sland, nland])).difference(unary_union([solid, U['pond'], *walk])).buffer(-.1).buffer(.1)
ponds = U['pond'].difference(core_box).difference(solid)
lawn = rest.difference(unary_union([solid, city, paths, ponds, core_park, *walk]))
# 遊戲裡人行道高度的圖層不會畫到馬路上、房子會蓋住地板，所以真正交出去的草地、紅磚不用扣掉馬路和房子（形狀簡單很多）
lawn2 = south.intersection(P.buffer(900)).difference(core_box).difference(unary_union([city, core_park])).simplify(.8); walk2 = polys(unary_union([q.buffer(.7, join_style='mitre') for q in walk]).intersection(city.union(main).buffer(.5)).difference(unary_union(isles) if isles else Polygon()).intersection(sland).simplify(.3))
park = U['park'].union(U['wood']).intersection(unary_union([sland, nland]))
cement += [q for q in polys(paths) if q.area > 2]
_g = Polygon([(980.5, -666.1), *PAD_S[2:], (1043, -712), (1025, -697), (1000, -686), (980.5, -676)]).buffer(.3).union(unary_union([front_strip(f, -2.2, 1).buffer(1.5, join_style='mitre') for f in PAD_F.values()] + [front_strip([PAD_F[i][1], PAD_F[j][0]], -2.2, 14) for i, j in ((3107, 3108), (3106, 3105), (3109, 3110), (3110, 3111), (3103, 3104))] + [Polygon(un(q)).buffer(0) for q in D.get('stone', [])])); _gi = unary_union([Polygon(un(q)).buffer(0) for q in D.get('greenIsle', [])]).difference(core_box); green += [q for q in polys(_gi.difference(drive)) if q.area > .2]; walk2 = [q for w in walk2 for q in polys(w.difference(_gi)) if q.area > .5]; cement += [q for z in D.get('lanes', []) for q in polys(Polygon(un(z)).buffer(.6).difference(unary_union([drive, bld, *cement]))) if q.area > .5]; cement += [q for w in walk2 for q in polys(w.intersection(_g)) if q.area > .5]; walk2 = [q for w in walk2 for q in polys(w.difference(_g)) if q.area > .5]      # 牌坊南邊的人行道是灰石磚
# 浮羅岸附近（第 52 版）：組屋中間是草地、店屋和車行門口是水泥地
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import pad_blocks      # noqa: E402,E702
NEWB = pad_blocks.outer(blocks, {b['id'] for b in D['buildings']}); _lw = unary_union(pad_blocks.LAWN).difference(KL.buffer(3.3)); _fc = unary_union([Polygon(un(b['p'])).buffer(7.5, join_style='mitre') for b in NEWB if b['id'] in pad_blocks.FORE]).difference(_lw)
_il = unary_union(pad_blocks.ISLES); green += polys(_il); walk2 = [q for w in walk2 for q in polys(w.difference(_il))]; cement = [q for w in cement for q in polys(w.difference(_il))]; lawn2 = lawn2.union(_lw); walk2 = [q for g in walk2 for q in polys(g.difference(unary_union([_lw, _fc])))]; cement = [q for g in cement for q in polys(g.difference(_lw))] + polys(_fc.difference(unary_union(green)) if green else _fc)
def tri(gs, ang=False):
    v, idx, a = [], [], []
    for g in gs:
        g = g.simplify(.12) if not ang else g; g = g if g.is_valid else g.buffer(0)
        for g in polys(g):
            th = 0
            if ang:
                sx = sy = 0; c = KL.intersection(g.buffer(1.2))
                for l in getattr(c, 'geoms', [c]):
                    if l.geom_type != 'LineString': continue
                    q = list(l.coords)
                    for (x0, y0), (x1, y1) in zip(q, q[1:]): L = math.hypot(x1 - x0, y1 - y0); t = 2 * math.atan2(y1 - y0, x1 - x0); sx += L * math.cos(t); sy += L * math.sin(t)
                th = round(math.atan2(sy, sx) / 2, 3)
            ids = {}
            for t in polys(constrained_delaunay_triangles(g)):
                k = []
                for x, y in list(t.exterior.coords)[:3]:
                    key = (round(x, 2), round(y, 2))
                    if key not in ids: ids[key] = len(v) // 2; v.extend(key); a.append(th)
                    k.append(ids[key])
                if len(set(k)) == 3: idx += k
    return {'v': v, 'i': idx, **({'a': a} if ang else {})}

# ------------------------------------------------------------ 車道線、路燈
tl = STRtree(lines); dash, lamps = [], []; pc = prep(core_box.buffer(1)); flip = 1; pd = prep(drive); pb = prep(bld.buffer(.5)); pw = prep(WET.buffer(1))
def crossed(p, ri, u):
    for j in tl.query(Point(p).buffer(8)):
        r = roads[j]
        if j == ri or r['w'] < 5 or lines[j].distance(Point(p)) > r['w'] / 2 - .6: continue
        s = lines[j].project(Point(p)); a, b = lines[j].interpolate(max(0, s - 1)), lines[j].interpolate(s + 1); L = math.hypot(b.x - a.x, b.y - a.y) or 1
        if abs((b.x - a.x) * -u[1] + (b.y - a.y) * u[0]) / L > .34: return True
    return False
for ri, (r, g) in enumerate(zip(roads, lines)):
    if r['t'] in ('service', 'track') or not pZ.intersects(g): continue
    if r['w'] >= 6 and g.length > 6:
        n = r.get('l', 2) if r.get('o') or 'dbl' in r else 2; lw = (r['w'] - .8) / n
        for k in range(1, n):
            if r.get('dbl') and k == n // 2:      # 中間的雙白線
                for sd in (-.14, .14):
                    s = .5
                    while s + 2 < g.length:
                        a, b = g.interpolate(s), g.interpolate(min(g.length, s + 3)); L = math.hypot(b.x - a.x, b.y - a.y) or 1; u = ((b.x - a.x) / L, (b.y - a.y) / L); q = [(a.x + u[1] * sd, a.y - u[0] * sd), (b.x + u[1] * sd, b.y - u[0] * sd)]
                        if not crossed(q[0], ri, u) and not crossed(q[1], ri, u): dash += fl(q, 2)
                        s += 3
                continue
            off = (k - n / 2) * lw; s = 3.0
            while s + 3 < g.length:
                q = []
                for e in (s, s + 3):
                    a, b = g.interpolate(max(0, e - .5)), g.interpolate(min(g.length, e + .5)); L = math.hypot(b.x - a.x, b.y - a.y) or 1; u = ((b.x - a.x) / L, (b.y - a.y) / L); c = g.interpolate(e); q.append((c.x + u[1] * off, c.y - u[0] * off)); last = u
                if PAD_NODASH.contains(Point(q[0])) or PAD_NODASH.contains(Point(q[1])): s += 9; continue
                if not pc.contains(Point(q[0])) and pd.contains(Point(q[0])) and pd.contains(Point(q[1])) and not crossed(q[0], ri, last) and not crossed(q[1], ri, last): dash += fl(q, 2)
                s += 9
    if r['w'] >= 6.4 and pP.intersects(g):
        s = 14.0
        while s < g.length:
            flip = -flip; a, b = g.interpolate(max(0, s - .5)), g.interpolate(min(g.length, s + .5)); L = math.hypot(b.x - a.x, b.y - a.y) or 1; ux, uy = (b.x - a.x) / L, (b.y - a.y) / L; off = (r['w'] / 2 + 1) * flip; c = g.interpolate(s); x, y = c.x - uy * off, c.y + ux * off; q = Point(x, y)
            if pP.contains(q) and not pc.contains(q) and not pd.intersects(q.buffer(.5)) and not pb.contains(q) and not pw.contains(q): lamps += [round(x, 1), round(y, 1), round(math.atan2(-ux * flip, uy * flip), 2)]
            s += 38

# ------------------------------------------------------------ 樹：林子、公園、草地上零星的
trees = []; busy = unary_union([solid.buffer(1.4), WET.buffer(3), ponds.buffer(1.5), paths.buffer(.8), KL.buffer(.9), P.exterior.buffer(1.5), CAT.buffer(9), GATE.buffer(5), *[w.buffer(.2) for w in walk]]); pbz = prep(busy); tg = {}
def plant(g, per, kinds, lim=10 ** 9, gap=5.0):
    n = 0
    for q in polys(g):
        a = prep(q); x0, y0, x1, y1 = q.bounds; want = min(lim - n, q.area / per); want = int(want) + (random.random() < want % 1); got = 0
        for _ in range(want * 5):
            if got >= want: break
            x, y = random.uniform(x0, x1), random.uniform(y0, y1); s = Point(x, y); c = (int(x // 8), int(y // 8))
            if not a.contains(s) or pbz.contains(s) or any(math.hypot(x - u, y - v) < gap for i in (-1, 0, 1) for j in (-1, 0, 1) for u, v in tg.get((c[0] + i, c[1] + j), ())): continue
            tg.setdefault(c, []).append((x, y)); trees.append([round(x, 1), round(y, 1), random.choice(kinds), round(random.uniform(.75, 1.25), 2)]); got += 1
        n += got
near_ = P.buffer(90).difference(core_box)
plant(U['wood'].intersection(near_), 270, (1, 1, 2)); plant(U['park'].intersection(near_), 480, (1, 1, 2, 0)); plant(U['keep'].intersection(near_), 1100, (1, 2)); plant(lawn.difference(U['park']).intersection(near_), 1000, (1, 2, 2, 0)); _nl = nland.intersection(near_).difference(unary_union([U['wood'], U['park']])); _th = pad_blocks.thicket(nland.intersection(P.buffer(110)).difference(solid.buffer(1.5)), P.buffer(22)); plant(_th.intersection(P.buffer(45)), 62, (1, 2, 2, 2, 0), gap=4.4); plant(_th.difference(P.buffer(45)), 150, (1, 2, 2), gap=6); plant(_nl.difference(_th.buffer(3)), 1500, (0, 0, 1, 2, 2))
plant(P.buffer(330).difference(near_).difference(core_box).difference(WET), 3600, (1, 1, 2, 0), gap=8)
trees += [[1021.3, -653.2, 1, .85], [1028.8, -651.6, 1, .95]] + [[x, y, k, z] for x, y, k, z in ((983, -672.5, 2, .85), (986.5, -677.5, 1, 1), (983, -682, 1, 1), (995, -688, 2, .9), (989, -689, 1, 1.1), (1005, -688.5, 1, .9), (1014, -693.5, 2, 1), (1023, -698.5, 1, 1.05), (1032, -703.5, 2, .95), (980, -696, 1, 1))]      # 牌坊兩側（衛星圖）
_pb = Polygon(pad_band(0, 21.5, (3107, 7), (3102, 50))).buffer(1).union(unary_union([Polygon(un(q)).buffer(4) for q in D.get('bw', [])[:2]]))      # 這一段的路燈改用 js/lm/padungan_median.js 的深藍金環燈
trees += [[round(x, 1), round(y, 1), 1, z] for (x, y), z in ((pad_pt(3107, 8.2, 10), 1.0), (pad_pt(3108, -3.4, 10), 1.3), (pad_pt(3106, 36.7, 10), 1.25), (pad_pt(3106, 44.6, 10), 1.15), (pad_pt(3105, -1.3, 10), 1.05), (pad_pt(3105, 15.8, 10), 1.1), (pad_pt(3102, -2.8, 10.2), 1.1), (pad_pt(3102, 8, 10.2), 1.3), (pad_pt(3102, 13.2, 10.3), 1.15), (pad_pt(3102, 39.9, 9.8), 1.15))]      # 路中間的大雨樹（街景投影到地面）
lamps = [v for i in range(0, len(lamps), 3) if not _pb.contains(Point(lamps[i], lamps[i + 1])) for v in lamps[i:i + 3]]
lamps = [v for i in range(0, len(lamps), 3) if min(math.hypot(lamps[i] - x, lamps[i + 1] - y) for x, y in ((999.6, -674.6), (1004.1, -665.3), (1005.3, -662.7), (1009.8, -653.4))) > 3.5 for v in lamps[i:i + 3]]      # 不要貼著牌坊的柱子
print('樹', len(trees), '路燈', len(lamps) // 3, '車道線', len(dash) // 4)

# ------------------------------------------------------------ 河岸、橋、邊界
banks, bridges = [], []; pzone = P.buffer(60); outerbox = box(XW + 2, FARS + 2, XE - 2, FARN - 2)
for g in (LS, *LE, LN):
    ring = LineString(list(g.exterior.coords if g.exterior.is_ccw else g.exterior.coords[::-1]))        # 陸地在左手邊
    q = ring.intersection(outerbox).intersection(pzone).difference(core_box).difference(drive.buffer(.35)); q = linemerge(q) if q.geom_type == 'MultiLineString' else q
    for s in getattr(q, 'geoms', [q]):
        if s.geom_type != 'LineString' or s.length < .5: continue
        c = list(s.simplify(.25).coords); mid = s.interpolate(s.length / 2); e = s.interpolate(min(s.length, s.length / 2 + .2)); L = math.hypot(e.x - mid.x, e.y - mid.y) or 1
        if not g.contains(Point(mid.x - (e.y - mid.y) / L * .4, mid.y + (e.x - mid.x) / L * .4)): c.reverse()
        banks.append(fl(c, 2))
for g in polys(drive.intersection(WET.buffer(1.2)).intersection(P)):
    if g.area < 60: continue
    q = g.boundary.intersection(drive.boundary.buffer(.05)).intersection(WET.buffer(1.0)); q = linemerge(q) if q.geom_type == 'MultiLineString' else q
    for s in getattr(q, 'geoms', [q]):
        if s.geom_type == 'LineString' and s.length > 3: bridges.append(fl(s.simplify(.1).coords, 2))
# 邊界一整圈都是紐澤西護欄（使用者 2026-12-31：「封路的部分，全部都用紐澤西護欄，不要有類似草叢的護欄」）：barrier = [[種類, x, y, …]…]；種類 2 在馬路上（一塊一塊、貼著路面）、1 離路 6 公尺以內（一塊一塊）、0 遠的（連成一條、省面數）
barrier = []; ring = P.exterior; n = int(ring.length / 2); pdz = prep(drive.buffer(.3)); near = prep(drive.buffer(6)); wetp = prep(WET.buffer(-.5)); pbb = prep(bld.buffer(.6)); run = None
def kind_at(i):
    m = ring.interpolate((i % n + .5) * ring.length / n); return None if wetp.contains(m) else 2 if pdz.contains(m) else None if pbb.contains(m) else 1 if near.contains(m) else 0
def close(run):
    if run: barrier.append([run[0]] + fl(LineString(run[1]).simplify(.08).coords, 2))
for i in range(n):
    a, b = ring.interpolate(i * ring.length / n), ring.interpolate((i + 1) * ring.length / n); kind = kind_at(i)
    if run and run[0] != kind: close(run); run = None
    if kind is not None: run = run or (kind, [(a.x, a.y)]); run[1].append((b.x, b.y))
close(run)

# ------------------------------------------------------------ 地標名字
pois = []
for t, p in [(t, o.N[k]) for k, t in o.NT.items()] + [(t, way_poly(k).centroid.coords[0]) for k, (t, _) in o.W.items() if ('building' in t or 'amenity' in t or 'leisure' in t) and way_poly(k) is not None]:
    z = t.get('name:zh-Hant') or t.get('name:zh') or ''
    if not t.get('name') or not pP.contains(Point(p)) or inside(p, 0): continue
    if t.get('leisure') == 'park' or (z and (t.get('tourism') in ('museum', 'attraction') or t.get('amenity') in ('townhall', 'school', 'place_of_worship'))): pois.append({'n': t['name'], 'z': S2T(z), 'x': round(p[0], 1), 'y': round(p[1], 1), 'r': 120 if t.get('leisure') == 'park' else 38})
pois = [q for i, q in enumerate(pois) if all(q['n'] != w['n'] for w in pois[:i])]
pois.append({'n': 'Great Cat of Kuching', 'z': '大貓雕像', 'x': 1027.7, 'y': -671.3, 'r': 45})

import city_kinds      # noqa: E402
city_kinds.classify(blocks, roads, lines, U['shops'], U['keep'], lambda c: nor.contains(c), bands)
for b in _in: b['p'] = Polygon(b['p'].minimum_rotated_rectangle.exterior.coords); b['k0'] = 1      # 老街區北岸的甘榜屋：同一種畫法（js/city.js）
city_kinds.classify(_in, roads, lines, U['shops'], U['keep'], lambda c: True, bands)
pad_blocks.yards(blocks + _in)
import collections as _c; print('方塊的種類', sorted(_c.Counter((b['k'], int(b['far'])) for b in blocks if not b.get('x')).items())); print('有名字的', [(b['n'], b['k'], round(b['p'].centroid.x), round(b['p'].centroid.y), round(b['p'].area)) for b in blocks if b.get('n') and not b.get('x') and not b['far']])
D['buildings'] += NEWB; D['lotRows'] = D.get('lotRows', []) + pad_blocks.PARK_OUT; trees = [t for t in trees if not any(q.contains(Point(t[:2])) for q in pad_blocks.NOTREE)] + [list(t) for t in pad_blocks.PALMS]; D['abellPots'] = [v for q in pad_blocks.POTS for v in q]      # 浮羅岸附近的方塊換成照街景做的房子（第 52 版）
out = {'plants': pad_blocks.plants(unary_union([bands.buffer(.25), *[Polygon(q) if not hasattr(q, 'area') else q for q in use['lot']]]), [Polygon(un(b['p'])) if isinstance(b['p'], list) else b['p'] for b in list(NEWB) + [q for q in blocks if not q.get('x')]]), 'area': fl(P.simplify(.3).exterior.coords[:-1], 2), 'surf': {'v': sv, 'i': si}, 'lot': {'v': lv, 'i': li}, 'kerbs': kh, 'lips': lh,
       'brick': tri([q for q in walk2 if q.area > 8], True), 'cement': tri(cement), 'isle': tri(green), 'green': tri(polys(lawn2)), 'park': tri(polys(park)), 'pond': tri(polys(ponds)), 'pondEdge': [fl(q.exterior.simplify(.3).coords, 1) for q in polys(ponds) if pP.intersects(q)],
       'roads': [{k: r[k] for k in ('n', 'z', 'w', 'p') if k in r} for r, g in zip(roads, lines) if pZ.intersects(g) and not pcore.contains(g)],
       'dash': dash, 'ybars': pad_blocks.YBARS, 'bw': D.get('bw', []) + [fl(q) for q in [pad_band(.5, 21.5, (3107, 7), (3102, 20)), pad_band(.5, 21.5, (3102, 18), (3102, 75))] + [Polygon(PAD_ISLE).buffer(1).simplify(.3).exterior.coords[:-1], LineString(PAD_S).buffer(1).simplify(.3).exterior.coords[:-1]]], 'bwi': D.get('bwi', []) + [fl(Polygon(q).buffer(1).simplify(.3).exterior.coords[:-1]) for q in PAD_MED + [PAD_ISLE, [pad_pt(3102, 10, 8.5), pad_pt(3102, 50, 8.5), pad_pt(3102, 75, 9), pad_pt(3102, 75, 13), pad_pt(3102, 50, 12), pad_pt(3102, 10, 12.3)]]], 'lamps': lamps, 'trees': trees, 'blocks': [[fl((b['p'].exterior.coords if b['p'].exterior.is_ccw else b['p'].exterior.coords[::-1])[:-1]), b['h'], b['c'], b['r'], int(b['far']), b['k'], b['f'], b['o']] for b in blocks if not b.get('x')],
       'kh': [[fl((b['p'].exterior.coords if b['p'].exterior.is_ccw else b['p'].exterior.coords[::-1])[:-1]), b['h'], b['c'], 0, 0, 1, b['f'], b['o']] for b in _in],
       'banks': banks, 'bridges': bridges, 'barrier': barrier, 'pois': pois}
json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
D['land'] = [fl(g.simplify(.15).exterior.coords[:-1], 1) for g in (LS, *LE, LN)]; D['clipped'] = 1; D['area'] = out['area']
json.dump(D, open(K, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('outer.json', os.path.getsize(OUT) // 1024, 'kB，kuching.json', os.path.getsize(K) // 1024, 'kB；方塊', len(blocks), '地標', len(pois), [q['n'] for q in pois][:40]); print(round(time.time() - T0), '秒', {k: len(json.dumps(v, separators=(',', ':'))) // 1024 for k, v in out.items()})
if DBG:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    from matplotlib.collections import PolyCollection
    f, a = plt.subplots(figsize=(26, 17)); a.set_facecolor('#8fb8c4')
    for g, c in ((LS, '#e8e2d2'), (LN, '#d6e2c6'), *[(q, '#e8e2d2') for q in LE]): a.fill(*g.exterior.xy, color=c)
    def T(s, c):
        p = un(s['v']); v = np.array([[p[j] for j in s['i'][k:k + 3]] for k in range(0, len(s['i']), 3)]); a.add_collection(PolyCollection(v, facecolors=c, edgecolors=c, lw=.2)) if len(v) else 0
    for k, c in (('green', '#bcd3a2'), ('park', '#9cc381'), ('isle', '#a5c98a'), ('brick', '#b5654a'), ('cement', '#d8d4c8'), ('pond', '#6fa6b8'), ('surf', '#6a6a6e'), ('lot', '#88888c')): T(out[k], c)
    T(D['surf'], '#555560')
    a.add_collection(PolyCollection([un(b[0]) for b in out['blocks']], facecolors=['#cfc8ba' if b[4] else '#f7f1e2' for b in out['blocks']], edgecolors='#777', lw=.3))
    a.add_collection(PolyCollection([un(b['p']) for b in D['buildings']], facecolors='#e2a05a'))
    a.scatter([t[0] for t in trees], [t[1] for t in trees], s=2, c='#3b7a35'); a.scatter(lamps[0::3], lamps[1::3], s=2, c='y')
    for q in barrier: a.plot(q[1::2], q[2::2], 'r', lw=3)
    for h in banks: a.plot(h[0::2], h[1::2], 'k', lw=1)
    for h in bridges: a.plot(h[0::2], h[1::2], 'm', lw=3)
    a.set_xlim(-1500, 2350); a.set_ylim(-1800, 760); a.set_aspect('equal'); f.tight_layout(); f.savefig(DBG, dpi=110)
