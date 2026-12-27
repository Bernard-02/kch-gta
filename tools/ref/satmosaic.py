# 把衛星圖的截圖（只當參考）拼成跟遊戲地圖同一個座標的俯視圖：1 px = 0.5 m，跟 mapplot.py 的 S=2 對得上
import json, math, glob, os, re
import numpy as np, cv2
PR = json.load(open('/home/claude/scratch/proj.json')); lat0, lon0, MX, MY = PR['lat0'], PR['lon0'], PR['MX'], PR['MY']
D = json.load(open('/home/claude/kr-lead/js/data/kuching.json')); HX, HY = D['hx'], D['hy']
S = 2.0
W, H = int(2 * HX * S), int(2 * HY * S)
Z = 19; N = 256 * 2 ** Z
FW, FH, CW, CH = 1224, 897, 1500, 1100
def merc_y(lat):
    p = math.radians(lat); return N * (1 - math.log(math.tan(p) + 1 / math.cos(p)) / math.pi) / 2
# 輸出每個像素的資料座標 → 經緯度
xs = (np.arange(W) + 0.5) / S - HX; ys = HY - (np.arange(H) + 0.5) / S
LON = lon0 + xs / MX; LAT = lat0 + ys / MY
WX = N * (LON + 180) / 360
PH = np.radians(LAT); WY = N * (1 - np.log(np.tan(PH) + 1 / np.cos(PH)) / np.pi) / 2
def valid_mask():
    m = np.ones((FH, FW), np.uint8)
    m[:, :64] = 0                    # 左邊的側欄
    m[:66, 64:965] = 0               # 搜尋框、分類按鈕
    m[:52, 1085:] = 0                # 登入
    m[806:, 68:150] = 0              # 圖層
    m[770:, 1080:] = 0               # 右下的控制鈕
    m[884:, :] = 0                   # 版權列
    m[858:886, 592:690] = 0          # 浮水印
    return m
def load_tiles(pattern='/home/claude/refs/sat/[AB][0-9]_*.jpg'):
    out = []
    for f in sorted(glob.glob(pattern)):
        m = re.match(r'([AB]\d)_([\d.]+)_([\d.]+)\.jpg', os.path.basename(f))
        if not m: continue
        im = cv2.imread(f); assert im.shape[:2] == (FH, FW), (f, im.shape)
        out.append((m.group(1), float(m.group(2)), float(m.group(3)), im))
    return out
def mosaic(tiles=None, off=(0.0, 0.0)):
    tiles = tiles or load_tiles()
    out = np.zeros((H, W, 3), np.uint8); best = np.full((H, W), -1.0, np.float32); src = np.full((H, W), -1, np.int16)
    vm0 = valid_mask()
    for k, (name, latc, lonc, im) in enumerate(tiles):
        cx = N * (lonc + 180) / 360; cy = merc_y(latc)
        u = ((WX - cx) * FW / CW + FW / 2 + off[0]).astype(np.float32)      # 每一欄
        v = ((WY - cy) * FH / CH + FH / 2 + off[1]).astype(np.float32)      # 每一列
        mapx = np.repeat(u[None, :], H, 0); mapy = np.repeat(v[:, None], W, 1)
        vm = vm0.copy()
        if name == 'B5': vm[340:395, 815:980] = 0   # 一塊廣告標籤
        warped = cv2.remap(im, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        ok = cv2.remap(vm, mapx, mapy, cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
        # 離這張圖的邊越遠越好
        score = np.minimum.reduce([mapx - 64, FW - 1 - mapx, mapy - 66, 884 - mapy]).astype(np.float32)
        take = (ok > 0) & (score > best)
        out[take] = warped[take]; best[take] = score[take]; src[take] = k
    return out, src
if __name__ == '__main__':
    out, src = mosaic()
    cv2.imwrite('/home/claude/refs/sat/mosaic.png', out)
    print(out.shape, 'covered %.1f%%' % (100 * (src >= 0).mean()), {int(k): int((src == k).sum()) for k in np.unique(src)})
