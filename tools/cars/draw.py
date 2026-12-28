"""每款車一份設計，在 models/<車款>.py。全部是自己想的外型：只取「哪一類車」的比例，不照任何一款真車、不放廠徽。

一份設計 = 一個函式，回傳：
  尺寸（zF、zR 車頭車尾、axF、axR 輪軸、R 輪胎半徑、Ra 輪拱半徑、track 輪胎外側面離中線多遠…）
  curves：車身曲面的曲線（意思見 surf.py）
  draw(d)：在各個視圖上畫細節（車窗、燈、水箱罩、門縫），d 是下面的 Draw
  extras(k)：立體的小零件（k 是 outfit.py 的 Kit）
一台車可以由幾段車身組成（皮卡 = 駕駛艙 + 貨斗）：bodies = [每一段要改掉的欄位…]，每一段有自己的 curves、draw、cut。
視圖座標：side = (z, y)、top = (x, z)、front / rear = (x, y)、
wrapF = (從車頭正中間沿著車身繞多遠, y)、wrapR = (從車尾正中間繞多遠, y)。
多邊形的點可以帶第三個數字 = 轉角磨圓多少；要跨過中線的形狀畫到 x = −0.2。"""
import numpy as np

MID = -.2


class Draw:
    """把「這一塊在三段細緻度各長什麼樣子」包起來：近的有深度、玻璃是透明的；中的平貼、車燈和水箱罩用圖集；遠的只剩大塊"""

    def __init__(self, s, lod):
        self.s, self.lod, self.near = s, lod, lod == 2
        self.R, self.G, self.U = [], [], []

    def add(self, view, poly, mat, depth=0, lod=1, **k):
        if self.lod < lod: return
        k.setdefault('wall', mat)
        self.R.append(dict(view=view, poly=poly, mat=mat, depth=depth if self.near or k.pop('deep', 0) else 0, **k))

    def glass(self, view, poly, mat='glass', lod=1):
        if self.lod < lod: return
        o = dict(open=True, tol=2.4, walld=.034, wall='gloss', cover=[(.007, mat)]) if self.near else {}
        self.R.append(dict(view=view, poly=poly, mat='glassD', depth=0, fine=.35, **o))

    def pit(self, tile, view, poly, mat, depth, wall=None, lod=0, **k):
        """有深度的凹槽：近的真的凹進去（裡面的東西在 extras 放），中、遠的貼圖集裡的圖"""
        if self.lod < lod: return
        if self.near: self.R.append(dict(view=view, poly=poly, mat=mat, depth=depth, wall=wall or mat, fine=.4, **k))
        else: self.R.append(dict(view=view, poly=poly, mat='tex', depth=0, tile=tile, tileView=view))

    def lamp(self, tile, view, poly, lens, mat, depth=.052):
        self.pit(tile, view, poly, mat, depth, tol=1.7, cover=[(.0015, lens)])

    def arches(self):
        s = self.s
        if 'clad' not in s and s.get('arcs', True): self.arc_guides()
        for ax in s.get('arches', (s['axF'], s['axR'])):
            R, Ra = s['R'], s['Ra']
            a0 = -np.arcsin(min(0.95, (R - s.get('archLow', .12)) / Ra))
            p = [(ax + Ra * np.cos(a), R + Ra * np.sin(a), -1) for a in np.linspace(a0, np.pi - a0, 40)]
            p[0], p[-1] = p[0][:2], p[-1][:2]
            self.R.append(dict(view='side', poly=p, mat='dark', arch=True, xin=s['track'] - s['tireW'] - .07, wall='dark', lip=.024 if self.near else 0, coarse=True, tol=2.2 if self.near else 2.1 if self.lod else 1.05))

    def clad(self, w, mat='black', up=.012, low=None, flat=None):
        """輪拱外圈的護板：比車身高出一點點的一圈。flat：上緣切平的高度"""
        s = self.s
        for ax in s.get('arches', (s['axF'], s['axR'])):
            R, r = s['R'], s['Ra'] + w; y0 = (low or s.get('archLow', .12))
            a0 = -np.arcsin(min(0.95, (R - y0) / r))
            p = [(ax + r * np.cos(a), min(R + r * np.sin(a), flat or 9), -1) for a in np.linspace(a0, np.pi - a0, 40)]
            p[0], p[-1] = p[0][:2], p[-1][:2]
            self.R.append(dict(view='side', poly=p, mat=mat, depth=-up if self.lod else 0, wall=mat, coarse=True, tol=2.2 if self.near else 2.6))

    def arc_guides(self):
        """輪拱外圈微微凸起的那一圈：三角形跟著它繞，葉子板的反光才不會一塊一塊"""
        s = self.s; r = s['Ra'] + s['flare'][1] * .55
        for ax in s.get('arches', (s['axF'], s['axR'])):
            self.guide('side', [(ax + r * np.cos(a), s['R'] + r * np.sin(a)) for a in np.radians(np.linspace(14, 166, 7))], 2)

    def gap(self, view, line, lod=2, w=.0085, d=.011):
        if self.lod >= lod: self.G.append(dict(view=view, line=line, w=w if self.near else .011, d=d))

    def guide(self, view, line, lod=1):
        if self.lod >= lod: self.U.append(dict(view=view, line=line))

    def crease(self, z0, z1, ts=(0, .05, -.05), n=9):
        """順著腰線的稜（shoulder 曲線）拉幾條平行線：三角形跟著稜線走，反光才會是乾淨的一條、不會一波一波"""
        f = self.s['curve']('shoulder')
        for i, t in enumerate(ts):
            self.guide('side', [(z, float(f(z)) + t) for z in np.linspace(z0, z1, n)], 1 if i == 0 else 2)


def mirror_x(p): return [(MID, p[0][1])] + p + [(MID, p[-1][1])]     # 跨過中線的形狀：只寫左半邊，頭尾自動延伸到中線外


