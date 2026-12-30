#!/usr/bin/env python3
"""擴充地圖的範圍（第 39 版；使用者 2026-12-30 在地圖上畫紅線：「依據路來做切割」）：讀 OSM、把紅線貼到真的路上。
build_outer.py、build_terrain.py 都用這裡的東西。座標跟 build_map.py 一樣，原點固定是舊地圖檔的中心（換地圖檔也不會移位）。
"""
import heapq, json, math, os
import xml.etree.ElementTree as ET
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

HERE = os.path.dirname(os.path.abspath(__file__))
LAT0, LON0 = 1.5596, 110.34948                # 舊地圖檔的中心
MX, MY = 111320 * math.cos(math.radians(LAT0)), 110574
CORE = (763.4, 392.5)                         # 老街區（kuching.json 做得很細的那一塊）的半寬、半高
FARS, FARN, XW, XE = -2400, 1300, -1720, 2620   # 遠地從哪裡開始
core_box = box(-CORE[0], -CORE[1], CORE[0], CORE[1])
XY = lambda la, lo: ((lo - LON0) * MX, (la - LAT0) * MY)   # noqa: E731


def polys(g):
    return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and not q.is_empty]


class Osm:
    def __init__(self, path):
        r = ET.parse(path).getroot()
        T = lambda e: {t.get('k'): t.get('v') for t in e.findall('tag')}   # noqa: E731
        self.N = {n.get('id'): XY(float(n.get('lat')), float(n.get('lon'))) for n in r.iter('node')}
        self.NT = {n.get('id'): t for n in r.iter('node') for t in [T(n)] if t}
        self.W = {w.get('id'): (T(w), [q.get('ref') for q in w.findall('nd')]) for w in r.findall('way')}
        self.R = [(T(q), [(m.get('ref'), m.get('role')) for m in q.findall('member')]) for q in r.findall('relation')]

    def pts(self, k):
        return [self.N[q] for q in self.W[k][1] if q in self.N]


def land(o):
    """兩岸的陸地（照河岸線切開）。南岸往東過了 Sungai Petanak 之後，OSM 是接在北岸那條線繞一圈回來的尾巴上。回傳 (南岸, 北岸, 河岸線)"""
    s1 = o.pts('799103676')[::-1]; mouth = o.pts('244905536')[::-1]; nb = o.pts('53820020')
    if math.dist(s1[-1], mouth[0]) > math.dist(s1[-1], mouth[-1]): mouth = mouth[::-1]
    turn = max(range(len(nb)), key=lambda i: nb[i][0])                # 繞到最東邊的那一點：前面是北岸、後面是南岸
    tail = nb[turn:][::-1]
    south = s1 + mouth[1:] + tail
    def cut(L):                                                       # 只留 XW～XE 中間連續的那一段（從中間往兩邊找）
        m = min(range(len(L)), key=lambda i: math.hypot(L[i][0], L[i][1])); a = b = m
        while a > 0 and XW < L[a][0] < XE and FARS < L[a][1] < FARN: a -= 1
        while b < len(L) - 1 and XW < L[b][0] < XE and FARS < L[b][1] < FARN: b += 1
        return L[a:b + 1]
    S, N = cut(south), cut(nb[:turn + 1])
    if S[0][0] > S[-1][0]: S = S[::-1]
    if N[0][0] > N[-1][0]: N = N[::-1]
    river = Polygon(S + N[::-1]).buffer(0)
    sekama = Polygon(o.pts('356886877')).buffer(6).buffer(-1)          # Sungai Sekama：很窄的一條，河口接到大河
    q = max(polys(sekama), key=lambda g: g.area)
    a = max(q.exterior.coords, key=lambda p: p[1]); sekama = unary_union([q, LineString([a, (a[0] + 6, a[1] + 40)]).buffer(9)])
    big = box(XW, FARS, XE, FARN)
    wet = unary_union([river, sekama]).buffer(0)
    ls, *east = sorted([g for g in polys(Polygon(S + [(S[-1][0], FARS), (S[0][0], FARS)]).buffer(0).intersection(big).difference(wet)) if g.area > 5000], key=lambda g: -g.area)
    ln = max(polys(Polygon(N + [(N[-1][0], FARN), (N[0][0], FARN)]).buffer(0).intersection(big).difference(wet)), key=lambda g: g.area)
    return ls, ln, wet, east


# ------------------------------------------------------------ 玩的範圍
def play_area(o):
    """紅線（tools/next_area.json）→ 貼到路的中心線、往外包住整條路和對面的人行道"""
    red = [XY(*q) for q in json.load(open(os.path.join(HERE, 'next_area.json'), encoding='utf-8'))['poly']]
    line = LineString(red + red[:1])
    CARS = {'primary', 'primary_link', 'secondary', 'secondary_link', 'tertiary', 'residential', 'unclassified', 'trunk', 'trunk_link', 'living_street', 'service'}
    G = {}
    for k, (t, n) in o.W.items():
        if t.get('highway') not in CARS: continue
        for a, b in zip(n, n[1:]):
            if a not in o.N or b not in o.N: continue
            p, q = o.N[a], o.N[b]; m = Point((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
            if abs(p[0]) > 4000: continue
            c = math.dist(p, q) * (1 + (line.distance(m) / 12) ** 2) * (1.6 if t['highway'] == 'service' else 1)
            G.setdefault(a, []).append((b, c, k)); G.setdefault(b, []).append((a, c, k))
    near = lambda p: min(G, key=lambda i: math.dist(o.N[i], p))        # noqa: E731
    def route(a, b):
        D, prev, H = {a: 0}, {}, [(0, a)]
        while H:
            d, u = heapq.heappop(H)
            if u == b: break
            if d > D[u]: continue
            for v, c, k in G[u]:
                if d + c < D.get(v, 1e18): D[v] = d + c; prev[v] = (u, k); heapq.heappush(H, (d + c, v))
        P, K = [b], []
        while P[-1] != a: u, k = prev[P[-1]]; P.append(u); K.append(k)
        return P[::-1], K[::-1]
    PX = lambda x, y: (-1324.2 + (x - 69) * 3457.4 / 1113, 541.8 - (y - 85) * 2187.15 / 708)   # noqa: E731  截圖上的像素 → 公尺
    via = [PX(*q) for q in ((178, 322), (125, 385), (89, 470), (150, 496), (242, 484), (313, 502), (333, 465), (390, 435), (430, 407), (455, 455), (540, 590), (585, 652), (690, 602), (795, 665), (920, 768), (1070, 712), (1155, 672), (1172, 618))]
    ids, ways = [near(via[0])], []
    for q in via[1:]:
        n = near(q)
        if n == ids[-1]: continue
        P, K = route(ids[-1], n); ids += P[1:]; ways += K
    path = [o.N[i] for i in ids]
    # 走過去又折回來的小岔路拿掉
    out = []
    for i, p in zip(ids, path):
        if any(i == j for j, _ in out): k = next(n for n, (j, _) in enumerate(out) if i == j); out = out[:k]
        out.append((i, p))
    path = [p for _, p in out]
    i0 = min(range(len(red)), key=lambda i: math.dist(red[i], PX(1172, 615))); i1 = min(range(len(red)), key=lambda i: math.dist(red[i], PX(178, 322)))
    # 其餘的邊（過河、北岸後面）照紅線：從東南角往回走到西北角
    rest = []; i = (i0 - 1) % len(red)
    while i != i1: rest.append(red[i]); i = (i - 1) % len(red)
    names = {o.W[k][0].get('name') for k in ways} - {None}
    P = Polygon(path + rest).buffer(0); P = max(polys(P), key=lambda g: g.area)
    P = P.buffer(12).buffer(-24).buffer(12)
    return P, LineString(path), names


if __name__ == '__main__':
    import sys
    o = Osm(sys.argv[1]); P, L, names = play_area(o); s, n, w, e = land(o)
    print('範圍', round(P.area / 1e6, 2), '平方公里', len(P.exterior.coords), '點；貼著的路：', sorted(names)); print('老街區都在裡面', P.contains(core_box), round(core_box.difference(P).area)); print('南', round(s.area / 1e6, 2), len(s.interiors), '北', round(n.area / 1e6, 2), len(n.interiors), '東邊', [round(g.area) for g in e])
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    f, a = plt.subplots(figsize=(17, 11)); a.set_facecolor('#9cc'); 
    for g, c in ((s, '#eee7d8'), (n, '#dfe8d4'), *[(q, '#eed') for q in e]): a.fill(*g.exterior.xy, color=c)
    for k, (t, q) in o.W.items():
        if 'highway' in t: p = o.pts(k); a.plot([v[0] for v in p], [v[1] for v in p], color='#888', lw=.5)
        if 'building' in t: p = o.pts(k); a.fill([v[0] for v in p], [v[1] for v in p], color='#b98')
    a.plot(*P.exterior.xy, 'r', lw=2); a.plot(*L.xy, 'b', lw=1); a.plot(*core_box.exterior.xy, 'g', lw=1); a.set_xlim(XW - 50, XE + 50); a.set_ylim(-2000, 1000); a.set_aspect('equal'); f.tight_layout(); f.savefig(sys.argv[2], dpi=75)
