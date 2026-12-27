import json, cv2, numpy as np
D = json.load(open('/home/claude/kr-lead/js/data/kuching.json')); HX, HY = D['hx'], D['hy']; S = 2
P = lambda p: (int(round((p[0] + HX) * S)), int(round((HY - p[1]) * S)))
raw = cv2.imread('/home/claude/refs/sat/mosaic.png'); valid = raw.sum(2) > 0
enh = cv2.imread('/home/claude/scratch/mosaic_enh.png')
bld, road, land = (np.load(f'/home/claude/scratch/m_{k}.npy') for k in ('bld', 'road', 'land'))
H, W = raw.shape[:2]
open_ = (land > 0) & (cv2.dilate(bld, np.ones((5, 5), np.uint8)) == 0) & (cv2.dilate(road, np.ones((3, 3), np.uint8)) == 0) & valid
L = cv2.cvtColor(enh, cv2.COLOR_BGR2LAB)[..., 0].astype(np.float32)
Ls = cv2.GaussianBlur(L, (0, 0), 1.5)
w = open_.astype(np.float32)
loc = cv2.GaussianBlur(Ls * w, (0, 0), 70) / (cv2.GaussianBlur(w, (0, 0), 70) + 1e-3)
Bf, Gf, Rf = (raw[..., k].astype(np.float32) + 1 for k in range(3))
notred = (Gf >= Rf * 1.0)                      # 至少不偏紅
for kthr in (0.80, 0.86):
    cand = (open_ & (Ls < loc * kthr) & notred).astype(np.uint8)
    cand = cv2.medianBlur(cand, 7)
    cand = cv2.morphologyEx(cand, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    cand = cv2.morphologyEx(cand, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    np.save(f'/home/claude/scratch/veg_tree_hazy_{int(kthr*100)}.npy', cand)
    tint = enh.copy(); tint[cand > 0] = (0.5 * tint[cand > 0] + 0.5 * np.array([255, 0, 255])).astype(np.uint8)
    def crop(name, cx, cy, w_, h_, f=2):
        x, y = P((cx, cy)); a = enh[max(0, y - h_):y + h_, max(0, x - w_):x + w_]; b = tint[max(0, y - h_):y + h_, max(0, x - w_):x + w_]
        cv2.imwrite(f'/home/claude/scratch/hz{int(kthr*100)}_{name}.jpg', np.hstack([cv2.resize(a, None, fx=f, fy=f), cv2.resize(b, None, fx=f, fy=f)]), [cv2.IMWRITE_JPEG_QUALITY, 85])
    crop('padang', -640, -290, 150, 110); crop('court', -470, 20, 150, 110); crop('gambier', -640, 60, 150, 110); crop('thomasw', -490, -270, 150, 110)
    print(kthr, 'm2 x<-400:', int(cand[:, :int((HX - 400) * S)].sum() / 4))
