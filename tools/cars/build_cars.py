#!/usr/bin/env python3
"""車子建模：python3 -I tools/cars/build_cars.py [車款,車款…] [--fast]
輸出 js/data/cars.json（全部車款的網格，座標量化、base64）和 js/data/cars_atlas.jpg（車燈、水箱罩、輪子、車牌的圖集）。
每款車的設計在 models/（說明在 draw.py），車身曲面 surf.py，切塊 shell.py，零件 parts.py，組裝在這裡。
只重做其中幾款時，其他款照 cars.json 裡原本的留著。--fast：陰影的射線少一點，看造型用。"""
import base64, json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: F401,E402  （mathutils 要先載入 bpy 才有）
import numpy as np  # noqa: E402
from surf import Body  # noqa: E402
from shell import Shell  # noqa: E402
from parts import Mesh, wheel, steer_wheel, seat, bench, RIMS, MATS, MAT_ID, GLASS, PAINTS  # noqa: E402
from specs import SPECS, ORDER, SAME, bodies
from draw import Draw  # noqa: E402
import outfit  # noqa: E402
import bake  # noqa: E402

OUT = os.path.join(HERE, '..', '..', 'js', 'data')
BUDGET = {2: 1500, 1: 620, 0: 120}      # 車殼（左半邊）的三角形
TOL = {2: .0024, 1: .0045, 0: .025}
MAXL = {2: .34, 1: .8, 0: 1.4}


def drawing(s, lod):
    d = Draw(s, lod); s['draw'](d)
    return d.R, d.G if lod else [], d.U if lod else []


def shell_of(body, s, lod):
    R, G, U = drawing(s, lod)
    return Shell(body, R, G, U, tol=TOL[lod] * s.get('tolk', {}).get(lod, 1), maxlen=MAXL[lod], budget=s.get('budget', BUDGET)[lod], cut=s['cut'], gap_flat=lod < 2,
                 wN={2: .12, 1: .05, 0: .04}[lod], minlen={2: .012, 1: .03, 0: .08}[lod])


def inner_shell(body, s, m):
    """車內的襯裡：車殼往裡縮 3.4 公分、翻面，窗戶是空的"""
    R, _, _ = drawing(s, 2)
    R = [r for r in R if r.get('open')]
    y = s['belt0'] + .03
    U = [dict(view='side', line=[(s['inside']['front'] - .45, y), (max(s['zR'] + .5, s['inside'].get('shelf', (0, 0, -9))[2] + .05), y)])]
    sh = Shell(body, R, [], U, tol=TOL[2], maxlen=MAXL[2], budget=220, cut=s['cut'], wN=.02, minlen=.05)
    P, N, F, reg = sh.P, sh.N, sh.F3, sh.reg
    cen = P[F].mean(1)
    # 前面只留引擎蓋底下那一片：看不到，但是影子要靠它（車殼朝太陽的那一面不算影子），不然陽光會穿過引擎蓋照到水箱罩裡
    hood = (N[F].mean(1)[:, 1] > .7) & (cen[:, 2] < s['zF'] - .30)
    k = (reg == -1) & ((cen[:, 2] < s['inside']['front']) | hood) & (cen[:, 1] > s.get('floor', .32) - .06)
    for mat, sel in (('lining', cen[:, 1] > s['belt0'] + .03), ('cabin', cen[:, 1] <= s['belt0'] + .03)):
        f = F[k & sel][:, ::-1]
        ids, inv = np.unique(f, return_inverse=True)
        p = P[ids] - N[ids] * .034
        p[:, 0] = np.maximum(p[:, 0], 0)
        m.add(mat, p, -N[ids], inv.reshape(-1, 3))


def build(name, wheels, fast=False):
    s = SPECS[name]()
    t0 = time.time()
    B = bodies(s); bs = [Body(b) for b in B]
    for b, y in zip(B, bs): b['curve'] = y.c.get
    res = {'lods': {}, 'spec': s, 'parts': B, 'bodies': bs}
    for lod in (2, 1, 0):
        m, note = Mesh(), []
        for y, b in zip(bs, B):
            sh = shell_of(y, b, lod); sh.emit(m, b.get('paint', 'paint')); note.append(f'{sh.base}→{len(sh.F3)}')
        if lod == 2: inner_shell(bs[0], B[0], m)
        k = outfit.dress(m, bs, B[0] | dict(zF=s['zF'], zR=s['zR']) | ({'zRcab': B[0]['zR']}), lod)
        if lod == 2: res['seats'] = k.seats
        w = wheels[s['wheel']][lod]
        res['lods'][lod] = {'body': m, 'wheel': w}
        n = m.tris() + w.tris() * s.get('wheels', 4)
        res.setdefault('tris', {})[lod] = n + (STEER if lod == 2 else 0)
        print(f'  {name} lod{lod}: 共 {res["tris"][lod]} 面（車身 {m.tris()}、輪子 {w.tris()}；車殼半邊的線條和加點後 {" ".join(note)}）  {time.time() - t0:.1f}s')
    bake.occlusion(res, 24 if fast else 96)
    print(f'  陰影 {time.time() - t0:.1f}s')
    return res


class Blob:
    """一塊連續的二進位資料。每一包：位置 Int16（unit 公尺，平常 0.1 公釐；公車太長，0.2 公釐）、法線 Int8×3、材質編號 Uint8、明暗 Uint8、貼圖座標 Uint16×2（有貼圖的才有）、索引 Uint16"""

    def __init__(self, unit=1e-4): self.buf, self.unit = bytearray(), unit

    def put(self, a):
        while len(self.buf) % 4: self.buf.append(0)
        o = len(self.buf); self.buf.extend(a.tobytes()); return o

    def b64(self): return base64.b64encode(bytes(self.buf)).decode()

    def group(self, parts, tiles):
        put = self.put
        g = {}
        for sym in (True, False):
            l = [p for p in parts if p['sym'] == sym]
            if not l: continue
            # 有貼圖的排前面
            l = [p for p in l if p['uv'] is not None] + [p for p in l if p['uv'] is None]
            P = np.vstack([p['P'] for p in l]); N = np.vstack([p['N'] for p in l]); A = np.concatenate([p['ao'] for p in l])
            M = np.concatenate([np.full(len(p['P']), MAT_ID[p['mat']]) for p in l])
            k, F = 0, []
            for p in l: F.append(p['F'] + k); k += len(p['P'])
            F = np.vstack(F)
            uv = [bake.to_atlas(p['uv'], tiles) for p in l if p['uv'] is not None]
            # 合併一樣的頂點
            nt = sum(len(u) for u in uv)
            U = np.vstack(uv + [np.zeros((k - nt, 2))]) if uv else np.zeros((k, 2))
            q = np.hstack([np.round(P / self.unit), np.round(N * 127), M[:, None], np.round(A * 255)[:, None], np.round(U * 65535)]).astype(np.int64)
            uq, inv = np.unique(np.hstack([(np.arange(k) >= nt)[:, None], q]), axis=0, return_inverse=True)
            F = inv.reshape(-1)[F]
            F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
            uq = uq[:, 1:]
            n = len(uq); nt = int((np.unique(np.hstack([(np.arange(k) >= nt)[:, None], q]), axis=0)[:, 0] == 0).sum())
            g['half' if sym else 'full'] = dict(n=n, t=len(F), nt=nt, p=put(uq[:, :3].astype('<i2')), q=put(uq[:, 3:6].astype('i1')), m=put(uq[:, 6].astype('u1')), a=put(uq[:, 7].astype('u1')),
                                                u=put(uq[:nt, 8:10].astype('<u2')) if nt else -1, i=put(F.astype('<u2')))
        return g

def pack(res):
    P = np.vstack([p['P'] for l in res['lods'].values() for p in l['body'].parts])
    unit = 1e-4 if np.abs(P).max() < 3.27 else 2e-4
    blob, lods = Blob(unit), []
    for lod in (0, 1, 2):
        o, bp = {}, [p for p in res['lods'][lod]['body'].parts if not p['shared']]
        for key, sel in (('paint', lambda m: m in PAINTS), ('glass', lambda m: m in GLASS), ('rest', lambda m: m not in PAINTS and m not in GLASS)):
            l = [p for p in bp if sel(p['mat'])]
            if l: o[key] = blob.group(l, res['tiles'])
        lods.append(o)
    s = res['spec']
    dims = {k: s[k] for k in ('zF', 'zR', 'axF', 'axR', 'R', 'plateF', 'plateR', 'hip', 'tireW', 'wheel')}
    return dict(unit=unit, dims=dims | dict(track=round(s['track'], 4), L=round(s['zF'] - s['zR'], 3), W=round(res['W'], 3), H=round(res['H'], 3), floor=s.get('floor', .32)),
                seats=[[q[0], *[round(float(v), 4) for v in q[1:]]] for q in res['seats']], tris=[res['tris'][k] for k in (0, 1, 2)], lods=lods, b64=blob.b64())


def shared(atlas):
    """各款共用的：輪子（每種樣式三段）、方向盤、座椅"""
    global STEER
    blob, out, W = Blob(), dict(wheels={}), {}
    for k, style in enumerate(RIMS):
        W[style] = {}
        for lod in (2, 1, 0):
            m = Mesh(); m.sym = False; wheel(m, style, lod); W[style][lod] = m
            if lod == 2: bake.alone(m.parts, 96)
            else:
                for p in m.parts: p['ao'] = np.full(len(p['P']), .92)
        t = atlas.wheel(k, W[style][2].parts)
        out['wheels'][style] = [blob.group(W[style][lod].parts, t) for lod in (0, 1, 2)]
        print(f'  輪子 {style}：{W[style][2].tris()}／{W[style][1].tris()}／{W[style][0].tris()} 面')
    for key, fn, sym, k in (('steer', steer_wheel, False, 1), ('seat', seat, False, .72), ('bench', bench, True, .72)):
        m = Mesh(); m.sym = sym; fn(m); bake.alone(m.parts, 96, .5, k); out[key] = blob.group(m.parts, {})
        if key == 'steer': STEER = m.tris()
    out['b64'] = blob.b64()
    return out, W


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    fast = '--fast' in sys.argv
    names = args[0].split(',') if args else list(SPECS)
    path = os.path.join(OUT, 'cars.json')
    old = json.load(open(path)) if os.path.exists(path) else {'cars': {}}
    if old.get('mats', []) != [[k, *v] for k, v in MATS.items()][:len(old.get('mats', []))] and old['cars'] and not set(old['cars']) <= set(names):
        print('材質表改過了（只在最後面加新的就不用），全部重做'); names = list(SPECS)
    atlas = bake.Atlas(os.path.join(HERE, 'atlas.png'))
    cars = old['cars']
    common, wheels = shared(atlas)
    for n in names:
        print(n)
        res = build(n, wheels, fast)
        res['tiles'] = atlas.car(ORDER.index(SAME.get(n, n)), res, [drawing(b, 1)[0] for b in res['parts']])
        P = np.vstack([p['P'] for p in res['lods'][2]['body'].parts if p['mat'] in PAINTS])
        res['W'] = float(res['spec'].get('width') or 2 * P[(P[:, 1] < .9), 0].max())
        res['H'] = float(res['spec'].get('height') or P[:, 1].max())
        cars[n] = pack(res)
        print('  %s：%.0f KB（base64）  寬 %.3f 高 %.3f' % (n, len(cars[n]['b64']) / 1024, res['W'], res['H']))
        if '--parts' in sys.argv:
            for lod in (2, 1, 0):
                c = {}
                for p in res['lods'][lod]['body'].parts: c[p['mat']] = c.get(p['mat'], 0) + len(p['F']) * (2 if p['sym'] else 1)
                print('  lod', lod, dict(sorted(c.items(), key=lambda q: -q[1])))
    atlas.plates()
    atlas.save(os.path.join(OUT, 'cars_atlas.jpg'))
    json.dump(dict(mats=[[k, *v] for k, v in MATS.items()], glass=GLASS, plate=bake.PLATE, shared=common, cars={k: cars[k] for k in SPECS if k in cars}), open(path, 'w'), separators=(',', ':'))
    print('cars.json %.0f KB（共用 %.0f KB）、cars_atlas.jpg %.0f KB' % (os.path.getsize(path) / 1024, len(common['b64']) / 1024, os.path.getsize(os.path.join(OUT, 'cars_atlas.jpg')) / 1024))


if __name__ == '__main__':
    main()
