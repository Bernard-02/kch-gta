#!/usr/bin/env python3
"""從 shell_check.py 倒出來的場景拍快照（不開瀏覽器、不排鎖、沒有貼圖）：洋紅 = 看到某個面的背面（遊戲裡是透明的）。
  python3 tools/shell_shot.py <代號> 輸出.jpg "x,y,z,看向x,y,z[,視角]" …      # 世界座標（z = −北）；--sv "東,北,方位,俯仰,離地高"  --hide：洋紅改畫成看穿後真的看到的樣子
"""
import json, math, os, subprocess, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def main():
    a = sys.argv[1:]; res = (640, 360); out = f'/tmp/shell_{a[0]}'; V = []
    for s in a[2:]:
        v = [float(q) for q in s.replace(' ', '').split(',')]; V.append(v[:6] + [v[6] if len(v) > 6 else 58, 0])
    np.array(V, 'f4').tofile(out + '/shot.bin')
    exe = '/tmp/shell_shotbin'; src = os.path.join(HERE, 'tools/shell_scan.c')
    if not os.path.exists(exe) or os.path.getmtime(exe) < os.path.getmtime(src): subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-pthread', src, '-lm', '-o', exe], check=True)
    subprocess.run([exe, out, str(res[0]), str(res[1]), '1', 'shot'], check=True)
    ims = [cv2.imread(f'{out}/shot_{i:02d}.ppm') for i in range(len(V))]
    for i, im in enumerate(ims): cv2.putText(im, str(i), (6, 22), 0, 0.7, (0, 0, 255), 2)
    k = 1 if len(ims) == 1 else 2 if len(ims) < 7 else 3
    while len(ims) % k: ims.append(np.full_like(ims[0], 255))
    cv2.imwrite(a[1], np.vstack([np.hstack(ims[i:i + k]) for i in range(0, len(ims), k)]), [1, 85])
main()
