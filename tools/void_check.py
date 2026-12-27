#!/usr/bin/env python3
"""找地面的破洞：把天空換成洋紅色，沿著路緣石和水泥邊隨機挑點、每個點從四個角度拍，地平線以下出現洋紅色就是破洞。

  python3 -I tools/build.py N                      # 先打包（拍的是 dist/ 裡的遊戲）
  python3 -I tools/void_check.py [種子=1] [幾個點=12] [--flat]

預設只挑斜坡上的點（地面高度 0.6 公尺以上）；--flat 改成全地圖都挑。每個點四張，十二個點大約一分鐘。
印出「幾張、幾張有問題」和有問題的那幾張（洋紅色的像素數、檔名、位置）；圖在 shots/void<種子>_NN.jpg。
注意：從高處貼著地平線看得到地圖外的時候，地平線附近那一兩列偶爾會被算進去，要看圖確認。
"""
import json, math, os, random, re, subprocess, sys
import cv2
import numpy as np

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    seed = int(args[0]) if args else 1
    n = int(args[1]) if len(args) > 1 else 12
    flat = '--flat' in sys.argv
    D = json.load(open(os.path.join(HERE, 'js', 'data', 'kuching.json')))
    T = json.load(open(os.path.join(HERE, 'js', 'data', 'terrain.json')))
    x0, y0, S, nx, ny = T['x0'], T['y0'], T['step'], T['nx'], T['ny']
    H = [v / 100 for v in T['h']]

    def h(x, y):
        fx, fy = (x - x0) / S, (y - y0) / S
        i, j = math.floor(fx), math.floor(fy)
        if i < 0 or j < 0 or i >= nx - 1 or j >= ny - 1:
            return 0
        k = j * nx + i
        a, b, c, d = H[k], H[k + 1], H[k + nx], H[k + nx + 1]
        u, v = fx - i, fy - j
        return a + (b - a) * u + (d - b) * v if u >= v else a + (d - c) * u + (c - a) * v

    rnd = random.Random(seed)
    cand = []
    for kind in ('kerbs', 'lips'):
        for line in D[kind]:
            P = [(line[i], line[i + 1]) for i in range(0, len(line), 2)]
            for a, b in zip(P, P[1:]):
                L = math.hypot(b[0] - a[0], b[1] - a[1])
                mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
                if L < 1.5 or abs(mx) > D['hx'] - 15 or abs(my) > D['hy'] - 15 or (not flat and h(mx, my) < 0.6):
                    continue
                cand.append((mx, my, (b[0] - a[0]) / L, (b[1] - a[1]) / L))
    rnd.shuffle(cand)
    setup = ("__kr.scene.children.find(o => o.renderOrder === -10).material = new THREE.MeshBasicMaterial({color:0xff00ff, side:THREE.BackSide, depthWrite:false, fog:false}); __kr.scene.fog = null;"
             "window.eye3 = (x,z,tx,tz,up,tup) => { const c=__kr.camera; eye(x,z,tx,tz,up,tup); const d=new THREE.Vector3(); c.getWorldDirection(d);"
             " const p=new THREE.Vector3(c.position.x+d.x*1e5, c.position.y, c.position.z+d.z*1e5).project(c); return Math.round((1-p.y)/2*innerHeight); }; 1")
    steps, k = [["", setup]], 0
    for mx, my, ux, uy in cand[:n]:
        for side, dist, up in ((1, 3.2, 1.5), (-1, 3.2, 1.5), (1, 9, 0.7), (-1, 7, 3.0)):      # 車走的地面在左手邊：side = 1 是從馬路那一側看
            ang = rnd.uniform(-0.6, 0.6)
            ox = (-uy * side) * dist * math.cos(ang) + ux * dist * math.sin(ang)
            oy = (ux * side) * dist * math.cos(ang) + uy * dist * math.sin(ang)
            steps.append([f'void{seed}_{k:02d}', f'eye3({mx + ox:.2f},{-(my + oy):.2f},{mx:.2f},{-my:.2f},{up},0.0)'])
            k += 1
    sj = f'/tmp/void_steps_{seed}.json'
    json.dump(steps, open(sj, 'w'))
    out = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'tools', 'shot.py'), sj], capture_output=True, text=True, timeout=560).stdout
    bad, cnt = [], 0
    for line in out.splitlines():
        m = re.match(r'^(void\d+_\d+) (-?\d+)$', line.strip())
        if not m:
            continue
        name, hr = m.group(1), int(m.group(2))
        im = cv2.imread(os.path.join(HERE, 'shots', name + '.jpg'))
        if im is None:
            continue
        cnt += 1
        b, g, r = cv2.split(im)
        mag = (r > 170) & (b > 170) & (g < 120)
        mag[:max(0, min(720, hr + 6))] = False                                                   # 地平線以上是天空
        mag[440:720, 0:240] = False; mag[0:90, 0:280] = False; mag[0:60, 1070:1280] = False; mag[600:720, 380:900] = False   # 介面蓋住的地方
        c = int(mag.sum())
        if c:
            ys, xs = np.nonzero(mag)
            bad.append((c, name, int(xs.mean()), int(ys.mean())))
    print(f'{cnt} 張（{len(cand)} 個候選點裡挑 {min(n, len(cand))} 個）；地平線以下有洋紅色的 {len(bad)} 張：{sorted(bad, reverse=True)[:20]}')
    if cnt == 0:
        print(out[-1500:])


if __name__ == '__main__':
    main()
