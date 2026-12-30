#!/usr/bin/env python3
"""打包成可以上傳的 dist/ 資料夾。用法：python3 tools/build.py 33 [--docs]

  dist/index.html          最前面塞了 tools/boot.js：頁面一打開就同時開始下載下面全部的檔案，畫出真的進度
  dist/g/app-<指紋>.js     全部的程式（js/main.js 和它用到的）用 esbuild 併成一個檔案
  dist/g/worker-<指紋>.js  背景工人的開頭（js/worker.js，幾行；它再載入同一份 app）
  dist/d/<名字>-<指紋>.*   js/data/ 的地圖、模型、貼圖、字型

檔名裡的指紋是照內容算的：內容沒變、檔名就不變，瀏覽器下載過的不用再下載（boot.js 存在 Cache Storage 裡）。第 32 版以前每一版整個資料夾換名字、
程式分成一百三十幾個檔案，所以每次更新都要從頭下載 11 MB、排隊 160 次（使用者 2026-12-28：「不知道為什麽這次要loading那麽久」）。

--docs：正式發版時加。把同一份成品也放進 docs/（會進 git），GitHub Pages 就是公開這個資料夾：
        使用者在 https://bernard-02.github.io/kch-gta/ 看到的就是它。測試時不要加，docs/ 才不會被測試版蓋掉。
        正式發版時，程式用到的每一個檔案都要先 git add（併檔的清單會檢查），還沒收進來的資料檔不會被帶出去。
esbuild：npm 裝在 /home/claude/esb（換地方就設環境變數 KR_ESBUILD）。
"""
import glob, hashlib, json, os, re, shutil, subprocess, sys
n, docs_mode = sys.argv[1], '--docs' in sys.argv[2:]
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
dist, tmp = os.path.join(root, 'dist'), os.path.join(root, 'dist.tmp')
ESB = os.environ.get('KR_ESBUILD', '/home/claude/esb/node_modules/.bin/esbuild')
LATER = {'outer.json', 'hero_body.jpg', 'hero_head.jpg', 'hero_hair.png', 'loading.jpg', 'cover_front.webp', 'oranienbaum.woff2', 'krserif.woff2', 'card_bazaar.jpg', 'card_bridge.jpg', 'card_cats.jpg'}   # 不用一開始就下載的：造型 A 的貼圖（換過去才載）、抵達卡（走到才載）；開始畫面的照片和字型是網頁自己載
tag = lambda b: hashlib.sha256(b).hexdigest()[:10]
for d in (dist, tmp): shutil.rmtree(d, ignore_errors=True)
os.makedirs(dist + '/g'); os.makedirs(dist + '/d')
untracked = set(filter(None, subprocess.run(['git', 'ls-files', '--others', '--exclude-standard', 'js'], cwd=root, capture_output=True, text=True).stdout.split('\n'))) if docs_mode else set()

# 程式：併成一個檔案
r = subprocess.run([ESB, 'js/main.js', '--bundle', '--format=esm', '--minify', '--charset=utf8', '--target=es2020', '--legal-comments=none', '--log-level=warning', '--metafile=' + tmp + '/meta.json', '--outfile=' + tmp + '/app.js'], cwd=root)
if r.returncode: sys.exit('esbuild 失敗')
used = set(json.load(open(tmp + '/meta.json'))['inputs'])
if used & untracked: sys.exit('這些檔案程式有用到、但還沒 git add：' + '、'.join(sorted(used & untracked)))
code = open(tmp + '/app.js', 'rb').read()
app = f'g/app-{tag(code)}.js'
open(os.path.join(dist, app), 'wb').write(code)
if 'js/worker.js' in untracked: sys.exit('js/worker.js 還沒 git add')
wcode = subprocess.run([ESB, '--minify', '--charset=utf8', '--target=es2020', '--format=esm', '--loader=js'], input=open(os.path.join(root, 'js/worker.js'), encoding='utf-8').read(), capture_output=True, text=True, check=True).stdout.encode()
worker = f'g/worker-{tag(wcode)}.js'
open(os.path.join(dist, worker), 'wb').write(wcode)

# 資料
FILES = {}
for p in sorted(glob.glob(os.path.join(root, 'js/data/*'))):
    f = os.path.basename(p); b = open(p, 'rb').read()
    if 'js/data/' + f in untracked: print('沒有打包（git 還不認得）：', f); continue
    if f.endswith('.txt'): open(f'{dist}/d/{f}', 'wb').write(b); continue        # 授權文字：照原名放著
    stem, ext = os.path.splitext(f); out = f'd/{stem}-{tag(b)}{ext}'
    open(os.path.join(dist, out), 'wb').write(b)
    FILES[f] = [out, len(b), 0 if f in LATER else 1]

# 網頁
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
three = re.search(r'<script src="(https://cdn\.jsdelivr\.net/npm/three@[^"]+)"', html).group(1)
boot = open(os.path.join(root, 'tools/boot.js'), encoding='utf-8').read()
boot = subprocess.run([ESB, '--minify', '--charset=utf8', '--target=es2020', '--loader=js'], input=boot.replace('F = FILES,', 'F = ' + json.dumps(FILES, separators=(',', ':')) + ',').replace('APP_JS', json.dumps(app)).replace('WORKER_JS', json.dumps(worker)).replace('THREE_JS', json.dumps(three)), capture_output=True, text=True, check=True).stdout.strip()
for a in ('src="js/main.js"', 'src="js/data/loading.jpg"', 'src="js/data/cover_front.webp"', '>開發版<', '<script src="https://cdn.jsdelivr.net/npm/three@'): assert html.count(a) == 1, a
html, k = re.subn(r'<!--boot：.*?-->', lambda m: f'<script>{boot}</script>\n<link rel="preload" as="script" href="{three}">\n<link rel="modulepreload" href="{app}">', html)
assert k == 1
html = re.sub(r'js/data/([\w.-]+)', lambda m: FILES[m[1]][0], html)   # 網頁直接用到的照片、字型：換成帶指紋的檔名
html = html.replace('src="js/main.js"', f'src="{app}"').replace('>開發版<', f'>v{n}<')
open(os.path.join(dist, 'index.html'), 'w', encoding='utf-8').write(html)
shutil.rmtree(tmp, ignore_errors=True)
print(f'第 {n} 版：程式 {len(code) / 1e6:.2f} MB、一開始要下載的資料 {sum(v[1] for v in FILES.values() if v[2]) / 1e6:.2f} MB（{sum(1 for v in FILES.values() if v[2])} 個檔案）')
if docs_mode:
    docs = os.path.join(root, 'docs')
    shutil.rmtree(docs, ignore_errors=True)
    shutil.copytree(dist, docs)
    open(os.path.join(docs, '.nojekyll'), 'w').close()   # 叫 GitHub Pages 原樣送出檔案，不要再跑它自己的網站產生器
    print('docs', sorted(os.listdir(docs)))
