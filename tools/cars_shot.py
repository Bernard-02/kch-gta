#!/usr/bin/env python3
"""車子預覽截圖：python3 -I tools/cars_shot.py <車款> [組,組…] [--out 資料夾]
組：ext（左前、右前、左後、右後） flat（側、前、後、俯視） close（車頭、車尾、輪子、車內） more（頭燈、尾燈、輪拱、駕駛座） lods（三段並排） colors（白、銀灰、紅） fight（找兩片疊在一起會閃的地方，印出數字，不拍圖）
不給就全部。圖在 shots/car_<車款>_<組>.jpg。用的是 js/data/cars.json，先跑 tools/cars/build_cars.py。"""
import asyncio, json, os, socket, subprocess, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shot import THREE_LOCAL   # noqa: E402
from playwright.async_api import async_playwright   # noqa: E402
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def sheets(t):
    W, S, R = 0xf2f1ec, 0x9aa0a6, 0xb3261e
    fix = {'vanp': W, 'bus': W, 'lorry': 0x4a80b8}.get(t)      # 塗裝固定的車
    c = lambda v, color=R, lod='drive': dict(type=t, view=v, color=fix or color, lod=lod)
    return {
        'ext': [[c('fl'), c('fr', S), c('rl', S), c('rr')]],
        'flat': [[c('side', S), c('front', S), c('rear', S), c('top', S)]],
        'close': [[c('nose', S), c('tail', S), c('wheel', S), c('cabin', S)]],
        'more': [[c('lamp', W), c('lampr', W), c('arch', W), c('cabin2', W)]],
        'lods': [[c('fl', S, 2), c('rl', S, 2), c('fl', S, 1), c('rl', S, 1), c('fl', S, 0), c('rl', S, 0)], 1500, 1260],
        'colors': [[c('fl', W), c('rl', W), c('fl', S), c('rl', S), c('fl', R), c('rl', R)], 1500, 1260],
        'big': [[c('fl', R)], 1600, 900, 1],
        'bigr': [[c('rl', W)], 1600, 900, 1],
        'bigs': [[c('side', S)], 1600, 700, 1],
    }


async def main(t, groups, out):
    os.makedirs(out, exist_ok=True)
    sk = socket.socket(); sk.bind(('127.0.0.1', 0)); port = sk.getsockname()[1]; sk.close()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=HERE, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.6); logs = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'])
            page = await (await b.new_context(viewport={'width': 1600, 'height': 1300}, device_scale_factor=1)).new_page()
            page.on('console', lambda m: logs.append(f'{m.type}: {m.text}') if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
            page.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))

            async def route(r):
                if 'three.min.js' in r.request.url: await r.fulfill(path=THREE_LOCAL, content_type='application/javascript')
                else: await r.continue_()
            await page.route('**/*', route)
            await page.goto(f'http://127.0.0.1:{port}/tools/cars_preview.html')
            try: await page.wait_for_function('window.CP && window.CP.ready', timeout=60000)
            except Exception: print('預覽頁沒有載入成功'); print('\n'.join(logs[:20])); await b.close(); return
            S = sheets(t)
            for g in groups or [*S, 'fight']:
                if g == 'fight':      # 搶深度的地方（會閃）：每段細緻度在會看到它的距離各掃四個角度，要都是 0
                    for lod, dists in ((2, (4, 9, 17)), (1, (18, 35, 50)), (0, (50, 120, 300))):
                        r = []
                        for d in dists:
                            for sx, sz in ((.6, .8), (-.8, .6), (.75, -.66), (-.5, -.87)):
                                n, pts = await page.evaluate(f'CP.fight({json.dumps(dict(type=t, lod=lod, color=0x9aa0a6, p=[sx * d, 1.7, sz * d], l=[0, .7, 0], fov=min(58, 900 / d / 2)))})')
                                r.append(n)
                                if n > 6: print('   會閃？', lod, d, (sx, sz), n, pts)
                        print('fight lod', lod, r)
                    continue
                cells, *o = S[g]; w, h = (o + [1600, 1000])[:2] if o else (1600, 1000); cols = o[2] if len(o) > 2 else 2
                info = await page.evaluate(f'CP.sheet({json.dumps(cells)}, {w}, {h}, {cols})')
                print(g, [round(i) for i in info])
                await page.screenshot(path=f'{out}/car_{t}_{g}.jpg', type='jpeg', quality=88, clip=dict(x=0, y=0, width=w, height=h))
            await b.close()
    finally:
        srv.terminate()
    print('\n'.join(logs[:20]) if logs else 'no console errors')


if __name__ == '__main__':
    a = sys.argv[1:]; out = os.path.join(HERE, 'shots')
    if '--out' in a: i = a.index('--out'); out = a[i + 1]; del a[i:i + 2]
    asyncio.run(main(a[0], a[1].split(',') if len(a) > 1 else None, out))
