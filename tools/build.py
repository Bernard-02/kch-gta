#!/usr/bin/env python3
"""打包成可以上傳的 dist/ 資料夾。用法：python3 tools/build.py 4

每一版的程式放在自己的資料夾（v4/、v5/…），這樣瀏覽器不會拿到舊版的快取。
"""
import os, shutil, sys
n = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dist = os.path.join(root, 'dist')
shutil.rmtree(dist, ignore_errors=True)
os.makedirs(dist)
shutil.copytree(os.path.join(root, 'js'), os.path.join(dist, f'v{n}'))
# 資料（地圖、人物模型、貼圖）也放在同一個版本資料夾裡
shutil.copytree(os.path.join(root, 'data'), os.path.join(dist, f'v{n}', 'data'))
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
assert 'src="js/main.js"' in html and '>開發版<' in html
html = html.replace('src="js/main.js"', f'src="v{n}/main.js"').replace('>開發版<', f'>第 {n} 版<')
open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(html)
print('built', dist, sorted(os.listdir(dist)))
