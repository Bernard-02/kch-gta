# 從參考俯視圖（只當參考、不進 repo）整理出「樹的位置和樹冠大小」「草地範圍」，寫到 tools/data/greens.json。
# 東邊（沒霧）用顏色自動找；西邊（x < -400，有霧）用「比周圍空地暗」找，再加上我對著放大圖手動補的、扣掉看錯的。
import json, cv2, numpy as np, math
D = json.load(open('/home/claude/kr-lead/js/data/kuching.json')); HX, HY = D['hx'], D['hy']; S = 2
un = lambda f: [(f[i], f[i + 1]) for i in range(0, len(f), 2)]
P = lambda p: (int(round((p[0] + HX) * S)), int(round((HY - p[1]) * S)))
Dm = lambda u, v: (u / S - HX, HY - v / S)
raw = cv2.imread('/home/claude/refs/sat/mosaic.png'); valid = raw.sum(2) > 0
H, W = raw.shape[:2]
bld, road, land = (np.load(f'/home/claude/scratch/m_{k}.npy') for k in ('bld', 'road', 'land'))
tree_c = np.load('/home/claude/scratch/veg_tree.npy'); lawn_c = np.load('/home/claude/scratch/veg_grass.npy'); tree_h = np.load('/home/claude/scratch/veg_tree_hazy_86.npy')
XS = int((HX - 400) * S)                       # x = -400 的那一欄
canopy = np.zeros((H, W), np.uint8)
canopy[:, XS:] = tree_c[:, XS:]; canopy[:, :XS] = tree_h[:, :XS]
def rect(m, x0, x1, y0, y1, val):
    a, b = P((x0, y1)), P((x1, y0)); m[max(a[1], 0):b[1], max(a[0], 0):b[0]] = val
# 西邊看錯的：電星大廈那一帶的樓影、獨立廣場草地上的一塊霧影
rect(canopy, -765, -565, -160, -10, 0); rect(canopy, -646, -608, -250, -224, 0)
# 手動補的樹冠（東, 北, 半徑）
MANUAL = [(-484, 10, 8), (-466, 33, 7), (-702, 130, 8), (-735, 108, 7), (-615, -280, 8), (-600, -291, 7), (-622, -296, 6), (-642, -331, 7), (-586, -310, 6)]
for x, y, r in MANUAL: cv2.circle(canopy, P((x, y)), int(r * S), 1, -1)
canopy[~valid] = 0; canopy[land == 0] = 0
# 樹幹可以站的地方：不在建築裡（離牆 2.5 m）、不在車道上（離路緣 1 m）
plant = ((land > 0) & valid & (cv2.dilate(bld, np.ones((11, 11), np.uint8)) == 0) & (cv2.dilate(road, np.ones((5, 5), np.uint8)) == 0)).astype(np.uint8)
C = canopy.copy(); trees = []
while len(trees) < 900:
    d = cv2.distanceTransform(C, cv2.DIST_L2, 5); d[plant == 0] = 0
    _, mx, _, loc = cv2.minMaxLoc(d)
    r = mx / S
    if r < 2.2: break
    r = min(r, 10.5)
    x, y = Dm(*loc); trees.append([round(x, 1), round(y, 1), round(r * 1.12, 1)])
    cv2.circle(C, loc, int(r * S * 0.97) + 1, 0, -1)
print('trees', len(trees), 'r>=7:', sum(1 for t in trees if t[2] >= 7), 'r 4.5-7:', sum(1 for t in trees if 4.5 <= t[2] < 7), 'r<4.5:', sum(1 for t in trees if t[2] < 4.5))
# 草地：看得出是草的 ∪ 大片樹林底下（樹冠連起來超過 500 m² 的）
n, lab, stats, _ = cv2.connectedComponentsWithStats(canopy, 8)
big = np.isin(lab, [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] >= 500 * S * S]).astype(np.uint8)
G = ((lawn_c > 0) & (np.arange(W)[None, :] >= XS)) | (big > 0)
lots = np.zeros((H, W), np.uint8)
for p in D['parking']: cv2.fillPoly(lots, [np.array([P(q) for q in un(p)], np.int32)], 1)
for dk in D.get('decks', []): cv2.fillPoly(lots, [np.array([P(q) for q in un(dk['p'])], np.int32)], 1)
for pz in D.get('plazas', []): cv2.fillPoly(lots, [np.array([P(q) for q in un(pz['p'])], np.int32)], 1)
G = (G & (land > 0) & valid & (cv2.dilate(road, np.ones((9, 9), np.uint8)) == 0) & (cv2.dilate(bld, np.ones((3, 3), np.uint8)) == 0) & (cv2.dilate(lots, np.ones((5, 5), np.uint8)) == 0)).astype(np.uint8)
G = cv2.morphologyEx(G, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (13, 13)))
G = cv2.morphologyEx(G, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
G = (G & (cv2.dilate(road, np.ones((9, 9), np.uint8)) == 0) & (bld == 0) & (cv2.dilate(lots, np.ones((5, 5), np.uint8)) == 0)).astype(np.uint8)
cs, hier = cv2.findContours(G, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
lawns = []
def simp(c, eps=1.6):
    a = cv2.approxPolyDP(c, eps, True)[:, 0, :]
    return [[round(u / S - HX, 1), round(HY - v / S, 1)] for u, v in a]
for i, c in enumerate(cs):
    if hier[0][i][3] != -1: continue                      # 洞，跟著外框處理
    if cv2.contourArea(c) < 120 * S * S: continue
    outer = simp(c)
    if len(outer) < 3: continue
    holes = []; j = hier[0][i][2]
    while j != -1:
        if cv2.contourArea(cs[j]) >= 40 * S * S:
            h = simp(cs[j], 1.2)
            if len(h) >= 3: holes.append(h)
        j = hier[0][j][0]
    lawns.append({'p': [v for q in outer for v in q], 'h': [[v for q in h for v in q] for h in holes]})
area = sum(cv2.contourArea(c) for i, c in enumerate(cs) if hier[0][i][3] == -1 and cv2.contourArea(c) >= 120 * S * S) / S / S
print('lawns', len(lawns), 'area m2', int(area), 'verts', sum(len(l['p']) // 2 + sum(len(h) // 2 for h in l['h']) for l in lawns), 'holes', sum(len(l['h']) for l in lawns))
json.dump({'note': '樹冠位置（東, 北, 樹冠半徑 m）和草地外框，2026-12-27 對著衛星圖整理的參考資料；衛星圖本身不在 repo 裡', 'trees': trees, 'lawns': lawns}, open('/home/claude/kr-lead/tools/data/greens.json', 'w'), ensure_ascii=False, separators=(',', ':'))
np.save('/home/claude/scratch/canopy_final.npy', canopy); np.save('/home/claude/scratch/lawn_final.npy', G)
