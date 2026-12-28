import numpy as np
from draw import mirror_x
from parts import box, extrude, tube, lathe, rot, seat, bench, BENCH_W, SEAT_W


# ============================================================ 市區公車：一個大方盒，車門在左邊（靠人行道那一側）
# 長相：綠車身，車尾一段深綠、交界是一道斜斜的黃帶；整圈黑框窗戶；正面一大片擋風玻璃，上面是路線牌（只有數字）
AF, AR = 2.52, -2.08
WY0, WY1 = 1.500, 2.360          # 側窗上下緣
WIN = [(3.86, 2.98), (2.90, 1.86), (1.78, .74), (.66, -.38), (-.46, -1.50), (-1.58, -2.62), (-2.70, -3.98)]      # 每一扇窗的前後


def spec():
    s = dict(
        label='市區公車', zF=4.50, zR=-4.50, axF=AF, axR=AR, R=0.470, Ra=0.560, tireW=0.270, wheel='steel', track=1.165, width=2.45, height=3.00, archLow=.36,
        spineY=1.62, spine=(1.00, 1.00), belt0=1.45, wrapY=1.10, flare=(0.0, 0.08), crownF=(0.070, 0.045), crownR=(0.030, 0.020), rBottom=0.06, paint='paintG', arcs=False,
        budget={2: 1900, 1: 640, 0: 190}, tolk={2: 1.5, 1: 1.6, 0: .9}, bellyY=.40,
        hip=(-.72, 1.300, 3.36), floor=.930, plateF=.560, plateR=.700,
        curves=dict(
            W=dict(p=[(4.50, 1.165), (4.2, 1.205), (3.6, 1.222), (-3.9, 1.225), (-4.5, 1.205)], sigma=.12),
            shoulder=[(4.5, 1.45), (-4.5, 1.45)], crease=[(4.5, 1), (-4.5, 1)],
            secA=dict(p=[(-1.2, -.055), (-1.0, -.020), (-.75, -.004), (-.4, 0), (0, 0), (.3, -.010), (.7, -.036), (1.0, -.066), (1.25, -.105), (1.45, -.150)], sigma=.05), secB=[(-1, 0), (1, 0)],
            deck=dict(p=[(4.5, 2.900), (4.2, 2.945), (3.7, 2.960), (-4.0, 2.960), (-4.5, 2.925)], sigma=.10), deckCrown=[(4.5, .040), (-4.5, .040)],
            nose=dict(p=[(.30, 4.415), (.42, 4.465), (.60, 4.492), (.85, 4.500), (1.15, 4.490), (1.40, 4.462), (1.80, 4.395), (2.30, 4.290), (2.60, 4.215), (2.95, 4.10)], sigma=.05),
            tail=dict(p=[(.30, -4.42), (.45, -4.475), (.70, -4.500), (1.3, -4.500), (1.9, -4.470), (2.5, -4.420), (2.95, -4.36)], sigma=.04),
            rFront=dict(p=[(.3, .20), (1.4, .24), (2.9, .22)], sigma=.08), rRear=[(.3, .16), (2.9, .16)], rDeck=dict(p=[(4.5, .20), (3.8, .17), (-4.5, .15)], sigma=.1), bottom=[(4.5, .22), (-4.5, .22)],
        ),
        inside=dict(custom=cabin, front=4.60, back=-4.3, behind=(.5, 1.1), dash=(4.0, 1.6, .8)),
        cut=lambda S: [(-.05, .360), (S + .05, .360)], draw=draw,
    )
    s['extras'] = extras
    return s


def draw(d):
    # 塗裝：下緣一條黃、車尾深綠、交界一道斜的黃帶
    d.add('side', [(-1.55, 1.46), (-2.95, .30), (-4.44, .30), (-4.44, 1.46)], 'paintD', fine=1)
    d.add('wrapR', [(-.2, .30), (1.36, .30), (1.36, 2.93), (-.2, 2.93)], 'paintD', fine=1, lod=0)
    d.add('side', [(-1.20, 1.46), (-2.60, .30), (-2.98, .30), (-1.58, 1.46)], 'paintL', fine=1)
    if d.lod: d.add('wrapF', [(-.2, .465), (1.75, .465), (1.75, .30), (-.2, .30)], 'paintL', fine=1)
    # 側窗：一整條黑，裡面一扇一扇
    d.add('side', [(4.02, WY0 - .05, .06), (3.86, WY1 + .06, .08), (-4.10, WY1 + .06, .10), (-4.10, WY0 - .05, .10)], 'gloss', fine=.3, lod=0)
    if d.lod:
        for i, (a, b) in enumerate(WIN):
            p = [(a, WY0, .03), (a - (.06 if i == 0 else 0), WY1, .05), (b, WY1, .04), (b, WY0, .03)]
            if d.near: d.glass('side', p, 'glass' if i == 0 else 'glassR')
            elif i % 2 == 0 or i == 5: d.glass('side', p)
    # 正面：擋風玻璃、上面的路線牌
    d.add('front', mirror_x([(0, 1.340), (.80, 1.350, .10), (1.085, 1.430, .12), (1.020, 2.560, .10), (.85, 2.700, .10), (0, 2.715)]), 'gloss', fine=.3)
    d.glass('front', mirror_x([(0, 1.400), (.80, 1.410, .10), (1.035, 1.478, .10), (.985, 2.290, .06), (0, 2.330)]), lod=0)
    d.add('front', mirror_x([(0, 2.655), (.520, 2.650, .02), (.530, 2.395, .02), (0, 2.400)]), 'screen', fine=.3, lod=1)
    # 正面下半：頭燈兩格圓的排成斜的、下面一條細的進氣口
    d.lamp('lampF', 'wrapF', [(.640, .960, .04), (.98, 1.030, .06), (1.150, 1.020, .05), (1.130, .830, .06), (.95, .760, .05), (.660, .770, .04)], 'lens', 'bezel', .055)
    d.pit('front', 'front', mirror_x([(0, .800), (.470, .800, .03), (.430, .690, .03), (0, .690)]), 'grille', .040, 'black')
    d.add('front', mirror_x([(0, 1.215), (.62, 1.215, .02), (.62, 1.175, .02), (0, 1.175)]), 'black', .012, lod=2)
    # 車尾：後窗、直的尾燈、引擎蓋的百葉
    d.add('rear', mirror_x([(0, 1.600), (.92, 1.600, .10), (.88, 2.360, .12), (0, 2.380)]), 'gloss', fine=.3)
    d.glass('rear', mirror_x([(0, 1.650), (.86, 1.650, .08), (.825, 2.310, .10), (0, 2.330)]), 'glassR', lod=0)
    d.lamp('lampR', 'wrapR', [(.985, 1.330, .03), (1.140, 1.330, .03), (1.140, .800, .03), (.985, .800, .03)], 'lensR', 'redD', .045)
    d.pit('front', 'rear', mirror_x([(0, 1.260), (.600, 1.260, .03), (.600, .960, .03), (0, .960)]), 'black', .030, 'black') if d.near else d.add('rear', mirror_x([(0, 1.260), (.600, 1.260), (.600, .960), (0, .960)]), 'black', lod=1)
    d.arches()
    d.gap('rear', [(.760, .420), (.760, 1.400, .04), (-.1, 1.400)], 1)
    for a, b in ((1.60, .70), (.55, -.35), (-.50, -1.30)): d.gap('side', [(a, .37), (a, .94, .03), (b, .94, .03), (b, .37)])      # 側面的檢修門
    d.gap('top', [(.80, 3.2), (.80, -3.6)])
    for y in (.98, 1.40): d.guide('side', [(3.9, y), (0, y), (-4.1, y)], 2)
    for y in (2.46, 2.74): d.guide('rear', [(0, y), (.80, y - .05)], 2)
    for x in (.45, 1.0): d.guide('top', [(x, 3.9), (x, -4.2)])


def cabin(k):
    """公車的車內：駕駛座在右前、兩排雙人椅、扶手桿"""
    s, m = k.s, k.m
    hx, hy, hz = s['hip']; fy = s['floor']; k.seats = []
    asym, m.sym = m.sym, False
    m.shared = True
    seat(m, hx, hy, hz); k.seats.append(['seat', hx, hy, hz, 1.0])
    w = .92; by = fy + .43
    for x, zs in ((.70, (1.75, .92, .09, -.74, -1.57, -2.55, -3.35)), (-.70, (2.05, 1.22, .39, -.44, -1.27, -2.25, -3.05))):
        for z in zs:
            n = len(m.parts); bench(m, by, z, w)
            for p in m.parts[n:]: p['P'] = p['P'] + [x, 0, 0]; p['sym'] = False
            k.seats.append(['bench', x, by, z, w / BENCH_W])
    m.shared = False
    m.quad('cabin', (-1.14, fy, -4.30), (-1.14, fy, 4.20), (1.14, fy, 4.20), (1.14, fy, -4.30))
    # 儀表台（右邊大、中間矮）
    box(m, 'cabin', (-.50, 1.20, 4.06), (.96, .62, .40), .05); box(m, 'cabin2', (.46, 1.12, 4.12), (.90, .46, .26), .04)
    box(m, 'cabin', (hx, 1.530, 3.985), (.40, .080, .20), .03); box(m, 'screen', (hx, 1.525, 3.880), (.32, .060, .012), 0, drop=('+z',), R=rot(.3))
    box(m, 'cabin', (hx - .30, 1.08, 3.52), (.12, .30, .60), .03)
    box(m, 'cabin2', (-.28, 1.26, 2.72), (.03, .70, .84), 0); box(m, 'cabin2', (-.70, 1.30, 2.70), (.84, .76, .03), 0)       # 駕駛座後面的隔板
    for z in (2.60, .50, -1.90):       # 直的扶手桿
        for x in (.30, -.30): tube(m, 'satin', [(x, fy, z), (x, 2.80, z)], .016, 4)
    for x in (.30, -.30): tube(m, 'satin', [(x, 2.62, 2.6), (x, 2.62, -3.6)], .014, 4)
    m.sym = asym


SEG = {'1': 'bc', '4': 'fgbc', '7': 'abc', 'A': 'abcefg', 'C': 'adef'}


def digit(m, ch, x, y, z, h, w, t):
    """七劃的字（路線號碼）。x、y：中心；從前面看，+x 在右手邊"""
    S = dict(a=(0, 1, 1), g=(0, 0, 1), d=(0, -1, 1), f=(-1, .5, 0), b=(1, .5, 0), e=(-1, -.5, 0), c=(1, -.5, 0))
    for q in SEG[ch]:
        sx, sy, hor = S[q]
        cx, cy = x + sx * w / 2, y + sy * h / 2
        a, b = (w / 2 + t / 2, t / 2) if hor else (t / 2, h / 4)
        P = np.array([[cx - a, cy - b, z(cy - b)], [cx + a, cy - b, z(cy - b)], [cx + a, cy + b, z(cy + b)], [cx - a, cy + b, z(cy + b)]])
        F = np.array([[0, 1, 2], [0, 2, 3]])
        m.add('drl', P, np.tile([0, 0, 1.0], (4, 1)), F)


def door(k, z0, z1, near):
    """折疊門：左邊車身外面貼一層（黑框、兩片玻璃）"""
    m = k.m
    P, _ = k.on('side', [((z0 + z1) / 2, 1.2), ((z0 + z1) / 2, 2.3), ((z0 + z1) / 2, .45)]); x = P[:, 0]
    ys = (.440, 1.10, 1.70, 2.420)
    xs = [k.on('side', [((z0 + z1) / 2, y)])[0][0][0] for y in ys]
    out = .012
    def sheet(mat, za, zb, lo, hi, d, ny=3):
        yy = np.linspace(lo, hi, ny); xx = np.interp(yy, ys, xs) + d
        V = np.array([[a, y, z] for y, a in zip(yy, xx) for z in (za, zb)]); F = []
        for i in range(ny - 1): F += [(2 * i, 2 * i + 2, 2 * i + 1), (2 * i + 1, 2 * i + 2, 2 * i + 3)]
        F = np.array(F)
        if np.cross(V[F[0][1]] - V[F[0][0]], V[F[0][2]] - V[F[0][0]])[0] < 0: F = F[:, ::-1]
        m.add(mat, V, np.tile([1.0, 0.03, 0], (len(V), 1)), F)
    sheet('black', z0, z1, ys[0], ys[-1], out)
    zm = (z0 + z1) / 2
    for a, b in ((z0 - .045, zm + .022), (zm - .022, z1 + .045)):
        sheet('glassD', a, b, .56, 2.34, out + .004)
        if near: sheet('black', a, b, 1.18, 1.24, out + .008, 2)
    if near:
        for z in (z0, z1): tube(m, 'rubber', [(np.interp(y, ys, xs) + .010, y, z) for y in ys], .014, 4)
        tube(m, 'satin', [(np.interp(1.0, ys, xs) + .035, 1.0, zm + .06), (np.interp(1.5, ys, xs) + .035, 1.5, zm + .06)], .010, 4)


def extras(k):
    near, lod, m = k.lod == 2, k.lod, k.m
    bev = lambda b: b if near else 0
    # 車底
    box(m, 'under', (.50, .52, 0), (1.0, .26, 8.3), 0, drop=('-x', '+y'))
    if lod:
        for ax in (AF, AR): box(m, 'dark', (.45, .72, ax), (.9, .60, 1.05), 0, drop=('-x', '+y'))
    # 車頂的冷氣機
    box(m, 'paintG', (.44, 2.985, -.9), (.88, .110, 2.3), bev(.045), drop=('-x', '-y'), warp=(lambda u, p: p * [1, 1, 1 - .05 * (u[1] > 0)]) if near else None)
    # 路線牌的號碼（只有數字）
    f = lambda y: k.b.view('front', [(0.0, y)])[0][2]
    if lod:
        zz = lambda y: np.interp(y, [2.35, 2.70], [f(2.35), f(2.70)]) + .010
        m.sym = False
        for i, ch in enumerate('17'): digit(m, ch, -.12 + .21 * i, 2.525, zz, .185, .115, .034)
        # 門：前門在前輪前面、後門在中間
        m.occ = False; door(k, 4.06, 3.18, near); door(k, .60, -.42, near); m.occ = True
        m.sym = True
    if not lod: return
    k.mirror(4.05, 2.02, (.180, .330, .070), .10, 'black')
    if not near: return
    for y in (2.14, 1.98): tube(m, 'black', [(1.155, y, 4.03), (1.31, y - .02, 4.05)], .012, 4)
    k.dish('wrapF', (.775, .865), .078, seg=12); k.dish('wrapF', (.965, .895), .078, seg=12, ball=.5); k.dish('wrapF', (1.090, .925), .036, 'refl', 'amber', deep=.04, seg=8)
    for y in (.772, .745, .718): k.slat('slat', 'front', [(0, y), (.44, y)], .012, .010, .036)
    for y in np.linspace(.990, 1.230, 7): k.slat('slat', 'rear', [(0, y), (.585, y)], .018, .004, .026)
    for y, a, b in ((1.245, 'refl', 'amber'), (1.065, 'red', 'refl'), (.885, 'refl', 'white')): k.dish('wrapR', (1.062, y), .056, a, b, deep=.040, seg=9)
    k.strip('rubber', 'wrapF', [(-.02, .468), (1.70, .468)], .016, .006, .12)
    # 窗上半的橫推窗框、保險桿的轉角、側面的反光片
    for a, b in WIN[1:]: k.slat('gap', 'side', [(a - .02, 2.080), (b + .02, 2.080)], .024, .004, .012, step=1.2)
    for z in (3.4, 1.15, -.90, -3.3): k.strip('amber', 'side', [(z + .06, .415), (z - .06, .415)], .030, .004, .1)
    lathe(m, 'tread', [(.12, .455), (-.12, .455), (-.12, 0)], 14, .5, c=(.74, .470, AR))
    m.occ = False
    tube(m, 'under', [(0, .470, AR), (.9, .470, AR)], .070, 6); tube(m, 'under', [(0, .470, AF), (.9, .470, AF)], .050, 5)
    m.occ = True
    for z in (AR - .72,): box(m, 'rubber', (1.02, .42, z), (.300, .40, .014), 0)
    k.strip('red', 'rear', [(0, 2.62), (.16, 2.62)], .035, .006, .1)
    k.asym(True)
    for a, b in (((.62, 1.430), (.10, 1.95)), ((-.16, 1.430), (-.70, 1.93))): k.wiper('front', a, b, w=.018, lift=.018)
    k.asym(False)
