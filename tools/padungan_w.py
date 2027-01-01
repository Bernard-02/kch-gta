#!/usr/bin/env python3
"""浮羅岸往西那一段（第 51 版）：警局往西到路口、Song Thian Cheok 路口、Tun Jugah 旁邊。夾在 build_bays.py 和 build_roads.py 中間跑，改 kuching.json：
一間一間照街景蓋的店從原本的外框切出來當新的一棟、分隔島接完整、路緣照街景量的位置。
用法：python3 -I tools/padungan_w.py js/data/kuching.json"""
import json, math, sys
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union

# 臨街線：站在馬路上看由左到右；(編號, 線, 樓層, 深)。舊的外框 → 切出來的幾排；rest：剩下的後半截留不留
S6 = [(757.4, -492.0), (709.0, -419.2)]; N7 = [(725.6, -404.9), (750.2, -439.7)]; N8 = [(660.6, -376.7), (706.0, -382.5)]; S7 = [(665.6, -399.8), (630.2, -394.7)]; S9 = [(475.7, -344.4), (449.1, -330.9)]; N9 = [(448.4, -306.8), (489.5, -327.3)]
def pt(f, s, t=0.0):      # 沿著臨街線 s 公尺、往馬路 t 公尺
    (x0, y0), (x1, y1) = f; l = math.hypot(x1 - x0, y1 - y0); u, v = (x1 - x0) / l, (y1 - y0) / l; return (x0 + u * s + v * t, y0 + v * s - u * t)
sub = lambda f, a, b: [pt(f, a), pt(f, b)]      # noqa: E731
strip = lambda f, a, b: Polygon([pt(f, 0, -a), pt(f, math.dist(*f), -a), pt(f, math.dist(*f), -b), pt(f, 0, -b)])      # noqa: E731
ROWS = {3020: ([(3112, sub(S6, -.1, 25.0), 2, 14), (3113, sub(S6, 28.8, 63.0), 2, 14), (3114, sub(S6, 65.5, 88.0), 2, 14)], 'back'),
        15297: ([(3115, sub(N7, -1.2, 42.3), 3, 14)], 'rest'),
        42038: ([(3116, sub(N8, 0, 45.2), 3, 14), (3117, [(705.5, -382.45), (710.2, -384.9)], 3, 4)], 'rest'),
        3018: ([(3118, sub(S7, .2, 35.9), 2, 14)], 'back'),
        3019: ([(3119, [(682.6, -404.0), (668.1, -401.0)], 3, 14), (3120, [(692.6, -406.4), (682.6, -404.0)], 2, 11), (3121, [(700.9, -411.2), (692.6, -406.4)], 2, 9), (3122, [(703.5, -415.8), (700.9, -411.2)], 2, 9)], 'none'),
        97498: ([(3123, sub(S9, 0, 29.6), 3, 14)], 'rest'),
        13586: ([(3124, sub(N9, .1, 47.6), 2, 14)], 'rest')}
HOTEL = [(711.3, -385.9), (713.2, -387.2), (728.6, -377.2), (727.6, -374.9), (717.8, -365.4), (711.6, -362.0), (712.4, -378.0), (712.9, -381.2)]      # Padungan Hotel（地圖檔沒有的一棟）
FRONT = {i: f for v, _ in ROWS.values() for i, f, *_ in v}

# 分隔島：十二個街景鏡頭投影到地面量的兩條路緣；西頭是紅磚斑馬道、東頭接 build_outer.py 的斑馬道
MN = [(630.8, -382.0), (640, -383.3), (650, -384.7), (659, -386.0), (667, -387.2), (675, -388.5), (686, -390.7), (694, -393.2), (701.5, -396.7), (706.5, -399.7), (711, -403.2), (715, -407.2), (718.3, -411.0), (723, -417.9), (727.6, -425.0), (734.0, -434.1), (739.3, -441.9), (746.2, -452.0), (748.9, -456.0)]
MS = [(630.8, -385.5), (640, -386.8), (650, -388.2), (659, -389.3), (667, -390.4), (674, -391.5), (679.5, -392.6), (686.6, -394.3), (695, -397.3), (704, -401.5), (708.2, -404.7), (712, -407.9), (715.6, -411.4), (717.9, -414.4), (723.9, -423.0), (728.1, -429.3), (734.9, -439.6), (739.5, -446.5), (746.5, -457.4)]
MED = Polygon(MN + MS[::-1])
_rd = lambda g, r=.5: g.buffer(-r).buffer(2 * r).buffer(-r)      # noqa: E731
CUT = [_rd(MED), strip(S7, -1.7, .5), strip(sub(S6, 0, 88.0), -1.8, .5)]
_f = [(703.5, -415.8), (700.9, -411.2), (692.6, -406.4), (682.6, -404.0), (668.1, -401.0)]
CUT.append(_rd(Polygon(_f + [(x, y) for x, y in LineString(_f).offset_curve(-1.7, join_style='mitre').coords][::-1]).buffer(.3)))
CUT.append(Polygon([pt(S9, -1.6, 1.9), pt(S9, 6, 1.9), pt(S9, 6, -1), pt(S9, 1, -12), pt(S9, -1.6, -12)]))
LANE18 = LineString([(707.6, -416.2), (697.0, -427.0), (690.0, -430.5)])
ADD = [Polygon([(x, y + 4.2) for x, y in [(621.4, -380.4)] + MN[:7]] + [(x + 2.6, y + 2.6) for x, y in MN[7:]] + [(x - 2.4, y - 2.2) for x, y in MS[::-1][:12]] + [(x, y - 3.2) for x, y in MS[:7][::-1]] + [(621.4, -387.6)]),
       Polygon([(690, -384.2), (699, -385.7), (705.8, -388.9), (709, -390.4), (713.6, -390.0), (716, -388.5), (716, -393.5), (700, -394), (690, -390)]), LANE18.buffer(2.3, cap_style='flat')]
# 中心線：原本偏到新的分隔島上了
MOVE = {(653, -383.6): (653, -382.6), (660, -385.3): (660, -384.1), (672, -388.1): (672, -385.8), (686.9, -392.6): (686.9, -387.0), (699.0, -395.1): (699.0, -391.0), (705.2, -396.9): (705.6, -394.8), (711.2, -399.1): (712.0, -399.4), (721.2, -406.9): (720.0, -407.0)}
TREES = [(636.6, -384.3, 1.1), (648.5, -386.4, 1.05), (657.5, -387.6, 1.2), (673.4, -389.9, 1.2), (686.0, -392.4, 1.25), (700.1, -398.2, 1.1), (712.3, -405.6, 1.25), (732.4, -434.4, 1.25)]      # 大雨樹
UT = [(712.0, -395.6), (712.7, -394.5), (719.0, -390.4), (722.5, -394.5), (719.6, -400.0), (715.0, -398.3)]      # 浮羅岸北路口的三角草地：尖端往西補到街景量的位置
UTG = [(711, -394.5), (714.3, -399.9), (719.3, -401.5), (722, -397), (731, -389.0), (727.5, -385)]           # 這一塊是草（原本鋪紅磚）
STONE = [(f, a, b) for f, a, b in ((S6, -1.5, 89), (S7, -1, 37), (N7, -3, 43), (N9, -6, 48), (S9, -1, 30), (N8, -2, 46), ([(682.6, -404.0), (668.1, -401.0)], -.5, 16), ([(692.6, -406.4), (682.6, -404.0)], 0, 10.3), ([(700.9, -411.2), (692.6, -406.4)], 0, 9.6), ([(703.5, -415.8), (700.9, -411.2)], -1, 5.3), ([(705.5, -382.45), (710.2, -384.9)], 0, 6.5), ([(713.2, -387.2), (728.6, -377.2)], -2, 20))]      # 這幾排前面的人行道是灰石磚（2026-02 街景），不是紅磚
LANES = [(S6, 25, 28.8), (S6, 63, 65.5)]      # 兩條小巷
BW = [LineString([(621, -383.5)] + MN[1:-3]).buffer(13.5, cap_style='flat'), LineString([pt(S6, 20, 9), pt(S6, 90, 9)]).buffer(9.5)]


def flat(g): return [round(v, 2) for p in (g.exterior.coords[:-1] if hasattr(g, 'exterior') else g) for v in p]
def polys(g): return [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 1]
ccw = lambda g: g if g.exterior.is_ccw else Polygon(g.exterior.coords[::-1])      # noqa: E731


def main(path):
    D = json.load(open(path)); out = []; n = 0
    allrows = unary_union([strip(f, -3.5, d + .02) for v, _ in ROWS.values() for _, f, _, d in v] + [Polygon(HOTEL).buffer(.6), strip([pt(N7, -9), pt(N7, 1)], -6, 14.02)])
    for b in D['buildings']:
        if b['id'] not in ROWS: out.append(b); continue
        rows, mode = ROWS[b['id']]; old = Polygon(list(zip(b['p'][::2], b['p'][1::2]))).buffer(0)
        for i, f, lv, d in rows: out.append({'k': 'shophouse', 'lv': lv, 'p': flat(ccw(strip(f, 0, d))), 'id': i}); n += 1
        if mode == 'rest': g = old.difference(allrows)
        elif mode == 'back': g = unary_union([strip(f, d + .02, d + 9) for _, f, _, d in rows]).difference(allrows)      # 後面接一般的店屋
        else: continue
        g = sorted(polys(g.buffer(-.6, join_style='mitre').buffer(.6, join_style='mitre')), key=lambda q: -q.area)
        for j, q in enumerate(q for q in g if q.area > 45):
            q = ccw(q.simplify(.2)); e = {'k': 'shophouse', 'lv': min(b['lv'], 2) if mode == 'back' else b['lv'], 'p': flat(q), 'id': b['id'] + 500000 * j}
            if b['id'] == 13586: p = list(q.exterior.coords); e['us'] = [1 if p[i + 1][0] < p[i][0] - 3 else 0 for i in range(len(p) - 1)]      # 朝 Tun Jugah 後巷的是店的背後
            out.append(e)
    out.append({'k': 'modern', 'lv': 6, 'p': flat(ccw(Polygon(HOTEL))), 'id': 3125}); D['buildings'] = out
    for r in D['roads']:
        p = list(zip(r['p'][::2], r['p'][1::2])); q = [next((v for k, v in MOVE.items() if math.dist(k, a) < .35), a) for a in p]
        if q != p: r['p'] = [v for a in q for v in a]
    D['trees'] = [t for t in D['trees'] if not MED.buffer(5.5).contains(Point(t[0], t[1])) and math.dist(t[:2], (701.6, -389.5)) > 1 and not Polygon(HOTEL).buffer(3).contains(Point(t[0], t[1]))] + [[x, y, 1, z] for x, y, z in TREES]
    D['stone'] = [flat(strip(sub(f, a, b), -3.6, 1.2)) for f, a, b in STONE] + [flat(strip(sub(f, a, b), -3.6, 14)) for f, a, b in LANES]; D['lanes'] = [flat(strip(sub(f, a, b), -1, 24)) for f, a, b in LANES]; D['greenIsle'] = [flat(MED.buffer(.7)), flat(UTG)]; D['stone'].append(flat([(698, -381), (698, -388), (708, -391.5), (717, -390), (714, -386.5), (706, -381.5)]))      # 轉角前面那一塊也是灰石磚
    for r in D['roads']:
        if r.get('n') == 'Jalan Padungan' and any(629 < x < 773 and -503 < y < -380 for x, y in zip(r['p'][::2], r['p'][1::2])): r['nl'] = 1      # 路燈在分隔島上（js/lm/padungan_median.js）
    D['cutIsles'] = [flat(g) for g in CUT + [_rd(Polygon(UT), .3)]]; D['fillRoad'] = [flat(g.buffer(0)) for g in ADD]
    D['bw'] = [flat(g.simplify(.3)) for g in BW]; D['bwi'] = [flat(MED.buffer(1).simplify(.3))]
    json.dump(D, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print('浮羅岸往西：切出', n, '排店屋')


if __name__ == '__main__': main(sys.argv[1])
