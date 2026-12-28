#!/usr/bin/env python3
"""把量好的店屋間數放進地圖：python3 -I tools/build_bays.py js/data/kuching.json
資料 tools/data/bays.json：{建築編號: {第幾條邊: {x: [每一間的分界（公尺，從那條邊的起點）], roof: [屋頂代號], lv: [幾層，可以沒有], wall: [牆色，可以沒有]}}}，
是對著衛星圖的屋頂分界（一間一個顏色、中間有防火牆）和街景量的（第 30 版；使用者：「店屋的比例要抓一下，有的應該要多一個店家，但變少了」）。
寫進 buildings[].u / ur / ul / uc（一條邊一個陣列，沒有量的邊是 0）。外框改了（頂點變多變少）那一棟就要重量，這裡會印出來、跳過。在 build_map.py 之後跑。"""
import json, math, os, sys
K = sys.argv[1]; D = json.load(open(K)); S = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'bays.json')))
nb = nu = 0; bad = []; W = []
for b in D['buildings']:
    for k in ('u', 'ur', 'ul', 'uc'): b.pop(k, None)
    s = S.get(str(b['id']))
    if not s: continue
    p = [(b['p'][i], b['p'][i + 1]) for i in range(0, len(b['p']), 2)]; n = len(p); out = {k: [0] * n for k in ('u', 'ur', 'ul', 'uc')}
    for e, q in s.items():
        i = int(e); L = math.dist(p[i % n], p[(i + 1) % n]); x = q['x']
        if i >= n or abs(x[-1] - L) > 1.2: bad.append((b['id'], i, round(L, 1), x[-1])); continue
        w = [round((x[k + 1] - x[k]) * L / x[-1], 2) for k in range(len(x) - 1)]; out['u'][i] = w; out['ur'][i] = [max(-1, r) for r in q['roof']]; W += w
        if q.get('lv'): out['ul'][i] = q['lv']
        if q.get('wall'): out['uc'][i] = q['wall']
        nu += len(w)
    for k, v in out.items():
        if any(v): b[k] = v
    nb += 1
json.dump(D, open(K, 'w'), ensure_ascii=False, separators=(',', ':'))
print(f'店屋：{nb} 棟、{nu} 間照實際的寬度（平均 {sum(W) / max(1, len(W)):.2f} 公尺）' + (f'；對不上的邊 {bad}' if bad else ''))
