#!/usr/bin/env python3
"""把一個靜態的 GLB 模型（地標）轉成遊戲用的精簡檔。

用法：python3 -I tools/bake_static.py <模型.glb> js/data <名稱> [--drop "節點,節點"] [--detail "節點,節點"] [--far 遠景版.glb]
  --drop    不要的節點（例如模型自帶的馬路）
  --detail  小東西（燈籠、雕花…），遊戲裡離遠了就不畫
  --far     減面過的遠景版（另一個 GLB，材質名稱要跟原模型一樣）；遊戲裡離遠了換成這個

輸出：
  <名稱>.json        目錄：量化範圍、材質、每一塊資料的位置
  <名稱>_mesh.json   {b64: 連續的數值陣列}（artifact 上 .bin 會被當下載檔，所以包成 JSON）
  <名稱>_t0.png …    貼圖

資料格式（省空間）：位置 Int16（整個模型的外框對應到 -32767..32767）、UV Int16（乘上 uvScale）、
頂點色 Uint8 x3（線性色彩）、索引 Uint16 或 Uint32。模型沒有法線，遊戲裡用 flatShading。
"""
import base64, io, json, struct, sys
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

    def image(self, i):
        im = self.j['images'][i]
        bv = self.j['bufferViews'][im['bufferView']]
        o = bv.get('byteOffset', 0)
        return im.get('mimeType', ''), self.bin[o:o + bv['byteLength']]


def main(src, out_dir, name, drop=(), detail=(), far=None):
    G = GLB(src)
    J = G.j
    groups = {}   # (群組, 材質) -> [pos, col, uv, idx]
    kept = []
    mat_names = [m.get('name', '') for m in J.get('materials', [])]

    def collect(glb, group_of, mat_of):
        for n in glb.j['nodes']:
            if 'mesh' not in n or n.get('name') in drop:
                continue
            assert not any(k in n for k in ('translation', 'rotation', 'scale', 'matrix', 'children')), '這支工具只處理沒有位移、沒有階層的節點：' + str(n.get('name'))
            g = group_of(n.get('name'))
            kept.append((n.get('name'), g))
            for pr in glb.j['meshes'][n['mesh']]['primitives']:
                assert pr.get('mode', 4) == 4
                P = glb.acc(pr['attributes']['POSITION']).astype(np.float64)
                nv = len(P)
                if 'COLOR_0' in pr['attributes']:
                    C = glb.acc(pr['attributes']['COLOR_0'])
                    C = (C[:, :3].astype(np.float64) / (255 if C.dtype == np.uint8 else 65535 if C.dtype == np.uint16 else 1))
                else:
                    C = np.ones((nv, 3))
                U = glb.acc(pr['attributes']['TEXCOORD_0']).astype(np.float64) if 'TEXCOORD_0' in pr['attributes'] else np.zeros((nv, 2))
                I = glb.acc(pr['indices']).ravel().astype(np.int64) if 'indices' in pr else np.arange(nv)
                slot = groups.setdefault((g, mat_of(pr.get('material', 0))), [[], [], [], [], 0])
                slot[0].append(P); slot[1].append(C); slot[2].append(U); slot[3].append(I + slot[4]); slot[4] += nv

    collect(G, lambda nm: 'detail' if nm in detail else 'core', lambda m: m)
    if far:
        F = GLB(far)
        collect(F, lambda nm: 'far', lambda m: mat_names.index(F.j['materials'][m].get('name', '')))  # 用材質名稱對回原模型的材質
    allP = np.concatenate([np.concatenate(s[0]) for s in groups.values()])
    lo, hi = allP.min(0), allP.max(0)
    umax = max(np.abs(np.concatenate(s[2])).max() for s in groups.values())
    uv_scale = 2048 if umax < 15.9 else 1024 if umax < 31.9 else 256
    assert umax * uv_scale < 32767, umax

    buf = bytearray()

    def put(arr):
        while len(buf) % 4:
            buf.append(0)
        o = len(buf)
        buf.extend(arr.tobytes())
        return o

    chunks, late = [], []
    for (g, m), (P, C, U, I, nv) in sorted(groups.items()):
        P, C, U, I = np.concatenate(P), np.concatenate(C), np.concatenate(U), np.concatenate(I)
        q = np.round(((P - lo) / (hi - lo) * 2 - 1) * 32767).astype(np.int16)
        uq = np.round(U * uv_scale).astype(np.int16)
        big = nv > 65535
        c = {'g': g, 'm': int(m), 'nv': int(nv), 'ni': int(len(I)), 'pos': put(q), 'uv': put(uq), 'idx': put(I.astype(np.uint32 if big else np.uint16)), 'i32': bool(big)}
        late.append((c, np.round(np.clip(C, 0, 1) * 255).astype(np.uint8)))
        chunks.append(c)
    for c, col in late:   # 一個位元組一格的資料放最後，前面的 16 位元資料才對得齊
        c['col'] = put(col)

    mats = []
    used = {c['m'] for c in chunks}
    for mi, m in enumerate(J.get('materials', [])):
        pbr = m.get('pbrMetallicRoughness', {})
        e = {'name': m.get('name', ''), 'rough': pbr.get('roughnessFactor', 1), 'metal': pbr.get('metallicFactor', 1), 'two': bool(m.get('doubleSided'))}
        if 'emissiveFactor' in m:
            e['emissive'] = m['emissiveFactor']
        if 'baseColorFactor' in pbr:
            e['color'] = pbr['baseColorFactor'][:3]
        t = pbr.get('baseColorTexture')
        if t is not None and mi in used:
            src_i = J['textures'][t['index']]['source']
            mime, raw = G.image(src_i)
            im = Image.open(io.BytesIO(raw)).convert('RGB')
            if max(im.size) > 1024 and 'jpeg' in mime:      # 大張的照片類貼圖重新壓一次
                fn = f'{name}_t{src_i}.jpg'
                im.save(f'{out_dir}/{fn}', quality=84)
            else:
                fn = f'{name}_t{src_i}.' + ('png' if 'png' in mime else 'jpg')
                open(f'{out_dir}/{fn}', 'wb').write(raw)
            e['tex'] = fn
        mats.append(e)
    head = {'v': 1, 'min': [round(float(v), 4) for v in lo], 'max': [round(float(v), 4) for v in hi], 'uvScale': uv_scale,
            'materials': mats, 'chunks': chunks, 'bytes': len(buf), 'nodes': kept}
    json.dump(head, open(f'{out_dir}/{name}.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    json.dump({'b64': base64.b64encode(bytes(buf)).decode()}, open(f'{out_dir}/{name}_mesh.json', 'w'))
    tris = sum(c['ni'] for c in chunks) // 3
    print(f'{name}: 保留 {len(kept)} 個節點、{sum(c["nv"] for c in chunks)} 個點、{tris} 個三角形（常駐 {sum(c["ni"] for c in chunks if c["g"] == "core") // 3}、細節 {sum(c["ni"] for c in chunks if c["g"] == "detail") // 3}），'
          f'遠景版 {sum(c["ni"] for c in chunks if c["g"] == "far") // 3}；{len(chunks)} 塊，資料 {len(buf) / 1e6:.2f} MB，UV 最大 {umax:.1f}（x{uv_scale}），用到的材質 {sorted(used)}')
    print('  外框', head['min'], head['max'])


if __name__ == '__main__':
    a = sys.argv[1:]
    opt = {'--drop': (), '--detail': (), '--far': None}
    while len(a) > 3:
        k, v = a[3], a[4]
        opt[k] = v if k == '--far' else tuple(s.strip() for s in v.split(','))
        a = a[:3] + a[5:]
    main(a[0], a[1], a[2], opt['--drop'], opt['--detail'], opt['--far'])
