import numpy as np
from draw import mirror_x
from parts import box, extrude, tube, lathe, rot


# ============================================================ 小貨車：平頭駕駛室＋木板車斗，上面搭帆布棚（帆布跟著這台車的顏色變：藍、綠）
# 長相：白色方頭，正面下半一整條黑帶，圓頭燈嵌在裡面；車斗是一片一片的木板、鐵柱；帆布一節一節的、下緣用繩子綁住
F0, R0, HOOPS = .90, -2.76, 4         # 車斗前後、帆布棚分幾節
DECK, SIDE, TOP = .985, 1.420, 2.90   # 車斗地板、木板上緣、帆布棚頂


def spec():
    s = dict(
        label='小貨車', zF=2.80, zR=-2.80, axF=1.66, axR=-1.14, R=0.385, Ra=0.460, tireW=0.215, wheel='steel', track=0.850, width=1.90, height=2.90, archLow=.60,
        spineY=1.36, belt0=1.42, wrapY=1.00, flare=(0.012, 0.08), roofCrown=0.045, crownWS=(0.10, 0.08), crownRG=(.01, .01), rA=0.07, rC=0.05, rBottom=0.05,
        hip=(-.41, 1.245, 1.58), floor=.905, plateF=.500, plateR=.690, plateZF=2.824, plateZR=-2.792, belly=False,
        inside=dict(dash=(2.52, 1.500, .70), dashZ=2.13, floorW=.74, front=2.68, back=1.12, mirror=(2.22, 1.990), arms=[(1.84, .60)], armY=1.30, behind=(.70, 1.02)),
        bodies=[dict(zF=2.74, zR=1.05, arches=(1.66,), spine=(.80, .70), crownF=(.060, .070), crownR=(.004, .004), paint='paintW', budget={2: 1180, 1: 470, 0: 88}, tolk={0: 1.3},
            curves=dict(
                W=dict(p=[(2.74, .800), (2.5, .842), (2.1, .856), (1.05, .860)], sigma=.08),
                shoulder=[(2.74, 1.215), (1.05, 1.215)],
                crease=dict(p=[(2.55, 0), (2.35, 1), (1.05, 1)], sigma=.05),
                secA=dict(p=[(-.80, -.050), (-.60, -.018), (-.40, -.004), (-.05, 0), (0, 0), (.022, -.016), (.20, -.020), (.40, -.032)], sigma=.006),
                secB=dict(p=[(-.80, -.050), (-.60, -.018), (-.40, -.004), (0, -.002), (.20, -.014), (.40, -.032)], sigma=.03),
                deck=dict(p=[(2.74, 1.330), (2.70, 1.395), (2.60, 1.425), (2.4, 1.435), (1.05, 1.435)], sigma=.03), deckCrown=[(2.74, .02), (1.05, .01)],
                nose=dict(p=[(.45, 2.685), (.58, 2.722), (.75, 2.738), (1.0, 2.740), (1.20, 2.728), (1.35, 2.700), (1.50, 2.655)], sigma=.025),
                tail=[(.5, 1.05), (1.4, 1.05)],
                rFront=[(.4, .13), (1.5, .13)], rRear=[(.4, .04), (1.5, .04)], rDeck=[(2.74, .04), (1.05, .03)], bottom=[(2.74, .56), (1.05, .56)],
                cabW=dict(p=[(2.65, .795), (2.4, .822), (2.1, .832), (1.05, .834)], sigma=.08),
                tumble=dict(p=[(-.2, -.004), (0, 0), (.2, .012), (.4, .034), (.55, .060), (.70, .098), (.80, .135)], sigma=.03),
                roof=dict(p=[(2.62, 1.99), (2.48, 2.085), (2.30, 2.145), (2.05, 2.180), (1.7, 2.190), (1.3, 2.180), (1.05, 2.160)], sigma=.05),
                screen=dict(p=[(1.20, 2.760), (1.35, 2.715), (1.50, 2.665), (1.70, 2.592), (1.90, 2.508), (2.05, 2.430), (2.20, 2.32)], sigma=.04),
                back=[(1.2, 1.05), (1.7, 1.056), (2.2, 1.085)],
                rRoof=dict(p=[(2.4, .14), (2.0, .10), (1.05, .08)], sigma=.08), rBelt=[(2.7, .02), (1.05, .02)],
            ),
            cut=lambda S: [(-.05, .600), (S + .05, .600)], draw=cab)],
    )
    s['extras'] = extras
    return s


def cab(d):
    # 擋風玻璃（正面看的）、側窗
    d.add('front', mirror_x([(0, 1.410), (.60, 1.415, .05), (.735, 1.440, .05), (.665, 2.020, .07), (.40, 2.052, .1), (0, 2.060)]), 'gloss', fine=.3)
    d.glass('front', mirror_x([(0, 1.452), (.60, 1.457, .05), (.695, 1.478, .05), (.632, 1.985, .06), (.40, 2.014, .1), (0, 2.022)]), lod=0)
    d.add('side', [(2.520, 1.452, .03), (2.300, 2.010, .06), (1.360, 2.028, .05), (1.350, 1.452, .05)], 'rubber', fine=.3)
    d.glass('side', [(2.478, 1.480, .03), (2.282, 1.982, .05), (1.388, 2.000, .04), (1.378, 1.480, .04)], lod=0)
    # 正面下半的黑帶：水箱罩在中間、圓頭燈在兩邊；轉角是直的方向燈
    d.pit('front', 'front', mirror_x([(0, .985), (.760, .975, .03), (.760, .715, .03), (0, .710)]), 'black', .018, 'black')
    d.pit('front', 'front', mirror_x([(0, .955), (.405, .950, .02), (.405, .742, .02), (0, .740)]), 'grille', .050, 'black', lod=2)
    d.add('front', mirror_x([(0, 1.120), (.62, 1.112, .012), (.62, 1.080, .012), (0, 1.088)]), 'black', .010, lod=1)           # 擋風玻璃下面一條長氣孔
    d.add('wrapF', [(.835, .975, .02), (1.000, .965, .03), (1.000, .730, .03), (.835, .718, .02)], 'amber', .006)
    d.lamp('lampF', 'front', [(.560 + .100 * np.cos(a), .845 + .100 * np.sin(a), -1) for a in np.linspace(0, 2 * np.pi, 25)[:-1]], 'lens', 'bezel', .085)
    d.arches()
    d.gap('side', [(2.560, 1.452), (2.590, 1.20, .05), (2.560, .980, .10), (2.330, .930)], 1)
    d.gap('side', [(2.340, 2.055), (1.360, 2.070, .05), (1.300, 2.02, .05), (1.285, 1.00, .08), (1.165, .760)], 1)
    g = d.s['curve']('shoulder')
    for t in (-.006, .026): d.guide('side', [(2.33, float(g(2)) + t), (1.08, float(g(2)) + t)], 2)
    d.guide('front', [(0, 1.30), (.70, 1.30)], 2)
    d.guide('top', [(.40, 2.25), (.40, 1.10)])


# ---------- 帆布棚：剖面（左半邊，從頂上中線到下緣）× 沿車長一節一節；兩節之間（鐵架中間）往裡凹
def canvas(m, near, lod):
    prof = [(0, TOP), (.36, TOP - .022), (.66, TOP - .085), (.845, TOP - .205), (.915, TOP - .360), (.930, 2.10), (.945, 1.75), (.955, 1.395)] if lod else [(0, TOP), (.66, TOP - .085), (.905, TOP - .32), (.955, 1.395)]
    if not near: prof = [(x + .030 * (y < 2.62), y) for x, y in prof]      # 中、遠：跟木板離遠一點，才不會搶深度
    n = HOOPS * (4 if near else 2) if lod else 1
    zs = np.linspace(F0, R0, n + 1); P = []
    c = np.cumsum([0] + [np.hypot(prof[i + 1][0] - prof[i][0], prof[i + 1][1] - prof[i][1]) for i in range(len(prof) - 1)]); c /= c[-1]
    for i, z in enumerate(zs):
        u = i / n * HOOPS; w = np.sin(np.pi * (u % 1)) if lod else 0       # 0 = 在鐵架上、1 = 兩根中間
        for (x, y), t in zip(prof, c):
            sag = .034 * w * (.35 + .65 * np.sin(np.pi * min(t * 1.2, 1)))
            nx, ny = (0, 1) if t < .25 else (.6, .8) if t < .45 else (1, 0)
            fold = .008 * np.sin(z * 23 + y * 9) * (t > .5) if near else 0
            P.append([x - nx * (sag + fold) * (x > 0), y - ny * sag + (.022 * w if y < 1.5 else 0), z])
    q = len(prof); P = np.array(P); F = []
    for i in range(n):
        for j in range(q - 1):
            a = i * q + j; F += [(a, a + 1, a + q + 1), (a, a + q + 1, a + q)] if (i + j) % 2 else [(a, a + 1, a + q), (a + 1, a + q + 1, a + q)]
    F = np.array(F); nn = np.cross(P[F[0][1]] - P[F[0][0]], P[F[0][2]] - P[F[0][0]])
    if nn[1] < 0: F = F[:, ::-1]
    m.solid('canvas', P, F, .9)
    # 前面那一片（駕駛室上面看得到）；後面開著，上緣垂下來一截
    for z, y0, sg in ((F0, 1.30, 1), (R0, 2.44, -1)):
        e = [(x, y, z) for x, y in prof if y > y0 + .02]
        if e[-1][1] > y0 + .03: e.append((np.interp(-y0, [-p[1] for p in prof], [p[0] for p in prof]), y0, z))
        e.append((0, y0 - (.03 if sg < 0 else 0), z)); V = np.array(e); G = np.array([(len(e) - 1, i, i + 1) for i in range(len(e) - 2)])
        if np.cross(V[G[0][1]] - V[G[0][0]], V[G[0][2]] - V[G[0][0]])[2] * sg < 0: G = G[:, ::-1]
        m.add('canvas', V, np.tile([0, .05, float(sg)], (len(V), 1)), G)
        if near: m.add('canvas', V - [0, 0, .012 * sg], np.tile([0, 0, -float(sg)], (len(V), 1)), G[:, ::-1])
    if near: m.solid('canvas', P - np.array([[.012, .012, 0]]) * (P[:, :1] > 0), F[:, ::-1], .9)       # 裡面那一面
    else: m.quad('dark', (0, 1.30, R0 + .12), (0, 2.60, R0 + .12), (.93, 2.60, R0 + .12), (.955, 1.30, R0 + .12))      # 中、遠：車斗裡面不做，一片黑的


def extras(k):
    near, lod, m = k.lod == 2, k.lod, k.m
    bev = lambda b: b if near else 0
    m.aomin = .72; canvas(m, near, lod); m.aomin = .55
    L, zc = F0 - R0, (F0 + R0) / 2
    # 車斗：地板、四周的木板（三片）、鐵柱
    box(m, 'wood', (.46, DECK + .20, F0 - .012), (.92, .43, .030), 0, drop=('-x', '+x', '-z', '-y'))
    box(m, 'under', (.46, DECK - .045, zc), (.92, .09, L), 0, drop=('-x',))
    if near:
        for i in range(3): box(m, 'wood', (.930, DECK + .075 + i * .145, zc), (.030, .134, L - .02), 0, drop=('-z', '+z'))
        for i in range(3): box(m, 'wood', (.46, DECK + .075 + i * .145, R0 + .012), (.90, .134, .030), 0, drop=('-x', '+x'))
        for z in np.linspace(F0 - .03, R0 + .03, 5): box(m, 'steelD', (.952, DECK + .20, z), (.022, .46, .060), 0, drop=('-x',))
        for x in (.02, .46, .925): box(m, 'steelD', (x, DECK + .20, R0 - .012), (.05, .46, .022), 0, drop=('+z',))
        box(m, 'steelD', (.940, DECK - .045, zc), (.030, .092, L + .02), 0, drop=('-x',))
        box(m, 'steelD', (.47, DECK - .045, R0 - .008), (.94, .092, .030), 0, drop=('-x', '+z'))
        m.quad('wood', (0, DECK, R0), (0, DECK, F0), (.92, DECK, F0), (.92, DECK, R0))
        m.quad('dark', (.913, DECK, R0 + .02), (.913, DECK, F0 - .01), (.913, SIDE, F0 - .01), (.913, SIDE, R0 + .02))      # 木板後面墊一片，縫才不會透光
        m.quad('dark', (0, DECK, R0 + .029), (.91, DECK, R0 + .029), (.91, SIDE, R0 + .029), (0, SIDE, R0 + .029))
        m.occ = False
        for z in np.linspace(F0 - .02, R0 + .012, HOOPS + 1)[1:-1]:                 # 棚架（從後面看得到）
            tube(m, 'steelD', [(0, TOP - .035, z), (.62, TOP - .115, z), (.86, TOP - .33, z), (.905, 1.42, z)], .014, 4)
        m.occ = True
    else:
        box(m, 'wood', (.930, DECK + .22, zc), (.030, .43, L), 0, drop=('-x',) if lod else ('-x', '-z', '+z'))
        box(m, 'wood', (.46, DECK + .22, R0 + .012), (.92, .43, .030), 0, drop=('-x', '+x', '+z'))
        if lod:
            for z in np.linspace(F0 - .03, R0 + .03, 5): box(m, 'steelD', (.952, DECK + .20, z), (.022, .46, .060), 0, drop=('-x', '-y', '+y'))
    m.aomin = 0
    # 保險桿、大樑、後輪外面的擋泥板
    sweep = lambda p: p - np.array([0, 0, .13 * (p[0] / .90) ** 4])
    pr = [(2.795, .435), (2.812, .500), (2.800, .585), (2.700, .600), (2.690, .425)] if near else [(2.800, .430), (2.808, .590), (2.700, .600), (2.690, .425)]
    extrude(m, 'black', pr, 0, .905, .5, seg=5 if near else 2 if lod else 1, warp=sweep)
    box(m, 'under', (.40, .78, -.16), (.09, .20, 5.14), 0, drop=('+y',))
    box(m, 'under', (.37, .555, 1.95), (.74, .10, 1.50), 0, drop=('-x', '+y'))
    if not lod:
        box(m, 'under', (.62, .74, .32), (.34, .30, 1.0), 0, drop=('-x',)); return
    lathe(m, 'tread', [(.10, .375), (-.10, .375), (-.10, 0)], 14 if near else 8, .5, c=(.505, .385, -1.14))          # 後輪是雙胎：裡面那一條
    box(m, 'black', (.745, .880, -1.14), (.260, .018, 1.02), 0, drop=('-x',))
    box(m, 'rubber', (.745, .635, -1.69), (.250, .50, .014))
    box(m, 'steelD', (.66, .66, .38), (.36, .30, .62), bev(.05), drop=('-x',))              # 左右：油箱、電瓶箱
    # 尾燈：橫桿上兩格圓的
    box(m, 'under', (.47, .690, -2.735), (.94, .150, .05), 0, drop=('-x',))
    for x, a in ((.470, 'white'), (.610, 'amber'), (.750, 'red')): box(m, a, (x, .690, -2.768), (.125, .115, .022), 0, drop=('+z',))
    k.mirror(2.440, 1.640, (.165, .300, .060), .13, 'black')
    if not near: return
    k.handle(1.470, 1.290, .15, 'black')
    for y, y1 in ((1.92, 1.80), (1.50, 1.56)): tube(m, 'black', [(.815, y, 2.36), (1.02, y1, 2.435)], .010, 4)
    # 車頭：圓頭燈、水箱罩橫條
    k.dish('front', (.560, .845), .094, 'refl', 'bulb', front=.012, deep=.078, fwd=6, seg=14, ball=.24)
    lathe(m, 'satin', [(-.004, .098), (.008, .101), (.002, .118), (-.022, .119)], 18, .9, c=k.on('front', [(.560, .845)])[0][0], R=rot(0, -np.pi / 2, 0))
    for y in (.915, .870, .825, .780): k.slat('slat', 'front', [(0, y), (.395, y - .002)], .016, .014, .046, tilt=.003)
    k.slat('satin', 'front', [(0, .969), (.745, .960)], .010, .004, .016)
    for x in (.16, .34, .52): k.strip('slat', 'front', [(x - .05, 1.102), (x + .05, 1.100)], .012, -.004, .1)
    box(m, 'black', (.780, .60, 2.22), (.120, .035, .30), .01, drop=('-x',))       # 上車的踏板
    box(m, 'cabin', (0, 1.02, 1.50), (.30, .24, .60), .03)
    k.strip('amber', 'side', [(2.50, 1.155), (2.42, 1.155)], .030, .004, .1)
    m.occ = False
    tube(m, 'under', [(0, .385, -1.14), (.60, .385, -1.14)], .055, 6); lathe(m, 'under', [(.14, 0), (.12, .11), (0, .15)], 8, .7, c=(0, .385, -1.14))
    tube(m, 'under', [(0, .385, 1.66), (.66, .385, 1.66)], .040, 5)
    for i, z in enumerate(np.linspace(F0 - .25, R0 + .20, 9)): tube(m, 'lining', [(.962, 1.425, z), (.972, 1.27, z + .03 * (-1) ** i), (.956, .945, z)], .0055, 3)       # 綁帆布的繩子
    m.occ = True
    # 車上的貨：麻袋、木箱
    k.asym(True)
    for x, y, z, w, h, l, a in ((.46, 0, -2.30, .78, .52, .62, 'carton'), (-.40, 0, -2.22, .80, .70, .72, 'wood'), (.40, 0, -1.50, .86, .80, .80, 'carton'), (-.42, 0, -1.36, .84, .62, .86, 'carton'), (0, 0, -.60, 1.7, 1.0, .8, 'wood')):
        box(m, a, (x, DECK + h / 2, z), (w, h, l), 0, drop=('-y',))
    tube(m, 'under', [(.58, .66, -.2), (.58, .62, -1.6), (.60, .58, -2.45)], .032, 6)
    for a, b in (((.50, 1.442), (-.08, 1.500)), ((-.16, 1.442), (-.66, 1.520))): k.wiper('front', a, b, lift=.016)
    k.asym(False)
