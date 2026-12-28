#!/usr/bin/env python3
"""主角坐在車裡會不會穿出去：python3 -I tools/cars/fit_check.py <人物的點.json> [車款…]
人物的點：坐在掀背車裡的主角，每個點 [x, y, z]（車身座標）。坐姿跟著駕駛座（hip）走，所以換車款只要平移。
印出每款車：頭、肩、膝、腳離車身內襯（車殼往裡 3.4 公分）最近幾公分；負的就是穿出去了。"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy  # noqa: F401,E402
import numpy as np  # noqa: E402
from surf import Body  # noqa: E402
from specs import SPECS, bodies  # noqa: E402
P = np.array(json.load(open(sys.argv[1])))
h0 = np.array(SPECS['hatch']()['hip'])
for n in sys.argv[2:] or SPECS:
    s = bodies(SPECS[n]())[0]; b = Body(s); h = np.array(s['hip'])
    Q = P - h0 + h
    d = -b.F(Q) - .034
    y = Q[:, 1] - h[1]
    r = {}
    for k, m in (('頭', y > .55), ('肩', (y > .25) & (y <= .55)), ('腰腿', (y > -.15) & (y <= .25)), ('腳', y <= -.15)):
        i = np.flatnonzero(m)[np.argmin(d[m])]; r[k] = f'{d[i] * 100:5.1f} 公分 @ {Q[i].round(2).tolist()}'
    print(n, r)
