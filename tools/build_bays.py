#!/usr/bin/env python3
"""把量好的店屋間數放進地圖，順便修掉不對的外框：python3 -I tools/build_bays.py js/data/kuching.json
資料 tools/data/bays.json：{建築編號: {第幾條邊: {x: [每一間的分界（公尺，從那條邊的起點）], roof: [屋頂代號], lv: [幾層], wall: [樓上牆色], side: 1}}}
（lv、wall、side 可以沒有；side＝轉角那一間的側牆，不是一排店面）。是對著衛星圖的屋頂分界（一間一個顏色、中間有防火牆）和街景量的
（第 30 版；使用者：「店屋的比例要抓一下，有的應該要多一個店家，但變少了」）。邊的編號是 build_map.py 剛做完、還沒修外框時的。
寫進 buildings[]：u（每一間多寬）、ur（屋頂）、ul（樓層）、uc（牆色）、us（側牆），一條邊一個，沒有量的邊是 0。在 build_map.py 之後跑、其他之前。

外框也在這裡修（衛星圖對過的）：GONE 拿掉、HALL 不是店屋（教堂、學校、獨棟）、CUT 外框裡其實是空地的那一塊切掉、SPLIT 一個外框其實是好幾棟。"""
import json, math, os, sys
from shapely.geometry import LineString, Point, Polygon
from shapely.geometry.polygon import orient

K = sys.argv[1]; HERE = os.path.dirname(os.path.abspath(__file__)); D = json.load(open(K)); S = json.load(open(os.path.join(HERE, 'data', 'bays.json')))
un = lambda q: [(q[i], q[i + 1]) for i in range(0, len(q), 2)]   # noqa: E731
fl = lambda q: [round(v, 1) for p in q for v in p]   # noqa: E731

# 沒有房子的外框：79060 是球場、49638 是空地
GONE = {79060, 49638}
# 不是店屋：整棟蓋一座大屋頂。編號: (樓層, 屋頂代號, 牆色, 外框（None＝用原本的）)
HALL = {
    43348: (1, 11, '#efe9dc', [(-366.8, -241.1), (-346.4, -244.3), (-342.1, -223.9), (-358.9, -222.5), (-363.6, -226.4)]),
    98990: (2, 11, '#f0ede4', None), 43347: (2, 11, '#efece2', None), 80172: (2, 11, '#ece8dc', None), 80242: (2, 11, '#efe9dc', None), 80082: (2, 11, '#f1ede2', None),
    99002: (2, 5, '#ece8dc', None), 80081: (2, 11, '#efece2', None), 80159: (1, 11, '#ece8dc', None), 78955: (2, 5, '#f0ede4', None), 78954: (2, 11, '#ece8dc', None),
    80126: (2, 6, '#e4dfd2', None), 99004: (1, 5, '#cfc9bb', [(-220.7, -295.4), (-205.0, -296.0), (-203.4, -264.8), (-218.6, -265.0)]),
    91126: (2, 5, '#dcd8cc', [(-110.7, -286.4), (-101.8, -277.5), (-122.1, -262.1), (-128.6, -273.6)]),
    17818: (2, 11, '#e9ddd0', None), 1398: (2, 5, '#efeae0', None), 14590: (4, 13, '#d9d4c8', None), 90738: (2, 13, '#dcd6c8', None),
}
# 切掉：(編號, 第幾條邊, 從幾公尺, 到幾公尺, 往裡多深)
CUT = [(73019, 1, -1, 14.9, 40), (95776, 16, 31.3, 40, 6), (72967, 1, -1, 8.4, 9), (72967, 1, 93.0, 104, 14.6), (98032, 4, -1, 3.5, 4),
       (90711, 0, 2.6, 18.3, 12), (90711, 0, 36.7, 44.8, 5), (89520, 2, 57.9, 66, 7), (89519, 1, 47.5, 56, 24), (97498, 1, -1, 60, 7), (97498, 2, -1, 16.2, 12),
       (90735, 0, 38.6, 54.5, 40)]   # 最後一筆：亞答街的老爺宮口（古晉潮州公會的小吃中心），整個街區切穿，那一塊是下面 EXTRA 的 3025（js/lm/lau_ya_keng.js）
# 切完斷成兩塊、兩塊都要留的：{編號: (小的那塊的新編號, 樓層)}；沒有列的只留大的那塊。小的那塊的間數照原本那條邊對（FROM）
PIECES = {90735: (3026, 3)}
# 34056（海南公會）整個疊在 95302 裡面：從 95302 扣掉
MINUS = [(95302, 34056), (13586, 3040)]   # 第二筆：浮羅岸最西邊的歡樂茶室（js/lm/huan_loke.js）
# 一個外框其實是好幾棟：Jalan Abell 南邊，西邊四層樓、中間洗車棚、東邊紅鐵皮
SPLIT = {97929: [
    {'k': 'shophouse', 'lv': 4, 'p': [(662.4, -341.9), (674.0, -343.7), (677.1, -318.7), (666.2, -317.3)]},
    {'k': 'roof', 'lv': 1, 'rf': 5, 'p': [(684.5, -340.0), (694.2, -341.3), (697.4, -321.1), (687.5, -319.9)]},
    {'k': 'shophouse', 'lv': 3, 'p': [(698.6, -347.5), (705.7, -348.6), (709.5, -322.7), (697.9, -321.2)]}]}
# 外框太短、後面還有好幾間的：新的外框＋（邊: 每一間多寬, 屋頂）
LONG = {
    3021: ([(-96.6, -414.0), (-67.8, -435.6), (-58.2, -422.8), (-87.0, -401.2)], {0: ([7, 6, 6.5, 5.5, 6, 5], [6, 2, 3, 1, 3, 10]), 2: ([8.5, 5.5, 6, 4.5, 6, 5.5], [10, 6, 1, 3, 2, 6])}),
    3022: ([(-113.0, -430.4), (-93.7, -457.3), (-78.7, -448.4), (-88.0, -440.5), (-88.7, -430.9), (-104.6, -418.0)], {0: ([8, 6, 7, 6.5, 5.6], [5, 6, 2, 3, 2]), 4: ([7, 6, 7.5], [2, 3, 10])}),
    13581: ([(682.6, -227.1), (680.8, -244.8), (698.6, -247.2), (700.9, -229.1)], {1: ([6, 6, 6], [5, 6, 6]), 3: ([6.1, 6.1, 6.1], [6, 6, 5])}),
    3018: ([(628.4, -393.4), (625.8, -411.2), (660.6, -416.4), (663.2, -398.6)], {1: ([5.0, 4.1, 5.6, 4.9, 4.4, 5.4, 5.8], [5, 5, 6, 4, 8, 7, 5]), 3: ([5.3, 3.9, 5.5, 5.0, 4.3, 5.3, 5.9], [5, 5, 6, 4, 8, 7, 5])}),
    95096: ([(-430.6, -160.0), (-463.8, -207.5), (-449.8, -216.1), (-419.0, -166.5)], None)}
# 衛星圖上有、地圖檔沒有的
EXTRA = [{'id': 3023, 'k': 'hall', 'lv': 1, 'rf': 10, 'wall': '#d9d5ca', 'n': '', 'p': [703.2, -237.1, 727.5, -238.6, 728.2, -231.1, 703.6, -228.7]},
         {'id': 3024, 'k': 'hall', 'lv': 2, 'rf': 3, 'wall': '#ece4d2', 'n': '', 'p': [-259.5, -350.5, -247.6, -347.8, -246.6, -330.0, -260.4, -333.2]},   # 學校
         {'id': 3025, 'k': 'shophouse', 'lv': 1, 'n': '', 'p': [-437.1, -117.5, -423.7, -126.2, -408.0, -101.9, -421.5, -93.4]}]   # 老爺宮口小吃中心（heritage.js 登記成地標）
# 學校的兩個球場（衛星圖；以前這裡是一棟店屋）
D['courts'] = [{'t': 'basket', 'p': [[-252.0, -311.6], [-238.9, -308.6], [-232.5, -337.4], [-245.6, -340.4]]}, {'t': 'badminton', 'p': [[-232.9, -316.4], [-221.8, -313.9], [-217.9, -335.4], [-229.3, -337.5]]}]
# 大樓的一角其實是另一棟：從外框切一塊出來當新的一棟（編號: (原本那棟, 新外框, 樓層)）
PART = {3028: (89520, [(-102.7, -263.9), (-89.8, -254.0), (-95.65, -245.65), (-108.55, -255.55)], 3)}      # Corner of Good Hope（js/lm/good_hope.js）：正面朝大伯公廟那個路口
# 海唇街南側（第 35 版，使用者：「它旁邊的店家，可以用Google map一個個幫我看過並還原」）：臨街那一排切成前面 14～16 公尺一條，一間一間照街景蓋成地標；後半截和側面還是一般店屋
def _strip(front, dep):                                                         # front：由東往西（從外面看左到右）的臨街線；往街區裡面 dep 公尺
    l = LineString(front); return [tuple(round(c, 2) for c in v) for v in l.buffer(dep, single_sided=True, join_style=2).exterior.coords[:-1]]
PART[3029] = (90737, [(-430.7, 5.7), (-436.7, 3.0), (-443.9, -10.7), (-436.4, -14.7), (-433.8, -11.5), (-425.5, -17.1), (-416.6, -3.8)], 3)      # 轉角的白色三層樓
PART[3030] = (90737, [(-416.6, -3.8), (-425.5, -17.1), (-353.0, -66.0), (-343.9, -52.7)], 3)
PART[3031] = (95303, [(-338.8, -59.0), (-346.8, -72.0), (-275.5, -120.9), (-269.5, -106.4)], 3)
PART[3032] = (95776, _strip([(-180.12, -156.25), (-182.4, -155.3), (-226.9, -136.2), (-264.8, -110.3)], 14.0), 3)      # 3-01～3-20（在兩間店的交界切開）
PART[3033] = (95776, _strip([(-133.7, -186.3), (-144.2, -174.1), (-160.0, -164.6), (-180.12, -156.25)], 14.0), 3)     # 3-21～3-32
VOID = [(90737, [(-443.9, -10.7), (-445.5, -13.3), (-431.3, -21.3), (-425.5, -17.1), (-433.8, -11.5), (-436.4, -14.7)]),
        (95776, [(-134.5, -187.0), (-144.3, -195.5), (-142.5, -197.5), (-134.0, -188.0)])]   # Peanuts Anchovies 朝 Wayang 街的側牆前面                          # 白樓和灰樓中間的空巷
LV = {95776: 2, 95096: 2, 95234: 2, 90368: 4, 40712: 4, 95948: 4, 13581: 3}

by = {b['id']: b for b in D['buildings']}; log = []
orig = {b['id']: un(b['p']) for b in D['buildings']}
new = {}
for i, (lv, rf, wall, p) in HALL.items():
    b = by.get(i)
    if not b: log.append(f'沒有 {i}'); continue
    b.update(k='hall', lv=lv, rf=rf, wall=wall); [b.pop(q, None) for q in ('u', 'ur', 'ul', 'uc', 'us')]
    if p: b['p'] = fl(orient(Polygon(p), 1).exterior.coords[:-1])
for i, lv in LV.items():
    if i in by: by[i]['lv'] = lv
for i, (q, _) in LONG.items():
    if i in by: by[i]['p'] = fl(q)
D['buildings'] += EXTRA
for i, e, a, c, dp in CUT:
    if i not in by: continue
    p = orig[i]; P, Q = p[e], p[(e + 1) % len(p)]; L = math.dist(P, Q); u = ((Q[0] - P[0]) / L, (Q[1] - P[1]) / L); n = (-u[1], u[0])
    at = lambda s, d: (P[0] + u[0] * s + n[0] * d, P[1] + u[1] * s + n[1] * d)   # noqa: E731
    new[i] = new.get(i, Polygon(p).buffer(0)).difference(Polygon([at(a, -1), at(c, -1), at(c, dp), at(a, dp)]))
for i, j in MINUS:
    if i in by and j in by: new[i] = new.get(i, Polygon(orig[i]).buffer(0)).difference(Polygon(orig[j]).buffer(0.05, join_style=2))
for j, (i, q, lv) in PART.items():
    if i in by:
        new[i] = new.get(i, Polygon(orig[i]).buffer(0)).difference(Polygon(q).buffer(0.02, join_style=2)).buffer(-0.5, join_style=2).buffer(0.5, join_style=2); D['buildings'].append({'id': j, 'k': 'shophouse', 'lv': lv, 'n': '', 'p': fl(orient(Polygon(q), 1).exterior.coords[:-1])})
for i, q in VOID:
    if i in by: new[i] = new.get(i, Polygon(orig[i]).buffer(0)).difference(Polygon(q).buffer(0.05, join_style=2))
FROM = {}
ring = lambda g: [tuple(v) for v in orient(Polygon(g.exterior).simplify(0.08), 1).exterior.coords[:-1]]   # noqa: E731
for i, g in new.items():
    if g.geom_type != 'Polygon':
        g, *rest = sorted(g.geoms, key=lambda q: -q.area)
        if i in PIECES and rest:
            j, lv = PIECES[i]; FROM[j] = i; D['buildings'].append({**by[i], 'id': j, 'lv': lv, 'p': fl(ring(rest[0]))}); log.append(f'{i} 切出 {j}（{rest[0].area:.0f} m²）')
    q = ring(g)
    log.append(f'{i} 外框 {Polygon(orig[i]).area:.0f}→{Polygon(q).area:.0f} m²'); by[i]['p'] = fl(q)
out = []
for b in D['buildings']:
    if b['id'] in GONE: continue
    if b['id'] in SPLIT:
        for m, q in enumerate(SPLIT[b['id']]): out.append({'p': fl(orient(Polygon(q['p']), 1).exterior.coords[:-1]), **{k: q[k] for k in ('k', 'lv', 'rf') if k in q}, 'id': b['id'] if m == 0 else b['id'] * 10 + m})
        continue
    out.append(b)
D['buildings'] = out

# ---- 一間一間的寬度
nu = nb = 0; W = []; bad = []
for b in out:
    for k in ('u', 'ur', 'ul', 'uc', 'us'): b.pop(k, None)
    if b['id'] in LONG and LONG[b['id']][1]:
        n = len(b['p']) // 2; pick = LONG[b['id']][1]
        for k, t in (('u', 0), ('ur', 1)): b[k] = [pick[i][t] if i in pick else 0 for i in range(n)]
        b['us'] = [0 if i in pick else 1 for i in range(n)]; nb += 1; nu += sum(len(v[0]) for v in pick.values()); W += [w for v in pick.values() for w in v[0]]
        continue
    i0 = FROM.get(b['id'], b['id'])                              # 切出來的那一塊用原本那棟的資料
    s = S.get(str(i0)) or S.get(str(b['id'] // 10)) if b['id'] > 900000 else S.get(str(i0))
    if not s or b['k'] != 'shophouse': continue
    o = orig.get(i0) or orig[b['id'] // 10]; p = un(b['p']); n = len(p); R = {k: [0] * n for k in ('u', 'ur', 'ul', 'uc', 'us')}
    for i in range(n):
        A, B = p[i], p[(i + 1) % n]; L = math.dist(A, B)
        if L < 3: continue
        best = None
        for e, q in s.items():
            P, Q = o[int(e) % len(o)], o[(int(e) + 1) % len(o)]; l = math.dist(P, Q)
            if l < 1: continue
            u = ((Q[0] - P[0]) / l, (Q[1] - P[1]) / l); f = lambda v: ((v[0] - P[0]) * u[0] + (v[1] - P[1]) * u[1], abs((v[0] - P[0]) * u[1] - (v[1] - P[1]) * u[0]))   # noqa: E731
            (sa, da), (sc, dc) = f(A), f(B)
            tl = 6 if b['id'] in LONG else 1.5
            if max(da, dc) < 0.8 and sc > sa and sa > -tl and sc < l + tl: best = (q, sa, sc, l); break
        if not best: continue
        q, sa, sc, l = best; X = [v * l / q['x'][-1] for v in q['x']]; G = []
        if q.get('side'): R['us'][i] = 1; continue
        for k in range(len(X) - 1):
            a, c = max(X[k], sa), min(X[k + 1], sc)
            if c - a > 0.4: G.append([c - a, q['roof'][k] if q.get('roof') else -1, (q.get('lv') or [0] * 99)[k], (q.get('wall') or [''] * 999)[k]])
        if sc > l + 3: G.append([sc - l, 5, 0, ''])
        if sa < -3: G.insert(0, [-sa, 5, 0, ''])
        if not G: continue
        while len(G) > 1 and min(g[0] for g in G) < 3.0:          # 太窄的（縫、夾縫裡的空地）併進比較窄的鄰居
            k = min(range(len(G)), key=lambda t: G[t][0]); j = k - 1 if k and (k == len(G) - 1 or G[k - 1][0] <= G[k + 1][0]) else k + 1
            G[j][0] += G[k][0]; G.pop(k)
        H = []
        for g in G:                                              # 很寬的一整棟：柱子還是五公尺一根，屋頂、牆同一個顏色
            m = max(1, round(g[0] / 5.2)) if g[0] > 8.6 else 1
            H += [[g[0] / m] + g[1:]] * m
        t = sum(h[0] for h in H); R['u'][i] = [round(h[0] * L / t, 2) for h in H]; R['ur'][i] = [h[1] for h in H]
        if any(h[2] for h in H): R['ul'][i] = [h[2] for h in H]
        if any(h[3] for h in H): R['uc'][i] = [h[3] or 0 for h in H]
        nu += len(H); W += R['u'][i]
    if any(R['u']) or any(R['us']): nb += 1
    for k, v in R.items():
        if any(v): b[k] = v
for b in out:                                                     # 浮羅岸 #13586 朝 Tun Jugah 後巷的那一面是店的背後，不是店面（矮棚在 js/lm/tj_lane.js）
    if b['id'] == 13586: q = un(b['p']); b['us'] = [1 if q[(i + 1) % len(q)][0] < q[i][0] - 3 else 0 for i in range(len(q))]      # 外框是逆時針：往西走的邊 = 朝北
json.dump(D, open(K, 'w'), ensure_ascii=False, separators=(',', ':'))
print('；'.join(log))
print(f'店屋：{nb} 棟、{nu} 間照實際的寬度（平均 {sum(W) / max(1, len(W)):.2f} 公尺）')
