#!/usr/bin/env python3
"""把 Microsoft Rocketbox（MIT 授權）的人物和動作轉成遊戲用的精簡檔。

流程：FBX --(FBX2glTF)--> GLB --(這支程式)--> data/hero.json + hero_mesh.json + 三張貼圖
用法：python3 tools/bake_hero.py <放 GLB 的資料夾> <Rocketbox 的 Textures 資料夾> <貼圖前綴，例如 m002> data/

hero.json 是目錄（骨架、每一段資料的位置、動作清單），hero_mesh.json 裡是 base64 編碼的連續數值陣列。
"""
import json, struct, sys, os
import numpy as np
from PIL import Image

CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class GLB:
    def __init__(self, path):
        d = open(path, 'rb').read()
        assert d[:4] == b'glTF', path
        o = 12
        self.bin = b''
        while o < len(d):
            n, t = struct.unpack('<II', d[o:o + 8])
            c = d[o + 8:o + 8 + n]
            o += 8 + n
            if t == 0x4E4F534A:
                self.j = json.loads(c)
            elif t == 0x004E4942:
                self.bin = c

    def acc(self, i):
        a = self.j['accessors'][i]
        bv = self.j['bufferViews'][a['bufferView']]
        dt = np.dtype(CT[a['componentType']])
        nc = NC[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
        stride = bv.get('byteStride', 0)
        if stride and stride != dt.itemsize * nc:
            raw = np.frombuffer(self.bin, np.uint8, count=stride * (a['count'] - 1) + dt.itemsize * nc, offset=off)
            idx = (np.arange(a['count'])[:, None] * stride + np.arange(dt.itemsize * nc)[None, :]).ravel()
            return np.frombuffer(raw[idx].tobytes(), dt).reshape(a['count'], nc)
        return np.frombuffer(self.bin, dt, count=a['count'] * nc, offset=off).reshape(a['count'], nc)


def safe(name):
    return name.replace(' ', '_').replace('.', '_')


def nlerp_fix(q):
    """讓相鄰的四元數在同一個半球，內插才不會繞遠路"""
    q = q.copy()
    for i in range(1, len(q)):
        if np.dot(q[i], q[i - 1]) < 0:
            q[i] = -q[i]
    return q


def main(glb_dir, tex_dir, prefix, out_dir):
    av = GLB(os.path.join(glb_dir, 'avatar.glb'))
    J = av.j
    skin = J['skins'][0]
    parent = {}
    for i, n in enumerate(J['nodes']):
        for c in n.get('children', []):
            parent[c] = i
    # 需要的節點：所有骨頭和它們的祖先，父節點排在前面
    need = set()
    for jn in skin['joints']:
        k = jn
        while k is not None and k not in need:
            need.add(k)
            k = parent.get(k)
    order = []

    def visit(i):
        if i in need:
            order.append(i)
        for c in J['nodes'][i].get('children', []):
            visit(c)
    for r in J['scenes'][0]['nodes']:
        visit(r)
    remap = {g: i for i, g in enumerate(order)}
    nodes = []
    for g in order:
        n = J['nodes'][g]
        nodes.append({'n': safe(n['name']), 'p': remap.get(parent.get(g), -1),
                      't': [round(v, 6) for v in n.get('translation', [0, 0, 0])],
                      'r': [round(v, 6) for v in n.get('rotation', [0, 0, 0, 1])],
                      's': [round(v, 6) for v in n.get('scale', [1, 1, 1])]})
    names = [n['n'] for n in nodes]

    blob = bytearray()

    def put(arr):
        while len(blob) % 4:
            blob.append(0)
        off = len(blob)
        blob.extend(np.ascontiguousarray(arr).tobytes())
        return off

    hdr = {'nodes': nodes, 'joints': [remap[j] for j in skin['joints']]}
    hdr['ibm'] = put(av.acc(skin['inverseBindMatrices']).astype('<f4'))

    # 網格：三個材質（身體、頭、頭髮）併成一個幾何
    P, N, UV, JI, JW, IDX, groups = [], [], [], [], [], [], []
    base = 0
    istart = 0
    for prim in J['meshes'][0]['primitives']:
        a = prim['attributes']
        pos = av.acc(a['POSITION']).astype('<f4')
        w = av.acc(a['WEIGHTS_0']).astype(np.float64)
        w = w / np.maximum(w.sum(1, keepdims=True), 1e-9)
        w8 = np.floor(w * 255 + 0.5).astype(np.int32)
        w8[np.arange(len(w8)), w8.argmax(1)] += 255 - w8.sum(1)  # 四個權重加起來剛好 255
        idx = av.acc(prim['indices']).astype(np.int64).ravel() + base
        P.append(pos); N.append(av.acc(a['NORMAL']).astype('<f4')); UV.append(av.acc(a['TEXCOORD_0']).astype('<f4'))
        JI.append(av.acc(a['JOINTS_0']).astype(np.uint8)); JW.append(w8.astype(np.uint8)); IDX.append(idx)
        groups.append({'start': istart, 'count': len(idx), 'mat': prim['material']})
        base += len(pos)
        istart += len(idx)
    P = np.concatenate(P)
    hdr['verts'] = int(len(P))
    hdr['pos'] = put(P)
    hdr['nor'] = put(np.concatenate(N))
    hdr['uv'] = put(np.concatenate(UV))
    hdr['ji'] = put(np.concatenate(JI))
    hdr['jw'] = put(np.concatenate(JW))
    idx = np.concatenate(IDX)
    hdr['indices'] = int(len(idx))
    hdr['idx'] = put(idx.astype('<u2'))
    hdr['groups'] = groups
    hdr['materials'] = [safe(m['name']) for m in J['materials']]
    hdr['height'] = float(P[:, 2].max())

    # 動作
    CLIPS = [('idle', 'm_idle_neutral_01', 2, None), ('walk', 'm_walk_neutral_01', 1, None), ('run', 'm_run_neutral_01', 1, None),
             ('sprint', 'm_run_fast_01', 1, None), ('sit', 'm_sit_chair_idle_neutral_01', 1, 0)]
    hdr['clips'] = []
    for cname, fname, step, pose in CLIPS:
        g = GLB(os.path.join(glb_dir, fname + '.glb'))
        a = g.j['animations'][0]
        cn = {safe(n['name']): n for n in g.j['nodes']}
        chan = {}
        times = None
        for c in a['channels']:
            s = a['samplers'][c['sampler']]
            chan[(safe(g.j['nodes'][c['target']['node']]['name']), c['target']['path'])] = g.acc(s['output']).astype(np.float64)
            times = g.acc(s['input']).ravel()
        fps = round(1 / float(times[1] - times[0]))
        frames = len(times)
        sel = np.array([pose]) if pose is not None else np.arange(0, frames, step)
        if pose is None and sel[-1] != frames - 1:
            sel = np.append(sel, frames - 1)
        clip = {'name': cname, 'fps': fps / step, 'frames': int(len(sel)), 'tracks': []}
        root = chan.get(('Bip01', 'translation'))
        dur = (frames - 1) / fps
        clip['speed'] = round(float(abs(root[-1, 2] - root[0, 2]) / dur), 3) if root is not None and pose is None else 0
        loop_err = 0.0
        for ni, nm in enumerate(names):
            q = chan.get((nm, 'rotation'))
            if q is not None and pose is None and np.abs(q - q[0]).max() > 1e-5:
                q = nlerp_fix(q)
                loop_err = max(loop_err, float(np.abs(q[-1] - q[0]).max()))
                # 最後一格和第一格差一點點：把誤差平均攤到整段，循環播放時才不會跳一下
                q = q + np.linspace(0, 1, len(q))[:, None] * (q[0] - q[-1])
                q /= np.linalg.norm(q, axis=1, keepdims=True)
                v = q[sel]
            elif q is not None:
                v = q[[pose or 0]]
            elif nm in cn and 'rotation' in cn[nm]:
                v = np.array([cn[nm]['rotation']])
            else:
                continue
            clip['tracks'].append({'node': ni, 'path': 'r', 'n': int(len(v)), 'off': put(v.astype('<f4'))})
        if root is not None:
            if pose is None:
                root = root + np.linspace(0, 1, len(root))[:, None] * (root[0] - root[-1]) * np.array([1, 1, 0])
            t = root[sel].copy()
            t[:, 0] -= t[:, 0].mean()
            t[:, 2] = 0  # 前進的位移由遊戲控制，動作本身原地踏步
            clip['tracks'].append({'node': names.index('Bip01'), 'path': 't', 'n': int(len(t)), 'off': put(t.astype('<f4'))})
        hdr['clips'].append(clip)
        print(f'{cname:7s} {frames} frames @ {fps} fps → {len(sel)} keys, speed {clip["speed"]} m/s, loop error {loop_err:.4f}')

    os.makedirs(out_dir, exist_ok=True)
    # 數值陣列用 base64 包在 JSON 裡：.bin 檔在某些主機上會被當成下載檔，包成 JSON 到哪裡都讀得到
    import base64
    json.dump({'b64': base64.b64encode(bytes(blob)).decode('ascii')}, open(os.path.join(out_dir, 'hero_mesh.json'), 'w'))
    json.dump(hdr, open(os.path.join(out_dir, 'hero.json'), 'w'), separators=(',', ':'))

    # 貼圖：縮小存成 JPG/PNG。膚色和髮色調成比較接近本地人的樣子
    def grade(im, hair):
        a = np.asarray(im.convert('RGB')).astype(np.float32) / 255
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        mx, mn = a.max(-1), a.min(-1)
        sat = (mx - mn) / np.maximum(mx, 1e-4)
        hue = np.where((mx == r) & (mx > mn), ((g - b) / np.maximum(mx - mn, 1e-4)) % 6, 9) * 60
        skin = ((hue < 30) | (hue > 345)) & (sat > 0.16) & (sat < 0.62) & (mx > 0.42)
        out = a.copy()
        out[skin] = np.clip(out[skin] * np.array([0.9, 0.83, 0.72]) + np.array([0.0, 0.012, 0.0]), 0, 1)
        if hair:
            dark = (mx < 0.42) & (mx > 0.03) & (r >= b)
            out[dark] *= 0.5
        return Image.fromarray((out * 255 + 0.5).astype(np.uint8))

    body = Image.open(os.path.join(tex_dir, prefix + '_body_color.tga'))
    grade(body, False).resize((1024, 1024), Image.LANCZOS).save(os.path.join(out_dir, 'hero_body.jpg'), quality=86)
    head = Image.open(os.path.join(tex_dir, prefix + '_head_color.tga'))
    grade(head, True).resize((512, 512), Image.LANCZOS).save(os.path.join(out_dir, 'hero_head.jpg'), quality=88)
    op = os.path.join(tex_dir, prefix + '_opacity_color.tga')
    if os.path.exists(op):
        im = Image.open(op).convert('RGBA')
        rgb = grade(im, True)
        rgb.putalpha(im.getchannel('A'))
        rgb.resize((512, 512), Image.LANCZOS).save(os.path.join(out_dir, 'hero_hair.png'))
    for f in sorted(os.listdir(out_dir)):
        if f.startswith('hero'):
            print(f, os.path.getsize(os.path.join(out_dir, f)))


if __name__ == '__main__':
    main(*sys.argv[1:5])
