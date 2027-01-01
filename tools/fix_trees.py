#!/usr/bin/env python3
"""最後一步（第 52 版）：全圖檢查出來長在柏油上的樹，挪開或拿掉。檢查的方法：遊戲裡問 world.sunk(x, z)。用法：python3 -I tools/fix_trees.py（改 js/data/kuching.json、outer.json）"""
import json, math
BAD = [(-136.9, 114.8), (-149, 386.6), (-26.7, -340.3), (28, -347.6), (-378, 404), (309, -212.4), (313, -207), (-142.1, 385.1), (-156.7, 382.2), (-93, 122.5)]
MOVE = {(748.1, -458.2): (747.0, -454.7)}      # 浮羅岸分隔島的尖端：往島裡挪
for f in ('js/data/kuching.json', 'js/data/outer.json'):
    D = json.load(open(f)); n = len(D['trees']); D['trees'] = [t for t in D['trees'] if not any(math.dist(t[:2], b) < .3 for b in BAD)]
    for t in D['trees']:
        for a, b in MOVE.items():
            if math.dist(t[:2], a) < .3: t[0], t[1] = b
    if 'houses' in D: D['houses'] = [h for h in D['houses'] if math.dist(h[:2], (-154.6, 384.3)) > 1]      # 壓在路上的木屋（第 54 版）
    json.dump(D, open(f, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':')); print('長在馬路上的樹', f, n - len(D['trees']))
