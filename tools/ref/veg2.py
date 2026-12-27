import json, cv2, numpy as np, math
D = json.load(open('/home/claude/kr-lead/js/data/kuching.json')); HX, HY = D['hx'], D['hy']; S = 2
un = lambda f: [(f[i], f[i + 1]) for i in range(0, len(f), 2)]
P = lambda p: (int(round((p[0] + HX) * S)), int(round((HY - p[1]) * S)))
J = cv2.imread('/home/claude/scratch/mosaic_dehaze.png').astype(np.float32)
raw = cv2.imread('/home/claude/refs/sat/mosaic.png')
t = np.load('/home/claude/scratch/trans.npy')
H, W = J.shape[:2]
valid = raw.sum(2) > 0
B, G, R = J[..., 0] + 1, J[..., 1] + 1, J[..., 2] + 1
exg = 2 * G - R - B
V = J.max(2)
land = np.zeros((H, W), np.uint8)
south = un(D['south'])
cv2.fillPoly(land, [np.array([P(p) for p in south + [(HX, -HY), (-HX, -HY)]], np.int32)], 1)
clear = np.clip((t - 0.62) / 0.22, 0, 1)                    # 0 = 霧很重、1 = 沒有霧
thr = 1.055 + 0.085 * clear                                 # 綠／紅 要超過多少才算植物
veg = (G / R > thr) & (G > B * 0.98) & (exg > 9) & (V < 128) & valid & (land > 0)
veg = cv2.medianBlur(veg.astype(np.uint8), 5)
veg = cv2.morphologyEx(veg, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
veg = cv2.morphologyEx(veg, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
Vs = cv2.GaussianBlur(V, (0, 0), 2.0)
tex = cv2.GaussianBlur(np.abs(V - Vs), (0, 0), 3.0)
lawn = (Vs > 74) & (tex < 8.0) & (G > B * 1.15)   # 亮、平、偏黃綠
lawn = cv2.morphologyEx((lawn & (veg > 0)).astype(np.uint8), cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
lawn = cv2.morphologyEx(lawn, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
tree = ((veg > 0) & (lawn == 0)).astype(np.uint8)
tree = cv2.morphologyEx(tree, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
grass = ((veg > 0) & (tree == 0)).astype(np.uint8)
np.save('/home/claude/scratch/veg_tree.npy', tree); np.save('/home/claude/scratch/veg_grass.npy', grass); np.save('/home/claude/scratch/veg_all.npy', veg)
print('tree m2', int(tree.sum() / 4), 'grass m2', int(grass.sum() / 4), 'veg m2', int(veg.sum() / 4), 'land m2', int((land & valid).sum() / 4))
ov = cv2.imread('/home/claude/scratch/mosaic_dehaze.png')
tint = ov.copy(); tint[tree > 0] = (0.5 * tint[tree > 0] + 0.5 * np.array([255, 0, 255])).astype(np.uint8); tint[grass > 0] = (0.5 * tint[grass > 0] + 0.5 * np.array([0, 255, 255])).astype(np.uint8)
cv2.imwrite('/home/claude/scratch/veg_tint.png', tint)
def crop(name, cx, cy, w, h, f=2):
    x, y = P((cx, cy)); a = ov[max(0, y - h):y + h, max(0, x - w):x + w]; b = tint[max(0, y - h):y + h, max(0, x - w):x + w]
    cv2.imwrite(f'/home/claude/scratch/veg_{name}.jpg', np.hstack([cv2.resize(a, None, fx=f, fy=f), cv2.resize(b, None, fx=f, fy=f)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
crop('museum', -60, -230, 150, 110); crop('thomas', -330, -290, 150, 110); crop('padang', -640, -290, 150, 110); crop('east', 620, -230, 150, 110); crop('court', -470, 20, 150, 110)
small = cv2.resize(tint, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA); cv2.imwrite('/home/claude/scratch/veg_tint_small.jpg', small[380:, :], [cv2.IMWRITE_JPEG_QUALITY, 88])
