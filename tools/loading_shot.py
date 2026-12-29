#!/usr/bin/env python3
"""載入畫面的「拍照」工具：把遊戲開起來，擺好鏡頭和光線，拍一張 1920×1080 的照片。

  python3 -I tools/build.py 20                       # 先打包（拍的是 dist/ 裡的遊戲）
  python3 -I tools/loading_shot.py                   # 全部預設都拍（shots/loading_<名稱>.jpg），DEFAULT 那張存成 js/data/loading.jpg
  python3 -I tools/loading_shot.py bridge-aerial     # 只拍這一張，並且用它當 js/data/loading.jpg
  python3 -I tools/loading_shot.py --card river-gold flag-sunset   # 不重拍：把拍好的照片套進載入畫面，電腦和直式手機各截一張（shots/loading_<名稱>_card.jpg）
找角度（小張、快、不動 js/data/loading.jpg，存 shots/loading_try<N>.jpg）：
  python3 -I tools/loading_shot.py dun-sunset --try "-330,24,40, -190,46,-239, 34" "-300,30,60, -190,46,-239, 34"
  每組七個數字：鏡頭 x,y,z、看向 x,y,z、視角（度）；後面可以再加：光線名稱、旗子飄的方位、第幾秒。

要改構圖或光線只改下面的 PRESETS / LOOKS。光線、天空、水面倒影都只在這個頁面裡換掉，不動遊戲的檔案；
地圖或地標更新後直接重跑就會拍到新的樣子。
"""
import asyncio, base64, importlib.util, json, os, subprocess, sys, time
import cv2
import numpy as np

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEFAULT = 'river-gold'
W, H, SS = 1920, 1080, 2          # 成品大小；SS：先畫大幾倍再縮小（邊緣才乾淨）
MAX_KB = 350

# 座標：x = 東、z = −北、y 向上（公尺）。focus / radius：陰影涵蓋的範圍（圓心 x,z、半徑）
# 第 22 版（州議會重做、朝西南坐在河邊的草丘上）之後重新定的角度：
#   dun-sunset     從東南邊的高處看過去的黃昏（使用者給的第一張參考照的構圖：州議會在右、草丘和河在左）
#   dun-front      從對岸河濱正面看的黃昏（使用者 2026-12-27 給的正面照的構圖）
#   bridge-aerial  河面上空看州議會＋達魯哈納橋＋市區（使用者給的第二張參考照）
PRESETS = {
    'dun-sunset':    dict(pos=(-100, 30, 150),  at=(-236, 40, -226), fov=30, look='golden', focus=(-160, -120), radius=300),
    'dun-front':     dict(pos=(-409, 6, -54),   at=(-173, 45, -239), fov=34, look='golden', focus=(-240, -180), radius=260),
    # 第 36 版（使用者 2026-12-29：「封面的是不是可以再優化一張，因爲我們有再生橋跟一些周邊，主要是那個旗杆你沒有render出來」）
    #   river-gold     河面上空、從西北往東南看：S 形的橋和兩座斜桿、南岸的迴圈、州議會、大旗桿、遠處的酒店（目前用這張）
    #   flag-sunset    從瑪格麗塔堡的方向往西看夕陽：大旗在前面、州議會在右、河和橋在遠處
    #   old-town       更高、更廣：同一個方向，右邊看得到老街的屋頂、方塔
    # crop：直式手機裁切時對準照片的左右哪裡（0～1；不給就對準州議會）
    'river-gold':    dict(pos=(-690, 60, -236), at=(-257, 38, -152), fov=32.5, look='afterglow', focus=(-300, -130), radius=400, flag=18, t=43.8),
    'flag-sunset':   dict(pos=(-5, 44, 28),     at=(-170, 47, -108), fov=50,   look='golden',    focus=(-160, -90),  radius=300, flag=40, t=17.7),
    'old-town':      dict(pos=(-600, 92, -262), at=(-268, 14, -96),  fov=50,   look='afterglow', focus=(-300, -90),  radius=420, flag=14, t=43.8),
    'bridge-aerial': dict(pos=(-600, 80, -325), at=(-255, 14, -120), fov=50, look='day',    focus=(-330, -190), radius=300),
}

# 顏色 = 色票 × 倍數，會再經過遊戲的 ACES 色調映射（fog、hills 例外：就是螢幕上看到的顏色）。sun：太陽在哪個方向（從場景看出去）
LOOKS = {
    'golden': dict(   # 十二月的傍晚：太陽在西南偏西、離地平線十幾度
        exposure=0.76, sun=(-0.95, 0.22, 0.18), sun_color=('#ffb469', 1.0), sun_power=3.9,
        top=('#4a78b4', 0.62), mid=('#dfbb98', 0.80), low=('#ffbd74', 1.15), glow=('#ffab58', 0.9),
        cloud_lit=('#ffdcb0', 1.45), cloud_dark=('#b98576', 0.80), cumulus=0.58, cirrus=0.35,
        fog=('#f3cc9b', 1.0), fog_near=180, fog_far=1300, hemi=('#aebad8', '#8a6a48', 0.25),
        env_ground=(0.20, 0.15, 0.10), hills=('#b08a88', 1.0),
        water=('#5d4a2c', 0.45), reflect=0.95, ripple=0.8,
        grade=dict(bloom=0.22, contrast=1.10, sat=1.02, shadows=(1.0, 0.99, 1.03), highs=(1.0, 1.0, 0.99), vignette=0.16)),
    'afterglow': dict(   # 傍晚、太陽在背後（往東看）：東西南北都照得到金光，天空上面還是藍的、雲是粉橘色，遠處看得清楚
        exposure=0.75, sun=(-0.93, 0.27, 0.16), sun_color=('#ffc07a', 1.0), sun_power=3.7,
        top=('#3b6fb6', 0.66), mid=('#a9b4c6', 0.86), low=('#f7c39a', 1.0), glow=('#ffab58', 0.7),
        cloud_lit=('#ffd9bd', 1.42), cloud_dark=('#9d8496', 0.82), cumulus=0.56, cirrus=0.42,
        fog=('#ebc6a8', 1.0), fog_near=420, fog_far=2600, hemi=('#a9bbe0', '#7d6650', 0.30),
        env_ground=(0.18, 0.15, 0.11), hills=('#a18a9a', 1.0),
        water=('#6d6440', 0.75), reflect=0.78, ripple=0.9,
        grade=dict(bloom=0.16, contrast=1.10, sat=1.06, shadows=(0.98, 0.99, 1.05), highs=(1.0, 1.0, 0.99), vignette=0.14)),
    'day': dict(      # 晴天的上午，捲雲
        exposure=0.86, sun=(-0.55, 0.85, 0.45), sun_color=('#ffe9c8', 1.0), sun_power=2.7,
        top=('#0f50bc', 0.72), mid=('#4d9cea', 0.9), low=('#d3e0e6', 0.95), glow=('#fff0d0', 0.25),
        cloud_lit=('#ffffff', 1.25), cloud_dark=('#b4c4d6', 0.95), cumulus=0.42, cirrus=0.95,
        fog=('#d6e3ea', 1.0), fog_near=300, fog_far=2100, hemi=('#a9c8f0', '#8a7a62', 0.2),
        env_ground=(0.24, 0.205, 0.16), hills=('#8fa9bf', 1.0),
        water=('#a08a62', 0.85), reflect=0.55, ripple=1.0,
        grade=dict(bloom=0.08, contrast=1.05, sat=1.06, shadows=(1.0, 1.0, 1.0), highs=(1.0, 1.0, 1.0), vignette=0.10)),
}

# ---------------------------------------------------------------- 頁面裡的「攝影棚」
STUDIO = r'''() => {
const k = __kr, T = window.THREE, { scene, world, camera, renderer } = k;
k.dbg.paused = true;
const col = (c) => new T.Color(c[0]).multiplyScalar(c[1]);
// 霧、地平線、遠山：直接就是螢幕上看到的顏色（不經過色調映射）
const screen = (c) => { const q = new T.Color(c[0]).convertLinearToSRGB(); return new T.Vector3(q.r, q.g, q.b).multiplyScalar(c[1]); };
const V = 'varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
const NOISE = `
float h2(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x), mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x), f.y); }
float h3(vec3 p){ p = fract(p*vec3(0.1031, 0.1130, 0.1377)); p += dot(p, p.yzx + 33.33); return fract((p.x+p.y)*p.z); }
float vn3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f); vec2 o=vec2(1,0);
  return mix(mix(mix(h3(i),h3(i+o.xyy),f.x),mix(h3(i+o.yxy),h3(i+o.xxy),f.x),f.y), mix(mix(h3(i+o.yyx),h3(i+o.xyx),f.x),mix(h3(i+o.yxx),h3(i+o.xxx),f.x),f.y), f.z); }
float fbm3(vec3 p){ float a=0.5, s=0.0; for(int i=0;i<6;i++){ s+=a*vn3(p); p=p*2.03+17.1; a*=0.5; } return s; }
float fbm(vec2 p){ float a=0.5, s=0.0; for(int i=0;i<6;i++){ s+=a*vn(p); p=mat2(1.6,1.2,-1.2,1.6)*p; a*=0.5; } return s; }`;
// 天空：漸層 + 太陽附近的光暈 + 地平線上一排積雲 + 高空的薄捲雲；太陽對面比較冷、比較暗
const F = `uniform vec3 top, mid, low, sunD, glow, lit, dark, ground, haze; uniform float cumulus, cirrus, isEnv; varying vec3 d;${NOISE}
void main(){
  vec3 n = normalize(d); float t = max(n.y, 0.0);
  float az = dot(normalize(n.xz + 1e-5), normalize(sunD.xz)) * 0.5 + 0.5, s = max(dot(n, sunD), 0.0);
  vec3 c = mix(low, mid, smoothstep(0.0, 0.24, t)); c = mix(c, top, smoothstep(0.12, 0.55, t));
  c = mix(c * vec3(0.88, 0.92, 0.98), c, smoothstep(0.0, 0.8, az));
  c += glow * (pow(s, 5.0) * 0.28 + pow(s, 40.0) * 0.55);
  // 高空薄雲：投影到一個平面上、順著風拉長
  vec2 q = n.xz / (t + 0.16); q = mat2(0.94, 0.34, -0.34, 0.94) * q;
  float w = fbm(q * vec2(0.55, 1.5) + 3.7), ci = smoothstep(0.42, 0.85, fbm(q * vec2(0.9, 4.2) + w * 2.4)) * smoothstep(0.03, 0.2, t);
  c = mix(c, mix(lit, c, 0.25), ci * cirrus * 0.75);
  // 地平線上的積雲：底平、頂圓，朝太陽的一側亮
  vec2 b = normalize(n.xz + 1e-5); vec3 p = vec3(b.x * 5.87, t * 17.0, b.y * 5.87) + vec3(40.37, 40.0, 40.61);
  float den = fbm3(p), den2 = fbm3(p + vec3(sunD.x * 0.2, 0.24, sunD.z * 0.2));
  float band = smoothstep(0.035, 0.075, t) * (1.0 - smoothstep(0.12, 0.30, t + (vn3(vec3(b * 2.6, 7.0) + 20.0) - 0.5) * 0.2));
  float cu = smoothstep(1.0 - cumulus, 1.0 - cumulus + 0.10, den + band * 0.28 - 0.14) * band;
  vec3 cc = mix(dark, lit, clamp(0.45 + (den - den2) * 4.5 + (t - 0.09) * 2.5, 0.0, 1.0)); cc = mix(cc, c, 0.18 + 0.3 * (1.0 - smoothstep(0.03, 0.14, t)));
  c = mix(c, cc, cu * 0.92);
  if (isEnv > 0.5) c = mix(c, ground, smoothstep(0.02, -0.08, n.y));
  gl_FragColor = vec4(c, 1.0);
  #include <tonemapping_fragment>
  #include <encodings_fragment>
  gl_FragColor.rgb = mix(haze, gl_FragColor.rgb, smoothstep(0.0, 0.08, t));   // 地平線融進遠處的霧（three r149 的霧是色調映射之後才蓋的，這裡要一樣）
}`;
const U = {}; for (const n of ['top','mid','low','sunD','glow','lit','dark','ground','haze']) U[n] = { value: new T.Vector3() };
U.cumulus = { value: 0 }; U.cirrus = { value: 0 };
const skyMat = (env) => new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, fog: false, toneMapped: !env, vertexShader: V, fragmentShader: F, uniforms: { ...U, isEnv: { value: env ? 1 : 0 } } });
world.sky.material = skyMat(false);
const envScene = new T.Scene(); envScene.add(new T.Mesh(new T.SphereGeometry(50, 48, 32), skyMat(true)));

// 遊戲裡原本的東西：雲（改用上面畫的）、遠山、半球光、河面。找不到就跳過，之後遊戲改了也不會整個壞掉
const hills = []; let hemi = null, water = null;
scene.traverse((o) => {
  if (o.isSprite && o.scale.x > 200) o.visible = false;
  if (o.isHemisphereLight) hemi = o;
  if (o.isMesh && o.material && o.material.isMeshBasicMaterial && o.material.fog === false && o.position.length() > 1500) hills.push(o);
  if (o.isMesh && o.material && o.material.normalMap && o.material.normalMap === world.ripple) water = o;
});
// 遠山：山腳融進霧裡
const hU = { col: { value: new T.Vector3() }, haze: U.haze };
const hillMat = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: hU, vertexShader: 'varying float y; void main(){ vec4 p = modelMatrix * vec4(position,1.0); y = p.y; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: 'uniform vec3 col, haze; varying float y; void main(){ gl_FragColor = vec4(mix(haze, col, 0.15 + 0.85 * smoothstep(0.0, 260.0, y)), 1.0); }' });
for (const o of hills) o.material = hillMat;
k.char.root.visible = false;

// 河面：真的把對岸倒過來再畫一次當倒影，波紋把它打散
const WY = water ? water.position.y : 0, mirror = new T.PerspectiveCamera(), rt = new T.WebGLRenderTarget(8, 8, { type: T.HalfFloatType, samples: 0 });
const wU = { tRef: { value: rt.texture }, mat: { value: new T.Matrix4() }, base: { value: new T.Vector3() }, fogC: { value: new T.Vector3() }, sunD: U.sunD, sunC: { value: new T.Vector3() }, fogR: { value: new T.Vector2() }, amt: { value: 1 }, rip: { value: 1 } };
if (water) water.material = new T.ShaderMaterial({ uniforms: wU,
  vertexShader: 'uniform mat4 mat; varying vec4 r; varying vec3 w; void main(){ vec4 p = modelMatrix * vec4(position,1.0); w = p.xyz; r = mat * p; gl_Position = projectionMatrix * viewMatrix * p; }',
  fragmentShader: `uniform sampler2D tRef; uniform vec3 base, fogC, sunD, sunC; uniform vec2 fogR; uniform float amt, rip; varying vec4 r; varying vec3 w;${NOISE}
  float hgt(vec2 p){ return fbm(p*vec2(0.16,0.34)) + 0.35*fbm(p*vec2(0.9,1.5)+9.0); }
  void main(){
    vec3 v = cameraPosition - w; float dist = length(v); v /= dist;
    float e = 0.35, h0 = hgt(w.xz); vec2 g = vec2(hgt(w.xz+vec2(e,0.0))-h0, hgt(w.xz+vec2(0.0,e))-h0) / e;
    g *= rip * 0.16 / (1.0 + dist / 260.0);
    vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
    vec2 uv = r.xy / r.w, off = vec2(g.x * 0.10, abs(g.y) * 0.5 + g.x * 0.12);
    float j = h2(gl_FragCoord.xy); vec3 c = vec3(0.0); float tw = 0.0;
    for (int i = 0; i < 10; i++) { float f = (float(i) + j) / 10.0; float wt = 1.0 - 0.75 * f; // 倒影往下拖長
      c += min(texture2D(tRef, clamp(uv + off + vec2((f-0.5)*0.0012, f * f * 0.035 * rip), 0.001, 0.999)).rgb, vec3(3.0)) * wt; tw += wt; }
    c /= tw;
    float fr = 0.06 + 0.94 * pow(1.0 - max(dot(v, normalize(vec3(-g.x*2.5, 1.0, -g.y*2.5))), 0.0), 3.0);
    vec3 o = mix(base * (0.85 + 0.3 * fbm(w.xz * 0.02)), c, clamp(fr, 0.0, 1.0) * amt);
    vec3 hv = normalize(v + sunD); o += sunC * pow(max(dot(normalize(vec3(-g.x*3.0,1.0,-g.y*3.0)), hv), 0.0), 420.0) * 1.2;
    gl_FragColor = vec4(o, 1.0);
    #include <tonemapping_fragment>
    #include <encodings_fragment>
    gl_FragColor.rgb = mix(gl_FragColor.rgb, fogC, smoothstep(fogR.x, fogR.y, dist));
  }` });
let fogs; // [倒影那張用的線性顏色, 螢幕上的顏色]
const setFog = (i) => { const f = fogs[i]; scene.fog.color.copy(fogs[0]); U.haze.value.set(...(f.isColor ? [f.r, f.g, f.b] : [f.x, f.y, f.z])); };   // scene.fog 給線性的，three 自己會換成螢幕的
const reflect = () => {
  if (!water) return;
  camera.updateMatrixWorld();
  const e = new T.Vector3().setFromMatrixPosition(camera.matrixWorld), f = new T.Vector3(); camera.getWorldDirection(f);
  mirror.copy(camera); mirror.position.set(e.x, 2 * WY - e.y, e.z); mirror.up.set(0, 1, 0);
  mirror.lookAt(e.x + f.x, 2 * WY - e.y - f.y, e.z + f.z); mirror.updateMatrixWorld(); mirror.projectionMatrix.copy(camera.projectionMatrix);
  wU.mat.value.set(0.5,0,0,0.5, 0,0.5,0,0.5, 0,0,0.5,0.5, 0,0,0,1).multiply(mirror.projectionMatrix).multiply(mirror.matrixWorldInverse);
  // 斜的近裁切面：水面以下的東西不要進倒影
  const pl = new T.Plane(new T.Vector3(0, 1, 0), -WY - 0.05).applyMatrix4(mirror.matrixWorldInverse), cp = new T.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = mirror.projectionMatrix, m = P.elements;
  const q = new T.Vector4((Math.sign(cp.x) + m[8]) / m[0], (Math.sign(cp.y) + m[9]) / m[5], -1, (1 + m[10]) / m[14]); cp.multiplyScalar(2 / cp.dot(q));
  m[2] = cp.x; m[6] = cp.y; m[10] = cp.z + 1; m[14] = cp.w; mirror.projectionMatrixInverse.copy(P).invert();
  water.visible = false; setFog(0); world.sky.position.copy(mirror.position);
  renderer.setRenderTarget(rt); renderer.clear(); renderer.render(scene, mirror); renderer.setRenderTarget(null);
  water.visible = true; setFog(1);
};

// 樹：拍照不用省面數，TREE_R 公尺內全部用立體的（不是貼片）、全部投影子
const TREE_R = 420;
if (world.trees && scene.onBeforeRender) {
  const { sets, items, materials: M } = world.trees, prev = scene.onBeforeRender;
  const by = sets.map((s, v) => items.filter((it) => it.v === v));
  scene.onBeforeRender = (...a) => {
    prev(...a);
    sets.forEach((s, v) => {
      const im = s.mid, n = Math.min(by[v].length, im.instanceMatrix.count);
      for (let i = 0; i < n; i++) im.instanceMatrix.array.set(by[v][i].m, i * 16);
      im.instanceMatrix.needsUpdate = true; im.count = im.userData.main = im.userData.all = n; im.userData.sig = -1;
    });
    M.mid.z = M.farRange.x = TREE_R;
  };
}

window.photo = (p, L, w, h, quick) => {
  const sun = world.sun, dir = new T.Vector3(...L.sun).normalize(), sc = sun.shadow.camera, v3 = (c, u) => { const k = col(c); u.value.set(k.r, k.g, k.b); };
  v3(L.top, U.top); v3(L.mid, U.mid); v3(L.low, U.low); v3(L.glow, U.glow); v3(L.cloud_lit, U.lit); v3(L.cloud_dark, U.dark);
  U.ground.value.set(...L.env_ground); U.sunD.value.copy(dir); U.cumulus.value = L.cumulus; U.cirrus.value = L.cirrus;
  renderer.toneMappingExposure = L.exposure;
  fogs = [col(L.fog), screen(L.fog)]; setFog(1); scene.fog.near = L.fog_near; scene.fog.far = L.fog_far;
  hU.col.value.copy(screen(L.hills));
  if (hemi) { hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; }
  v3(L.water, wU.base); wU.fogC.value.copy(fogs[1]); wU.fogR.value.set(L.fog_near, L.fog_far); wU.amt.value = L.reflect; wU.rip.value = L.ripple;
  const g = col(L.sun_color); wU.sunC.value.set(g.r, g.g, g.b).multiplyScalar(L.sun_power);
  const pm = new T.PMREMGenerator(renderer), old = scene.environment; scene.environment = pm.fromScene(envScene, 0.02, 0.1, 200).texture; pm.dispose();
  if (old) old.dispose();
  // 太陽：整個取景範圍都要有影子
  sun.castShadow = true; sun.color.copy(g); sun.intensity = L.sun_power;
  const R = p.radius; sc.left = sc.bottom = -R; sc.right = sc.top = R; sc.near = 10; sc.far = 1800; sc.updateProjectionMatrix();
  sun.target.position.set(p.focus[0], 0, p.focus[1]); sun.position.copy(sun.target.position).addScaledVector(dir, 900); sun.target.updateMatrixWorld();
  const sm = quick ? 3072 : Math.min(8192, renderer.capabilities.maxTextureSize); sun.shadow.normalBias = 2.2 * R / sm; sun.shadow.bias = -0.0003;
  sun.shadow.mapSize.set(sm, sm); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  // 會動的東西（船、旗子）停在哪一秒；flag：大旗往哪個方位飄（從鏡頭看過去旗面才展得開）
  for (const f of world.anim) f(p.t ?? 12, 0.016);
  if (world.bigFlag && p.flag !== undefined) { const a = p.flag * Math.PI / 180, y = Math.atan2(Math.cos(a), Math.sin(a)), q = world.flagPole; world.bigFlag.rotation.y = y; world.bigFlag.position.set(q.x + Math.cos(y) * q.r, world.bigFlag.position.y, q.z - Math.sin(y) * q.r); }
  renderer.setPixelRatio(1); renderer.setSize(w, h, false); rt.setSize(quick ? w : w / 2, quick ? h : h / 2);
  camera.fov = p.fov; camera.aspect = w / h; camera.position.set(...p.pos); camera.up.set(0, 1, 0); camera.lookAt(...p.at); camera.updateProjectionMatrix();
  world.updateParked(p.pos[0], p.pos[2]);
  k.char.root.visible = false;
  reflect();
  world.sky.position.copy(camera.position); renderer.render(scene, camera);
  if (world.data && world.data.special && world.data.special.dun) { // 州議會在畫面上的位置（百分比）：載入畫面裁切時對準它，見 index.html 的 --focus
    const u = world.data.special.dun, at = (dx) => new T.Vector3(u.x, 30, -u.y).addScaledVector(new T.Vector3(1, 0, 0).applyQuaternion(camera.quaternion), dx).project(camera).x * 50 + 50;
    window.dunX = [at(-62), at(0), at(62)].map((v) => +v.toFixed(1));
  }
  return renderer.domElement.toDataURL('image/jpeg', 0.96);   // 同一個步驟裡讀出來，畫布還沒被清掉
};
return { water: !!water, hills: hills.length, hemi: !!hemi };
}'''


def grade(img, g):
    """輕輕調色：亮部暈光、對比、飽和、明暗分色、暗角。img：BGR uint8；分色的三個數字是 RGB。"""
    h, w = img.shape[:2]
    small = cv2.resize(img, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    hot = cv2.GaussianBlur(cv2.subtract(small, (165, 165, 165, 0)), (0, 0), w / 110)
    img = cv2.add(img, cv2.convertScaleAbs(cv2.resize(hot, (w, h), interpolation=cv2.INTER_LINEAR), alpha=g['bloom'] * 2.2))
    x = np.linspace(0, 1, 256)
    y = np.clip(0.46 + (x - 0.46) * g['contrast'], 0, 1)
    y = np.where(x < 0.1, np.minimum(y, x), y) if g['contrast'] < 1 else np.maximum(y, x * 0.8)   # 暗部不要壓死
    lut = np.stack([y * (g['shadows'][c] * (1 - x) + g['highs'][c] * x) for c in (2, 1, 0)], 1)
    img = cv2.LUT(img, (np.clip(lut, 0, 1) * 255 + 0.5).astype(np.uint8)[None])
    gray = cv2.cvtColor(cv2.cvtColor(img, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR)
    img = cv2.addWeighted(img, g['sat'], gray, 1 - g['sat'], 0)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    r = ((xx / w - 0.5) ** 2 + (yy / h - 0.5) ** 2) * 2
    v = (1 - g['vignette'] * r)[..., None]
    noise = np.random.default_rng(1).normal(0, 0.9, (h, w, 1)).astype(np.float32)   # 一點點雜訊，天空漸層才不會一條一條
    return np.clip(img * v + noise, 0, 255).astype(np.uint8)


def save(img, path, kb=MAX_KB):
    for q in range(90, 40, -3):
        ok, buf = cv2.imencode('.jpg', img, [cv2.IMWRITE_JPEG_QUALITY, q, cv2.IMWRITE_JPEG_PROGRESSIVE, 1, cv2.IMWRITE_JPEG_OPTIMIZE, 1])
        if len(buf) <= kb * 1024: break
    with open(path, 'wb') as f: f.write(buf.tobytes())
    print(f'{os.path.relpath(path, HERE)}  {img.shape[1]}x{img.shape[0]}  {len(buf) // 1024} kB  q{q}', flush=True)


def load_shot():
    spec = importlib.util.spec_from_file_location('shot', os.path.join(HERE, 'tools', 'shot.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


def focus_of(name):
    p = PRESETS[name]
    if 'crop' in p: return p['crop']
    try: return json.load(open(os.path.join(HERE, 'shots', 'loading_focus.json')))[name]
    except Exception: return 0.5


async def cards(names):
    """載入畫面的樣子：index.html 的樣式＋拍好的照片，電腦 1600×900、手機 390×844"""
    from playwright.async_api import async_playwright
    html = open(os.path.join(HERE, 'index.html'), encoding='utf-8').read()
    import re
    html = re.sub(r'<script[\s\S]*?</script>', '', html)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--no-proxy-server'])
        for name in names:
            pic = open(os.path.join(HERE, 'shots', f'loading_{name}.jpg'), 'rb').read(); out = []
            for w, h in ((1600, 900), (390, 844)):
                page = await (await b.new_context(viewport={'width': w, 'height': h})).new_page()
                async def route(r):
                    u = r.request.url
                    if u.endswith('loading.jpg'): await r.fulfill(body=pic, content_type='image/jpeg')
                    elif u.endswith('/card.html'): await r.fulfill(body=html, content_type='text/html; charset=utf-8')
                    elif os.path.exists(os.path.join(HERE, u.split('/', 3)[3])): await r.fulfill(path=os.path.join(HERE, u.split('/', 3)[3]))
                    else: await r.abort()
                await page.route('**/*', route)
                await page.goto('http://card.local/card.html')
                await page.evaluate("(f) => { document.getElementById('loading').style.setProperty('--focus', f); document.querySelector('#loading .bar i').style.transform = 'scaleX(.45)'; }", focus_of(name))
                await page.wait_for_timeout(500)
                out.append(cv2.imdecode(np.frombuffer(await page.screenshot(), np.uint8), cv2.IMREAD_COLOR))
            a, c = out; c = cv2.resize(c, (int(c.shape[1] * a.shape[0] / c.shape[0]), a.shape[0]), interpolation=cv2.INTER_AREA)
            save(np.hstack([a, np.full((a.shape[0], 16, 3), 20, np.uint8), c]), os.path.join(HERE, 'shots', f'loading_{name}_card.jpg'), 600)
        await b.close()


async def run(jobs, quick, default):
    from playwright.async_api import async_playwright
    import socket
    shot = load_shot()
    if not os.path.exists(os.path.join(shot.ROOT, 'index.html')): sys.exit('還沒打包：先跑 python3 -I tools/build.py 20')
    sk = socket.socket(); sk.bind(('127.0.0.1', 0)); port = sk.getsockname()[1]; sk.close()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'], cwd=shot.ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(0.8)
    try:
        async with async_playwright() as p:
            b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-proxy-server'])
            page = await (await b.new_context(viewport={'width': 640, 'height': 360})).new_page()
            page.on('console', lambda m: print('console', m.type, m.text[:600]) if m.type in ('error', 'warning') and 'GPU stall' not in m.text else None)
            page.on('pageerror', lambda e: print('PAGEERROR', e))
            async def route(r):
                u = r.request.url
                if 'three.min.js' in u: await r.fulfill(path=shot.THREE_LOCAL, content_type='application/javascript')
                elif 'fonts.googleapis' in u and shot.FONT_CSS: await r.fulfill(body=shot.FONT_CSS, content_type='text/css')
                elif 'fonts.g' in u: await r.abort()
                else: await r.continue_()
            await page.route('**/*', route)
            await page.add_init_script('window.KR_AUTO = true')   # 不要停在開始畫面
            await page.goto(f'http://127.0.0.1:{port}/index.html')
            await page.wait_for_function('window.__kr || !document.getElementById("fatal").hidden', timeout=300000)
            await page.evaluate('() => window.__kr && (__kr.dbg.paused = true, __kr.world.allReady)')   # 等遠的也補完再拍
            if not await page.evaluate('!!window.__kr'): sys.exit('遊戲沒有啟動：' + await page.inner_text('#fatal'))
            await page.evaluate('async () => { __kr.dbg.paused = true; if (document.fonts) await document.fonts.ready; }')
            print('studio', await page.evaluate(STUDIO), flush=True)
            for name, preset in jobs:
                if preset.get('shoot'): fn = preset.pop('shoot'); await fn(page, name); print(name, flush=True); continue   # tools/cover.py 借用
                t, look, s = time.time(), LOOKS[preset['look']], 0.5 if quick else SS
                url = await page.evaluate('([p, l, w, h, q]) => photo(p, l, w, h, q)', [preset, look, int(W * s), int(H * s), quick])
                img = cv2.imdecode(np.frombuffer(base64.b64decode(url.split(',', 1)[1]), np.uint8), cv2.IMREAD_COLOR)
                if not quick and SS != 1: img = cv2.resize(img, (W, H), interpolation=cv2.INTER_AREA)
                img = grade(img, look['grade'])
                save(img, os.path.join(shot.OUT, f'loading_{name}.jpg'))
                if name == default: save(img, os.path.join(HERE, 'js', 'data', 'loading.jpg'))
                dx = await page.evaluate('window.dunX')
                print(f'  {time.time() - t:.0f}s  州議會在畫面左右 {dx} %', flush=True)
                if not quick and dx:
                    fp = os.path.join(shot.OUT, 'loading_focus.json'); F = json.load(open(fp)) if os.path.exists(fp) else {}
                    F[name] = round(dx[1] / 100, 3); json.dump(F, open(fp, 'w'))
            await b.close()
    finally:
        srv.terminate()


if __name__ == '__main__':
    args = sys.argv[1:]
    if args and args[0] == '--card': asyncio.run(cards(args[1:] or [DEFAULT])); sys.exit()
    tries = args[args.index('--try') + 1:] if '--try' in args else None
    names = args[:args.index('--try')] if tries is not None else args
    for n in names:
        if n not in PRESETS: sys.exit(f'沒有這個預設：{n}（有：{", ".join(PRESETS)}）')
    if tries is not None:
        base, jobs = PRESETS[names[0] if names else DEFAULT], []
        for i, t in enumerate(tries):
            q = [x.strip() for x in t.split(',')]
            v = [float(x) for x in q[:7]]
            ex = {k: (x if k == 'look' else float(x)) for k, x in zip(('look', 'flag', 't'), q[7:]) if x}
            jobs.append((f'try{i + 1}', {**base, 'pos': v[:3], 'at': v[3:6], 'fov': v[6], **ex}))
        asyncio.run(run(jobs, True, None))
    else:
        asyncio.run(run([(n, PRESETS[n]) for n in (names or PRESETS)], False, names[0] if names else DEFAULT))
