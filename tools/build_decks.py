#!/usr/bin/env python3
"""河面上的平台（碼頭、棧道、水上步道），和靠河那幾條步道實際要鋪的範圍。

用法：python3 -I tools/build_decks.py js/data/kuching.json [debug.png]
要在 build_map.py 之後跑（跟 build_roads.py 一樣，兩個誰先誰後都可以；重跑 build_map.py 之後兩個都要重跑）。

為什麼要有這個：OSM 把碼頭畫成「一圈外框」（man_made=pier，封閉的多邊形），水上步道畫成一條線。
以前遊戲把外框當成一條 3 公尺寬的步道沿著畫、步道不管在不在河上都鋪紅磚，結果河面上漂著一圈一圈的磚
（使用者 2026-12-27：「為什麼河裏看得到磚塊的地板，超不合理的」）。現在：
  - 碼頭的外框整片填成平台；沒封閉的碼頭線、伸進河裡的步道變成窄棧橋。
  - 步道照寬度展開之後扣掉河面：磚只鋪到岸邊，平台上不鋪（平台自己的木板就是走的地方）；貼著河岸走的步道不會再有半條鋪在水上。
  - 平台跟河岸之間不到一公尺半的水縫補起來（OSM 的碼頭外框和河岸線是分開畫的，常常差一點點沒貼齊）。
  - 整條都在河中央、又不在任何平台上的步道（橋上的觀景台）拿掉，那是橋的一部分。

寫回同一個檔案：
  decks     [{p: 外框, h: [洞…], a: 木板的方向（弧度）}]   平台的範圍：遊戲用來判斷「這一點在平台上嗎」、畫小地圖
  deckSurf  {v: [x, y, …], u: [u, v, …], i: […]}            平台表面的三角形；u 已經照各個平台的長邊轉好（木板橫著鋪）
  deckEdges [折線…]                                         平台臨水的邊：側板、樁、欄杆、碰撞都沿著它
  peds[k].s {v, i}                                           只有靠河的步道才有：這條步道實際要鋪的三角形
座標都是資料座標（東, 北），公尺。
"""
import json, math, sys
from shapely.geometry import LineString, Polygon, MultiPolygon, MultiLineString, GeometryCollection
from shapely.ops import unary_union, linemerge
from shapely import constrained_delaunay_triangles

JETTY_W = 3.2        # 沒封閉的碼頭線：棧橋寬
PATH_PAD = 0.6       # 伸進河裡的步道：棧橋比步道每邊寬這麼多
LAND_LAP = 0.8       # 平台往岸上多蓋這麼多，跟河岸之間才不會有縫
GAP = 1.6            # 平台和河岸之間窄於這個寬度的水縫補成平台
PLANK = 2.0          # 木板貼圖一張幾公尺


def un(f):
    return [(f[i], f[i + 1]) for i in range(0, len(f), 2)]


def flat(pts, nd=2):
    return [round(v, nd) for p in pts for v in p]


def polys(g):
    if g.is_empty:
        return []
    if isinstance(g, Polygon):
        return [g]
    if isinstance(g, (MultiPolygon, GeometryCollection)):
        return [q for p in g.geoms for q in polys(p)]
    return []


def lines(g):
    if g.is_empty:
        return []
    if isinstance(g, LineString):
        return [g]
    if isinstance(g, (MultiLineString, GeometryCollection)):
        return [q for p in g.geoms for q in lines(p)]
    return []


def tris(poly, out_v, out_i, index):
    """把多邊形切成三角形，頂點併到共用的清單裡。"""
    for t in polys(constrained_delaunay_triangles(poly)):
        if t.area < 1e-4:
            continue
        for x, y in list(t.exterior.coords)[:3]:
            k = (round(x, 2), round(y, 2))
            if k not in index:
                index[k] = len(out_v) // 2
                out_v += [k[0], k[1]]
            out_i.append(index[k])


OWN = [(-310, -160, -115, -15), (-384, -364, 60, 78)]


def main(path, debug=None):
    D = json.load(open(path))
    S, N = un(D['south']), un(D['north'])
    water = Polygon(S + N[::-1]).buffer(0)
    bankS, bankN = LineString(S), LineString(N)
    depth = lambda g: min(bankS.distance(g), bankN.distance(g))  # noqa: E731
    bridge = LineString(un(D['bridge']['p'])) if D.get('bridge') else None

    # ---------- 平台：碼頭
    parts = []
    for p in D.get('piers', []):
        pts = un(p)
        cx, cy = sum(q[0] for q in pts) / len(pts), sum(q[1] for q in pts) / len(pts)
        if any(x0 < cx < x1 and y0 < cy < y1 for x0, x1, y0, y1 in OWN): continue  # 河濱步道的碼頭由 js/riverside.js 自己蓋（低一截的浮動碼頭）
        if len(pts) >= 4 and pts[0] == pts[-1]:
            g = Polygon(pts).buffer(0)
        else:
            g = LineString(pts).buffer(JETTY_W / 2, cap_style=2, join_style=2)
        parts += polys(g)
    piers = unary_union(parts) if parts else Polygon()

    # ---------- 步道：橋上的拿掉；伸進河裡又不在碼頭上的，補成棧橋
    peds, dropped, corridors = [], [], []
    for r in D['peds']:
        ln = LineString(un(r['p']))
        off = ln.intersection(water.difference(piers.buffer(0.3)))
        frac = off.length / max(ln.length, 1e-6)
        on_bridge = r.get('n', '').startswith('Jambatan') or (bridge is not None and frac > 0.9 and bridge.distance(ln) < 12)
        if on_bridge and frac > 0.5:
            dropped.append(r)
            continue
        for piece in lines(off):
            reach = max(depth(piece.interpolate(k / 8, normalized=True)) for k in range(9))
            if piece.length > 4 and reach > 2.5:
                corridors += polys(piece.buffer(r['w'] / 2 + PATH_PAD, cap_style=2, join_style=2))
        peds.append(r)
    deck = unary_union([piers] + corridors)
    # 平台和岸之間的窄水縫補起來：把「平台＋陸地」脹一圈再縮回來，多出來、又碰得到平台的那些就是縫
    land = water.envelope.buffer(60).difference(water)
    both = unary_union([deck, land])
    gaps = both.buffer(GAP / 2, join_style=2).buffer(-GAP / 2, join_style=2).difference(both)
    fill = [g for g in polys(gaps) if g.area > 0.05 and g.distance(deck) < 0.02 and g.distance(land) < 0.02]
    deck = unary_union([deck] + fill).intersection(water.buffer(LAND_LAP, join_style=2))
    deck = unary_union([p for p in polys(deck) if p.area > 4]).simplify(0.05)
    deck_polys = sorted(polys(deck), key=lambda p: -p.area)

    # ---------- 平台表面：木板的方向照各個平台的長邊
    dv, du, di = [], [], []
    decks = []
    for p in deck_polys:
        box = list(p.minimum_rotated_rectangle.exterior.coords)
        e = max(((box[k + 1][0] - box[k][0], box[k + 1][1] - box[k][1]) for k in range(4)), key=lambda v: v[0] ** 2 + v[1] ** 2)
        ang = math.atan2(e[1], e[0])
        c, s = math.cos(-ang), math.sin(-ang)
        index, v, i = {}, [], []
        tris(p, v, i, index)
        base = len(dv) // 2
        dv += v
        for k in range(0, len(v), 2):
            x, y = v[k], v[k + 1]
            du += [round((x * c - y * s) / PLANK, 3), round((x * s + y * c) / PLANK, 3)]   # u 沿著長邊（走的方向），v 橫過去
        di += [base + k for k in i]
        decks.append({'p': flat(list(p.exterior.coords)), 'h': [flat(list(h.coords)) for h in p.interiors], 'a': round(ang, 4)})

    # ---------- 臨水的邊
    edge = deck.boundary.intersection(water.buffer(-0.12))   # 離岸 12 公分以內的不算臨水（那是接上岸的那一邊，不能有欄杆）
    merged = linemerge(edge) if not edge.is_empty else edge
    edges = [flat(list(l.coords)) for l in lines(merged) if l.length > 0.6]

    # ---------- 靠河的步道：實際要鋪的範圍
    wet = water
    out, clipped = [], 0
    for r in peds:
        ln = LineString(un(r['p']))
        strip = ln.buffer(r['w'] / 2, resolution=3)
        if strip.intersection(wet).area < 0.05:
            r.pop('s', None)
            out.append(r)
            continue
        clipped += 1
        # 中線落在水上的部分切掉，剩下的每一段各自鋪
        for piece in lines(ln.difference(wet.buffer(-0.05))) or []:
            if piece.length < 1.0:
                continue
            area = piece.buffer(r['w'] / 2, resolution=3).difference(wet).simplify(0.03)
            v, i, index = [], [], {}
            for p in polys(area):
                if p.area > 0.3:
                    tris(p, v, i, index)
            if not i:
                continue
            rec = dict(r)
            rec['p'] = flat(list(piece.coords), 1)
            rec['s'] = {'v': v, 'i': i}
            out.append(rec)

    # ---------- 檢查：鋪面不能有落在河面（平台以外）的
    over = 0.0
    for r in out:
        if 's' in r:
            v, i = r['s']['v'], r['s']['i']
            for k in range(0, len(i), 3):
                t = Polygon([(v[i[k + j] * 2], v[i[k + j] * 2 + 1]) for j in range(3)])
                over += t.intersection(wet).area
        else:
            over += LineString(un(r['p'])).buffer(r['w'] / 2, resolution=3).intersection(wet).area
    assert over < 1.0, f'還有 {over:.1f} 平方公尺的步道鋪在河面上'

    # 補出來的棧橋也記成碼頭（封閉的外框），這樣這支工具重跑一次結果還是一樣（步道伸進河裡的那幾段已經被切掉了）
    D['piers'] = D.get('piers', []) + [flat(list(c.exterior.coords)) for c in corridors]
    D['peds'] = out
    D['decks'] = decks
    D['deckSurf'] = {'v': dv, 'u': du, 'i': di}
    D['deckEdges'] = edges
    json.dump(D, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(f'decks {len(decks)} ({deck.area:.0f} m2, gaps filled {sum(g.area for g in fill):.0f} m2), surface {len(di) // 3} tris, edges {len(edges)} lines / {sum(LineString(un(e)).length for e in edges):.0f} m')
    for k, p in enumerate(deck_polys):
        touch = p.boundary.intersection(land.buffer(0.05)).length
        print(f'  deck {k}: {p.area:6.0f} m2, 貼著岸 {touch:5.1f} m, 離岸最近 {p.distance(land):.2f} m')
    print(f'peds {len(D["peds"])} (dropped {len(dropped)} on the bridge: {[r.get("n", "") for r in dropped]}; clipped {clipped}); paving still over water {over:.2f} m2')

    if debug:
        from PIL import Image, ImageDraw
        x0, x1, y0, y1 = -820, 760, -260, 330
        sc = 2400 / (x1 - x0)
        px = lambda p: ((p[0] - x0) * sc, (y1 - p[1]) * sc)  # noqa: E731
        im = Image.new('RGB', (2400, int((y1 - y0) * sc)), (236, 232, 222))
        d = ImageDraw.Draw(im)
        d.polygon([px(p) for p in S + N[::-1]], fill=(150, 190, 205))
        for dk in decks:
            d.polygon([px(p) for p in un(dk['p'])], fill=(176, 140, 96))
            for h in dk['h']:
                d.polygon([px(p) for p in un(h)], fill=(150, 190, 205))
        for r in out:
            if 's' in r:
                v, i = r['s']['v'], r['s']['i']
                for k in range(0, len(i), 3):
                    d.polygon([px((v[i[k + j] * 2], v[i[k + j] * 2 + 1])) for j in range(3)], fill=(200, 80, 40))
            else:
                d.line([px(p) for p in un(r['p'])], fill=(215, 130, 100), width=max(1, int(r['w'] * sc)))
        for e in edges:
            d.line([px(p) for p in un(e)], fill=(20, 20, 20), width=1)
        im.save(debug)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
