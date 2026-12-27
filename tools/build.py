#!/usr/bin/env python3
"""打包成可以上傳的 dist/ 資料夾。用法：python3 tools/build.py 4 [--docs]

每一版的程式放在自己的資料夾（v4/、v5/…），這樣瀏覽器不會拿到舊版的快取。
--docs：正式發版時加。把同一份成品也放進 docs/（會進 git），GitHub Pages 就是公開這個資料夾：
        使用者在 https://bernard-02.github.io/kch-gta/ 看到的就是它。測試時不要加，docs/ 才不會被測試版蓋掉。
        正式發版只打包 git 認得的檔案（已經 git add 的）：別的 agent 還在寫、還沒收進來的檔案（例如 js/lm/ 裡做到一半的地標）不會被帶出去。
"""
import os, shutil, subprocess, sys
n = sys.argv[1]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dist = os.path.join(root, 'dist')
shutil.rmtree(dist, ignore_errors=True)
os.makedirs(dist)
# 資料（地圖、人物模型、貼圖）在 js/data/ 裡，跟程式一起複製進版本資料夾
shutil.copytree(os.path.join(root, 'js'), os.path.join(dist, f'v{n}'))
if '--docs' in sys.argv[2:]:
    stray = subprocess.run(['git', 'ls-files', '--others', '--exclude-standard', 'js'], cwd=root, capture_output=True, text=True).stdout.split('\n')
    for f in filter(None, stray):
        os.remove(os.path.join(dist, f'v{n}', os.path.relpath(f, 'js')))
        print('沒有打包（git 還不認得）：', f)
    for d, _, files in os.walk(os.path.join(dist, f'v{n}'), topdown=False):
        if not os.listdir(d):
            os.rmdir(d)
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
assert 'src="js/main.js"' in html and 'src="js/data/loading.jpg"' in html and '>開發版<' in html
html = html.replace('src="js/main.js"', f'src="v{n}/main.js"').replace('src="js/data/loading.jpg"', f'src="v{n}/data/loading.jpg"').replace('>開發版<', f'>第 {n} 版<')
open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(html)
print('built', dist, sorted(os.listdir(dist)))
if '--docs' in sys.argv[2:]:
    docs = os.path.join(root, 'docs')
    shutil.rmtree(docs, ignore_errors=True)
    shutil.copytree(dist, docs)
    open(os.path.join(docs, '.nojekyll'), 'w').close()   # 叫 GitHub Pages 原樣送出檔案，不要再跑它自己的網站產生器
    print('docs', sorted(os.listdir(docs)))
