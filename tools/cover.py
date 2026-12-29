#!/usr/bin/env python3
"""開始畫面的照片和三張抵達卡（第 37 版，使用者 2026-12-29 選的「雜誌封面」）。用法：python3 -I tools/build.py 37 && python3 -I tools/cover.py [cover bridge bazaar cats]

  js/data/loading.jpg       開始畫面＝載入畫面：河面上空的空拍（SHOTS['cover'] 的位置也是開場鏡頭飛下來的起點，見 js/flight.js 的 FROM，改了要一起改）
  js/data/cover_front.webp  同一張照片、天空挖掉：疊在 KUCHING 大字的前面，州議會的尖頂、大旗、酒店就會蓋住字
  js/data/card_*.jpg        抵達卡（js/i18n.js 的 PLACES）
照片都在遊戲裡拍（tools/loading_shot.py 的光線和倒影），再調成淡一點、有顆粒的底片色。
"""
import asyncio, base64, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2, numpy as np
import loading_shot as L
from PIL import Image, ImageFilter
OUT = os.path.join(L.HERE, 'js', 'data')
aft = dict(look='afterglow', t=43.8)
SHOTS = {   # 寬、高、鏡頭
    'cover':  (1920, 1080, dict(L.PRESETS['river-gold'], at=(-257, 53, -152), fov=35.5)),
    'bridge': (540, 720, dict(aft, pos=(-452, 4.2, -122), at=(-330, 36, -196), fov=54, focus=(-330, -190), radius=260, flag=14)),
    'bazaar': (540, 720, dict(aft, pos=(-213, 5.2, 121.5), at=(-196, 9.4, 142), fov=52, focus=(-190, 139), radius=120)),
    'cats':   (540, 720, dict(aft, look='golden', pos=(364, 1.5, 211.4), at=(355.8, 4.6, 207.2), fov=50, focus=(357, 207), radius=120)),
}
FLAT = "(c)=>{const o=__kr.world.sky; window._sm=window._sm||o.material; o.material=new THREE.MeshBasicMaterial({color:c,side:THREE.BackSide,depthWrite:false,fog:false,toneMapped:false})}"


def film(im, fade, grain=5):
    rng = np.random.default_rng(3)
    a = im.astype(float) / 255; l = (a @ [.114, .587, .299])[..., None]                         # BGR
    a = l + (a - l) * (1 - .24 * fade); a = a * (1 - .13 * fade) + .13 * fade * np.array([.92, .97, .93]); a = np.clip(a, 0, 1) ** (1 - .13 * fade)
    n = (rng.normal(0, 1, a.shape[:2]) * 40 + 128).clip(0, 255).astype('uint8'); n = np.asarray(Image.fromarray(n).filter(ImageFilter.GaussianBlur(.7))).astype(float) - 128
    return (a * 255 + n[..., None] * grain / 20).clip(0, 255).astype('uint8')


async def shoot(page, name):
    w, h, p = SHOTS[name]; look, s = L.LOOKS[p['look']], 1.5 if name == 'cover' else 3

    async def snap():
        u = await page.evaluate('([p,l,w,h])=>photo(p,l,w,h,false)', [p, look, int(w * s), int(h * s)])
        return cv2.resize(cv2.imdecode(np.frombuffer(base64.b64decode(u.split(',', 1)[1]), np.uint8), 1), (w, h), interpolation=cv2.INTER_AREA)
    im = film(L.grade(await snap(), look['grade']), .8 if name == 'cover' else .7)
    if name != 'cover': return cv2.imwrite(f'{OUT}/card_{name}.jpg', im, [1, 84, 2, 1, 3, 1])
    cv2.imwrite(f'{OUT}/loading.jpg', im, [1, 85, 2, 1, 3, 1])
    two = []                                                                                       # 天空換成兩種純色各拍一次，會變的地方就是天空
    for c in ('#00ff00', '#ff00ff'): await page.evaluate(FLAT, c); two.append((await snap()).astype(int))
    await page.evaluate('()=>{__kr.world.sky.material=window._sm}')
    a = 1 - np.abs(two[0] - two[1]).max(2) / 255.0; a = np.clip((a * 255 - 40) / 190, 0, 1) * 255; k = int(h * .62); a[int(h * .6):] = 255
    rgb = cv2.cvtColor(im[:k], cv2.COLOR_BGR2RGB); Image.merge('RGBA', (*Image.fromarray(rgb).split(), Image.fromarray(a[:k].astype('uint8')))).save(f'{OUT}/cover_front.webp', quality=84)

if __name__ == '__main__': asyncio.run(L.run([(n, dict(SHOTS[n][2], shoot=shoot)) for n in (sys.argv[1:] or SHOTS)], False, None))
