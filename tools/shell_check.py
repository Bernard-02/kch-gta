#!/usr/bin/env python3
"""找「只有外皮」的地方：從玩家到得了的每個角落看出去，看到哪個面的背面（遊戲不畫背面，等於那裡是透明的）、哪裡看穿整棟房子。

  python3 tools/shell_check.py <代號>                      # 蓋城市（Node，不用瀏覽器、不用排鎖，約一分半）→ 掃描（C，約五分鐘）→ 印清單。結果在 /tmp/shell_<代號>/
  python3 tools/shell_check.py <代號> --views <舊代號>     # 用上一次的視點再掃一次：修前修後才比得起來
  python3 tools/shell_check.py <代號> --report [--top 60] [--src] [--at "東,北,半徑"]   # 只重印清單。--src：照「哪一行程式畫的」加總；--at：只看這一帶
  其他：--scan 只重掃；--only "東0,東1,北0,北1" 視點只放在這一塊；--res 160x90；--gap 14,8 視點間隔（空地、牆邊騎樓）

做法：tools/shell_node.mjs 在 Node 裡把 createWorld() 跑一遍（畫布是假的，只要形狀），倒出三角形、記下每一個是哪個檔案第幾行畫的；tools/shell_scan.c 射視線。
判斷跟「把單面材質的背面塗成洋紅色」一樣：單面的面從背後看到＝洋紅。幾億條視線在軟體繪圖的瀏覽器裡要跑一個多小時、一直占著大家共用的鎖，在外面算只要幾分鐘。
視點：從出生點往外淹出玩家走得到的地方，空地每 14 公尺、牆邊和騎樓每 8 公尺一點；每點四個方位平視 1.7 公尺＋四個方位的跟拍鏡頭（高度 2～10 公尺，照 main.js 算；
離鏡頭 90 公分以內的不算（跟拍鏡頭鑽進柱子裡）；人貼著牆、鏡頭被擠進房子裡（鏡頭和人之間隔著東西）的不算——那時候牆看穿才看得到人，所以**不要幫牆補朝屋裡的面**，要補就補店裡看得到的那幾面）。
數字：「洋紅」＝看到背面、而且背面後頭 12 公分以上才有東西（貼在牆上的薄片少一面看不出來，不算）的視線數，一個畫面 160×90＝14400 條。「嚴重」＝背後空 80 公分以上的（清單照它排；背後很近就有別的牆擋著的，畫面上其實看不出來）。「最大」＝單一畫面最多占幾 %。
種類：批次的名字（shophouse.js 的 Chunks 名稱、wallB/roofB/tileB）；「破洞」＝地平線以下看到天空；「看穿」＝視線穿過 cull.js 登記為實心的房子。
樹、車、旗子、一個個擺的小東西（InstancedMesh）和半透明的不在裡面。
"""
import collections, json, math, os, re, shutil, subprocess, sys
import numpy as np
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(HERE, 'tools'))
CELL = np.dtype([('x', 'i4'), ('y', 'i4'), ('z', 'i4'), ('b', 'i4'), ('view', 'i4'), ('cur', 'i4'), ('pix', 'i4'), ('wide', 'i4'), ('sky', 'i4'), ('best', 'i4'), ('bestv', 'i4'), ('gap', 'f4'), ('nx', 'f4'), ('ny', 'f4'), ('nz', 'f4'), ('dist', 'f4')])


def owners(meta):
    """座標 → 哪一棟、哪個檔案"""
    D = json.load(open(os.path.join(HERE, 'js/data/kuching.json'))); H = open(os.path.join(HERE, 'js/heritage.js'), encoding='utf-8').read()
    imp = dict(re.findall(r"^import (\w+)(?:, \{[^}]*\})? from '\./(lm/\w+\.js)'", H, re.M)); reg = {a: imp.get(c, c) for a, c in re.findall(r"""['"]([^'"\n]+)['"]: \{ build: (?:\([^)]*\) => )?(\w+)""", H)}
    reg["St. Thomas' Cathedral"] = 'lm/st_thomas.js'
    B = []
    for b in D['buildings']:
        p = np.array(b['p']).reshape(-1, 2); f = reg.get(b.get('n') or '') or reg.get('#%d' % b['id']); B.append((p, p.min(0) - 9, p.max(0) + 9, '#%d' % b['id'] + ((' ' + b['n']) if b.get('n') else ''), f or ('shophouse.js' if b['k'] == 'shophouse' else 'world.js ' + b['k'])))
    P = [(k, x, y, max(4, s / 2 + 1) if k not in ('wawasan', 'bazaar-median', 'court-yard', 'abell-street', 'bukit-mata') else 0, reg.get(k, 'wf')) for k, x, y, s in meta.get('props', [])]
    br = np.array(D['bridge']['p']).reshape(-1, 2)
    def inside(p, x, y):
        a, b = p, np.roll(p, 1, 0); c = ((a[:, 1] > y) != (b[:, 1] > y)) & (x < (b[:, 0] - a[:, 0]) * (y - a[:, 1]) / np.where(b[:, 1] == a[:, 1], 1e-9, b[:, 1] - a[:, 1]) + a[:, 0]); return c.sum() & 1
    def dist(p, x, y):
        a, b = p, np.roll(p, -1, 0); d = b - a; t = np.clip(((x - a[:, 0]) * d[:, 0] + (y - a[:, 1]) * d[:, 1]) / np.maximum(1e-9, (d ** 2).sum(1)), 0, 1); return np.hypot(x - a[:, 0] - d[:, 0] * t, y - a[:, 1] - d[:, 1] * t).min()
    memo = {}
    def who(x, y):
        k = (int(x), int(y))
        if k in memo: return memo[k]
        best = (8, '', '街上')
        for n, px, py, r, f in P:
            if r and math.hypot(x - px, y - py) < r: best = (-1, n, f); break
        else:
            for p, lo, hi, n, f in B:
                if x < lo[0] or y < lo[1] or x > hi[0] or y > hi[1]: continue
                d = 0 if inside(p, x, y) else dist(p, x, y)
                if d < best[0]: best = (d, n, f)
            if best[0] > 2 and abs(x) < 900 and dist(br, x, y) < 14: best = (0, '橋', 'bridge.js')
        memo[k] = best[1:]; return memo[k]
    return who


def load(out):
    meta = json.load(open(os.path.join(out, 'meta.json'))); C = np.fromfile(os.path.join(out, 'cells.bin'), CELL); V = np.fromfile(os.path.join(out, 'view.bin'), 'f4').reshape(-1, 8); return meta, C, V


def report(out, top=40, at=None, src=False):
    meta, C, V = load(out); who = owners(meta); names = meta['names']; SP = 0x10000000; bn = lambda b: '破洞' if b == SP + 1 else '看穿' if b > SP else names[b - 1].split('|')[0]; sn = lambda b: names[b - 1].split('|')[1] if b < SP else ''
    if at: C = C[np.hypot(C['x'] + 0.5 - at[0], -C['z'] - 0.5 - at[1]) < at[2]]
    C = C[C['wide'] > 0]; G = collections.defaultdict(list)
    for c in C: G[(bn(int(c['b'])),) + who(c['x'] + 0.5, -c['z'] - 0.5)].append(c)
    groups = []
    for (b, n, f), l in G.items():          # 同一棟、同一批裡，相鄰（兩公尺內）的格子併成一塊
        idx = collections.defaultdict(list); seen = set()
        for c in l: idx[int(c['x']), int(c['y']), int(c['z'])].append(c)
        for k0 in idx:   # 同一格可能有好幾行畫的：idx[k] 是一串
            if k0 in seen: continue
            st, grp = [k0], []; seen.add(k0)
            while st:
                k = st.pop(); grp += idx[k]
                for dx in (-2, -1, 0, 1, 2):
                    for dy in (-2, -1, 0, 1, 2):
                        for dz in (-2, -1, 0, 1, 2):
                            q = (k[0] + dx, k[1] + dy, k[2] + dz)
                            if q in idx and q not in seen: seen.add(q); st.append(q)
            g = np.array(grp, CELL); w = g['wide'].sum(); m = g[g['wide'].argmax()]; per = collections.Counter()
            for c in g: per[int(c['bestv'])] += int(c['best'])
            v, mx = per.most_common(1)[0]; sc = collections.Counter()
            for c in g: sc[sn(int(c['b']))] += int(c['wide'])
            sev = int(g['wide'][g['gap'] > 0.8 * g['wide']].sum()); groups.append(dict(w=int(w), sev=sev, b=b, n=n, f=f, max=mx / 144, v=v, x=float((g['x'] * g['wide']).sum() / w), y=float((g['y'] * g['wide']).sum() / w), z=float((g['z'] * g['wide']).sum() / w), nrm=[float(g[k].sum() / w) for k in ('nx', 'ny', 'nz')], gap=float(g['gap'].sum() / w), sky=float(g['sky'].sum() / w), dist=float(g['dist'].sum() / w), cells=len(g), src=sc.most_common(4), p=(int(m['x']), int(m['y']), int(m['z']))))
    groups.sort(key=lambda g: (-g['sev'], -g['w']))
    tot = collections.Counter(); tot2 = sum(g['sev'] for g in groups if g['b'] not in ('看穿', '破洞')); byf = collections.Counter(); byn = collections.Counter()
    for g in groups: tot['看穿' if g['b'] == '看穿' else '破洞' if g['b'] == '破洞' else '洋紅'] += g['w']; byf[g['f']] += g['w']; byn[(g['f'], g['n'])] += g['w']
    pv = np.fromfile(os.path.join(out, 'perview.bin'), 'i4') if os.path.exists(os.path.join(out, 'perview.bin')) else np.zeros(1)
    print(f'視點 {len(V)}（扣掉鏡頭在房子裡的 {(pv < 0).sum()} 個），畫面裡洋紅超過 0.5% 的 {(pv > 72).sum()} 個、超過 3% 的 {(pv > 432).sum()} 個、超過 10% 的 {(pv > 1440).sum()} 個；', '、'.join(f'{k} {v}' for k, v in tot.most_common()), f'；洋紅裡背後空 80 公分以上的 {tot2}')
    print('依檔案：', '、'.join(f'{k} {v}' for k, v in byf.most_common(40)))
    print(' 序   嚴重   洋紅 最大%  批次        哪一棟（檔案）  位置(東,北,高)  背面朝  背後空幾公尺  看到天空% 距離   哪個視點看得最清楚')
    for i, g in enumerate(groups[:top]):
        nx, ny, nz = g['nrm']; face = '上' if ny > 0.7 else '下' if ny < -0.7 else (('東' if nx > 0 else '西') if abs(nx) > abs(nz) else ('南' if nz > 0 else '北'))
        v = V[g['v']]; hd = math.degrees(math.atan2(v[3] - v[0], -(v[5] - v[2]))) % 360
        print(f"{i+1:3d} {g['sev']:7d} {g['w']:7d} {g['max']:5.1f}  {g['b']:<10} {g['n']}（{g['f']}） ({g['x']:.0f},{-g['z']:.0f},{g['y']:.0f}) {face} {g['gap']:.1f} {g['sky']*100:.0f} {g['dist']:.0f}  L2({v[0]:.1f},{v[1]:.1f},{v[2]:.1f}, {v[3]:.1f},{v[4]:.1f},{v[5]:.1f}) 往{hd:.0f}°" + ('' if g['b'] in ('破洞', '看穿') else '\n        ' + '； '.join(f'{k} {n}' for k, n in g['src'])))
    if src:
        S = collections.defaultdict(lambda: [0, 0, None])
        for c in C:
            q = S[(bn(int(c['b'])), sn(int(c['b'])))]; q[0] += int(c['wide']); q[1] = max(q[1], int(c['best']))
            if q[2] is None or c['best'] > q[2]['best']: q[2] = c
        print('---- 照哪一行畫的'); 
        for (b, s), (w, mx, c) in sorted(S.items(), key=lambda t: -t[1][0])[:top]: v = V[c['bestv']]; print(f"{w:7d} {mx/144:5.1f}% {b:<8} {s}   例：({c['x']},{-c['z']},{c['y']}) {who(c['x'] + 0.5, -c['z'] - 0.5)[0]} L2({v[0]:.1f},{v[1]:.1f},{v[2]:.1f}, {v[3]:.1f},{v[4]:.1f},{v[5]:.1f})")
    json.dump(groups, open(os.path.join(out, 'groups.json'), 'w')); return groups


def main():
    a = sys.argv[1:]; opt = lambda k, d=None: a[a.index(k) + 1] if k in a else d
    out = f'/tmp/shell_{a[0]}'; os.makedirs(out, exist_ok=True); res = opt('--res', '160x90').split('x'); gaps = opt('--gap', '14,8').split(','); vw = opt('--views')
    if '--report' not in a and '--scan' not in a:
        subprocess.run(['node', os.path.join(HERE, 'tools/shell_node.mjs'), out] + (['0', '0'] if vw else gaps) + [opt('--only', '')], check=True)
        if vw: shutil.copy(f'/tmp/shell_{vw}/view.bin', out + '/view.bin')
    if '--report' not in a:
        exe = '/tmp/shell_scan'; subprocess.run(['gcc', '-O3', '-march=native', '-ffast-math', '-pthread', os.path.join(HERE, 'tools/shell_scan.c'), '-lm', '-o', exe], check=True); subprocess.run([exe, out, *res, '2'], check=True)
    at = opt('--at'); report(out, int(opt('--top', '40')), [float(v) for v in at.split(',')] if at else None, '--src' in a)


if __name__ == '__main__': main()
