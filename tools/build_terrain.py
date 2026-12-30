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
  6. 重新取樣成 20 公尺一格（遊戲的地面就是照這個格子切成一片一片的斜面，每一格沿著對角線切成兩個三角形）。
  7. 南岸（第 32 版起；使用者 2026-12-28：「我記得鳳山寺後面那邊的坡度沒有很低，是偏高的」）：第 3 步的門檻和七五折把真的山坡也壓掉一半
     （Jalan Bukit Mata 的頂上實際高 17 公尺，舊版只有 7.5）。改成以「沿路量到的真實高度」（tools/data/alt_kuching.json，一百多點）為準，
     SRTM 只當作量測點之間的形狀：south_field()。北岸照舊。
  8. 鳳山寺後面的山丘（WIN 這個範圍）另外用細的格子，而且地面可以有「斷崖」：Jalan Wawasan 是一條往上爬的馬路，南邊貼著八公尺高的擋土牆（牆上面是 The Marian 的平台），
     北邊的人行道外面掉下去三、四公尺是店屋的後巷。一張格子沒辦法在同一點有兩個高度，所以 WIN 裡面分成三張（路、南邊的山、北邊的後巷），
     用兩條線（W = 擋土牆、F = 後巷的牆）隔開：window()。立面（牆）由 js/lm/wawasan.js 照兩邊的高度差蓋。
  9. 希爾頓後面、壽山亭停車場那一塊（FINE；使用者 2026-12-28 晚上：「hilton那邊往下坡，右手邊應該是一個壽山亭停車場，跟一些比較高大的樹」）用 5 公尺的細格子：
     停車場是平的，南邊的 Jalan Bukit Mata 從比它高六公尺的地方繞下來，中間是長滿大樹的陡坡，北邊是一座小土丘：siew_san_teng()。
 11. 第 39 版以後：地圖擴充，格子變大（outer_field()）；老街區原本的格子點不動。
 10. 北岸（第 36 版）：沿路量到的九個點＋環景、空拍估的點（NORTH_ALT、CTRLN36），做法跟南岸一樣：north_field()。旗桿廣場、州議會前面的河岸各有一塊 2.5 公尺的細格子：dataran()、dun_front()。
輸出：js/data/terrain.json = { x0, y0, step, nx, ny, h: [公分的整數, 一列一列（北往上：第 j 列是 y0 + j·step）], win: {…見 window()} }
      座標是資料座標（東, 北）。格子點高度是 0 的地方就是平地。

用法：python3 -I tools/build_terrain.py js/data/kuching.json [除錯圖.png]
"""
import json, math, os, sys
import numpy as np
import cv2
from scipy import ndimage as ndi
from shapely.geometry import Polygon, Point, LineString
from shapely.prepared import prep
from shapely.ops import unary_union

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
    ([(140, -95), (140, -178), (172, -160), (203, -161), (230, -152), (283, -166), (318, -192), (345, -230), (372, -250), (410, -232), (385, -150), (335, -95)], 45.0),
]
# 州議會（北岸）：蓋在河邊一座草丘上，草坡一路斜到水邊（使用者 2026-12-27 給的正面照）。SRTM 在這裡量到 +6（2000 年量的，州議會 2009 年才蓋好），
# 照片裡丘頂比水面高十公尺上下。丘頂整平在 8 公尺、半徑 90 公尺（模型的平台、字牆、樓梯都在這個範圍裡），再往外 30 公尺斜下去接回原本的高度
# ——朝河那一側剛好斜到河岸前面。
DUN_PAD = (8.0, 90.0, 30.0)                   # 朝河那一面第 36 版起另外照同心圓做（dun_front()：看台、平台、深灰斜面）
# 整平的場地（地標蓋在一塊平地上，周圍的坡接過來）：名稱（kuching.json 的 buildings[].n，或 '#編號'）→（高度, 外擴幾公尺, 再往外幾公尺慢慢接回原本的高度）。
# 外擴至少要一格的對角線那麼長（PADM）：外框碰到的每一格的四個角都要是同一個高度，外框裡面才會完全平。
PADM = STEP * 1.45
PADS = {
    'Fort Margherita': (8.2, PADM, 25.0),             # 瑪格麗塔堡在小山頭上（比旗桿廣場高 2.4 公尺：2024 年的環景裡古堡的地面跟鏡頭齊平）
    "St. Thomas' Cathedral": (2.5, PADM, 25.0),       # 主教座堂的院子比老城區高兩、三公尺（McDougall 路口 +3、Wawasan 西口 +2）
    'Sheraton Kuching Hotel': (0.0, PADM, 30.0),
    'Tua Pek Kong Temple': (0.0, PADM, 20.0),
    'Pejabat Pos Besar Kuching': (0.0, PADM, 20.0),
    '#39823': (0.0, PADM, 20.0),
    'Grand Margherita Hotel': (0.0, PADM, 20.0),
    'Sarawak Plaza': (0.0, PADM, 20.0),
    'Tun Jugah Mall': (0.0, PADM, 20.0),
    'Wisma Hasil': (5.2, 8.0, 22.0),                  # 第 24 版：HASIL 蓋在高出東邊路面三公尺多的平台上（街景裡看得到擋土牆）
}
# 只整平門口那一塊（後面照舊埋進坡裡）：（多邊形, （高度, 外擴, 接回去的距離））
PADS['Merdeka Palace Hotel & Suites'] = PADS['Plaza Aurora'] = PADS['Plaza Merdeka'] = (0.0, PADM, 20.0)
PADS['Yayasan Sarawak Building'] = (0.0, PADM, 20.0)
PADS['SK St. Mary (M)'] = PADS['#3017'] = (1.0, PADM, 12.0)   # 聖瑪麗小學：操場地板和北面一樓要在地面上
PADS['#3014'] = (4.5, 10.0, 26.0)     # 婆羅洲文化博物館蓋在五公尺高的草坡平台上
PAD_POLYS = [
    ([(-482, 430), (-394, 430), (-394, 466), (-482, 466)], (7.0, 12.0, 45.0)),       # 總督府在北岸的草坡上
    ([(327.3, -221), (316.3, -227), (350.3, -296), (362.3, -290)], (0.0, 14.0, 26.0)),        # Wisma Bukit Mata 朝大路的騎樓
    ([(302, -182), (234, -167), (228, -194.5), (296, -209.5)], (0.0, 14.0, 14.0)),    # Riverside Majestic 的門廳
]
# 挖進山坡裡的建築：地面最高只到這裡（多邊形, 最高, 外擴, 接回去的距離）——希爾頓的裙樓屋頂（10 公尺高，有泳池、球場）不能被後面的山埋掉，正面的門廳（1.7）要露出來
CAPS = [
    ([(59.6, -303.9), (62.8, -342.4), (103.7, -342.7), (113.0, -295.6), (103.4, -284.3), (70.6, -287.6)], 8.4, 2.0, 14.0),
    ([(62.5, -242.2), (73.3, -244.6), (101.3, -225.6), (103.4, -214.3), (124, -201), (118, -238), (104, -262), (76, -264)], 1.5, 5.0, 15.0),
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


# ---------------------------------------------------------------- 南岸：照沿路量到的真實高度（第 32 版）
GP_L, GP_S, GP_N = 48.0, 3.0, 0.4             # 量測點之間的影響範圍（公尺）、起伏的大小、量測的誤差（整數公尺，± 0.5）
SOFT = 0.9                                    # 低於 0.35 公尺當平地，到這個高度以上才完全照量到的
# 路以外的地方：照街景、空拍估的（(東, 北), 高度）
CTRL = [
    # 鳳山寺後面的山丘：The Marian 的平台（擋土牆頂量到 +8.5）、主教府（在 The Marian 後面更高）、樹林、學校的球場、停車場、教堂墓地
    ((-266, -262), 8.5), ((-250, -270), 8.5), ((-245, -285), 8.0), ((-262, -288), 8.6), ((-285, -268), 8.0), ((-290, -290), 9.0), ((-305, -305), 9.6), ((-310, -322), 9.6), ((-330, -300), 8.4),
    ((-300, -262), 7.0), ((-320, -270), 6.6), ((-318, -238), 5.0), ((-335, -236), 4.4), ((-356, -234), 3.8), ((-345, -262), 5.2), ((-372, -250), 3.8), ((-385, -236), 3.3), ((-396, -262), 3.4),
    ((-365, -290), 5.2), ((-395, -300), 3.8), ((-420, -300), 3.0), ((-362, -322), 6.2), ((-342, -344), 7.6), ((-314, -344), 7.8), ((-290, -350), 6.0), ((-375, -350), 5.6), ((-296, -376), 5.0), ((-330, -392), 5.0),
    ((-236, -324), 1.0), ((-236, -300), 4.2), ((-254, -340), 1.0), ((-236, -364), 1.0), ((-236, -400), 1.0), ((-205, -330), 0.6), ((-212, -280), 0.0), ((-210, -262), 0.0), ((-268, -320), 5.6), ((-270, -345), 3.6),
]
CTRL2 = [
    # Jalan Bukit Mata、Jalan Borneo 那座小山：路跟路之間的樹林（大伯公廟後面、希爾頓後面）
    ((-10, -330), 4.0), ((15, -335), 6.5), ((30, -320), 6.0), ((60, -340), 10.0), ((85, -340), 12.0), ((-30, -300), 0.5), ((0, -300), 1.6), ((30, -285), 1.8),
]
# 馬路北邊的店屋街（Jalan Ewe Hai、Upper China Street）是平的：跟山丘隔著斷崖，分開來算
CTRLN = [((-217, -206), 0.0), ((-245, -194), 0.0), ((-262, -205), 0.2), ((-290, -180), 0.0), ((-300, -200), 0.3), ((-340, -185), 0.2), ((-345, -200), 0.4), ((-380, -182), 0.2), ((-400, -195), 0.6), ((-420, -185), 0.4)]
WIN = (-420.0, -340.0, -200.0, -180.0)        # 斷崖的範圍（東西南北都要在 STEP 的格線上）
PRIOR = lambda f: np.maximum(0.0, (f - 4.0) * 1.6)  # noqa: E731  SRTM（扣掉建築之後）→ 地面：量測點上比對過，山頂被抹平了、坡腳被抬高了
XWAW = lambda x, y: -400 < x < -205 and -250 < y < -205    # noqa: E731  Jalan Wawasan 上的量測點：路跟旁邊的地面有斷崖，不能拿來推旁邊的地面


def gp_fit(pts, prior):
    """高斯過程（克利金）：pts = [(東, 北, 高度)]，prior(x, y) = SRTM 給的底。回傳 f(X, Y)（陣列）"""
    P = np.array([p[:2] for p in pts], float)
    r = np.array([p[2] for p in pts], float) - prior(P[:, 0], P[:, 1])
    k = lambda A, B_: GP_S ** 2 * np.exp(-((A[:, None, 0] - B_[None, :, 0]) ** 2 + (A[:, None, 1] - B_[None, :, 1]) ** 2) / (2 * GP_L ** 2)) * 0.5 \
        + GP_S ** 2 * 0.5 * np.exp(-np.hypot(A[:, None, 0] - B_[None, :, 0], A[:, None, 1] - B_[None, :, 1]) / GP_L)  # noqa: E731
    w = np.linalg.solve(k(P, P) + GP_N ** 2 * np.eye(len(P)), r)

    def f(X, Y):
        X, Y = np.broadcast_arrays(np.asarray(X, float), np.asarray(Y, float))
        A = np.stack([X.ravel(), Y.ravel()], 1)
        return (prior(A[:, 0], A[:, 1]) + k(A, P) @ w).reshape(X.shape)
    return f


def soft(h):
    """小於 0.35 公尺當平地（老城區要完全平），平滑地接到原本的高度"""
    return np.where(h <= 0.35, 0.0, np.where(h >= SOFT, h, (h - 0.35) * (SOFT / (SOFT - 0.35)) * (np.maximum(h - 0.35, 0) / (SOFT - 0.35)) ** 0.35))


def south_field(fine, TX, TY):
    from scipy.interpolate import RegularGridInterpolator
    A = json.load(open(os.path.join(HERE, 'data', 'alt_kuching.json')))['p']
    srtm = RegularGridInterpolator((TY, TX), fine, bounds_error=False, fill_value=0.0)
    prior = lambda X, Y: PRIOR(srtm(np.stack([Y, X], -1)))  # noqa: E731
    flats = [Polygon(q) for q, _ in FLAT]
    pts = [(x, y, 0.0 if any(g.contains(Point(x, y)) for g in flats) else max(0.0, z)) for x, y, z in A if y < 100 and not XWAW(x, y)]
    P = lambda L: [(x, y, z) for (x, y), z in L]  # noqa: E731
    hill, north = gp_fit(pts + P(CTRL) + P(CTRL2), prior), gp_fit(pts + P(CTRLN) + P(CTRL2), lambda X, Y: np.where((Y > -215) & (X < -205), 0, prior(X, Y)))

    def f(X, Y):
        X, Y = np.broadcast_arrays(np.asarray(X, float), np.asarray(Y, float))
        w = np.where(X < -190, smoothstep((Y + 236) / 32), 0)      # 店屋街那一側用北邊的
        return soft(hill(X, Y) * (1 - w) + north(X, Y) * w)
    return f, pts + P(CTRL) + P(CTRL2), prior


# ---------------------------------------------------------------- 鳳山寺後面的山丘：有斷崖的那一塊
# 路面（Jalan Wawasan）沿著東西向的高度、後巷的高度、擋土牆頂的地面高度：(東, 高度)
R_ROAD = [(-420, 1.35), (-410, 1.2), (-400, 1.15), (-390, 1.3), (-380, 1.6), (-370, 2.05), (-360, 2.55), (-350, 3.0), (-340, 3.4), (-330, 3.8), (-320, 4.2), (-310, 4.55), (-300, 4.85), (-290, 5.05), (-280, 5.05), (-270, 4.8), (-260, 4.25), (-250, 3.5), (-240, 2.75), (-230, 1.95), (-220, 1.2), (-210, 0.55), (-200, 0.0)]
R_LANE = [(-350, 3.0), (-340, 2.5), (-330, 2.05), (-320, 1.65), (-310, 1.3), (-300, 1.05), (-290, 0.95), (-280, 0.95), (-270, 1.0), (-260, 1.15), (-250, 1.5), (-240, 1.8), (-230, 1.95)]
R_WALL = [(-228, 8.4), (-236, 8.45), (-246, 8.45), (-256, 8.45), (-262, 8.2), (-268, 7.3), (-274, 6.6), (-280, 6.1), (-286, 5.75), (-295, 5.35), (-310, 4.95), (-325, 4.5), (-340, 4.05), (-354, 3.65), (-366, 3.45), (-380, 3.35), (-390, 3.3), (-398, 2.9), (-406, 2.0), (-412, 1.55)]
WRAMP = [(-203.0, 0.0), (-228.0, 8.45), (-242.5, 8.45)]       # 沿著擋土牆內側往上爬的有頂走廊（從 The Granary 前面的院子到 The Marian 的門樓）
MARIAN = [(-256.7, -291.8), (-229.5, -273.8), (-240, -256), (-237.5, -252.5), (-240, -245.0), (-251, -241.5), (-279.0, -259.8)]
GRANARY = [(-222.0, -296.5), (-222.0, -260.5), (-200, -259.0), (-200, -296.5)]
COURTS = [(-256, -308), (-217, -308), (-217, -340), (-256, -340)]
# 路緣石的位置（照 build_roads.py 算出來的量的；路形再改的話要重新對）：往西的車道的南緣、北邊人行道外緣（後巷的南緣）
LIP_S = [(-438.3, -239.2), (-424.3, -239.4), (-423.6, -239.3), (-408.2, -234.5), (-407.7, -234.2), (-392.7, -224.1), (-392.0, -223.7), (-376.7, -218.4), (-375.9, -218.2), (-366.5, -217.7), (-354.2, -219.7), (-252.6, -238.5), (-214.5, -250.6), (-187.4, -256.2), (-179.7, -258.7)]
LIP_N = [(-342.0, -206.64), (-330.0, -209.0), (-320.0, -210.99), (-310.0, -212.98), (-298.6, -215.25), (-290.0, -217.21), (-280.0, -219.48), (-266.5, -222.56), (-256.0, -224.71), (-246.2, -226.71), (-238.0, -230.39)]
W_OFF = 2.8                                   # 擋土牆離路緣石多遠


def window(D, base, field_pts, prior):
    """斷崖那一塊。base(X, Y) = 外面那張格子的高度（四邊要跟它一樣高）。回傳 terrain.json 的 win"""
    x0, y0, x1, y1 = WIN
    south = LIP_S
    W = [(round(a, 2), round(b, 2)) for a, b in LineString(sorted(south)).parallel_offset(W_OFF, 'right', join_style=2).coords]
    W = sorted(W)
    F = [(-350.0, -208.7)] + [(x, round(y - 0.28, 2)) for x, y in LIP_N] + [(-230.0, -233.8)]
    yat = lambda L, x: float(np.interp(x, [q[0] for q in L], [q[1] for q in L]))  # noqa: E731
    lin = lambda T, X: np.interp(X, [q[0] for q in sorted(T)], [q[1] for q in sorted(T)])  # noqa: E731

    def sheet(sx0, sy0, sx1, sy1, st):
        X = sx0 + st * np.arange(int(round((sx1 - sx0) / st)) + 1)
        Y = sy0 + st * np.arange(int(round((sy1 - sy0) / st)) + 1)
        return X, Y, np.meshgrid(X, Y)
    out = []
    # 路：東西向照 R_ROAD，南北向同高；安全島往北 18 公尺內接回外面的地面
    X, Y, (GX, GY) = sheet(x0, -270.0, x1, y1, 10.0)
    A = base(GX, GY)
    fy = np.array([yat(F, x) if -350 <= x <= -230 else yat(W, x) + 17.0 for x in X])
    w = smoothstep((GY - fy[None, :] - 2) / 20)
    R = lin(R_ROAD, GX) * (1 - w) + A * w
    edge = (GX == x0) | (GX == x1) | (GY == y1)
    R[edge] = A[edge]
    out.append((X, Y, R))
    # 後巷：巷子（安全島往北 6 公尺）同高，再往北接回去；兩頭跟路那一張一樣
    X2, Y2, (GX2, GY2) = sheet(-350.0, -250.0, -230.0, y1, 10.0)
    A2 = base(GX2, GY2)
    fy2 = np.array([yat(F, x) for x in X2])
    w2 = smoothstep((GY2 - fy2[None, :] - 5) / 20)
    N = lin(R_LANE, GX2) * (1 - w2) + A2 * w2
    for i, x in enumerate(X2):
        if x in (-350.0, -230.0):
            i1 = int(round((x - x0) / 10))
            for j, y in enumerate(Y2):
                N[j, i] = R[int(round((y + 270) / 10)), i1]
    N[GY2 == y1] = A2[GY2 == y1]
    # 山：5 公尺一格
    X3, Y3, (GX3, GY3) = sheet(x0, y0, x1, -210.0, 5.0)
    g = gp_fit(field_pts + [(x, yat(W, x), z) for x, z in R_WALL], prior)
    Hh = soft(g(GX3, GY3))
    # 牆邊 14 公尺內照 R_WALL
    wy = np.array([yat(W, x) for x in X3])
    near = 1 - smoothstep((np.abs(GY3 - wy[None, :]) - 4) / 12)
    near = np.where(GX3 > -226, 0, near)
    Hh = Hh * (1 - near) + lin(R_WALL, GX3) * near
    for poly, lv, mg, bl in ((MARIAN, 8.45, 1.5, 9.0), (COURTS, 1.0, 1.0, 11.0), (GRANARY, 0.0, 0.6, 9.0)):
        G = Polygon(poly)
        d = np.array([[G.distance(Point(x, y)) for x in X3] for y in Y3])
        k = 1 - smoothstep((d - mg) / bl)
        Hh = Hh * (1 - k) + lv * k
    Hh[Hh < 0.03] = 0
    A3 = base(GX3, GY3)
    e = np.minimum(np.minimum(GX3 - x0, x1 - GX3), GY3 - y0)
    k = 1 - smoothstep(e / 14)
    Hh = Hh * (1 - k) + A3 * k
    sheets = [out[0], (X2, Y2, N), (X3, Y3, Hh)]
    # 一條一條的直條（東西向的分段點 = 兩條線的每一個轉折），由南往北
    bx = sorted({x0, x1, -350.0, -230.0} | {q[0] for q in W if x0 < q[0] < x1} | {q[0] for q in F})
    bx = [b for i, b in enumerate(bx) if i == 0 or b - bx[i - 1] > 0.05]
    slabs = []
    for a, b in zip(bx, bx[1:]):
        w_ = [round(yat(W, a), 3), round(yat(W, b), 3)]
        if -350 <= a and b <= -230:
            slabs.append([a, b, [[y0, y0], w_, [round(yat(F, a), 3), round(yat(F, b), 3)], [y1, y1]], [2, 0, 1]])
        else:
            slabs.append([a, b, [[y0, y0], w_, [y1, y1]], [2, 0]])
    clipL = lambda L, a, b: [(a, round(yat(L, a), 3))] + [q for q in L if a < q[0] < b] + [(b, round(yat(L, b), 3))]  # noqa: E731
    return {'box': [x0, y0, x1, y1], 'slabs': slabs, 'W': clipL(W, x0, x1), 'F': F, 'ramp': WRAMP,
            'sheets': [{'x0': float(X_[0]), 'y0': float(Y_[0]), 'step': float(X_[1] - X_[0]), 'nx': len(X_), 'ny': len(Y_), 'h': [int(round(c * 100)) for row in Z for c in row]} for X_, Y_, Z in sheets]}


# ---------------------------------------------------------------- 壽山亭停車場、Jalan Bukit Mata 下坡（第 33 版）
FINE_BM = (-60.0, -400.0, 60.0, -280.0)       # 範圍：四邊都要在 STEP 的格線上
BM_ROAD = [(122, -371, 17), (93.5, -370, 15), (62.5, -366.6, 12.05), (42.7, -365.9, 10), (33, -366.5, 9), (22, -367.9, 7.9), (12, -369, 6.9), (2, -369.2, 5.9), (-7, -367.7, 4.9), (-14, -364.8, 4.0), (-21, -360.2, 3.1), (-27.5, -354.2, 2.25), (-32.5, -347.2, 1.65), (-36.8, -341, 1.2), (-43.6, -327, 0.55), (-52, -313.5, 0.12), (-60, -300.5, 0)]
HOKKIEN = [(-71.0, -360.5), (-60.0, -344.6), (-46.0, -344.8), (-23.2, -368.6), (-19.5, -373.0), (-10.5, -376.0), (-10.5, -386.0), (-25.0, -389.5)]   # 停車場對面的福建公會、John's Place 那一排，跟東邊的停車空地：一整塊平的，比彎道的馬路低（使用者 2026-12-28 給的 2026-02 街景）
HOK_Z = 1.45
SST_LOT = [(-37.2, -325.4), (-34.7, -336.0), (-30.6, -343.6), (-20.1, -349.5), (14, -353.0), (33.8, -352.6), (40.7, -332.2), (-27.4, -308.9)]


def siew_san_teng(D, base):
    x0, y0, x1, y1 = FINE_BM
    st = 2.5
    X, Y = np.arange(x0, x1 + 1, st), np.arange(y0, y1 + 1, st)
    GX, GY = np.meshgrid(X, Y)
    A = base(GX, GY)
    Z = A.copy()
    pts = [[Point(x, y) for x in X] for y in Y]
    # 停車場北邊、東邊的小土丘（街景：長滿爬藤和樹的坡，比停車場高五、六公尺）
    for cx, cy, sx, sy, top in ((20, -300, 22, 13, 6.4), (47, -322, 11, 20, 8.0), (-8, -293, 16, 9, 3.4)):
        Z = np.maximum(Z, top * np.exp(-(((GX - cx) / sx) ** 2 + ((GY - cy) / sy) ** 2)))
    lot = Polygon(SST_LOT)
    d = np.array([[lot.distance(p) for p in r] for r in pts])
    k = 1 - smoothstep((d - 3.6) / 7.0)
    Z = Z * (1 - k) + (1.75 + (GX + 37) / 78 * 0.75) * k                      # 停車場：往東微微升高
    hok = Polygon(HOKKIEN)
    d = np.array([[hok.distance(p) for p in r] for r in pts])
    k = 1 - smoothstep((d - 1.5) / 9.0)
    Z = Z * (1 - k) + HOK_Z * k
    line = LineString([q[:2] for q in BM_ROAD])
    s_at = [line.project(Point(q[:2])) for q in BM_ROAD]
    d = np.array([[line.distance(p) for p in r] for r in pts])
    hr = np.array([[np.interp(line.project(p), s_at, [q[2] for q in BM_ROAD]) for p in r] for r in pts])
    north = np.array([[LineString([line.interpolate(max(0, line.project(p) - 0.5)), line.interpolate(line.project(p) + 0.5)]).coords for p in r] for r in pts])
    side = (north[:, :, 1, 0] - north[:, :, 0, 0]) * (GY - north[:, :, 0, 1]) - (north[:, :, 1, 1] - north[:, :, 0, 1]) * (GX - north[:, :, 0, 0])   # < 0：行車方向的右手邊（停車場那一側）
    w = smoothstep((GX + 12) / 18)                                             # 左邊：Lagenda 前面緩緩下去；到福建公會那一排前面收得很快（樓就在路邊）
    k = 1 - smoothstep((d - np.where(side < 0, 6.4, 4.4 + 3.6 * w)) / np.where(side < 0, 6.0, 5.4 + 6.6 * w))    # 右邊：人行道外面就開始往下掉
    Z = Z * (1 - k) + hr * k
    for b in D['buildings']:                                                   # 大伯公廟的院子不動
        if b.get('n') == 'Tua Pek Kong Temple':
            g = Polygon(unflat(b['p'])).buffer(3.0)
            Z = np.where([[g.contains(p) for p in r] for r in pts], A, Z)
    e = np.minimum(np.minimum(GX - x0, x1 - GX), np.minimum(GY - y0, y1 - GY))
    k = 1 - smoothstep(e / 10)
    Z = Z * (1 - k) + A * k
    Z[Z < 0.03] = 0
    return {'box': list(FINE_BM), 'x0': x0, 'y0': y0, 'step': st, 'nx': len(X), 'ny': len(Y), 'h': [int(round(c * 100)) for row in Z for c in row]}


# Riverside Majestic 前面（第 36 版）：架高的停車平台（比馬路高約 0.95 公尺）、東西兩頭的斜坡、酒店前庭；平台白牆下面是比人行道低 1.9 公尺的通道，半地下的店開在那裡。
# 三張格子：S = 平台、前庭、東邊的停車場；P = 低的通道；N = 人行道（0）。分界線＝majestic.json 的 wall、pit，立面由 js/lm/majestic_front.js 蓋。
# 高度是街景反算的：平台欄杆腳 +0.95～1.15、主樓東北角的地面 +0.85、停車場最裡面的牆腳 +0.7、通道 −1.9。
MAJ_BOX = (200.0, -240.0, 340.0, -140.0)


def majestic(D, base):
    M = D['maj']; x0, y0, x1, y1 = MAJ_BOX
    ramp = lambda t: np.clip(t, 0, 1)   # noqa: E731
    X, Y = np.arange(x0, x1 + 1, 4.0), np.arange(y0, y1 + 1, 4.0); GX, GY = np.meshgrid(X, Y); A = base(GX, GY)
    K = LineString([(301.4, -180), (301.6, -188), (306, -191.2), (312.5, -195), (320, -196), (327, -201.2), (335.3, -210.8), (340, -219.6), (346, -232)])
    d = np.array([[K.distance(Point(x, y)) for x in X] for y in Y])
    def side(L, P):                             # 帶正負的距離：折線行進方向的右手邊為正
        ln = LineString(L); out = np.zeros_like(GX)
        for j in range(len(Y)):
            for i in range(len(X)):
                p = Point(X[i], Y[j]); s = ln.project(p); a, b = ln.interpolate(max(0, s - 0.5)), ln.interpolate(s + 0.5)
                c = (b.x - a.x) * (Y[j] - a.y) - (b.y - a.y) * (X[i] - a.x); out[j, i] = -math.copysign(ln.distance(p), c)
        return out
    e_isle = side([(320, -187), (306, -193.2), (292, -199.6), (276, -207)], None)          # 北邊（平台車道）為正
    e_pl = side([(296, -224), (301.2, -218.7), (309.4, -207.8), (313.2, -197.6), (314, -190)], None)      # 右手邊＝東南（停車場）為正
    deck = 1.1 * ramp((d - 2.5) / 10.5); court = 1.0 * ramp((d - 4) / 15); lot = 0.8 * ramp((d - 4) / 36)
    k = smoothstep((e_isle + 2) / 4); h = deck * k + court * (1 - k)
    k = smoothstep((e_pl + 2.5) / 4.5); h = h * (1 - k) + lot * k
    h = np.where(GX < 278, 1.1, h) * ramp((GX - 208) / 22)
    h = np.where((side([(301.4, -140)] + list(K.coords)[1:], None) < 0) & (GX > 296) | (d < 2.5) & (GX > 296), 0, h)      # 馬路、路緣那一側是平的
    ysouth = np.array([[-226.0 if x > 236 else -212.0 for x in X] for y in Y]); w = 1 - smoothstep((GY - ysouth) / 15)     # 大樓底下慢慢接回原本的坡（看不到）
    w = np.where(GX >= 284, 1 - smoothstep((GY + 240) / 11), w)
    h = h * (1 - w) + A * w
    kx = smoothstep((GX - x0) / 8); h = h * kx + A * (1 - kx)
    north = np.array([[y > np.interp(x, [q[0] for q in M['kerb']], [q[1] for q in M['kerb']]) + 6 for x in X] for y in Y]); h = np.where(north & (GX > 208), 0, h)
    h[0, :] = A[0, :]; h[-1, :] = A[-1, :]; h[:, 0] = A[:, 0]; h[:, -1] = A[:, -1]
    PX, PY = np.arange(260.0, 303, 2.0), np.arange(-194.0, -165, 2.0)
    hp = np.array([[-1.9 * ramp((298.0 - x) / 11.0) for x in PX] for y in PY])
    N = np.zeros((2, 2))
    cm = lambda Z: [int(round(c * 100)) for row in Z for c in row]   # noqa: E731
    sheets = [{'x0': x0, 'y0': y0, 'step': 4.0, 'nx': len(X), 'ny': len(Y), 'h': cm(h)}, {'x0': 260.0, 'y0': -194.0, 'step': 2.0, 'nx': len(PX), 'ny': len(PY), 'h': cm(hp)}, {'x0': x0, 'y0': y0, 'step': 140.0, 'nx': 2, 'ny': 2, 'h': cm(N)}]
    W, Q = M['wall'], M['pit']; at = lambda L, x: float(np.interp(x, [q[0] for q in L], [q[1] for q in L]))   # noqa: E731
    xs = sorted({x0, x1, *(q[0] for q in W), *(q[0] for q in Q)}); slabs = []
    for a, b in zip(xs, xs[1:]):
        m = (a + b) / 2; L, ks = [[y0, y0]], [0]; e = 1e-6
        if W[0][0] < m < W[-1][0]:
            L.append([round(at(W, a), 3), round(at(W, b), 3)])
            if Q[0][0] < m < Q[-1][0]: ks.append(1); L.append([round(at(Q, a + e), 3), round(at(Q, b - e), 3)])
            ks.append(2)
        slabs.append([a, b, L + [[y1, y1]], ks])
    return {'box': list(MAJ_BOX), 'sheets': sheets, 'slabs': slabs}


# ---------------------------------------------------------------- 北岸（第 36 版）
# 沿路讀到的海拔（Google 地球，整數公尺，老城區 = 0）：以前的門檻＋七五折把這座山壓低了三分之一（東 9、北 327 真的是 +16，舊版 8.6）。
NORTH_ALT = [((-31, 234), 15), ((-73, 137), 6), ((34, 292), 16), ((52, 254), 16), ((67, 240), 15), ((95, 239), 14), ((-3, 355), 16), ((-14, 414), 16), ((9, 327), 16)]
# 路以外的地方照環景、空拍估的：旗桿廣場（古堡的地面跟廣場上 2.2 公尺高的鏡頭齊平 → 高 2.4 公尺左右）、廣場南邊的草坡、樹林
CTRLN36 = [((-102, 67), 5.8), ((-90, 80), 6.1), ((-60, 90), 6.9), ((-40, 102), 7.5), ((-82, 114), 5.9), ((-110, 108), 5.5), ((-60, 64), 7.0), ((-36, 72), 7.8), ((0, 95), 8.2), ((0, 50), 6.0), ((-60, 32), 3.4), ((0, 20), 2.6),
           ((-125, 101), 5.4), ((-44, 158), 9.6), ((-96, 160), 7.4), ((-60, 200), 11.5), ((40, 100), 6.0), ((60, 60), 3.6), ((107, 199), 9.5), ((147, 158), 5.0)]


def north_field(srtm_grid, TX, TY):
    from scipy.interpolate import RegularGridInterpolator
    srtm = RegularGridInterpolator((TY, TX), srtm_grid, bounds_error=False, fill_value=0.0)
    prior = lambda X, Y: np.maximum(0.0, srtm(np.stack([Y, X], -1)) - 1.6)  # noqa: E731  北岸沒有高樓：SRTM 扣掉樹冠的一公尺多就是地面
    pts = [(x, y, z) for (x, y), z in NORTH_ALT + CTRLN36]
    f = gp_fit(pts, prior)
    print('北岸量測點（SRTM 推的 → 量到的）', ' '.join(f'{float(prior(np.array([x]), np.array([y]))[0]):.1f}→{z}' for (x, y), z in NORTH_ALT))
    return lambda X, Y: soft(np.maximum(0.0, f(X, Y)))


def grid_of(box, st):
    X, Y = np.arange(box[0], box[2] + 0.1, st), np.arange(box[1], box[3] + 0.1, st)
    GX, GY = np.meshgrid(X, Y)
    return X, Y, GX, GY


def fine_out(box, st, X, Y, GX, GY, Z, A, edge=10.0, zero=None):
    """四邊慢慢接回外面那張大格子"""
    e = np.minimum(np.minimum(GX - box[0], box[2] - GX), np.minimum(GY - box[1], box[3] - GY))
    k = 1 - smoothstep(e / edge)
    Z = Z * (1 - k) + A * k
    if zero is not None: Z = np.where(zero, 0.0, Z)
    Z[Z < 0.03] = 0
    return {'box': list(box), 'x0': box[0], 'y0': box[1], 'step': st, 'nx': len(X), 'ny': len(Y), 'h': [int(round(c * 100)) for row in Z for c in row]}


def dataran(D, base, water):
    """大旗桿的廣場（Dataran Ibu Pertiwi）：東 -180～-20、北 40～140。廣場沿著走道往古堡緩緩升高，南邊看台後面的草地高 1.6 公尺，西邊、南邊斜到河岸"""
    import north_bank as nb
    box, st = (-180.0, 40.0, -20.0, 140.0), 2.5
    X, Y, GX, GY = grid_of(box, st)
    A = base(GX, GY)
    dist = lambda g: np.array([[g.distance(Point(x, y)) for x in X] for y in Y])  # noqa: E731
    db = dist(water)
    s = (GX - nb.FLAG[0]) * nb.AU[0] + (GY - nb.FLAG[1]) * nb.AU[1]
    plane = 5.8 + 0.026 * np.clip(s, -6, 95)
    Z = plane * smoothstep((db - 14.0) / 30.0)
    # 往東、往北離廣場遠了就照大格子
    core = Polygon([(-104, 60), (-86, 62), (-60, 62), (-40, 74), (-28, 104), (-40, 114), (-84, 118), (-124, 107), (-122, 92), (-112, 74)])
    w = 1 - smoothstep((dist(core) - 6) / 34)
    w = np.where(GX < -96, np.maximum(w, 1 - smoothstep((GY - 104) / 30)), w)
    Z = A * (1 - w) + Z * w
    # 廣場：平的一片
    flat = unary_union([Polygon(nb.LEAF).buffer(0), Point(nb.FLAG).buffer(8.5), LineString([nb.AX0, nb.AX1]).buffer(2), Polygon([(-101, 74), (-92, 77), (-78, 90), (-64, 91), (-44, 104), (-42, 108), (-82, 112), (-108, 105), (-114, 96)])])
    k = 1 - smoothstep((dist(flat) - 1.0) / 8.0)
    Z = Z * (1 - k) + plane * k
    # 看台後面的草地高起來：看台外緣（TOUT）的南邊
    out = LineString(nb.TOUT)
    tiers = Polygon(nb.TIN + nb.TOUT[::-1])
    TX_, TY_ = np.array([q[0] for q in nb.TOUT]), np.array([q[1] for q in nb.TOUT])
    south = GY < np.interp(GX, TX_, TY_)
    d = dist(out)
    sd = np.where(south, d, -d)                                   # 外緣往外為正
    n_ = [out.project(Point(x, y), normalized=True) for y in Y for x in X]
    f_ = np.array(n_).reshape(GX.shape)                         # 沿著看台走到哪裡：兩頭慢慢收到地面（跟 ibu_pertiwi.js 的 ez 一樣）
    ends = smoothstep(np.minimum(f_, 1 - f_) / 0.24)
    rise = np.clip((sd + 2.2) / 2.4, 0, 1) * (1 - smoothstep((sd - 3) / 17.0))
    Z = Z + nb.TIER_N * nb.TIER_H * rise * ends
    # 水階和兩側樓梯：一道平平的斜面
    a, b = nb.CAS
    L = math.dist(a, b); ux, uy = (b[0] - a[0]) / L, (b[1] - a[1]) / L
    q = (GX - a[0]) * ux + (GY - a[1]) * uy
    t = np.abs(-(GX - a[0]) * uy + (GY - a[1]) * ux)
    lin = nb.CAS_Z[0] + (nb.CAS_Z[1] - nb.CAS_Z[0]) * np.clip(q / L, 0, 1)
    k = (1 - smoothstep((t - nb.CAS_W / 2 - 1.0) / 6.0)) * (1 - smoothstep((-q - 8) / 5)) * (1 - smoothstep((q - L - 4) / 8))
    Z = Z * (1 - k) + lin * k
    # 北邊的平台步道
    # 河邊紅瓦大屋：平的
    h = nb.HALL; hu = h['u']; hn = (-hu[1], hu[0])
    e = lambda p, r: (h['c'][0] + hu[0] * p + hn[0] * r, h['c'][1] + hu[1] * p + hn[1] * r)  # noqa: E731
    g = Polygon([e(-h['l'] / 2 - 2.8, -h['d'] / 2 - 4), e(h['l'] / 2 + 2.8, -h['d'] / 2 - 4), e(h['l'] / 2 + 2.8, h['d'] / 2 + 2.6), e(-h['l'] / 2 - 2.8, h['d'] / 2 + 2.6)])
    k = 1 - smoothstep((dist(g) - 1.0) / 7.0)
    Z = Z * (1 - k) + 0.12 * k
    # 往古堡的車道（-85,126）→（-135,109）：路的左右同高
    return fine_out(box, st, X, Y, GX, GY, Z, A, 10.0, db < 3.2)


def dun_front(D, base, water):
    """州議會前面的河岸廣場：東 -320～-180、北 80～220。照同心圓：丘頂 +8 → 看台 → 平台 +5.2 → 深灰的斜面 → 河邊步道 0"""
    import north_bank as nb
    box, st = (-320.0, 80.0, -180.0, 220.0), 2.5
    X, Y, GX, GY = grid_of(box, st)
    A = base(GX, GY)
    db = np.array([[water.distance(Point(x, y)) for x in X] for y in Y])
    dx, dy = GX - nb.DUN[0], GY - nb.DUN[1]
    r, brg = np.hypot(dx, dy), np.degrees(np.arctan2(dx, dy)) % 360
    R, Zs = nb.DR, nb.DZ
    t_ = np.clip((r - 88) / 38.0, 0, 1)
    lawn = Zs['top'] * (0.45 * (1 - smoothstep(t_)) + 0.55 * (1 - t_)) * smoothstep((db - 7.0) / 9.0)
    lawn = np.where(r < 86, Zs['top'], lawn)
    front = np.interp(r, [R['step0'], R['step1'] - 3.0, R['top'] - 0.2, R['foot'] - 2.9], [Zs['top'], Zs['terrace'], Zs['terrace'], 0.0])   # 斜面是 dun_front.js 蓋的一片真的平面，地面藏在它底下半公尺
    off = np.maximum(nb.DB0 - brg, brg - nb.DB1)                          # 離斜面那一段幾度
    w = 1 - smoothstep((off - 3.0) / 3.2)                                 # 兩端的樓梯（3 度內）底下也照斜面
    Z = lawn * (1 - w) + front * w
    far = smoothstep((r - 128) / 6) * (off > 7)
    Z = np.where(off > 7, Z * (1 - far) + np.minimum(A, 1.0) * far * smoothstep((db - 7) / 12), Z)
    return fine_out(box, st, X, Y, GX, GY, Z, A, 8.0, db < 3.2)


# ---------------------------------------------------------------- 擴充的地區（第 39 版以後）：外圍用 SRTM（tools/data/srtm_outer.json）推，還沒有沿路量過
OUT_DEAD, OUT_SCALE, GRADE = 4.0, 0.85, 0.09   # 低於幾公尺當平地；打幾折；馬路最陡（每公尺上升幾公尺，超過就抹平一點）


def outer_field(D, fout, h, tx0, ty0):
    """把老街區的格子放進大格子裡（原本的格子點一個都不動），外面接 SRTM 推的地勢。回傳新的 (h, tx0, ty0, nx, ny)"""
    O = json.load(open(fout, encoding='utf-8')); S = json.load(open(os.path.join(HERE, 'data', 'srtm_outer.json'))); G = np.array(S['z'], float); gs = S['step']
    land = unary_union([Polygon(unflat(q)).buffer(0) for q in D['land']]); area = Polygon(unflat(O['area'])).buffer(0)
    X0, Y0, X1, Y1 = S['x0'], S['y0'], S['x0'] + gs * (S['nx'] - 1), S['y0'] + gs * (S['ny'] - 1); R = 0.2; W, H = int((X1 - X0) * R) + 1, int((Y1 - Y0) * R) + 1
    Q = lambda p: (int(round((p[0] - X0) * R)), int(round((p[1] - Y0) * R)))  # noqa: E731
    ras = np.zeros((H, W), np.float32)
    for pp, hh in [(b['p'], TALL.get(b.get('n'), b.get('lv', 2) * 3.6)) for b in D['buildings']] + [(b[0], b[1]) for b in O['blocks'] if not b[4]]: cv2.fillPoly(ras, [np.array([Q(p) for p in unflat(pp)], np.int32)], float(hh))
    for x, y, k, sz in [t[:4] for t in O['trees']]: cv2.circle(ras, Q((x, y)), 1, 6.0, -1)      # 樹冠也會被量進去
    blur = cv2.GaussianBlur(ras, (0, 0), SIG_BLD * R)
    J, I = np.meshgrid(np.arange(S['ny']), np.arange(S['nx']), indexing='ij'); B = blur[np.clip((J * gs * R).astype(int), 0, H - 1), np.clip((I * gs * R).astype(int), 0, W - 1)]
    pl = prep(land.buffer(-25)); m = np.array([[pl.contains(Point(X0 + i * gs, Y0 + j * gs)) for i in range(S['nx'])] for j in range(S['ny'])])
    v = G - K_BLD * B - BASE; w = m.astype(float); sm = ndi.gaussian_filter(np.where(m, v, 0.0), SMOOTH, mode='nearest') / np.maximum(ndi.gaussian_filter(w, SMOOTH, mode='nearest'), 1e-6)
    sm = sm[tuple(ndi.distance_transform_edt(~m, return_distances=False, return_indices=True))]
    nx0, ny0 = math.ceil((X0 - tx0) / STEP) * STEP + tx0, math.ceil((Y0 - ty0) / STEP) * STEP + ty0; nx, ny = int((X1 - nx0) / STEP) + 1, int((Y1 - ny0) / STEP) + 1
    TX, TY = nx0 + STEP * np.arange(nx), ny0 + STEP * np.arange(ny); gx, gy = np.meshgrid((TX - X0) / gs, (TY - Y0) / gs)
    f = ndi.map_coordinates(sm, [gy, gx], order=3, mode='nearest'); t = f - OUT_DEAD; g = np.where(t <= 0, 0.0, np.where(t < RAMP, t * t / (2 * RAMP), t - RAMP / 2)) * OUT_SCALE
    gx, gy = np.meshgrid(TX, TY); far = np.array([[area.distance(Point(x, y)) for x in TX] for y in TY]); g *= 1 - smoothstep((far - 170) / 190)       # 範圍外慢慢收回平地
    wet = np.array([[land.boundary.distance(Point(x, y)) if land.contains(Point(x, y)) else 0 for x in TX] for y in TY]); g *= smoothstep((wet - BANK0) / (BANK1 - BANK0))
    # 馬路不要太陡：沿路量坡度，太陡的地方附近抹平
    HX, HY = D['hx'], D['hy']; at = lambda a, x, y: ndi.map_coordinates(a, [[(y - ny0) / STEP], [(x - nx0) / STEP]], order=1, mode='nearest')[0]  # noqa: E731
    for turn in range(14):
        bad = np.zeros_like(g); worst = 0
        for r in O['roads']:
            c = unflat(r['p'])
            for a, b in zip(c, c[1:]):
                L = math.dist(a, b); n = max(1, int(L / 20))
                for k in range(n):
                    u = [a[e] + (b[e] - a[e]) * k / n for e in (0, 1)]; w2 = [a[e] + (b[e] - a[e]) * (k + 1) / n for e in (0, 1)]
                    if L / n < 6: continue
                    q = abs(at(g, *u) - at(g, *w2)) / (L / n); worst = max(worst, q)
                    if q > GRADE: bad[int(round((u[1] - ny0) / STEP)) % ny, int(round((u[0] - nx0) / STEP)) % nx] = 1
        if not bad.any(): break
        k = np.clip(cv2.GaussianBlur(bad.astype(np.float32), (0, 0), 1.6) * 6, 0, 1); g = g * (1 - k) + ndi.gaussian_filter(g, 1.3) * k
    # 老街區：原本的值在裡面和外面 40 公尺內完全照舊，40～140 公尺換成外圍的（跟第 5 步同一條曲線）
    d = np.hypot(np.maximum(np.abs(gx) - HX, 0), np.maximum(np.abs(gy) - HY, 0)); g = g * smoothstep((d - EDGE0) / (EDGE1 - EDGE0)); i0, j0 = int(round((tx0 - nx0) / STEP)), int(round((ty0 - ny0) / STEP)); out = g.copy(); out[j0:j0 + h.shape[0], i0:i0 + h.shape[1]] += h
    out[(wet < 3.5) & (d > 1)] = 0; out[out < 0.03] = 0
    from shapely.geometry import box as sbox
    pb = prep(land.boundary.buffer(3.0)); z = np.zeros_like(out, bool)
    for j in range(ny - 1):
        for i in range(nx - 1):
            if out[j:j + 2, i:i + 2].any() and pb.intersects(sbox(TX[i], TY[j], TX[i + 1], TY[j + 1])): z[j:j + 2, i:i + 2] = True
    z[j0:j0 + h.shape[0], i0:i0 + h.shape[1]] &= d[j0:j0 + h.shape[0], i0:i0 + h.shape[1]] > 0; out[z] = 0
    out[0, :] = out[-1, :] = 0; out[:, 0] = out[:, -1] = 0
    print(f'外圍地勢 {nx} × {ny}，最高 {g.max():.1f} 公尺，馬路最陡 {worst * 100:.0f}%（抹了 {turn} 次）')
    return out, float(nx0), float(ny0), nx, ny


def main(path, debug=None):
    D = json.load(open(path, encoding='utf-8'))
    ALLB = D['buildings']; D['buildings'] = [b for b in ALLB if not b.get('x')]      # x：外圍的房子，不能影響老街區的高度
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
    field, fpts, prior = south_field(fine, TX, TY)
    sel = TY < 100
    h[sel] = field(TX[None, :], TY[sel][:, None])
    # 北岸：照量到的高度（第 36 版）；南岸在北座標 100 以上的只有西邊河岸那一小片，是平的
    pnorth = prep(north)
    isn = np.array([[pnorth.contains(Point(x, y)) for x in TX] for y in TY])
    nf = north_field(fine, TX, TY)(TX[None, :], TY[:, None])
    h = np.where(isn, nf, h)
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
    for q, lv, mg, bl in CAPS:
        g = Polygon(q)
        near = prep(g.buffer(mg + bl + 1))
        for j, y in enumerate(TY):
            for i, x in enumerate(TX):
                if h[j, i] > lv and near.contains(Point(x, y)):
                    w = 1 - smoothstep((g.distance(Point(x, y)) - mg) / bl)
                    h[j, i] = h[j, i] * (1 - w) + lv * w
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
    if D.get('land'):
        D = {**D, 'buildings': ALLB}
        h, tx0, ty0, tnx, tny = outer_field(D, os.path.join(os.path.dirname(os.path.abspath(path)), 'outer.json'), h, tx0, ty0)
        TX, TY = tx0 + STEP * np.arange(tnx), ty0 + STEP * np.arange(tny)
    out = {'x0': tx0, 'y0': ty0, 'step': STEP, 'nx': tnx, 'ny': tny, 'h': [int(round(c * 100)) for row in h for c in row],
           'src': 'SRTM GL1 v3 (NASA, public domain) via api.opentopodata.org; processed by tools/build_terrain.py'}
    H0 = np.array(out['h'], float).reshape(tny, tnx) / 100

    def base(X, Y):                           # 外面那張格子的高度（跟遊戲一樣：每一格沿對角線切成兩個三角形）
        fx, fy = (np.asarray(X, float) - tx0) / STEP, (np.asarray(Y, float) - ty0) / STEP
        i, j = np.floor(fx).astype(int), np.floor(fy).astype(int)
        u, v = fx - i, fy - j
        a, b, c, d = H0[j, i], H0[j, i + 1], H0[j + 1, i], H0[j + 1, i + 1]
        return np.where(u >= v, a + (b - a) * u + (d - b) * v, a + (d - c) * u + (c - a) * v)
    out['win'] = window(D, base, fpts, prior)
    sys.path.insert(0, HERE)
    out['fine'] = [siew_san_teng(D, base)] + ([majestic(D, base)] if D.get('maj') else []) + [dataran(D, base, water), dun_front(D, base, water)]
    dst = os.path.join(os.path.dirname(os.path.abspath(path)), 'terrain.json')
    json.dump(out, open(dst, 'w'), separators=(',', ':'))
    nz = int((h > 0).sum()); tny, tnx = h.shape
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
