#!/usr/bin/env python3
"""人行道的鋪面（第 30 版）：python3 -I tools/build_paving.py js/data/kuching.json [檢查圖.png]
使用者 2026-12-28：「有的時候紅磚跟白磚會mix在一起，但不是這樣的」。以前是每條路兩邊各貼一條 2.3 公尺寬的紅磚，剩下的都是米白色大地磚——
紅磚的邊斜斜切過一片白地磚，轉角剩一塊三角形，很亂。照街景：古晉市區的人行道從路緣石到房子牆腳都是同一種紅磚；房子後面、停車的地方是水泥或柏油；
安全島是草。這裡把地面切成幾塊，**一塊只有一種鋪面**：
  brick  人行道：路緣石到房子之間整片紅磚（房子離路太遠就只鋪靠路的那一條，後面是水泥）
  green  安全島（寬 1.6 公尺以上）：草
  cement 窄的分隔島
  slate  浮羅岸 Jalan Padungan 兩側（第 34 版，使用者：「那一區的地磚應該是有點墨綠色的，也比較大」）：墨綠灰的大石板，靠路緣石一條斷斷續續的粉紅地磚（rose）
  octa   Jalan Bukit Mata 往下坡的右手邊、坡底那個島：紅色的八角形地磚，兩邊一圈收邊磚（edge，借紅磚的貼圖）
剩下的地面＝底層（world.js 的 yard：舊水泥地）。磚的方向：每一塊跟著旁邊最長的那條路。
輸出 D.pave = {brick: {v, i, a}, green: {v, i}, cement: {v, i}, slate/rose/octa/edge: {v, i, t}}（三角形；a = 每個頂點那一塊的磚的角度；t = 每個頂點沿著路 s 公尺、離中線 d 公尺，貼圖照它鋪，路彎磚也跟著彎）。在 build_roads.py、build_decks.py 之後跑。"""
import json, math, sys
from shapely.geometry import Polygon, LineString, MultiLineString, Point, box
from shapely.ops import unary_union
from shapely import constrained_delaunay_triangles
K = sys.argv[1]; D = json.load(open(K))
un = lambda f: list(zip(f[0::2], f[1::2]))   # noqa: E731
polys = lambda g: [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and not q.is_empty]   # noqa: E731
FAR = 950
BRICK_ISLES = [(-79, -246), (350.5, -205.3), (-385.3, -12.7), (-349.0, -37.73), (-220.2, -126.0)]             # 整塊鋪紅磚的安全島（貓家族雕像那一塊、海唇街的兩段分隔島，使用者的街景）
CEMENT_ISLES = [(460.9, -325.2), (450.0, -319.6), (490.0, -340.6)]             # 整塊素水泥的路墩：浮羅岸 Siam 門口那一條（使用者的街景：窄窄的黑白路墩，不是草地）
SIDE_ISLES = [(365.2, -228.0)]      # 不夠寬、但是靠大路那一邊有紅磚人行道的安全島（張和興那一棟的停車場外圈，2026-02 街景：紅磚靠馬路、草地靠停車場）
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
        thin = name == 'south' and g.area < 400 and any(g.distance(Point(x, y)) < 0.4 for x, y in CEMENT_ISLES)
        side = Polygon() if thin or name == 'north' or (g.buffer(-4.5).is_empty and not any(Point(p).within(g) for p in SIDE_ISLES)) else KL.buffer(2.4, cap_style='flat').intersection(g2).buffer(-0.2).buffer(0.2)
        if brick and g.contains(Point(350.5, -205.3)):                      # 貓雕像島往西那一長條細的分隔島頂面是水泥（長著零星的草），只有廣場是紅磚
            thin_w = g2.intersection(box(-400, -400, 326.5, 400)); out['cement'] += [q for q in polys(thin_w) if q.area > 0.05]; g2 = g2.difference(thin_w); side = side.difference(thin_w)
        if brick and g.contains(Point(-79, -246)):                          # 大伯公廟前面的島：往東收窄以後是一條種矮灌木的土，只有前面那一大塊是紅磚
            tail = g2.intersection(box(-55, -400, 760, 400)); out['green'] += [q for q in polys(tail) if q.area > 0.05]; g2 = g2.difference(tail); side = Polygon()
        for q in polys(g2.difference(side.buffer(0.01))):
            if q.area < 0.4: continue
            out['brick' if brick else 'cement' if thin or q.buffer(-0.8).is_empty else 'green'].append(q)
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
grass = parks.difference(nland).difference(unary_union([drive, bld, decks, mall])); done = unary_union(out['brick']); paths = []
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
        if ang is not True and ang: th = ang
        elif ang:      # 磚的方向：這一塊邊上的路緣石，照長度加權（四分之一圈一樣看）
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
# ---- 跟著路彎的鋪面：沿中線每三公尺切一段，兩段共用同一條分界線（折角的角平分線），每個頂點給 (沿路幾公尺, 離中線幾公尺)
def stations(line, step=3.0):
    n = max(2, round(line.length / step)); S = [line.length * i / n for i in range(n + 1)]; P = [line.interpolate(q) for q in S]; P = [(q.x, q.y) for q in P]; N = []
    for i in range(n + 1):
        a, b = P[max(0, i - 1)], P[min(n, i + 1)]; l = math.dist(a, b); N.append((-(b[1] - a[1]) / l, (b[0] - a[0]) / l))
    return S, P, N
def along(gs, line, W=16.0, step=3.0):
    S, P, N = stations(line, step); v, idx, tt = [], [], []; g = unary_union(gs) if isinstance(gs, list) else gs
    for i in range(len(S) - 1):
        a, b, m, n = P[i], P[i + 1], N[i], N[i + 1]; cell = Polygon([(a[0] - m[0] * W, a[1] - m[1] * W), (b[0] - n[0] * W, b[1] - n[1] * W), (b[0] + n[0] * W, b[1] + n[1] * W), (a[0] + m[0] * W, a[1] + m[1] * W)])
        if not cell.is_valid: cell = cell.buffer(0)
        L = math.dist(a, b); u = ((b[0] - a[0]) / L, (b[1] - a[1]) / L)
        for q in polys(g.intersection(cell)):
            if q.area < 0.004: continue
            ids = {}
            for t in polys(constrained_delaunay_triangles(q)):
                k = []
                for x, y in list(t.exterior.coords)[:3]:
                    key = (round(x, 2), round(y, 2))
                    if key not in ids:
                        d0 = abs((x - a[0]) * m[1] - (y - a[1]) * m[0]); d1 = abs((x - b[0]) * n[1] - (y - b[1]) * n[0]); f = d0 / (d0 + d1) if d0 + d1 else 0
                        ids[key] = len(v) // 2; v.extend(key); tt.extend((round(S[i] + (S[i + 1] - S[i]) * f, 2), round(-(x - a[0]) * u[1] + (y - a[1]) * u[0], 2)))
                    k.append(ids[key])
                if len(set(k)) == 3: idx += k
    return {'v': v, 'i': idx, 't': tt}
def join(*q):
    o = {'v': [], 'i': [], 't': []}
    for g in q: n = len(o['v']) // 2; o['v'] += g['v']; o['t'] += g['t']; o['i'] += [k + n for k in g['i']]
    return o
def carve(kind, zone):                      # 從這一種鋪面切下 zone 裡的，回傳切下來的
    got = unary_union([q.intersection(zone) for q in out[kind] if q.intersects(zone)]); rest = []
    for q in out[kind]: rest += [r for r in polys(q.difference(zone)) if r.area > 0.05] if q.intersects(zone) else [q]
    out[kind] = rest
    return got
for b in D['buildings']:                     # 張和興那一棟外面那一圈是瓷磚、水溝蓋、破水泥（js/lm/mcd_yard.js），不是紅磚
    if b['id'] == 39823: carve('brick', Polygon(un(b['p'])).buffer(3.4, join_style='mitre'))
# 浮羅岸：兩邊各一塊範圍（到房子的牆腳為止；轉進小巷、Chan Chin Ann 的還是紅磚），中線用那一側車道的中線
PDG = [([(494.6, -354.4), (500, -354), (528, -366), (580, -384), (640, -390.5), (690, -399), (735, -418), (735, -440), (690, -409.5), (663, -401.5), (628.6, -397), (623, -397), (593.8, -393.4), (587.4, -393), (563, -390), (536.8, -378), (529.8, -374)], [(490, -345.5), (514, -357), (528, -364), (557, -377), (591, -386), (630, -389), (662, -394), (685, -399), (698, -403), (712, -414), (735, -447)]),
       ([(559.3, -362.4), (603.1, -368.2), (608.2, -370.6), (640, -374.4), (661, -377), (699.5, -382.7), (706.4, -387.6), (704, -395), (660, -386), (640, -381), (606, -375.6), (585, -373), (566, -370), (555.6, -366.6)], [(552, -366), (563, -370), (570, -371.7), (597, -375), (632, -378.5), (660, -385), (687, -393), (706, -398)])]
sl, ro = [], []
for z, ln in PDG:
    g = carve('brick', Polygon(z).buffer(0)); ln = LineString(ln); band = polys(KL.buffer(0.76, cap_style='flat').difference(KL.buffer(0.46)).intersection(g).buffer(-0.02).buffer(0.02))
    S, P, N = stations(ln, 0.6); bad = [i for i in range(len(S)) if math.sin(i * 0.73) + math.sin(i * 0.31 + 2) > 1.12]       # 斷掉、補成石板的地方
    gap = unary_union([LineString([(P[i][0] - N[i][0] * 16, P[i][1] - N[i][1] * 16), (P[i][0] + N[i][0] * 16, P[i][1] + N[i][1] * 16)]).buffer(0.31, cap_style='flat') for i in bad]) if bad else Polygon()
    _gi = unary_union([Polygon(un(q)).buffer(0) for q in D.get('greenIsle', [])]); g = g.difference(_gi)      # 浮羅岸的分隔島是草地
    r = unary_union([q for b in band for q in polys(b.difference(gap).difference(_gi)) if q.area > 0.2]); ro.append(along(r, ln)); sl.append(along(g.difference(r), ln))
if D.get('siamWalk'):                            # Siam 門口那條便道旁邊的人行道：墨綠石板、靠路邊一條粉紅地磚
    W0 = D['siamWalk']; z = Polygon(W0).buffer(0).difference(unary_union([drive, bld, parks])).buffer(-0.02).buffer(0.02); ln = LineString(W0[:2]); [carve(k, z) for k in ('brick', 'green', 'cement')]
    S, P, N = stations(ln, 0.6); bad = [i for i in range(len(S)) if math.sin(i * 0.73) + math.sin(i * 0.31 + 2) > 1.12]
    gap = unary_union([LineString([(P[i][0] - N[i][0] * 6, P[i][1] - N[i][1] * 6), (P[i][0] + N[i][0] * 6, P[i][1] + N[i][1] * 6)]).buffer(0.31, cap_style='flat') for i in bad])
    r = unary_union([q for q in polys(ln.buffer(0.86, cap_style='flat').difference(ln.buffer(0.56)).intersection(z).difference(gap)) if q.area > 0.1]); ro.append(along(r, ln)); sl.append(along(z.difference(r), ln))
if D.get('tj'):                                  # Tun Jugah 朝浮羅岸那一面：不是紅磚（淺色石板在 js/lm/tun_jugah.js）；歡樂茶室前面的石板人行道往西接到車道口
    z = Polygon(un(D['tj']['yard'])).buffer(0); [carve(k, z) for k in ('brick', 'green', 'cement')]; [carve('brick', Polygon(un(q)).buffer(0.05)) for q in D['tj']['keep']]
    W1 = un(D['tj']['walk']); z = Polygon(W1).buffer(0).difference(unary_union([drive, bld, parks, Polygon(D['siamWalk'])])).buffer(-0.02).buffer(0.02); sl.append(along(z, LineString(W1[:2])))
# Jalan Bukit Mata：停車場那一側的人行道，坡底松樹那個島沿著路緣石的一條
bm = next(r for r in D['roads'] if r.get('n') == 'Jalan Bukit Mata' and len(r['p']) > 30); bl = LineString(un(bm['p']))
zone = LineString([q for q in un(bm['p']) if q[0] < 63 and q[1] < -283]).buffer(-7.5, single_sided=True).difference(bl.buffer(1.6))
wk = carve('brick', zone)
isl = max(polys(Polygon([(-94, -292), (-91, -282), (-78, -282), (-67, -289), (-54.5, -313.6), (-58.6, -316.2), (-71.2, -302.8), (-78.4, -292.2), (-84.6, -289.4), (-92.5, -293.5)]).difference(unary_union([drive, bld]))), key=lambda t: t.area)
for q in D['parks']:                                                         # 坡底松樹那個島：沿路緣石 1.7 公尺是人行道，裡面是草（到白色矮牆為止）
    if q.get('i') and Polygon(un(q['p'])).contains(Point(-79.6, -287.6)):
        path = max(polys(isl.intersection(KL.buffer(1.75, cap_style='flat')).buffer(-0.2).buffer(0.2)), key=lambda t: t.area); r = max(polys(isl.difference(path.buffer(0.01))), key=lambda t: t.area).simplify(0.03)
        q['p'] = [round(c, 2) for p in list(r.exterior.coords)[:-1] for c in p]; isle = path
        for k in ('brick', 'green', 'cement'): carve(k, unary_union([path, r]).buffer(0.02))
carve('brick', Polygon([(-45, -332), (-58.5, -346.5), (-46, -347.5), (-24, -370), (-19, -376), (14, -377), (14, -371.6), (-8, -371), (-24, -361), (-33, -350)]))   # 福建公會、John's Place 前面不是紅磚，是水泥地（木柵平台、雨遮在 js/lm/hokkien_row.js）
il = LineString([(-55, -317.5), (-57.4, -313.6), (-68, -295.2), (-71.5, -291), (-75.5, -288.2), (-80, -286.2), (-84, -285.5), (-88, -287.2), (-91, -291.5), (-92, -295)]); # 舊法庭（第 35 版）：前庭整片大石板、東側人行道深灰小磚、前面馬路上波浪形的石磚（畫在柏油上面）
CT = Polygon([(-469.0, 46.0), (-470.6, 35.6), (-476.8, 28.8), (-477.6, 29.9), (-489.5, 14.3), (-502.4, 24.0), (-490.0, 40.3), (-492.8, 43.2), (-487.6, 47.0), (-487.4, 50.6), (-490.6, 55.0), (-491.0, 58.5)]).difference(unary_union([drive, bld, parks])).buffer(0)
for k in ('brick', 'green', 'cement'): carve(k, CT)
if D.get('greenIsle'):   # 浮羅岸往西的分隔島：草地（第 51 版，tools/padungan_w.py）
    gi = unary_union([Polygon(un(q)).buffer(0) for q in D['greenIsle']]); [carve(k, gi) for k in ('brick', 'green', 'cement')]; out['green'] += [q for q in polys(gi.intersection(view).difference(unary_union([drive, bld]))) if q.area > .2]
grey2 = carve('brick', unary_union([Polygon(un(q)).buffer(0) for q in D.get('stone', [])]))
grey = carve('brick', Polygon([(-473.5, 37.4), (-468.6, 43.0), (-444.0, 24.0), (-443.0, 12.0), (-470.0, -41.0), (-478.0, -41.0), (-447.9, 13.0), (-449.7, 20.0)]).buffer(0))
SB = Polygon([(-431.8, 12.8), (-436.5, 10.4), (-451.5, -17.0), (-443.0, -16.0), (-425.5, -17.1), (-353, -66), (-346.8, -72), (-275.5, -120.9), (-272.7, -121.9), (-233.7, -148.5), (-187.8, -168.2), (-166.3, -177.1), (-144.3, -195.4), (-133.7, -186.3), (-128.5, -190.5), (-126, -186.6), (-141, -169.2), (-158, -159.2), (-181, -150.6), (-226, -130.6), (-262, -106.6), (-268, -101.6), (-341, -48.6), (-414, 0.8), (-431.2, 12.6)])
out['cement'] += [q for q in polys(carve('brick', SB)) if q.area > 0.05]      # 海唇街店家那一側：騎樓外面只有一條窄窄的水泥邊，沒有紅磚人行道（街景 2024-09）
if D.get('maj'):   # Riverside Majestic 前面（第 36 版）：路緣到花圃是紅磚；兩塊花圃種草；半地下店面前的通道、樓梯平台是素水泥；平台、島、前庭不是紅磚
    M = D['maj']; P_ = lambda q: Polygon(q).buffer(0)   # noqa: E731
    walk = P_(M['kerb'] + M['wall'][::-1]).difference(drive); wl = [q for q in M['wall'] if q[0] < 250]; b0 = P_(M['kerb'] + (wl + M['brick'] + [[301.3, -187.5]])[::-1])
    gW, gE = P_([(266.3, -171.25), (274.0, -173.05), (272.85, -175.55), (266.0, -171.95)]), P_([(279.4, -175.0), (285, -177.45), (290, -180.35), (295, -183.75), (297.75, -186.05), (297.4, -187.3), (296, -187.75), (292.45, -186.7), (291.65, -185.3), (278.95, -176.9)])
    low = LineString([q for q in M['pit'] if 278.3 < q[0] < 291.5]).buffer(-1.5, single_sided=True); strip = LineString([q for q in M['wall'] if 212 < q[0] < 247]).buffer(0.75, single_sided=True)
    grass = unary_union([gW, gE, low, strip]).intersection(walk); br = b0.intersection(walk).difference(grass); rest_ = walk.difference(unary_union([br, grass]))
    lawn = P_([(209.7, -162.6), (221, -165.2), (232.6, -168.9), (231.4, -171.9), (224.0, -172.4), (218, -171.2), (209.4, -169.6)]).difference(unary_union([drive, bld]))            # 停車樓前面的草地
    kerb_ = LineString(M['wall']).buffer(1.6, single_sided=False).difference(unary_union([drive, walk])).intersection(P_([(208, -150), (304, -186), (304, -194), (208, -175)]))                    # 平台欄杆腳那一條水泥邊
    for k in ('brick', 'green', 'cement'): carve(k, unary_union([walk, lawn, kerb_]).buffer(0.02))
    carve('brick', P_([(200, -157.5), (209, -157), (250, -167.6), (288, -190), (297, -192.2), (302.5, -189), (311.9, -195.2), (311.9, -222), (285, -226), (230, -200), (200, -190)]))
    out['brick'] += [q for q in polys(br) if q.area > 0.05]; out['green'] += [q for q in polys(grass) + polys(lawn) if q.area > 0.05]; out['cement'] += [q for q in polys(rest_) + polys(kerb_) if q.area > 0.02]
gam = max((r for r in D['roads'] if r.get('n') == 'Jalan Gambier'), key=lambda r: r['w']); wave = Polygon([(-466.9, 35.0), (-464.0, 44.5), (-458.5, 53.0), (-474.0, 68.5), (-477.0, 65.5), (-487.0, 55.5), (-489.0, 48.0), (-475.0, 38.0)]).intersection(road.buffer(-0.02))
bmw = [(q.buffer(-0.23), q.difference(q.buffer(-0.229)), l, w) for q, l, w in ((wk, bl, 9), (isle, il, 4))]
# 貓家族雕像到 Riverside Majestic（第 36 版）：廣場、飯店前面、銀行前面的人行道都是大塊的八角紅磚（2026-02 街景），順著路排
tar = []
if D.get('tar'):
    T = D['tar']
    for z, ln in (([(326, -183), (372, -201), (372, -207), (345, -224), (326, -200)], [(325, -185.5), (372, -206.5)]), ([(306, -160), (340, -170), (352, -186), (411, -198), (411, -206), (380, -200), (340, -188), (306, -168)], un(T['hot'])),
                  ([(311.6, -193), (318, -193), (330, -202), (345, -227), (357, -250), (374, -270), (371, -276), (358, -268), (352, -254), (340, -226.5), (331, -212), (324, -204.2), (312, -200.0)], un(T['bank']))):
        g = carve('brick', Polygon(z).buffer(0)); rz = unary_union([Point(x, y).buffer(3.6) for x, y, r in T['ramps']]).intersection(LineString(ln).buffer(2.4))      # 穿越線兩頭沒有路緣石，磚照樣鋪到路邊
        g = unary_union([g] + ([carve('green', rz.intersection(Polygon(z).buffer(1.5))), carve('cement', rz.intersection(Polygon(z).buffer(1.5)))] if len(tar) else []))
        if len(tar) == 2: g = unary_union([g, Polygon([(312.6, -195.2), (323, -198.4), (327, -202), (325, -203.4), (318.5, -202.6), (312.4, -201)]).difference(unary_union([drive, bld, parks]))]).buffer(0.01).buffer(-0.01)      # 計程車候車亭那一塊整片紅磚
        tar.append(along(g, LineString(ln), 24, 3.0))
if D.get('horn'):   # 犀鳥噴泉前後的廣場（第 44 版）：從華族歷史文物館門口到 James Brooke 餐廳整片紅褐色小磚，一直鋪到河邊步道
    z = Polygon(un(D['horn']['plaza'])).buffer(0).difference(unary_union([drive, bld])); near = z.buffer(3)
    for k in ('green', 'cement'): carve(k, z.buffer(0.02))
    z = z.difference(unary_union([q for q in out['brick'] if q.intersects(near)]).buffer(-0.02)); out['brick'] += [q for q in polys(z) if q.area > 0.3]
D['pave'] = {'court': tri(polys(CT), 0.919), 'grey': tri(polys(unary_union([grey, grey2])), True), 'wave': along(wave, LineString([(-492, 65.2), (-481.4, 56.4), (-463.2, 42.4), (-450.0, 32.8)]), 14), 'slate': join(*sl), 'rose': join(*ro), 'octa': join(*[along(a, l, w, 1.5) for a, b, l, w in bmw], *tar), 'edge': join(*[along(b, l, w, 1.5) for a, b, l, w in bmw]), 'brick': tri(out['brick'], True), 'green': tri(out['green']), 'cement': tri(out['cement'])}
# 北岸（第 36 版）：碎石拼花、花崗石、河邊步道——一層鋪面、每塊一個顏色（tools/north_bank.py）
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import north_bank
nb = north_bank.tints(D, unary_union([drive, bld, decks]).simplify(0.02), nland); T = {'v': [], 'i': [], 'c': [], 'pal': north_bank.PAL}
for c, g in nb:
    q = tri([g]); n = len(T['v']) // 2; T['v'] += q['v']; T['i'] += [k + n for k in q['i']]; T['c'] += [c] * (len(q['v']) // 2)
D['pave']['tint'] = T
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
    from matplotlib.collections import PolyCollection
    for k, c in (('slate', '#4f6157'), ('rose', '#f2b6aa'), ('octa', '#e0793f'), ('edge', '#8a3f2a'), ('court', '#777'), ('grey', '#888'), ('wave', '#a98')):
        q = D['pave'][k]; V = un(q['v']); ax.add_collection(PolyCollection([[V[j] for j in q['i'][n:n + 3]] for n in range(0, len(q['i']), 3)], fc=c, ec='none', zorder=4))
    ax.set_xlim(-785, 785); ax.set_ylim(-410, 410); ax.set_aspect('equal'); plt.tight_layout(); plt.savefig(sys.argv[2], dpi=75)
