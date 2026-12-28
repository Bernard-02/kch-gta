"""把光滑的底面（surf.py）切成一塊一塊、做成三角形。

在視圖上畫的封閉線（車窗、車燈、水箱罩…）和開口線（門縫）先投影到曲面上，再放到展開圖裡做「有限制的三角化」
（Blender 的 delaunay_2d_cdt），所以每條邊界都是真的邊，兩塊之間不會有縫也不會疊在一起。
然後一直在「離曲面最遠」的地方加點，直到用完預算；最後翻轉對角線讓折線順著車身的稜線走。
每一塊可以往裡面沉（窗、燈、水箱罩），邊上自動補一圈立面。"""
import numpy as np
from mathutils import Vector
from mathutils.geometry import delaunay_2d_cdt


# ------------------------------------------------------------ 2D 線條
def rounded(pts, closed, step=0.008):
    """折線 → 密密的點；每個點可以帶第三個數字 = 轉角半徑（切線長）"""
    P = [np.array(p[:2], float) for p in pts]
    R = [p[2] if len(p) > 2 else 0 for p in pts]
    n = len(P)
    out = []
    for i in range(n):
        a, b, c = P[(i - 1) % n], P[i], P[(i + 1) % n]
        r = R[i]
        if r <= 0 or (not closed and i in (0, n - 1)):
            out.append((b, r == 0 or not closed)); continue      # r = -1：不是真的轉角（圓弧上的點），可以簡化掉
        la, lc = np.linalg.norm(a - b), np.linalg.norm(c - b)
        t = min(r, la * 0.49, lc * 0.49)
        p0, p1 = b + (a - b) / la * t, b + (c - b) / lc * t
        m = 7
        for k in range(m + 1):
            u = k / m
            out.append(((1 - u) ** 2 * p0 + 2 * u * (1 - u) * b + u * u * p1, False))
    dense, hard = [], []
    m = len(out)
    for i in range(m if closed else m - 1):
        a, b = out[i][0], out[(i + 1) % m][0]
        k = max(1, int(np.ceil(np.linalg.norm(b - a) / step)))
        for j in range(k):
            dense.append(a + (b - a) * j / k); hard.append(out[i][1] and j == 0)
    if not closed:
        dense.append(out[-1][0]); hard.append(True)
    return np.array(dense), np.array(hard)


def simplify(P, keep, tol, maxlen, closed):
    """Douglas-Peucker（三維），回傳要留的點的編號。keep：一定要留的"""
    n = len(P)
    if closed:
        P = np.vstack([P, P[:1]]); keep = np.append(keep, True)
        if not keep[:-1].any():
            keep = keep.copy(); keep[0] = keep[-1] = True
            keep[np.argmax(np.linalg.norm(P - P[0], axis=1))] = True
    else:
        keep = keep.copy(); keep[0] = keep[-1] = True
    if closed: keep[0] = keep[0] or keep[-1]; keep[-1] = True; keep[0] = True
    ids = list(np.flatnonzero(keep))
    out = set(ids)
    st = [(ids[i], ids[i + 1]) for i in range(len(ids) - 1)]
    while st:
        a, b = st.pop()
        if b - a < 2: continue
        d = P[b] - P[a]; L = np.linalg.norm(d)
        Q = P[a + 1:b] - P[a]
        if L < 1e-9: e = np.linalg.norm(Q, axis=1)
        else: e = np.linalg.norm(Q - np.outer(np.clip(Q @ d / L / L, 0, 1), d), axis=1)
        i = int(np.argmax(e))
        if e[i] > tol: m = a + 1 + i
        elif L > maxlen: m = (a + b) // 2
        else: continue
        out.add(m); st += [(a, m), (m, b)]
    r = sorted(out)
    return [i for i in r if i < n]


def inside(poly, Q):
    x, y = Q[:, 0], Q[:, 1]
    r = np.zeros(len(Q), bool)
    a, b = poly, np.roll(poly, -1, 0)
    for (x0, y0), (x1, y1) in zip(a, b):
        if y0 == y1: continue
        c = (y0 > y) != (y1 > y)
        r ^= c & (x < (x1 - x0) * (y - y0) / (y1 - y0) + x0)
    return r


# ------------------------------------------------------------ 切
class Shell:
    """regions：一塊一塊，後面的蓋過前面的。每一塊：
         id, view, poly=[(a,b[,圓角])…], mat, depth（往裡沉多少）, wall（立面的材質）, open（底不要畫，例如玻璃後面是空的）
         arch=True：輪拱，整塊推到 x = xin 的平面
       gaps：門縫，每條：view, line, w（寬）, d（深）
       guides：只要求折線順著它走、不分塊"""

    def __init__(self, body, regions, gaps, guides=(), tol=0.0012, maxlen=0.14, budget=1400, cut=None, gap_flat=False, wN=0.05, rounds=40, minlen=0.012):
        self.B, self.R = body, regions
        self.tol, self.maxlen = tol, maxlen
        self.pts, self.edges, self.polys = [], [], []
        self.bnd = []   # 中線上要加的點
        self.centers = []
        self.gap_flat = gap_flat
        for r in regions:
            self.polys.append(self._loop(r))
        self.gapPolys = [self._strip(g) for g in gaps]
        for g in guides:
            P = self._path(g['view'], g['line'], False, maxlen=self.maxlen * .85)
            self._add(self.B.dom(P), False)
        self.cut = self._cut(cut)
        self._boundary()
        self._refine(budget, wN, rounds, minlen)

    def _add(self, Q, closed):
        k = len(self.pts)
        self.pts += [tuple(q) for q in Q]
        n = len(Q)
        self.edges += [(k + i, k + (i + 1) % n) for i in range(n if closed else n - 1)]

    def _path(self, view, line, closed, tol=None, maxlen=None, pre=None):
        D, hard = rounded(line, closed)
        P = self.B.view(view, D)
        ok = ~np.isnan(P[:, 0])
        if not ok.all():
            print('   ! 投影不到曲面上的點：', view, line[:3], int((~ok).sum()))
            P, hard = P[ok], hard[ok]
        # 跨過中線的地方補一個 x = 0 的點，左右兩半才接得起來
        Q, H, n = [], [], len(P)
        for i in range(n):
            if abs(P[i][0]) < 1e-5:
                P[i][0] = 0; self.bnd.append(P[i].copy()); hard[i] = True
            Q.append(P[i]); H.append(hard[i])
            if not closed and i == n - 1: break
            a, b = P[i], P[(i + 1) % n]
            if (a[0] > 1e-6) != (b[0] > 1e-6) and (a[0] < -1e-6 or b[0] < -1e-6):
                t = a[0] / (a[0] - b[0]); m = a + (b - a) * t; m[0] = 0
                Q.append(m); H.append(True); self.bnd.append(m)
        Q, H = np.array(Q), np.array(H)
        i = simplify(Q, H, tol or self.tol, maxlen or self.maxlen, closed)
        return Q[i]

    def _loop(self, r):
        P = self._path(r['view'], r['poly'], True, tol=self.tol * r.get('tol', 1.7))
        Q = self.B.dom(P)
        self._add(Q, True)
        return Q

    def _strip(self, g):
        C = self._path(g['view'], g['line'], False, tol=self.tol * g.get('tol', 2.1), maxlen=self.maxlen * 1.7)
        C = C[C[:, 0] > -1e-6] if g.get('half', True) else C
        n = len(C)
        N = self.B.normal(C)
        T = np.empty_like(C)
        d = np.diff(C, axis=0); d /= np.linalg.norm(d, axis=1, keepdims=True)
        T[0], T[-1] = d[0], d[-1]
        m = np.ones(n)
        for i in range(1, n - 1):
            t = d[i - 1] + d[i]; L = np.linalg.norm(t); T[i] = t / L; m[i] = min(2 / L, 1.5)
        S = np.cross(N, T); S /= np.linalg.norm(S, axis=1, keepdims=True)
        hw = g['w'] / 2
        for e in (0, -1):    # 接到中線的那一頭：沿著中線切
            if abs(C[e, 0]) < 1e-6: S[e] = [0, S[e, 1], S[e, 2]]; S[e] /= np.linalg.norm(S[e])
        A, B = C + S * (hw * m)[:, None], C - S * (hw * m)[:, None]
        for e in (0, -1):
            if abs(C[e, 0]) < 1e-6:
                A[e, 0] = B[e, 0] = 0; self.bnd += [A[e].copy(), B[e].copy(), C[e].copy()]
        qa, qb, qc = self.B.dom(A), self.B.dom(B), self.B.dom(C)
        poly = np.vstack([qa, qb[::-1]])
        self._add(poly, True)
        if not self.gap_flat:
            self._add(qc, False)
        self.centers.append((C, hw, 0 if self.gap_flat else g['d']))
        return poly

    def _cut(self, cut):
        """車身下緣：wrapF 視圖上的一條線，下面的不要"""
        ss = self.B._ol[0][-1] if hasattr(self.B, '_ol') else (self.B.view('wrapF', [[0, 0.6]]), self.B._ol[0][-1])[1]
        line = [(s if s >= 0 else s, y) for s, y in cut(ss)]
        P = self._path('wrapF', line, False, tol=self.tol * 2, maxlen=self.maxlen * 2)
        Q = self.B.dom(P)
        self._add(Q, False)
        far = 2.2
        q = [tuple(x) for x in Q] + [(Q[-1, 0] - far, Q[-1, 1]), (Q[-1, 0] - far, -far), (Q[0, 0] + far, -far), (Q[0, 0] + far, Q[0, 1])]
        return np.array(q)

    def _boundary(self):
        B, h = self.B, np.pi / 2 * self.B.R0
        us = []
        for a in np.linspace(np.pi / 2, -np.pi / 2, 200): us.append((B.sF + np.cos(a) * h, np.sin(a) * h))
        nF = len(us)
        top = [(u, h) for u in np.linspace(B.sR, B.sF, 260)]
        rear = [(B.sR - np.cos(a) * h, np.sin(a) * h) for a in np.linspace(-np.pi / 2, np.pi / 2, 200)]
        ring = np.array(rear + top[1:-1] + us)           # 車尾下 → 上 → 車頂 → 車頭上 → 下
        P, _ = B.at(ring); P[:, 0] = 0
        par = lambda P: self._bpar(P)
        t = np.arange(len(ring), dtype=float)
        key = self._bpar(P)
        extra = np.array(self.bnd) if self.bnd else np.zeros((0, 3))
        ek = self._bpar(extra) if len(extra) else np.zeros(0)
        A = np.vstack([P, extra]); K = np.concatenate([key, ek]); H = np.concatenate([np.zeros(len(P), bool), np.ones(len(extra), bool)])
        o = np.argsort(K, kind='stable'); A, K, H = A[o], K[o], H[o]
        keep = np.ones(len(A), bool)
        for i in range(1, len(A)):       # 很近的點合成一個（留交點）
            if K[i] - K[i - 1] < 0.002 and not (H[i] and H[i - 1]):
                keep[i - 1 if H[i] else i] = False
        A, H = A[keep], H[keep]
        i = simplify(A, H, self.tol, self.maxlen * 1.4, False)
        Q = B.dom(A[i])
        a, b = Q[-1], Q[0]
        self._add(Q, False)
        self.stad = np.vstack([Q, [(Q[-1][0], -9), (Q[0][0], -9)]]) if False else Q

    def _bpar(self, P):
        """中線上的點排順序用：沿著展開圖的外框走多遠"""
        B, R = self.B, self.B.R0
        zc = np.clip(P[:, 2], B.sR, B.sF)
        dy, dz = P[:, 1] - B.yc, P[:, 2] - zc
        L = (B.sF - B.sR)
        e = 1e-6 * np.where(dy < 0, 1, -1)       # 車底那一頭剛好在 z = sR / sF 上的點算在兩端的圓弧裡
        r = np.where(P[:, 2] < B.sR + e, np.arctan2(dy, -dz) * R - np.pi / 2 * R, np.where(P[:, 2] > B.sF - e, L + (np.pi / 2 - np.arctan2(dy, dz)) * R, zc - B.sR))
        return r

    # ---------- 三角化 + 加點
    def _tri(self, extra):
        pts = self.pts + [tuple(e) for e in extra]
        v, e, f, ov, oe, of = delaunay_2d_cdt([Vector(p) for p in pts], self.edges, [], 0, 1e-5, True)
        Q = np.array([(p[0], p[1]) for p in v])
        F = np.array([t for t in f if len(t) == 3])
        a, b, c = Q[F[:, 0]], Q[F[:, 1]], Q[F[:, 2]]
        ar = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (b[:, 1] - a[:, 1]) * (c[:, 0] - a[:, 0])
        F[ar < 0] = F[ar < 0][:, ::-1]
        F = F[np.abs(ar) > 1e-9]
        fixed = {(min(p), max(p)) for p, o in zip(e, oe) if o}
        fixed = {(min(p), max(p)) for p in fixed}
        cen = (Q[F[:, 0]] + Q[F[:, 1]] + Q[F[:, 2]]) / 3
        # 分塊：-2 = 不要的、-1 = 車漆、0… = regions、1000… = 縫
        reg = np.full(len(F), -1)
        for i, p in enumerate(self.gapPolys): reg[inside(p, cen)] = 1000 + i
        for i, p in enumerate(self.polys):
            if self.R[i].get('under') : 
                m = inside(p, cen); reg[m & (reg < 1000)] = i
            else: reg[inside(p, cen)] = i
        reg[inside(self.cut, cen)] = -2
        # 中線外面的
        d = np.hypot(cen[:, 0] - np.clip(cen[:, 0], self.B.sR, self.B.sF), cen[:, 1])
        reg[d > np.pi / 2 * self.B.R0 * 1.0] = -2
        reg[~inside(self.stad, cen)] = -2
        k = reg != -2
        return Q, F[k], reg[k], fixed

    def _refine(self, budget, wN, rounds, minlen):
        extra = []
        B = self.B
        cache = {}
        for it in range(rounds + 1):
            Q, F, reg, fixed = self._tri(extra)
            key = [tuple(np.round(q, 6)) for q in Q]
            new = [i for i, k in enumerate(key) if k not in cache]
            if new:
                P, t = B.at(Q[new])
                N = B.normal(P)
                for i, p, n, tt in zip(new, P, N, t): cache[key[i]] = (p, n, tt)
            P = np.array([cache[k][0] for k in key]); N = np.array([cache[k][1] for k in key]); T = np.array([cache[k][2] for k in key])
            on = np.abs(P[:, 0]) < 0.0015
            P[on, 0] = 0; N[on, 0] = 0; N /= np.linalg.norm(N, axis=1, keepdims=True)
            F, reg = self._flip(Q, P, F, reg, fixed)
            if it == 0: self.base = len(F)
            smooth = np.array([r == -1 or (0 <= r < 1000 and not self.R[r].get('arch') and not self.R[r].get('coarse')) for r in reg])
            if it == rounds or len(F) >= budget: break
            ids = np.flatnonzero(smooth)
            f = F[ids]
            w = np.array([1.0 if r == -1 else self.R[r].get('fine', 0.45) for r in reg[ids]])
            a, b, c = P[f[:, 0]], P[f[:, 1]], P[f[:, 2]]
            best, bp = np.zeros(len(f)), np.zeros((len(f), 3))
            size = np.sqrt(np.linalg.norm(np.cross(b - a, c - a), axis=1) / 2)
            for wa, wb, wc in ((1 / 3, 1 / 3, 1 / 3), (.5, .5, 0), (0, .5, .5), (.5, 0, .5)):
                m = a * wa + b * wb + c * wc
                e = np.abs(B.F(m))
                nt = B.normal(m)
                ni = N[f[:, 0]] * wa + N[f[:, 1]] * wb + N[f[:, 2]] * wc
                ni /= np.linalg.norm(ni, axis=1, keepdims=True)
                ang = np.arccos(np.clip((nt * ni).sum(1), -1, 1))
                e = (e + wN * ang * size) * w
                u = e > best
                best[u], bp[u] = e[u], m[u]
            o = np.argsort(-best)
            quota = max(3, min(int((budget - len(F)) / 2 / 2.2) + 1, 60))
            Qn = B.dom(bp)
            have = [np.array(q) for q in extra]
            got = 0
            seg = np.array([(*self.pts[i], *self.pts[j]) for i, j in self.edges])
            for i in o[:quota * 6]:
                if best[i] < self.tol * 0.12 or got >= quota: break
                q = Qn[i]
                if min((np.hypot(*(q - h)) for h in have[-got:] if got), default=9) < size[i] * 0.7: continue
                # 離限制線太近就不加（會變成細長三角形）
                d = seg[:, 2:] - seg[:, :2]; tt = np.clip(((q - seg[:, :2]) * d).sum(1) / np.maximum((d * d).sum(1), 1e-12), 0, 1)
                dist = np.hypot(*(seg[:, :2] + d * tt[:, None] - q).T).min()
                if dist < max(minlen, size[i] * 0.16): continue
                extra.append(tuple(q)); have.append(q); got += 1
            if not got: break
        self.Q, self.P, self.N, self.F3, self.reg, self.fixed = Q, P, N, F[:, ::-1], reg, fixed   # 展開圖是從裡面看的，翻過來朝外

    def _flip(self, Q, P, F, reg, fixed, passes=6):
        F = F.copy()
        for _ in range(passes):
            em = {}
            for t, (a, b, c) in enumerate(F.tolist()):
                for i, j, k in ((a, b, c), (b, c, a), (c, a, b)):
                    em.setdefault((min(i, j), max(i, j)), []).append((t, k, i, j))
            cand = []
            for e, l in em.items():
                if len(l) != 2 or e in fixed or reg[l[0][0]] != reg[l[1][0]]: continue
                if reg[l[0][0]] >= 1000: continue
                cand.append((e[0], e[1], l[0][1], l[1][1], l[0][0], l[1][0], l[0][2], l[0][3]))
            if not cand: break
            C = np.array(cand)
            a, b, c, d = C[:, 0], C[:, 1], C[:, 2], C[:, 3]
            cost = lambda i, j: np.abs(self.B.F(P[i] * .5 + P[j] * .5)) + np.abs(self.B.F(P[i] * .25 + P[j] * .75)) * .5 + np.abs(self.B.F(P[i] * .75 + P[j] * .25)) * .5
            gain = cost(a, b) - cost(c, d)
            o = np.argsort(-gain)
            used, did = set(), 0
            for n in o:
                if gain[n] < 2e-5: break
                _, _, k0, k1, t0, t1, i, j = (int(q) for q in C[n])   # 三角形 t0 = (i,j,k0)；t1 = (j,i,k1)
                if t0 in used or t1 in used or (min(k0, k1), max(k0, k1)) in em: continue
                A = lambda x, y, z: (Q[y][0] - Q[x][0]) * (Q[z][1] - Q[x][1]) - (Q[y][1] - Q[x][1]) * (Q[z][0] - Q[x][0])
                n0, n1 = A(i, k1, k0), A(k1, j, k0)
                if n0 < 1e-7 or n1 < 1e-7: continue
                ang = lambda x, y, z: self._minang(P[x], P[y], P[z])
                old, nw = min(ang(i, j, k0), ang(j, i, k1)), min(ang(i, k1, k0), ang(k1, j, k0))
                if nw < 0.06 and nw < old: continue
                F[t0], F[t1] = (i, k1, k0), (k1, j, k0)
                used.add(t0); used.add(t1); did += 1
            if not did: break
        return F, reg

    @staticmethod
    def _minang(a, b, c):
        r = 9
        for p, q, s in ((a, b, c), (b, c, a), (c, a, b)):
            u, v = q - p, s - p
            r = min(r, np.arccos(np.clip(u @ v / (np.linalg.norm(u) * np.linalg.norm(v) + 1e-12), -1, 1)))
        return r

    # ---------- 輸出：每塊沉下去、補立面
    def _gapdepth(self, P):
        D = np.zeros(len(P))
        for C, hw, d in self.centers:
            if d <= 0: continue
            for a, b in zip(C[:-1], C[1:]):
                u = b - a; L2 = u @ u
                near = np.flatnonzero(np.linalg.norm(P - (a + b) / 2, axis=1) < np.sqrt(L2) / 2 + hw)
                if not len(near): continue
                t = np.clip((P[near] - a) @ u / L2, 0, 1)
                x = np.linalg.norm(P[near] - a - t[:, None] * u, axis=1)
                D[near] = np.maximum(D[near], d * np.clip(1 - x / hw * 1.02, 0, 1))
        return D

    def emit(self, out, paint='paint', gapmat='gap', floor='under'):
        """out：Mesh（parts.py）。把車殼的每一塊加進去"""
        P, N, F, reg = self.P, self.N, self.F3, self.reg
        gd = self._gapdepth(P)
        def spec(r):
            return {'mat': paint} if r == -1 else {'mat': gapmat} if r >= 1000 else self.R[r]
        def pos(r, i):
            if r >= 1000: return P[i] - N[i] * gd[i][..., None]
            if r == -1: return P[i]
            s = self.R[r]
            if s.get('arch'):
                q = P[i].copy(); q[..., 0] = s['xin']; return q
            return P[i] - N[i] * s.get('depth', 0)
        for r in np.unique(reg):
            s = spec(r)
            f = F[reg == r]
            ids, inv = np.unique(f, return_inverse=True)
            inv = inv.reshape(-1, 3)
            p = pos(r, ids)
            n = N[ids]
            if s.get('arch'): n = np.tile([1.0, 0, 0], (len(ids), 1))
            out.occ, out.aomin = s.get('depth', 0) >= 0, s.get('aomin', 0)     # 凸出來的護板不算進別人的陰影
            if not s.get('open'):
                uv = None
                if s.get('tile'): uv = (s['tile'], self.B.unview(s['tileView'], P[ids]))
                out.add(s['mat'], p, n if r < 1000 else None, inv, uv=uv, flat=r >= 1000)
            for dep, mt in s.get('cover', []):
                out.add(mt, P[ids] - N[ids] * dep, N[ids], inv)
        out.occ, out.aomin = True, 0
        # 立面
        em = {}
        for t, (a, b, c) in enumerate(F.tolist()):
            for i, j in ((a, b), (b, c), (c, a)): em[(i, j)] = t
        for (i, j), t in em.items():
            r1 = reg[t]
            u = em.get((j, i))
            if u is None:
                mid = P[i] + P[j]
                if mid[0] < 1e-6: continue              # 中線
                a, b = pos(r1, np.array([i, j]))         # 車身下緣 → 底盤
                a2, b2 = a * [0, 1, 1], b * [0, 1, 1]
                if floor and not self.gap_flat: out.quad(floor, a, a2, b2, b)
                continue
            r2 = reg[u]
            if r1 == r2: continue
            pa, pb = pos(r1, np.array([i, j])), pos(r2, np.array([i, j]))
            s1, s2 = spec(r1), spec(r2)
            d1 = 0 if r1 == -1 else gd[[i, j]].max() if r1 >= 1000 else s1.get('walld', s1.get('depth', 0) if not s1.get('arch') else 9)
            d2 = 0 if r2 == -1 else gd[[i, j]].max() if r2 >= 1000 else s2.get('walld', s2.get('depth', 0) if not s2.get('arch') else 9)
            if d2 <= d1 + 1e-5: continue               # 由比較淺的那一邊來補，只補一次
            if s2.get('arch'):
                lip = s2.get('lip', 0)
                q = pa - [lip, 0, 0]
                m1 = paint if r1 == -1 or r1 >= 1000 else s1['mat']
                if lip: out.quad(m1, pa[0], q[0], q[1], pa[1])
                else: q = pa
                out.quad(s2['wall'], q[0], pb[0], pb[1], q[1])
                continue
            if 'walld' in s2: pb = P[[i, j]] - N[[i, j]] * s2['walld']
            m = s1['mat'] if d1 < 0 and d2 == 0 else s2.get('wall', s2['mat'])
            if r2 >= 1000: m = gapmat
            out.occ = d1 >= 0
            out.quad(m, pa[0], pb[0], pb[1], pa[1])
            out.occ = True
