#!/usr/bin/env python3
"""地勢：把 SRTM 的高度資料整理成遊戲用的地面高度（js/data/terrain.json）。

使用者 2026-12-27：「注意這個坡度，我也想要還原」（Jalan Borneo 往南是上坡）。

資料：tools/data/srtm_kuching.json——SRTM GL1 v3（30 公尺一格，NASA 的公開資料），2026-12-27 從 api.opentopodata.org 抓的，
      範圍是地圖四周各多 150 公尺。它量到的是「表面」的高度：樓房、樹冠都算在裡面，河面是 0。
做法：
  1. 扣掉建築的影響。在平坦的老城區比對過：SRTM ≈ 地面 + 0.5 ×（方圓 45 公尺的平均建築高度）+ 6.8。
  2. 河面不算；陸地上的值做一次平滑（一格多一點），把雜訊抹掉。
  3. 低於 2 公尺的起伏當成平地（老城區、浮羅岸本來就是平的，量到的 ±2 公尺是雜訊），超過的部分才算坡，接起來的地方是圓滑的；
     整體再打七五折，確定是平的地方（FLAT）壓平。
  4. 河岸 12 公尺內壓平（河水的高度是固定的，碼頭、河濱步道都在平地上），往內 45 公尺慢慢回到原本的高度。
  5. 地圖範圍外 40～140 公尺慢慢收回平地（外面的遠景是一大片平的）。
  6. 重新取樣成 10 公尺一格（遊戲的地面就是照這個格子切成一片一片的斜面，每一格沿著對角線切成兩個三角形）。
輸出：js/data/terrain.json = { x0, y0, step, nx, ny, h: [公分的整數, 一列一列（北往上：第 j 列是 y0 + j·step）] }
      座標是資料座標（東, 北）。格子點高度是 0 的地方就是平地。

用法：python3 -I tools/build_terrain.py js/data/kuching.json [除錯圖.png]
"""
import json, math, os, sys
import numpy as np
import cv2
from scipy import ndimage as ndi
from shapely.geometry import Polygon, Point, LineString
from shapely.prepared import prep

HERE = os.path.dirname(os.path.abspath(__file__))
STEP = 20.0                                   # 遊戲用的格子
K_BLD, SIG_BLD, BASE = 0.50, 45.0, 6.8       # SRTM ≈ 地面 + K_BLD × 平均建築高度 + BASE
DEAD, RAMP = 2.0, 2.0                         # 低於 DEAD 當平地；DEAD～DEAD+RAMP 之間圓滑地接起來
SCALE = 0.75                                  # 整體打七五折：高樓旁邊的值偏高（SRTM 被大樓頂上去，扣不乾淨），寧可平一點
SMOOTH = 1.4                                  # 平滑的範圍（SRTM 的格數）
BANK0, BANK1 = 12.0, 57.0                     # 離河岸多遠開始有坡、多遠回到原本的高度
EDGE0, EDGE1 = 40.0, 140.0                    # 地圖外多遠開始收、多遠收到平地
# 確定是平的地方（資料座標的多邊形）：邊界外 FLAT_BLEND 公尺內慢慢回到原本的高度。
# 河邊那一排酒店到 Jalan Tunku Abdul Rahman：使用者的兩張街景（Riverbank Suites 門口、Astana Wing 路口）裡這條路是平的，
# SRTM 在這裡被 Riverside Majestic、Riverbank Suites 那幾棟高樓頂高了五到八公尺。
FLAT = [
    ([(140, -95), (140, -178), (172, -160), (203, -161), (230, -152), (283, -166), (318, -192), (345, -230), (372, -250), (410, -232), (385, -150), (335, -95)], 75.0),
]
# 州議會（北岸）：蓋在河邊一座草丘上，草坡一路斜到水邊（使用者 2026-12-27 給的正面照）。SRTM 在這裡量到 +6（2000 年量的，州議會 2009 年才蓋好），
# 照片裡丘頂比水面高十公尺上下。丘頂整平在 8 公尺、半徑 90 公尺（模型的平台、字牆、樓梯都在這個範圍裡），再往外 30 公尺斜下去接回原本的高度
# ——朝河那一側剛好斜到河岸前面。
DUN_PAD = (8.0, 90.0, 30.0)
# 整平的場地（地標蓋在一塊平地上，周圍的坡接過來）：名稱（kuching.json 的 buildings[].n，或 '#編號'）→（高度, 外擴幾公尺, 再往外幾公尺慢慢接回原本的高度）。
# 外擴至少要一格的對角線那麼長（PADM）：外框碰到的每一格的四個角都要是同一個高度，外框裡面才會完全平。
PADM = STEP * 1.45
PADS = {
    'Fort Margherita': (6.2, PADM, 25.0),             # 瑪格麗塔堡在小山頭上
    "St. Thomas' Cathedral": (0.0, PADM, 30.0),       # 以下幾個在坡腳，原本就差不到一公尺半：整平成平地
    'Sheraton Kuching Hotel': (0.0, PADM, 30.0),
    'Tua Pek Kong Temple': (0.0, PADM, 20.0),
    'Pejabat Pos Besar Kuching': (0.0, PADM, 20.0),
    '#39823': (0.0, PADM, 20.0),
    'Grand Margherita Hotel': (0.0, PADM, 20.0),
    'Sarawak Plaza': (0.0, PADM, 20.0),
    'Tun Jugah Mall': (0.0, PADM, 20.0),
    'Wisma Hasil': (3.2, 8.0, 22.0),                  # 第 24 版：HASIL 蓋在高出東邊路面三公尺多的平台上（街景裡看得到擋土牆）
}
# 只整平門口那一塊（後面照舊埋進坡裡）：（多邊形, （高度, 外擴, 接回去的距離））
PADS['Merdeka Palace Hotel & Suites'] = PADS['Plaza Aurora'] = PADS['Plaza Merdeka'] = (0.0, PADM, 20.0)
PADS['Yayasan Sarawak Building'] = (0.0, PADM, 20.0)
PADS['SK St. Mary (M)'] = PADS['#3017'] = (2.0, PADM, 20.0)   # 聖瑪麗小學：操場地板和北面一樓要在地面上
PADS['#3014'] = (4.5, 10.0, 26.0)     # 婆羅洲文化博物館蓋在五公尺高的草坡平台上
PAD_POLYS = [
    ([(-482, 430), (-394, 430), (-394, 466), (-482, 466)], (7.0, 12.0, 45.0)),       # 總督府在北岸的草坡上
    ([(332, -223), (321, -229), (355, -298), (367, -292)], (0.0, 14.0, 26.0)),        # Wisma Bukit Mata 朝大路的騎樓
    ([(302, -182), (234, -167), (228, -194.5), (296, -209.5)], (0.0, 14.0, 26.0)),    # Riverside Majestic 的門廳
]
BRIDGE_PAD = (0.0, PADM, 25.0)                # 橋的南端落在平地上
RING_PAD = (5.0, 20.0, 16.0)                  # 橋的北端：落在州議會草丘旁邊一個高起來的圓環（照片裡橋是跨過河邊步道、落在坡上的）
TALL = {'Sheraton Kuching Hotel': 97, 'Hilton Kuching': 61, 'Riverside Majestic Hotel Astana Wing': 75, 'Riverbank Suites': 42,
        # 第 24 版：從街景量出來的真實高度（以前照 OSM 猜的樓層差很多，會讓旁邊的地面跟著高低不對）
        'Wisma Hasil': 70, 'Wisma Bukit Mata Kuching': 36, 'Riverside Shopping Complex': 34, 'UTC Kuching (Urban Transformation Centre)': 14,
        'Merdeka Palace Hotel & Suites': 45, 'Plaza Merdeka': 30, 'Plaza Aurora': 17, 'Harbour View Hotel': 48, 'PELITA Car Park Complex': 33, 'Abell Hotel': 24,
        'The Hills': 40, 'Lagenda': 25, 'Gateway Kuching': 60, '華商大廈': 40, 'SEGi College Sarawak': 24, 'Electra House': 20, 'Saujana Car Park Complex': 17,
        'Yayasan Sarawak Building': 18, 'Wisma Empire': 18, 'Sarawak Plaza': 28, 'Tun Jugah Mall': 32, 'Grand Margherita Hotel': 20, 'Borneo Cultures Museum': 30, 'The Marian': 9, 'City Inn': 14, 'Centrepoint Shopping Centre': 16, 'Sarawak Steamship': 8}


def unflat(f):
    return [(f[i], f[i + 1]) for i in range(0, len(f), 2)]


def smoothstep(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def main(path, debug=None):
    D = json.load(open(path, encoding='utf-8'))
    S = json.load(open(os.path.join(HERE, 'data', 'srtm_kuching.json')))
    G = np.array(S['z'], float)
    gx0, gy0, gs = S['x0'], S['y0'], S['step']
    ny, nx = G.shape
    xs = gx0 + gs * np.arange(nx)
    ys = gy0 + gs * np.arange(ny)
    HX, HY = D['hx'], D['hy']

    # 1. 建築高度的網格（5 公尺一格），抹開成「方圓 45 公尺的平均建築高度」
    R = 0.2
    X0, Y0, X1, Y1 = gx0 - 150, gy0 - 150, xs[-1] + 150, ys[-1] + 150
    W, H = int((X1 - X0) * R), int((Y1 - Y0) * R)
    Q = lambda p: (int(round((p[0] - X0) * R)), int(round((Y1 - p[1]) * R)))  # noqa: E731
    ras = np.zeros((H, W), np.float32)
    hb = lambda b: TALL.get(b.get('n'), b.get('lv', 2) * 3.6 + (2.5 if b['k'] == 'shophouse' else 0))  # noqa: E731
    for b in sorted(D['buildings'], key=hb):
        cv2.fillPoly(ras, [np.array([Q(p) for p in unflat(b['p'])], np.int32)], float(hb(b)))
    for hh in D.get('houses', []):
        x, y, rot, w, d = hh[:5]
        c, s = math.cos(rot), math.sin(rot)
        cv2.fillPoly(ras, [np.array([Q((x + c * lx - s * ly, y + s * lx + c * ly)) for lx, ly in ((-w / 2, -d / 2), (w / 2, -d / 2), (w / 2, d / 2), (-w / 2, d / 2))], np.int32)], 5.5)
    blur = cv2.GaussianBlur(ras, (0, 0), SIG_BLD * R)
    B = np.array([[blur[Q((x, y))[1], Q((x, y))[0]] for x in xs] for y in ys])

    # 2. 陸地（離河 25 公尺以上才算數；SRTM 一格 30 公尺，貼著河的格子會被河面拉低）
    so, no = unflat(D['south']), unflat(D['north'])
    south = Polygon(so + [(so[-1][0], -2000), (so[0][0], -2000)]).buffer(0)
    north = Polygon(no + [(no[-1][0], 2000), (no[0][0], 2000)]).buffer(0)
    water = Polygon(so + no[::-1]).buffer(0)
    ps, pn = prep(south.buffer(-25)), prep(north.buffer(-25))
    land = np.array([[ps.contains(Point(x, y)) or pn.contains(Point(x, y)) for x in xs] for y in ys])
    v = G - K_BLD * B - BASE
    m = land.astype(float)
    sm = ndi.gaussian_filter(np.where(land, v, 0.0), SMOOTH, mode='nearest') / np.maximum(ndi.gaussian_filter(m, SMOOTH, mode='nearest'), 1e-6)
    # 河面和河岸那一圈沒有值：用最近的陸地值補（之後反正會被河岸那一步壓平）
    idx = ndi.distance_transform_edt(~land, return_distances=False, return_indices=True)
    sm = sm[tuple(idx)] if not land.all() else sm

    # 6. 先放大到 10 公尺一格（三次內插），再做 3～5（門檻和遮罩在細的格子上做，邊界才圓滑）
    tx0, ty0 = math.floor(gx0 / STEP) * STEP, math.floor(gy0 / STEP) * STEP
    tnx, tny = int((xs[-1] - tx0) / STEP) + 1, int((ys[-1] - ty0) / STEP) + 1
    TX, TY = tx0 + STEP * np.arange(tnx), ty0 + STEP * np.arange(tny)
    gxm, gym = np.meshgrid((TX - gx0) / gs, (TY - gy0) / gs)
    fine = ndi.map_coordinates(sm, [gym, gxm], order=3, mode='nearest')
    t = fine - DEAD
    h = np.where(t <= 0, 0.0, np.where(t < RAMP, t * t / (2 * RAMP), t - RAMP / 2)) * SCALE
    # 確定是平的地方
    flats = [(Polygon(poly), bl) for poly, bl in FLAT]
    dun = D.get('special', {}).get('dun')
    for g, bl in flats:
        near = prep(g.buffer(bl + 1))
        for j, y in enumerate(TY):
            for i, x in enumerate(TX):
                if h[j, i] > 0 and near.contains(Point(x, y)):
                    h[j, i] *= smoothstep(g.distance(Point(x, y)) / bl)
    # 4. 河岸
    pw = prep(water.buffer(BANK1 + 1))
    bank = np.ones_like(h)
    for j, y in enumerate(TY):
        for i, x in enumerate(TX):
            if h[j, i] > 0 and pw.contains(Point(x, y)):
                bank[j, i] = smoothstep((water.distance(Point(x, y)) - BANK0) / (BANK1 - BANK0))
    h *= bank
    # 整平的場地（河岸那一步之後做：場地的高度是指定的）
    pads = []
    if dun:
        pads.append((Point(dun['x'], dun['y']), DUN_PAD))
    if not any(b['id'] == 3014 for b in D['buildings']):
        PADS.pop('#3014', None)      # 造型還沒做好、還沒放進地圖的
    for b in D['buildings']:
        key = b.get('n') if b.get('n') in PADS else '#%d' % b['id']
        if key in PADS:
            pads.append((Polygon(unflat(b['p'])).buffer(0), PADS[key]))
    bl_ = unflat(D['bridge']['p'])
    pads += [(Point(bl_[0]), BRIDGE_PAD), (LineString([D['bridge']['ring'], (-281.0, 248.0)]), RING_PAD)]   # 圓環到旁邊的涼亭
    assert len(pads) == len(PADS) + 2 + (1 if dun else 0), '有整平的場地在地圖資料裡找不到'
    pads += [(Polygon(q), v) for q, v in PAD_POLYS]
    for g, (lv, mg, bl) in pads:
        near = prep(g.buffer(mg + bl + 1))
        for j, y in enumerate(TY):
            for i, x in enumerate(TX):
                if near.contains(Point(x, y)):
                    w = 1 - smoothstep((g.distance(Point(x, y)) - mg) / bl)
                    h[j, i] = h[j, i] * (1 - w) + lv * w
    # 5. 地圖外
    dx = np.maximum(np.abs(TX) - HX, 0)[None, :]
    dy = np.maximum(np.abs(TY) - HY, 0)[:, None]
    h *= 1 - smoothstep((np.hypot(dx, dy) - EDGE0) / (EDGE1 - EDGE0))
    h[h < 0.03] = 0
    h[0, :] = h[-1, :] = 0
    h[:, 0] = h[:, -1] = 0
    # 河岸線經過的格子（連岸邊 3 公尺一起算）四個角都歸零：河岸的矮牆、碼頭、河濱步道都是照平地蓋的，岸邊那一格不能有坡
    wb = prep(water.buffer(3.0))
    from shapely.geometry import box as sbox
    zero = np.zeros_like(h, bool)
    for j in range(tny - 1):
        for i in range(tnx - 1):
            if (h[j, i] or h[j, i + 1] or h[j + 1, i] or h[j + 1, i + 1]) and wb.intersects(sbox(TX[i], TY[j], TX[i + 1], TY[j + 1])):
                zero[j:j + 2, i:i + 2] = True
    h[zero] = 0
    out = {'x0': tx0, 'y0': ty0, 'step': STEP, 'nx': tnx, 'ny': tny, 'h': [int(round(c * 100)) for row in h for c in row],
           'src': 'SRTM GL1 v3 (NASA, public domain) via api.opentopodata.org; processed by tools/build_terrain.py'}
    dst = os.path.join(os.path.dirname(os.path.abspath(path)), 'terrain.json')
    json.dump(out, open(dst, 'w'), separators=(',', ':'))
    nz = int((h > 0).sum())
    print(f'地勢 {tnx} × {tny} 格（{STEP:.0f} 公尺），有坡的格子點 {nz}（{nz * 100 / h.size:.0f}%），最高 {h.max():.1f} 公尺；寫到 {dst}（{os.path.getsize(dst) // 1024} kB）')
    if debug:
        F = 1.0
        img = cv2.resize(h[::-1].astype(np.float32), (int(tnx * STEP * F), int(tny * STEP * F)), interpolation=cv2.INTER_LINEAR)
        col = cv2.applyColorMap(np.clip(img / 20 * 255, 0, 255).astype(np.uint8), cv2.COLORMAP_TURBO)
        P = lambda p: (int((p[0] - tx0) * F), int((TY[-1] - p[1]) * F))  # noqa: E731
        for b in D['buildings']:
            cv2.polylines(col, [np.array([P(p) for p in unflat(b['p'])], np.int32)], True, (255, 255, 255), 1)
        for r in D['roads']:
            cv2.polylines(col, [np.array([P(p) for p in unflat(r['p'])], np.int32)], False, (0, 0, 0), 1)
        for lv in (0.05, 2, 4, 6, 8, 10, 12, 14):
            cs, _ = cv2.findContours((img >= lv).astype(np.uint8), cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
            cv2.drawContours(col, cs, -1, (255, 255, 255) if lv > 1 else (255, 0, 255), 1)
        cv2.rectangle(col, P((-HX, HY)), P((HX, -HY)), (0, 255, 255), 1)
        cv2.imwrite(debug, col)
    return out


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
