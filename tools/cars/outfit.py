"""車殼以外的東西：車燈裡面、水箱罩的橫條、車牌、門把、照後鏡、雨刷、車內。
位置都從車身曲面上取（body.view），所以換一款車只要換 models/ 裡的座標。"""
import numpy as np
from parts import box, lathe, tube, extrude, rot, seat, bench, SEAT_W, BENCH_W


class Kit:
    def __init__(self, m, bodies, s, lod):
        self.m, self.bodies, self.b, self.s, self.lod = m, bodies, bodies[0], s, lod

    def use(self, i): self.b = self.bodies[i]       # 之後的位置都照第 i 段車身找（皮卡的貨斗）

    def asym(self, on): self.m.sym = not on      # 只有一邊有的東西（雨刷、加油口）：這段時間加的不鏡射

    def on(self, view, pts, lift=0.0):
        P = self.b.view(view, np.array(pts, float))
        if np.isnan(P).any(): print('   ! 零件的位置不在車身上：', view, [tuple(q) for q in np.array(pts, float)[np.isnan(P[:, 0])].round(3)][:4])
        N = self.b.normal(P)
        return P + N * lift, N

    def path(self, view, line, step=0.05):
        """視圖上的折線 → 曲面上每隔 step 一點（平滑過）"""
        from shell import rounded
        D, _ = rounded(line, False, 0.01)
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(D, axis=0), axis=1))])
        n = max(1, int(np.ceil(L[-1] / step)))
        t = np.linspace(0, L[-1], n + 1)
        return np.stack([np.interp(t, L, D[:, 0]), np.interp(t, L, D[:, 1])], 1)

    def strip(self, mat, view, line, w, lift=0.0015, step=0.05, w1=None):
        """貼著車身的一條帶子（飾條、膠條）；lift 是負的就是沉在裡面"""
        P, N = self.on(view, self.path(view, line, step), lift)
        n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
        S = np.cross(N, T); S /= np.linalg.norm(S, axis=1, keepdims=True)
        occ, self.m.occ = self.m.occ, False
        hw = np.linspace(w, w if w1 is None else w1, n)[:, None] / 2
        V = np.vstack([P + S * hw, P - S * hw])
        F = []
        for i in range(n - 1): F += [(i, n + i, i + 1), (i + 1, n + i, n + i + 1)]
        F = np.array(F)
        a = np.cross(V[F[0][1]] - V[F[0][0]], V[F[0][2]] - V[F[0][0]])
        if a @ N[0] < 0: F = F[:, ::-1]
        self.m.add(mat, V, np.vstack([N, N]), F)
        self.m.occ = occ

    def slat(self, mat, view, line, h, front, back, step=0.13, tilt=0.0):
        """水箱罩的橫條：有厚度的板子，前緣在車身下面 front 深、後緣 back 深"""
        P, N = self.on(view, self.path(view, line, step))
        n = len(P); T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True)
        U = np.cross(T, N); U /= np.linalg.norm(U, axis=1, keepdims=True); c = int(np.argmax(np.abs(U.mean(0)))); U *= np.sign(U[:, c:c + 1] + 1e-9)
        A = [P - N * front + U * h / 2, P - N * front - U * h / 2, P - N * back - U * (h / 2 - tilt), P - N * back + U * (h / 2 + tilt)]
        V = np.vstack(A); F = []
        for i in range(n - 1):
            for k in (0, 3):             # 正面、上面（下面看不到）
                a, b = k * n, ((k + 1) % 4) * n
                F += [(a + i, b + i, b + i + 1), (a + i, b + i + 1, a + i + 1)]
        F = np.array(F)
        a = np.cross(V[F[0][1]] - V[F[0][0]], V[F[0][2]] - V[F[0][0]])
        if a @ N[0] < 0: F = F[:, ::-1]
        occ, self.m.occ = self.m.occ, front > 0
        self.m.solid(mat, V, F, 0.5)
        self.m.occ = occ

    def dish(self, view, at, r, mat='refl', bulb='bulb', front=0.010, deep=0.05, fwd=1.4, seg=None, ball=0.36, ring=None):
        """反光杯：開口朝外的碗，中間一顆燈泡（或魚眼）"""
        seg = seg or (12 if view == 'wrapF' and not ring else 9)
        P, N = self.on(view, [at])
        P, N = P[0], N[0]
        z = np.array([0, 0, 1.0 if view in ('wrapF', 'front') else -1.0])
        ax = N + z * fwd; ax /= np.linalg.norm(ax)
        c = P - N * front
        u = np.cross([0, 1, 0], ax); u /= np.linalg.norm(u); v = np.cross(ax, u)
        R = np.stack([ax, v, u], 1)
        if np.linalg.det(R) < 0: R[:, 2] *= -1
        d = deep - front - .004
        lathe(self.m, mat, [(-d, r * .30), (-d * .66, r * .74), (0, r)], seg, 0.9, c=c, R=R)
        if ring: lathe(self.m, ring, [(0, r), (.004, r * 1.02), (.0, r * 1.14)], seg, 0.9, c=c, R=R)
        if bulb: lathe(self.m, bulb, [(-d * .45, 0), (-d * .55, r * ball * .7), (-d * .95, r * ball * 1.15)], seg, 1.4, c=c, R=R)

    # ---------- 車牌（貼圖在圖集裡，遊戲裡每一台換一個號碼）
    def plate(self, front):
        s, m = self.s, self.m
        y = s['plateF' if front else 'plateR']; sg = 1 if front else -1
        dep = s.get('plateInF' if front else 'plateInR', 0)
        xs = np.array([0, .12, .245])
        P, _ = self.on('front' if front else 'rear', [(x, y + dy) for x in xs for dy in (-.055, .055)])
        z = (P[:, 2].max() if front else P[:, 2].min()) + sg * (.012 - dep)
        z = s.get('plateZF' if front else 'plateZR', z)          # 直接指定（車牌裝在另外做的保險桿上）
        lean = s.get('plateLean', 0) * (0 if front else 1)
        w, h = .25, .056
        sym, m.sym, occ, m.occ = m.sym, False, m.occ, False
        if self.lod == 2: box(m, 'black', (0, y, z - sg * .008), (.525, .128, .016), 0, drop=('-z',) if front else ('+z',))
        zz = z + sg * .004
        X = np.array([[-w, y - h, zz], [w, y - h, zz], [w, y + h, zz + lean], [-w, y + h, zz + lean]])
        uv = np.array([[0, 1], [1, 1], [1, 0], [0, 0]], float)
        F = np.array([[0, 1, 2], [0, 2, 3]])
        if not front: uv[:, 0] = 1 - uv[:, 0]; F = F[:, ::-1]
        m.add('plate', X, np.tile([0, 0, float(sg)], (4, 1)), F, uv=('plate', uv))
        m.sym, m.occ = sym, occ

    # ---------- 門把：車漆色的拉把，後面一塊凹下去的暗影
    def handle(self, z, y, l=0.155, mat='paint'):
        P, N = self.on('side', [(z, y)]); P, N = P[0], N[0]
        occ, self.m.occ = self.m.occ, False
        if self.lod == 2:
            self.strip('gap', 'side', [(z + l * .36, y - .003), (z - l * .30, y - .003)], .034, .0012, .05)
        az = np.arctan2(N[2], N[0]); tilt = np.arcsin(N[1])
        R = np.array([[1, 0, 0], [0, 1, 0], [0, 0, 1.0]]) @ rot(0, -az, 0) @ rot(0, 0, tilt)
        box(self.m, mat, P + N * .016, (.022, .026, l), .008 if self.lod == 2 else 0, R=R, drop=('-x',),
            warp=lambda u, p: p + np.array([-.010 * abs(u[2]) ** 2, 0, 0]))
        self.m.occ = occ

    # ---------- 照後鏡
    def mirror(self, z, y, size=(.155, .105, .085), out=0.04, mat='paint'):
        P, _ = self.on('side', [(z, y - .02)]); x0 = P[0][0]
        occ, self.m.occ = self.m.occ, False
        w, h, d = size; lod = self.lod
        c = np.array([x0 + out + w / 2, y + .035, z - .01])
        def shape(u, p):
            q = p.copy()
            q[1] *= 1 - .16 * (u[0] > 0) ; q[2] -= .022 * (u[0] > 0); q[1] += -.010 * (u[0] > 0) * (u[1] > 0)
            if u[2] > 0: q[0] *= .90; q[1] *= .80
            return q
        box(self.m, mat, c, size, .026 if lod == 2 else 0, warp=shape, crease=1.2)
        if lod == 2:
            box(self.m, 'black', (x0 + out * .45, y - .012, z), (out + .06, .034, .05), 0, drop=('-x', '+x'))
            box(self.m, 'mirror', c + [0, 0, -d / 2 - .001], (w - .058, h - .050, .006), 0, warp=lambda u, p: p * [1, 1 - .16 * (u[0] > 0), 1] + [0, 0, -.022 * (u[0] > 0)], drop=('+z',))
        elif lod == 1:
            box(self.m, 'black', (x0 + out * .4, y - .008, z), (out + .06, .03, .04), 0, drop=('-x', '+x'))
        self.m.occ = occ

    def wiper(self, view, a, b, w=.013, lift=.012):
        self.strip('gap', view, [a, b], w, lift, .14)

    # ---------- 車內
    def cabin(self):
        s, m = self.s, self.m
        if 'custom' in s['inside']: return s['inside']['custom'](self)      # 公車：自己排
        c = s['inside']; hx, hy, hz = s['hip']; fy = s.get('floor', .32)
        z0, z1 = c.get('back', s['zR'] + .22), c['front']
        # 前座、後座、頭枕
        self.seats = []        # 座椅各款共用：這裡只拿來算陰影，資料檔裡只記 [哪一種, x, y, z, 寬度倍數]
        m.shared = True
        for z, w in [(hz, c.get('seatW', SEAT_W))] + c.get('rows', []):
            seat(m, abs(hx), hy, z, w=w)
            self.seats += [['seat', sx * abs(hx), hy, z, w / SEAT_W] for sx in (1, -1)]
        for z, w in ([(c['bench'], c['benchW'])] if 'bench' in c else []) + c.get('benches', []):
            bench(m, hy + c.get('benchUp', .02), z, w); self.seats.append(['bench', 0, hy + c.get('benchUp', .02), z, w / BENCH_W])
        m.shared = False
        # 地板、後面的置物板
        m.quad('cabin', (0, fy, z0), (0, fy, z1), (c['floorW'], fy, z1), (c['floorW'], fy, z0))
        m.quad('cabin', (0, fy, z1 - .02), (0, s['belt0'] - .12, z1 - .02), (c['floorW'], s['belt0'] - .12, z1 - .02), (c['floorW'], fy, z1 - .02))      # 防火牆
        if 'shelf' in c:
            y, a, b, w = c['shelf']
            m.quad('cabin', (0, y, b), (0, y + .02, a), (w, y + .02, a), (w - .04, y, b))
        z = s['zF'] - .19        # 水箱罩後面的一片（看不到）：擋住從車尾方向來的太陽，不然水箱罩的橫條會發亮
        y0, y1 = c.get('behind', (.18, .77))
        m.quad('dark', (0, y0, z), (.54, y0, z - .07), (.54, y1, z - .07), (0, y1, z))
        # 儀表板：整條橫的（左右對稱的部分）
        zw, yt, wd = c['dash']      # 前緣（靠擋風玻璃）、上面多高、半寬
        y1 = s['belt0'] - .12; w = wd * .76
        m.quad('cabin', (0, y1, z1 - .02), (w, y1, z1 - .02), (w, yt - .025, zw), (0, yt - .025, zw))      # 儀表板前緣到防火牆：不然從車內看過去會看到路面
        zd = c.get('dashZ', hz + .555)
        prof = [(zw, yt - .02), (zw, yt - .30), (zd + .10, yt - .33), (zd + .03, yt - .22), (zd, yt - .12), (zd + .012, yt - .045), (zd + .06, yt - .008), (zd + .16, yt)]
        extrude(m, 'cabin', prof, 0, wd, 0.75, caps=False, warp=lambda p: p * [1 - .24 * max(0, (p[2] - zd - .1) / (zw - zd - .1)), 1, 1])     # 靠擋風玻璃那一頭窄一點，不然會從引擎蓋戳出來
        m.quad('cabin2', (0, yt - .205, zd + .018), (0, yt - .125, zd - .004), (wd, yt - .125, zd - .004), (wd, yt - .205, zd + .018))
        box(m, 'satin', (wd * .72 if wd > .6 else .42, yt - .075, zd + .004), (.13, .05, .012), 0, drop=('+z',))        # 出風口
        box(m, 'gloss', (wd * .72 if wd > .6 else .42, yt - .075, zd - .002), (.105, .032, .010), 0, drop=('+z',))
        sym, m.sym = m.sym, False
        # 駕駛那一側的儀表罩和錶、中間的螢幕、排檔座
        box(m, 'cabin', (hx, yt + .018, zd + .075), (.33, .075, .17), .03)
        box(m, 'screen', (hx, yt + .012, zd - .013), (.27, .058, .010), 0, drop=('+z',), R=rot(.25))
        box(m, 'gloss', (0, yt - .058, zd + .012), (.25, .145, .035), .012, R=rot(.12))
        box(m, 'screen', (0, yt - .040, zd - .010), (.19, .088, .006), 0, drop=('+z',), R=rot(.12))
        box(m, 'cabin', (0, fy + .15, (zd + hz - .2) / 2), (.19, .24, zd - hz + .24), .03)
        box(m, 'satin', (.0, fy + .285, zd - .10), (.12, .02, .16), 0, drop=('-y',))
        tube(m, 'cabin', [(0, fy + .28, zd - .10), (0, fy + .37, zd - .12)], .012, 5)
        box(m, 'cabin', (0, fy + .40, zd - .125), (.045, .06, .045), .018)
        # 車內後照鏡
        zr, yr = c['mirror']
        box(m, 'cabin', (0, yr, zr), (.23, .06, .03), .012); box(m, 'mirror', (0, yr, zr - .0165), (.20, .045, .003), 0, drop=('+z',))
        m.sym = sym
        # 門板扶手
        for z, l in c.get('arms', []):
            y = c.get('armY', .74); P, _ = self.on('side', [(z, y)])
            box(m, 'cabin2', (P[0][0] - .075, y, z), (.085, .055, l), 0, drop=('+x',))

    def exhaust(self, x, y, z):
        sym, self.m.sym = self.m.sym, False
        lathe(self.m, 'satin', [(.10, .024), (0, .026), (0, .021), (.05, .019)][::-1], 10, 0.5, c=(x, y, z), R=rot(0, -np.pi / 2, 0) @ rot(0, 0, 0))
        self.m.sym = sym


def dress(m, bodies, s, lod):
    k = Kit(m, bodies, s, lod)
    if s.get('plates', True):
        k.plate(True); k.use(-1); k.plate(False); k.use(0)
    s['extras'](k)
    if lod == 2: k.cabin()
    elif s.get('belly', True):       # 中、遠：車底一片
        w, y, a, b = s['track'], s.get('bellyY', .180), s['zR'], s['zF']
        P = [(0, y, a + .05), (.52, y, a + .10), (w, y, a + .42), (w, y, b - .48), (.52, y, b - .12), (0, y, b - .05)]
        m.add('under', P, np.tile([0, -1.0, 0], (6, 1)), np.array([[0, i, i + 1] for i in range(1, 5)]))
    return k
