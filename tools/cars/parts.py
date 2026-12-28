"""共用零件：網格容器、倒角方塊、旋轉體、輪子、座椅、方向盤、照後鏡、車燈裡的反光杯…（座標跟遊戲一樣，公尺）"""
import numpy as np

# 材質：[顏色（sRGB）, 粗糙度, 金屬感, 自己發亮多少]。遊戲裡「其他」那一包只有一個材質，這些數值寫在每個頂點上
MATS = {
    'paint': [0xffffff, 0.24, 0.32, 0],
    'glass': [0x0d151a, 0.07, 0.35, 0],        # 透明的車窗（近）
    'glassR': [0x0a1014, 0.07, 0.35, 0],       # 後面幾扇貼得比較深
    'lens': [0xe9eef0, 0.05, 0.25, 0],         # 頭燈罩
    'lensR': [0xa80f12, 0.08, 0.2, 0.10],      # 尾燈罩
    'glassD': [0x10181d, 0.08, 0.45, 0],       # 遠一點的車：不透明的深色玻璃
    'gap': [0x0b0c0d, 0.9, 0, 0],
    'rubber': [0x0c0d0e, 0.5, 0, 0],
    'black': [0x141517, 0.65, 0, 0],         # 沒烤漆的黑色塑膠（保險桿下緣、雨刷蓋板）
    'gloss': [0x0b0c0e, 0.2, 0.3, 0],          # 亮黑飾板、玻璃邊的黑框
    'grille': [0x0d0e10, 0.55, 0.1, 0],
    'slat': [0x26292d, 0.42, 0.3, 0],
    'dark': [0x0c0c0d, 0.95, 0, 0],            # 輪拱裡、車底
    'under': [0x121213, 0.95, 0, 0],
    'chrome': [0xdfe3e6, 0.12, 0.75, 0],
    'satin': [0xb4b9bd, 0.32, 0.5, 0],
    'steelD': [0x7c8185, 0.3, 0.45, 0],       # 皮卡的後保險桿
    'bezel': [0x2a2d31, 0.35, 0.55, 0],        # 車燈裡的底座
    'refl': [0xe6eaed, 0.12, 0.85, 0.05],      # 反光杯
    'bulb': [0xfff7e6, 0.2, 0, 0.45],
    'drl': [0xf4f7fa, 0.25, 0, 0.35],
    'amber': [0xe07a10, 0.25, 0.1, 0.18],
    'red': [0xb8141a, 0.25, 0.1, 0.10],
    'redD': [0x5c0a0d, 0.4, 0.2, 0.05],
    'white': [0xdfe3e4, 0.25, 0.2, 0.05],
    'mirror': [0x9fb0ba, 0.04, 0.95, 0],
    'plate': [0xffffff, 0.5, 0, 0],            # 圖集
    'tex': [0xffffff, 0.35, 0.25, 0],          # 圖集：車燈、水箱罩（中、遠）
    'texW': [0xffffff, 0.5, 0.35, 0],          # 圖集：輪子
    'tire': [0x17181a, 0.92, 0, 0],
    'tread': [0x1d1e20, 0.97, 0, 0],
    'alloy': [0xc9cdd1, 0.3, 0.4, 0],
    'alloyD': [0x2e3236, 0.45, 0.35, 0],
    'wheelS': [0x9da2a6, 0.42, 0.25, 0],       # 鐵輪圈
    'steel': [0x6a6e72, 0.4, 0.7, 0],
    'cabin': [0x232529, 0.88, 0, 0],
    'cabin2': [0x4a4b4d, 0.88, 0, 0],
    'lining': [0xa39f96, 0.95, 0, 0],
    'seat': [0x33363b, 0.92, 0, 0],
    'seat2': [0x474b52, 0.95, 0, 0],
    'screen': [0x0a0d12, 0.08, 0.2, 0],
    'belt': [0x1a1b1d, 0.85, 0, 0],
    # 以下跟 paint 同一包（一樣有透明漆的反光）。發亮那一格寫 1 = 顏色固定，不跟著這台車的車漆變
    'paintY': [0xf0a312, 0.26, 0.10, 1],       # 載客廂型車的黃頂
    'paintW': [0xefeee8, 0.24, 0.20, 1],       # 小貨車的駕駛室
    'paintG': [0x23a046, 0.26, 0.15, 1],       # 公車：綠、深綠、黃
    'paintD': [0x0d5a34, 0.26, 0.15, 1],
    'paintL': [0xf2c21a, 0.26, 0.10, 1],
    'canvas': [0xffffff, 0.92, 0, 0],          # 帆布：跟著這台車的顏色變，沒有反光
    'carton': [0x96733f, 0.9, 0, 0],
    'wood': [0x6d5a43, 0.85, 0, 0],
}
PAINTS = {'paint', 'paintY', 'paintW', 'paintG', 'paintD', 'paintL', 'canvas'}
MAT_ID = {k: i for i, k in enumerate(MATS)}
GLASS = {'glass': 0.55, 'glassR': 0.68, 'lens': 0.16, 'lensR': 0.62}   # 透明的那一包：不透明度


def smooth_normals(P, F, crease=0.7):
    """三角形 → 每個角的法線（夾角小於 crease 弧度的面才平均），回傳新的 P, N, F"""
    a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
    fn = np.cross(b - a, c - a)
    ar = np.linalg.norm(fn, axis=1)
    k = ar > 1e-12
    F, fn, ar = F[k], fn[k], ar[k]
    un = fn / ar[:, None]
    by = {}
    for t, f in enumerate(F):
        for v in f: by.setdefault(int(v), []).append(t)
    cc = np.cos(crease)
    seen, PP, NN, out = {}, [], [], np.empty_like(F)
    for t, f in enumerate(F):
        for j, v in enumerate(f):
            l = by[int(v)]
            n = sum(fn[q] for q in l if un[q] @ un[t] > cc)
            n = n / np.linalg.norm(n)
            key = (int(v), *np.round(n, 2))
            if key not in seen:
                seen[key] = len(PP); PP.append(P[v]); NN.append(n)
            out[t, j] = seen[key]
    return np.array(PP), np.array(NN), out


def weld(P, F, eps=1e-5):
    k = np.round(P / eps).astype(np.int64)
    _, i, inv = np.unique(k, axis=0, return_index=True, return_inverse=True)
    return P[i], inv.reshape(-1)[F]


class Parts(list):
    def __init__(self, m): super().__init__(); self.m = m

    def append(self, p): p.update(shared=self.m.shared, aomin=self.m.aomin); super().append(p)


class Mesh:
    def __init__(self):
        self.parts = Parts(self)
        self.aomin = 0       # 這段時間加的零件，陰影最多暗到多少（淺淺的凹槽不要整塊變黑）
        self.shared = False  # True：各款共用的零件（座椅），只拿來算陰影，不寫進這款車的資料
        self.occ = True      # False：小東西（門把、飾條、車牌），不拿來算別人的陰影（不然旁邊大片的車漆會髒一塊）
        self.sym = True      # True：左半邊，遊戲裡鏡射出右半邊；False：整個都在這裡

    def add(self, mat, P, N, F, uv=None, flat=False):
        P, F = np.asarray(P, float), np.asarray(F, int)
        if not len(F): return
        if flat or N is None:
            P, N, F = (smooth_normals(P, F, 0.05 if flat else 0.7)) if uv is None else self._facen(P, F)
        self.parts.append(dict(mat=mat, P=P, N=np.asarray(N, float), F=F, uv=uv, sym=self.sym, occ=self.occ, skin=True))

    @staticmethod
    def _facen(P, F):
        fn = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]])
        N = np.zeros_like(P)
        for j in range(3): np.add.at(N, F[:, j], fn)
        return P, N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12), F

    def quad(self, mat, a, b, c, d):
        self.add(mat, np.array([a, b, c, d]), None, np.array([[0, 1, 2], [0, 2, 3]]), flat=True)

    def solid(self, mat, P, F, crease=0.7, uv=None):
        P, F = weld(np.asarray(P, float), np.asarray(F, int))
        P, N, F = smooth_normals(P, F, crease)
        self.parts.append(dict(mat=mat, P=P, N=N, F=F, uv=uv, sym=self.sym, occ=self.occ))

    def tris(self):
        return sum(len(p['F']) * (2 if p['sym'] else 1) for p in self.parts)     # 含座椅


def rot(ax=0, ay=0, az=0):
    cx, sx, cy, sy, cz, sz = np.cos(ax), np.sin(ax), np.cos(ay), np.sin(ay), np.cos(az), np.sin(az)
    X = np.array([[1, 0, 0], [0, cx, -sx], [0, sx, cx]])
    Y = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    Z = np.array([[cz, -sz, 0], [sz, cz, 0], [0, 0, 1]])
    return Z @ Y @ X


def box(m, mat, c, size, bevel=0.0, R=None, warp=None, crease=1.0, drop=()):
    """倒角方塊（44 面；bevel = 0 時 12 面）。warp(p)：p 是 -1..1 的方塊座標和公尺座標，回傳新的公尺座標。drop：不要的面（'-x' '+y'…）"""
    h = np.array(size) / 2
    b = min(bevel, h.min() * 0.98)
    V, F, key = [], [], {}
    def vid(s, ax):      # 角 s（±1 三個），屬於 ax 那一面
        k = (*s, ax)
        if k not in key:
            key[k] = len(V)
            p = np.array(s, float) * (h - b)
            p[ax] = s[ax] * h[ax]
            for q in range(3):                    # 不要的那一面不倒角（左右兩半在中線要接得起來）
                if ('+' if s[q] > 0 else '-') + 'xyz'[q] in drop: p[q] = s[q] * h[q]
            V.append(p)
        return key[k]
    names = ['x', 'y', 'z']
    for ax in range(3):
        u, v = (ax + 1) % 3, (ax + 2) % 3
        for sg in (1, -1):
            if ('+' if sg > 0 else '-') + names[ax] in drop: continue
            q = []
            for a, c2 in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
                s = [0, 0, 0]; s[ax] = sg; s[u] = a; s[v] = c2; q.append(vid(s, ax))
            if sg < 0: q = q[::-1]
            F += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    if b > 0:
        for ax in range(3):     # 沿 ax 方向的稜
            u, v = (ax + 1) % 3, (ax + 2) % 3
            for a in (1, -1):
                for c2 in (1, -1):
                    if ('+' if a > 0 else '-') + names[u] in drop or ('+' if c2 > 0 else '-') + names[v] in drop: continue
                    s0, s1 = [0] * 3, [0] * 3
                    s0[ax], s1[ax] = -1, 1
                    s0[u] = s1[u] = a; s0[v] = s1[v] = c2
                    q = [vid(s0, u), vid(s0, v), vid(s1, v), vid(s1, u)]
                    if a * c2 < 0: q = q[::-1]
                    F += [(q[0], q[2], q[1]), (q[0], q[3], q[2])]
        for a in (1, -1):
            for b2 in (1, -1):
                for c2 in (1, -1):
                    s = (a, b2, c2)
                    if any(('+' if s[k] > 0 else '-') + names[k] in drop for k in range(3)): continue
                    q = [vid(s, 0), vid(s, 1), vid(s, 2)]
                    if a * b2 * c2 < 0: q = q[::-1]
                    F.append(tuple(q))
    V = np.array(V)
    F = fix_winding(V, np.array(F))
    if warp is not None: V = np.array([warp(p / h, p) for p in V])
    if R is not None: V = V @ np.asarray(R).T
    P, N, F = smooth_normals(V + np.array(c), F, crease)
    m.parts.append(dict(mat=mat, P=P, N=N, F=F, uv=None, sym=m.sym, occ=m.occ))


def fix_winding(V, F):
    c = V.mean(0)
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    bad = (n * (V[F].mean(1) - c)).sum(1) < 0
    F = F.copy(); F[bad] = F[bad][:, ::-1]
    return F


def lathe(m, mat, prof, seg, crease=0.6, c=(0, 0, 0), R=None, phase=0.0, a0=0.0, a1=None):
    """繞 x 軸轉的旋轉體。prof = [(x, r)…]，順著畫的時候外面在左手邊（x 往右、r 往上看）"""
    full = a1 is None
    a = np.linspace(a0, a0 + 2 * np.pi if full else a1, seg + 1)[: seg if full else None] + phase
    n, k = len(prof), len(a)
    P = np.array([[x, r * np.sin(t), r * np.cos(t)] for t in a for x, r in prof])
    F = []
    for i in range(seg):
        j = (i + 1) % k
        for q in range(n - 1):
            v = [i * n + q, i * n + q + 1, j * n + q + 1, j * n + q]
            if prof[q][1] > 1e-9: F.append((v[0], v[3], v[1])) if prof[q + 1][1] > 1e-9 else F.append((v[0], v[3], v[1]))
            if prof[q + 1][1] > 1e-9: F.append((v[3], v[2], v[1]))
    P = P if R is None else P @ np.asarray(R).T
    m.solid(mat, P + np.array(c), np.array(F), crease)


def tube(m, mat, path, r, seg=6, closed=False, crease=2.0):
    path = np.array(path, float); n = len(path)
    P, F = [], []
    up = np.array([0, 1.0, 0.13])
    for i in range(n):
        t = path[(i + 1) % n if closed else min(i + 1, n - 1)] - path[(i - 1) % n if closed else max(i - 1, 0)]
        t /= np.linalg.norm(t)
        u = np.cross(up, t)
        if np.linalg.norm(u) < 0.2: u = np.cross([1, 0, 0.1], t)
        u /= np.linalg.norm(u); v = np.cross(t, u)
        for k in range(seg):
            a = 2 * np.pi * k / seg
            P.append(path[i] + (u * np.cos(a) + v * np.sin(a)) * r)
    for i in range(n if closed else n - 1):
        j = (i + 1) % n
        for k in range(seg):
            q = (k + 1) % seg
            F += [(i * seg + k, i * seg + q, j * seg + q), (i * seg + k, j * seg + q, j * seg + k)]
    if not closed:
        F += [(0, k + 1, k) for k in range(1, seg - 1)] + [((n - 1) * seg, (n - 1) * seg + k, (n - 1) * seg + k + 1) for k in range(1, seg - 1)]
    m.solid(mat, P, F, crease)


def extrude(m, mat, prof, x0, x1, crease=0.6, caps=True, bulge=0.0, seg=1, warp=None):
    """側面輪廓（z, y）沿 x 拉長。輪廓順時針或逆時針都可以"""
    pr = np.array(prof, float)
    ar = np.sum(pr[:, 0] * np.roll(pr[:, 1], -1) - np.roll(pr[:, 0], -1) * pr[:, 1])
    if ar > 0: pr = pr[::-1]
    n = len(pr); xs = np.linspace(x0, x1, seg + 1)
    P = np.array([[x, y, z - bulge * ((x - (x0 + x1) / 2) / max(1e-6, (x1 - x0) / 2)) ** 2] for x in xs for z, y in pr])
    F = []
    for s in range(seg):
        for i in range(n):
            j = (i + 1) % n; a, b = s * n, (s + 1) * n
            F += [(a + i, b + j, b + i), (a + i, a + j, b + j)]
    if caps:
        from mathutils.geometry import tessellate_polygon
        from mathutils import Vector
        for t in tessellate_polygon([[Vector((q[0], q[1], 0)) for q in pr]]):
            t = list(t)
            u, v = pr[t[1]] - pr[t[0]], pr[t[2]] - pr[t[0]]; n2 = u[0] * v[1] - u[1] * v[0]
            if n2 > 0: t = t[::-1]
            F.append((t[0], t[1], t[2]))
            F.append((seg * n + t[0], seg * n + t[2], seg * n + t[1]))
    P, F = np.array(P), np.array(F)
    F = fix_ext(P, F)
    if warp is not None: P = np.array([warp(p) for p in P])
    m.solid(mat, P, F, crease)


def fix_ext(P, F):
    """封閉體：體積是負的就整個翻面"""
    a, b, c = P[F[:, 0]], P[F[:, 1]], P[F[:, 2]]
    v = (a * np.cross(b, c)).sum()
    return F[:, ::-1] if v < 0 else F


# ------------------------------------------------------------ 輪子：輪軸是 x，外側朝 +x，中心在原點
# 各款車共用：都照 WR × WT 做，遊戲裡照每款車的輪胎大小縮放
WR, WT = 0.302, 0.185
RIMS = {'five': .65, 'seven': .65, 'six': .63, 'multi': .71, 'steel': .60, 'cap': .64}      # 樣式：鋼圈佔輪胎半徑多少


def wheel(m, style, lod):
    R, tw, rr = WR, WT / 2, WR * RIMS[style]
    if lod == 2:
        n = 20
        k = R - rr
        lathe(m, 'tire', [(tw * .74, rr), (tw, rr + k * .48), (tw * .80, R)], n, 1.2)
        lathe(m, 'tread', [(tw * .80, R), (-tw * .80, R)], n, 1.2)
        lathe(m, 'tire', [(-tw * .80, R), (-tw * .6, 0)], n, 0.5)
        lathe(m, 'alloy' if style != 'steel' else 'wheelS', [(tw * .46, rr * .915), (tw * .76, rr * .955), (tw * .74, rr * 1.01)], n, 0.6)      # 鋼圈外緣
        if style not in ('steel', 'cap'):
            lathe(m, 'alloyD', [(-tw * .1, rr * .64), (tw * .46, rr * .915)], n, 0.5)                              # 往裡凹的圈
            lathe(m, 'steel', [(-tw * .02, rr * .22), (-tw * .02, rr * .72)], 11, 0.5)                            # 煞車碟
        SPOKES[style](m, rr * .945, tw)
    elif lod == 1:
        n = 14
        lathe(m, 'tread', [(tw * .80, R * .985), (-tw * .9, R * .985)], n, 1.2, phase=np.pi / 2)
        disc(m, 'texW', [(tw * .80, R * .985), (tw * .92, R * .80), (tw * .42, R * .55), (tw * .5, 0)], n, R, phase=np.pi / 2)
        lathe(m, 'dark', [(-tw * .9, R * .985), (-tw * .8, 0)], n, 0.4, phase=np.pi / 2)
    else:
        n = 8
        lathe(m, 'tread', [(tw * .85, R), (-tw * .85, R)], n, 1.2, phase=np.pi / 8)
        disc(m, 'texW', [(tw * .85, R), (tw * .85, 0)], n, R, phase=np.pi / 8)
        lathe(m, 'dark', [(-tw * .85, R), (-tw * .85, 0)], n, 0.4, phase=np.pi / 8)      # 從車頭底下看得到另一邊輪子的裡側


def disc(m, mat, prof, seg, R, phase=0.0):
    """輪子的正面：貼圖（中、遠用），圖是從近的模型拍下來的"""
    a = np.arange(seg) / seg * 2 * np.pi + phase
    n = len(prof) - 1
    P = [[x, r * np.sin(t), r * np.cos(t)] for t in a for x, r in prof[:-1]] + [[prof[-1][0], 0, 0]]
    F = []
    for i in range(seg):
        j = (i + 1) % seg
        for q in range(n - 1):
            v = [i * n + q, i * n + q + 1, j * n + q + 1, j * n + q]
            F += [(v[0], v[1], v[3]), (v[3], v[1], v[2])]
        F.append((j * n + n - 1, i * n + n - 1, seg * n))
    P = np.array(P, float); F = np.array(F)
    P2, N, F2 = Mesh._facen(P, F)
    N = N * 0.6 + np.array([0.4, 0, 0]); N /= np.linalg.norm(N, axis=1, keepdims=True)
    m.parts.append(dict(mat=mat, P=P2, N=N, F=F2, uv=('wheel', np.stack([P2[:, 2], P2[:, 1]], 1)), sym=m.sym, occ=m.occ))


def _spoke(m, mat, a, r0, r1, w0, w1, x0, x1, th=0.03, a1=None, mid=0.0, dark=None):
    """一根輪爪：正面微微隆起、兩側往後斜。a → a1：從輪心到外緣轉多少"""
    a1 = a if a1 is None else a1
    P = []
    for t in (0, 1):
        r, an, w = r0 + (r1 - r0) * t, a + (a1 - a) * t, w0 + (w1 - w0) * t
        x = x0 + (x1 - x0) * t + mid * 4 * t * (1 - t)
        for u, dx in ((-1.25, -th), (-1, -.003), (0, .002), (1, -.003), (1.25, -th)):
            y, z = r, u * w / 2
            P.append([x + dx, y * np.sin(an) + z * np.cos(an), y * np.cos(an) - z * np.sin(an)])
    F, G = [], []
    for i in range(1):
        for k in range(4):
            q = [i * 5 + k, i * 5 + k + 1, i * 5 + 6 + k, i * 5 + 5 + k]
            (G if k in (0, 3) else F).extend([(q[0], q[2], q[1]), (q[0], q[3], q[2])])
    P, F, G = np.array(P), np.array(F), np.array(G)
    n = np.cross(P[F[0][1]] - P[F[0][0]], P[F[0][2]] - P[F[0][0]])
    if n[0] < 0: F, G = F[:, ::-1], G[:, ::-1]
    m.solid(mat, P, F, 0.8); m.solid(dark or mat, P, G, 0.5)


def _hub(m, tw, r=0.032, x=None, mat='alloy'):
    x = tw * .66 if x is None else x
    lathe(m, mat, [(x + .003, 0), (x, r * 1.2), (x - .03, r * 1.5)], 8, 0.6)


def spokes_five(m, rr, tw):         # 五組雙爪：從輪心出來分岔到外緣，面是亮的、側面是深灰
    for i in range(5):
        a = np.pi / 2 + i * 2 * np.pi / 5
        for sg in (1, -1):
            _spoke(m, 'alloy', a + sg * .17, .034, rr, .034, .031, tw * .60, tw * .62, .030, a1=a + sg * .30, mid=.004, dark='alloyD')
    _hub(m, tw)


def spokes_seven(m, rr, tw):        # 七根寬爪，往外緣張開、略帶斜度
    for i in range(7):
        a = np.pi / 2 + i * 2 * np.pi / 7
        _spoke(m, 'alloy', a, .034, rr, .026, .062, tw * .58, tw * .66, .034, a1=a + .12, dark='alloyD')
    _hub(m, tw, .034)


def spokes_six(m, rr, tw):          # 六根粗爪（皮卡、休旅）
    for i in range(6):
        a = np.pi / 2 + i * 2 * np.pi / 6
        _spoke(m, 'alloy', a, .034, rr, .040, .056, tw * .64, tw * .66, .034, dark='alloyD')
    _hub(m, tw, .040, tw * .74)


def spokes_multi(m, rr, tw):        # 十組細爪，大鋼圈
    for i in range(10):
        a = np.pi / 2 + i * 2 * np.pi / 10
        _spoke(m, 'alloy', a, .034, rr, .016, .024, tw * .52, tw * .70, .030, a1=a + .07, dark='alloyD')
    _hub(m, tw, .030, tw * .60)


def spokes_steel(m, rr, tw):        # 鐵輪圈：壓出來的盤子、一圈橢圓孔、中間黑色小蓋
    lathe(m, 'wheelS', [(tw * .50, 0), (tw * .50, rr * .34), (tw * .24, rr * .46), (tw * .30, rr * .74), (tw * .02, rr * .90), (tw * .46, rr * .985)], 20, 0.7)
    for i in range(8):
        a = np.pi / 2 + (i + .5) * 2 * np.pi / 8
        P = []
        for t in np.arange(8) / 8 * 2 * np.pi:
            r, an = rr * (.665 + .075 * np.cos(t)), a + .17 * np.sin(t)
            P.append([np.interp(r / rr, [.46, .74, .9], [tw * .24, tw * .30, tw * .02]) + .0015, r * np.sin(an), r * np.cos(an)])
        P = np.array(P); F = np.array([[0, k, k + 1] for k in range(1, 7)])
        if np.cross(P[2] - P[0], P[4] - P[0])[0] < 0: F = F[:, ::-1]
        m.add('gap', P, np.tile([1.0, 0, 0], (8, 1)), F)
    lathe(m, 'black', [(tw * .66, 0), (tw * .62, rr * .17), (tw * .50, rr * .20)], 10, 0.6)


def spokes_cap(m, rr, tw):          # 塑膠輪圈蓋：微微鼓起的盤子、一圈斜斜的長孔
    lathe(m, 'alloy', [(tw * .74, 0), (tw * .72, rr * .30), (tw * .60, rr * .66), (tw * .62, rr * .99)], 20, 0.9)
    for i in range(9):
        a = np.pi / 2 + (i + .5) * 2 * np.pi / 9
        P = []
        for r, da in ((.44, -.10), (.44, .04), (.60, .16), (.84, .27), (.88, .16), (.84, .02), (.60, -.06)):
            P.append([np.interp(r, [.30, .66, .99], [tw * .72, tw * .60, tw * .62]) + .0025, rr * r * np.sin(a + da), rr * r * np.cos(a + da)])
        P = np.array(P); F = np.array([[0, k, k + 1] for k in range(1, 6)])
        if np.cross(P[2] - P[0], P[4] - P[0])[0] < 0: F = F[:, ::-1]
        m.add('gap', P, np.tile([1.0, 0, 0], (7, 1)), F)


SPOKES = {'five': spokes_five, 'seven': spokes_seven, 'six': spokes_six, 'multi': spokes_multi, 'steel': spokes_steel, 'cap': spokes_cap}


# ------------------------------------------------------------ 車內
def steer_wheel(m, r=0.175):
    """方向盤：中心在原點，盤面朝 +z（遊戲裡再轉到駕駛那一側）。面朝駕駛的那一側是 −z"""
    n = 16
    tube(m, 'cabin', [[r * np.cos(t), r * np.sin(t), 0] for t in np.arange(n) / n * 2 * np.pi], 0.0165, 5, True)
    box(m, 'cabin', (0, -.012, .012), (.135, .115, .045), .018)
    for sg in (1, -1):
        box(m, 'satin', (sg * .108, .004, .012), (.105, .034, .016))
    box(m, 'satin', (0, -.112, .012), (.036, .11, .016))


SEAT_W, BENCH_W = .47, 1.26       # 共用的座椅照這個寬度做，每款車只記位置和寬度


def seat(m, x=0, hy=0, z=0, mat='seat', w=SEAT_W):
    """前座：坐墊、椅背、頭枕。原點 = 駕駛的骨盆"""
    def cush(u, p):
        q = p.copy(); q[1] += .02 * abs(u[0]) ** 3 * (u[1] > 0) + .03 * u[2] * (u[1] > 0); return q
    box(m, mat, (x, hy - .155, z + .12), (w, .15, .54), .05, warp=cush, R=rot(-.05), drop=('-y',))
    def back(u, p):
        q = p.copy(); q[0] *= 1 - .16 * max(u[1], 0); q[2] += .035 * abs(u[0]) ** 3 * (u[2] > 0); return q
    box(m, mat, (x, hy + .20, z - .225), (w, .60, .13), .05, warp=back, R=rot(-.20))
    box(m, mat, (x, hy + .585, z - .315), (.25, .17, .09), .035, R=rot(-.15))


def bench(m, hy=0, z=0, w=BENCH_W, mat='seat'):
    """後座（左半邊，sym 要開著）"""
    box(m, mat, (w / 4, hy - .14, z + .16), (w / 2, .16, .50), .04, drop=('-x', '-y', '-z'))
    box(m, mat, (w / 4, hy + .18, z - .17), (w / 2, .56, .14), .045, R=rot(-.30), drop=('-x', '-y'))
    box(m, mat, (w * .27, hy + .49, z - .275), (.25, .14, .08), 0, R=rot(-.2), drop=('-y',))
