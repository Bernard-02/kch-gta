# 從參考俯視圖估「哪裡是樹、哪裡是草」。先去霧（西邊那幾張有一層灰霧），再用顏色和明暗分。
import json, cv2, numpy as np
im = cv2.imread('/home/claude/refs/sat/mosaic.png').astype(np.float32)
H, W = im.shape[:2]
valid = (im.sum(2) > 0)
# 暗通道：每個點三個顏色裡最小的，再取附近 (60 m) 的最小值 → 霧越濃越大
dark = im.min(2); dark[~valid] = 255
k = cv2.getStructuringElement(cv2.MORPH_RECT, (61, 61))
dmin = cv2.erode(dark, k)
dmin = cv2.GaussianBlur(dmin, (0, 0), 60)
A = 215.0                                   # 霧的顏色（接近白）
t = 1 - 0.92 * np.clip(dmin / A, 0, 1)      # 透光率
t = np.clip(t, 0.25, 1)
J = (im - A) / t[..., None] + A
J = np.clip(J, 0, 255)
cv2.imwrite('/home/claude/scratch/mosaic_dehaze.png', J.astype(np.uint8))
np.save('/home/claude/scratch/trans.npy', t)
small = cv2.resize(J.astype(np.uint8), None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA)
cv2.imwrite('/home/claude/scratch/dehaze_small.jpg', small[380:, :], [cv2.IMWRITE_JPEG_QUALITY, 88])
print('t range', float(t[valid].min()), float(t[valid].max()), 'mean west', float(t[700:1500, 0:800].mean()), 'mean east', float(t[700:1500, 2000:3000].mean()))
