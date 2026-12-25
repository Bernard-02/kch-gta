#!/usr/bin/env python3
"""樹的貼圖與打包（離線執行，遊戲不會載入這支）。

  node tools/bake_trees.mjs <工作資料夾>     # 先長出幾何（ez-tree，見該檔說明）
  python3 -I tools/bake_trees.py <工作資料夾> <ez-tree 套件資料夾>

輸出 js/data/tree*：
  tree_leaves.jpg / tree_leaves_a.png   葉叢、棕櫚葉、樹皮的圖集（顏色 / 遮罩：透明度與樹皮凹凸）
  tree_far.jpg / tree_far_a.png         遠景看板（每種樹 4 個角度，由近景模型算出來）
  trees.json / trees_mesh.json          幾何
葉子全部是這支程式畫的；樹皮用 Poly Haven 的 bark_willow_02、bark_brown_02（CC0，經 ez-tree 附帶）。
"""
import sys, os, json, math, base64
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'js', 'data')
WORK, EZ = sys.argv[1], sys.argv[2]
AW, AH = 2048, 1024
SS = 3  # 畫葉子時的超取樣倍數

# 圖集分格（像素）：跟 bake_trees.mjs 的 TILES 一致
TILES = json.load(open(os.path.join(WORK, 'raw.json')))['tiles']


# ------------------------------------------------------------ 畫葉子
class Canvas:
    def __init__(self, w, h, base):
        self.w, self.h = w * SS, h * SS
        self.rgb = Image.new('RGB', (self.w, self.h), base)
        self.a = Image.new('L', (self.w, self.h), 0)

    def under(self, polys, blur, k, off=(0, 0)):
        """在已經畫好的東西上壓一層柔和的影子，新的葉子才會浮起來"""
        m = Image.new('L', (self.w // 4, self.h // 4), 0)
        d = ImageDraw.Draw(m)
        for p in polys:
            d.polygon([((x + off[0]) * SS / 4, (y + off[1]) * SS / 4) for x, y in p], fill=int(255 * k))
        m = m.filter(ImageFilter.GaussianBlur(blur * SS / 4)).resize((self.w, self.h), Image.BILINEAR)
        self.rgb.paste(Image.new('RGB', (self.w, self.h), (18, 26, 10)), (0, 0), m)

    def poly(self, p, col):
        q = [(x * SS, y * SS) for x, y in p]
        ImageDraw.Draw(self.rgb).polygon(q, fill=tuple(int(max(0, min(255, c))) for c in col))
        ImageDraw.Draw(self.a).polygon(q, fill=255)

    def line(self, p, col, w):
        q = [(x * SS, y * SS) for x, y in p]
        ww = max(1, int(round(w * SS)))
        ImageDraw.Draw(self.rgb).line(q, fill=tuple(int(max(0, min(255, c))) for c in col), width=ww, joint='curve')
        ImageDraw.Draw(self.a).line(q, fill=255, width=ww, joint='curve')

    def veins(self, p, col, w):
        ImageDraw.Draw(self.rgb).line([(x * SS, y * SS) for x, y in p], fill=tuple(int(max(0, min(255, c))) for c in col), width=max(1, int(round(w * SS))))

    def done(self):
        w, h = self.w // SS, self.h // SS
        a = np.asarray(self.a.resize((w, h), Image.BOX), np.float32) / 255
        rgb = np.asarray(self.rgb, np.float32)
        m = np.asarray(self.a, np.float32)[..., None] / 255
        num = (rgb * m).reshape(h, SS, w, SS, 3).sum((1, 3))
        den = m.reshape(h, SS, w, SS, 1).sum((1, 3))
        return np.where(den > 0, num / np.maximum(den, 1e-3), 0), a


def leaf_shape(L, W, kind):
    """半邊輪廓：t 0→1，回傳寬度比例"""
    t = np.linspace(0, 1, 11)
    if kind == 'oblong':   # 雨樹小葉：歪歪的橢圓
        w = np.sin(np.pi * t) ** 0.55
    elif kind == 'ovate':  # 青龍木：卵形、尖頭
        w = np.sin(np.pi * t ** 0.72) ** 0.85 * (1 - 0.12 * t)
    else:
        w = np.sin(np.pi * t ** 0.5)
    return t * L, w * W / 2


def leaflet(cv, x, y, ang, L, W, col, kind, rng, veins=True):
    t, w = leaf_shape(L, W, kind)
    bend = rng.uniform(-0.18, 0.18)
    c, s = math.cos(ang), math.sin(ang)
    def P(u, v):
        v = v + bend * L * (u / L) ** 2
        return (x + u * c - v * s, y + u * s + v * c)
    up = [P(a, b) for a, b in zip(t, w)]
    dn = [P(a, -b) for a, b in zip(t, w)]
    mid = [P(a, 0) for a in t]
    col = np.array(col, float)
    lit = rng.uniform(1.04, 1.2)
    cv.poly(up + mid[::-1], col * lit)
    cv.poly(dn + mid[::-1], col * (2 - lit) * 0.92)
    if veins and L > 26:
        for f in (0.25, 0.4, 0.55, 0.7):
            i = f * L
            ww = np.interp(i, t, w) * 0.85
            for sg in (1, -1):
                cv.veins([P(i, 0), P(i + ww * 0.7, sg * ww)], col * 0.82, 0.5)
    if L > 14:
        cv.veins(mid, col * 1.28 + 10, 0.8 if L > 26 else 0.5)
    return up + dn[::-1]


def green(rng, dark=1.0, warm=0.0):
    """熱帶的綠：深、偏黃，少數嫩葉"""
    base = np.array([62, 96, 26], float)
    r = rng.random()
    if r < 0.14:
        base = np.array([104, 132, 34], float)
    elif r < 0.4:
        base = np.array([74, 112, 30], float)
    base = base * rng.uniform(0.86, 1.14) * dark
    base[0] *= 1 + warm
    return base


def curve(x, y, ang, L, bend, n=14):
    pts = [(x, y, ang)]
    for _ in range(n):
        ang += bend / n
        x += math.cos(ang) * L / n
        y += math.sin(ang) * L / n
        pts.append((x, y, ang))
    return pts


def spray(size, seed, kind):
    """一叢葉子：一根小枝（從下緣中央往上），兩側長出羽狀複葉，後面的先畫、暗一點"""
    rng = np.random.default_rng(seed)
    cv = Canvas(size, size, (50, 72, 24))
    S = size / 512
    main = curve(size / 2 + rng.uniform(-14, 14) * S, size - 2, -math.pi / 2 + rng.uniform(-0.1, 0.1), (345 if kind == 'rain' else 372) * S, rng.uniform(-0.35, 0.35), 24)
    inside = lambda x, y, m=7: m < x < size - m and m < y < size
    jobs = []
    if kind == 'rain':
        nb = 8
        for i in range(nb):
            f = 0.10 + 0.9 * i / (nb - 1)
            for sd in ((1, -1) if i < nb - 1 else (0,)):
                jobs.append((f + rng.uniform(-0.03, 0.03), sd))
    else:
        nb = 9
        for i in range(nb):
            f = 0.12 + 0.88 * i / (nb - 1)
            for sd in ((1, -1) if i < nb - 1 else (0,)):
                jobs.append((f + rng.uniform(-0.04, 0.04), sd))
    order = list(range(len(jobs)))
    rng.shuffle(order)
    bark = (74, 68, 40)
    cv.line([(p[0], p[1]) for p in main], bark, 3.6 * S)
    for rank, j in enumerate(order):
        f, sd = jobs[j]
        k = min(len(main) - 1, max(0, int(f * (len(main) - 1))))
        x, y, a = main[k]
        depth = 0.62 + 0.38 * rank / len(order)
        spread = math.sin(math.pi * min(1, 0.22 + f * 0.75)) ** 0.7
        if kind == 'rain':
            # 二回羽狀複葉：葉軸上再分小羽片，小羽片上才是小葉
            rL = (165 + 105 * spread) * S * rng.uniform(0.85, 1.1)
            ra = a + sd * rng.uniform(0.75, 1.15) + (rng.uniform(-0.2, 0.2) if sd == 0 else 0)
            rach = curve(x, y, ra, rL, -sd * rng.uniform(0.1, 0.5) + rng.uniform(-0.15, 0.15), 16)
            polys, lf = [], []
            npin = 4
            for q in range(npin):
                g = 0.3 + 0.7 * q / (npin - 1)
                bx, by, ba = rach[int(g * 16)]
                for s2 in (1, -1):
                    pl = (56 + 26 * g) * S * rng.uniform(0.85, 1.12)
                    pin = curve(bx, by, ba + s2 * rng.uniform(0.7, 0.95) * (1.1 - 0.35 * g), pl, -s2 * 0.35, 12)
                    nl = 6
                    for m in range(nl):
                        h = 0.2 + 0.8 * m / (nl - 1)
                        lx, ly, la = pin[int(h * 12)]
                        for s3 in (1, -1):
                            lf.append((lx, ly, la + s3 * rng.uniform(0.75, 1.0) * (1.05 - 0.45 * h), (14 + 6 * h) * S * rng.uniform(0.9, 1.15), 8.5 * S * rng.uniform(0.9, 1.15)))
                    lf.append(('l', [(p[0], p[1]) for p in pin]))
            tone = green(rng, depth)
            sh = []
            for it in lf:
                if it[0] == 'l':
                    continue
                c, s = math.cos(it[2]), math.sin(it[2])
                sh.append([(it[0], it[1]), (it[0] + c * it[3], it[1] + s * it[3]), (it[0] + c * it[3] * .5 - s * it[4] * .5, it[1] + s * it[3] * .5 + c * it[4] * .5)])
            cv.under(sh, 5 * S, 0.6, (3 * S, 6 * S))
            cv.line([(p[0], p[1]) for p in rach if inside(p[0], p[1], 14)], tone * 0.8, 2 * S)
            for it in lf:
                if it[0] == 'l':
                    cv.line([q for q in it[1] if inside(*q, 16)] or it[1][:2], tone * 0.85, 1.1 * S)
                else:
                    if inside(it[0] + math.cos(it[2]) * it[3], it[1] + math.sin(it[2]) * it[3]) and inside(it[0], it[1], 14):
                        leaflet(cv, it[0], it[1], it[2], it[3], it[4], tone * rng.uniform(0.82, 1.2), 'oblong', rng, False)
        else:
            rL = (135 + 95 * spread) * S * rng.uniform(0.85, 1.1)
            ra = a + sd * rng.uniform(0.65, 1.15) + (rng.uniform(-0.2, 0.2) if sd == 0 else 0)
            rach = curve(x, y, ra, rL, -sd * rng.uniform(-0.1, 0.6), 16)
            lf = []
            nl = 4
            for m in range(nl):
                h = 0.3 + 0.66 * m / (nl - 1)
                for s3 in (1, -1):
                    lx, ly, la = rach[min(16, int((h + (0.07 if s3 > 0 else 0)) * 16))]
                    lf.append((lx, ly, la + s3 * rng.uniform(0.75, 1.15), rng.uniform(54, 72) * S, rng.uniform(27, 34) * S))
            lx, ly, la = rach[-1]
            lf.append((lx, ly, la, 74 * S, 36 * S))
            tone = green(rng, depth * 1.05, 0.04)
            sh = []
            for lx, ly, la, L, W in lf:
                c, s = math.cos(la), math.sin(la)
                sh.append([(lx, ly), (lx + c * L * .5 - s * W * .5, ly + s * L * .5 + c * W * .5), (lx + c * L, ly + s * L), (lx + c * L * .5 + s * W * .5, ly + s * L * .5 - c * W * .5)])
            cv.under(sh, 7 * S, 0.62, (4 * S, 8 * S))
            cv.line([(p[0], p[1]) for p in rach if inside(p[0], p[1], 16)], tone * 0.8, 2.2 * S)
            for lx, ly, la, L, W in lf:
                if inside(lx + math.cos(la) * L, ly + math.sin(la) * L) and inside(lx, ly, 16):
                    leaflet(cv, lx, ly, la, L, W, tone * rng.uniform(0.84, 1.18), 'ovate', rng)
    return cv.done()


def frond(w, h, seed, dry=False, thin=1.0):
    """棕櫚葉的半邊：上緣是中肋，小葉往下、往葉尖斜出去（另一半用鏡射）"""
    rng = np.random.default_rng(seed)
    cv = Canvas(w, h, (70, 92, 30) if not dry else (120, 92, 54))
    n = int(66 / thin)
    items = []
    for i in range(n):
        f = i / (n - 1)
        x0 = w * (0.10 + 0.87 * f)
        L = h * 0.99 * (0.42 + 0.60 * math.sin(math.pi * min(1, 0.16 + f * 0.8)) ** 0.8) * rng.uniform(0.88, 1.02)
        L *= 1 - 0.55 * max(0, (f - 0.82) / 0.18)
        ang = math.radians(78 - 48 * f ** 1.6 + rng.uniform(-7, 7))
        items.append((x0, L / max(0.35, math.sin(ang)) if math.sin(ang) > .72 else L * 1.2, ang, f))
    order = np.arange(n)
    rng.shuffle(order)
    for r, i in enumerate(order):
        x0, L, ang, f = items[i]
        if dry and rng.random() < 0.3:
            continue
        dep = 0.66 + 0.34 * r / n
        if dry:
            col = np.array([148, 112, 66]) * rng.uniform(0.6, 1.1) * dep
        else:
            col = np.array([70, 100, 32]) * rng.uniform(0.84, 1.18) * dep
            if rng.random() < 0.12:
                col = col * np.array([1.3, 1.12, 0.9])
        W = h * 0.066 * thin ** 0.5 * rng.uniform(0.85, 1.15) * (1 - 0.35 * f)
        c = curve(x0, h * 0.02, ang, L, rng.uniform(-0.12, 0.28) if not dry else rng.uniform(-0.6, 0.6), 9)
        up, dn = [], []
        for k, (x, y, a) in enumerate(c):
            t = k / 9
            ww = W / 2 * (min(1, t * 6 + 0.45) * (1 - t ** 2.6) + 0.02)
            up.append((x - math.sin(a) * ww, y + math.cos(a) * ww))
            dn.append((x + math.sin(a) * ww, y - math.cos(a) * ww))
        mid = [(p[0], p[1]) for p in c]
        cv.poly(up + mid[::-1], col * 1.12)
        cv.poly(dn + mid[::-1], col * 0.84)
        cv.veins(mid, col * 1.3 + 6, 0.6)
    rib = np.array([128, 122, 58] if not dry else [150, 118, 76], float)
    for k in range(40):
        x0, x1 = w * k / 40, w * (k + 1.2) / 40
        th = h * (0.075 * (1 - k / 44) + 0.008)
        cv.poly([(x0, 0), (x1, 0), (x1, th), (x0, th)], rib * (1 - 0.25 * k / 40))
        cv.poly([(x0, th * .62), (x1, th * .62), (x1, th), (x0, th)], rib * 0.68)
    return cv.done()


def dilate(rgb, a, n=24):
    """把葉子的顏色往透明的地方推開，縮小時邊緣才不會發黑或發白"""
    m = a > 0.3
    if not m.any():
        return rgb
    idx = ndi.distance_transform_edt(~m, return_distances=False, return_indices=True)
    out = rgb[idx[0], idx[1]]
    mean = rgb[m].mean(0)
    d = ndi.distance_transform_edt(~m)[..., None]
    k = np.clip(d / n, 0, 1)
    bl = np.stack([ndi.gaussian_filter(out[..., i], 3) for i in range(3)], -1)
    out = np.where(m[..., None], rgb, bl * (1 - k) + mean * k)
    return out


def bark(name, w, h, tint, sat, gain, crop=1.0):
    p = f'{EZ}/src/lib/assets/bark/{name}'
    im = Image.open(p + '_color_1k.jpg').convert('RGB')
    ao = Image.open(p + '_ao_1k.jpg').convert('L')
    n = int(1024 * crop)
    im = im.crop((0, 0, n, 1024)).resize((w, h), Image.LANCZOS)
    ao = ao.crop((0, 0, n, 1024)).resize((w, h), Image.LANCZOS)
    c = np.asarray(im, np.float32) / 255
    g = c.mean(-1, keepdims=True)
    lo = np.stack([ndi.gaussian_filter(g[..., 0], 30, mode='wrap')], -1)
    c = c / (0.35 * lo / lo.mean() + 0.65)                      # 拿掉大片明暗，免得一圈一圈重複
    g = c.mean(-1, keepdims=True)
    c = (g + (c - g) * sat) * np.array(tint) * gain
    aoa = np.asarray(ao, np.float32)[..., None] / 255
    c = c * (0.45 + 0.55 * aoa)
    hgt = np.clip((g[..., 0] - ndi.gaussian_filter(g[..., 0], 14, mode='wrap')) * 2.2 + 0.5, 0, 1) * (0.5 + 0.5 * aoa[..., 0])
    return np.clip(c, 0, 1) * 255, hgt


def tile_x(a, m):
    """左右接起來：右邊 m 像素淡入左邊的內容"""
    w = a.shape[1]
    out = a[:, :w - m].copy()
    k = np.linspace(0, 1, m)
    k = k[None, :, None] if a.ndim == 3 else k[None, :]
    out[:, :m] = a[:, w - m:] * (1 - k) + a[:, :m] * k
    return out


def palm_bark(w, h, seed):
    """椰子樹幹：灰褐色，一圈圈葉痕，加上縱向裂紋"""
    rng = np.random.default_rng(seed)
    src, hs = bark('willow', w + 24, h, (1.0, 0.97, 0.9), 0.5, 0.92, 0.6)
    src, hs = tile_x(src, 24), tile_x(hs, 24)
    y = np.arange(h)[:, None] / h
    wob = ndi.gaussian_filter1d(rng.normal(size=w), 14, mode='wrap')
    wob = wob / np.abs(wob).max() * 0.012
    rings = 9
    ph = ((y + wob[None, :]) * rings) % 1
    groove = np.exp(-((ph - 0.5) / 0.055) ** 2)
    lip = np.exp(-((ph - 0.62) / 0.06) ** 2)
    fr = np.repeat(rng.uniform(0.86, 1.1, rings + 1), 1)
    seg = fr[np.floor((y + wob[None, :]) * rings).astype(int) % rings]
    c = src * (1 - 0.55 * groove + 0.2 * lip)[..., None] * seg[..., None]
    ht = np.clip(hs * 0.45 + 0.35 - 0.45 * groove + 0.3 * lip, 0, 1)
    return np.clip(c, 0, 255), ht


# ------------------------------------------------------------ 圖集
def build_atlas():
    rgb = np.zeros((AH, AW, 3), np.float32)
    al = np.zeros((AH, AW), np.float32)
    def put(name, c, a, dil=True):
        x, y, w, h = TILES[name]
        if dil:
            c = dilate(c, a)
        rgb[y:y + h, x:x + w] = c
        al[y:y + h, x:x + w] = a
    for i, (n, k) in enumerate((('rainA', 'rain'), ('rainB', 'rain'), ('leafA', 'leaf'), ('leafB', 'leaf'))):
        x, y, w, h = TILES[n]
        c, a = spray(w, 100 + i * 7, k)
        # 四邊留一點空，縮小時才不會滲到隔壁
        a[:3] = 0; a[:, :3] = 0; a[:, -3:] = 0
        print(n, 'coverage', round(float((a > 0.5).mean()), 2))
        put(n, c, a)
    for n, dry, thin, sd in (('frondA', False, 1.0, 5), ('frondB', False, 0.8, 9), ('frondDry', True, 1.0, 13)):
        x, y, w, h = TILES[n]
        c, a = frond(w, h, sd, dry, thin)
        a[-3:] = 0; a[:, -3:] = 0
        print(n, 'coverage', round(float((a > 0.5).mean()), 2))
        put(n, c, a)
    x, y, w, h = TILES['barkRain']
    c, hh = bark('willow', w + 40, h, (0.96, 0.9, 0.82), 0.75, 1.0); put('barkRain', tile_x(c, 40), tile_x(hh, 40), False)
    x, y, w, h = TILES['barkSmall']
    c, hh = bark('oak', w + 40, h, (1.12, 1.08, 1.0), 0.45, 1.2, 0.8); put('barkSmall', tile_x(c, 40), tile_x(hh, 40), False)
    x, y, w, h = TILES['barkPalm']
    c, hh = palm_bark(w, h, 3); put('barkPalm', c, hh, False)
    # 椰子（半熟的黃綠色）、樹穴的泥土
    x, y, w, h = TILES['nut']
    yy, xx = np.mgrid[0:h, 0:w] / np.array([h, w]).reshape(2, 1, 1)
    rng = np.random.default_rng(4)
    nz = ndi.gaussian_filter(rng.normal(size=(h, w)), (6, 2)); nz /= np.abs(nz).max()
    put('nut', (np.array([128, 128, 52]) * (1 + 0.3 * nz[..., None]) * (0.7 + 0.5 * yy[..., None])), 0.5 + 0.3 * nz, False)
    x, y, w, h = TILES['soil']
    nz = sum(ndi.gaussian_filter(rng.normal(size=(h, w)), s, mode='wrap') * s for s in (0.7, 2, 5)); nz /= np.abs(nz).max()
    c = np.array([78, 60, 42]) * (1 + 0.55 * nz[..., None])
    cv = Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(cv)
    for _ in range(46):  # 落葉
        px, py, an, L = rng.uniform(0, w), rng.uniform(0, h), rng.uniform(0, 6.3), rng.uniform(4, 8)
        co = [(126, 104, 46), (96, 72, 40), (92, 104, 44)][rng.integers(3)]
        d.polygon([(px, py), (px + math.cos(an + .45) * L * .6, py + math.sin(an + .45) * L * .6), (px + math.cos(an) * L, py + math.sin(an) * L), (px + math.cos(an - .45) * L * .6, py + math.sin(an - .45) * L * .6)], fill=co)
    put('soil', np.asarray(cv, np.float32), 0.5 + 0.4 * nz, False)
    x, y, w, h = TILES['stone']  # 樹穴的矮石條：水泥色
    nz = sum(ndi.gaussian_filter(rng.normal(size=(h, w)), s, mode='wrap') * s for s in (0.6, 2, 7)); nz /= np.abs(nz).max()
    put('stone', np.array([150, 143, 130]) * (0.95 + 0.3 * nz[..., None]), np.ones((h, w)), False)
    return np.clip(rgb, 0, 255), np.clip(al, 0, 1)


# ------------------------------------------------------------ 遠景看板：從近景模型畫出來
CELL, VIEWS, COLS = 256, 4, 8


def shade_ao(ao, kind):  # 要跟 js/trees.js 著色器裡的一樣
    return np.where(kind > 0.5, 0.42 + 0.58 * ao, ao)


def raster(t, rgb, al, view, S=3):
    g = t['lods'][0]
    p, u, a = np.array(g['p']).reshape(-1, 3), np.array(g['u']).reshape(-1, 2), np.array(g['a']).reshape(-1, 4)
    I = np.array(g['i']).reshape(-1, 3)
    az = view * 2 * math.pi / VIEWS
    # 從 (sin az, 0, cos az) 看過去；右手邊是 (cos az, 0, -sin az)
    n = CELL * S
    X = (p @ np.array([math.cos(az), 0, -math.sin(az)])) / (2 * t['r']) + 0.5
    Y = 1 - p[:, 1] / t['h']
    Z = p @ np.array([math.sin(az), 0, math.cos(az)])
    px, py = X * n, Y * n
    col, alp, zb = np.zeros((n, n, 3), np.float32), np.zeros((n, n), np.float32), np.full((n, n), -1e9)
    M = 5
    rm = rgb.reshape(AH // 2 ** (M - 2), 2 ** (M - 2), AW // 2 ** (M - 2), 2 ** (M - 2), 3).mean((1, 3))
    am = al.reshape(AH // 2 ** (M - 2), 2 ** (M - 2), AW // 2 ** (M - 2), 2 ** (M - 2)).mean((1, 3))
    mh, mw = am.shape
    for tri in I:
        x, y, z = px[tri], py[tri], Z[tri]
        x0, x1, y0, y1 = max(0, int(x.min())), min(n - 1, int(x.max()) + 1), max(0, int(y.min())), min(n - 1, int(y.max()) + 1)
        if x1 <= x0 or y1 <= y0:
            continue
        den = (y[1] - y[2]) * (x[0] - x[2]) + (x[2] - x[1]) * (y[0] - y[2])
        if abs(den) < 1e-6:
            continue
        gx, gy = np.meshgrid(np.arange(x0, x1 + 1) + .5, np.arange(y0, y1 + 1) + .5)
        w0 = ((y[1] - y[2]) * (gx - x[2]) + (x[2] - x[1]) * (gy - y[2])) / den
        w1 = ((y[2] - y[0]) * (gx - x[2]) + (x[0] - x[2]) * (gy - y[2])) / den
        w2 = 1 - w0 - w1
        zz = w0 * z[0] + w1 * z[1] + w2 * z[2]
        ok = (w0 >= 0) & (w1 >= 0) & (w2 >= 0) & (zz > zb[y0:y1 + 1, x0:x1 + 1])
        if not ok.any():
            continue
        uu = w0 * u[tri[0], 0] + w1 * u[tri[1], 0] + w2 * u[tri[2], 0]
        vv = w0 * u[tri[0], 1] + w1 * u[tri[1], 1] + w2 * u[tri[2], 1]
        ix, iy = np.clip((uu * mw).astype(int), 0, mw - 1), np.clip(((1 - vv) * mh).astype(int), 0, mh - 1)
        leaf = a[tri[0], 3] > 0.5
        if leaf:
            ok &= am[iy, ix] > 0.42
        ao = shade_ao(w0 * a[tri[0], 0] + w1 * a[tri[1], 0] + w2 * a[tri[2], 0], a[tri[0], 3])
        tint = (0.86 + 0.28 * a[tri[0], 2]) if leaf else 1.0
        c = rm[iy, ix] * (ao * tint)[..., None]
        sl = (slice(y0, y1 + 1), slice(x0, x1 + 1))
        col[sl][ok] = c[ok]; zb[sl][ok] = zz[ok]; alp[sl][ok] = 1
    al2 = alp.reshape(CELL, S, CELL, S).mean((1, 3))
    c2 = (col * alp[..., None]).reshape(CELL, S, CELL, S, 3).sum((1, 3)) / np.maximum(alp.reshape(CELL, S, CELL, S).sum((1, 3)), 1)[..., None]
    for e in (al2[:2], al2[:, :2], al2[:, -2:]):
        e[...] = 0
    return dilate(c2, al2, 12), al2


def far_atlas(raw, rgb, al):
    n = len(raw['trees']) * VIEWS
    rows = math.ceil(n / COLS)
    A, B = np.zeros((rows * CELL, COLS * CELL, 3), np.float32), np.zeros((rows * CELL, COLS * CELL), np.float32)
    lin = (rgb.astype(np.float32) / 255) ** 2.2
    for i, t in enumerate(raw['trees']):
        for v in range(VIEWS):
            c, a = raster(t, lin, al.astype(np.float32) / 255, v)
            k = i * VIEWS + v
            y, x = k // COLS * CELL, k % COLS * CELL
            A[y:y + CELL, x:x + CELL] = np.clip(c, 0, 1) ** (1 / 2.2) * 255; B[y:y + CELL, x:x + CELL] = a
    return A.astype(np.uint8), (B * 255).astype(np.uint8), rows


# ------------------------------------------------------------ 打包
def pack(raw):
    blob, head = bytearray(), []
    def put(arr):
        while len(blob) % 4:
            blob.append(0)
        o = len(blob); blob.extend(arr.tobytes()); return o
    for t in raw['trees']:
        L = []
        for g in t['lods']:
            p, n = np.array(g['p']).reshape(-1, 3), np.array(g['n']).reshape(-1, 3)
            u, a = np.array(g['u']).reshape(-1, 2), np.array(g['a']).reshape(-1, 4)
            s = float(np.abs(p).max())
            nb = np.concatenate([np.round(np.clip(n, -1, 1) * 127).astype(np.int8).view(np.uint8), np.round(a[:, :1] * 255).astype(np.uint8)], 1)
            ab = np.stack([np.round(a[:, 1] * 255), np.round(a[:, 2] * 127) + (a[:, 3] > .5) * 128], 1).astype(np.uint8)
            # 葉卡的 uv、索引都是固定樣式，不用存：只留四角位置、法線，加上 [遮蔽, 亂數, 貼圖與左右翻面]
            nc = g['cards']; m = len(p) - nc * 4; mi = len(g['i']) - nc * 6
            P16 = np.round(p / s * 32767).astype('<i2')
            cb = np.stack([nb[m::4, 3], ab[m::4, 1] & 127, np.array(g['meta'], np.uint8)], 1).astype(np.uint8) if nc else np.zeros((0, 3), np.uint8)
            L.append({'n': m, 'ni': mi, 'nc': nc, 's': round(s, 5), 'p': put(P16), 'nr': put(nb[:m]), 'uv': put(np.round(np.clip(u[:m], 0, 1) * 65535).astype('<u2')), 'a': put(ab[:m]), 'i': put(np.array(g['i'][:mi], '<u2')), 'cn': put(nb[m:, :3].copy()), 'cb': put(cb)})
        head.append({'leaf': [raw['tiles'][x] for x in t['leaf']] if t['leaf'] else None, 'name': t['name'], 'kind': t['kind'], 'h': t['h'], 'r': t['r'], 'trunkR': t['trunkR'], 'lods': L})
    return bytes(blob), head


if __name__ == '__main__':
    raw = json.load(open(os.path.join(WORK, 'raw.json')))
    cache = os.path.join(WORK, 'atlas.npz')
    if os.environ.get('KEEP_ATLAS') and os.path.exists(cache):
        z = np.load(cache); rgb, al = z['rgb'], z['a']
    else:
        rgb, al = build_atlas()
        rgb, al = rgb.astype(np.uint8), (al * 255).astype(np.uint8)
        np.savez(cache, rgb=rgb, a=al)
    Image.fromarray(rgb).save(f'{OUT}/tree_leaves.jpg', quality=78, optimize=True)
    # 遮罩降到 16 階，檔案小很多
    q = lambda a, f: Image.fromarray(np.round(a / 17).astype(np.uint8)).save(f, bits=4, optimize=True)
    # 樹皮那幾格不透明；凹凸直接用顏色的明暗算（見 js/trees.js）
    solid = al.copy()
    for k in ('barkRain', 'barkSmall', 'barkPalm', 'nut', 'soil', 'stone'):
        x, y, w, h = TILES[k]; solid[y:y + h, x:x + w] = 255
    al = solid
    q(al, f'{OUT}/tree_leaves_a.png')
    far, fa, rows = far_atlas(raw, rgb, al)
    Image.fromarray(far).save(f'{OUT}/tree_far.jpg', quality=78, optimize=True)
    q(fa, f'{OUT}/tree_far_a.png')
    bin_, head = pack(raw)
    json.dump({'far': [COLS, rows, VIEWS], 'soil': raw['tiles']['soil'], 'stone': raw['tiles']['stone'], 'atlas': raw['atlas'], 'trees': head}, open(f'{OUT}/trees.json', 'w'), separators=(',', ':'))
    json.dump({'b64': base64.b64encode(bin_).decode()}, open(f'{OUT}/trees_mesh.json', 'w'))
    tot = 0
    for f in ('tree_leaves.jpg', 'tree_leaves_a.png', 'tree_far.jpg', 'tree_far_a.png', 'trees.json', 'trees_mesh.json'):
        s = os.path.getsize(f'{OUT}/{f}'); tot += s; print(f, s)
    print('total', tot)
    k = fa[..., None] / 255
    Image.fromarray((far * k + np.array([150, 170, 200]) * (1 - k)).astype(np.uint8)).save(os.path.join(WORK, 'far_preview.png'))
    k = al[..., None] / 255
    Image.fromarray((rgb * k + np.array([120, 130, 150]) * (1 - k)).astype(np.uint8)).save(os.path.join(WORK, 'atlas_preview.png'))
