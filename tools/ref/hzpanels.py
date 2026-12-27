import json, cv2, numpy as np, sys
D = json.load(open('/home/claude/kr-lead/js/data/kuching.json')); HX, HY = D['hx'], D['hy']; S = 2
enh = cv2.imread('/home/claude/scratch/mosaic_enh.png')
cand = np.load('/home/claude/scratch/veg_tree_hazy_86.npy')
F = 3.0   # 輸出每公尺幾個像素
def panel(name, x0, x1, y0, y1, extra=None):
    px0, px1 = int((x0 + HX) * S), int((x1 + HX) * S); py0, py1 = int((HY - y1) * S), int((HY - y0) * S)
    px0 = max(px0, 0)
    a = enh[py0:py1, px0:px1].copy(); m = cand[py0:py1, px0:px1]
    a = cv2.resize(a, None, fx=F / S, fy=F / S, interpolation=cv2.INTER_CUBIC); m = cv2.resize(m, None, fx=F / S, fy=F / S, interpolation=cv2.INTER_NEAREST)
    cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE); cv2.drawContours(a, cs, -1, (255, 0, 255), 1)
    ox = px0 / S - HX; oy = HY - py0 / S     # 這張圖左上角的資料座標
    for gx in range(int(np.ceil(x0 / 20)) * 20, int(x1) + 1, 20):
        u = int((gx - ox) * F); cv2.line(a, (u, 0), (u, a.shape[0]), (0, 255, 255) if gx % 100 == 0 else (0, 200, 200), 1)
        if gx % 40 == 0: cv2.putText(a, str(gx), (u + 2, 11), cv2.FONT_HERSHEY_SIMPLEX, 0.36, (0, 255, 255), 1, cv2.LINE_AA)
    for gy in range(int(np.ceil(y0 / 20)) * 20, int(y1) + 1, 20):
        v = int((oy - gy) * F); cv2.line(a, (0, v), (a.shape[1], v), (0, 255, 255) if gy % 100 == 0 else (0, 200, 200), 1)
        if gy % 40 == 0: cv2.putText(a, str(gy), (2, v - 2), cv2.FONT_HERSHEY_SIMPLEX, 0.36, (0, 255, 255), 1, cv2.LINE_AA)
    if extra:
        for (x, y, r) in extra:
            if x0 - r <= x <= x1 + r and y0 - r <= y <= y1 + r: cv2.circle(a, (int((x - ox) * F), int((oy - y) * F)), int(r * F), (0, 255, 0), 1)
    cv2.imwrite(f'/home/claude/scratch/hzp_{name}.jpg', a, [cv2.IMWRITE_JPEG_QUALITY, 86]); return a.shape
if __name__ == '__main__':
    extra = json.load(open('/home/claude/scratch/hazy_manual.json')) if len(sys.argv) > 1 else None
    for name, box in {'a1': (-765, -565, -10, 140), 'a2': (-565, -365, -10, 140), 'b1': (-765, -565, -160, -10), 'b2': (-565, -365, -160, -10),
                      'c1': (-765, -565, -310, -160), 'c2': (-565, -365, -310, -160), 'd1': (-765, -565, -395, -310), 'd2': (-565, -365, -395, -310)}.items():
        print(name, panel(name, *box, extra=extra))
