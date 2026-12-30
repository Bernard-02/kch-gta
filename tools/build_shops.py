#!/usr/bin/env python3
"""把 OSM 裡有名字的店、餐廳、旅館整理成 js/data/shops.json，遊戲用它在對的店屋上掛真店名的招牌。

用法：python3 -I tools/build_shops.py map.osm js/data/kuching.json js/data/shops.json

使用者 2026-12-27 的決定：招牌用真店名，外觀六成像就好（顏色、字體是照店的類型配的，不是照實際的招牌）。
連鎖店也寫真名，但只有字、沒有標誌。

每一筆：
  n   招牌上的字（OSM 的 name）      z   中文名（OSM 有 name:zh 才有）
  t   類型（food / cafe / bar / lodging / mart / gold / bakery / hair / pharma / hardware / cloth / gift / books / service / bank / office / shop）
  sub 招牌上那行馬來文小字            b   落在哪一棟店屋（kuching.json 裡 buildings 的 id）
  x y 位置（資料座標：東, 北）
只收離店屋（k = shophouse）10 公尺以內的；在大樓、商場裡的另外列在 others（還沒用到）。
"""
import json, math, re, sys
import xml.etree.ElementTree as ET
from shapely.geometry import Polygon, Point

SRC, MAP, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
root = ET.parse(SRC).getroot()
B = root.find('bounds').attrib
minlat, minlon, maxlat, maxlon = (float(B[k]) for k in ('minlat', 'minlon', 'maxlat', 'maxlon'))
lat0, lon0 = 1.5596, 110.34948          # 原點固定（老街區 OSM 檔的中心），才能讀範圍比較大的檔
MX, MY = 111320 * math.cos(math.radians(lat0)), 110574          # 跟 build_map.py 一樣的換算
NODE = {n.get('id'): ((float(n.get('lon')) - lon0) * MX, (float(n.get('lat')) - lat0) * MY) for n in root.iter('node')}
tags = lambda e: {t.get('k'): t.get('v') for t in e.findall('tag')}  # noqa: E731

FOOD = {'restaurant': 'food', 'food_court': 'food', 'fast_food': 'food', 'cafe': 'cafe', 'ice_cream': 'cafe', 'pub': 'bar', 'bar': 'bar', 'biergarten': 'bar'}
LODGE = {'hotel', 'guest_house', 'hostel', 'apartment', 'motel'}
SHOP = {'convenience': 'mart', 'supermarket': 'mart', 'general': 'mart', 'jewelry': 'gold', 'bakery': 'bakery', 'pastry': 'bakery', 'hairdresser': 'hair', 'beauty': 'hair',
        'chemist': 'pharma', 'herbalist': 'pharma', 'medical_supply': 'pharma', 'hardware': 'hardware', 'bicycle': 'hardware', 'doityourself': 'hardware', 'car_parts': 'hardware',
        'clothes': 'cloth', 'fabric': 'cloth', 'tailor': 'cloth', 'shoes': 'cloth', 'gift': 'gift', 'art': 'gift', 'antiques': 'gift', 'craft': 'gift', 'books': 'books', 'stationery': 'books', 'religion': 'pharma',
        'laundry': 'service', 'massage': 'service', 'travel_agency': 'service', 'tattoo': 'service', 'mall': None}
SUB = {'food': 'RESTORAN', 'cafe': 'KAFE', 'bar': 'BAR', 'lodging': 'HOTEL', 'mart': 'KEDAI SERBANEKA', 'gold': 'KEDAI EMAS', 'bakery': 'ROTI & KEK', 'hair': 'GUNTING RAMBUT',
       'pharma': 'FARMASI', 'hardware': 'PERKAKASAN', 'cloth': 'PAKAIAN', 'gift': 'CENDERAMATA', 'books': 'KEDAI BUKU', 'service': 'PERKHIDMATAN', 'bank': 'BANK', 'office': 'PEJABAT', 'shop': 'KEDAI'}
SUB_BY = {'ice_cream': 'AIS KRIM', 'fast_food': 'MAKANAN SEGERA', 'food_court': 'MEDAN SELERA', 'guest_house': 'RUMAH TUMPANGAN', 'hostel': 'ASRAMA', 'laundry': 'DOBI', 'massage': 'URUT',
          'travel_agency': 'PELANCONGAN', 'tattoo': 'TATU', 'bicycle': 'BASIKAL', 'books': 'KEDAI BUKU', 'bureau_de_change': 'PENGURUP WANG', 'clinic': 'KLINIK', 'dentist': 'KLINIK GIGI',
          'doctors': 'KLINIK', 'pharmacy': 'FARMASI', 'shoes': 'KASUT', 'fabric': 'TEKSTIL', 'tailor': 'JAHITAN', 'antiques': 'ANTIK', 'religion': 'ALAT SEMBAHYANG', 'art': 'GALERI', 'pub': 'PUB'}


def kind(tg):
    a, s, t = tg.get('amenity'), tg.get('shop'), tg.get('tourism')
    if a in FOOD:
        return FOOD[a], a
    if a in ('bank', 'bureau_de_change', 'money_transfer'):
        return 'bank', a
    if a in ('pharmacy',):
        return 'pharma', a
    if a in ('clinic', 'dentist', 'doctors'):
        return 'service', a
    if t in LODGE:
        return 'lodging', t
    if s:
        k = SHOP.get(s, 'shop')
        return (k, s) if k else (None, s)
    if tg.get('craft'):
        return 'shop', tg['craft']
    if tg.get('office'):
        return 'office', tg['office']
    return None, None


D = json.load(open(MAP))
STREETS = {r['n'].lower() for r in D['roads'] + D['peds'] if r.get('n')} | {'carpenter street', 'india street'}   # 有人把街名標成一家店
un = lambda f: [(f[i], f[i + 1]) for i in range(0, len(f), 2)]  # noqa: E731
rows = [(b['id'], b['k'], Polygon(un(b['p'])).buffer(0)) for b in D['buildings']]
places = []
for e in list(root.iter('node')) + list(root.iter('way')):
    tg = tags(e)
    name = (tg.get('name') or '').strip()
    if not name:
        continue
    t, raw = kind(tg)
    if not t:
        continue
    if e.tag == 'node':
        p = NODE[e.get('id')]
    else:
        nd = [NODE[x.get('ref')] for x in e.findall('nd') if x.get('ref') in NODE]
        if not nd:
            continue
        p = (sum(q[0] for q in nd) / len(nd), sum(q[1] for q in nd) / len(nd))
    zh = (tg.get('name:zh') or tg.get('name:zh-Hant') or '').strip()
    # 招牌上的字：括號裡的說明拿掉；「店名 - 賣什麼」拆開，後半當成小字
    main, extra = re.sub(r'\s*\([^)]*\)', '', name).strip(), ''
    m = re.split(r'\s+[-–|@]\s+', main, maxsplit=1)
    if len(m) == 2 and len(m[0]) >= 3:
        main, extra = m[0].strip(), m[1].strip()
    low = name.lower()
    if not main or 'pushcart' in low or 'push cart' in low or ' with ' in low or main.lower() in STREETS:   # 攤車、不是店名的描述（Nice pub with Live Music）、把街名標成店
        continue
    sub = extra.upper() if 0 < len(extra) <= 24 else SUB_BY.get(raw, SUB[t])
    places.append({'n': main, 'z': zh, 't': t, 'sub': sub, 'x': round(p[0], 1), 'y': round(p[1], 1), 'raw': raw})

# 沿街抄回來的店名（tools/shops_street.json：2026-12-28 看著 Google 街景一間一間抄的，只有文字和顏色，沒有圖）。
# 多幾欄：bg fg 招牌的底色和字色、wall 樓上的牆色、lv 這一間幾層。同名的以這裡為準，把地圖檔的那一筆拿掉。
import os, unicodedata
STREET = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'shops_street.json')
street = json.load(open(STREET)) if os.path.exists(STREET) else []
norm = lambda s: re.sub(r'[^a-z0-9\u3400-\u9fff]', '', unicodedata.normalize('NFKD', s.lower()))  # noqa: E731
taken = [(norm(s['n']), s['x'], s['y']) for s in street]
same = lambda a, b: a == b or (min(len(a), len(b)) >= 6 and (a.startswith(b) or b.startswith(a)))  # noqa: E731
n0 = len(places)
places = [p for p in places if not any(same(norm(p['n']), k) and math.hypot(p['x'] - x, p['y'] - y) < 70 for k, x, y in taken)]
print('street survey', len(street), 'replaces', n0 - len(places), 'from the map')
places = [{'n': s['n'], 'z': s.get('z', ''), 't': s['t'], 'sub': s.get('sub', ''), 'x': s['x'], 'y': s['y'], 'raw': None, **{k: s[k] for k in ('bg', 'fg', 'wall', 'lv') if k in s}} for s in street] + places

shops, others, seen = [], [], set()
for pl in places:
    pt = Point(pl['x'], pl['y'])
    best = min(rows, key=lambda r: r[2].distance(pt))
    d = best[2].distance(pt)
    key = (pl['n'].lower(), round(pl['x'] / 6), round(pl['y'] / 6))
    if key in seen:        # 同一家店在 OSM 裡畫了兩次（點＋外框）
        continue
    seen.add(key)
    rec = {k: v for k, v in pl.items() if k != 'raw' and v != ''}
    if best[1] == 'shophouse' and d <= 10:
        rec['b'] = best[0]
        shops.append(rec)
    else:
        rec['near'] = best[1]
        others.append(rec)
json.dump({'shops': shops, 'others': others}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
from collections import Counter
print(f'places {len(places)} -> on shophouses {len(shops)}, elsewhere {len(others)} ({dict(Counter(o["near"] for o in others))})')
print('types', dict(Counter(s['t'] for s in shops)))
print('with Chinese name', sum(1 for s in shops if 'z' in s), ' longest name', max(len(s['n']) for s in shops))
print('per building max', Counter(s['b'] for s in shops).most_common(5))
