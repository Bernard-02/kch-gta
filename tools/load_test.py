#!/usr/bin/env python3
"""量載入：從打開網頁到載入畫面收掉要多久、時間花在哪裡。

  python3 -I tools/load_test.py [--root dist] [--path index.html] [--net] [--again] [--prof 輸出.cpuprofile]

--net：模擬一般的網路（來回 150 毫秒、下載 20 Mbps）；沒給就是本機直接讀。
--again：先開一次（下載、存進瀏覽器），量的是第二次打開。
印出：請求數、下載量、每個階段的時間（performance.mark 的 kr:*）、進遊戲以後多久全部補完（第 36 版起遠的在背景補）、最花時間的函數（自己的時間；只算畫面那條執行緒，不含背景工人）。
這台測試機沒有顯示卡，著色器編譯和畫圖用 CPU 模擬，會比真的電腦慢很多：只比較前後兩版的「程式計算」和「下載」。
"""
import argparse, asyncio, collections, json, os, socket, subprocess, sys, time
from playwright.async_api import async_playwright
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THREE_LOCAL = '/home/claude/kr-test/package/build/three.min.js'

# 跟 GitHub Pages 一樣，文字檔壓縮過再送
SERVE = '''
import http.server as h, gzip, os, sys
class H(h.SimpleHTTPRequestHandler):
    memo = {}
    def do_GET(self):
        p = self.translate_path(self.path)
        if os.path.isdir(p): p = os.path.join(p, 'index.html')
        if not p.endswith(('.js', '.json', '.html')) or not os.path.isfile(p): return super().do_GET()
        d = H.memo.get(p) or H.memo.setdefault(p, gzip.compress(open(p, 'rb').read(), 6))
        self.send_response(200); self.send_header('Content-Type', self.guess_type(p)); self.send_header('Content-Encoding', 'gzip'); self.send_header('Content-Length', str(len(d))); self.end_headers(); self.wfile.write(d)
h.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1])), H).serve_forever()
'''


async def main(a):
    sk = socket.socket(); sk.bind(('127.0.0.1', 0)); port = sk.getsockname()[1]; sk.close()
    srv = subprocess.Popen([sys.executable, '-c', SERVE, str(port)], cwd=a.root, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'])
            page = await (await b.new_context(viewport={'width': 1280, 'height': 720})).new_page()
            async def route(r):
                if 'three.min.js' in r.request.url: await r.fulfill(path=THREE_LOCAL, content_type='application/javascript')
                else: await r.abort()
            await page.route(lambda u: '127.0.0.1' not in u, route)
            c = await page.context.new_cdp_session(page)
            await c.send('Network.enable')
            if a.net: await c.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 20e6 / 8, 'uploadThroughput': 5e6 / 8})
            if a.again:
                await page.goto(f'http://127.0.0.1:{port}/{a.path}'); await page.wait_for_function('window.__kr', timeout=240000, polling=100); await page.wait_for_timeout(1500); await page.goto('about:blank')
            await c.send('Profiler.enable'); await c.send('Profiler.setSamplingInterval', {'interval': 1000}); await c.send('Profiler.start')
            t0 = time.time()
            await page.goto(f'http://127.0.0.1:{port}/{a.path}', wait_until='commit')
            await page.wait_for_function('window.__kr || !document.getElementById("fatal")?.hidden', timeout=240000, polling=50)
            t1 = time.time()
            prof = (await c.send('Profiler.stop'))['profile']
            if a.prof: json.dump(prof, open(a.prof, 'w'))
            R = await page.evaluate('''() => ({ m: performance.getEntriesByType('mark').filter(m => m.name.startsWith('kr:')).map(m => [m.name.slice(3), Math.round(m.startTime)]), r: performance.getEntriesByType('resource').map(r => [r.name.split('/').pop(), Math.round(r.startTime), Math.round(r.responseEnd), r.encodedBodySize]) })''')
            print(f'全部 {t1 - t0:.1f} 秒；{len(R["r"])} 個請求、{sum(r[3] for r in R["r"]) / 1e6:.1f} MB；最後一個下載完在 {max(r[2] for r in R["r"]) / 1000:.1f} 秒')
            await page.evaluate('() => { __kr.dbg.paused = true; }')
            bg = await page.evaluate('() => __kr.world.allReady && Promise.race([__kr.world.allReady.then(() => __kr.world.stage.log), new Promise((ok) => setTimeout(() => ok(null), 180000))])')
            if bg: print(f"背景補完：進遊戲後 {bg['all'] / 1000:.1f} 秒（分 {bg['slices']} 段，最長的一段 {bg['longest'][0]} 毫秒：{bg['longest'][1]}）；工人蓋起點附近 {bg['near']['ms'][0]} 毫秒、蓋全部 {bg.get('full', {'ms': [0]})['ms'][0]} 毫秒")
            js = [r for r in R['r'] if r[0].endswith('.js')]; print(f'程式檔 {len(js)} 個，{min(r[1] for r in js)}～{max(r[2] for r in js)} 毫秒')
            print('階段：', ' '.join(f'{n}={t}' for n, t in R['m']))
            N = {n['id']: n for n in prof['nodes']}; own = collections.Counter(); par = {k: n['id'] for n in prof['nodes'] for k in n.get('children', [])}; tot = collections.Counter()
            for i, dt in zip(prof['samples'], prof['timeDeltas']):
                f = N[i]['callFrame']; own[(f['functionName'] or '(匿名)', f['url'].split('/')[-1], f['lineNumber'] + 1)] += dt
                seen = set(); j = i
                while j is not None:
                    f = N[j]['callFrame']; k = (f['functionName'] or '(匿名)', f['url'].split('/')[-1], f['lineNumber'] + 1)
                    if k not in seen: tot[k] += dt; seen.add(k)
                    j = par.get(j)
            print('自己的時間：'); [print(f'  {v / 1000:7.0f} ms  {k[0]}  {k[1]}:{k[2]}') for k, v in own.most_common(a.top)]
            print('包含裡面呼叫的：'); [print(f'  {v / 1000:7.0f} ms  {k[0]}  {k[1]}:{k[2]}') for k, v in tot.most_common(a.top)]
            await b.close()
    finally:
        srv.terminate()

ap = argparse.ArgumentParser(); ap.add_argument('--root', default=os.path.join(HERE, 'dist')); ap.add_argument('--path', default='index.html'); ap.add_argument('--net', action='store_true'); ap.add_argument('--again', action='store_true'); ap.add_argument('--prof'); ap.add_argument('--top', type=int, default=22)
asyncio.run(main(ap.parse_args()))
