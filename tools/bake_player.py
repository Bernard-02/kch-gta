#!/usr/bin/env python3
"""把使用者用 ChatGPT 做的主角（有蒙皮、有手指骨頭、一張貼圖）轉成遊戲用的精簡檔。

用法：python3 -I tools/bake_player.py assets/hero/Kuching_Player_v4.glb js/data/ [--fix-sides]
  --fix-sides  只有第一版（Kuching_Player.glb）需要：它的貼圖只畫了正背面，側面的顏色要調過。第二版的貼圖每個部位都有完整的 UV，不用。

hero2.json 是目錄：
  nodes   骨架（父節點排在前面）：n 名稱、p 父節點編號（-1 = 根）、t 靜止時相對父節點的位移（這個模型的骨頭靜止時都沒有旋轉）
  joints  蒙皮用到的骨頭（nodes 的編號）；ibm 反綁定矩陣（float32）
  verts / indices  頂點數、索引數
  pos     uint16 ×3，實際座標 = lo + 值 / 65535 × size；nor int8 ×3；uv uint16 ×2（÷65535）
  ji / jw 每個頂點 nw 根骨頭和權重（uint8；權重加起來 255，不足四根的遊戲讀取時補 0）
  idx     uint16 索引，順序是「身體、帽子」：bare = 不含帽子的索引數，戴安全帽時只畫到這裡
  clips   模型自帶的出拳動作（Punch_R、Punch_L），還沒接進遊戲。tracks：node 骨頭、path r/t、n 格數（1 = 整段不變）、off 位置
          r 是 int16 ×4（÷32767），t 是 float32 ×3
hero2_mesh.json 裡是 base64 編碼的資料塊（主機會把 .bin / .glb 當下載檔，所以包在 JSON 裡）。

轉檔時順手修的小地方（都會印出來；原檔沒有這些狀況就不會動）：
  - 袖子頂端在肩膀上收成一個不到一公分的小開口、凸出肩線：收成一點、壓進肩膀裡（close_pinholes）
  - 脖子的貼圖比下巴底下亮很多，脖子和臉之間一條橫線：脖子越靠近下巴越暗（shade_neck）
  - 貼圖上沒用到的地方是黑的，遠看（縮小的貼圖）接縫會滲黑邊：用旁邊的顏色填滿（pad_texture）
"""
import base64, io, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bake_hero import GLB, nlerp_fix  # noqa: E402

CLIPS = ['Punch_R', 'Punch_L']
# 原檔的關節只有很窄一圈是兩根骨頭混合的，彎到九十度會折出尖角：把混合範圍加寬 [上段, 下段, 關節上下各幾公尺]
SOFT = [('Thigh', 'Shin', 0.055), ('UpperArm', 'Forearm', 0.045)]


def even_sides(im, P, UV, tri, part, groups):
    """原貼圖只有正面和背面是畫好的，側面是把邊緣的顏色拉長填滿，衣袖、口袋、手臂的外側會偏綠、偏黃，接縫一刀切。
    把側面的顏色調到跟同一塊的正背面一致，亮暗起伏縮小。正面和背面（圖案、皺摺）一個像素都不動。"""
    from PIL import ImageDraw, ImageFilter
    W, H = im.size
    T = P[tri]
    n = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0])
    nz = np.abs(n[:, 2]) / np.maximum(np.linalg.norm(n, axis=1), 1e-12)

    def mask(sel, grow):
        m = Image.new('L', (W, H))
        d = ImageDraw.Draw(m)
        for t in tri[sel]:
            d.polygon([(UV[i][0] * W, UV[i][1] * H) for i in t], fill=255)
        return np.asarray(m.filter(ImageFilter.MaxFilter(grow)) if grow else m) > 0
    every_front = mask(nz > 0.5, 0)
    rgb = np.asarray(im).astype(float) / 255
    for key, parts in groups.items():
        mine = np.isin(part[tri[:, 0]], parts)
        front, side = mask(mine & (nz > 0.7), 0), mask(mine & (nz <= 0.5), 5) & ~every_front
        if key == 'shirt':  # 領口上緣畫的是脖子的皮膚，不要染成衣服
            side &= (rgb[..., 0] < rgb[..., 2] * 1.12) | (np.arange(H)[:, None] > H * 0.19)
        if not side.any():
            continue
        lum = rgb @ np.array([0.299, 0.587, 0.114])
        goal = np.median(rgb[front], 0)
        k = np.clip(1 + (lum[side] / max(np.median(lum[side]), 1e-3) - 1) * 0.45, 0.8, 1.2)
        rgb[side] = np.clip(goal * k[:, None], 0, 1)
        print(f'  {key}: side texels {int(side.sum())}, colour {(goal * 255).round().astype(int).tolist()}')
    return Image.fromarray((rgb * 255 + 0.5).astype(np.uint8))


def close_pinholes(P, N, tri, inv, main_bone):
    """肩膀上方、朝上的小開口（半徑不到 8 公釐）：整圈收到圓心並往下壓 2.4 公分，藏進肩膀裡；附近的法線重算。"""
    from collections import Counter, defaultdict
    edges = Counter()
    for a, b, c in inv[tri]:
        for u, v in ((a, b), (b, c), (c, a)):
            if u != v:
                edges[(min(u, v), max(u, v))] += 1
    adj = defaultdict(set)
    for (a, b), n in edges.items():
        if n == 1:
            adj[a].add(b)
            adj[b].add(a)
    seen, done = set(), 0
    for start in list(adj):
        if start in seen:
            continue
        stack, loop = [start], []
        while stack:
            x = stack.pop()
            if x in seen:
                continue
            seen.add(x)
            loop.append(x)
            stack.extend(adj[x] - seen)
        m = np.isin(inv, loop)
        c = P[m].mean(0)
        n = N[m].mean(0)
        if np.linalg.norm(P[m] - c, axis=1).max() > 0.008 or n[1] / max(np.linalg.norm(n), 1e-9) < 0.8 or not (main_bone[m] == 'Spine').all():
            continue
        P[m] = c - [0, 0.024, 0]
        # 這一圈和它外面一圈的法線照新的形狀重算（位置相同的頂點算同一點）
        near = np.isin(inv[tri], loop).any(1)
        ring = np.unique(inv[tri[near]])
        touch = np.isin(inv[tri], ring).any(1)
        acc = defaultdict(lambda: np.zeros(3))
        for t in tri[touch]:
            fn = np.cross(P[t[1]] - P[t[0]], P[t[2]] - P[t[0]])
            for i in t:
                acc[inv[i]] += fn
        top = sum(acc[k] for k in loop)
        for k in ring:
            v = top if k in loop else acc[k]
            if np.linalg.norm(v) > 1e-12:
                N[inv == k] = v / np.linalg.norm(v)
        done += 1
        print(f'  closed pinhole at {np.round(c, 3).tolist()} ({int(m.sum())} verts)')
    return done


def shade_neck(im, P, UV, tri, part, main_bone):
    """脖子（同時連著頭和身體的那一塊圓柱）：領口的高度不動（跟衣服領口裡畫的皮膚接得起來），往上 3 公分到下巴底下乘 0.70。"""
    from PIL import ImageDraw, ImageFilter
    W, H = im.size
    rgb = np.asarray(im).astype(float)
    torso = [c for c in np.unique(part) if set(main_bone[part == c]) == {'Hips', 'Spine'}]
    for c in np.unique(part):
        m = part == c
        if set(main_bone[m]) != {'Head', 'Spine'} or np.hypot(P[m][:, 0], P[m][:, 2]).max() > 0.09 or not torso:
            continue
        collar = max(P[part == t][:, 1].max() for t in torso)
        # 這一塊是圓柱展開的：高度和貼圖座標是直線關係
        A = np.concatenate([UV[m], np.ones((int(m.sum()), 1))], 1)
        k = np.linalg.lstsq(A, P[m][:, 1], rcond=None)[0]
        if np.abs(A @ k - P[m][:, 1]).max() > 0.005:
            print('  neck: UV 不是直線展開，沒有處理')
            continue
        mask = Image.new('L', (W, H))
        d = ImageDraw.Draw(mask)
        for t in tri[m[tri[:, 0]]]:
            d.polygon([(UV[i][0] * W, UV[i][1] * H) for i in t], fill=255)
        sel = np.asarray(mask.filter(ImageFilter.MaxFilter(5))) > 0
        yy, xx = np.nonzero(sel)
        y3 = (xx + 0.5) / W * k[0] + (yy + 0.5) / H * k[1] + k[2]
        rgb[yy, xx] *= (1 - 0.3 * np.clip((y3 - collar) / 0.03, 0, 1))[:, None]
        print(f'  neck shaded: {int(sel.sum())} texels, collar at y={collar:.3f}')
    return Image.fromarray(np.clip(rgb + 0.5, 0, 255).astype(np.uint8))


def pad_texture(im, UV, tri):
    """沒有任何三角形用到的貼圖區域，填上最近的有用到的顏色。"""
    from PIL import ImageDraw, ImageFilter
    from scipy import ndimage
    W, H = im.size
    mask = Image.new('L', (W, H))
    d = ImageDraw.Draw(mask)
    for t in tri:
        d.polygon([(UV[i][0] * W, UV[i][1] * H) for i in t], fill=255, outline=255)
    used = np.asarray(mask) > 0
    iy, ix = ndimage.distance_transform_edt(~used, return_distances=False, return_indices=True)
    print(f'  texture padded: {int((~used).sum())} unused texels ({(~used).mean() * 100:.1f}%)')
    return Image.fromarray(np.asarray(im)[iy, ix])


def main(src, out_dir, fix_sides=False):
    g = GLB(src)
    J = g.j
    assert len(J['skins']) == 1 and len(J['meshes']) == 1 and len(J['meshes'][0]['primitives']) == 1
    skin, prim = J['skins'][0], J['meshes'][0]['primitives'][0]
    parent = {c: i for i, n in enumerate(J['nodes']) for c in n.get('children', [])}
    order = []

    def visit(i):
        if i in skin['joints']:
            order.append(i)
        for c in J['nodes'][i].get('children', []):
            visit(c)
    for r in J['scenes'][J.get('scene', 0)]['nodes']:
        visit(r)
    remap = {k: i for i, k in enumerate(order)}
    nodes, world = [], {}
    for k in order:
        n = J['nodes'][k]
        assert not any(q in n for q in ('rotation', 'scale', 'matrix')), n['name'] + '：靜止姿勢只能有位移'
        t = np.array(n.get('translation', [0, 0, 0]), float)
        world[n['name']] = t + (world[J['nodes'][parent[k]]['name']] if parent.get(k) in remap else 0)
        nodes.append({'n': n['name'], 'p': remap.get(parent.get(k), -1), 't': [round(float(v), 5) for v in t]})
    assert world['Hand_L'][0] > 0 > world['Hand_R'][0], '遊戲裡人物的左手邊是 +X'

    blob = bytearray()

    def put(arr, dt):
        while len(blob) % 4:
            blob.append(0)
        off = len(blob)
        blob.extend(np.ascontiguousarray(arr).astype(dt).tobytes())
        return off

    P = g.acc(prim['attributes']['POSITION']).astype(float)
    N = g.acc(prim['attributes']['NORMAL']).astype(float)
    UV = g.acc(prim['attributes']['TEXCOORD_0']).astype(float)
    JI = g.acc(prim['attributes']['JOINTS_0']).astype(int)
    W = g.acc(prim['attributes']['WEIGHTS_0']).astype(float)
    tri = g.acc(prim['indices']).astype(int).reshape(-1, 3)

    # ---------- 權重：每個頂點留最重的兩根
    top = np.argsort(-W, axis=1)[:, :2]
    ji, w = np.take_along_axis(JI, top, 1), np.take_along_axis(W, top, 1)
    rich = (W.sum(1) - w.sum(1)).max() > 0.01            # 第四版：身體是一整塊、關節用到三四根骨頭，四根都留，也不用再加寬混合
    w /= w.sum(1, keepdims=True)
    names = [J['nodes'][j]['name'] for j in skin['joints']]

    # 連在一起的面算一塊（位置相同的頂點視為同一點）
    _, inv = np.unique(P.round(5), axis=0, return_inverse=True)
    inv = inv.ravel()
    up = np.arange(inv.max() + 1)

    def find(a):
        while up[a] != a:
            up[a] = up[up[a]]
            a = up[a]
        return a
    for a, b, c in inv[tri]:
        up[find(b)] = find(a)
        up[find(c)] = find(a)
    part = np.array([find(i) for i in range(len(up))])[inv]

    close_pinholes(P, N, tri, inv, np.array(names)[ji[:, 0]])

    for a, b, r in ([] if rich else SOFT):
        for s in 'LR':
            ia, ib = names.index(f'{a}_{s}'), names.index(f'{b}_{s}')
            top, mid = world[f'{a}_{s}'], world[f'{b}_{s}']
            end = world[('Foot_' if b == 'Shin' else 'Hand_') + s]
            ax = (end - top) / np.linalg.norm(end - top)
            limb = np.isin(ji, [ia, ib]) | (w < 0.004)
            pure = limb.all(1)
            # 只動跨過關節的那一塊（腿、手臂的皮膚），短褲、袖子不動
            cross = [c for c in np.unique(part) if ((ji == ib) & (w > 0.5)).any(1)[part == c].any() and ((ji == ia) & (w > 0.5)).any(1)[part == c].any()]
            m = np.isin(part, cross) & pure
            t = np.clip(((P[m] - mid) @ ax + r) / (2 * r), 0, 1)
            t = t * t * (3 - 2 * t)
            ji[m] = [ia, ib]
            w[m] = np.stack([1 - t, t], 1)

    w8 = np.floor(w[:, :1] * 255 + 0.5).astype(int)
    w8 = np.concatenate([w8, 255 - w8], 1)
    if rich:
        o4 = np.argsort(-W, axis=1)[:, :4]
        ji, w = np.take_along_axis(JI, o4, 1), np.take_along_axis(W, o4, 1)
        w8 = np.floor(w / w.sum(1, keepdims=True) * 255 + 0.5).astype(int)
        w8[:, 0] += 255 - w8.sum(1)
        ji = np.where(w8 > 0, ji, 0)
        print(f'  weights: 4 per vertex ({int((w8[:, 2] > 0).sum())} verts use 3+)')

    # ---------- 帽子（帽身和帽簷是獨立的兩塊）排到最後面
    head = names.index('Head')
    cap = []
    for c in np.unique(part):
        m = part == c
        if (ji[m][:, 0] == head).all() and P[m][:, 1].min() > 1.62:
            cap.append(c)
    assert len(cap) == 2, cap
    is_cap = np.isin(part[tri[:, 0]], cap)
    tri = np.concatenate([tri[~is_cap], tri[is_cap]])

    lo, size = P.min(0), P.max(0) - P.min(0)
    ibm = g.acc(skin['inverseBindMatrices'])
    hdr = {
        'nodes': nodes, 'joints': [remap[j] for j in skin['joints']], 'ibm': put(ibm, '<f4'),
        'verts': len(P), 'indices': int(tri.size), 'bare': int((~is_cap).sum() * 3), 'height': round(float(P[:, 1].max()), 4),
        'lo': [round(float(v), 6) for v in lo], 'size': [round(float(v), 6) for v in size],
        'pos': put(np.round((P - lo) / size * 65535), '<u2'),
        'nor': put(np.round(N / np.linalg.norm(N, axis=1, keepdims=True) * 127), 'i1'),
        'uv': put(np.round(np.clip(UV, 0, 1) * 65535), '<u2'),
        'ji': put(ji, 'u1'), 'jw': put(w8, 'u1'), 'nw': ji.shape[1], 'idx': put(tri.ravel(), '<u2'), 'clips': [],
    }

    # ---------- 出拳動作
    for name in CLIPS:
        a = next(q for q in J['animations'] if q['name'] == name)
        clip = {'name': name, 'tracks': []}
        for c in a['channels']:
            s = a['samplers'][c['sampler']]
            assert s.get('interpolation', 'LINEAR') == 'LINEAR'
            t, v = g.acc(s['input']).ravel(), g.acc(s['output']).astype(float)
            clip['frames'], clip['fps'] = len(t), round(float((len(t) - 1) / (t[-1] - t[0])), 4)
            assert np.abs(np.diff(t) - 1 / clip['fps']).max() < 1e-3
            rot = c['target']['path'] == 'rotation'
            v = nlerp_fix(v) if rot else v
            if np.abs(v - v[0]).max() < 1e-4:
                v = v[:1]
            clip['tracks'].append({'node': remap[c['target']['node']], 'path': 'r' if rot else 't', 'n': len(v),
                                   'off': put(np.round(v * 32767), '<i2') if rot else put(v, '<f4')})
        hdr['clips'].append(clip)

    os.makedirs(out_dir, exist_ok=True)
    with open(os.path.join(out_dir, 'hero2.json'), 'w') as f:
        json.dump(hdr, f, separators=(',', ':'), ensure_ascii=False)
    with open(os.path.join(out_dir, 'hero2_mesh.json'), 'w') as f:
        json.dump({'b64': base64.b64encode(bytes(blob)).decode('ascii')}, f)
    bv = J['bufferViews'][J['images'][0]['bufferView']]
    raw = g.bin[bv.get('byteOffset', 0):][:bv['byteLength']]
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    # 要調側面顏色的部位：衣服、袖子、短褲、口袋、手臂、腿（頭、帽子、鞋襪、手錶不動）
    main_bone = np.array(names)[ji[:, 0]]
    groups = {}
    for c in np.unique(part):
        m = part == c
        bones = {b.split('_')[0] for b in main_bone[m]}
        y = P[m][:, 1]
        if 'Head' in bones or 'Foot' in bones or y.max() - y.min() < 0.15:
            continue
        key = 'shirt' if 'Spine' in bones or y.max() > 1.4 else 'shorts' if y.min() > 0.5 and y.max() < 0.98 else 'arm' if y.min() > 0.9 else 'leg'
        groups.setdefault(key, []).append(c)
    print({k: len(v) for k, v in groups.items()})
    if fix_sides:
        im = even_sides(im, P, UV, tri, part, groups)
    im = pad_texture(shade_neck(im, P, UV, tri, part, main_bone), UV, tri)
    im.save(os.path.join(out_dir, 'hero2_body.jpg'), quality=86)
    print(f'{len(nodes)} bones, {len(P)} verts, {len(tri)} tris (cap {int(is_cap.sum())}), texture {im.size}, clips {[(c["name"], c["frames"], c["fps"]) for c in hdr["clips"]]}')
    for f in ('hero2.json', 'hero2_mesh.json', 'hero2_body.jpg'):
        print(f, os.path.getsize(os.path.join(out_dir, f)))


if __name__ == '__main__':
    main(*sys.argv[1:3], fix_sides='--fix-sides' in sys.argv[3:])
