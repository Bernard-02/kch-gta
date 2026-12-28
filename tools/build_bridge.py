# 達魯哈納橋的中心線和關鍵位置 → tools/data/bridge.json（build_map.py 讀進 D.bridge）
# 怎麼來的（2026-12-28）：OSM 的中心線跟衛星圖在橋中段差了十公尺左右、迴圈也不夠圓，所以改成對著衛星圖量。
#   - 兩張 z=20 的衛星圖截圖（只當參考、不進 repo）：北半 中心 1.5618609,110.3462896；南半 中心 1.5608661,110.345526。
#     截圖 1224 寬，一像素 0.1829 公尺，畫面正中央（612, 449）就是網址上的經緯度。
#   - 衛星不是從正上方拍的，越高的東西往東偏越多。兩座塔是對稱往外倒的（公開資料：往外斜 48 度、高約 50 公尺），
#     兩個塔尖在圖上的位移不對稱的那一半就是視差：每高 1 公尺往東偏 0.445、往南偏 0.049 公尺。橋面照自己的高度扣掉。
#   - 公開資料（constructionplusasia.com、Malay Mail）：全長 335、橋面寬 3.25、塔高 45～50、觀景台 30×10 橢圓、迴圈底下九根斜柱。
# 用法：python3 -I tools/build_bridge.py
import json, math, os
import numpy as np
LON0, LAT0, KX, KY = 110.34948, 1.5596, 111278.76, 110574.0
PX = 0.14923 * 1500 / 1224
def img(lat, lon):
    cx, cy = (lon - LON0) * KX, (lat - LAT0) * KY
    return lambda x, y: (cx + (x - 612) * PX, cy - (y - 449) * PX)
S, N = img(1.5608661, 110.345526), img(1.5618609, 110.3462896)
PAR = (0.445, -0.049)
def true(p, h): return (p[0] - PAR[0] * h, p[1] - PAR[1] * h)

# 橋面中心線（圖上的像素）：南岸落地 → 迴圈 → 南觀景台 → 河中央 → 北觀景台 → 北岸落地
LINE = [S(546, 503), S(510, 472.5), S(460, 435), S(432, 413), S(410, 396), S(392.5, 387.5), S(375, 387), S(356, 392.5), S(338.5, 407), S(328.5, 430), S(331, 454),
        S(344, 474), S(371.5, 487.5), S(410, 492.5), S(450, 495), S(490, 494), S(530, 490), S(570, 481), S(610, 468.5), S(650, 453), S(690, 434.5),
        S(720, 419), S(750, 401), S(780, 380), S(810, 353.5), S(840, 320), S(865, 285), N(430, 840), N(450, 790), N(462.5, 740), N(473, 690),
        N(486, 640), N(505, 595), N(530, 550), N(560, 510), N(588, 477), N(617, 447.5), N(647, 422), N(680, 399), N(720, 377.5), N(760, 360),
        N(800, 347.5), N(840, 340), N(880, 337.5), N(920, 339.5), N(960, 344), N(994, 350)]
H0, H1, HTOP = 0.3, 3.4, 10.6      # 南岸落地的平台（只比步道高三十公分：整條都是坡道，沒有樓梯）、北岸落地的圓環、橋中央（離兩岸地面的高度；河面在 −1.6 左右）
def smooth(t): t = min(1, max(0, t)); return t * t * (3 - 2 * t)
A, B, PLAT = 121.0, 268.0, 9.9      # 觀景台那一段（含接到觀景台的平台，前後各 6.5 公尺）是平的：121 公尺以前上坡、268 以後下坡
def height(s, L):
    # 南邊從落地平台一路升到觀景台前面，北邊從觀景台降到落地，坡的頭尾稍微放緩；兩座觀景台中間微微拱起
    ramp = lambda t: t - math.sin(2 * math.pi * t) / (2 * math.pi) * 0.1
    if s <= A: return H0 + (PLAT - H0) * ramp(s / A)
    if s >= B: return H1 + (PLAT - H1) * ramp((L - s) / (L - B))
    t = (s - A - 20) / (B - A - 40)
    return PLAT + (HTOP - PLAT) * (0.5 - 0.5 * math.cos(2 * math.pi * t) if 0 < t < 1 else 0)
def resample(P, step):
    P = np.array(P, float); d = np.hypot(*np.diff(P, axis=0).T); c = np.concatenate([[0], np.cumsum(d)]); n = max(2, int(round(c[-1] / step)))
    t = np.linspace(0, c[-1], n + 1); return np.stack([np.interp(t, c, P[:, 0]), np.interp(t, c, P[:, 1])], 1), c[-1]
def spline(P, step):  # 向心 Catmull-Rom
    P = [np.array(p, float) for p in P]; P = [2 * P[0] - P[1]] + P + [2 * P[-1] - P[-2]]; out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1:i + 3]; t0 = 0; t1 = t0 + np.linalg.norm(p1 - p0) ** .5; t2 = t1 + np.linalg.norm(p2 - p1) ** .5; t3 = t2 + np.linalg.norm(p3 - p2) ** .5
        for t in np.linspace(t1, t2, 24, endpoint=False):
            a1 = (t1 - t) / (t1 - t0) * p0 + (t - t0) / (t1 - t0) * p1; a2 = (t2 - t) / (t2 - t1) * p1 + (t - t1) / (t2 - t1) * p2; a3 = (t3 - t) / (t3 - t2) * p2 + (t - t2) / (t3 - t2) * p3
            b1 = (t2 - t) / (t2 - t0) * a1 + (t - t0) / (t2 - t0) * a2; b2 = (t3 - t) / (t3 - t1) * a2 + (t - t1) / (t3 - t1) * a3
            out.append((t2 - t) / (t2 - t1) * b1 + (t - t1) / (t2 - t1) * b2)
    out.append(P[-2]); return resample(out, step)
def fair(P, k):  # 把手量的抖動磨掉（兩端不動）
    P = P.copy()
    for _ in range(k): P[1:-1] = P[1:-1] * 0.5 + (P[:-2] + P[2:]) * 0.25
    return P
# 視差要用高度扣、高度又要用長度算：來回三次就穩了
Q, L = spline(LINE, 1.0)
for _ in range(3):
    n = len(Q) - 1; base, L0 = spline(LINE, 1.0); m = len(base) - 1
    P = [true(p, height(L * i / m, L)) for i, p in enumerate(base)]
    Q, L = resample(fair(np.array(P), 60), 1.0)
step = 2.0; Q, L = resample(Q, step); n = len(Q) - 1
hs = [height(L * i / n, L) for i in range(n + 1)]
def tan(i): a, b = Q[max(0, i - 2)], Q[min(n, i + 2)]; d = b - a; return d / np.linalg.norm(d)
def nearest(p): d = np.hypot(Q[:, 0] - p[0], Q[:, 1] - p[1]); i = int(np.argmin(d)); return i, float(d[i])
out = {'p': [round(float(v), 2) for q in Q for v in q], 'h': [round(v, 3) for v in hs], 'w': 3.4, 'len': round(L, 1)}
# 觀景台（橢圓中心、長軸方向）和塔（橋面高度那一點、往外倒的方向）
for key, c, legs, tip in (('s', S(699, 365), (S(722.5, 436), S(755, 414)), S(942.5, 597.5)), ('n', N(687.5, 472.5), (N(630, 425), N(661, 401)), N(625, 261))):
    c = true(c, 9.9); i, d = nearest(c); t = tan(i); side = 1 if (c - Q[i]) @ np.array([-t[1], t[0]]) > 0 else -1
    m = true(((legs[0][0] + legs[1][0]) / 2, (legs[0][1] + legs[1][1]) / 2), 9.9); tp = true(tip, 46); j, dj = nearest(m)
    lean = np.array(tp) - np.array(m); ll = float(np.linalg.norm(lean))
    out[key] = {'plat': [round(float(v), 2) for v in c], 'at': i, 'side': side, 'mast': j}
    print(key, 'plat', np.round(c, 1), 's', round(i * L / n, 1), 'dist', round(d, 1), 'tan', np.round(t, 2), 'side', side, '| mast', np.round(m, 1), 's', round(j * L / n, 1), 'd', round(dj, 1), 'tip', np.round(tp, 1), 'lean', np.round(lean / ll, 2), round(ll, 1), 'dot tan', round(float(lean @ tan(j)) / ll, 2))
# 迴圈底下的墩（迴圈中央）、南岸的落地平台、北岸落地的圓環
out['loop'] = [round(v, 2) for v in S(366, 436)]
out['land'] = [round(v, 2) for v in true(S(557, 540), H0)]
out['ring'] = [round(v, 2) for v in true(N(1045, 346), H1)]
print('length', round(L, 1), 'max h', round(max(hs), 2), 'steepest 1:%.1f' % (1 / max(abs(hs[i + 1] - hs[i]) / (L / n) for i in range(n))), 'loop', out['loop'], 'land', out['land'], 'ring', out['ring'])
# 迴圈上下層交叉的地方淨高
for i in range(n + 1):
    for j in range(i + 15, n + 1):
        if math.hypot(*(Q[i] - Q[j])) < 1.3: print('cross', i, j, np.round(Q[i], 1), 'h', round(hs[i], 2), round(hs[j], 2), 'gap', round(hs[j] - hs[i], 2))
json.dump(out, open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'bridge.json'), 'w'))
