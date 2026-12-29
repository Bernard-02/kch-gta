#!/usr/bin/env python3
"""介面的字型（第 37 版：整個介面只用一種字）。用法：python3 -I tools/fonts.py

  js/data/imbue.woff2    英文、數字：Imbue（OFL），從 npm 的 @fontsource-variable/imbue 拿（粗細和「大小字各有一套筆畫」兩個軸都在）
  js/data/krserif.woff2  中文：思源宋體（OFL）SemiBold，只留介面、街名、地名、抵達卡有用到的字；介面加了新的字要重跑
另外把街名、地名的繁轉簡對照寫進 js/i18n.js 的 S、H。
"""
import json, os, re, subprocess, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMBUE = os.environ.get('KR_IMBUE', '/home/claude/uiart/f/node_modules/@fontsource-variable/imbue/files/imbue-latin-standard-normal.woff2')
CJK = '/usr/share/fonts/opentype/noto/NotoSerifCJK-SemiBold.ttc'
p18 = os.path.join(root, 'js/i18n.js'); src = open(p18, encoding='utf-8').read()
d = json.load(open(os.path.join(root, 'js/data/kuching.json'), encoding='utf-8'))
names = ''.join(filter(None, [r.get('z') for r in d['roads']] + [p.get('z') for p in d['pois']])) + ''.join(re.findall(r"z: '([^']*)'", open(os.path.join(root, 'js/roadsigns.js'), encoding='utf-8').read())) + ''.join(re.findall(r"zh: '([^']*)'", src))
han = sorted(set(re.findall(r'[\u4e00-\u9fff]', names)))
try:
    sys.path[:0] = [q for q in os.environ.get('KR_PY', '').split(':') if q]
    from opencc import OpenCC
    cc = OpenCC('t2s'); pairs = [(c, cc.convert(c)) for c in han]; pairs = [(a, b) for a, b in pairs if a != b and len(b) == 1]
    new = f"/*S2*/const S = '{''.join(a for a, _ in pairs)}', H = '{''.join(b for _, b in pairs)}';/*S2*/"
    src = re.sub(r'/\*S2\*/.*?/\*S2\*/', lambda m: new, src); open(p18, 'w', encoding='utf-8').write(src)
except ImportError: print('沒有 opencc（pip install opencc-python-reimplemented）：繁轉簡對照沒有更新')
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
chars = set(re.findall(r'[^\x00-\x7f]', src + html + names))
out = os.path.join(root, 'js/data/krserif.woff2')
from fontTools import subset
o = subset.Options(); o.flavor = 'woff2'; o.font_number = 3; o.layout_features = ['kern', 'palt', 'locl']; o.hinting = False
from fontTools.ttLib import TTCollection
fonts = TTCollection(CJK).fonts; o.font_number = next(i for i, f in enumerate(fonts) if 'CJK TC' in f['name'].getDebugName(4) and 'Mono' not in f['name'].getDebugName(4))
f = subset.load_font(CJK, o); s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in chars]); s.subset(f); subset.save_font(f, out, o)
open(os.path.join(root, 'js/data/imbue.woff2'), 'wb').write(open(IMBUE, 'rb').read())
print('中文', len(han), '個地名用字、全部', len(chars), '個字', os.path.getsize(out), 'bytes；Imbue', os.path.getsize(os.path.join(root, 'js/data/imbue.woff2')))
