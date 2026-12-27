#!/usr/bin/env python3
"""地標預覽截圖：python3 -I tools/lm_shot.py "<建築名稱>" [視角,視角…] [--col] [--mod js/lm/xxx.js --to "東,北"] [--look "x,y,z,lx,ly,lz"] [--tag 名字]
每個視角存一張 shots/lm_<代號>_<視角>.jpg。視角：front fl fr back close air top（不給就全部）。
--col   畫出碰撞線（紅：牆、柱子；綠：走得上去的迴廊地板），通常配 top 視角看
--mod   還沒登記到 js/heritage.js 的地標：直接指定模組檔，--to 是正面朝著的那個點（資料座標：東,北）
--look  自訂視角（地標的局部座標：x 往右、y 向上、z 朝正面外頭；前三個是相機位置、後三個是看向哪裡），存成 lm_<代號>_look.jpg
--tag   檔名裡的代號（預設用建築名稱）；同時試兩種做法時用它分開
--poi   不是建築的地標（雕像、柱子）：--poi "東,北" --size 公尺，在那個點上擺一塊方形場地來預覽；建築名稱那一格隨便給個名字
--exact 配 --to：正面「剛好」朝著那個點（不照外框的邊對齊）；圓的、外框歪歪扭扭的建築用。登記時寫 face: { to: [...], exact: true }
建築沒有名字的話用「#編號」（例如 "#39823"）。視角之間用逗號、不要用空白（例如 fl,fr,top）。"""
import asyncio, os, re, subprocess, sys, time, socket, json, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shot import THREE_LOCAL, FONT_CSS   # noqa: E402
from playwright.async_api import async_playwright   # noqa: E402
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, 'shots')


async def main(name, views, col, look, mod=None, to=None, tag=None, poi=None, size=None, exact=False):
    os.makedirs(OUT, exist_ok=True)
    sk = socket.socket(); sk.bind(('127.0.0.1', 0)); port = sk.getsockname()[1]; sk.close()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=HERE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    slug = re.sub(r'[^a-z0-9]+', '_', (tag or name).lower()).strip('_')
    logs = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'])
            page = await (await b.new_context(viewport={'width': 1280, 'height': 720}, device_scale_factor=1)).new_page()
            page.on('console', lambda m: logs.append(f'{m.type}: {m.text}') if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
            page.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))

            async def route(r):
                u = r.request.url
                if 'three.min.js' in u: await r.fulfill(path=THREE_LOCAL, content_type='application/javascript')
                elif 'fonts.googleapis' in u and FONT_CSS: await r.fulfill(body=FONT_CSS, content_type='text/css')
                elif 'fonts.g' in u: await r.abort()
                else: await r.continue_()
            await page.route('**/*', route)
            await page.goto(f'http://127.0.0.1:{port}/tools/lm_preview.html?name={urllib.parse.quote(name)}' + ('&col=1' if col else '') + (f'&mod={urllib.parse.quote(mod)}' if mod else '') + (f'&to={to}' if to else '') + ('&exact=1' if exact else '') + (f'&poi={poi}&size={size or 8}' if poi else ''))
            try:
                await page.wait_for_function('window.LM && window.LM.ready', timeout=90000)
            except Exception:
                print('預覽頁沒有載入成功'); print('\n'.join(logs[:20])); await b.close(); return
            info = await page.evaluate('LM.info')
            print(json.dumps(info, ensure_ascii=False))
            for v in views or await page.evaluate('LM.views'):
                await page.evaluate(f'LM.view("{v}")')
                await page.screenshot(path=f'{OUT}/lm_{slug}_{v}.jpg', type='jpeg', quality=84)
            if look:
                await page.evaluate(f'LM.look({look})')
                await page.screenshot(path=f'{OUT}/lm_{slug}_look.jpg', type='jpeg', quality=84)
            await b.close()
    finally:
        srv.terminate()
    print('\n'.join(logs[:20]) if logs else 'no console errors')


if __name__ == '__main__':
    argv, opt = sys.argv[1:], {}
    for key in ('--look', '--mod', '--to', '--tag', '--poi', '--size'):
        if key in argv:
            i = argv.index(key); opt[key[2:]] = argv[i + 1]; del argv[i:i + 2]
    a = [x for x in argv if not x.startswith('--')]
    asyncio.run(main(a[0], a[1].split(',') if len(a) > 1 else None, '--col' in argv, opt.get('look'), opt.get('mod'), opt.get('to'), opt.get('tag'), opt.get('poi'), opt.get('size'), '--exact' in argv))
