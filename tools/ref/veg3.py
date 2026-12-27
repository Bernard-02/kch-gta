# 有霧的西半邊另外處理：先用地圖把建築和路扣掉，剩下的空地裡「比周圍暗、帶一點綠」的就是樹冠
import json, cv2, numpy as np
D = json.load(open('/home/claude/kr-lead/js/data/kuching.json')); HX, HY = D['hx'], D['hy']; S = 2
un = lambda f: [(f[i], f[i + 1]) for i in range(0, len(f), 2)]
P = lambda p: (int(round((p[0] + HX) * S)), int(round((HY - p[1]) * S)))
raw = cv2.imread('/home/claude/refs/sat/mosaic.png').astype(np.float32)
H, W = raw.shape[:2]; valid = raw.sum(2) > 0
def masks():
    bld = np.zeros((H, W), np.uint8)
    for b in D['buildings']: cv2.fillPoly(bld, [np.array([P(p) for p in un(b['p'])], np.int32)], 1)
    road = np.zeros((H, W), np.uint8); v = D['surf']['v']; ti = D['surf']['i']
    for i in range(0, len(ti), 3): cv2.fillPoly(road, [np.array([P((v[2 * ti[i + k]], v[2 * ti[i + k] + 1])) for k in range(3)], np.int32)], 1)
    land = np.zeros((H, W), np.uint8)
    cv2.fillPoly(land, [np.array([P(p) for p in un(D['south']) + [(HX, -HY), (-HX, -HY)]], np.int32)], 1)
    return bld, road, land
bld, road, land = masks()
np.save('/home/claude/scratch/m_bld.npy', bld); np.save('/home/claude/scratch/m_road.npy', road); np.save('/home/claude/scratch/m_land.npy', land)
open_ = (land > 0) & (cv2.dilate(bld, np.ones((5, 5), np.uint8)) == 0) & (cv2.dilate(road, np.ones((3, 3), np.uint8)) == 0) & valid
B, G, R = raw[..., 0] + 1, raw[..., 1] + 1, raw[..., 2] + 1
V = raw.max(2)
# 空地的局部平均亮度（只算空地）
w = open_.astype(np.float32)
num = cv2.GaussianBlur(V * w, (0, 0), 50); den = cv2.GaussianBlur(w, (0, 0), 50) + 1e-3
loc = num / den
dark = (V < loc * 0.93)
green = (G / R > 1.035) & (G > B * 0.99)
cand = (open_ & dark & green).astype(np.uint8)
cand = cv2.medianBlur(cand, 5)
cand = cv2.morphologyEx(cand, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
cand = cv2.morphologyEx(cand, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
np.save('/home/claude/scratch/veg_tree_hazy.npy', cand)
ov = cv2.imread('/home/claude/refs/sat/mosaic.png')
clahe = cv2.createCLAHE(clipLimit=3.0, tileGridSize=(8, 8))
lab = cv2.cvtColor(ov, cv2.COLOR_BGR2LAB); lab[..., 0] = clahe.apply(lab[..., 0]); enh = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)
cv2.imwrite('/home/claude/scratch/mosaic_enh.png', enh)
tint = enh.copy(); tint[cand > 0] = (0.5 * tint[cand > 0] + 0.5 * np.array([255, 0, 255])).astype(np.uint8)
tint[(open_ == 0) & valid] = (0.6 * tint[(open_ == 0) & valid]).astype(np.uint8)
def crop(name, cx, cy, w, h, f=2):
    x, y = P((cx, cy)); a = enh[max(0, y - h):y + h, max(0, x - w):x + w]; b = tint[max(0, y - h):y + h, max(0, x - w):x + w]
    cv2.imwrite(f'/home/claude/scratch/hz_{name}.jpg', np.hstack([cv2.resize(a, None, fx=f, fy=f), cv2.resize(b, None, fx=f, fy=f)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
crop('padang', -640, -290, 150, 110); crop('court', -470, 20, 150, 110); crop('gambier', -640, 60, 150, 110)
print('hazy cand m2 (x<-420):', int(cand[:, :int((HX - 420) * S)].sum() / 4))
