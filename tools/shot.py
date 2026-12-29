# 用法：python3 kr.py steps.json   steps = [[name, js], ...]；每一步執行 js 後截圖（name 為空就不截）
# 第 36 版起遊戲先蓋起點附近、其他的在背景補：這裡會等全部補完（__kr.world.allReady）才開始第一步。要拍「剛進遊戲、還沒補完」的樣子就設 KR_WAIT=0
import asyncio, json, sys, subprocess, time, os
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROOT = os.environ.get('KR_ROOT', os.path.join(HERE, 'dist'))   # KR_ROOT、KR_PATH：改成測別的資料夾、別的網址路徑（例如模擬 GitHub Pages 的 /kch-gta/）
OUT = os.path.join(HERE, 'shots')
os.makedirs(OUT, exist_ok=True)
THREE_LOCAL = '/home/claude/kr-test/package/build/three.min.js'
FONT_DIR = '/home/claude/kr-test/node_modules/@fontsource/barlow-condensed/files'
def _font_css():
    import base64
    out = ''
    for wt in (500, 700):
        f = f'{FONT_DIR}/barlow-condensed-latin-{wt}-normal.woff2'
        if not os.path.exists(f): return ''
        out += "@font-face{font-family:'Barlow Condensed';font-style:normal;font-weight:%d;font-display:swap;src:url(data:font/woff2;base64,%s) format('woff2')}\n" % (wt, base64.b64encode(open(f, 'rb').read()).decode())
    return out
FONT_CSS = _font_css()
async def main(steps, vw=1280, vh=720):
    import socket
    sk = socket.socket(); sk.bind(('127.0.0.1', 0)); PORT = sk.getsockname()[1]; sk.close()  # 每次用一個空的埠，兩個人同時測才不會撞
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '--bind', '127.0.0.1'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    logs = []
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'])
            ctx = await b.new_context(viewport={'width': vw, 'height': vh}, device_scale_factor=1)
            page = await ctx.new_page()
            page.on('console', lambda m: logs.append(f'{m.type}: {m.text}'))
            page.on('pageerror', lambda e: logs.append(f'PAGEERROR: {e}'))
            async def route(r):
                u = r.request.url
                if 'three.min.js' in u: await r.fulfill(path=THREE_LOCAL, content_type='application/javascript')
                elif 'fonts.googleapis' in u and FONT_CSS: await r.fulfill(body=FONT_CSS, content_type='text/css')   # 介面和招牌用的窄體字：測試機連不到 Google Fonts，改用本機的同一套字
                elif 'fonts.g' in u: await r.abort()
                else: await r.continue_()
            await page.route('**/*', route)
            if not os.environ.get('KR_MENU'): await page.add_init_script('window.KR_AUTO = true')   # 直接進遊戲；KR_MENU=1 才停在開始畫面
            if os.environ.get('KR_WAIT') == '0': await page.add_init_script('window.KR_HOLD = new Promise((ok) => { window.KR_GO = ok; });')   # 停在「只有起點附近」；步驟裡呼叫 KR_GO() 才繼續補
            await page.goto(f'http://127.0.0.1:{PORT}/' + os.environ.get('KR_PATH', 'index.html'))
            await page.wait_for_function('window.__kr || !document.getElementById("fatal").hidden', timeout=60000)
            if not await page.evaluate('!!window.__kr'):
                print('FATAL: ' + await page.inner_text('#fatal'))
            else:
                if os.environ.get('KR_WAIT') != '0': await page.evaluate('() => { __kr.dbg.paused = true; return __kr.world.allReady && Promise.race([__kr.world.allReady, new Promise((ok, no) => setTimeout(() => no(new Error("等了三分鐘還沒補完")), 180000))]); }')
                await page.evaluate('''() => { const k = __kr; k.dbg.paused = true;
                  window.sim = (fake, secs) => { k.dbg.fake = fake || {}; const n = Math.round(secs*60); for (let i=0;i<n;i++) k.tick(1/60); k.render(); const p=k.player, v=p.vehicle; return {x:+p.x.toFixed(1), y:+p.y.toFixed(2), z:+p.z.toFixed(1), veh: v? v.kind:null, kmh: v? Math.round(v.speedKmh):null}; };
                  window.look = (px,py,pz, lx,ly,lz) => { k.camera.position.set(px,py,pz); k.camera.lookAt(lx,ly,lz); k.render(); return 1; };
                  window.tp = (x,z,yaw) => { k.player.x=x; k.player.z=z; if (yaw!==undefined) { k.player.yaw=yaw; k.cam.yaw=yaw; } return sim({}, 0.4); };
                  // eye：站在 (x, z) 的地面上、眼睛離地 up 公尺，看向 (tx, tz) 地面上方 tup 公尺的地方（第 22 版起地面有高低，鏡頭高度不要寫死）
                  window.eye = (x,z,tx,tz,up=1.7,tup=1.2) => { const w=k.world, g=(a,b)=>Math.max(w.groundAt(a,b,w.hAt(a,b)), w.hAt(a,b)); look(x, g(x,z)+up, z, tx, w.hAt(tx,tz)+tup, tz); return [+w.hAt(x,z).toFixed(2), +w.hAt(tx,tz).toFixed(2)]; };
                }''')
                for name, js in steps:
                    try:
                        r = await page.evaluate(js)
                        if r is not None: print(name or '-', json.dumps(r, ensure_ascii=False)[:int(os.environ.get('KR_MAXOUT', 600))])   # KR_MAXOUT：回傳值最多印幾個字
                    except Exception as e:
                        print(name, 'ERR', str(e)[:400])
                    if name: await page.screenshot(path=f'{OUT}/{name}.jpg', type='jpeg', quality=82)
            await b.close()
    finally:
        srv.terminate()
    print('\n'.join(logs[:30]) if logs else 'no console output')
if __name__ == "__main__":
    asyncio.run(main(json.load(open(sys.argv[1]))))
