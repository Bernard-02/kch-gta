#!/usr/bin/env python3
"""檢查「只畫看得到的東西」（js/cull.js）有沒有切掉不該切的：同一個畫面，開著、關掉各畫一次，逐點比。
用法：python3 -I tools/build.py N 之後 python3 -I tools/cull_check.py [種子] [幾個點] [--spots "x,z,方向;…"]
印出每一張差了幾個點、畫了幾次、幾面；差超過 40 點的存成 shots/cull_<編號>.jpg（主畫面）和 _d.jpg（差在哪裡，紅色）"""
import asyncio, json, os, random, subprocess, sys
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = r"""
window.CC=(x,z,yaw,h,pitch)=>{ const k=__kr; for(let t=0;t<40&&!k.world.isFree(x,z,0.6);t++){ x+=Math.sin(t*2.4)*(1+t*0.4); z+=Math.cos(t*2.4)*(1+t*0.4); } const r=k.renderer,gl=r.getContext(),cam=k.camera,w=gl.drawingBufferWidth,H=gl.drawingBufferHeight; k.dbg.paused=true;
 const p=k.player; p.x=x; p.z=z; p.y=k.world.groundAt(x,z,k.world.hAt(x,z)); k.world.aimSun(x,z);
 const y=p.y+h; cam.position.set(x,y,z); cam.lookAt(x+Math.sin(yaw)*20,y+pitch*20,z+Math.cos(yaw)*20); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
 const shot=(on)=>{ k.world.cull.enabled=on; k.world.cull.dirty=true; r.render(k.scene,cam); const a=new Uint8Array(w*H*4); gl.readPixels(0,0,w,H,gl.RGBA,gl.UNSIGNED_BYTE,a); return [a,r.info.render.calls,r.info.render.triangles]; };
 shot(false); const off=shot(false), on=shot(true); let n=0; const D=new Uint8ClampedArray(w*H*4);
 for(let i=0;i<w*H;i++){ const j=i*4, d=Math.max(Math.abs(off[0][j]-on[0][j]),Math.abs(off[0][j+1]-on[0][j+1]),Math.abs(off[0][j+2]-on[0][j+2])); if(d>24)n++; const q=((H-1-((i/w)|0))*w+(i%w))*4; D[q]=d>24?255:off[0][j]*.35; D[q+1]=off[0][j+1]*.35; D[q+2]=off[0][j+2]*.35; D[q+3]=255; }
 if(n>40){ let c=document.getElementById('ccd'); if(!c){c=document.createElement('canvas');c.id='ccd';c.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:99999;display:none';document.body.append(c);} c.width=w;c.height=H; c.getContext('2d').putImageData(new ImageData(D,w,H),0,0); }
 return {n,p:[+x.toFixed(1),+z.toFixed(1)],on:[on[1],Math.round(on[2]/1000)],off:[off[1],Math.round(off[2]/1000)],stat:k.world.cull.stat}; };
window.CCD=(v)=>{const c=document.getElementById('ccd'); if(c)c.style.display=v?'block':'none'; return 1}; 1
"""
def main():
    a = sys.argv[1:]; spots = None
    if '--spots' in a: i = a.index('--spots'); spots = [tuple(map(float, s.split(','))) for s in a[i + 1].split(';')]; del a[i:i + 2]
    seed, n = int(a[0]) if a else 1, int(a[1]) if len(a) > 1 else 24
    D = json.load(open(os.path.join(HERE, 'js/data/kuching.json'))); rnd = random.Random(seed)
    if not spots:
        cand = []
        for r in D['roads'] + D['peds']:
            P = list(zip(r['p'][0::2], r['p'][1::2]))
            for (x0, y0), (x1, y1) in zip(P, P[1:]):
                t = rnd.random(); x, y = x0 + (x1 - x0) * t, y0 + (y1 - y0) * t
                if abs(x) < 750 and abs(y) < 380: cand.append((x + rnd.uniform(-4, 4), -y + rnd.uniform(-4, 4)))
        spots = [(*p, rnd.uniform(0, 6.283)) for p in rnd.sample(cand, n)]
    S = [['', JS]]
    for i, s in enumerate(spots):
        h = [2.2, 2.6, 1.6, 4.5, 14][i % 5]
        S.append(['', f'JSON.stringify([{i},{s[0]:.1f},{s[1]:.1f},{s[2]:.2f},{h},(window.R=CC({s[0]:.2f},{s[1]:.2f},{s[2]:.3f},{h},{-0.12 if h > 10 else 0.02}))])'])
        S.append([f'cull_{i}', '(CCD(0), R.n > 40 ? 1 : 0)']); S.append([f'cull_{i}_d', 'CCD(1)']); S.append(['', 'CCD(0)'])
    json.dump(S, open('/tmp/cull_steps.json', 'w'))
    out = subprocess.run([sys.executable, '-I', os.path.join(HERE, 'tools/shot.py'), '/tmp/cull_steps.json'], capture_output=True, text=True, env={**os.environ, 'KR_MAXOUT': '600'}).stdout
    rows = []
    for l in out.splitlines():
        if l.startswith('- "[') :
            j = json.loads(json.loads(l[2:])); rows.append(j)
        elif 'PAGEERROR' in l or 'error' in l.lower(): print(l[:300])
    bad = 0; C0 = C1 = T0 = T1 = 0
    for i, x, z, yaw, h, r in rows:
        C0 += r['off'][0]; C1 += r['on'][0]; T0 += r['off'][1]; T1 += r['on'][1]
        if r['n'] > 40: bad += 1
        else:
            for q in (f'cull_{i}', f'cull_{i}_d'):
                f = os.path.join(HERE, 'shots', q + '.jpg'); os.path.exists(f) and os.remove(f)
        print(i, (*r['p'], yaw, h), '差', r['n'], ' 開', r['on'], ' 關', r['off'], r['stat'])
    m = max(1, len(rows)); print(f'{len(rows)} 張，差超過 40 點的 {bad} 張；平均 {C0 / m:.0f} → {C1 / m:.0f} 次繪製，{T0 / m:.0f}k → {T1 / m:.0f}k 面')
main()
