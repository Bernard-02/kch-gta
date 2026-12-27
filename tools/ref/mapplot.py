# 地圖俯視圖（1 px = 1/S 公尺）：看哪裡有樹、哪裡是空地。用法：from mapplot import render
import json, math
from PIL import Image, ImageDraw
un = lambda f: [(f[i], f[i + 1]) for i in range(0, len(f), 2)]

def render(D, S=2, trees=None, extra=None, show_trees=True):
    HX, HY = D['hx'], D['hy']
    W, H = int(2 * HX * S), int(2 * HY * S)
    im = Image.new('RGB', (W, H), (226, 219, 203))          # 地磚（預設的地面）
    d = ImageDraw.Draw(im, 'RGBA')
    P = lambda p: ((p[0] + HX) * S, (HY - p[1]) * S)
    poly = lambda pts, fill, outline=None: d.polygon([P(p) for p in pts], fill=fill, outline=outline)
    south, north = un(D['south']), un(D['north'])
    # 北岸：草地
    poly(north + [(HX, HY), (-HX, HY)], (170, 196, 140))
    poly(south + north[::-1], (120, 170, 205))            # 河
    for pk in D['parks']: poly(un(pk['p']), (150, 190, 120))
    for pk in D['parking']: poly(un(pk), (150, 150, 150))
    for pz in D.get('plazas', []): poly(un(pz['p']), (214, 170, 140))
    for dk in D.get('decks', []):
        if isinstance(dk, dict) and 'p' in dk: poly(un(dk['p']), (190, 160, 120))
    # 路面
    surf = D.get('surf')
    if surf and isinstance(surf, dict) and 'v' in surf:
        surf = dict(surf); surf['t'] = surf.get('t') or surf['i']
        v = surf['v']; t = surf['t']
        for i in range(0, len(t), 3):
            tri = [(v[2 * t[i + k]], v[2 * t[i + k] + 1]) for k in range(3)]
            poly(tri, (120, 120, 124))
    else:
        for r in D['roads']:
            pts = [P(p) for p in un(r['p'])]
            d.line(pts, fill=(120, 120, 124), width=max(1, int(r.get('w', 6) * S)), joint='curve')
    for r in D['peds']:
        pts = [P(p) for p in un(r['p'])]
        if len(pts) > 1: d.line(pts, fill=(200, 140, 110), width=max(1, int(r.get('w', 2.5) * S)))
    for b in D['buildings']:
        col = {'shophouse': (205, 150, 120), 'modern': (160, 165, 185), 'heritage': (235, 235, 240), 'temple': (210, 80, 70), 'mosque': (120, 200, 190)}.get(b.get('k'), (180, 170, 160))
        poly(un(b['p']), col, (90, 80, 70))
    for h in D.get('houses', []):
        x, y = h[0], h[1]; d.rectangle([P((x - 4, y + 4)), P((x + 4, y - 4))], fill=(190, 150, 120))
    if show_trees:
        for t in (trees if trees is not None else D['trees']):
            r = {0: 2.5, 1: 6.5, 2: 3.5}.get(t[2], 4) * (t[3] if len(t) > 3 else 1)
            c = {0: (40, 120, 60, 200), 1: (20, 90, 40, 190), 2: (60, 140, 60, 200)}.get(t[2], (30, 100, 50, 200))
            x, y = P((t[0], t[1])); d.ellipse([x - r * S, y - r * S, x + r * S, y + r * S], fill=c)
    if extra: extra(d, P, S)
    return im

if __name__ == '__main__':
    import sys
    D = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/home/claude/kr-lead/js/data/kuching.json'))
    im = render(D)
    im.save('/home/claude/scratch/map_now.png'); print(im.size)
