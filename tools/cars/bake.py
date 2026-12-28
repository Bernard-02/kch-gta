"""環境光遮蔽（寫進每個頂點）和小圖集（車燈、水箱罩、輪子的正面：從近的模型直接拍下來給中、遠的用；車牌）"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from parts import MATS, GLASS, WR, WT

SIZE, CELL = 1024, 256          # 一款車一格 256×256，裡面再分四塊；最下面一排是車牌
PLATE = dict(n=16, cols=4, y=768, w=256, h=64, size=SIZE)


def fit(s):        # 共用的輪子 → 這款車的大小
    return np.array([s['tireW'] / WT, s['R'] / WR, s['R'] / WR])


def world_tris(res, lod=2, glass=False, small=True):
    """整台車（左右兩半＋四個輪子）的三角形，和每一面的材質"""
    s = res['spec']; V, F, M, A, k = [], [], [], [], 0
    def put(P, f, mat, ao):
        nonlocal k
        V.append(P); F.append(f + k); M.extend([mat] * len(f)); A.append(ao[f].mean(1) if ao is not None else np.ones(len(f))); k += len(P)
    L = res['lods'][lod]
    for p in L['body'].parts:
        if p['mat'] in GLASS and not glass or not small and not p.get('occ', True): continue
        put(p['P'], p['F'], p['mat'], p.get('ao'))
        if p['sym']: put(p['P'] * [-1, 1, 1], p['F'][:, ::-1], p['mat'], p.get('ao'))
    for ax in (s['axF'], s['axR']):
        for sg in (1, -1):
            for p in L['wheel'].parts:
                put(p['P'] * fit(s) * [sg, 1, 1] + [sg * (s['track'] - s['tireW'] / 2), s['R'], ax], p['F'] if sg > 0 else p['F'][:, ::-1], p['mat'], p.get('ao'))
    return np.vstack(V), np.vstack(F), M, np.concatenate(A)


def tree(V, F):
    return BVHTree.FromPolygons([Vector(v) for v in V], [tuple(f) for f in F.tolist()], all_triangles=True)


def hemi(n):
    i = np.arange(n) + .5
    r, a = np.sqrt(i / n), np.pi * (1 + 5 ** .5) * i
    return np.stack([r * np.cos(a), r * np.sin(a), np.sqrt(1 - r * r)], 1)


def ao_of(bvh, P, N, dirs, reach, start, ground=True):
    out = np.empty(len(P))
    for i, (p, n) in enumerate(zip(P, N)):
        u = np.cross(n, [0, 1, 0] if abs(n[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u); v = np.cross(n, u)
        D = dirs[:, :1] * u + dirs[:, 1:2] * v + dirs[:, 2:] * n
        o = Vector(p + n * start)
        s = 0.0
        for d in D.tolist():
            h = bvh.ray_cast(o, d, reach)
            if h[3] is not None: s += (1 - h[3] / reach) ** .6
            elif ground and d[1] < -.02:            # 往下打到地面：地面會反光回來，只算一部分
                t = o[1] / -d[1]
                s += .42 / (1 + t * t * .35)
        out[i] = 1 - s / len(D)
    return np.clip(out, 0, 1)


def pull(p):
    """取樣的點往旁邊的面中間挪一點：很多零件的邊剛好插在別的零件裡，直接在頂點上算會全黑"""
    P, F = p['P'], p['F']; c = P[F].mean(1)
    if p.get('skin'): return P          # 車殼是凸的，往裡挪會跑到殼的下面去
    s, n = np.zeros_like(P), np.zeros(len(P))
    for j in range(3): np.add.at(s, F[:, j], c); np.add.at(n, F[:, j], 1)
    d = (s / np.maximum(n, 1)[:, None] - P) * .4
    return P + d * np.minimum(1, .02 / np.maximum(np.linalg.norm(d, axis=1), 1e-9))[:, None]


def occlusion(res, rays):
    V, F, M, _ = world_tris(res, small=False)
    bvh = tree(V, F)
    dirs = hemi(rays)
    for lod, L in res['lods'].items():
        for p in L['body'].parts:
            inside = p['mat'] in ('cabin', 'cabin2', 'lining', 'seat', 'seat2', 'screen')
            a = ao_of(bvh, pull(p), p['N'], dirs, .55 if inside else .8, .004 if lod == 2 else .02)
            if inside: a = .30 + .70 * a
            p['ao'] = np.maximum(shade(a), p['aomin'])


def alone(parts, rays, reach=.25, k=1.0):
    """共用零件的陰影：只算自己擋自己"""
    v, f, n = [], [], 0
    for p in parts:
        for sx in ((1, -1) if p['sym'] else (1,)):
            v.append(p['P'] * [sx, 1, 1]); f.append(p['F'][:, ::sx] + n); n += len(p['P'])
    wb, dirs = tree(np.vstack(v), np.vstack(f)), hemi(rays)
    for p in parts: p['ao'] = shade(ao_of(wb, pull(p), p['N'], dirs, reach, .003, False)) * k


def shade(a):
    return np.clip(.10 + .90 * np.clip(a * 1.06, 0, 1) ** 1.15, 0, 1)


# ------------------------------------------------------------ 圖集
def rgb(h): return np.array([(h >> 16 & 255), (h >> 8 & 255), h & 255]) / 255.0
def lin(c): return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def srgb(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, c * 12.92, 1.055 * c ** (1 / 2.4) - .055)


def to_atlas(uv, tiles):
    name, C = uv
    x0, y0, w, h, a0, b0, a1, b1 = tiles[name]
    u, v = (C[:, 0] - a0) / (a1 - a0), (C[:, 1] - b0) / (b1 - b0)
    if name == 'plate': u, v = C[:, 0], 1 - C[:, 1]
    return np.stack([(x0 + np.clip(u, 0, 1) * w) / SIZE, (y0 + (1 - np.clip(v, 0, 1)) * h) / SIZE], 1)


class Atlas:
    def __init__(self, keep):
        self.keep = keep
        self.im = Image.open(keep).convert('RGB') if os.path.exists(keep) else Image.new('RGB', (SIZE, SIZE), (128, 128, 128))
        if self.im.size != (SIZE, SIZE): self.im = Image.new('RGB', (SIZE, SIZE), (128, 128, 128))
        self.a = np.array(self.im)
        self.a[SIZE - 8:, SIZE - 8:] = 255

    def car(self, k, res, regions):
        """regions：[(第幾段車身, 中間那段細緻度的每一塊)…]。一格裡四塊：front、lampF、lampR，右上角那塊放共用的輪子"""
        cx, cy = (k % 4) * CELL, (k // 4) * CELL
        V, F, M, A = world_tris(res, 2, True)
        bvh = tree(V, F)
        box = {}
        for b, l in enumerate(regions):
            for r in l:
                if not r.get('tile'): continue
                p = np.array([q[:2] for q in r['poly']])
                a, c = p.min(0), p.max(0); a[0] = max(a[0], 0)
                o = box.get(r['tile'])
                box[r['tile']] = (b, r['tileView'], np.minimum(o[2], a) if o else a, np.maximum(o[3], c) if o else c)
        tiles = {}
        slot = {'front': (0, 0), 'lampF': (0, 1), 'lampR': (1, 1)}
        half = CELL // 2
        for name, (b, view, a, c) in box.items():
            B = res['bodies'][b]
            i, j = slot[name]
            x0, y0, w, h = cx + i * half + 3, cy + j * half + 3, half - 6, half - 6
            tiles[name] = (x0, y0, w, h, a[0], a[1], c[0], c[1])
            u = a[0] + (np.arange(half) - 2.5) / w * (c[0] - a[0]); v = c[1] - (np.arange(half) - 2.5) / h * (c[1] - a[1])
            G = np.array([(p, q) for q in v for p in u])
            P = B.view(view, G); bad = np.isnan(P[:, 0]); P[bad] = 0
            N = B.normal(P)
            if view in ('front', 'rear'): N = np.tile([0, 0, 1.0 if view == 'front' else -1.0], (len(P), 1))
            self._shoot(bvh, M, A, P + N * .02, -N, bad, cx + i * half, cy + j * half, half)
        tiles['plate'] = (0, PLATE['y'], PLATE['w'], PLATE['h'], 0, 0, 1, 1)
        return tiles

    def wheel(self, k, parts):
        """輪子：從外面正對著拍，放在第 k 格的右上角"""
        half = CELL // 2; px, py = (k % 4) * CELL + half, (k // 4) * CELL
        r = WR * 1.02
        g = (np.arange(half) + .5) / half * 2 - 1
        G = np.array([(p * r, -q * r) for q in g for p in g])
        v, f, mm, aa, n = [], [], [], [], 0
        for p in parts:
            v.append(p['P']); f.append(p['F'] + n); n += len(p['P']); mm += [p['mat']] * len(p['F']); aa.append(p['ao'][p['F']].mean(1))
        O = np.stack([np.full(len(G), .5), G[:, 1], G[:, 0]], 1)
        self._shoot(tree(np.vstack(v), np.vstack(f)), mm, np.concatenate(aa), O, np.tile([-1.0, 0, 0], (len(G), 1)), np.zeros(len(G), bool), px, py, half)
        return dict(wheel=(px, py, half, half, -r, -r, r, r))

    def _shoot(self, bvh, M, A, O, D, bad, px, py, n):
        img = np.zeros((n * n, 3)); ok = ~bad
        for i in np.flatnonzero(ok):
            o, d = Vector(O[i]), Vector(D[i]); left, col = 1.0, np.zeros(3)
            for _ in range(4):
                h, nn, f, t = bvh.ray_cast(o, d, 1.2)
                if f is None: col += left * .01; break
                mat = M[f]; c, ro, me, em = MATS[mat]
                c = lin(rgb(c)) if mat not in ('paint', 'canvas') else np.full(3, .4)
                al = GLASS.get(mat, 1)
                up = nn[1] if nn.dot(d) < 0 else -nn[1]
                k = (.30 + .70 * A[f]) * (.80 + .20 * abs(nn.dot(d)))
                if me > .5: k *= .62 + .55 * (up * .5 + .5) + .25 * max(0, up)     # 金屬：上半映天空、下半映地面
                col += left * al * (c * k + c * em)
                left *= 1 - al
                if left < .02: break
                o = h + d * 1e-4
            img[i] = col
        img = img.reshape(n, n, 3); m = ok.reshape(n, n)
        self.a[py:py + n, px:px + n] = (srgb(img) * 255).round().astype(np.uint8)

    def plates(self):
        """砂拉越車牌：Q 開頭，黑底白字。號碼是亂編的"""
        rng = np.random.default_rng(20261228)
        im = Image.fromarray(self.a); g = ImageDraw.Draw(im)
        font = '/usr/share/fonts/truetype/liberation/LiberationSansNarrow-Bold.ttf'
        L = 'ABCDEFGHJKLMNPQRSTUVWXY'
        for k in range(PLATE['n']):
            x, y = (k % 4) * PLATE['w'], PLATE['y'] + (k // 4) * PLATE['h']
            d = 'AAAAKKKSMB'[rng.integers(10)]
            num = int(rng.integers(10, 9999)); suf = L[rng.integers(len(L))] if rng.random() < .55 else ''
            t = f"Q{d}{L[rng.integers(len(L))]} {num}" if not suf else f"Q{d}{L[rng.integers(len(L))]} {num} {suf}"
            g.rectangle([x, y, x + PLATE['w'] - 1, y + PLATE['h'] - 1], fill=(12, 12, 13))
            sz = 54
            while True:
                f = ImageFont.truetype(font, sz); w = f.getlength(t)
                if w < PLATE['w'] - 26: break
                sz -= 2
            g.text((x + PLATE['w'] / 2, y + PLATE['h'] / 2), t, font=f, fill=(238, 238, 234), anchor='mm')
        self.a = np.array(im)
        self.a[SIZE - 8:, SIZE - 8:] = 255

    def save(self, path):
        im = Image.fromarray(self.a); im.save(self.keep); im.save(path, quality=90, subsampling=0)
