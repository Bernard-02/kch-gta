"""車身的「底面」：一片光滑的曲面，只有大形狀（引擎蓋、車頂、葉子板、腰線），沒有任何細節。

做法：車身 = 下半身 ∪ 車艙。下半身、車艙各是幾片曲面（側面、上面、前、後）圍起來的實心體，
交界處用指定的半徑倒圓角。每一片都用「幾條曲線」描述（例如引擎蓋中線的高度 = f(z)），單位是公尺，
座標跟遊戲一樣：車頭 +Z、上 +Y、左 +X。只算左半邊（x ≥ 0），右半邊鏡射。

所有細節（車窗、車燈、門縫、水箱罩）都是在側視圖／正視圖／俯視圖上畫的線，用射線投影到這片曲面上（見 shell.py）。
三段細緻度都從同一片曲面取點、取法線，所以輪廓和反光一致。"""
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d


class Curve:
    """通過幾個點的光滑曲線 y = f(x)。sigma 越大越圓。lin=True：點跟點之間是直線，只有轉角磨圓。兩端照最後一段的斜率延伸。"""
    STEP = 0.002

    def __init__(self, pts, sigma=0.03, lin=False):
        p = sorted((float(a), float(b)) for a, b in pts)
        x, y = np.array([q[0] for q in p]), np.array([q[1] for q in p])
        pad = 4 * sigma + 0.6
        xs = np.arange(x[0] - pad, x[-1] + pad, self.STEP)
        if len(x) == 1:
            ys = np.full_like(xs, y[0])
        else:
            f = (lambda t: np.interp(t, x, y)) if lin or len(x) == 2 else PchipInterpolator(x, y)
            ys = f(np.clip(xs, x[0], x[-1]))
            s0, s1 = (y[1] - y[0]) / (x[1] - x[0]), (y[-1] - y[-2]) / (x[-1] - x[-2])
            ys = ys + np.minimum(xs - x[0], 0) * s0 + np.maximum(xs - x[-1], 0) * s1
        self.x0, self.y = xs[0], gaussian_filter1d(ys, max(sigma / self.STEP, 0.01), mode='nearest')
        self.n = len(xs)

    def __call__(self, t):
        f = (np.asarray(t) - self.x0) / self.STEP
        i = np.clip(f.astype(np.int64), 0, self.n - 2)
        w = np.clip(f - i, 0, 1)
        return self.y[i] * (1 - w) + self.y[i + 1] * w


def inter(a, b, r):    # 兩個實心體的交集，交界倒半徑 r 的圓角
    u, v = np.maximum(r + a, 0), np.maximum(r + b, 0)
    return np.minimum(-r, np.maximum(a, b)) + np.sqrt(u * u + v * v)


def union(a, b, r):
    u, v = np.maximum(r - a, 0), np.maximum(r - b, 0)
    return np.maximum(r, np.minimum(a, b)) - np.sqrt(u * u + v * v)


def smooth01(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


class Body:
    """s：規格（見 specs.py）。F(P) 是「離車身表面多遠」（外面是正的）的近似值。"""
    H = 0.004

    def __init__(self, s):
        self.s = s
        c = {}
        for k, v in s['curves'].items():
            pts, o = (v['p'], {q: w for q, w in v.items() if q != 'p'}) if isinstance(v, dict) else (v, {})
            c[k] = Curve(pts, **o)
        self.c = c
        self.yc = s['spineY']
        self.zF, self.zR = s['zF'], s['zR']
        self.sF, self.sR = s['zF'] - s['spine'][0], s['zR'] + s['spine'][1]
        self.R0 = 0.85

    # ---------- 各片曲面（都寫成 f ≤ 0 在裡面）
    def side(self, x, y, z):
        c, s = self.c, self.s
        t = y - c['shoulder'](z)
        k = np.clip(c['crease'](z), 0, 1)
        w = c['W'](z) + k * c['secA'](t) + (1 - k) * c['secB'](t)
        for ax in (s['axF'], s['axR']):
            r = np.hypot(z - ax, y - s['R'])
            Ra = s['Ra']
            w = w + s['flare'][0] * smooth01((Ra + s['flare'][1] - r) / s['flare'][1])
        return x - w

    def top(self, x, y, z):
        q = x / 0.8
        return y - (self.c['deck'](z) - self.c['deckCrown'](z) * q * q)

    def front(self, x, y, z):
        a, b = self.s['crownF']
        return z - (self.c['nose'](y) - a * x * x - b * x ** 4)

    def rear(self, x, y, z):
        a, b = self.s['crownR']
        return (self.c['tail'](y) + a * x * x + b * x ** 4) - z

    def cab_side(self, x, y, z):
        return x - (self.c['cabW'](z) - self.c['tumble'](y - self.s['belt0']))

    def roof(self, x, y, z):
        q = x / 0.6
        return y - (self.c['roof'](z) - self.s['roofCrown'] * q * q)

    def screen(self, x, y, z):
        a, b = self.s['crownWS']
        return z - (self.c['screen'](y) - a * x * x - b * x ** 4)

    def back(self, x, y, z):
        a, b = self.s['crownRG']
        return (self.c['back'](y) + a * x * x + b * x ** 4) - z

    def _d(self, f, x, y, z):   # 除以斜率，變成真正的距離
        h = self.H
        v = f(x, y, z)
        gx, gy, gz = f(x + h, y, z) - v, f(x, y + h, z) - v, f(x, y, z + h) - v
        return v * h / np.sqrt(gx * gx + gy * gy + gz * gz)

    def F(self, P):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]
        c, s, d = self.c, self.s, self._d
        lo = inter(d(self.side, x, y, z), d(self.front, x, y, z), c['rFront'](y))
        lo = inter(lo, d(self.rear, x, y, z), c['rRear'](y))
        lo = inter(lo, d(self.top, x, y, z), c['rDeck'](z))
        lo = inter(lo, c['bottom'](z) - y, s['rBottom'])
        if 'cabW' not in c: return lo          # 沒有車艙的一段（皮卡的貨斗、小貨車的車斗）
        up = inter(d(self.cab_side, x, y, z), d(self.screen, x, y, z), s['rA'])
        up = inter(up, d(self.back, x, y, z), s['rC'])
        up = inter(up, d(self.roof, x, y, z), c['rRoof'](z))
        t = np.maximum(s['belt0'] - y, 0); up = np.maximum(up + 1.3 * t * t / (t + .04), t - .35)     # 車艙到腰線以下慢慢縮進去（不然擋風玻璃的斜面會一路延伸到保險桿前面，尾門上會有一道台階）
        return union(lo, up, c['rBelt'](z))

    def normal(self, P, h=0.006):
        g = np.empty_like(P)
        for k in range(3):
            e = np.zeros(3); e[k] = h
            g[:, k] = self.F(P + e) - self.F(P - e)
        return g / np.linalg.norm(g, axis=1, keepdims=True)

    # ---------- 射線（從外面打進來）
    def trace(self, O, D, tmax=6.0, n=70):
        O, D = np.asarray(O, float), np.asarray(D, float)
        D = D / np.linalg.norm(D, axis=1, keepdims=True)
        t = np.zeros(len(O))
        for _ in range(n):
            f = self.F(O + D * t[:, None])
            t = t + np.clip(f, -0.05, 0.6) * 0.85
        P = O + D * t[:, None]
        P[np.abs(f) > 0.008] = np.nan          # 沒打到車身
        return P

    # ---------- 展開圖：整個左半邊攤平成一張圖（u 沿車長、v 往上下），所有的線都在這張圖上切
    def dom(self, P):
        zc = np.clip(P[:, 2], self.sR, self.sF)
        dy, dz = P[:, 1] - self.yc, P[:, 2] - zc
        m = np.hypot(dy, dz)
        phi = np.arctan2(m, P[:, 0])
        k = np.where(m > 1e-9, self.R0 * phi / np.maximum(m, 1e-9), 0)
        return np.stack([zc + dz * k, dy * k], 1)

    def ray(self, Q):
        zc = np.clip(Q[:, 0], self.sR, self.sF)
        du, v = Q[:, 0] - zc, Q[:, 1]
        q = np.hypot(du, v)
        phi = q / self.R0
        s = np.where(q > 1e-9, np.sin(phi) / np.maximum(q, 1e-9), 1 / self.R0)
        D = np.stack([np.cos(phi), v * s, du * s], 1)
        O = np.stack([np.zeros_like(zc), np.full_like(zc, self.yc), zc], 1)
        return O, D

    def at(self, Q, t0=None):
        """展開圖上的點 → 曲面上的點。t0：已經知道大概多遠的話，從那裡開始修正就好（快很多）"""
        O, D = self.ray(Q)
        if t0 is None:
            t, n = np.full(len(Q), 1.9), 60
        else:
            t, n = t0.copy(), 12
        for _ in range(n):
            f = self.F(O + D * t[:, None])
            t = np.clip(t - np.clip(f, -0.3, 0.3) * (0.85 if t0 is None else 1.0), 0.05, 2.6)
        return O + D * t[:, None], t

    # ---------- 沿著車身繞一圈的座標（車頭正中間 s = 0，往左邊繞到車尾）：畫車燈、保險桿用
    def outline(self, y):
        a = np.linspace(0, np.pi, 721)
        k = self.sF - self.sR
        O, D = [], []
        for t in np.linspace(np.pi / 2, 0, 260):
            O.append([0, y, self.sF]); D.append([np.cos(t), 0, np.sin(t)])
        for u in np.linspace(0, 1, 500)[1:-1]:
            O.append([0, y, self.sF - u * k]); D.append([1, 0, 0])
        for t in np.linspace(0, -np.pi / 2, 260):
            O.append([0, y, self.sR]); D.append([np.cos(t), 0, np.sin(t)])
        O, D = np.array(O), np.array(D)
        P = self.trace(O + D * 2.0, -D)
        P[:, 0] = np.maximum(P[:, 0], 0)
        sl = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
        ss = np.arange(0, sl[-1], 0.01)
        x, z = np.interp(ss, sl, P[:, 0]), np.interp(ss, sl, P[:, 2])
        g = lambda a, odd: gaussian_filter1d(np.pad(a, 60, mode='reflect', reflect_type='odd' if odd else 'even'), 7)[60:-60]
        xs, zs = g(x, True), g(z, False)
        tx, tz = np.gradient(xs, ss), np.gradient(zs, ss)
        m = np.hypot(tx, tz)
        return ss, np.stack([x, z], 1), np.stack([-tz / m, tx / m], 1)   # 位置、往外的方向

    def view(self, name, A):
        """在某個視圖上畫的點 → 曲面上的點。side:(z,y)  top:(x,z)  front/rear:(x,y)  wrapF:(從車頭中間繞多遠, y)  wrapR:(從車尾中間繞多遠, y)"""
        A = np.asarray(A, float)
        a, b, o, i = A[:, 0], A[:, 1], np.ones(len(A)), np.zeros(len(A))
        if name == 'side':
            return self.trace(np.stack([o * 1.6, b, a], 1), np.stack([-o, i, i], 1))
        if name == 'top':
            return self.trace(np.stack([a, o * max(2.4, self.s.get('height', 0) + .4), b], 1), np.stack([i, -o, i], 1))
        if name == 'front':
            return self.trace(np.stack([a, b, o * (self.zF + 0.6)], 1), np.stack([i, i, -o], 1))
        if name == 'rear':
            return self.trace(np.stack([a, b, o * (self.zR - 0.6)], 1), np.stack([i, i, o], 1))
        if not hasattr(self, '_ol'):
            self._ol = self.outline(self.s['wrapY'])
        ss, C, N = self._ol
        s = a if name == 'wrapF' else ss[-1] - a
        sg = np.where((s < 0) | (s > ss[-1]), -1.0, 1.0)     # 超過中線的（畫超過一點點）鏡射過去
        s = np.where(s < 0, -s, np.where(s > ss[-1], 2 * ss[-1] - s, s))
        cx, cz = np.interp(s, ss, C[:, 0]) * sg, np.interp(s, ss, C[:, 1])
        nx, nz = np.interp(s, ss, N[:, 0]) * sg, np.interp(s, ss, N[:, 1])
        return self.trace(np.stack([cx + nx * 0.4, b, cz + nz * 0.4], 1), np.stack([-nx, i, -nz], 1))

    def unview(self, name, P):
        """曲面上的點 → 視圖座標（車燈貼圖用）"""
        if name == 'side': return P[:, [2, 1]]
        if name == 'top': return P[:, [0, 2]]
        if name in ('front', 'rear'): return P[:, [0, 1]]
        self.view('wrapF', [[0, 0.6]])
        ss, C, N = self._ol
        d = (P[:, None, 0] - C[None, :, 0]) ** 2 + (P[:, None, 2] - C[None, :, 1]) ** 2
        s = ss[np.argmin(d, 1)]
        return np.stack([s if name == 'wrapF' else ss[-1] - s, P[:, 1]], 1)
